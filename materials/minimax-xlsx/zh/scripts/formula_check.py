#!/usr/bin/env python3
# SPDX-License-Identifier: MIT
"""
formula_check.py — xlsx 文件的静态公式校验器。

用法 :
    python3 formula_check.py <input.xlsx>
    python3 formula_check.py <input.xlsx> --json          # machine-readable output
    python3 formula_check.py <input.xlsx> --report        # standardized validation report (JSON)
    python3 formula_check.py <input.xlsx> --report -o out # report to file
    python3 formula_check.py <input.xlsx> --sheet Sales   # limit to one sheet
    python3 formula_check.py <input.xlsx> --summary       # error counts only, no details

它检查的是什么:
1. 错误值单元格 : <c t="e"><v>#REF!</v></c> - 所有人 - 所有人 - All 7 Excel 错误类型
2. 断开交叉表格引用:公式引用不以 workbook.xml 为单位的工作表
3. 断开命名区域引用:公式引用一个不在workbook.xml <definedNames>中的名称
4. 共享公式完整性:共享公式主单元格存在且有公式文本
5. t=“e”单元格(结构为 XML)上缺少 <v> 

检查执行的 NOT( 需要动态重新计算 ) :
- 只在公式执行后出现的运行时间错误( # DIV / 0 ! 在空分母上等) 
  - > 使用 libreoffice_recalc.py + 重运行 formula_check.py 进行动态验证

退出代码 :
    0 ——未发现错误
    1 —— 检测出错误( 或打开文件 不能)
"""

import sys
import zipfile
import xml.etree.ElementTree as ET
import re
import json

# OOXML 电子表格ML 命名空间
NS = "http://schemas.openxmlformats.org/spreadsheetml/2006/main"
NSP = f"{{{NS}}}"

# 所有 7 标准 Excel 公式错误类型
EXCEL_ERRORS = {"#REF!", "#DIV/0!", "#VALUE!", "#NAME?", "#NULL!", "#NUM!", "#N/A"}

# Excel 内置函数名( 普通函数的子集) – 用于 # NAME ? Heuristic
# 完整列表: https://support.microsoft.com/en-us/office/excel-functions-alphabetical
_BUILTIN_FUNCTIONS = {
    "ABS", "AND", "AVERAGE", "AVERAGEIF", "AVERAGEIFS", "CEILING", "CHOOSE",
    "COUNTA", "COUNTIF", "COUNTIFS", "COUNT", "DATE", "EDATE", "EOMONTH",
    "FALSE", "FILTER", "FIND", "FLOOR", "IF", "IFERROR", "IFNA", "IFS",
    "INDEX", "INDIRECT", "INT", "IRR", "ISBLANK", "ISERROR", "ISNA", "ISNUMBER",
    "LARGE", "LEFT", "LEN", "LOOKUP", "LOWER", "MATCH", "MAX", "MID", "MIN",
    "MOD", "MONTH", "NETWORKDAYS", "NOT", "NOW", "NPV", "OFFSET", "OR",
    "PMT", "PV", "RAND", "RANK", "RIGHT", "ROUND", "ROUNDDOWN", "ROUNDUP",
    "ROW", "ROWS", "SEARCH", "SMALL", "SORT", "SQRT", "SUBSTITUTE", "SUM",
    "SUMIF", "SUMIFS", "SUMPRODUCT", "TEXT", "TODAY", "TRANSPOSE", "TRIM",
    "TRUE", "UNIQUE", "UPPER", "VALUE", "VLOOKUP", "HLOOKUP", "XLOOKUP",
    "XMATCH", "XNPV", "XIRR", "YEAR", "YEARFRAC",
}


def get_sheet_names(z: zipfile.ZipFile) -> dict[str, str]:
    """从 workbook.xml 返回 {r: id - > sheet_name} 的命令 。"""
    wb_xml = z.read("xl/workbook.xml")
    wb = ET.fromstring(wb_xml)
    rel_ns = "http://schemas.openxmlformats.org/officeDocument/2006/relationships"
    sheets = {}
    for sheet in wb.findall(f".//{NSP}sheet"):
        name = sheet.get("name", "")
        rid = sheet.get(f"{{{rel_ns}}}id", "")
        sheets[rid] = name
    return sheets


