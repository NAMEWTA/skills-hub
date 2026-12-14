#!/usr/bin/env python3
"""
GLM-OCR CLI

GLM-OCR视觉模型的命令线接口。

用法 :
    python scripts/glm_ocr_cli.py --file-url "URL"
    python scripts/glm_ocr_cli.py --file-url "URL" --pretty
"""

import argparse
import base64
import io
import json
import logging
import mimetypes
import os
import sys
from pathlib import Path
from typing import Any
from urllib.parse import urlparse

try:
    import requests
except ImportError:
    print(
        "Error: Missing dependency 'requests'. Install with: pip install -r scripts/requirements.txt",
        file=sys.stderr,
    )
    sys.exit(2)

# 修复 Windows 控制台编码
if sys.platform == "win32":
    sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding="utf-8", errors="replace")
    sys.stderr = io.TextIOWrapper(sys.stderr.buffer, encoding="utf-8", errors="replace")

logger = logging.getLogger(__name__)

# =============================================================================
# 常数
# =============================================================================

DEFAULT_TIMEOUT = 60  # 秒数
API_GUIDE_URL = "https://open.bigmodel.cn/usercenter/apikeys"
DEFAULT_API_URL = "https://open.bigmodel.cn/api/paas/v4/layout_parsing"

# =============================================================================
# 环境
# =============================================================================

_env_loaded = False


def _load_env():
    """如果可用，装入 .env 文件 。"""
    global _env_loaded
    if _env_loaded:
        return

    env_file = Path(__file__).parent.parent / ".env"
    if env_file.exists():
        try:
            with open(env_file, "r", encoding="utf-8") as f:
                for line in f:
                    line = line.strip()
                    if not line or line.startswith("#") or "=" not in line:
                        continue
                    key, value = line.split("=", 1)
                    key = key.strip()
                    value = value.strip()
                    if key and key not in os.environ:
                        os.environ[key] = value
        except OSError as e:
            logger.debug(f"Failed to load .env: {e}")

    _env_loaded = True


def _get_env(key: str, *fallback_keys: str) -> str:
    """获取带有倒置键的环境变量 。"""
    _load_env()
    value = os.getenv(key, "").strip()
    if value:
        return value
    for fallback in fallback_keys:
        value = os.getenv(fallback, "").strip()
        if value:
            logger.debug(f"Using fallback env var: {fallback}")
            return value
    return ""


def get_config() -> tuple[str, str]:
    """
    从环境获取API URL和密钥。

    回返情况:
        ⁇ (api_url,api_key)

    加薪数 :
        ValueError: 如果未配置
    """
    api_key = _get_env("ZHIPU_API_KEY")

    if not api_key:
        raise ValueError(
            f"ZHIPU_API_KEY not configured. Get your API key at: {API_GUIDE_URL}"
        )

    # 安全性:使用固定的官方端点，避免通过自定义 URL 进行密钥过滤。
    return DEFAULT_API_URL, api_key


# =============================================================================
# 文件工具
# =============================================================================


def _is_url(path: str) -> bool:
    """检查给定的路径是否为 URL 。"""
    try:
        result = urlparse(path)
        return all([result.scheme, result.netloc]) and result.scheme in (
            "http",
            "https",
        )
    except Exception:
        return False


def _encode_file(file_path: str) -> tuple[str, str]:
    """
    将本地文件编码为基数64数据URI 。

    回返情况:
        ⁇ (data_uri,error_message)
        成功时，error_message 是空的。
    """
    path = Path(file_path)
    if not path.exists():
        return "", f"File not found: {file_path}"
    if not path.is_file():
        return "", f"Not a regular file: {file_path}"

    # 猜测 MIME 类型，回落到应用程序/ octet- stream
    mime, _ = mimetypes.guess_type(str(path))
    if not mime:
        mime = "application/octet-stream"

    try:
        data = path.read_bytes()
        b64 = base64.b64encode(data).decode("ascii")
        return f"data:{mime};base64,{b64}", ""
    except Exception as e:
        return "", f"Failed to read file: {e}"


