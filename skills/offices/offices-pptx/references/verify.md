# 验收与转换

## 内容检查

```bash
"$WEKNORA_SKILL_DIR/.venv/bin/python" "$WEKNORA_SKILL_DIR/scripts/slide_text.py" "$OUTPUT_PPTX"
```

核对总页数、页序、标题、正文、图表数值、备注和图片替代文字。模板文稿检查残留的
占位内容，例如“待填写”“请插入”、连续占位字母、`TODO`、`lorem` 或 `ipsum`；
真实资料中出现这些词时人工区分，不直接删除。

## 结构检查

```bash
# 新建文稿。
"$WEKNORA_SKILL_DIR/.venv/bin/python" "$WEKNORA_SKILL_DIR/scripts/office/validate.py" "$OUTPUT_PPTX"
# 模板或已有文稿衍生的成品。
"$WEKNORA_SKILL_DIR/.venv/bin/python" "$WEKNORA_SKILL_DIR/scripts/office/validate.py" \
  "$OUTPUT_PPTX" --original "$INPUT_PPTX"
```

`--original` 为模式和部分幻灯片检查提供原件基线，避免把模板已有的问题全部当作本次新增；
关系、内容类型和图表结构问题仍会报告。不要把基线过滤误解为模板完全正确。
`--auto-repair` 会改写输入，只在独立副本上显式使用。

库能打开、LibreOffice 能渲染甚至 XSD 通过，都可能遗漏目标 PowerPoint 不接受的图表 XML。
根据检查给出的具体位置修正生成逻辑，再重新生成。校验器也不能覆盖所有元素次数、
动画和版本兼容性问题。

## 转换与视觉检查

```bash
"$WEKNORA_SKILL_DIR/.venv/bin/python" "$WEKNORA_SKILL_DIR/scripts/office/soffice.py" \
  --headless --convert-to pdf --outdir "$PDF_OUTPUT_DIR" "$OUTPUT_PPTX"
pdftoppm -jpeg -r 150 "$OUTPUT_PDF" "$PREVIEW_DIR/幻灯片"
```

`PDF_OUTPUT_DIR` 与 `PREVIEW_DIR` 使用本次任务创建的独立目录，路径取自实际工作区；
不要清空未知目录中的图片。Poppler 页码按总页数补零，枚举实际输出文件并逐页检查。

重点核对文字截断、溢出、重叠、过窄文本框、图表标签、页脚与引用、边距、对齐、低对比、
空模板卡片、图像裁切、标题高度与字体替换。跨页比较同类元素，不只孤立查看每一张。
缩略图可用于整体检查，但小字与边界问题需看全分辨率渲染。

修改后重新生成 PDF，再渲染实际变动页；不能直接查看旧图片宣称已修复。
新建文稿检查全部页面。最终说明完成的检查与未验证的目标阅读器兼容性。