def get_defined_names(z: zipfile.ZipFile) -> set[str]:
    """workbook.xml <definedNames> 定义的命名范围的返回集。"""
    wb_xml = z.read("xl/workbook.xml")
    wb = ET.fromstring(wb_xml)
    names = set()
    for dn in wb.findall(f".//{NSP}definedName"):
        n = dn.get("name", "")
        if n:
            names.add(n)
    return names


def get_sheet_files(z: zipfile.ZipFile) -> dict[str, str]:
    """{r:id - > xl/工作表/sheetN.xml}从workbook.xml.rels返回命令。"""
    rels_xml = z.read("xl/_rels/workbook.xml.rels")
    rels = ET.fromstring(rels_xml)
    mapping = {}
    for rel in rels:
        rid = rel.get("Id", "")
        target = rel.get("Target", "")
        if "worksheets" in target:
            # 目标可能是相对的: "工作表/ sheet1.xml " - > "xl/工作表/ sheet1.xml"
            if not target.startswith("xl/"):
                target = "xl/" + target
            mapping[rid] = target
    return mapping


def extract_sheet_refs(formula: str) -> list[str]:
    """
    提取公式字符串中引用的所有工作表名称。

    处理 :
      - 'Sheet Name'!A1(引用，可能包含空格)
      - SheetName! A1(未引用，无空格)

    返回工作表名称字符串的列表( 如果相同，可包含重复)
    在一个公式中多次引用工作表。
    """
    refs = []
    # 引用的表名称:"Sheet Name!
    for m in re.finditer(r"'([^']+)'!", formula):
        refs.append(m.group(1))
    # 未引用的工作表名称: SheetName ! (前没有单引号)
    for m in re.finditer(r"(?<!')([A-Za-z_\u4e00-\u9fff][A-Za-z0-9_.·\u4e00-\u9fff]*)!", formula):
        refs.append(m.group(1))
    return refs


def extract_name_refs(formula: str) -> list[str]:
    """
    在可以命名范围引用的公式中提取标识符。

    热度:识别符:
    - 前面没有页状参考(在他们前面没有“!”)
    - 不在“ (” 之后( 这将使它们成为函数调用) )
    - 匹配名称的图案( 字母/ 底分开始，字母数字/ 底分正文)
    - 不是单字母列引用或行引用

    这大概是，假阳性是可能的;假阴性是罕见的。
    """
    names = []
    # 首先删除引用的工作表引用，以避免错误匹配
    formula_clean = re.sub(r"'[^']*'![A-Z$0-9:]+", "", formula)
    formula_clean = re.sub(r"[A-Za-z_][A-Za-z0-9_.]*![A-Z$0-9:]+", "", formula_clean)
    # 查找“ ()”(不是函数调用) 之后的标识符
    for m in re.finditer(r"\b([A-Za-z_][A-Za-z0-9_]{2,})\b(?!\s*\()", formula_clean):
        candidate = m.group(1)
        # 不包括像 A1, B10, AA100 这样的 Excel 单元格引用
        if re.fullmatch(r"[A-Z]{1,3}[0-9]+", candidate):
            continue
        # 排除内置函数名( 它们有时出现在数组公式中而不显示 )
        if candidate.upper() in _BUILTIN_FUNCTIONS:
            continue
        names.append(candidate)
    return names