# =============================================================================
# API 请求
# =============================================================================


def _make_api_request(api_url: str, api_key: str, payload: dict) -> dict:
    """
    使GLM-OCR API请求。

    参数 :
        api_url: API端点URL
        api_key: API 键
        有效载荷: 请求有效载荷

    回返情况:
        API 响应命令

    加薪数 :
        RuntimeError: 在API错误上
    """
    headers = {"Authorization": f"Bearer {api_key}", "Content-Type": "application/json"}

    timeout = float(os.getenv("GLM_OCR_TIMEOUT", str(DEFAULT_TIMEOUT)))

    try:
        resp = requests.post(api_url, json=payload, headers=headers, timeout=timeout)
    except requests.Timeout:
        raise RuntimeError(f"API request timed out after {timeout}s")
    except requests.RequestException as e:
        raise RuntimeError(f"API request failed: {e}")

    # 处理 HTTP 错误
    if resp.status_code != 200:
        error_detail = ""
        try:
            error_body = resp.json()
            if isinstance(error_body, dict):
                error_detail = str(
                    error_body.get("error", {}).get("message", "")
                ).strip()
        except Exception:
            pass

        if not error_detail:
            error_detail = (resp.text[:200] or "No response body").strip()

        if resp.status_code == 401 or resp.status_code == 403:
            raise RuntimeError(
                f"Authentication failed ({resp.status_code}): {error_detail}"
            )
        elif resp.status_code == 429:
            raise RuntimeError(f"API rate limit exceeded (429): {error_detail}")
        elif resp.status_code >= 500:
            raise RuntimeError(
                f"API service error ({resp.status_code}): {error_detail}"
            )
        else:
            raise RuntimeError(f"API error ({resp.status_code}): {error_detail}")

    # 解析响应
    try:
        result = resp.json()
    except Exception:
        raise RuntimeError(f"Invalid JSON response: {resp.text[:200]}")

    # 检查 API - 级别错误
    if "error" in result:
        raise RuntimeError(f"API error: {result['error']}")

    return result


# =============================================================================
# 主 API 键
# =============================================================================


def extract_text(
    image_source: str, model: str = "glm-ocr", **options
) -> dict[str, Any]:
    """
    使用 GLM-OCR 排版解析 API 从图像或 PDF 中提取文本 。

    参数 :
        image_source: URL 或本地文件路径到图像/ PDF
        模型:要使用的模型(glm-ocr等)
        **选项: 附加的 API 选项:
            - return_crop_images: bul - 是否返回已裁剪的图像( 默认: 假)
            - need_layout_visualization: bul - 是否需要布局可视化
            - start_page_id: int - 开始页 ID for PDF
            - end_page_id: int - PDF的结束页 ID

    回返情况:
        {
            "Ok":对，
            "文本":"OCR提取的文本(md_results)...",
            " layout_details " :[.],#布局分析结果
            "结果":{原始API结果},
            "误"曰:无，
            "来源":"原来源"," ⁇ "
            "source_type":"url"或"file"  ⁇ 
        }
        错误时 :
        {
            "Ok":虚实，
            "文字":",",",".....
            " layout_details " :无，
            "结果":无，
            " ⁇ ":{"码"曰:‘......,"消息"曰:‘......〕
            "来源":"原来源"," ⁇ "
            "source_type":"url"或"file"  ⁇ 
        }
    """
    # 获取配置
    try:
        api_url, api_key = get_config()
    except ValueError as e:
        return _error("CONFIG_ERROR", str(e), image_source)

    # 确定是 URL 还是本地文件
    is_url = _is_url(image_source)
    if is_url:
        file_payload = image_source
    else:
        file_payload, encode_err = _encode_file(image_source)
        if encode_err:
            return _error("INPUT_ERROR", encode_err, image_source)

    # 构建请求的有效载荷
    payload = {
        "model": model,
        "file": file_payload,
        "return_crop_images": options.get("return_crop_images", False),
        "need_layout_visualization": options.get("need_layout_visualization", False),
        "start_page_id": options.get("start_page_id", 1),
        "end_page_id": options.get("end_page_id", 2),
    }

    # 拨打 API
    try:
        result = _make_api_request(api_url, api_key, payload)
    except RuntimeError as e:
        return _error("API_ERROR", str(e), image_source)

    # 从回复中提取文本
    try:
        extracted_text = _extract_text(result)
    except ValueError as e:
        return _error("API_ERROR", str(e), image_source)

    # 提取布局细节
    layout_details = result.get("layout_details")

    return {
        "ok": True,
        "text": extracted_text,
        "layout_details": layout_details,
        "result": result,
        "error": None,
        "source": image_source,
        "source_type": "url" if is_url else "file",
    }


