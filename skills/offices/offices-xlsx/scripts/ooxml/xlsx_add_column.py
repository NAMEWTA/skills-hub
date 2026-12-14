#!/usr/bin/env python3
# SPDX-License-Identifier: MIT
"""在解包后的工作表追加列、公式、数字格式和可选整行边框。
使用 --col 指定空列，--sheet 指定工作表，--header 指定中文表头；公式可含 {row}。
此脚本不负责在中间插列并重写全部依赖，完成后重新打包和验算。"""
import sys
import argparse
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))
from xlsx_common import ChineseArgumentParser
import copy
import os
import re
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

def col_letter(n: int) -> str:
    r = ''
    while n > 0:
        n, rem = divmod(n - 1, 26)
        r = chr(65 + rem) + r
    return r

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

def get_cell_style(ws_tree: ET.ElementTree, col: str, row: int) -> int:
    ref = f'{col}{row}'
    for row_el in ws_tree.getroot().iter(_tag('row')):
        if row_el.get('r') == str(row):
            for c in row_el:
                if c.get('r') == ref:
                    return int(c.get('s', '0'))
    return 0

def ensure_numfmt_style(work_dir: str, ref_style_idx: int, numfmt_code: str) -> int:
    """克隆既有组合样式并设置数字格式，返回新索引。"""
    styles_path = os.path.join(work_dir, 'xl', 'styles.xml')
    tree = ET.parse(styles_path)
    root = tree.getroot()
    numfmts = root.find(_tag('numFmts'))
    numfmt_id = None
    if numfmts is not None:
        for nf in numfmts:
            if nf.get('formatCode') == numfmt_code:
                numfmt_id = int(nf.get('numFmtId'))
                break
    if numfmt_id is None:
        max_id = 163
        if numfmts is not None:
            for nf in numfmts:
                max_id = max(max_id, int(nf.get('numFmtId', '0')))
        else:
            numfmts = ET.SubElement(root, _tag('numFmts'))
            numfmts.set('count', '0')
            root.remove(numfmts)
            root.insert(0, numfmts)
        numfmt_id = max_id + 1
        nf = ET.SubElement(numfmts, _tag('numFmt'))
        nf.set('numFmtId', str(numfmt_id))
        nf.set('formatCode', numfmt_code)
        numfmts.set('count', str(len(list(numfmts))))
    cellxfs = root.find(_tag('cellXfs'))
    xf_list = list(cellxfs)
    ref_xf = xf_list[min(ref_style_idx, len(xf_list) - 1)]
    for i, xf in enumerate(xf_list):
        if xf.get('numFmtId') == str(numfmt_id) and xf.get('fontId') == ref_xf.get('fontId') and (xf.get('fillId') == ref_xf.get('fillId')) and (xf.get('borderId') == ref_xf.get('borderId')):
            return i
    new_xf = copy.deepcopy(ref_xf)
    new_xf.set('numFmtId', str(numfmt_id))
    new_xf.set('applyNumberFormat', 'true')
    cellxfs.append(new_xf)
    cellxfs.set('count', str(len(list(cellxfs))))
    _write_tree(tree, styles_path)
    return len(list(cellxfs)) - 1

def _apply_border_to_row(work_dir: str, ws_path: str, ws_tree: ET.ElementTree, ws_root: ET.Element, row_map: dict, border_row: int, border_style: str, new_col: str) -> None:
    """为指定行从 A 到目标列的全部单元格设置顶边框。"""
    styles_path = os.path.join(work_dir, 'xl', 'styles.xml')
    st_tree = ET.parse(styles_path)
    st_root = st_tree.getroot()
    borders = st_root.find(_tag('borders'))
    new_border = ET.SubElement(borders, _tag('border'))
    for side in ('left', 'right'):
        ET.SubElement(new_border, _tag(side))
    top_el = ET.SubElement(new_border, _tag('top'))
    top_el.set('style', border_style)
    ET.SubElement(new_border, _tag('bottom'))
    ET.SubElement(new_border, _tag('diagonal'))
    borders.set('count', str(len(list(borders))))
    new_border_id = len(list(borders)) - 1
    cellxfs = st_root.find(_tag('cellXfs'))
    style_remap = {}
    if border_row not in row_map:
        return
    row_el = row_map[border_row]
    for c in row_el:
        old_s = int(c.get('s', '0'))
        if old_s not in style_remap:
            xf_list = list(cellxfs)
            ref_xf = xf_list[min(old_s, len(xf_list) - 1)]
            new_xf = copy.deepcopy(ref_xf)
            new_xf.set('borderId', str(new_border_id))
            new_xf.set('applyBorder', 'true')
            cellxfs.append(new_xf)
            cellxfs.set('count', str(len(list(cellxfs))))
            style_remap[old_s] = len(list(cellxfs)) - 1
    for c in row_el:
        old_s = int(c.get('s', '0'))
        if old_s in style_remap:
            c.set('s', str(style_remap[old_s]))
    _write_tree(st_tree, styles_path)
    last_col_num = col_number(new_col)
    print(f'  已应用 {border_style} 顶边框已应用到整行，行号 {border_row} (A-{new_col}, {len(style_remap)} style(s) cloned)')

