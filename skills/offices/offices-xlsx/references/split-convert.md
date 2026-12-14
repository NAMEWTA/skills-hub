# 拆分、合并与格式转换

## 选择保留层次

拆出一张工作表或某段数据前，检查跨表公式、名称、表格对象、图表、数据验证、宏与外链。明确交付的是可继续计算的工作簿，还是某一时刻的仅值数据。缺少缓存的公式不能直接导出为值。

| 目标 | 方式 | 核对重点 |
|---|---|---|
| 按工作表拆出独立数据文件 | 读缓存值后新建文件 | 缓存已重算、表头与类型完整 |
| 按行数或分组分片 | `pandas` 分块后写新文件 | 标题重复策略、总行数、分组边界 |
| 保留公式拆表 | 连同依赖工作表一起保留，或明确重写引用 | 名称、跨表依赖、公式范围和计算结果 |
| 多表纵向汇总 | 同列结构对齐后 `concat` | 列名、单位、类型、来源列、重复数据 |
| 多文件按键关联 | `merge` 并指定 `validate` | 键基数、未匹配行、金额膨胀 |
| 导出 CSV/TSV | 选择一张表、写入文本 | 分隔符、编码、日期与编号；不保留公式和样式 |

## 按行分片示例

```python
from pathlib import Path
import pandas as pd

data = pd.read_excel(input_path, sheet_name="明细", dtype={"编号": "string"})
rows_per_file = 5000
output_dir = Path(output_dir)
output_dir.mkdir(parents=True, exist_ok=True)
written = 0
for part, start in enumerate(range(0, len(data), rows_per_file), 1):
    block = data.iloc[start:start + rows_per_file]
    block.to_excel(output_dir / f"明细_{part:03d}.xlsx", index=False)
    written += len(block)
assert written == len(data)
```

此例只生成数据文件，依赖 `pandas` 读取的缓存值，不复制公式、原样式或图表。空表应单独处理，按需求生成带表头的空结果。若不允许某个客户的数据跨文件，按客户分组累积到目标大小；允许单个超大组单独成片，并说明规则。

## 导出中文 CSV 与 TSV

```python
data.to_csv(output_csv, index=False, encoding="utf-8-sig")
data.to_csv(output_tsv, index=False, encoding="utf-8-sig", sep="\t")
```

导入 CSV 时明确 `dtype` 与编码；CSV 无法声明单元格类型，Excel 自动打开时可能改变编号或日期，必要时交付 `.xlsx`。对用户作为文本提供的 `=`、`+`、`-`、`@` 开头内容，区分真实公式与普通文本，按用途设置文本类型，避免无意执行。

## 格式转换边界

- `.xls` 不是 ZIP/OOXML，不能用解包脚本；读取用 `xlrd`，编辑前在副本上经兼容应用转换。
- `.xltx` 作为模板创建输出时，要正确转换模板内容类型与扩展名；简单模板可用 `openpyxl` 载入后设 `workbook.template = False`，保存为新的 `.xlsx`。
- `.xlsm` 处理时保留宏部件与扩展名。`keep_vba=True` 只是库的保留选项，不能保证签名、控件、切片器和扩展完整。复杂模板继续走精细 XML 或原生应用。
- LibreOffice 转换可能调整公式与高级 Excel 特性；本技能的默认回算脚本仅接受 `.xlsx`，不能作为宏工作簿的保真转换工具。
- `openpyxl.copy_worksheet()` 不能跨工作簿完整迁移工作表。保留复杂功能时，不靠复制可见单元格重建原件。

交付前核对总数据行数、每片记录范围、列与类型、预期汇总。保留公式时重新验算，列出任何需要原文件或其他工作表才能工作的依赖。