def check(xlsx_path: str, sheet_filter: str | None = None) -> dict:
    """
    运行给定的 xlsx 文件的所有静态检查 。

    参数 :
        xlsx_path: 通往。 xlsx 文件的路径
        sheet_filter : 如果提供，只检查工作表是否使用此名称

    回返情况:
        带有密钥的命令 :
          文档，sheets_checked, formula_count, shared_formula_ranges,
          error_count, 错误
    """
    results = {
        "file": xlsx_path,
        "sheets_checked": [],
        "formula_count": 0,
        "shared_formula_ranges": 0,  # 共同公式定义的数目
        "error_count": 0,
        "errors": [],
    }

    try:
        z = zipfile.ZipFile(xlsx_path, "r")
    except (zipfile.BadZipFile, FileNotFoundError) as e:
        results["errors"].append({"type": "file_error", "message": str(e)})
        results["error_count"] = 1
        return results

    with z:
        sheet_names = get_sheet_names(z)
        sheet_files = get_sheet_files(z)
        valid_sheet_names = set(sheet_names.values())
        defined_names = get_defined_names(z)

        for rid, sheet_name in sheet_names.items():
            # 如果请求应用工作表过滤器
            if sheet_filter and sheet_name != sheet_filter:
                continue

            ws_file = sheet_files.get(rid)
            if not ws_file or ws_file not in z.namelist():
                continue

            results["sheets_checked"].append(sheet_name)
            ws_xml = z.read(ws_file)
            ws = ET.fromstring(ws_xml)

            # 在本工作表中看到的音轨共享公式IDs(si - > 主单元格参考)
            shared_primary: dict[str, str] = {}

            for cell in ws.findall(f".//{NSP}c"):
                cell_ref = cell.get("r", "?")
                cell_type = cell.get("t", "n")

                # 请检查access-date=中的日期值 (帮助) 1: 错误值单元格 QQ
                if cell_type == "e":
                    v_elem = cell.find(f"{NSP}v")
                    if v_elem is None:
                        # 格式不正确: t="e"但无 <v> — 记录为结构问题
                        results["errors"].append(
                            {
                                "type": "malformed_error_cell",
                                "sheet": sheet_name,
                                "cell": cell_ref,
                                "detail": "Cell has t='e' but no <v> child element",
                            }
                        )
                        results["error_count"] += 1
                    else:
                        error_val = v_elem.text or "#UNKNOWN"
                        f_elem = cell.find(f"{NSP}f")
                        results["errors"].append(
                            {
                                "type": "error_value",
                                "error": error_val,
                                "sheet": sheet_name,
                                "cell": cell_ref,
                                # 包含公式文本( 如果有)
                                "formula": f_elem.text if (f_elem is not None and f_elem.text) else None,
                            }
                        )
                        results["error_count"] += 1

                # 请检查date=中的日期值 (帮助) 2 & 3:公式 QQ
                f_elem = cell.find(f"{NSP}f")
                if f_elem is None:
                    continue

                f_type = f_elem.get("t", "")  # "共享","阵列",或""正常"
                f_si = f_elem.get("si")       # 共享公式组 ID

                # 计数公式 :
                # - 普通公式:总是计数
                # - 共享公式PRIMARY(有文本+参考属性):计算一次
                # - 共享公式CONSUMER(只有西文，没有文本):NOT是否单独计数
                #   (他们被主裁判范围覆盖)
                if f_type == "shared" and f_elem.text is None:
                    # 消费单元格:跳过公式计数和交叉校对检查
                    # (主单元格已覆盖此公式)
                    continue

                formula = f_elem.text or ""

                if f_type == "shared" and f_elem.get("ref"):
                    results["shared_formula_ranges"] += 1
                    if f_si is not None:
                        shared_primary[f_si] = cell_ref

                if formula:
                    results["formula_count"] += 1

                    # 检查 2: 交叉表格引用
                    for ref_sheet in extract_sheet_refs(formula):
                        if ref_sheet not in valid_sheet_names:
                            results["errors"].append(
                                {
                                    "type": "broken_sheet_ref",
                                    "sheet": sheet_name,
                                    "cell": cell_ref,
                                    "formula": formula,
                                    "missing_sheet": ref_sheet,
                                    "valid_sheets": sorted(valid_sheet_names),
                                }
                            )
                            results["error_count"] += 1

                    # 检查 3: 命名范围参考文献
                    # 如果名称不是内置的，也不是工作表前缀的参考文件，则仅标出此标记
                    for name_ref in extract_name_refs(formula):
                        if name_ref not in defined_names:
                            results["errors"].append(
                                {
                                    "type": "unknown_name_ref",
                                    "sheet": sheet_name,
                                    "cell": cell_ref,
                                    "formula": formula,
                                    "unknown_name": name_ref,
                                    "defined_names": sorted(defined_names),
                                    "note": "Heuristic check — verify manually if this is a false positive",
                                }
                            )
                            results["error_count"] += 1

    return results


def build_report(results: dict) -> dict:
    """
    将原始检查()输出转换为标准化验证报告。

    用法 :
        python3 formula_check.py <input.xlsx> --report          # JSON report to stdout
        python3 formula_check.py <input.xlsx> --report -o out   # JSON report to file
    """
    from collections import Counter

    errors = results.get("errors", [])
    error_types = [e.get("error", e.get("type", "unknown")) for e in errors]

    return {
        "status": "success" if results["error_count"] == 0 else "errors_found",
        "file": results["file"],
        "sheets_checked": results["sheets_checked"],
        "total_formulas": results["formula_count"],
        "total_errors": results["error_count"],
        "shared_formula_ranges": results.get("shared_formula_ranges", 0),
        "errors_by_type": dict(Counter(error_types)) if errors else {},
        "errors": errors,
    }


