#!/usr/bin/env python3
"""逐页使用本地 Tesseract 识别 PDF 或图片，保留来源与处理覆盖记录。"""

import argparse
import hashlib
import json
import os
from pathlib import Path
import re
import shutil
import subprocess
import sys
import tempfile


class OcrError(Exception):
    """可向调用者直接说明的本地识别错误。"""


class ChineseParser(argparse.ArgumentParser):
    """为本技能的命令行提供中文说明与参数错误。"""

    def __init__(self, *args, **kwargs):
        super().__init__(*args, add_help=False, **kwargs)
        self._positionals.title = "位置参数"
        self._optionals.title = "可选参数"
        self.add_argument("-h", "--help", action="help", help="显示帮助并退出")

    def format_help(self):
        return super().format_help().replace("usage:", "用法：")

    def format_usage(self):
        return super().format_usage().replace("usage:", "用法：")

    def error(self, message):
        for original, translated in (
            ("the following arguments are required:", "缺少必需参数："),
            ("unrecognized arguments:", "无法识别的参数："),
            ("expected one argument", "需要提供一个值"),
            ("invalid int value:", "无效整数："),
            ("argument ", "参数 "),
        ):
            message = message.replace(original, translated)
        self.exit(2, f"{self.format_usage()}参数错误：{message}\n")


def run_tool(arguments, timeout):
    """使用参数数组运行外部程序，不启用 shell，不把原始外部日志当作成功结果。"""
    environment = dict(os.environ)
    environment["LC_ALL"] = "C"
    name = Path(arguments[0]).name
    try:
        result = subprocess.run(
            arguments, text=True, encoding="utf-8", errors="replace",
            capture_output=True, timeout=timeout, env=environment, check=False,
        )
    except subprocess.TimeoutExpired as exc:
        raise OcrError(f"{name} 处理超时（上限 {timeout} 秒）。") from exc
    except OSError as exc:
        raise OcrError(f"无法执行 {name}，请检查部署程序与文件权限。") from exc
    if result.returncode:
        raise OcrError(f"{name} 执行失败（退出码 {result.returncode}），请检查输入、引擎与部署配置。")
    return result.stdout


def check_languages(lang, timeout):
    """逐项核对所选语言，缺失时停止，绝不默默替换成英文。"""
    if not re.fullmatch(r"[A-Za-z0-9_]+(?:\+[A-Za-z0-9_]+)*", lang):
        raise OcrError("语言参数格式无效，请使用 chi_sim+eng 等 Tesseract 语言组合。")
    if not shutil.which("tesseract"):
        raise OcrError("缺少 Tesseract，请在安装阶段准备本地识别引擎。")
    available = set(run_tool(["tesseract", "--list-langs"], timeout).splitlines())
    missing = [language for language in lang.split("+") if language not in available]
    if missing:
        raise OcrError("缺少 Tesseract 语言数据：" + "、".join(missing) + "。请在安装阶段准备，不能降级替换识别语言。")


def source_page_count(source, is_pdf, timeout):
    """读取 PDF 页数或图片帧数，不在内存中展开全部页面。"""
    if is_pdf:
        for program in ("pdfinfo", "pdftoppm"):
            if not shutil.which(program):
                raise OcrError(f"缺少 {program}，请在安装阶段准备 Poppler。")
        details = run_tool(["pdfinfo", "-enc", "UTF-8", str(source)], timeout)
        match = re.search(r"^Pages:\s*(\d+)\s*$", details, re.MULTILINE)
        if match and int(match.group(1)) > 0:
            return int(match.group(1))
        raise OcrError("无法确定 PDF 总页数，不能建立可靠的页覆盖记录。")
    try:
        from PIL import Image
    except ImportError as exc:
        raise OcrError("缺少 Pillow，请在安装阶段准备图片读取依赖。") from exc
    try:
        with Image.open(source) as image:
            return image.n_frames
    except (OSError, ValueError, Image.DecompressionBombError) as exc:
        raise OcrError("无法安全读取图片或帧数，请核对文件格式与图像尺寸。") from exc


def render_page(source, is_pdf, page, image_path, dpi, timeout):
    """一次只生成一个页面的栅格图像，下一页复用同一临时位置。"""
    if is_pdf:
        run_tool([
            "pdftoppm", "-f", str(page), "-l", str(page), "-singlefile",
            "-r", str(dpi), "-png", str(source), str(image_path.with_suffix("")),
        ], timeout)
    else:
        from PIL import Image, ImageOps
        try:
            with Image.open(source) as source_image:
                source_image.seek(page - 1)
                with ImageOps.exif_transpose(source_image) as upright:
                    with upright.convert("RGB") as raster:
                        raster.save(image_path)
        except (OSError, ValueError, EOFError, Image.DecompressionBombError) as exc:
            raise OcrError(f"第 {page} 页图片无法解码或保存。") from exc


def sha256_file(source):
    """按块计算源文件指纹，避免一次读入完整原件。"""
    digest = hashlib.sha256()
    with source.open("rb") as stream:
        for block in iter(lambda: stream.read(1024 * 1024), b""):
            digest.update(block)
    return digest.hexdigest()


