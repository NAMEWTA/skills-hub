#!/usr/bin/env python3
"""
reformat_parse.py — 将已有文档转换为content.json, ,
然后交给CREATE管道(render_body.py).

支持的输入格式 :
  .md /.txt - Markdown / 纯文本
  . pdf — 从现有的 PDF 中提取文本( 显示保存为最佳效果)
  .json — 如果已经使用 content.json 格式，通过

用法 :
    python3 reformat_parse.py --input doc.md   --out content.json
    python3 reformat_parse.py --input old.pdf  --out content.json
    python3 reformat_parse.py --input data.json --out content.json

然后进入CREATE输油管:
    python3 render_body.py --tokens tokens.json --content content.json --out body.pdf

或者使用make.sh重塑，它有两个步骤:
    狂欢吧 make.sh 重归原职 --input doc.md --type 报告 --title "我的报告" --out output.pdf

退出代码: 0 成功，1 差的 args / 不支持格式，2 dep 缺失，3 剖析错误
"""

import argparse
import json
import os
import re
import sys
import importlib.util
from pathlib import Path




def ensure_deps():
    missing = []
    if importlib.util.find_spec("pypdf") is None:
        missing.append("pypdf")
    if missing:
        import subprocess
        subprocess.check_call(
            [sys.executable, "-m", "pip", "install", "--break-system-packages", "-q"] + missing
        )


ensure_deps()


# QQ Markdown / 纯文本解析器QQ
def parse_markdown(text: str) -> list:
    """
    将 Markdown 转换为 content.json 块 。
    支持:# 标题， **粗体显示**,项目列表，> 块数 (-) 点名;
    | 图表 |,直线段落。
    """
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

        # 空行——冲洗段落缓冲
        if not stripped:
            flush_para(para_buf)
            para_buf = []
            i += 1
            continue

        # ATX 标题:#######
        m = re.match(r'^(#{1,3})\s+(.*)', stripped)
        if m:
            flush_para(para_buf)
            para_buf = []
            level = len(m.group(1))
            htype = {1: "h1", 2: "h2", 3: "h3"}.get(level, "h3")
            blocks.append({"type": htype, "text": _md_inline(m.group(2))})
            i += 1
            continue

        # 显示数学块: 一行的美元，或开元。 关闭元
        if stripped.startswith("$$"):
            flush_para(para_buf)
            para_buf = []
            inline_expr = stripped[2:].rstrip("$").strip()
            if inline_expr:
                # 单线: $E = mc^ 2 美元
                blocks.append({"type": "math", "text": inline_expr})
                i += 1
            else:
                # 多行:单独开美元，然后是表达行，然后是美元
                math_lines = []
                i += 1
                while i < len(lines) and lines[i].strip() != "$$":
                    math_lines.append(lines[i])
                    i += 1
                if i < len(lines):
                    i += 1  # 跳过关闭美元
                blocks.append({"type": "math", "text": "\n".join(math_lines).strip()})
            continue

        # 栅栏代码块:`` ' 或QQ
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
                i += 1  # 跳过关闭栅栏
            blocks.append({"type": "code", "text": "\n".join(code_lines)})
            continue

        # Blockquote – 点名
        if stripped.startswith(">"):
            flush_para(para_buf)
            para_buf = []
            qt = re.sub(r'^>\s*', '', stripped)
            blocks.append({"type": "callout", "text": _md_inline(qt)})
            i += 1
            continue

        # 无序弹: -, *, +
        if re.match(r'^[-*+]\s+', stripped):
            flush_para(para_buf)
            para_buf = []
            text_part = re.sub(r'^[-*+]\s+', '', stripped)
            blocks.append({"type": "bullet", "text": _md_inline(text_part)})
            i += 1
            continue

        # 顺序列表:1. 2等 ^ 编号(预置柜台在render_body中)
        if re.match(r'^\d+\.\s+', stripped):
            flush_para(para_buf)
            para_buf = []
            text_part = re.sub(r'^\d+\.\s+', '', stripped)
            blocks.append({"type": "numbered", "text": _md_inline(text_part)})
            i += 1
            continue

        # 表:  ⁇   ⁇   ⁇   ⁇
        if stripped.startswith("|"):
            flush_para(para_buf)
            para_buf = []
            table_lines = []
            while i < len(lines) and lines[i].strip().startswith("|"):
                table_lines.append(lines[i].strip())
                i += 1
            # 删除分隔行( QQ- QQ- QQ)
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
                # 单行——作为段落处理
                blocks.append({"type": "body", "text": " | ".join(parsed[0])})
            continue

        # 水平规则 ~ 空格
        if re.match(r'^[-*_]{3,}$', stripped):
            flush_para(para_buf)
            para_buf = []
            blocks.append({"type": "spacer", "pt": 16})
            i += 1
            continue

        # 纯文本 + 累积到段落
        para_buf.append(stripped)
        i += 1

    flush_para(para_buf)
    return blocks


def _md_inline(text: str) -> str:
    """将内置的 Markdown 转换为 ReportLab XML 标记 。"""
    # 粗体: ** text ** 或 __text__
    text = re.sub(r'\*\*(.+?)\*\*', r'<b>\1</b>', text)
    text = re.sub(r'__(.+?)__',     r'<b>\1</b>', text)
    # 斜体 : * text * 或 _ text_
    text = re.sub(r'\*(.+?)\*', r'<i>\1</i>', text)
    text = re.sub(r'_(.+?)_',   r'<i>\1</i>', text)
    # 内含代码:`code`
    text = re.sub(r'`(.+?)`', r'<font name="Courier">\1</font>', text)
    # 脱下标记链接，保留文本
    text = re.sub(r'\[(.+?)\]\(.+?\)', r'\1', text)
    return text


