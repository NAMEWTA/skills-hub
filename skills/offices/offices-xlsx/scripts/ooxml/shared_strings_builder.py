#!/usr/bin/env python3
# SPDX-License-Identifier: MIT
"""根据字符串生成共享字符串 XML，自动去重和转义。
用法：shared_strings_builder.py "收入" "成本"；或 --file 文本列表；--index 显示索引。
每个不同字符串只出现一次；生成的 count 先设为项数，多格复用时须按实际引用次数更新。"""
import sys
import sys
import html
import argparse
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))
from xlsx_common import ChineseArgumentParser
HEADER = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
SST_NS = 'http://schemas.openxmlformats.org/spreadsheetml/2006/main'

def escape_text(s: str) -> tuple[str, bool]:
    """返回 XML 转义文本以及是否需要保留前后空格。"""
    escaped = html.escape(s, quote=False)
    needs_preserve = s != s.strip()
    return (escaped, needs_preserve)

def build_xml(strings: list[str]) -> str:
    """由去重后的字符串列表生成共享字符串 XML。"""
    n = len(strings)
    lines = [HEADER, f'<sst xmlns="{SST_NS}" count="{n}" uniqueCount="{n}">']
    for i, s in enumerate(strings):
        escaped, preserve = escape_text(s)
        if preserve:
            lines.append(f'  <si><t xml:space="preserve">{escaped}</t></si>  <!-- 索引 {i} -->')
        else:
            lines.append(f'  <si><t>{escaped}</t></si>  <!-- 索引 {i} -->')
    lines.append('</sst>')
    return '\n'.join(lines) + '\n'

def build_index_table(strings: list[str]) -> str:
    """生成供智能体读取的中文索引表。"""
    lines = [f"{'索引':<6}  文本", '-' * 50]
    for i, s in enumerate(strings):
        lines.append(f'{i:<6}  {s!r}')
    lines.append('')
    lines.append(f'合计：{len(strings)} 个不同字符串；在 <c t="s"><v>N</v></c> 中使用对应索引。')
    return '\n'.join(lines) + '\n'

def deduplicate(strings: list[str]) -> list[str]:
    """去重并保留第一次出现的顺序。"""
    seen: set[str] = set()
    result: list[str] = []
    for s in strings:
        if s not in seen:
            seen.add(s)
            result.append(s)
    return result

def load_from_file(path: str) -> list[str]:
    """按非空行读取字符串，不删除行内或行末空格。"""
    with open(path, encoding='utf-8') as f:
        return [line.rstrip('\n') for line in f if line.strip()]

def main() -> None:
    parser = ChineseArgumentParser(description='根据字符串列表生成 xl/sharedStrings.xml。', formatter_class=argparse.RawDescriptionHelpFormatter, epilog=__doc__)
    parser.add_argument('strings', nargs='*', metavar='STRING', help='要加入共享字符串表的文本')
    parser.add_argument('--file', '-f', metavar='PATH', help='从文件读取文本，每行一项')
    parser.add_argument('--index', action='store_true', help='输出中文索引表，供检查和引用')
    args = parser.parse_args()
    if args.file:
        try:
            raw = load_from_file(args.file)
        except FileNotFoundError:
            print(f'错误：找不到文件：{args.file}', file=sys.stderr)
            sys.exit(1)
        except OSError as e:
            print(f'错误：无法读取文件：{e}', file=sys.stderr)
            sys.exit(1)
    else:
        raw = list(args.strings)
    if not raw:
        print('错误：没有提供字符串。\n用法：shared_strings_builder.py "文本一" "文本二" ...\n   或：shared_strings_builder.py --file strings.txt', file=sys.stderr)
        sys.exit(1)
    strings = deduplicate(raw)
    if len(strings) < len(raw):
        removed = len(raw) - len(strings)
        print(f'提示：{removed} 个重复字符串已移除。{len(strings)} 个不同字符串写入表中。', file=sys.stderr)
    if args.index:
        print(build_index_table(strings))
    else:
        print(build_xml(strings), end='')
if __name__ == '__main__':
    main()
