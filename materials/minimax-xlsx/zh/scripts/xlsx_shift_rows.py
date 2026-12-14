#!/usr/bin/env python3
# SPDX-License-Identifier: MIT
"""
xlsx_shift_rows.py — 移动未拆开的xlsx 工作目录中的所有行引用
在插入或删除行后。

用法 :
    # 在5行插入2行(行5+下移2)
    python3 xlsx_shift_rows.py <work_dir> insert 5 2

    # 在行8中删除 1 行(行9 + 向上移 1 )
    python3 xlsx_shift_rows.py <work_dir> delete 8 1

它在 <work_dir> 下的每个 XML 文件更新的内容 :
  - 工作表中的 <row r="N"> 属性 sheetData
  - 工作表中的 <c r="XN"> 单元格地址属性 sheetData
  - <f>公式文本:所有工作表中绝对行引用(如B7,$B$7,$B7)
  - <mergeCell ref="A5:C7"> 范围
  - <conditionalFormatting sqref="..."> 范围
  - <dataValidations sqref="..."> 范围
  - <dimension ref="A1:D20"> 度标记
  - xl/表/*.xml中的表<table ref="A1:D20">
  - xl/charts/ *.xml中的图系列 <numRef> <f>和<strRef> <f>范围参考文献
  - PivotCache 来源 <worksheetSource ref="..."> 单位为 xl/ pivotCaches / *. xml

IMPORTANT:在重新包装前在UNPACKED目录上运行此脚本。
运行后，用xlsx_pack.py重新包装，用formula_check.py重新验证。

限制:
  - workbook.xml <definedNames>中的命名范围是NOT自动更新的。
    运行此脚本后手动审查它们 。
  - 结构化的表格参考文献(表[@column])更新为NOT.
  - xl/ externalLinks / 的外部工作簿链接是 NOT 更新的。
"""

import sys
import os
import re
import xml.etree.ElementTree as ET
import xml.dom.minidom


def col_letter(n: int) -> str:
    """将基于 1 的列号转换为 Excel 列字母 。"""
    r = ""
    while n > 0:
        n, rem = divmod(n - 1, 26)
        r = chr(65 + rem) + r
    return r


def col_number(s: str) -> int:
    """将 Excel 列字母转换为 1 - 基于的列号 。"""
    n = 0
    for c in s.upper():
        n = n * 26 + (ord(c) - 64)
    return n


# ---------------------------------------------------------------------------
# 公式字符串的核心移动逻辑
# ---------------------------------------------------------------------------

def _shift_refs(text: str, at: int, delta: int) -> str:
    """在非引用公式片段中移动单元格引用。"""
    def replacer(m: re.Match) -> str:
        dollar_col = m.group(1)   # "美元"或"美元"("$"或"") (中文(简体) )
        col_part = m.group(2)     # 例如，“B”或“AB”
        dollar_row = m.group(3)   # "美元"或"美元"("$"或"") (中文(简体) )
        row_str = m.group(4)      # e.g. "7"
        row = int(row_str)
        if row >= at:
            row = max(1, row + delta)
        return f"{dollar_col}{col_part}{dollar_row}{row}"

    pattern = r'(\$?)([A-Z]+)(\$?)(\d+)'
    return re.sub(pattern, replacer, text)


def shift_formula(formula: str, at: int, delta: int) -> str:
    """
    在公式字符串中将绝对引用和混合引用的QQ `at` 移动到 `delta` 。

    处理 :
      B7(相对的col,绝对行——如果行____________)
      $B$7     (absolute col, absolute row — shifts)
      $B7      (absolute col, relative row — shifts)
      B$ 7(相对的col,绝对值——班次)
      BUT NOT : B: B(全列参考-左作为)

    跳过单引用的工作表名称前缀内的内容以避免
    正在腐蚀像“预算FY2025”(其中FY2025是NOT是单元格参考)这样的名称。

    NOT 是否处理 :
      - 命名范围
      - 结构化参考文献(表[@Col])
      - R1C1标记
    """
    # 在引用的工作表名称中分割 : “ Sheet Name” 部分为奇数索引
    segments = re.split(r"('[^']*(?:''[^']*)*')", formula)
    result = []
    for i, seg in enumerate(segments):
        if i % 2 == 1:
            result.append(seg)
        else:
            result.append(_shift_refs(seg, at, delta))
    return "".join(result)


def shift_sqref(sqref: str, at: int, delta: int) -> str:
    """
    在 sqref 字符串中移动行引用(空间分隔的单元格/距离地址).
    例如"A5:D20 B30" → 换行  ⁇  5 by delta.
    """
    parts = sqref.split()
    result = []
    for part in parts:
        if ':' in part:
            left, right = part.split(':', 1)
            left = shift_formula(left, at, delta)
            right = shift_formula(right, at, delta)
            result.append(f"{left}:{right}")
        else:
            result.append(shift_formula(part, at, delta))
    return " ".join(result)


