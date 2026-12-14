# 数据读取和分析指南

> READ路径的参考。使用`xlsx_reader.py`进行结构发现和数据质量审计，
> 然后pandas用于自定义分析。 **绝不修改了源文件。**

---

## 何时使用此路径

用户要求读取、分析、查看、总结、提取或回答关于一个 Excel / CSV 文件内容的问题，而不需要修改文件。如果需要修改，请交给 `edit.md` 。

---

## 工作流程

### 步骤1——结构发现

首先运行 `xlsx_reader.py` 。 它处理格式检测、 编码回落、 结构探索和数据质量审计 :

```bash
python3 SKILL_DIR/scripts/xlsx_reader.py input.xlsx                 # full report
python3 SKILL_DIR/scripts/xlsx_reader.py input.xlsx --sheet Sales   # single sheet
python3 SKILL_DIR/scripts/xlsx_reader.py input.xlsx --quality       # quality audit only
python3 SKILL_DIR/scripts/xlsx_reader.py input.xlsx --json          # machine-readable
```

支持的格式 : `.xlsx`, `.xlsm`, `.csv`, `.tsv`。脚本尝试了多个编码 CSV (图-)8-西格，gbk,utf... -你说什么?8, 拉丁语 --1).

### 步骤 2 — 自定义分析与 pandas

装入数据并进行用户要求的分析:

```python
import pandas as pd
df = pd.read_excel("input.xlsx", sheet_name=None)  # dict of all sheets
# For CSV: pd.read_csv("input.csv")
```

**处理信头** (当默认的 `header=0` 不起作用时):

| 情况 | 代码 |
|-----------|------|
| 第3行标题 | `pd.read_excel(path, header=2)` |
| 多级合并标题 | `pd.read_excel(path, header=[0, 1])` |
| 无信头 | `pd.read_excel(path, header=None)` |

**快速分析参考:**

| 假设 | 图案 |
|----------|---------|
| 描述性统计 | `df.describe()` 或 `df['Col'].agg(['sum', 'mean', 'min', 'max'])` 键 |
| 分组汇总 | `df.groupby('Region')['Revenue'].agg(Total='sum', Avg='mean')` |
| 顶级 N | `df.groupby('Region')['Revenue'].sum().sort_values(ascending=False).head(5)` |
| 关键表格 | `df.pivot_table(values='Revenue', index='Region', columns='Quarter', aggfunc='sum', margins=True)` |
| 时间序列 | `df.set_index(pd.to_datetime(df['Date'])).resample('ME')['Revenue'].sum()` |
| 交叉工作表合并 | `pd.merge(sales, customers, on='CustomerID', how='left', validate='m:1')` |
| 堆叠工作表 | `pd.concat([df.assign(Source=name) for name, df in sheets.items()], ignore_index=True)` |
| 大文件 ( > 50 MB) | `pd.read_excel(path, usecols=['Date', 'Revenue'])` 或 `pd.read_csv(path, chunksize=10000)` 键 |

### 步骤3——产出

如果用户指定了输出文件路径，请将结果写入其中(最高优先级)：

```
## Analysis Report: {filename}
### File Overview     — format, sheets, row counts
### Data Quality      — nulls, duplicates, mixed types (or "no issues")
### Key Findings      — direct answer to the user's question
### Additional Notes  — formula NaN, encoding issues, caveats
```

**数字显示**: 货币 `1,234,567.89`,百分比 `12.3%`,乘以 `8.5x`,计为整数。

---

## 常见陷阱

| 夹层 | 原因 | 修复 |
|---------|-------|-----|
| 公式单元格读取为 NaN | `<v>` 缓存空在新生成的文件 | 通知用户; 建议以 Excel 打开并重新保存; 或使用 `libreoffice_recalc.py` |
| CSV 编码错误 | 中国Windows出口使用GBK | `xlsx_reader.py` 自动尝试多个编码; 手动指定是否全部失败 |
| 混合类型(列内) | 列有数字和文字(例如“N/A”) | `pd.to_numeric(df['Col'], errors='coerce')`——报告不可兑换行 |
| 年份显示为 2,024 | 年度使用的千位分隔符格式 | `df['Year'].astype(int).astype(str)` |
| 多级头 | 两行标题合并 | `pd.read_excel(path, header=[0, 1])`,然后用`' - '.join()`平调 |
| 行号不匹配 | pandas 0 - 指数化对Excel 1 - 指数化 | `excel_row = pandas_index + 2`(1 - index + 1), + 1 为页眉) |

**关键**:绝不打开后`data_only=True`再打开`save()`——这永久销毁了所有的公式。

---

## 禁止

- 绝不 修改源文件( 没有 `save()`, 没有 XML 编辑)
- 绝不报告公式NaN为"数据是零"——解释这是一个公式缓存问题
- 绝不 报告 pandas 指数为 Excel 行号
- 绝不 得出没有数据支持的投机性结论
