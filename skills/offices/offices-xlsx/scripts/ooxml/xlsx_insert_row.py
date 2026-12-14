#!/usr/bin/env python3
# SPDX-License-Identifier: MIT
"""在解包后的单工作表文件插入一行，写入文本、数值和公式并复制样式。
使用 --at 指定位置，--text A=水电费用，--values B=3000，--formula F=SUM(B{row}:E{row})。
内部调用整体平移脚本；多工作表需先规划依赖，不能直接使用此入口。"""
import sys
import argparse
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))
from xlsx_common import ChineseArgumentParser
import os
import re
import subprocess
import sys
import xml.dom.minidom
import xml.etree.ElementTree as ET
NS_SS = 'http://schemas.openxmlformats.org/spreadsheetml/2006/main'
NS_REL = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships'
ET.register_namespace('', NS_SS)
ET.register_namespace('r', NS_REL)
ET.register_namespace('xdr', 'http://schemas.openxmlformats.org/drawingml/2006/spreadsheetDrawing')
ET.register_namespace('x14', 'http://schemas.microsoft.com/office/spreadsheetml/2009/9/main')
ET.register_namespace('xr2', 'http://schemas.microsoft.com/office/spreadsheetml/2015/revision2')
ET.register_namespace('mc', 'http://schemas.openxmlformats.org/markup-compatibility/2006')

def _tag(local: str) -> str:
    return f'{{{NS_SS}}}{local}'

def _write_tree(tree: ET.ElementTree, path: str) -> None:
    tree.write(path, encoding='unicode', xml_declaration=False)
    with open(path, 'r', encoding='utf-8') as fh:
        raw = fh.read()
    try:
        dom = xml.dom.minidom.parseString(raw.encode('utf-8'))
        pretty = dom.toprettyxml(indent='  ', encoding='utf-8').decode('utf-8')
        lines = [line for line in pretty.splitlines() if line.strip()]
        with open(path, 'w', encoding='utf-8') as fh:
            fh.write('\n'.join(lines) + '\n')
    except Exception:
        pass

def col_number(s: str) -> int:
    n = 0
    for c in s.upper():
        n = n * 26 + (ord(c) - 64)
    return n

def find_ws_path(work_dir: str, sheet_name: str | None) -> str:
    from xlsx_common import worksheet_path
    try:
        return worksheet_path(work_dir, sheet_name)
    except (OSError, ValueError, ET.ParseError) as error:
        print(f'错误：{error}', file=sys.stderr)
        raise SystemExit(1)

def add_shared_string(work_dir: str, text: str) -> int:
    from xlsx_common import add_shared_string as append_string
    return append_string(work_dir, text)

def get_row_styles(ws_tree: ET.ElementTree, row_num: int) -> dict[str, int]:
    """读取一行的列字母到样式索引的映射。"""
    styles = {}
    for row_el in ws_tree.getroot().iter(_tag('row')):
        if row_el.get('r') == str(row_num):
            for c in row_el:
                ref = c.get('r', '')
                col_str = re.match('([A-Z]+)', ref)
                if col_str:
                    styles[col_str.group(1)] = int(c.get('s', '0'))
            break
    return styles

def parse_kv(specs: list[str] | None) -> dict[str, str]:
    if not specs:
        return {}
    result = {}
    for spec in specs:
        col, _, val = spec.partition('=')
        result[col.upper()] = val
    return result