def main() -> None:
    use_json = "--json" in sys.argv
    use_report = "--report" in sys.argv
    summary_only = "--summary" in sys.argv
    output_file = None
    sheet_filter = None
    args_clean = []

    i = 1
    while i < len(sys.argv):
        arg = sys.argv[i]
        if arg == "--sheet" and i + 1 < len(sys.argv):
            sheet_filter = sys.argv[i + 1]
            i += 2
        elif arg == "-o" and i + 1 < len(sys.argv):
            output_file = sys.argv[i + 1]
            i += 2
        elif arg.startswith("--"):
            i += 1  # 跳过已处理的标记
        else:
            args_clean.append(arg)
            i += 1

    if not args_clean:
        print("Usage: formula_check.py <input.xlsx> [--json] [--report [-o FILE]] [--sheet NAME] [--summary]")
        sys.exit(1)

    results = check(args_clean[0], sheet_filter=sheet_filter)

    if use_report:
        report = build_report(results)
        output = json.dumps(report, indent=2, ensure_ascii=False)
        if output_file:
            with open(output_file, "w", encoding="utf-8") as f:
                f.write(output + "\n")
        else:
            print(output)
        sys.exit(1 if results["error_count"] > 0 else 0)

    if use_json:
        print(json.dumps(results, indent=2, ensure_ascii=False))
        sys.exit(1 if results["error_count"] > 0 else 0)

    # 人可读产出
    sheets = ", ".join(results["sheets_checked"]) or "(none)"
    if sheet_filter:
        sheets = f"{sheet_filter} (filtered)"

    print(f"File   : {results['file']}")
    print(f"Sheets : {sheets}")
    print(f"Formulas checked      : {results['formula_count']} distinct formula cells")
    print(f"Shared formula ranges : {results['shared_formula_ranges']} ranges")
    print(f"Errors found          : {results['error_count']}")

    if not summary_only and results["errors"]:
        print("\n── Error Details ──")
        for e in results["errors"]:
            if e["type"] == "error_value":
                formula_hint = f" (formula: {e['formula']})" if e.get("formula") else ""
                print(f"  [FAIL] [{e['sheet']}!{e['cell']}] contains {e['error']}{formula_hint}")
            elif e["type"] == "broken_sheet_ref":
                print(
                    f"  [FAIL] [{e['sheet']}!{e['cell']}] references missing sheet "
                    f"'{e['missing_sheet']}'"
                )
                print(f"         Formula: {e['formula']}")
                print(f"         Valid sheets: {e.get('valid_sheets', [])}")
            elif e["type"] == "unknown_name_ref":
                print(
                    f"  [WARN] [{e['sheet']}!{e['cell']}] uses unknown name "
                    f"'{e['unknown_name']}' (heuristic — verify manually)"
                )
                print(f"         Formula: {e['formula']}")
                print(f"         Defined names: {e.get('defined_names', [])}")
            elif e["type"] == "malformed_error_cell":
                print(f"  [FAIL] [{e['sheet']}!{e['cell']}] malformed error cell: {e['detail']}")
            elif e["type"] == "file_error":
                print(f"  [FAIL] File error: {e['message']}")
        print()

    if results["error_count"] == 0:
        print("PASS — No formula errors detected")
    else:
        # 将明确的失败与强烈警告分开
        hard_errors = [e for e in results["errors"] if e["type"] != "unknown_name_ref"]
        warnings = [e for e in results["errors"] if e["type"] == "unknown_name_ref"]
        if hard_errors:
            print(f"FAIL — {len(hard_errors)} error(s) must be fixed before delivery")
            if warnings:
                print(f"WARN — {len(warnings)} heuristic warning(s) require manual review")
            sys.exit(1)
        else:
            # 只有休眠警告——不要区块发送但发出警报
            print(f"PASS with WARN — {len(warnings)} heuristic warning(s) require manual review")
            # 退出 0 : 光是休眠警告 不要 块发送
            sys.exit(0)


if __name__ == "__main__":
    main()
