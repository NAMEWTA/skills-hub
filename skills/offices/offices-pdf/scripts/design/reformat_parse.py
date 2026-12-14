#!/usr/bin/env python3
"""解析 Markdown、文本、PDF 或 JSON 为 content.json。PDF 文字恢复属于尽力解析，需要人工核对结构。用法：python reformat_parse.py --input 输入.md --out content.json。"""

import argparse
import sys as _sys
from pathlib import Path as _Path
_sys.path.insert(0, str(_Path(__file__).resolve().parents[1]))
from _cli_zh import localize_argparse
localize_argparse(argparse)
import json
import os
import re
import sys
import importlib.util
from pathlib import Path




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


# ── Markdown 与文本解析器 ───────────────────────────────────────────────
def parse_markdown(text: str) -> list:
    """将 Markdown 标题、段落、列表、表格、引用、图片、代码和公式转换为内容块。"""
    blocks = []
    lines  = text.splitlines()
    i = 0

    def flush_para(buf: list):
        t = " ".join(buf).strip()
        if t:
            blocks.append({"type": "body", "text": _md_inline(t)})

    para_buf = []

    while i < len(lines):
        line = lines[i]
        stripped = line.strip()

        # 遇到空行时输出段落缓冲区
        if not stripped:
            flush_para(para_buf)
            para_buf = []
            i += 1
            continue

        # 井号标题：#、##、###
        m = re.match(r'^(#{1,3})\s+(.*)', stripped)
        if m:
            flush_para(para_buf)
            para_buf = []
            level = len(m.group(1))
            htype = {1: "h1", 2: "h2", 3: "h3"}.get(level, "h3")
            blocks.append({"type": htype, "text": _md_inline(m.group(2))})
            i += 1
            continue

        # 独立公式支持单行或成对分隔的 $$
        if stripped.startswith("$$"):
            flush_para(para_buf)
            para_buf = []
            inline_expr = stripped[2:].rstrip("$").strip()
            if inline_expr:
                # 单行公式示例：$$E = mc^2$$
                blocks.append({"type": "math", "text": inline_expr})
                i += 1
            else:
                # 多行公式：单独起止 $$，中间为表达式
                math_lines = []
                i += 1
                while i < len(lines) and lines[i].strip() != "$$":
                    math_lines.append(lines[i])
                    i += 1
                if i < len(lines):
                    i += 1  # 跳过结束标记 $$
                blocks.append({"type": "math", "text": "\n".join(math_lines).strip()})
            continue

        # 围栏代码块使用 ``` 或 ~~~
        if stripped.startswith("```") or stripped.startswith("~~~"):
            flush_para(para_buf)
            para_buf = []
            fence = stripped[:3]
            code_lines = []
            i += 1
            while i < len(lines) and not lines[i].strip().startswith(fence):
                code_lines.append(lines[i])
                i += 1
            if i < len(lines):
                i += 1  # 跳过代码块结束标记
            blocks.append({"type": "code", "text": "\n".join(code_lines)})
            continue

        # 引用块转换为强调框
        if stripped.startswith(">"):
            flush_para(para_buf)
            para_buf = []
            qt = re.sub(r'^>\s*', '', stripped)
            blocks.append({"type": "callout", "text": _md_inline(qt)})
            i += 1
            continue

        # 无序列表标记：-、*、+
        if re.match(r'^[-*+]\s+', stripped):
            flush_para(para_buf)
            para_buf = []
            text_part = re.sub(r'^[-*+]\s+', '', stripped)
            blocks.append({"type": "bullet", "text": _md_inline(text_part)})
            i += 1
            continue

        # 有序列表转换为 numbered，由正文渲染器连续计数
        if re.match(r'^\d+\.\s+', stripped):
            flush_para(para_buf)
            para_buf = []
            text_part = re.sub(r'^\d+\.\s+', '', stripped)
            blocks.append({"type": "numbered", "text": _md_inline(text_part)})
            i += 1
            continue

        # 表格使用竖线分隔单元格
        if stripped.startswith("|"):
            flush_para(para_buf)
            para_buf = []
            table_lines = []
            while i < len(lines) and lines[i].strip().startswith("|"):
                table_lines.append(lines[i].strip())
                i += 1
            # 移除表头分隔行（|---|---|）
            data_rows = [r for r in table_lines if not re.match(r'^\|[-:| ]+\|$', r)]
            parsed = []
            for row in data_rows:
                cells = [c.strip() for c in row.strip("|").split("|")]
                parsed.append(cells)
            if len(parsed) >= 2:
                blocks.append({
                    "type":    "table",
                    "headers": parsed[0],
                    "rows":    parsed[1:],
                })
            elif len(parsed) == 1:
                # 单行内容按段落处理
                blocks.append({"type": "body", "text": " | ".join(parsed[0])})
            continue

        # 分隔线转换为留白
        if re.match(r'^[-*_]{3,}$', stripped):
            flush_para(para_buf)
            para_buf = []
            blocks.append({"type": "spacer", "pt": 16})
            i += 1
            continue

        # 普通文本累积到段落缓冲区
        para_buf.append(stripped)
        i += 1

    flush_para(para_buf)
    return blocks


def _md_inline(text: str) -> str:
    """将行内 Markdown 转换为 ReportLab XML 标记。"""
    # 粗体语法：**文字** 或 __文字__
    text = re.sub(r'\*\*(.+?)\*\*', r'<b>\1</b>', text)
    text = re.sub(r'__(.+?)__',     r'<b>\1</b>', text)
    # 斜体语法：*文字* 或 _文字_
    text = re.sub(r'\*(.+?)\*', r'<i>\1</i>', text)
    text = re.sub(r'_(.+?)_',   r'<i>\1</i>', text)
    # 行内代码使用反引号
    text = re.sub(r'`(.+?)`', r'<font name="Courier">\1</font>', text)
    # 去除 Markdown 链接语法并保留文字
    text = re.sub(r'\[(.+?)\]\(.+?\)', r'\1', text)
    return text


