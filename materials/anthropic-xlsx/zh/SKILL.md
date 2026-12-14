---
name: xlsx
description: "电子表格文件是主要输入或输出时使用，包括打开、读取、编辑或修复已有的 .xlsx、.xlsm、.xltx、.csv 或 .tsv 文件（例如新增列、计算公式、设置格式、绘图和清洗混乱数据），从零或根据其他数据源创建表格，以及在表格文件格式间转换。用户按名称或路径提到文件，哪怕只是说“下载目录里那个 xlsx”，并希望处理它或据此生成结果时尤其应触发。也适用于把行格式错误、表头错位、含垃圾数据的表格整理成规范工作簿。交付物必须是电子表格。即使涉及表格数据，主要交付物是 Word 文档、HTML 报告、独立 Python 脚本、数据库管道或 Google Sheets API 集成时也不要触发。"
license: 完整条款见 LICENSE.txt
---

# 创建、编辑与分析 XLSX

| 任务 | 方法 |
|---|---|
| **创建**或**编辑**含公式或格式的工作簿 | `openpyxl`，见下方注意事项 |
| **批量**导入导出数据 | `pandas`（`read_excel`、`to_excel`） |
| **快速查看**工作表 | `markitdown file.xlsx`，每张表以 `## SheetName` 标记，也可读 `.xlsm`。没有单元格坐标，不能据此规划编辑 |
| **读取**模型（公式与数值） | 调用两次 `load_workbook`，见下文 |

> 已预装 `openpyxl`、`pandas` 和 `markitdown`。不要先执行 `pip install`，直接编写脚本并导入。只有导入失败或缺少 `markitdown` 命令时才用 `pip install` 补装缺少的包。

> 脚本路径均相对于本技能目录。

## 所有输出的要求

- 除非用户另有要求，全篇采用**专业字体**（Arial、Times New Roman）。
- **公式零错误。** `recalc.py` 报告 `errors_found` 时不能交付，唯一例外见下文 `not_computed`。若认为错误原本就存在，用 `data_only=True` 读取原件并检查对应单元格。新引入的错误与原有错误看起来完全一样。
- **使用公式，不要硬编码计算结果。** 写入 `sheet['B10'] = '=SUM(B2:B9)'`，不要写入 Python 算出的总数。修改输入后工作表必须能重算。
- **逐项遵守用户规格。** 工作表名、列标题和用户指定的公式必须完全一致。再精巧的重新设计只要改变了计算内容就不合格。
- **说明每项假设和硬编码数值。** 将说明写在单元格批注或表尾相邻单元格等可见位置。有真实来源时注明出处（`Source: Company 10-K, FY2024, Page 45, Revenue Note, [SEC EDGAR URL]`），用户提供的数值直接注明。
- **新建供人填写的工作簿**要有简短图例，说明哪些单元格可编辑，并用一行真实合理的示例值展示格式。不得在用户要求修改的现有文件中新增示例行。
- **编辑现有文件时严格沿用已有约定。** 文件自身约定优先于此处所有指南。先找字体颜色、填充或底纹特殊的指定输入单元格，只写入这些位置，保留所有已有公式。

## 重算（文件含公式时必须执行）

openpyxl 将公式作为字符串写入，**没有缓存值**。重算前，`pandas`、`load_workbook(data_only=True)` 和大多数预览工具读取这些公式的缓存值都得到 `None`。

```bash
python scripts/recalc.py output.xlsx [timeout_seconds]   # default 30
```

LibreOffice 在**副本上**计算，只把值写回原文件。返回的 JSON 包含 `status`（`success` 或 `errors_found`）、`total_formulas`、`total_errors` 和 `error_summary`。每种错误最多列 100 个单元格，`locations_truncated` 为省略的数量，应以 `total_errors` 为准。修复列出的错误并重跑。**JSON 只有 `error` 而无 `status` 时，表示没有执行重算。** 只有这种情况才返回非零退出码。`errors_found` 的退出码为 0，不能仅凭退出码判断工作簿正确。

**重算通过只证明公式能求值。** 引用范围偏移一格或引用了错误的行，可能没有任何报错却得出错误数值。先写 2–3 条公式，确认取值符合预期，再扩展到整个区域。

**即使状态为 `success`，`not_computed` 也会列出 LibreOffice 无法计算的公式。** 例如缺少对应函数（`_xlfn.XLOOKUP`、`_xlfn.LET` 等）或链接外部工作簿（`='[1]Returns Analysis'!$B$2`）。这些单元格保留原值。经 openpyxl 保存后，通常要等 Excel 打开才有值。若需提前查看数值，以 `data_only=True` 读取原件并保留公式。直接或间接依赖这些单元格的正确公式也会报告 `#NAME?`，应保留并说明。检测此类错误的公式（`IFERROR(B1,0)`）会得到 LibreOffice 的回退值，保留的旧值可能过期，应一并说明。编辑工作表 XML 后，删除每个改动公式的 `<v>`，否则错误公式有旧值时只会被列出，可能不会报错。

