---
name: minimax-xlsx
description: "打开、创建、读取、分析、编辑或校验 Excel 和电子表格文件（.xlsx、.xlsm、.csv、.tsv）。当用户要求创建、搭建、修改、分析、读取、验证或格式化 Excel 表格、财务模型、数据透视表或表格数据文件时使用。涵盖从零创建 xlsx、读取分析现有文件、无损保留格式的编辑、公式重算与验证、专业财务格式设置。用户提到电子表格、Excel、.xlsx、.csv、数据透视表、财务模型、公式，或要求以 Excel 格式交付表格数据时触发。"
license: MIT
metadata:
  version: "1.0"
  category: productivity
  sources:
    - ECMA-376 Office Open XML File Formats
    - Microsoft Open XML SDK documentation
---

# MiniMax XLSX 技能

直接处理请求，不要启动子代理。始终写出用户要求的文件。

## 按任务选用方法

| 任务 | 方法 | 指南 |
| --- | --- | --- |
| **READ** 分析已有数据 | `xlsx_reader.py` 和 pandas | `references/read-analyze.md` |
| **CREATE** 新建 xlsx | XML 模板 | `references/create.md` 和 `references/format.md` |
| **EDIT** 修改已有 xlsx | 解包、编辑 XML、重新打包 | `references/edit.md`，涉及样式再读 `format.md` |
| **FIX** 修复已有 xlsx 的公式 | 解包、修复 `<f>` 节点、打包 | `references/fix.md` |
| **VALIDATE** 检查公式 | `formula_check.py` | `references/validate.md` |

## READ 分析数据

先读 `references/read-analyze.md`。用 `xlsx_reader.py` 查看结构，再用 pandas 自定义分析。不得修改源文件。

**数字格式**  用户指定小数位数时对所有数字应用该格式。例如，保留两位小数须逐个使用 `f'{v:.2f}'`。要求 `12875.00` 时不可输出 `12875`。

**汇总**  直接对 DataFrame 列求和、求均值或计数，例如 `df['Revenue'].sum()`。不要在聚合前重新推导列值。

## CREATE 从 XML 模板新建

先读 `references/create.md` 和 `references/format.md`。复制 `templates/minimal_xlsx/`，直接编辑 XML，再用 `xlsx_pack.py` 打包。所有计算值必须使用 Excel 公式，例如 `<f>SUM(B2:B9)</f>`，不得硬编码。按 `format.md` 设置字体颜色。

## EDIT 直接编辑 XML

先读 `references/edit.md`。

**保持编辑完整性**

1. 始终加载原文件，不得新建 `Workbook()`。
2. 输出必须保留输入的工作表、名称和数据。
3. 只改任务指定的单元格，其余内容保持不变。
4. 保存 output.xlsx 后，用 `xlsx_reader.py` 或 `pandas` 打开，检查原工作表名并抽查原数据。验证失败说明写错了文件，须修复后再交付。

不要用 openpyxl 读写保存已有文件，这会破坏 VBA、数据透视表和迷你图。应解包、使用辅助脚本并重新打包。

**填充单元格或给现有单元格添加公式都属于 EDIT。** 对已有文件的指定单元格填值、更新或添加公式时，必须编辑 XML，禁止新建 `Workbook()`。下例向 B3 写入跨表 SUM 公式。

```bash
python3 SKILL_DIR/scripts/xlsx_unpack.py input.xlsx /tmp/xlsx_work/
# Find the target sheet's XML via xl/workbook.xml → xl/_rels/workbook.xml.rels
# Then use the Edit tool to add <f> inside the target <c> element:
#   <c r="B3"><f>SUM('Sales Data'!D2:D13)</f><v></v></c>
python3 SKILL_DIR/scripts/xlsx_pack.py /tmp/xlsx_work/ output.xlsx
```

**添加列**，从相邻列自动复制公式、数字格式和样式。

```bash
python3 SKILL_DIR/scripts/xlsx_unpack.py input.xlsx /tmp/xlsx_work/
python3 SKILL_DIR/scripts/xlsx_add_column.py /tmp/xlsx_work/ --col G \
    --sheet "Sheet1" --header "% of Total" \
    --formula '=F{row}/$F$10' --formula-rows 2:9 \
    --total-row 10 --total-formula '=SUM(G2:G9)' --numfmt '0.0%' \
    --border-row 10 --border-style medium
python3 SKILL_DIR/scripts/xlsx_pack.py /tmp/xlsx_work/ output.xlsx
```