def shift_chart_range(text: str, at: int, delta: int) -> str:
    """
    在图表区域公式内移动行引用，如 :
      单子1!5:$B$20
      “ Q1 数据” !3:$A$15
    """
    # 在“!” 上拆分以保留工作表名称
    if '!' not in text:
        return text
    bang = text.index('!')
    sheet_part = text[:bang + 1]
    range_part = text[bang + 1:]
    return sheet_part + shift_formula(range_part, at, delta)


# ---------------------------------------------------------------------------
# XML 文件处理器
# ---------------------------------------------------------------------------

NS_MAIN = "http://schemas.openxmlformats.org/spreadsheetml/2006/main"
NS_DRAWING = "http://schemas.openxmlformats.org/drawingml/2006/chartDrawing"

# ElementTree 用于标记搜索的命名空间地图
NSMAP = {"ss": NS_MAIN}


def _tag(local: str) -> str:
    return f"{{{NS_MAIN}}}{local}"


def process_worksheet(path: str, at: int, delta: int) -> int:
    """更新工作表 XML 中的行/单元格引用。返回更改数。"""
    tree = ET.parse(path)
    root = tree.getroot()
    changes = 0

    # 1. <dimension ref="A1:D20">
    for dim in root.iter(_tag("dimension")):
        old = dim.get("ref", "")
        new = shift_sqref(old, at, delta)
        if new != old:
            dim.set("ref", new)
            changes += 1

    # 2 . <row r="N"> 和 <c r="XN"> 内置 sheetData 
    sheet_data = root.find(_tag("sheetData"))
    if sheet_data is not None:
        rows_to_reorder = []
        for row_el in list(sheet_data):
            r_str = row_el.get("r")
            if r_str is None:
                continue
            r = int(r_str)
            if r >= at:
                new_r = max(1, r + delta)
                row_el.set("r", str(new_r))
                changes += 1
                # 更新每个单元格的 r 属性
                for cell_el in row_el:
                    cell_ref = cell_el.get("r", "")
                    if cell_ref:
                        new_ref = shift_formula(cell_ref, at, delta)
                        if new_ref != cell_ref:
                            cell_el.set("r", new_ref)
                            changes += 1

            # 同时更新每行中的公式( 公式可以引用任意一行)
            for cell_el in row_el:
                f_el = cell_el.find(_tag("f"))
                if f_el is not None and f_el.text:
                    new_f = shift_formula(f_el.text, at, delta)
                    if new_f != f_el.text:
                        f_el.text = new_f
                        changes += 1

    # 3. <mergeCell ref="A5:C7">
    for mc in root.iter(_tag("mergeCell")):
        old = mc.get("ref", "")
        new = shift_sqref(old, at, delta)
        if new != old:
            mc.set("ref", new)
            changes += 1

    # 4. <conditionalFormatting sqref="...">
    for cf in root.iter(_tag("conditionalFormatting")):
        old = cf.get("sqref", "")
        new = shift_sqref(old, at, delta)
        if new != old:
            cf.set("sqref", new)
            changes += 1

    # 5. <dataValidation sqref="...">
    for dv in root.iter(_tag("dataValidation")):
        old = dv.get("sqref", "")
        new = shift_sqref(old, at, delta)
        if new != old:
            dv.set("sqref", new)
            changes += 1

    if changes > 0:
        _write_tree(tree, path)
    return changes


def process_chart(path: str, at: int, delta: int) -> int:
    """更新图表 XML 中的数据范围引用 。"""
    # 图表使用绘图ML 命名空间; 我们寻找带范围字符串的 <f> 元素
    with open(path, "r", encoding="utf-8") as fh:
        content = fh.read()

    # 模式匹配内容 <f>一号工作表!1:$A$10</f> 样式元素
    def replace_f(m: re.Match) -> str:
        tag_open = m.group(1)
        inner = m.group(2)
        tag_close = m.group(3)
        new_inner = shift_chart_range(inner, at, delta)
        return f"{tag_open}{new_inner}{tag_close}"

    new_content = re.sub(r'(<(?:[^:>]+:)?f>)([^<]+)(</(?:[^:>]+:)?f>)',
                          replace_f, content)
    changes = content != new_content
    if changes:
        with open(path, "w", encoding="utf-8") as fh:
            fh.write(new_content)
    return 1 if changes else 0


def process_table(path: str, at: int, delta: int) -> int:
    """更新 <table> 根元素的参考属性 。"""
    tree = ET.parse(path)
    root = tree.getroot()
    # 根元素 IS 表格
    old = root.get("ref", "")
    if not old:
        return 0
    new = shift_sqref(old, at, delta)
    if new == old:
        return 0
    root.set("ref", new)
    _write_tree(tree, path)
    return 1


