# 读取与编辑

## 阅读与提取

使用 `pandoc -t markdown "$INPUT_DOCX"` 提取便于阅读的正文。需要核对表格、图片、页眉页脚、
脚注、批注或修订时，同时检查相应 OOXML 部件；正文提取不是全文所有对象均已检查的证明。
旧 `.doc` 先在独立输出目录转换成 `.docx`，检查转换结果后再处理。

DOCX 是由 XML 与关系文件组成的 ZIP。复杂合同、模板或带修订的文档优先做局部 OOXML 编辑，
保留不相关部件。任何处理都对副本进行。

## 标准编辑步骤

1. 用 `scripts/office/helpers` 中的 `safe_extract` 将源文件解包到新的工作目录。
2. 需要搜索连续文字时，执行 `scripts/merge_runs.py` 合并正文中相邻、格式相同的文本运行。
3. 修改 `word/document.xml` 及确实需要调整的部件，维护关系、内容类型、编号、样式和媒体引用。
4. 使用 `rezip` 生成新的输出文件。避免保留已删除的 ZIP 成员或添加目录条目。
5. 运行结构检查，比较文字、对象数量和渲染结果。

```bash
SKILL_PYTHON="$WEKNORA_SKILL_DIR/.venv/bin/python"
"$SKILL_PYTHON" "$WEKNORA_SKILL_DIR/scripts/merge_runs.py" \
  "$INPUT_DOCX" -o "$WEKNORA_SKILL_OUTPUT_DIR/便于编辑的副本.docx"
"$SKILL_PYTHON" "$WEKNORA_SKILL_DIR/scripts/office/validate.py" \
  "$OUTPUT_DOCX" --original "$INPUT_DOCX"
```

运行合并只在它承诺的范围内处理相邻、同格式 `<w:r>`。屏幕上连续的短语在 XML 中可能被
拆分为多个运行，不能因为简单字符串搜索失败就认定内容不存在。不要格式化或重新排版
整份 XML 来完成局部编辑；应尽量保留未修改结构和命名空间。

## 内容切块与拆分

标题、段落和表格可以作为内容切块依据，输出时保留来源段落或章节信息。
段落序号、显式分页符和文档属性中的页数不能代替真实物理页号。
若要求按实际页拆分，先渲染为 PDF，再按需使用已安装的 `offices-pdf` 或本地拆页工具；结果格式与可编辑性必须说清。

拆成独立 Word 文档时，复制所选内容依赖的样式、编号、图片、关系、页眉页脚和分节设置，
逐份核对；不要声称能无损恢复原文档中任意物理页的可编辑 DOCX。
