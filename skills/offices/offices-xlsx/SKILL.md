---
name: offices-xlsx
description: "处理 Excel 与表格文件的统一技能。用于读取、分析、新建、编辑、修复、格式化、拆分、合并或转换 .xlsx、.xlsm、.xltx、.xls、.csv、.tsv 文件，支持公式检查与重算、财务模型、直接编辑 OOXML、保留现有工作簿部件。用户提到表格文件、工作表、单元格、公式、数据清洗、预算或需要生成电子表格时使用。"
---

# Excel 与表格处理

先确认输入、输出、需要保留的工作表与特性，再按下表只读取当前任务需要的参考。基础数据操作与精细 OOXML 编辑共用这一个入口。

## 任务入口

| 当前任务 | 读取内容 | 执行方式 |
|---|---|---|
| 首次运行、依赖或路径问题 | [运行约定](references/runtime.md) | 使用本技能独立 Python 环境与会话目录 |
| 读取、统计、质量审计、跨表分析 | [读取与分析](references/read-analyze.md) | 结构探查脚本、`pandas`、公式与缓存双读 |
| 新建普通表格、预算模型 | [新建工作簿](references/create.md) | 简单新文件用 `openpyxl`；精细结构用 XML 模板 |
| 修改已有文件、填充模板、增列或插行 | [精细编辑](references/edit.md) | 解包后只修改目标部件，再打包 |
| 数字格式、字体、财务配色、边框 | [格式规范](references/format.md) | 复用现有约定，按需追加样式 |
| 修复公式、检查缓存、重算与验算 | [公式与重算](references/formulas-recalc.md) | 静态扫描、实际计算、独立预期值核对 |
| 拆表、按行分片、合并、导出 CSV/TSV | [拆分与转换](references/split-convert.md) | 先检查引用依赖，再选择保留公式或仅值导出 |
| 直接编写单元格、关系或样式 XML | [OOXML 速查](references/ooxml-reference.md) | 核对节点、索引、关系与类型 |

## 所有任务共同遵守

1. 保留输入文件；输出与临时副本放入 `WEKNORA_SKILL_OUTPUT_DIR`，脚本从 `WEKNORA_SKILL_DIR` 解析。
2. 用户指定的工作表名、表头、公式、单位、顺序和格式优先。编辑任务保留全部未要求修改的工作表、数据和公式。
3. 新增的可重复计算结果写为公式。说明输入、假设、来源与单位；不得用硬编码结果冒充可更新模型。
4. 先读公式，再单独读缓存值。不得保存以 `data_only=True` 载入的原工作簿，否则公式会被值替代。
5. 既有复杂文件优先直接编辑 XML；检查宏、透视表、切片器、绘图、外链与扩展。普通库保存成功不等于高级特性完整保留。
6. 静态检查不执行公式。公式或依赖输入改变后，应实际重算并核对代表性结果；计算引擎不可用时，明确说明未完成动态验证。
7. `.xlsm` 不得经本技能的 `.xlsx` 转换回算路径交付；保留扩展名和 VBA 部件，按高级路径处理。
8. 未编辑的 XML 与二进制部件尽量保持原字节。结构调整后额外检查名称、表格、图表、合并区域、数据验证和跨表引用。

## 快速调用

在本技能的终端环境中执行。下面的输入路径由实际会话文件确定。

```bash
XLSX_PYTHON="$WEKNORA_SKILL_DIR/.venv/bin/python"
XLSX_SCRIPTS="$WEKNORA_SKILL_DIR/scripts/ooxml"
mkdir -p "$WEKNORA_SKILL_OUTPUT_DIR"
"$XLSX_PYTHON" "$XLSX_SCRIPTS/xlsx_reader.py" "$INPUT_XLSX" --json
"$XLSX_PYTHON" "$XLSX_SCRIPTS/xlsx_unpack.py" "$INPUT_XLSX" "$WEKNORA_SKILL_OUTPUT_DIR/xlsx-work"
# 按任务参考修改工作副本中的目标部件。
"$XLSX_PYTHON" "$XLSX_SCRIPTS/xlsx_pack.py" "$WEKNORA_SKILL_OUTPUT_DIR/xlsx-work" "$WEKNORA_SKILL_OUTPUT_DIR/result.xlsx"
"$XLSX_PYTHON" "$XLSX_SCRIPTS/formula_check.py" "$WEKNORA_SKILL_OUTPUT_DIR/result.xlsx" --report
```

## 交付要求

- 输出实际文件，核对工作表、行列、代表性原数据、修改项与显示格式。
- 含公式时区分静态扫描结果、实际重算结果和业务计算核对；报告未计算单元格、旧缓存与待确认假设。
- 用中文说明完成内容、验证证据与具体限制。保留用户原文件中的必要专名与接口标识。
