# 转换与验收

## 格式转换

使用独立输出目录并保留源文件：

```bash
"$WEKNORA_SKILL_DIR/.venv/bin/python" "$WEKNORA_SKILL_DIR/scripts/office/soffice.py" \
  --headless --convert-to pdf --outdir "$WEKNORA_SKILL_OUTPUT_DIR" "$OUTPUT_DOCX"
# 为每份文档选择独立图像目录，避免覆盖其他预览。
pdftoppm -jpeg -r 100 "$OUTPUT_PDF" "$PREVIEW_DIR/页面"
```

`OUTPUT_DOCX`、`OUTPUT_PDF` 和已创建的 `PREVIEW_DIR` 均取实际工作路径。
转换之前检查目录中是否有同名成品；不要让转换器默默覆盖用户文件。
Poppler 按总页数补零页码，因此读取图像时枚举实际输出文件，而不是猜测文件名。

## 检查顺序

1. **内容**：对照任务核对标题、段落、数值、单位、图片、表格、页眉页脚和必要的批注/修订。
2. **结构**：运行 `scripts/office/validate.py "$OUTPUT_DOCX" --original "$INPUT_DOCX"`。新建文档没有原件时省略 `--original`。
3. **版式**：渲染并检查所有实际受影响的页面；新建文档检查全部页面。重点看表格跨页、孤立标题、页码、字体、裁切、空白页与行距。
4. **打开检查**：在可用的目标阅读器或等效环境重新打开；需要特定 Word 版本兼容性时以该版本的实际打开结果为准。

`--auto-repair` 会修改传入的文件，只能对可丢弃副本显式使用；修复后必须重新核对。
结构验证覆盖部分 schemas 和关系规则，继承的核心属性模式存在外部 Dublin Core 引用。
验证通过不能证明所有 Word 版本都可无损打开，也不能证明视觉一致。

## 物理页处理

对需要逐页覆盖的长文档，记录渲染引擎、字体和实际 PDF 页数，再用本地渲染器或已安装的 `offices-pdf` 生成
页码映射。原始 Word 文件继续保留。转换失败、渲染缺页或未核对页面都应显式报告，
不能以提取到若干段落代替全页审查。
