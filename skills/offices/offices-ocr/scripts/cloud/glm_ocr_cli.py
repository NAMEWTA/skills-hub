#!/usr/bin/env python3
"""在明确选择并授权 GLM 后，调用云端接口识别图片或 PDF。"""

import argparse
import base64
import io
import json
import math
import mimetypes
import os
from pathlib import Path
import sys
from typing import Any
from urllib.parse import urlparse

try:
    import requests
except ImportError:
    requests = None

if sys.platform == "win32":
    sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding="utf-8", errors="replace")
    sys.stderr = io.TextIOWrapper(sys.stderr.buffer, encoding="utf-8", errors="replace")

DEFAULT_TIMEOUT = 60
API_GUIDE_URL = "https://open.bigmodel.cn/usercenter/apikeys"
DEFAULT_API_URL = "https://open.bigmodel.cn/api/paas/v4/layout_parsing"


class ChineseParser(argparse.ArgumentParser):
    """保留原参数名，使用中文帮助与错误提示。"""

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
            ("one of the arguments", "以下参数"),
            ("is required", "至少提供一项"),
            ("not allowed with argument", "不能与下列参数同时使用"),
            ("unrecognized arguments:", "无法识别的参数："),
            ("expected one argument", "需要提供一个值"),
            ("invalid int value:", "无效整数："),
            ("argument ", "参数 "),
        ):
            message = message.replace(original, translated)
        self.exit(2, f"{self.format_usage()}参数错误：{message}\n")


def _get_env(key: str, *fallback_keys: str) -> str:
    """只读取执行环境，不读取共享目录中的凭据文件。"""
    for candidate in (key, *fallback_keys):
        value = os.getenv(candidate, "").strip()
        if value:
            return value
    return ""


def get_config() -> tuple[str, str]:
    """返回固定官方端点与环境凭据，不接受任意自定义密钥接收地址。"""
    api_key = _get_env("ZHIPU_API_KEY")
    if not api_key:
        raise ValueError(f"部署环境未配置 ZHIPU_API_KEY；密钥管理入口：{API_GUIDE_URL}")
    return DEFAULT_API_URL, api_key


def _is_url(path: str) -> bool:
    """判断输入是否为具有主机名的 HTTP 或 HTTPS 链接。"""
    try:
        parsed = urlparse(path)
        return bool(parsed.netloc and parsed.scheme in ("http", "https"))
    except (ValueError, TypeError):
        return False


def _encode_file(file_path: str) -> tuple[str, str]:
    """只读本地文件，转为接口所需数据地址；失败时返回中文说明。"""
    path = Path(file_path)
    if not path.exists():
        return "", f"找不到输入文件：{file_path}"
    if not path.is_file():
        return "", f"输入不是普通文件：{file_path}"
    mime = mimetypes.guess_type(str(path))[0] or "application/octet-stream"
    try:
        encoded = base64.b64encode(path.read_bytes()).decode("ascii")
        return f"data:{mime};base64,{encoded}", ""
    except OSError:
        return "", f"无法读取输入文件，请检查权限：{file_path}"


def _make_api_request(api_url: str, api_key: str, payload: dict) -> dict:
    """调用指定接口，明确区分超时、HTTP 错误与响应格式错误。"""
    if requests is None:
        raise RuntimeError("缺少 requests，请在安装阶段按 requirements.txt 准备技能依赖。")
    try:
        timeout = float(os.getenv("GLM_OCR_TIMEOUT", str(DEFAULT_TIMEOUT)))
        if not math.isfinite(timeout) or timeout <= 0:
            raise ValueError
    except ValueError as exc:
        raise RuntimeError("GLM_OCR_TIMEOUT 必须是大于零的有限秒数。") from exc
    headers = {"Authorization": f"Bearer {api_key}", "Content-Type": "application/json"}
    try:
        response = requests.post(api_url, json=payload, headers=headers, timeout=timeout)
    except requests.Timeout as exc:
        raise RuntimeError(f"GLM 请求超时（上限 {timeout} 秒）。") from exc
    except requests.RequestException as exc:
        raise RuntimeError("GLM 请求失败，请检查服务连通性与部署配置。") from exc
    if response.status_code != 200:
        detail = ""
        try:
            body = response.json()
            error = body.get("error") if isinstance(body, dict) else None
            if isinstance(error, dict):
                detail = str(error.get("message", ""))[:200].strip()
        except (ValueError, TypeError):
            pass
        suffix = f"；服务原始说明：{detail}" if detail else ""
        if response.status_code in (401, 403):
            message = "GLM 身份认证失败"
        elif response.status_code == 429:
            message = "GLM 请求受到限流或额度限制"
        elif response.status_code >= 500:
            message = "GLM 服务内部错误"
        else:
            message = "GLM 接口返回错误"
        raise RuntimeError(f"{message}（HTTP {response.status_code}）{suffix}")
    try:
        result = response.json()
    except (ValueError, TypeError) as exc:
        raise RuntimeError("GLM 返回内容不是有效 JSON。") from exc
    if not isinstance(result, dict):
        raise RuntimeError("GLM 响应结构无效：顶层必须为对象。")
    if "error" in result:
        raise RuntimeError(f"GLM 返回业务错误；服务原始说明：{result['error']}")
    return result


