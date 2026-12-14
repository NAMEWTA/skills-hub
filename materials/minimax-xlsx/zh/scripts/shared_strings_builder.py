#!/usr/bin/env python3
# SPDX-License-Identifier: MIT
"""
shared_strings_builder.py — 从字符串列表中生成一个有效的 sharedStrings .xml 。

Usage (strings as command-line arguments):
    python3 shared_strings_builder.py "Revenue" "Cost" "Gross Profit" > sharedStrings.xml

Usage (strings from a file, one per line):
    python3 shared_strings_builder.py --file strings.txt > sharedStrings.xml

Usage (print index table instead of XML, for reference):
    python3 shared_strings_builder.py --index "Revenue" "Cost" "Gross Profit"
    python3 shared_strings_builder.py --index --file strings.txt

输出格式 :
    写入 stdout 的有效 xl/ sharedStrings. xml 。
    重定向到正确的路径 :
        python3 shared_strings_builder.py "A" "B" > /tmp/xlsx_work/xl/sharedStrings.xml

注释:
    - 字符串是去重复的:相同的字符串只在表格中出现过一次。
    - “ 计数” 属性等于唯一字符串的数目( 适合新文件)
      如果一个字符串出现在多个单元格中，
      手动加法“ 计数” 以额外引用的次数表示。
    - 特殊字符( &, <, >)自动为 XML - 退出。
    - 铅/拖动空间用 xml:space="保温"保存。
"""

import sys
import html
import argparse


HEADER = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
SST_NS = "http://schemas.openxmlformats.org/spreadsheetml/2006/main"


def escape_text(s: str) -> tuple[str, bool]:
    """
    Return (escaped_text, needs_preserve).
    needs_preserve是真假，如果字符串有引导或跟踪的白空间 。
    """
    escaped = html.escape(s, quote=False)
    needs_preserve = s != s.strip()
    return escaped, needs_preserve


def build_xml(strings: list[str]) -> str:
    """从唯一字符串列表中构建 sharedStrings.xml 内容 。"""
    n = len(strings)
    lines = [
        HEADER,
        f'<sst xmlns="{SST_NS}" count="{n}" uniqueCount="{n}">',
    ]
    for i, s in enumerate(strings):
        escaped, preserve = escape_text(s)
        if preserve:
            lines.append(f'  <si><t xml:space="preserve">{escaped}</t></si>'
                         f'  <!-- index {i} -->')
        else:
            lines.append(f'  <si><t>{escaped}</t></si>  <!-- index {i} -->')
    lines.append("</sst>")
    return "\n".join(lines) + "\n"


def build_index_table(strings: list[str]) -> str:
    """返回一个人读的索引表(用于代理参考，不写入文件)."""
    lines = [
        f"{'Index':<6}  String",
        "-" * 50,
    ]
    for i, s in enumerate(strings):
        lines.append(f"{i:<6}  {s!r}")
    lines.append("")
    lines.append(
        f"Total: {len(strings)} unique strings. "
        "Use these indices in <c t=\"s\"><v>N</v></c> cells."
    )
    return "\n".join(lines) + "\n"


def deduplicate(strings: list[str]) -> list[str]:
    """在保留第一发生顺序时删除重复 。"""
    seen: set[str] = set()
    result: list[str] = []
    for s in strings:
        if s not in seen:
            seen.add(s)
            result.append(s)
    return result


def load_from_file(path: str) -> list[str]:
    """从文件中读取每条非空行一个字符串 。"""
    with open(path, encoding="utf-8") as f:
        return [line.rstrip("\n") for line in f if line.strip()]


def main() -> None:
    parser = argparse.ArgumentParser(
        description="Generate xl/sharedStrings.xml from a list of strings.",
        formatter_class=argparse.RawDescriptionHelpFormatter,
        epilog=__doc__,
    )
    parser.add_argument(
        "strings",
        nargs="*",
        metavar="STRING",
        help="String values to include in the shared string table.",
    )
    parser.add_argument(
        "--file",
        "-f",
        metavar="PATH",
        help="Read strings from a file (one string per line) instead of arguments.",
    )
    parser.add_argument(
        "--index",
        action="store_true",
        help="Print a human-readable index table instead of XML output.",
    )
    args = parser.parse_args()

    if args.file:
        try:
            raw = load_from_file(args.file)
        except FileNotFoundError:
            print(f"ERROR: File not found: {args.file}", file=sys.stderr)
            sys.exit(1)
        except OSError as e:
            print(f"ERROR: Cannot read file: {e}", file=sys.stderr)
            sys.exit(1)
    else:
        raw = list(args.strings)

    if not raw:
        print(
            "ERROR: No strings provided.\n"
            "Usage: shared_strings_builder.py \"String1\" \"String2\" ...\n"
            "   or: shared_strings_builder.py --file strings.txt",
            file=sys.stderr,
        )
        sys.exit(1)

    strings = deduplicate(raw)

    if len(strings) < len(raw):
        removed = len(raw) - len(strings)
        print(
            f"Note: {removed} duplicate(s) removed. "
            f"{len(strings)} unique strings in table.",
            file=sys.stderr,
        )

    if args.index:
        print(build_index_table(strings))
    else:
        print(build_xml(strings), end="")


if __name__ == "__main__":
    main()