# ── PDF 文字提取 ─────────────────────────────────────────────────────────
def parse_pdf(pdf_path: str) -> list:
    """提取 PDF 文字并启发式恢复标题和段落，不保证恢复原始表格、图片和阅读顺序。"""
    from pypdf import PdfReader

    reader = PdfReader(pdf_path)
    all_text = []

    for page in reader.pages:
        text = page.extract_text()
        if text:
            all_text.append(text.strip())

    full_text = "\n\n".join(all_text)

    # 按纯文本或简化 Markdown 处理提取文字
    # PDF 提取通常丢失格式，必须核对恢复结果
    return parse_plain(full_text)


def parse_plain(text: str) -> list:
    """按空行划分段落，并启发式识别短标题和列表。"""
    blocks = []
    paragraphs = re.split(r'\n{2,}', text.strip())

    for para in paragraphs:
        para = para.strip()
        if not para:
            continue

        lines = para.splitlines()

        # 启发式识别类似标题的短行
        if len(lines) == 1 and len(para) < 80:
            if para.isupper() or re.match(r'^[A-Z][^.!?]*$', para):
                blocks.append({"type": "h1", "text": para.title()})
                continue

        # 列表项
        if lines[0].startswith(("- ", "• ", "* ")):
            for line in lines:
                text_part = re.sub(r'^[-•*]\s+', '', line.strip())
                if text_part:
                    blocks.append({"type": "bullet", "text": text_part})
            continue

        # 普通段落
        blocks.append({"type": "body", "text": " ".join(lines)})

    return blocks


# ── 内容块直通校验 ─────────────────────────────────────────────────────
VALID_TYPES = {"h1","h2","h3","body","bullet","numbered","callout","table",
               "image","code","math","divider","caption","pagebreak","spacer"}

def validate_content_json(data: list) -> tuple[list, list]:
    """返回有效内容块和警告。"""
    valid, warnings = [], []
    for i, block in enumerate(data):
        if not isinstance(block, dict):
            warnings.append(f"第 {i} 个内容块不是对象，已跳过")
            continue
        btype = block.get("type")
        if btype not in VALID_TYPES:
            warnings.append(f"第 {i} 个内容块的类型“{btype}”未知，已保留，请在生成前处理")
        valid.append(block)
    return valid, warnings


# ── 格式分派 ─────────────────────────────────────────────────────────────────
def parse_file(input_path: str) -> tuple[list, list]:
    """按文件扩展名解析，返回内容块和警告。"""
    ext = Path(input_path).suffix.lower()

    if ext in (".md", ".txt", ".markdown"):
        with open(input_path, encoding="utf-8", errors="replace") as f:
            text = f.read()
        blocks = parse_markdown(text)
        return blocks, []

    if ext == ".pdf":
        blocks = parse_pdf(input_path)
        return blocks, ["PDF 文字提取可能丢失结构，请在生成前检查 content.json"]

    if ext == ".json":
        with open(input_path) as f:
            data = json.load(f)
        if isinstance(data, list):
            return validate_content_json(data)
        # 兼容 {"content": [...]} 包装结构
        if isinstance(data, dict) and "content" in data:
            return validate_content_json(data["content"])
        return [], [f"JSON 文件不包含内容块数组"]

    return [], [f"不支持文件类型 {ext}；可用类型为 .md、.txt、.pdf、.json"]


# ── 命令行入口 ────────────────────────────────────────────────────────────────────────
def main():
    parser = argparse.ArgumentParser(description="将文档解析为 content.json")
    parser.add_argument("--input", required=True, help="输入文件（.md、.txt、.pdf、.json）")
    parser.add_argument("--out",   default="content.json", help="输出 content.json 路径")
    args = parser.parse_args()

    if not os.path.exists(args.input):
        print(json.dumps({"status": "error", "error": f"找不到文件：{args.input}"}, ensure_ascii=False),
              file=sys.stderr)
        sys.exit(1)

    try:
        blocks, warnings = parse_file(args.input)
    except Exception as e:
        import traceback
        print(json.dumps({"status": "error", "error": f"执行失败：{e}",
                          "trace": traceback.format_exc()}, ensure_ascii=False), file=sys.stderr)
        sys.exit(3)

    if not blocks:
        print(json.dumps({
            "status":   "error",
            "error":    "未提取到内容块",
            "warnings": warnings,
        }, ensure_ascii=False), file=sys.stderr)
        sys.exit(3)

    with open(args.out, "w", encoding="utf-8") as f:
        json.dump(blocks, f, indent=2, ensure_ascii=False)

    result = {
        "status":      "ok",
        "out":         args.out,
        "block_count": len(blocks),
        "warnings":    warnings,
    }
    print(json.dumps(result, indent=2, ensure_ascii=False))

    print(f"\n── 已解析 {args.input} ─────────────────────────────────────",
          file=sys.stderr)
    print(f"  内容块： {len(blocks)}", file=sys.stderr)

    type_counts: dict = {}
    for b in blocks:
        type_counts[b.get("type","?")] = type_counts.get(b.get("type","?"), 0) + 1
    for t, n in sorted(type_counts.items()):
        print(f"    {t:12} × {n}", file=sys.stderr)

    if warnings:
        print(f"  警告：", file=sys.stderr)
        for w in warnings:
            print(f"    ⚠  {w}", file=sys.stderr)
    print(f"\n  下一步：bash scripts/design/make.sh run --content {args.out} --title '...' --type ...",
          file=sys.stderr)
    print("", file=sys.stderr)


if __name__ == "__main__":
    main()
