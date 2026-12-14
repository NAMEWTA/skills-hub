#!/usr/bin/env python3
"""合并封面和正文，并输出基础质量报告。用法：python merge.py --cover 封面.pdf --body 正文.pdf --out 最终.pdf --title "工作报告"。退出码：0 成功，1 参数或文件错误，2 依赖缺失，3 合并失败。"""

import argparse
import sys as _sys
from pathlib import Path as _Path
_sys.path.insert(0, str(_Path(__file__).resolve().parents[1]))
from _cli_zh import localize_argparse
localize_argparse(argparse)
import importlib.util
import json
import os
import sys

def ensure_deps():
    """只检查安装阶段准备的依赖；缺少依赖时失败退出，禁止运行时安装。"""
    missing = [name for name in ['pypdf'] if importlib.util.find_spec(name) is None]
    if missing:
        print(
            "缺少依赖：" + ", ".join(missing)
            + "。请在部署阶段根据 requirements.txt 重建本技能环境；"
            "任务运行期间禁止安装依赖。",
            file=sys.stderr,
        )
        raise SystemExit(2)


ensure_deps()

from pypdf import PdfWriter, PdfReader


def merge(cover_path: str, body_path: str, out_path: str, title: str = "") -> dict:
    writer = PdfWriter()

    for fpath, label in [(cover_path, "封面"), (body_path, "正文")]:
        if not os.path.exists(fpath):
            return {"status": "error", "error": f"找不到{label}文件：{fpath}"}
        reader = PdfReader(fpath)
        for page in reader.pages:
            writer.add_page(page)

    # 设置 PDF 元数据
    if title:
        writer.add_metadata({"/Title": title})

    os.makedirs(os.path.dirname(os.path.abspath(out_path)), exist_ok=True)
    with open(out_path, "wb") as f:
        writer.write(f)

    size_kb = os.path.getsize(out_path) // 1024
    total_pages = len(writer.pages)

    # ── 基础质量检查 ─────────────────────────────────────────────────────────────
    warnings = []

    # 检查页数
    cover_pages = len(PdfReader(cover_path).pages)
    body_pages  = len(PdfReader(body_path).pages)
    if cover_pages != 1:
        warnings.append(f"封面 PDF 有 {cover_pages} 页，应为 1 页")

    # 检查文件体积
    if size_kb < 20:
        warnings.append(f"输出体积较小（{size_kb} KB），请检查是否存在空白页")
    if size_kb > 50_000:
        warnings.append(f"输出体积较大（{size_kb} KB），可考虑压缩图片")

    report = {
        "status":       "ok",
        "out":          out_path,
        "total_pages":  total_pages,
        "cover_pages":  cover_pages,
        "body_pages":   body_pages,
        "size_kb":      size_kb,
    }
    if warnings:
        report["warnings"] = warnings

    return report


def main():
    parser = argparse.ArgumentParser(description="合并封面与正文 PDF")
    parser.add_argument("--cover", required=True)
    parser.add_argument("--body",  required=True)
    parser.add_argument("--out",   required=True)
    parser.add_argument("--title", default="")
    args = parser.parse_args()

    result = merge(args.cover, args.body, args.out, args.title)

    if result["status"] == "error":
        print(json.dumps(result, ensure_ascii=False), file=sys.stderr)
        sys.exit(3)

    print(json.dumps(result, ensure_ascii=False))

    # 中文质量摘要
    print(f"\n── 生成完成 ──────────────────────────────────────")
    print(f"  输出： {result['out']}")
    print(f"  页数：共 {result['total_pages']} 页（封面 {result['cover_pages']} 页，正文 {result['body_pages']} 页）")
    print(f"  大小： {result['size_kb']} KB")
    if result.get("warnings"):
        print(f"  ⚠  警告：")
        for w in result["warnings"]:
            print(f"     • {w}")
    else:
        print(f"  ✓  基础检查未发现异常")
    print(f"────────────────────────────────────────────────────────\n")


if __name__ == "__main__":
    main()