# PDF 文本提取器
def parse_pdf(pdf_path: str) -> list:
    """
    从已有的 PDF 中提取文本，并转换为 content.json 块 。
    最佳效果: 可用字体大小的高度检测标题，
    否则，就回到拆分段落。
    """
    from pypdf import PdfReader

    reader = PdfReader(pdf_path)
    all_text = []

    for page in reader.pages:
        text = page.extract_text()
        if text:
            all_text.append(text.strip())

    full_text = "\n\n".join(all_text)

    # 将提取的 PDF 文本作为纯文本 / 淡化标记
    # (大多数PDFs丢失格式化——我们尽力)
    return parse_plain(full_text)


def parse_plain(text: str) -> list:
    """
    高压纯文本解析器。
    短的 ALL-CAPS 或标题大小写行 ~ 标题 。
    其他一切——段落。
    """
    blocks = []
    paragraphs = re.split(r'\n{2,}', text.strip())

    for para in paragraphs:
        para = para.strip()
        if not para:
            continue

        lines = para.splitlines()

        # 单条短线，看起来像一条头
        if len(lines) == 1 and len(para) < 80:
            if para.isupper() or re.match(r'^[A-Z][^.!?]*$', para):
                blocks.append({"type": "h1", "text": para.title()})
                continue

        # 项目符号列表
        if lines[0].startswith(("- ", "• ", "* ")):
            for line in lines:
                text_part = re.sub(r'^[-•*]\s+', '', line.strip())
                if text_part:
                    blocks.append({"type": "bullet", "text": text_part})
            continue

        # 正常段落
        blocks.append({"type": "body", "text": " ".join(lines)})

    return blocks


# QQ 通道验证器 QQ
VALID_TYPES = {"h1","h2","h3","body","bullet","numbered","callout","table",
               "image","code","math","divider","caption","pagebreak","spacer"}

def validate_content_json(data: list) -> tuple[list, list]:
    """Return (valid_blocks, warnings)."""
    valid, warnings = [], []
    for i, block in enumerate(data):
        if not isinstance(block, dict):
            warnings.append(f"Block {i}: not a dict, skipped")
            continue
        btype = block.get("type")
        if btype not in VALID_TYPES:
            warnings.append(f"Block {i}: unknown type '{btype}', kept as-is")
        valid.append(block)
    return valid, warnings


# 调度员
def parse_file(input_path: str) -> tuple[list, list]:
    """Return (blocks, warnings)."""
    ext = Path(input_path).suffix.lower()

    if ext in (".md", ".txt", ".markdown"):
        with open(input_path, encoding="utf-8", errors="replace") as f:
            text = f.read()
        blocks = parse_markdown(text)
        return blocks, []

    if ext == ".pdf":
        blocks = parse_pdf(input_path)
        return blocks, ["PDF text extraction is best-effort — review content.json before rendering"]

    if ext == ".json":
        with open(input_path) as f:
            data = json.load(f)
        if isinstance(data, list):
            return validate_content_json(data)
        # 可能是一个元编译器{"内容":[...]}
        if isinstance(data, dict) and "content" in data:
            return validate_content_json(data["content"])
        return [], [f"JSON file does not contain a list of content blocks"]

    return [], [f"Unsupported file type: {ext}. Supported: .md .txt .pdf .json"]


# ── CLI ────────────────────────────────────────────────────────────────────────
def main():
    parser = argparse.ArgumentParser(description="Parse a document into content.json")
    parser.add_argument("--input", required=True, help="Input file (.md, .txt, .pdf, .json)")
    parser.add_argument("--out",   default="content.json", help="Output content.json path")
    args = parser.parse_args()

    if not os.path.exists(args.input):
        print(json.dumps({"status": "error", "error": f"File not found: {args.input}"}),
              file=sys.stderr)
        sys.exit(1)

    try:
        blocks, warnings = parse_file(args.input)
    except Exception as e:
        import traceback
        print(json.dumps({"status": "error", "error": str(e),
                          "trace": traceback.format_exc()}), file=sys.stderr)
        sys.exit(3)

    if not blocks:
        print(json.dumps({
            "status":   "error",
            "error":    "No content blocks extracted",
            "warnings": warnings,
        }), file=sys.stderr)
        sys.exit(3)

    with open(args.out, "w", encoding="utf-8") as f:
        json.dump(blocks, f, indent=2, ensure_ascii=False)

    result = {
        "status":      "ok",
        "out":         args.out,
        "block_count": len(blocks),
        "warnings":    warnings,
    }
    print(json.dumps(result, indent=2))

    print(f"\n── Parsed {args.input} ─────────────────────────────────────",
          file=sys.stderr)
    print(f"  Blocks : {len(blocks)}", file=sys.stderr)

    type_counts: dict = {}
    for b in blocks:
        type_counts[b.get("type","?")] = type_counts.get(b.get("type","?"), 0) + 1
    for t, n in sorted(type_counts.items()):
        print(f"    {t:12} × {n}", file=sys.stderr)

    if warnings:
        print(f"  Warnings:", file=sys.stderr)
        for w in warnings:
            print(f"    ⚠  {w}", file=sys.stderr)
    print(f"\n  Next: bash make.sh run --content {args.out} --title '...' --type ...",
          file=sys.stderr)
    print("", file=sys.stderr)


if __name__ == "__main__":
    main()
