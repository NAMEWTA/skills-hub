# 读取、质量检查与数据分析

## 先探查结构

```bash
"$XLSX_PYTHON" "$XLSX_SCRIPTS/xlsx_reader.py" "$INPUT_XLSX" --json
"$XLSX_PYTHON" "$XLSX_SCRIPTS/xlsx_reader.py" "$INPUT_XLSX" --sheet "销售明细" --quality
```

探查器支持 `.xlsx`、`.xlsm`、`.csv`、`.tsv`，输出工作表、列、行数、样例与质量问题。CSV 依次尝试 `utf-8-sig`、`gbk`、`utf-8`、`latin-1`；能解码不等于编码判断正确，应核对中文与符号。旧 `.xls` 用 `pandas.read_excel(..., engine="xlrd")`。

先识别标题行、合并表头、隐藏行列、单位、公式列和数据区。`markitdown` 可快速预览文本，不能作为精确单元格坐标或计算值依据。

## 公式与数值分别读取

```python
from openpyxl import load_workbook
formulas = load_workbook(input_path, data_only=False, read_only=True)
values = load_workbook(input_path, data_only=True, read_only=True)
assert formulas.sheetnames == values.sheetnames
for name in formulas.sheetnames:
    print(name, formulas[name].max_row, formulas[name].max_column)
print(formulas["汇总"]["B5"].value, values["汇总"]["B5"].value)
formulas.close()
values.close()
```

新写入的公式可能没有缓存，读回 `None` 或 `NaN` 不能解释为零。公式返回空字符串时也可能读到空值；需要结合公式与原缓存判断。以 `data_only=True` 打开的对象只读，不能保存回公式工作簿。

## 选择表头与类型

```python
import pandas as pd
sheets = pd.read_excel(input_path, sheet_name=None)
data = pd.read_excel(input_path, sheet_name="销售明细", header=2,
                     dtype={"客户编号": "string"})
# 多行表头改用 header=[0, 1]；没有表头改用 header=None。
```

标识符、账号、邮编和长编号使用字符串，保留前导零；日期先明确时区与日期格式；金额确认单位和币种。`pd.to_numeric(..., errors="coerce")` 产生的空值要记录原行号和原内容，不能静默丢弃。

## 常用分析

| 任务 | 示例 |
|---|---|
| 汇总原列 | `data["金额"].agg(["sum", "mean", "min", "max"])` |
| 分组统计 | `data.groupby("地区")["金额"].agg(总额="sum", 均值="mean")` |
| 排名前五 | `data.groupby("地区")["金额"].sum().nlargest(5)` |
| 交叉汇总 | `data.pivot_table(values="金额", index="地区", columns="季度", aggfunc="sum")` |
| 按月统计 | `data.set_index(pd.to_datetime(data["日期"])).resample("ME")["金额"].sum()` |
| 关联客户 | `pd.merge(sales, customers, on="客户编号", how="left", validate="m:1")` |
| 拼接工作表 | `pd.concat([frame.assign(来源表=name) for name, frame in sheets.items()], ignore_index=True)` |
| 大 CSV 分块 | `pd.read_csv(path, chunksize=10000, dtype={"编号": "string"})` |

直接汇总用户指定的现有列，不先用另一公式重建该列再汇总。合并数据检查键是否唯一、未匹配行、合并前后行数与总额；避免一对多连接导致金额重复。

## 质量检查与输出

检查空值、重复行、混合类型、异常范围、日期缺口与主键重复。统计结果注明排除行、分组口径和数据来源。若用户要求两位小数，所有对应数字统一使用 `f"{value:.2f}"` 或工作簿数字格式。

Excel 行号从 1 起，`pandas` 索引从 0 起。只有单行表头且未跳行时才可用 `excel_row = index + 2`；其他情况记录实际映射，不能套用固定偏移。

用中文按“文件概况、数据质量、主要发现、说明与限制”组织分析。需要结果文件时，写入用户要求的格式，并核对输出文件的列名、行数与单位。分析过程不保存或修改原文件。
