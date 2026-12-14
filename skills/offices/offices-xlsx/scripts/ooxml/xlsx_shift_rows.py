#!/usr/bin/env python3
# SPDX-License-Identifier: MIT
"""对整个解包工作簿同步平移行坐标和部分引用。
用法：xlsx_shift_rows.py 工作目录 insert 5 2；delete 8 1。
所有工作表都会平移；命名范围、结构化表引用和外链不自动更新。
该工具不是完整依赖引擎，删除区域与跨表引用必须额外检查。"""
import sys
import os
import re
import xml.etree.ElementTree as ET
import xml.dom.minidom

def col_letter(n: int) -> str:
    """把从 1 起的列号转换为 Excel 列字母。"""
    r = ''
    while n > 0:
        n, rem = divmod(n - 1, 26)
        r = chr(65 + rem) + r
    return r

def col_number(s: str) -> int:
    """把 Excel 列字母转换为从 1 起的列号。"""
    n = 0
    for c in s.upper():
        n = n * 26 + (ord(c) - 64)
    return n

def _shift_refs(text: str, at: int, delta: int) -> str:
    """平移不在字符串引号中的单元格引用。"""

    def replacer(m: re.Match) -> str:
        dollar_col = m.group(1)
        col_part = m.group(2)
        dollar_row = m.group(3)
        row_str = m.group(4)
        row = int(row_str)
        if row >= at:
            row = max(1, row + delta)
        return f'{dollar_col}{col_part}{dollar_row}{row}'
    pattern = '(\\$?)([A-Z]+)(\\$?)(\\d+)'
    return re.sub(pattern, replacer, text)

def shift_formula(formula: str, at: int, delta: int) -> str:
    """平移公式中指定行起的相对、绝对与混合引用，保留双引号字符串。"""
    segments = re.split("('[^']*(?:''[^']*)*')", formula)
    result = []
    for i, seg in enumerate(segments):
        if i % 2 == 1:
            result.append(seg)
        else:
            result.append(_shift_refs(seg, at, delta))
    return ''.join(result)

def shift_sqref(sqref: str, at: int, delta: int) -> str:
    """平移由空格分隔的单元格或范围地址。"""
    parts = sqref.split()
    result = []
    for part in parts:
        if ':' in part:
            left, right = part.split(':', 1)
            left = shift_formula(left, at, delta)
            right = shift_formula(right, at, delta)
            result.append(f'{left}:{right}')
        else:
            result.append(shift_formula(part, at, delta))
    return ' '.join(result)

def shift_chart_range(text: str, at: int, delta: int) -> str:
    """平移图表数据源公式中的行坐标。"""
    if '!' not in text:
        return text
    bang = text.index('!')
    sheet_part = text[:bang + 1]
    range_part = text[bang + 1:]
    return sheet_part + shift_formula(range_part, at, delta)
NS_MAIN = 'http://schemas.openxmlformats.org/spreadsheetml/2006/main'
NS_DRAWING = 'http://schemas.openxmlformats.org/drawingml/2006/chartDrawing'
NSMAP = {'ss': NS_MAIN}

def _tag(local: str) -> str:
    return f'{{{NS_MAIN}}}{local}'

def process_worksheet(path: str, at: int, delta: int) -> int:
    """更新工作表坐标及部分范围，返回修改数量。"""
    tree = ET.parse(path)
    root = tree.getroot()
    changes = 0
    for dim in root.iter(_tag('dimension')):
        old = dim.get('ref', '')
        new = shift_sqref(old, at, delta)
        if new != old:
            dim.set('ref', new)
            changes += 1
    sheet_data = root.find(_tag('sheetData'))
    if sheet_data is not None:
        rows_to_reorder = []
        for row_el in list(sheet_data):
            r_str = row_el.get('r')
            if r_str is None:
                continue
            r = int(r_str)
            if r >= at:
                new_r = max(1, r + delta)
                row_el.set('r', str(new_r))
                changes += 1
                for cell_el in row_el:
                    cell_ref = cell_el.get('r', '')
                    if cell_ref:
                        new_ref = shift_formula(cell_ref, at, delta)
                        if new_ref != cell_ref:
                            cell_el.set('r', new_ref)
                            changes += 1
            for cell_el in row_el:
                f_el = cell_el.find(_tag('f'))
                if f_el is not None and f_el.text:
                    new_f = shift_formula(f_el.text, at, delta)
                    if new_f != f_el.text:
                        f_el.text = new_f
                        changes += 1
    for mc in root.iter(_tag('mergeCell')):
        old = mc.get('ref', '')
        new = shift_sqref(old, at, delta)
        if new != old:
            mc.set('ref', new)
            changes += 1
    for cf in root.iter(_tag('conditionalFormatting')):
        old = cf.get('sqref', '')
        new = shift_sqref(old, at, delta)
        if new != old:
            cf.set('sqref', new)
            changes += 1
    for dv in root.iter(_tag('dataValidation')):
        old = dv.get('sqref', '')
        new = shift_sqref(old, at, delta)
        if new != old:
            dv.set('sqref', new)
            changes += 1
    if changes > 0:
        _write_tree(tree, path)
    return changes

