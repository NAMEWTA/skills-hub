#!/usr/bin/env python3
# SPDX-License-Identifier: MIT
"""审计工作簿的样式索引、计数与财务格式约定。
用法：style_audit.py 输入.xlsx或解包目录 [--json] [--summary]。
财务配色为启发式，须结合用户现有样式判断提示。"""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))
from formula_check import get_sheet_names, get_sheet_files
import os
import zipfile
import xml.etree.ElementTree as ET
import json
import re
import tempfile
import shutil
NS = 'http://schemas.openxmlformats.org/spreadsheetml/2006/main'
NSP = f'{{{NS}}}'
TEMPLATE_SLOT_ROLES = {0: ('any', None, None), 1: ('input', 'blue', 'general'), 2: ('formula', 'black', 'general'), 3: ('formula', 'green', 'general'), 4: ('any', None, 'general'), 5: ('input', 'blue', 'currency'), 6: ('formula', 'black', 'currency'), 7: ('input', 'blue', 'percent'), 8: ('formula', 'black', 'percent'), 9: ('input', 'blue', 'integer'), 10: ('formula', 'black', 'integer'), 11: ('input', 'blue', 'year'), 12: ('input', 'blue', 'general')}
BLUE_RGB = '000000ff'
BLACK_RGB = '00000000'
GREEN_RGB = '00008000'
RED_RGB = '00ff0000'
PERCENT_FMT_IDS = {9, 10, 165, 170}
COMMA_FMT_IDS = {3, 4, 167, 168}

def _parse_styles(styles_xml: bytes) -> dict:
    """解析 styles.xml 为结构化样式信息。"""
    root = ET.fromstring(styles_xml)

    def find(tag):
        return root.find(f'{NSP}{tag}')
    num_fmts = {}
    nf_elem = find('numFmts')
    if nf_elem is not None:
        declared_count = int(nf_elem.get('count', '0'))
        actual_count = len(nf_elem)
        for nf in nf_elem:
            fid = int(nf.get('numFmtId', '0'))
            num_fmts[fid] = nf.get('formatCode', '')
    else:
        declared_count = 0
        actual_count = 0
    fonts = []
    fonts_elem = find('fonts')
    fonts_declared = 0
    if fonts_elem is not None:
        fonts_declared = int(fonts_elem.get('count', '0'))
        for font in fonts_elem:
            color_elem = font.find(f'{NSP}color')
            bold_elem = font.find(f'{NSP}b')
            if color_elem is not None:
                rgb = color_elem.get('rgb', '').lower()
                theme = color_elem.get('theme')
            else:
                rgb = ''
                theme = None
            fonts.append({'rgb': rgb, 'theme': theme, 'bold': bold_elem is not None})
    fills = []
    fills_elem = find('fills')
    fills_declared = 0
    if fills_elem is not None:
        fills_declared = int(fills_elem.get('count', '0'))
        for fill in fills_elem:
            pf = fill.find(f'{NSP}patternFill')
            pattern_type = pf.get('patternType', 'none') if pf is not None else ''
            fills.append({'patternType': pattern_type})
    xfs = []
    xfs_elem = find('cellXfs')
    xfs_declared = 0
    if xfs_elem is not None:
        xfs_declared = int(xfs_elem.get('count', '0'))
        for xf in xfs_elem:
            xfs.append({'numFmtId': int(xf.get('numFmtId', '0')), 'fontId': int(xf.get('fontId', '0')), 'fillId': int(xf.get('fillId', '0')), 'borderId': int(xf.get('borderId', '0'))})
    return {'num_fmts': num_fmts, 'num_fmts_declared': declared_count, 'num_fmts_actual': actual_count, 'fonts': fonts, 'fonts_declared': fonts_declared, 'fonts_actual': len(fonts), 'fills': fills, 'fills_declared': fills_declared, 'fills_actual': len(fills), 'xfs': xfs, 'xfs_declared': xfs_declared, 'xfs_actual': len(xfs)}

def _is_blue_font(font: dict) -> bool:
    return font['rgb'] == BLUE_RGB

def _is_black_font(font: dict) -> bool:
    return font['rgb'] == BLACK_RGB or (font['rgb'] == '' and font['theme'] is not None)

