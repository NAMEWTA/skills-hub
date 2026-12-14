#!/usr/bin/env python3
# SPDX-License-Identifier: MIT
"""静态扫描工作簿中的缓存错误、关系和公式引用。
用法：formula_check.py 输入.xlsx [--json] [--report [-o 报告路径]] [--sheet 工作表] [--summary]。
此检查不执行公式；名称匹配为启发式，共享公式从格不逐一计数。"""
import sys
import zipfile
import xml.etree.ElementTree as ET
import re
import json
import posixpath
NS = 'http://schemas.openxmlformats.org/spreadsheetml/2006/main'
NSP = f'{{{NS}}}'
EXCEL_ERRORS = {'#REF!', '#DIV/0!', '#VALUE!', '#NAME?', '#NULL!', '#NUM!', '#N/A'}
_BUILTIN_FUNCTIONS = {'ABS', 'AND', 'AVERAGE', 'AVERAGEIF', 'AVERAGEIFS', 'CEILING', 'CHOOSE', 'COUNTA', 'COUNTIF', 'COUNTIFS', 'COUNT', 'DATE', 'EDATE', 'EOMONTH', 'FALSE', 'FILTER', 'FIND', 'FLOOR', 'IF', 'IFERROR', 'IFNA', 'IFS', 'INDEX', 'INDIRECT', 'INT', 'IRR', 'ISBLANK', 'ISERROR', 'ISNA', 'ISNUMBER', 'LARGE', 'LEFT', 'LEN', 'LOOKUP', 'LOWER', 'MATCH', 'MAX', 'MID', 'MIN', 'MOD', 'MONTH', 'NETWORKDAYS', 'NOT', 'NOW', 'NPV', 'OFFSET', 'OR', 'PMT', 'PV', 'RAND', 'RANK', 'RIGHT', 'ROUND', 'ROUNDDOWN', 'ROUNDUP', 'ROW', 'ROWS', 'SEARCH', 'SMALL', 'SORT', 'SQRT', 'SUBSTITUTE', 'SUM', 'SUMIF', 'SUMIFS', 'SUMPRODUCT', 'TEXT', 'TODAY', 'TRANSPOSE', 'TRIM', 'TRUE', 'UNIQUE', 'UPPER', 'VALUE', 'VLOOKUP', 'HLOOKUP', 'XLOOKUP', 'XMATCH', 'XNPV', 'XIRR', 'YEAR', 'YEARFRAC'}

def get_sheet_names(z: zipfile.ZipFile) -> dict[str, str]:
    """从 workbook.xml 返回关系 ID 到工作表名的映射。"""
    wb_xml = z.read('xl/workbook.xml')
    wb = ET.fromstring(wb_xml)
    rel_ns = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships'
    sheets = {}
    for sheet in wb.findall(f'.//{NSP}sheet'):
        name = sheet.get('name', '')
        rid = sheet.get(f'{{{rel_ns}}}id', '')
        sheets[rid] = name
    return sheets

def get_defined_names(z: zipfile.ZipFile) -> set[str]:
    """读取 workbook.xml 中声明的名称集合。"""
    wb_xml = z.read('xl/workbook.xml')
    wb = ET.fromstring(wb_xml)
    names = set()
    for dn in wb.findall(f'.//{NSP}definedName'):
        n = dn.get('name', '')
        if n:
            names.add(n)
    return names

def get_sheet_files(z: zipfile.ZipFile) -> dict[str, str]:
    """读取工作表关系，规范化相对及包绝对 OPC 目标。"""
    rels_xml = z.read('xl/_rels/workbook.xml.rels')
    rels = ET.fromstring(rels_xml)
    mapping = {}
    for rel in rels:
        rid = rel.get('Id', '')
        target = rel.get('Target', '')
        relation_kind = rel.get('Type', '').rsplit('/', 1)[-1]
        if 'worksheets' in target or relation_kind in {'worksheet', 'chartsheet', 'dialogsheet'}:
            if rel.get('TargetMode') == 'External':
                continue
            if target.startswith('/'):
                target = target.lstrip('/')
            elif not target.startswith('xl/'):
                target = posixpath.join('xl', target)
            mapping[rid] = posixpath.normpath(target)
    return mapping

def extract_sheet_refs(formula: str) -> list[str]:
    """启发式提取带引号或普通形式的工作表引用；特殊语法需人工核对。"""
    refs = []
    for m in re.finditer("'([^']+)'!", formula):
        refs.append(m.group(1))
    for m in re.finditer("(?<!')([A-Za-z_\\u4e00-\\u9fff][A-Za-z0-9_.·\\u4e00-\\u9fff]*)!", formula):
        refs.append(m.group(1))
    return refs

