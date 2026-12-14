# FIX — 修复现有 xlsx 中的断裂公式

这是 EDIT 任务。 你 MUST 保存所有原始的工作表和数据 。 绝不 创建新工作表 。

## 工作流程

```bash
# Step 1: Identify errors
python3 SKILL_DIR/scripts/formula_check.py input.xlsx --json

# Step 2: Unpack
python3 SKILL_DIR/scripts/xlsx_unpack.py input.xlsx /tmp/xlsx_work/

# Step 3: Fix each broken <f> element in the worksheet XML using the Edit tool
#   (see Error-to-Fix mapping below)

# Step 4: Pack and validate
python3 SKILL_DIR/scripts/xlsx_pack.py /tmp/xlsx_work/ output.xlsx
python3 SKILL_DIR/scripts/formula_check.py output.xlsx
```

## 错误到图像

| 错误 | 固定战略 |
|-------|-------------|
| `#DIV/0!` | 环绕: `IFERROR(original_formula, "-")` |
| `#NAME?` | 修复拼错的函数( 如 `SUMM` ~ `SUM` ) |
| `#REF!` | 重构断开的引用 |
| `#VALUE!` | 修复类型不匹配 |

关于Excel错误类型和高级诊断的完整列表，参见`validate.md` .

## 关键规则

- 输出的MUST包含与输入相同的工作表。 不要创建了新的工作簿。
- 只修改被打破的具体的`<f>`元素——其他所有元素必须不受破坏。
- 包装后，总是运行`formula_check.py`以确认所有错误均已解决。