def _is_green_font(font: dict) -> bool:
    return font['rgb'] == GREEN_RGB

def _fmt_is_percent(num_fmt_id: int, num_fmts: dict) -> bool:
    if num_fmt_id in PERCENT_FMT_IDS:
        return True
    fmt_code = num_fmts.get(num_fmt_id, '')
    return '%' in fmt_code

def _fmt_is_comma(num_fmt_id: int, num_fmts: dict) -> bool:
    if num_fmt_id in COMMA_FMT_IDS:
        return True
    fmt_code = num_fmts.get(num_fmt_id, '')
    return '#,##' in fmt_code and (not fmt_code.endswith(',')) and (not fmt_code.endswith(',"M"')) and (not fmt_code.endswith(',"K"'))

def _looks_like_year(value_text: str) -> bool:
    """判断是否为 1900—2100 范围的四位年份。"""
    try:
        v = int(float(value_text))
        return 1900 <= v <= 2100
    except (ValueError, TypeError):
        return False

def _audit(styles_xml: bytes, sheet_xmls: list[tuple[str, bytes]]) -> dict:
    """检查样式结构及财务格式启发式规则。"""
    results = {'violations': [], 'warnings': [], 'summary': {}}
    v = results['violations']
    w = results['warnings']
    styles = _parse_styles(styles_xml)
    fonts = styles['fonts']
    xfs = styles['xfs']
    num_fmts = styles['num_fmts']
    if styles['fonts_declared'] != styles['fonts_actual']:
        v.append({'type': 'count_mismatch', 'element': 'fonts', 'declared': styles['fonts_declared'], 'actual': styles['fonts_actual'], 'fix': f'''更新 <fonts count="{styles['fonts_actual']}">'''})
    if styles['fills_declared'] != styles['fills_actual']:
        v.append({'type': 'count_mismatch', 'element': 'fills', 'declared': styles['fills_declared'], 'actual': styles['fills_actual'], 'fix': f'''更新 <fills count="{styles['fills_actual']}">'''})
    if styles['xfs_declared'] != styles['xfs_actual']:
        v.append({'type': 'count_mismatch', 'element': 'cellXfs', 'declared': styles['xfs_declared'], 'actual': styles['xfs_actual'], 'fix': f'''更新 <cellXfs count="{styles['xfs_actual']}">'''})
    fills = styles['fills']
    if len(fills) < 2:
        v.append({'type': 'missing_required_fills', 'detail': 'OOXML 要求保留 fills[0]（none）和 fills[1]（gray125）', 'fix': "在开头补齐 <fill><patternFill patternType='none'/></fill> 和 <fill><patternFill patternType='gray125'/></fill>"})
    else:
        if fills[0].get('patternType') != 'none':
            v.append({'type': 'fills_0_corrupted', 'detail': f"fills[0] patternType='{fills[0].get('patternType')}'，应为 'none'", 'fix': "将 fills[0] 的 patternFill patternType 设为 'none'"})
        if fills[1].get('patternType') != 'gray125':
            v.append({'type': 'fills_1_corrupted', 'detail': f"fills[1] patternType='{fills[1].get('patternType')}'，应为 'gray125'", 'fix': "将 fills[1] 的 patternFill patternType 设为 'gray125'"})
    total_cells = 0
    formula_cells = 0
    input_cells = 0
    for sheet_name, sheet_xml in sheet_xmls:
        ws = ET.fromstring(sheet_xml)
        for cell in ws.findall(f'.//{NSP}c'):
            cell_ref = cell.get('r', '?')
            s_attr = cell.get('s')
            has_formula = cell.find(f'{NSP}f') is not None
            v_elem = cell.find(f'{NSP}v')
            value_text = v_elem.text if v_elem is not None else None
            total_cells += 1
            if s_attr is None:
                continue
            try:
                s_idx = int(s_attr)
            except ValueError:
                continue
            if s_idx >= len(xfs):
                v.append({'type': 'style_index_out_of_range', 'sheet': sheet_name, 'cell': cell_ref, 's': s_idx, 'cellXfs_count': len(xfs), 'fix': f's={s_idx} 超过 cellXfs 项数={len(xfs)}；补充缺失的 <xf>，或修正目标格样式索引'})
                continue
            xf = xfs[s_idx]
            font_id = xf['fontId']
            num_fmt_id = xf['numFmtId']
            if font_id >= len(fonts):
                v.append({'type': 'font_index_out_of_range', 'sheet': sheet_name, 'cell': cell_ref, 'fontId': font_id, 'fonts_count': len(fonts), 'fix': f'fontId={font_id} 超过 fonts 项数={len(fonts)}；补充缺失的 <font> 定义'})
                continue
            font = fonts[font_id]
            if has_formula and _is_blue_font(font):
                formula_cells += 1
                f_elem = cell.find(f'{NSP}f')
                formula_text = f_elem.text if f_elem is not None else ''
                v.append({'type': 'formula_cell_blue_font', 'sheet': sheet_name, 'cell': cell_ref, 's': s_idx, 'formula': formula_text, 'fix': '财务模型的公式建议使用黑色或跨表绿色；按实际样式表选择对应索引，不能套用模板固定索引。'})
            if not has_formula and _is_black_font(font) and (value_text is not None) and (not font.get('bold')) and (num_fmt_id not in (0,)):
                try:
                    float(value_text)
                    w.append({'type': 'numeric_input_may_lack_blue', 'sheet': sheet_name, 'cell': cell_ref, 's': s_idx, 'value': value_text, 'note': '固定数值使用了黑色字体；若它是用户可编辑假设，按当前样式表选择蓝色输入样式。'})
                except (ValueError, TypeError):
                    pass
            if value_text and _looks_like_year(value_text) and _fmt_is_comma(num_fmt_id, num_fmts):
                v.append({'type': 'year_with_comma_format', 'sheet': sheet_name, 'cell': cell_ref, 's': s_idx, 'value': value_text, 'numFmtId': num_fmt_id, 'fix': '年份应采用整数格式（例如 numFmtId=1），避免显示千分位；按实际样式表设置。'})
            if value_text and _fmt_is_percent(num_fmt_id, num_fmts):
                try:
                    pct_val = float(value_text)
                    if pct_val > 1.0:
                        w.append({'type': 'percent_value_gt_1', 'sheet': sheet_name, 'cell': cell_ref, 's': s_idx, 'value': value_text, 'displayed_as': f'{pct_val * 100:.0f}%', 'note': f'数值 {value_text} 按百分比格式显示为 {pct_val * 100:.0f}%；若预期约为 {{:.0f}}%，应存为 {{:.4f}}。'.format(pct_val, pct_val / 100)})
                except (ValueError, TypeError):
                    pass
            if has_formula:
                formula_cells += 1
            elif value_text is not None:
                input_cells += 1
    results['summary'] = {'total_cells_inspected': total_cells, 'formula_cells': formula_cells, 'input_cells': input_cells, 'violations': len(v), 'warnings': len(w)}
    return results