`--border-row` 给整行每个单元格添加上边框。需要给合计行添加会计格式的边框时使用。

**插入行**，移动原有行，更新 SUM 公式并修复循环引用。

```bash
python3 SKILL_DIR/scripts/xlsx_unpack.py input.xlsx /tmp/xlsx_work/
# IMPORTANT: Find the correct --at row by searching for the label text
# in the worksheet XML, NOT by using the row number from the prompt.
# The prompt may say "row 5 (Office Rent)" but Office Rent might actually
# be at row 4. Always locate the row by its text label first.
python3 SKILL_DIR/scripts/xlsx_insert_row.py /tmp/xlsx_work/ --at 5 \
    --sheet "Budget FY2025" --text A=Utilities \
    --values B=3000 C=3000 D=3500 E=3500 \
    --formula 'F=SUM(B{row}:E{row})' --copy-style-from 4
python3 SKILL_DIR/scripts/xlsx_pack.py /tmp/xlsx_work/ output.xlsx
```

**定位行**  任务提到“在第 N 行（Label）后”时，先在工作表 XML 中查找 Label，可用 `grep -n "Label" /tmp/xlsx_work/xl/worksheets/sheet*.xml` 或检查 sharedStrings.xml。将实际行号加一传给 `--at`。`xlsx_insert_row.py` 会在内部调用 `xlsx_shift_rows.py`，不要单独再调用。

**为整行应用边框**，例如给合计行添加会计线。

运行辅助脚本后，给目标行所有单元格设置边框。在 `xl/styles.xml` 的 `<borders>` 中追加所需样式的 `<border>`，再在 `<cellXfs>` 中复制每种已有的 `<xf>` 并设置新 `borderId`。用 `s` 属性给行内每个 `<c>` 指定新样式索引。

```xml
<!-- In xl/styles.xml, append to <borders>: -->
<border>
  <left/><right/><top style="medium"/><bottom/><diagonal/>
</border>
<!-- Then append to <cellXfs> an xf clone with the new borderId for each existing style -->
```

**关键规则**  要求给第 N 行添加边框时，遍历 A 列到最后一列的所有单元格，包括原有单元格。

**手动编辑 XML**  用于辅助脚本未覆盖的操作。

```bash
python3 SKILL_DIR/scripts/xlsx_unpack.py input.xlsx /tmp/xlsx_work/
# ... edit XML with the Edit tool ...
python3 SKILL_DIR/scripts/xlsx_pack.py /tmp/xlsx_work/ output.xlsx
```

## FIX 修复错误公式

先读 `references/fix.md`。按 EDIT 方式解包、修复错误的 `<f>` 节点并打包。保留所有原工作表和数据。

## VALIDATE 检查公式

先读 `references/validate.md`。运行 `formula_check.py` 静态检查。条件允许时用 `libreoffice_recalc.py` 动态重算。

## 财务配色标准

| 单元格用途 | 字体颜色 | 十六进制 |
| --- | --- | --- |
| 硬编码输入或假设 | 蓝色 | `0000FF` |
| 公式或计算结果 | 黑色 | `000000` |
| 跨表引用公式 | 绿色 | `00B050` |

## 关键规则

1. 公式优先。所有计算单元格使用 Excel 公式，禁止写死数字。
2. CREATE 复制最小模板，直接编辑 XML，用 `xlsx_pack.py` 打包。
3. EDIT 使用解包、编辑、打包脚本，禁止用 openpyxl 读写后保存。
4. 首要任务是生成输出文件。
5. 交付前验证，`formula_check.py` 退出码为 0 表示检查通过。

## 工具脚本

```bash
python3 SKILL_DIR/scripts/xlsx_reader.py input.xlsx                 # structure discovery
python3 SKILL_DIR/scripts/formula_check.py file.xlsx --json         # formula validation
python3 SKILL_DIR/scripts/formula_check.py file.xlsx --report      # standardized report
python3 SKILL_DIR/scripts/xlsx_unpack.py in.xlsx /tmp/work/         # unpack for XML editing
python3 SKILL_DIR/scripts/xlsx_pack.py /tmp/work/ out.xlsx          # repack after editing
python3 SKILL_DIR/scripts/xlsx_shift_rows.py /tmp/work/ insert 5 1  # shift rows for insertion
python3 SKILL_DIR/scripts/xlsx_add_column.py /tmp/work/ --col G ... # add column with formulas
python3 SKILL_DIR/scripts/xlsx_insert_row.py /tmp/work/ --at 6 ...  # insert row with data
```