def process_pivot_cache(path: str, at: int, delta: int) -> int:
    """更新一个缓存定义中的 worksheetSource  ref 。"""
    tree = ET.parse(path)
    root = tree.getroot()
    changes = 0
    # 寻找 <worksheetSource ref="A1:D100" ...>
    for ws in root.iter():
        if ws.tag.endswith("}worksheetSource") or ws.tag == "worksheetSource":
            old = ws.get("ref", "")
            if old:
                new = shift_sqref(old, at, delta)
                if new != old:
                    ws.set("ref", new)
                    changes += 1
    if changes:
        _write_tree(tree, path)
    return changes


def _write_tree(tree: ET.ElementTree, path: str) -> None:
    """将 ElementTree 写回文件，并进行漂亮的打印 。"""
    tree.write(path, encoding="unicode", xml_declaration=False)
    # 重新打印可读性
    with open(path, "r", encoding="utf-8") as fh:
        raw = fh.read()
    try:
        dom = xml.dom.minidom.parseString(raw.encode("utf-8"))
        pretty = dom.toprettyxml(indent="  ", encoding="utf-8").decode("utf-8")
        lines = [line for line in pretty.splitlines() if line.strip()]
        with open(path, "w", encoding="utf-8") as fh:
            fh.write("\n".join(lines) + "\n")
    except Exception:
        pass  # 如果漂亮打印失败，将文件留为


# ---------------------------------------------------------------------------
# 主驱动器
# ---------------------------------------------------------------------------

def main() -> None:
    if len(sys.argv) < 5:
        print(__doc__)
        sys.exit(1)

    work_dir = sys.argv[1]
    operation = sys.argv[2].lower()
    at = int(sys.argv[3])
    count = int(sys.argv[4])

    if operation not in ("insert", "delete"):
        print(f"ERROR: operation must be 'insert' or 'delete', got '{operation}'")
        sys.exit(1)

    if operation == "insert":
        delta = count
    else:
        delta = -count

    if not os.path.isdir(work_dir):
        print(f"ERROR: Directory not found: {work_dir}")
        sys.exit(1)

    print(f"Operation : {operation} {count} row(s) at row {at} (delta={delta:+d})")
    print(f"Work dir  : {work_dir}")
    print()

    total_changes = 0

    # 处理所有工作表
    ws_dir = os.path.join(work_dir, "xl", "worksheets")
    if os.path.isdir(ws_dir):
        for fname in sorted(os.listdir(ws_dir)):
            if fname.endswith(".xml"):
                fpath = os.path.join(ws_dir, fname)
                n = process_worksheet(fpath, at, delta)
                if n:
                    print(f"  Updated {n:3d} references in xl/worksheets/{fname}")
                    total_changes += n

    # 处理所有图表
    charts_dir = os.path.join(work_dir, "xl", "charts")
    if os.path.isdir(charts_dir):
        for fname in sorted(os.listdir(charts_dir)):
            if fname.endswith(".xml"):
                fpath = os.path.join(charts_dir, fname)
                n = process_chart(fpath, at, delta)
                if n:
                    print(f"  Updated chart ranges in xl/charts/{fname}")
                    total_changes += n

    # 处理所有表格
    tables_dir = os.path.join(work_dir, "xl", "tables")
    if os.path.isdir(tables_dir):
        for fname in sorted(os.listdir(tables_dir)):
            if fname.endswith(".xml"):
                fpath = os.path.join(tables_dir, fname)
                n = process_table(fpath, at, delta)
                if n:
                    print(f"  Updated table ref in xl/tables/{fname}")
                    total_changes += n

    # 进程关键缓存定义
    cache_dir = os.path.join(work_dir, "xl", "pivotCaches")
    if os.path.isdir(cache_dir):
        for fname in sorted(os.listdir(cache_dir)):
            if "Definition" in fname and fname.endswith(".xml"):
                fpath = os.path.join(cache_dir, fname)
                n = process_pivot_cache(fpath, at, delta)
                if n:
                    print(f"  Updated pivot source range in xl/pivotCaches/{fname}")
                    total_changes += n

    print()
    print(f"Total changes: {total_changes}")
    print()
    print("IMPORTANT: Review named ranges in xl/workbook.xml <definedNames> manually.")
    print("           Structured table references (Table[@Col]) are NOT updated.")
    print()
    print("Next steps:")
    print("  1. Review the changes above")
    print(f"  2. python3 xlsx_pack.py {work_dir} output.xlsx")
    print("  3. python3 formula_check.py output.xlsx")


if __name__ == "__main__":
    main()