def _load_from_xlsx(xlsx_path: str) -> tuple[bytes, list[tuple[str, bytes]]]:
    """从 ZIP 工作簿读取样式及真实关系目标，缺失声明部件即失败。"""
    with zipfile.ZipFile(xlsx_path, 'r') as package:
        styles_xml = package.read('xl/styles.xml')
        names = get_sheet_names(package)
        targets = get_sheet_files(package)
        sheets = []
        for rid, name in names.items():
            target = targets.get(rid)
            if not target or target not in package.namelist():
                raise ValueError(f'工作表目标部件缺失：{name}')
            sheets.append((name, package.read(target)))
        return (styles_xml, sheets)

def _load_from_dir(unpacked_dir: str) -> tuple[bytes, list[tuple[str, bytes]]]:
    """从工作目录读取样式及真实关系目标，防止包外路径或漏检。"""
    root = Path(unpacked_dir).resolve()

    class DirectoryPackage:

        def read(self, name):
            path = (root / name).resolve()
            if not path.is_relative_to(root):
                raise ValueError(f'包内目标越界：{name}')
            return path.read_bytes()
    package = DirectoryPackage()
    styles_xml = package.read('xl/styles.xml')
    names = get_sheet_names(package)
    targets = get_sheet_files(package)
    sheets = []
    for rid, name in names.items():
        if not targets.get(rid):
            raise ValueError(f'工作表关系缺失：{name}')
        sheets.append((name, package.read(targets[rid])))
    return (styles_xml, sheets)