def process_chart(path: str, at: int, delta: int) -> int:
    """更新图表数据源范围。"""
    with open(path, 'r', encoding='utf-8') as fh:
        content = fh.read()

    def replace_f(m: re.Match) -> str:
        tag_open = m.group(1)
        inner = m.group(2)
        tag_close = m.group(3)
        new_inner = shift_chart_range(inner, at, delta)
        return f'{tag_open}{new_inner}{tag_close}'
    new_content = re.sub('(<(?:[^:>]+:)?f>)([^<]+)(</(?:[^:>]+:)?f>)', replace_f, content)
    changes = content != new_content
    if changes:
        with open(path, 'w', encoding='utf-8') as fh:
            fh.write(new_content)
    return 1 if changes else 0

def process_table(path: str, at: int, delta: int) -> int:
    """更新表格根节点的范围属性。"""
    tree = ET.parse(path)
    root = tree.getroot()
    old = root.get('ref', '')
    if not old:
        return 0
    new = shift_sqref(old, at, delta)
    if new == old:
        return 0
    root.set('ref', new)
    _write_tree(tree, path)
    return 1

def process_pivot_cache(path: str, at: int, delta: int) -> int:
    """更新透视缓存定义中的工作表数据源范围。"""
    tree = ET.parse(path)
    root = tree.getroot()
    changes = 0
    for ws in root.iter():
        if ws.tag.endswith('}worksheetSource') or ws.tag == 'worksheetSource':
            old = ws.get('ref', '')
            if old:
                new = shift_sqref(old, at, delta)
                if new != old:
                    ws.set('ref', new)
                    changes += 1
    if changes:
        _write_tree(tree, path)
    return changes

def _write_tree(tree: ET.ElementTree, path: str) -> None:
    """将 XML 树写回并格式化为便于审查的布局。"""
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

def main() -> None:
    if "--help" in sys.argv or "-h" in sys.argv:
        print(__doc__)
        return
    if len(sys.argv) < 5:
        print(__doc__)
        sys.exit(1)
    work_dir = sys.argv[1]
    operation = sys.argv[2].lower()
    at = int(sys.argv[3])
    count = int(sys.argv[4])
    if operation not in ('insert', 'delete'):
        print(f"错误：操作必须为 'insert' 或 'delete'，实际为 '{operation}'")
        sys.exit(1)
    if operation == 'insert':
        delta = count
    else:
        delta = -count
    if not os.path.isdir(work_dir):
        print(f'错误：找不到目录：{work_dir}')
        sys.exit(1)
    print(f'操作：{operation} {count} 行，起始行 {at} (delta={delta:+d})')
    print(f'工作目录：{work_dir}')
    print()
    total_changes = 0
    ws_dir = os.path.join(work_dir, 'xl', 'worksheets')
    if os.path.isdir(ws_dir):
        for fname in sorted(os.listdir(ws_dir)):
            if fname.endswith('.xml'):
                fpath = os.path.join(ws_dir, fname)
                n = process_worksheet(fpath, at, delta)
                if n:
                    print(f'  已更新 {n:3d} 处引用，部件 xl/worksheets/{fname}')
                    total_changes += n
    charts_dir = os.path.join(work_dir, 'xl', 'charts')
    if os.path.isdir(charts_dir):
        for fname in sorted(os.listdir(charts_dir)):
            if fname.endswith('.xml'):
                fpath = os.path.join(charts_dir, fname)
                n = process_chart(fpath, at, delta)
                if n:
                    print(f'  已更新图表范围：xl/charts/{fname}')
                    total_changes += n
    tables_dir = os.path.join(work_dir, 'xl', 'tables')
    if os.path.isdir(tables_dir):
        for fname in sorted(os.listdir(tables_dir)):
            if fname.endswith('.xml'):
                fpath = os.path.join(tables_dir, fname)
                n = process_table(fpath, at, delta)
                if n:
                    print(f'  已更新表格范围：xl/tables/{fname}')
                    total_changes += n
    cache_dir = os.path.join(work_dir, 'xl', 'pivotCaches')
    if os.path.isdir(cache_dir):
        for fname in sorted(os.listdir(cache_dir)):
            if 'Definition' in fname and fname.endswith('.xml'):
                fpath = os.path.join(cache_dir, fname)
                n = process_pivot_cache(fpath, at, delta)
                if n:
                    print(f'  已更新透视源范围：xl/pivotCaches/{fname}')
                    total_changes += n
    print()
    print(f'修改总数：{total_changes}')
    print()
    print('请人工核对 xl/workbook.xml 的 <definedNames> 命名范围。')
    print('结构化表引用（Table[@Col]）未自动更新。')
    print()
    print('后续步骤：')
    print('  1. 核对上述修改')
    print(f'  2. python3 xlsx_pack.py {work_dir} output.xlsx')
    print('  3. python3 formula_check.py output.xlsx')
if __name__ == '__main__':
    main()