## 选择可通过验证的公式

LibreOffice 支持的函数少于 Excel。它无法计算的公式在 Excel 打开文件前没有结果。

- **优先用 Excel 2007 时代已有的函数**，如 `SUMIFS`、`INDEX`、`MATCH`、`IFERROR`、`SUMPRODUCT`，无需前缀。
- **以下六个较新的函数需要 `_xlfn.` 前缀。** openpyxl 将公式原样写入 XML，Excel 存储较新的函数名时带前缀，但界面会隐藏。使用 `_xlfn.TEXTJOIN`、`_xlfn.CONCAT`、`_xlfn.IFS`、`_xlfn.SWITCH`、`_xlfn.MAXIFS`、`_xlfn.MINIFS`。省略前缀会得到 `#NAME?`。
- **不要使用 `XLOOKUP`、`XMATCH`、`SORT`、`FILTER`、`UNIQUE` 或 `SEQUENCE`。** 当前环境的 LibreOffice 无法计算它们。即使其他版本支持，也只会填充结果左上角，因为 openpyxl 写出的文件没有溢出元数据。查找用 `INDEX`/`MATCH`，排序、过滤和去重用 Python 完成后再写入。
- 缺少 `)` 会报告 `unbalanced brackets`，参数过少（`=ROUND(A1)`）却不会。LibreOffice 可能返回值，Excel 可能提示修复文件。

## openpyxl 注意事项

- **读取模型需要加载两次。** `data_only=True` 返回缓存值且没有公式，默认模式返回公式字符串且没有值。一次无法同时拿到两者。
- **不要保存以 `data_only=True` 打开的工作簿。** 其中已没有公式，保存会永久用字面量替代公式。
- **刚用 openpyxl 写出的文件以 `data_only=True` 读取，公式值均为 `None`。** 先运行 `recalc.py`。公式结果为 `""` 也会读成 `None`。
- **合并单元格只写左上角。** 其他位置为 `MergedCell`，其 `.value` 只读。
- **保留 `.xlsm` 宏**需给 `load_workbook` 传 `keep_vba=True`。
- **跨表引用含空格的表名必须加引号**，例如 `='Assumptions Inputs'!$B$5`，否则会得到 `#VALUE!`。
- **保存用户上传的文件可能丢失文本框、形状和切片器。** 先在 `xl/drawings/` 查找 `<xdr:sp `（包括空格），并检查 `xl/slicers/` 部件。有命中就告知用户或直接编辑工作表 XML。
- **格式错误不会自动修复。** 数字格式的引号未闭合（`'0.00 "USD'`）、定义名称以 `=` 开头、表头重复或为空都会原样保存，Excel 可能提示修复。
- **部分加粗或斜体的文本会丢失局部格式**，除非使用 `load_workbook(rich_text=True)`。这时 `.value` 是 `CellRichText` 而非 `str`。
- **每个新公式都要单独设置 `number_format`**（日期、百分比、货币）。工具不会推断格式，日期可能显示为 `45337`，30% 显示为 `0.3`。
- **每个新图表都设置 `chart.roundedCorners = False`**，在图例和每个已设置的标题（`chart.legend`、`chart.title`、`chart.x_axis.title` 等）设置 `.overlay = False`。有坐标轴的图表（饼图和圆环图除外）还要设 `chart.x_axis.delete = False` 和 `chart.y_axis.delete = False`，否则 Excel 可能把标题或图例画到绘图区上、绘制圆角边框或省略坐标轴。
- **使用 `DateAxis` 时设置 `chart.y_axis.crossAx = 500`**，否则 Excel 可能提示修复文件。

## 财务模型

除非用户另有要求或现有文件采用其他约定，否则遵循以下做法。

**颜色**采用蓝字（`0,0,255`）表示硬编码输入和情景参数，黑字表示公式，绿字（`0,128,0`）表示跨表引用，红字（`255,0,0`）表示外部文件链接。关键假设和应由用户填写的位置用黄色填充（`255,255,0`）。

**数字**采用货币格式 `$#,##0`，在表头标明单位（`Revenue ($mm)`）。零值包括百分比都显示为 `-`（`$#,##0;($#,##0);-`），负数加括号。百分比格式 `0.0%`，**用小数存储**（`0.15` 显示 `15.0%`，存 `15` 会显示 `1500.0%`）。估值倍数格式 `0.0x`，年份用文本（`"2024"`，不要用 `2,024`）。

**结构**中每项假设各占一个带标签的单元格，并由公式引用（用 `=B5*(1+$B$6)`，不要用 `=B5*1.05`）。各预测期公式保持一致，行中只有一个单元格被改过是最常见的隐蔽错误。对可能为零的分母做好处理。

## 依赖

`openpyxl`、`pandas`、`markitdown`（pip，已预装，仅在导入失败或缺少命令时安装）及 LibreOffice（`soffice`，沙箱中由 `scripts/office/soffice.py` 自动配置）。