def main() -> None:
    if '--help' in sys.argv or '-h' in sys.argv:
        print(__doc__)
        return
    use_json = '--json' in sys.argv
    summary_only = '--summary' in sys.argv
    args_clean = [a for a in sys.argv[1:] if not a.startswith('--')]
    if not args_clean:
        print('用法：style_audit.py <input.xlsx | unpacked_dir/> [--json] [--summary]')
        sys.exit(1)
    target = args_clean[0]
    try:
        if os.path.isdir(target):
            styles_xml, sheet_xmls = _load_from_dir(target)
        elif target.endswith('.xlsx') or target.endswith('.xlsm'):
            styles_xml, sheet_xmls = _load_from_xlsx(target)
        else:
            print(f"错误：无法识别目标 '{target}'；请提供工作簿或解包目录")
            sys.exit(1)
    except Exception as e:
        print(f'载入文件失败：{e}')
        sys.exit(1)
    results = _audit(styles_xml, sheet_xmls)
    if use_json:
        print(json.dumps(results, indent=2, ensure_ascii=False))
        sys.exit(1 if results['summary']['violations'] > 0 else 0)
    s = results['summary']
    print(f'目标：{target}')
    print(f"单元格：{s['total_cells_inspected']} 个已检查 ({s['formula_cells']} 个公式，{s['input_cells']} 个输入)")
    print(f"问题：{s['violations']}")
    print(f"提示：{s['warnings']}")
    if not summary_only:
        if results['violations']:
            print('\n── 需要处理的问题 ──')
            for item in results['violations']:
                t = item['type']
                if t == 'count_mismatch':
                    print(f"  [未通过] {item['element']} 计数不符：声明={item['declared']}, 实际={item['actual']}")
                    print(f"         建议：{item['fix']}")
                elif t == 'missing_required_fills':
                    print(f"  [未通过] {item['detail']}")
                    print(f"         建议：{item['fix']}")
                elif t in ('fills_0_corrupted', 'fills_1_corrupted'):
                    print(f"  [未通过] {item['detail']}")
                    print(f"         建议：{item['fix']}")
                elif t == 'formula_cell_blue_font':
                    print(f"  [未通过] [{item['sheet']}!{item['cell']}] 公式单元格使用了输入用蓝色字体，公式：{item.get('formula', '')})")
                    print(f"         建议：{item['fix']}")
                elif t == 'style_index_out_of_range':
                    print(f"  [未通过] [{item['sheet']}!{item['cell']}] s={item['s']}，而 cellXfs 项数={item['cellXfs_count']}")
                    print(f"         建议：{item['fix']}")
                elif t == 'font_index_out_of_range':
                    print(f"  [未通过] [{item['sheet']}!{item['cell']}] fontId={item['fontId']}，而 fonts 项数={item['fonts_count']}")
                    print(f"         建议：{item['fix']}")
                elif t == 'year_with_comma_format':
                    print(f"  [未通过] [{item['sheet']}!{item['cell']}] 年份数值 {item['value']} 使用了千分位格式（numFmtId={item['numFmtId']})，显示为 {int(float(item['value'])):,}")
                    print(f"         建议：{item['fix']}")
                else:
                    print(f'  [未通过] {item}')
        if results['warnings'] and (not summary_only):
            print('\n── 需要复核的提示 ──')
            for item in results['warnings']:
                t = item['type']
                if t == 'numeric_input_may_lack_blue':
                    print(f"  [提示] [{item['sheet']}!{item['cell']}] 数值={item['value']} 使用黑色字体；若它是可编辑假设，请选择蓝色输入样式")
                elif t == 'percent_value_gt_1':
                    print(f"  [提示] [{item['sheet']}!{item['cell']}] 百分比格式单元格的存储值={item['value']}（显示为 {item['displayed_as']})；可能应存为小数，例如 8% 存 0.08")
                else:
                    print(f'  [提示] {item}')
    print()
    if s['violations'] == 0:
        if s['warnings'] == 0:
            print('通过：已检查的财务格式规则未发现问题')
        else:
            print(f"通过但有提示：{s['warnings']} 项提示需要复核")
    else:
        print(f"未通过：{s['violations']} 项问题需要在交付前处理")
        sys.exit(1)
if __name__ == '__main__':
    main()