def _extract_text(result) -> str:
    """从 GLM-OCR 版式解析 API 响应中提取文本 。"""
    if not isinstance(result, dict):
        raise ValueError("Invalid response schema: response must be an object")

    # 格式 1:布局解析 API 响应( md_results 字段)
    if "md_results" in result:
        md_results = result["md_results"]
        if isinstance(md_results, str):
            return md_results

    # 格式 2 : Nested 数据字段
    if "data" in result and isinstance(result["data"], dict):
        data = result["data"]
        if "md_results" in data and isinstance(data["md_results"], str):
            return data["md_results"]

    raise ValueError(
        f"Invalid response schema: unable to extract text from {list(result.keys())}"
    )


def _error(code: str, message: str, source: str) -> dict:
    """创建错误响应 。"""
    return {
        "ok": False,
        "text": "",
        "layout_details": None,
        "result": None,
        "error": {"code": code, "message": message},
        "source": source,
        "source_type": "url" if _is_url(source) else "file",
    }


# =============================================================================
# CLI 接口
# =============================================================================


def main():
    parser = argparse.ArgumentParser(
        description="GLM-OCR - Extract text from images and PDFs",
        formatter_class=argparse.RawDescriptionHelpFormatter,
        epilog="""
Examples:
  # Extract from URL
  python scripts/glm_ocr_cli.py --file-url "https://example.com/image.jpg"

  # Extract from local file
  python scripts/glm_ocr_cli.py --file /path/to/image.jpg

  # Save result to file
  python scripts/glm_ocr_cli.py --file photo.png --output result.json --pretty

Configuration:
  Run: python scripts/config_setup.py setup
    Or set in .env: ZHIPU_API_KEY
        """,
    )

    # 输入( 需要 --file-url 或 --file 之一)
    input_group = parser.add_mutually_exclusive_group(required=True)
    input_group.add_argument("--file-url", help="URL to image/PDF")
    input_group.add_argument("--file", help="Path to local image/PDF file")

    # 输出选项
    parser.add_argument(
        "--pretty", action="store_true", help="Pretty-print JSON output"
    )
    parser.add_argument(
        "--output", "-o", metavar="FILE", help="Save result to JSON file"
    )

    args = parser.parse_args()

    # 确定源
    source = args.file_url or args.file

    # 摘录文本
    result = extract_text(image_source=source)

    # 格式输出
    indent = 2 if args.pretty else None
    json_output = json.dumps(result, indent=indent, ensure_ascii=False)

    # 保存为文件或打印
    if args.output:
        try:
            output_path = Path(args.output).resolve()
            output_path.parent.mkdir(parents=True, exist_ok=True)
            output_path.write_text(json_output, encoding="utf-8")
            print(f"Result saved to: {output_path}", file=sys.stderr)
        except (PermissionError, OSError) as e:
            print(f"Error: Cannot write to {args.output}: {e}", file=sys.stderr)
            sys.exit(5)
    else:
        print(json_output)
        if result["ok"]:
            print("Tip: Use --output result.json to save the result", file=sys.stderr)

    # 基于结果的退出代码
    sys.exit(0 if result["ok"] else 1)


if __name__ == "__main__":
    main()