def extract_local(source, output_dir, lang="chi_sim+eng", start_page=None,
                  end_page=None, dpi=200, psm=3, timeout=120):
    """执行一个本地识别任务，返回包含逐页状态与来源的清单。"""
    source = Path(source).expanduser().resolve()
    output_dir = Path(output_dir).expanduser()
    if not source.is_file():
        raise OcrError("输入文件不存在或不是普通文件。")
    if os.path.lexists(output_dir):
        raise OcrError("输出目录已存在，请使用新的目录以保留原件与已有结果。")
    output_dir = output_dir.resolve()
    for name, value in (("起始页", start_page), ("结束页", end_page)):
        if value is not None and (isinstance(value, bool) or not isinstance(value, int) or value < 1):
            raise OcrError(f"{name}必须是从 1 开始的正整数。")
    if start_page is not None and end_page is not None and start_page > end_page:
        raise OcrError("起始页不能大于结束页。")
    if not 72 <= dpi <= 600:
        raise OcrError("分辨率必须在 72 至 600 之间。")
    if psm not in (1, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13):
        raise OcrError("文字识别模式须为 1 或 3 至 13；模式 0、2 不执行文字识别。")
    if timeout <= 0:
        raise OcrError("超时秒数必须大于零。")
    check_languages(lang, timeout)
    is_pdf = source.suffix.lower() == ".pdf"
    total_pages = source_page_count(source, is_pdf, timeout)
    first = start_page or 1
    last = end_page or total_pages
    if first > total_pages or last > total_pages:
        raise OcrError(f"请求页范围超出源文件总页数 {total_pages}。")
    source_hash = sha256_file(source)
    output_dir.mkdir(parents=True, exist_ok=False)
    page_results = []
    try:
        with tempfile.TemporaryDirectory(prefix="cde-ocr-") as scratch:
            image_path = Path(scratch) / "page.png"
            with (output_dir / "text.md").open("x", encoding="utf-8") as combined:
                for page in range(first, last + 1):
                    record = {"page_number": page, "status": "failed", "text_file": None, "error": None}
                    combined.write(f"## 第 {page} 页\n\n")
                    try:
                        render_page(source, is_pdf, page, image_path, dpi, timeout)
                        text = run_tool([
                            "tesseract", str(image_path), "stdout", "-l", lang,
                            "--psm", str(psm), "--dpi", str(dpi),
                        ], timeout).strip()
                        text_file = output_dir / f"page-{page:06d}.txt"
                        text_file.write_text(text + "\n", encoding="utf-8")
                        record.update(status="success" if text else "empty", text_file=text_file.name)
                        combined.write(text if text else "本页未识别出文字，需核对是否空白或识别不足。")
                    except OcrError as exc:
                        record["error"] = str(exc)
                        combined.write("本页处理失败：" + str(exc))
                    finally:
                        image_path.unlink(missing_ok=True)
                    combined.write("\n\n")
                    page_results.append(record)
    except OSError as exc:
        raise OcrError("无法写入识别结果，请检查输出目录权限与剩余空间。") from exc
    failed = [item["page_number"] for item in page_results if item["status"] == "failed"]
    empty = [item["page_number"] for item in page_results if item["status"] == "empty"]
    succeeded = [item["page_number"] for item in page_results if item["status"] != "failed"]
    manifest = {
        "ok": not failed,
        "source": str(source),
        "source_sha256": source_hash,
        "source_type": "pdf" if is_pdf else "image",
        "engine": "tesseract",
        "language": lang,
        "dpi": dpi,
        "psm": psm,
        "coverage": {
            "source_total_pages": total_pages,
            "requested_start_page": first,
            "requested_end_page": last,
            "page_index_base": 1,
            "processed_pages": succeeded,
            "failed_pages": failed,
            "empty_pages": empty,
            "unrequested_pages": list(range(1, first)) + list(range(last + 1, total_pages + 1)),
            "all_pages_processed": len(succeeded) == total_pages,
            "status": "unverified",
            "full_document_verified": False,
        },
        "pages": page_results,
    }
    (output_dir / "manifest.json").write_text(
        json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
    )
    return manifest


def main():
    parser = ChineseParser(description="本地逐页识别 PDF 或图片，保留来源和页覆盖记录。")
    parser.add_argument("--file", required=True, metavar="输入文件", help="本地 PDF 或图片的路径")
    parser.add_argument("--output-dir", required=True, metavar="新目录", help="必须尚不存在的结果目录")
    parser.add_argument("--lang", default="chi_sim+eng", metavar="语言组合", help="识别语言，默认 chi_sim+eng；繁体可用 chi_tra+eng")
    parser.add_argument("--start-page", type=int, metavar="页号", help="起始页，从 1 开始并包含此页")
    parser.add_argument("--end-page", type=int, metavar="页号", help="结束页，从 1 开始并包含此页")
    parser.add_argument("--dpi", type=int, default=200, metavar="分辨率", help="PDF 渲染分辨率，默认 200，范围 72 至 600")
    parser.add_argument("--psm", type=int, default=3, metavar="模式", help="Tesseract 文字识别模式，默认 3；允许 1 或 3 至 13")
    parser.add_argument("--timeout", type=int, default=120, metavar="秒数", help="每个外部步骤的秒数上限，默认 120")
    args = parser.parse_args()
    try:
        result = extract_local(
            args.file, args.output_dir, args.lang, args.start_page, args.end_page,
            args.dpi, args.psm, args.timeout,
        )
    except (OcrError, OSError) as exc:
        message = str(exc) if isinstance(exc, OcrError) else "无法读取输入或保存结果，请检查文件权限与存储空间。"
        print(json.dumps({"ok": False, "error": {"code": "LOCAL_OCR_ERROR", "message": message}}, ensure_ascii=False))
        return 1
    print(json.dumps(result, ensure_ascii=False, indent=2))
    print("本地识别结果已保存；请按页核对空文字、错误与识别质量。", file=sys.stderr)
    return 0 if result["ok"] else 1


if __name__ == "__main__":
    sys.exit(main())