def main() -> None:
    parser = ChineseArgumentParser(description='在解包后的单工作表文件中插入数据行')
    parser.add_argument('work_dir', help='解包后的工作目录')
    parser.add_argument('--at', type=int, required=True, help='插入位置行号，原有行向下平移')
    parser.add_argument('--sheet', default=None, help='工作表名称，默认第一张')
    parser.add_argument('--text', nargs='+', default=None, help='文本单元格：COL=VALUE，例如 A=水电费用')
    parser.add_argument('--values', nargs='+', default=None, help='数值单元格：COL=VALUE，例如 B=3000 C=3000')
    parser.add_argument('--formula', nargs='+', default=None, help='公式单元格：COL=FORMULA，可含 {row}，例如 F=SUM(B{row}:E{row})')
    parser.add_argument('--copy-style-from', type=int, default=None, help='复制此行的单元格样式')
    args = parser.parse_args()
    # 上游平移算法操作所有工作表；单表入口在任何写入之前阻止多表误改。
    workbook = ET.parse(os.path.join(args.work_dir, 'xl', 'workbook.xml'))
    if len(list(workbook.getroot().iter(_tag('sheet')))) != 1:
        parser.error('此插行入口仅适用于单工作表文件；多表需先规划各表的引用变化')
    if args.at < 1:
        parser.error('--at 必须大于等于 1')
    if not (args.text or args.values or args.formula):
        parser.error('至少提供一组 --text、--values 或 --formula')
    ws_path = find_ws_path(args.work_dir, args.sheet)
    at = args.at
    text_cells = parse_kv(args.text)
    num_cells = parse_kv(args.values)
    formula_cells = parse_kv(args.formula)
    script_dir = os.path.dirname(os.path.abspath(__file__))
    shift_script = os.path.join(script_dir, 'xlsx_shift_rows.py')
    print(f'步骤一：平移行号大于等于 {at}，向下平移一行……')
    result = subprocess.run([sys.executable, shift_script, args.work_dir, 'insert', str(at), '1'], capture_output=True, text=True)
    if result.returncode != 0:
        print(f'错误：行平移失败：\n{result.stderr}')
        sys.exit(1)
    print(result.stdout)
    ws_path = find_ws_path(args.work_dir, args.sheet)
    ws_tree = ET.parse(ws_path)
    ref_styles = {}
    if args.copy_style_from is not None:
        ref_styles = get_row_styles(ws_tree, args.copy_style_from)
        print(f'步骤二：已复制样式，来源行 {args.copy_style_from}: {ref_styles}')
    text_indices = {}
    for col, text in text_cells.items():
        text_indices[col] = add_shared_string(args.work_dir, text)
        print(f'  已加入共享字符串："{text}" → 索引 {text_indices[col]}')
    ws_tree = ET.parse(ws_path)
    root = ws_tree.getroot()
    sheet_data = root.find(_tag('sheetData'))
    new_row = ET.Element(_tag('row'))
    new_row.set('r', str(at))
    all_cols = sorted(set(list(text_cells) + list(num_cells) + list(formula_cells)), key=col_number)
    for col in all_cols:
        cell = ET.SubElement(new_row, _tag('c'))
        cell.set('r', f'{col}{at}')
        if col in ref_styles:
            cell.set('s', str(ref_styles[col]))
        if col in text_cells:
            cell.set('t', 's')
            v = ET.SubElement(cell, _tag('v'))
            v.text = str(text_indices[col])
        elif col in num_cells:
            v = ET.SubElement(cell, _tag('v'))
            v.text = str(num_cells[col])
        elif col in formula_cells:
            formula_text = formula_cells[col].replace('{row}', str(at)).lstrip('=')
            f_el = ET.SubElement(cell, _tag('f'))
            f_el.text = formula_text
            if col in ref_styles:
                cell.set('s', str(ref_styles[col]))
    insert_idx = 0
    for i, row_el in enumerate(list(sheet_data)):
        r = row_el.get('r')
        if r and int(r) > at:
            insert_idx = i
            break
        insert_idx = i + 1
    sheet_data.insert(insert_idx, new_row)
    print(f'\n步骤三：已插入行 {at}，包含 {len(all_cols)} 个单元格：')
    for col in all_cols:
        if col in text_cells:
            print(f'  {col}{at} = "{text_cells[col]}"（文本）')
        elif col in num_cells:
            print(f'  {col}{at} = {num_cells[col]}（数值）')
        elif col in formula_cells:
            ftext = formula_cells[col].replace('{row}', str(at))
            print(f'  {col}{at} = {ftext}（公式）')
    for dim in root.iter(_tag('dimension')):
        old_ref = dim.get('ref', '')
        if ':' in old_ref:
            start_ref, end_ref = old_ref.split(':')
            end_row = int(re.search('(\\d+)', end_ref).group(1))
            end_col = re.match('([A-Z]+)', end_ref).group(1)
            max_col = max(col_number(end_col), max((col_number(c) for c in all_cols)))
            max_col_letter = end_col if col_number(end_col) >= max_col else col
            new_ref = f'{start_ref}:{max_col_letter}{end_row}'
            if new_ref != old_ref:
                dim.set('ref', new_ref)
                print(f'\n  数据范围：{old_ref} → {new_ref}')
    _write_tree(ws_tree, ws_path)
    print(f'\n完成。行 {at} 已成功插入。')
    print(f'\n下一步：python3 xlsx_pack.py {args.work_dir} output.xlsx')
if __name__ == '__main__':
    main()