def extract_name_refs(formula: str) -> list[str]:
    """启发式提取可能的名称引用，排除常见函数与单元格；可能误报。"""
    names = []
    formula_clean = re.sub("'[^']*'![A-Z$0-9:]+", '', formula)
    formula_clean = re.sub('[A-Za-z_][A-Za-z0-9_.]*![A-Z$0-9:]+', '', formula_clean)
    for m in re.finditer('\\b([A-Za-z_][A-Za-z0-9_]{2,})\\b(?!\\s*\\()', formula_clean):
        candidate = m.group(1)
        if re.fullmatch('[A-Z]{1,3}[0-9]+', candidate):
            continue
        if candidate.upper() in _BUILTIN_FUNCTIONS:
            continue
        names.append(candidate)
    return names

def check(xlsx_path: str, sheet_filter: str | None=None) -> dict:
    """静态检查工作簿，返回文件、工作表、公式数和问题列表；不执行计算。"""
    results = {'file': xlsx_path, 'sheets_checked': [], 'formula_count': 0, 'shared_formula_ranges': 0, 'error_count': 0, 'errors': []}
    try:
        z = zipfile.ZipFile(xlsx_path, 'r')
    except (zipfile.BadZipFile, FileNotFoundError) as e:
        results['errors'].append({'type': 'file_error', 'message': str(e)})
        results['error_count'] = 1
        return results
    with z:
        sheet_names = get_sheet_names(z)
        sheet_files = get_sheet_files(z)
        valid_sheet_names = set(sheet_names.values())
        defined_names = get_defined_names(z)
        for rid, sheet_name in sheet_names.items():
            if sheet_filter and sheet_name != sheet_filter:
                continue
            ws_file = sheet_files.get(rid)
            if not ws_file or ws_file not in z.namelist():
                results['errors'].append({'type': 'missing_worksheet', 'sheet': sheet_name, 'message': '工作表关系目标缺失或不可用'})
                results['error_count'] += 1
                continue
            results['sheets_checked'].append(sheet_name)
            ws_xml = z.read(ws_file)
            ws = ET.fromstring(ws_xml)
            shared_primary: dict[str, str] = {}
            for cell in ws.findall(f'.//{NSP}c'):
                cell_ref = cell.get('r', '?')
                cell_type = cell.get('t', 'n')
                if cell_type == 'e':
                    v_elem = cell.find(f'{NSP}v')
                    if v_elem is None:
                        results['errors'].append({'type': 'malformed_error_cell', 'sheet': sheet_name, 'cell': cell_ref, 'detail': "单元格声明 t='e'，但缺少 <v> 子节点"})
                        results['error_count'] += 1
                    else:
                        error_val = v_elem.text or '#UNKNOWN'
                        f_elem = cell.find(f'{NSP}f')
                        results['errors'].append({'type': 'error_value', 'error': error_val, 'sheet': sheet_name, 'cell': cell_ref, 'formula': f_elem.text if f_elem is not None and f_elem.text else None})
                        results['error_count'] += 1
                f_elem = cell.find(f'{NSP}f')
                if f_elem is None:
                    continue
                f_type = f_elem.get('t', '')
                f_si = f_elem.get('si')
                if f_type == 'shared' and f_elem.text is None:
                    continue
                formula = f_elem.text or ''
                if f_type == 'shared' and f_elem.get('ref'):
                    results['shared_formula_ranges'] += 1
                    if f_si is not None:
                        shared_primary[f_si] = cell_ref
                if formula:
                    results['formula_count'] += 1
                    for ref_sheet in extract_sheet_refs(formula):
                        if ref_sheet not in valid_sheet_names:
                            results['errors'].append({'type': 'broken_sheet_ref', 'sheet': sheet_name, 'cell': cell_ref, 'formula': formula, 'missing_sheet': ref_sheet, 'valid_sheets': sorted(valid_sheet_names)})
                            results['error_count'] += 1
                    for name_ref in extract_name_refs(formula):
                        if name_ref not in defined_names:
                            results['errors'].append({'type': 'unknown_name_ref', 'sheet': sheet_name, 'cell': cell_ref, 'formula': formula, 'unknown_name': name_ref, 'defined_names': sorted(defined_names), 'note': '启发式检查，请人工核对是否误报'})
                            results['error_count'] += 1
    return results

