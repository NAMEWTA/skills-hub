# 页面操作

## 选择命令

`scripts/page_ops.py` 为基础入口，成功时向标准输出返回 JSON，失败时输出中文错误并返回非零状态。页码从 1 开始，范围两端均包含。

```bash
PYTHON="$WEKNORA_SKILL_DIR/.venv/bin/python"
PAGE_OPS="$WEKNORA_SKILL_DIR/scripts/page_ops.py"
"$PYTHON" "$PAGE_OPS" info "$INPUT_PDF"
"$PYTHON" "$PAGE_OPS" split "$INPUT_PDF" --every 25 \
  --output-dir "$WEKNORA_SKILL_OUTPUT_DIR/分卷"
"$PYTHON" "$PAGE_OPS" split "$INPUT_PDF" --ranges '1-100,101-200,201-300' \
  --output-dir "$WEKNORA_SKILL_OUTPUT_DIR/三卷"
"$PYTHON" "$PAGE_OPS" select "$INPUT_PDF" --pages '7,2-3,1' \
  --output "$WEKNORA_SKILL_OUTPUT_DIR/指定页.pdf"
"$PYTHON" "$PAGE_OPS" merge "$PART_2" "$PART_1" \
  --output "$WEKNORA_SKILL_OUTPUT_DIR/合并.pdf"
```

`--ranges` 必须覆盖整个输入，不能遗漏、重叠或重复页码。`select` 可改变顺序，但不接受重复页、倒序范围、零、负数或越界页。只写新文件、新目录，拒绝已存在路径、源文件与符号链接；失败清理本次产生的部分文件，不删除其他任务的文件。

## 清单与交付

每次拆分生成 `manifest.json`：`source` 记录源名称、原始字节 SHA256、总页数、加密与表单状态；`outputs` 逐项记录 `file`、`page_count`、`original_pages`；`complete_coverage` 标明完整覆盖。必须核对清单总页数、每份实际页数和页序，不能只确认文件存在。

300 页合同可用 `--every 37` 验证产生 9 份；所有 `original_pages` 展平后应为 1 到 300，合并后逐页内容应与源文件一致。

## 加密与保真范围

用户已提供有效密码时，通过 `--password-env PDF_PASSWORD` 传入密码所在环境变量名称，不把密码写入文档、日志或命令例子。合并时此变量用于所有输入；不同密码需先分别处理。

`info` 允许检查表单文件，`split`、`select`、`merge` 拒绝 AcroForm、XFA 或签名字段。文档层的书签、结构标签、附件、数字签名和 PDF/A 合规状态可能丢失；涉及这些要求时先选用专门保真流程并独立验证。加密输入成功解锁后生成的输出默认不加密，需要保护时再按高级操作加密。

保留源文件原始字节。将清单与各分卷一起交付；页码编号、命名与用户要求不一致时先调整命令，不能仅改清单掩盖实际页序。