def main() -> None:
    parser = ChineseArgumentParser(description='在解包后的工作表中追加一列')
    parser.add_argument('work_dir', help='解包后的工作目录')
    parser.add_argument('--col', required=True, help='待追加空列的字母，例如 G')
    parser.add_argument('--sheet', default=None, help='工作表名称，默认第一张')
    parser.add_argument('--header', default=None, help='第一行的表头文本')
    parser.add_argument('--formula', default=None, help='带 {row} 行号占位符的公式模板')
    parser.add_argument('--formula-rows', default=None, help='公式行范围，例如 2:9')
    parser.add_argument('--total-row', type=int, default=None, help='合计公式的行号')
    parser.add_argument('--total-formula', default=None, help='合计行的公式')
    parser.add_argument('--numfmt', default=None, help='数据与合计格的数字格式，例如 0.0%%')
    parser.add_argument('--border-row', type=int, default=None, help='为全部单元格设置顶边框的行号，例如 10')
    parser.add_argument('--border-style', default='medium', help='边框样式：thin、medium、thick；默认 medium')
    args = parser.parse_args()
    col = args.col.upper()
    if not re.fullmatch(r'[A-Z]{1,3}', col) or col_number(col) > 16384:
        parser.error('--col 必须是 A 到 XFD 之间的列字母')
    prev_col = col_letter(col_number(col) - 1) if col_number(col) > 1 else 'A'
    ws_path = find_ws_path(args.work_dir, args.sheet)
    ws_tree = ET.parse(ws_path)
    if any(re.match(r'[A-Z]+', cell.get('r', '')).group(0) == col
           for cell in ws_tree.getroot().iter(_tag('c')) if re.match(r'[A-Z]+', cell.get('r', ''))):
        parser.error('目标列已有单元格；本脚本仅追加空列，避免覆盖或重复地址')
    changes = 0
    print(f'正在追加列 {col}，工作表部件 {os.path.basename(ws_path)}')
    header_style = get_cell_style(ws_tree, prev_col, 1) if args.header else 0
    data_style = None
    if args.formula_rows:
        start_row = int(args.formula_rows.split(':')[0])
        ref = get_cell_style(ws_tree, prev_col, start_row)
        data_style = ensure_numfmt_style(args.work_dir, ref, args.numfmt) if args.numfmt else ref
    total_style = None
    if args.total_row:
        ref = get_cell_style(ws_tree, prev_col, args.total_row)
        total_style = ensure_numfmt_style(args.work_dir, ref, args.numfmt) if args.numfmt else ref
    header_idx = add_shared_string(args.work_dir, args.header) if args.header else None
    ws_tree = ET.parse(ws_path)
    root = ws_tree.getroot()
    sheet_data = root.find(_tag('sheetData'))
    row_map = {}
    for row_el in sheet_data:
        r = row_el.get('r')
        if r:
            row_map[int(r)] = row_el
    if args.header and 1 in row_map:
        cell = ET.SubElement(row_map[1], _tag('c'))
        cell.set('r', f'{col}1')
        cell.set('s', str(header_style))
        cell.set('t', 's')
        v = ET.SubElement(cell, _tag('v'))
        v.text = str(header_idx)
        changes += 1
        print(f'  {col}1 = "{args.header}"（表头，样式={header_style})')
    if args.formula and args.formula_rows:
        start, end = map(int, args.formula_rows.split(':'))
        for row_num in range(start, end + 1):
            if row_num not in row_map:
                row_el = ET.SubElement(sheet_data, _tag('row'))
                row_el.set('r', str(row_num))
                row_map[row_num] = row_el
            formula_text = args.formula.replace('{row}', str(row_num))
            formula_text = formula_text.lstrip('=')
            cell = ET.SubElement(row_map[row_num], _tag('c'))
            cell.set('r', f'{col}{row_num}')
            if data_style is not None:
                cell.set('s', str(data_style))
            f_el = ET.SubElement(cell, _tag('f'))
            f_el.text = formula_text
            changes += 1
        print(f'  {col}{start}:{col}{end} = 公式（样式={data_style})')
    if args.total_row and args.total_formula:
        if args.total_row not in row_map:
            row_el = ET.SubElement(sheet_data, _tag('row'))
            row_el.set('r', str(args.total_row))
            row_map[args.total_row] = row_el
        total_f = args.total_formula.lstrip('=')
        cell = ET.SubElement(row_map[args.total_row], _tag('c'))
        cell.set('r', f'{col}{args.total_row}')
        if total_style is not None:
            cell.set('s', str(total_style))
        f_el = ET.SubElement(cell, _tag('f'))
        f_el.text = total_f
        changes += 1
        print(f'  {col}{args.total_row} = ={total_f}（样式={total_style})')
    for dim in root.iter(_tag('dimension')):
        old_ref = dim.get('ref', '')
        if ':' in old_ref:
            start_ref, end_ref = old_ref.split(':')
            end_col_str = re.match('([A-Z]+)', end_ref).group(1)
            end_row_str = re.search('(\\d+)', end_ref).group(1)
            if col_number(col) > col_number(end_col_str):
                new_ref = f'{start_ref}:{col}{end_row_str}'
                dim.set('ref', new_ref)
                print(f'  数据范围：{old_ref} → {new_ref}')
    cols_el = root.find(_tag('cols'))
    if cols_el is not None:
        new_col_num = col_number(col)
        covered = any((int(c.get('min', '0')) <= new_col_num <= int(c.get('max', '0')) for c in cols_el))
        if not covered:
            prev_num = col_number(prev_col)
            for c in cols_el:
                if int(c.get('min', '0')) <= prev_num <= int(c.get('max', '0')):
                    new_col_def = copy.deepcopy(c)
                    new_col_def.set('min', str(new_col_num))
                    new_col_def.set('max', str(new_col_num))
                    cols_el.append(new_col_def)
                    print(f'  已补充 <col> 定义，列 {col}')
                    break
    if args.border_row:
        _apply_border_to_row(args.work_dir, ws_path, ws_tree, root, row_map, args.border_row, args.border_style, col)
    _write_tree(ws_tree, ws_path)
    print(f'\n完成。{changes} 个单元格已新增。')
    print(f'\n下一步：python3 xlsx_pack.py {args.work_dir} output.xlsx')
if __name__ == '__main__':
    main()