def build_report(results: dict) -> dict:
    """将检查结果转换为稳定 JSON 报告字段。"""
    from collections import Counter
    errors = results.get('errors', [])
    error_types = [e.get('error', e.get('type', 'unknown')) for e in errors]
    return {'status': 'success' if results['error_count'] == 0 else 'errors_found', 'file': results['file'], 'sheets_checked': results['sheets_checked'], 'total_formulas': results['formula_count'], 'total_errors': results['error_count'], 'shared_formula_ranges': results.get('shared_formula_ranges', 0), 'errors_by_type': dict(Counter(error_types)) if errors else {}, 'errors': errors}

def main() -> None:
    if "--help" in sys.argv or "-h" in sys.argv:
        print(__doc__)
        return
    use_json = '--json' in sys.argv
    use_report = '--report' in sys.argv
    summary_only = '--summary' in sys.argv
    output_file = None
    sheet_filter = None
    args_clean = []
    i = 1
    while i < len(sys.argv):
        arg = sys.argv[i]
        if arg == '--sheet' and i + 1 < len(sys.argv):
            sheet_filter = sys.argv[i + 1]
            i += 2
        elif arg == '-o' and i + 1 < len(sys.argv):
            output_file = sys.argv[i + 1]
            i += 2
        elif arg.startswith('--'):
            i += 1
        else:
            args_clean.append(arg)
            i += 1
    if not args_clean:
        print('用法：formula_check.py <input.xlsx> [--json] [--report [-o FILE]] [--sheet NAME] [--summary]')
        sys.exit(1)
    results = check(args_clean[0], sheet_filter=sheet_filter)
    if use_report:
        report = build_report(results)
        output = json.dumps(report, indent=2, ensure_ascii=False)
        if output_file:
            with open(output_file, 'w', encoding='utf-8') as f:
                f.write(output + '\n')
        else:
            print(output)
        sys.exit(1 if results['error_count'] > 0 else 0)
    if use_json:
        print(json.dumps(results, indent=2, ensure_ascii=False))
        sys.exit(1 if results['error_count'] > 0 else 0)
    sheets = ', '.join(results['sheets_checked']) or '（无）'
    if sheet_filter:
        sheets = f'{sheet_filter}（已筛选）'
    print(f"文件：{results['file']}")
    print(f'工作表：{sheets}')
    print(f"已检查公式：{results['formula_count']} 个独立公式单元格")
    print(f"共享公式范围：{results['shared_formula_ranges']} 个范围")
    print(f"发现问题：{results['error_count']}")
    if not summary_only and results['errors']:
        print('\n── 问题详情 ──')
        for e in results['errors']:
            if e['type'] == 'error_value':
                formula_hint = f"（公式：{e['formula']})" if e.get('formula') else ''
                print(f"  [未通过] [{e['sheet']}!{e['cell']}] 包含 {e['error']}{formula_hint}")
            elif e['type'] == 'broken_sheet_ref':
                print(f"  [未通过] [{e['sheet']}!{e['cell']}] 引用了不存在的工作表 '{e['missing_sheet']}'")
                print(f"         公式：{e['formula']}")
                print(f"         已有工作表：{e.get('valid_sheets', [])}")
            elif e['type'] == 'unknown_name_ref':
                print(f"  [提示] [{e['sheet']}!{e['cell']}] 使用了未知名称 '{e['unknown_name']}'（启发式提示，请人工核对）")
                print(f"         公式：{e['formula']}")
                print(f"         已定义名称：{e.get('defined_names', [])}")
            elif e['type'] == 'malformed_error_cell':
                print(f"  [未通过] [{e['sheet']}!{e['cell']}] 错误单元格结构异常：{e['detail']}")
            elif e['type'] == 'file_error':
                print(f"  [未通过] 文件错误：{e['message']}")
        print()
    if results['error_count'] == 0:
        print('通过：静态扫描未发现公式问题')
    else:
        hard_errors = [e for e in results['errors'] if e['type'] != 'unknown_name_ref']
        warnings = [e for e in results['errors'] if e['type'] == 'unknown_name_ref']
        if hard_errors:
            print(f'未通过：{len(hard_errors)} 项错误须在交付前处理')
            if warnings:
                print(f'提示：{len(warnings)} 项启发式提示需要人工核对')
            sys.exit(1)
        else:
            print(f'通过但有提示：{len(warnings)} 项启发式提示需要人工核对')
            sys.exit(0)
if __name__ == '__main__':
    main()