def extract_text(image_source: str, model: str = "glm-ocr", **options) -> dict[str, Any]:
    """识别指定源；可选页范围从 1 开始，结果不自动宣称全量覆盖。

    options 保留 return_crop_images、need_layout_visualization、
    start_page_id、end_page_id 接口。省略范围时不发送页边界字段。
    """
    # 页范围与官方 MaaS 客户端一致；服务成功不构成独立源页覆盖证据。
    start_page = options.get("start_page_id")
    end_page = options.get("end_page_id")
    coverage = {
        "requested_start_page": start_page,
        "requested_end_page": end_page,
        "page_index_base": 1,
        "range_mode": "explicit" if start_page is not None or end_page is not None else "provider_default",
        "provider_reported_num_pages": None,
        "status": "unverified",
        "full_document_verified": False,
    }
    for label, value in (("start_page_id", start_page), ("end_page_id", end_page)):
        if value is not None and (isinstance(value, bool) or not isinstance(value, int) or value < 1):
            return _error("INPUT_ERROR", f"{label} 必须是从 1 开始的正整数页码。", image_source, coverage)
    if start_page is not None and end_page is not None and start_page > end_page:
        return _error("INPUT_ERROR", "起始页不能大于结束页。", image_source, coverage)
    try:
        api_url, api_key = get_config()
    except ValueError as exc:
        return _error("CONFIG_ERROR", str(exc), image_source, coverage)
    is_url = _is_url(image_source)
    if is_url:
        file_payload = image_source
    else:
        file_payload, error = _encode_file(image_source)
        if error:
            return _error("INPUT_ERROR", error, image_source, coverage)
    payload = {
        "model": model,
        "file": file_payload,
        "return_crop_images": options.get("return_crop_images", False),
        "need_layout_visualization": options.get("need_layout_visualization", False),
    }
    if start_page is not None:
        payload["start_page_id"] = start_page
    if end_page is not None:
        payload["end_page_id"] = end_page
    try:
        result = _make_api_request(api_url, api_key, payload)
        extracted_text = _extract_text(result)
    except (RuntimeError, ValueError) as exc:
        return _error("API_ERROR", str(exc), image_source, coverage)
    response_data = result.get("data") if isinstance(result.get("data"), dict) else result
    data_info = response_data.get("data_info")
    if isinstance(data_info, dict):
        coverage["provider_reported_num_pages"] = data_info.get("num_pages")
    return {
        "ok": True,
        "text": extracted_text,
        "layout_details": result.get("layout_details", response_data.get("layout_details")),
        "result": result,
        "error": None,
        "source": image_source,
        "source_type": "url" if is_url else "file",
        "coverage": coverage,
    }


def _extract_text(result) -> str:
    """接受官方响应中的顶层或 data 下的 md_results 字符串。"""
    if not isinstance(result, dict):
        raise ValueError("响应结构无效：顶层必须为对象。")
    if isinstance(result.get("md_results"), str):
        return result["md_results"]
    data = result.get("data")
    if isinstance(data, dict) and isinstance(data.get("md_results"), str):
        return data["md_results"]
    raise ValueError("响应结构无效：未找到文字类型的 md_results。")


def _error(code: str, message: str, source: str, coverage: dict | None = None) -> dict:
    """返回统一失败结构，保留输入与请求覆盖范围。"""
    return {
        "ok": False, "text": "", "layout_details": None, "result": None,
        "error": {"code": code, "message": message},
        "source": source, "source_type": "url" if _is_url(source) else "file",
        "coverage": coverage,
    }


def main():
    parser = ChineseParser(
        description="明确选择 GLM 后识别图片或 PDF，保留请求范围与未验证的覆盖状态。",
        epilog="凭据仅来自 ZHIPU_API_KEY；脚本不写配置。默认不发送页范围限制。",
    )
    inputs = parser.add_mutually_exclusive_group(required=True)
    inputs.add_argument("--file-url", metavar="链接", help="已授权服务读取的图片或 PDF 链接")
    inputs.add_argument("--file", metavar="输入文件", help="已授权发送给 GLM 的本地图片或 PDF")
    parser.add_argument("--start-page", type=int, metavar="页号", help="起始页，从 1 开始；默认不发送")
    parser.add_argument("--end-page", type=int, metavar="页号", help="结束页，从 1 开始；默认不发送")
    parser.add_argument("--pretty", action="store_true", help="使用缩进格式输出 JSON")
    parser.add_argument("--output", "-o", metavar="新文件", help="保存 JSON，拒绝覆盖已有文件")
    args = parser.parse_args()
    output_path = Path(args.output).expanduser() if args.output else None
    if output_path and os.path.lexists(output_path):
        parser.exit(5, "输出文件已存在，请使用新文件名；未发送识别请求。\n")
    result = extract_text(
        image_source=args.file_url or args.file,
        start_page_id=args.start_page, end_page_id=args.end_page,
    )
    content = json.dumps(result, ensure_ascii=False, indent=2 if args.pretty else None)
    if output_path:
        try:
            output_path.parent.mkdir(parents=True, exist_ok=True)
            with output_path.open("x", encoding="utf-8") as stream:
                stream.write(content + "\n")
            print(f"结果已保存：{output_path}", file=sys.stderr)
        except OSError:
            parser.exit(5, "无法写入结果，请检查新文件路径、权限与剩余空间。\n")
    else:
        print(content)
        if result["ok"]:
            print("可用 --output 将结果保存为新 JSON 文件；仍需核对源页覆盖。", file=sys.stderr)
    sys.exit(0 if result["ok"] else 1)


if __name__ == "__main__":
    main()
