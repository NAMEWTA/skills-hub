# 批注与修订

## 添加批注

`comment.py` 维护批注正文、扩展信息、标识、关系及内容类型。它会分配批注编号，并输出
应插入 `word/document.xml` 的锚点 XML。只有把范围起点、终点与引用标记放到正确正文位置，
批注才可见；生成批注部件本身不等于完成批注。

```bash
SKILL_PYTHON="$WEKNORA_SKILL_DIR/.venv/bin/python"
# 适合还需要放置正文锚点的工作目录。
"$SKILL_PYTHON" "$WEKNORA_SKILL_DIR/scripts/comment.py" "$WORK_DIR" "请核对费用上限与付款条件"
"$SKILL_PYTHON" "$WEKNORA_SKILL_DIR/scripts/comment.py" "$WORK_DIR" "已补充依据" --parent 0
# 直接处理文件时始终给出独立输出路径，随后仍需放置锚点。
"$SKILL_PYTHON" "$WEKNORA_SKILL_DIR/scripts/comment.py" \
  "$INPUT_DOCX" "请核对条款" -o "$WEKNORA_SKILL_OUTPUT_DIR/待放置批注锚点.docx"
```

批注涉及 `comments.xml`、`commentsExtended.xml`、`commentsIds.xml`、`commentsExtensible.xml`
以及关系与内容类型。回复通过 `--parent` 指向已有批注，不能随意重编号导致关联失效。

## 保留修订

插入和删除使用 `<w:ins>`、`<w:del>`，同时提供 `w:id`、`w:author`、`w:date`。
删除运行中的文本元素使用 `<w:delText>`，不是 `<w:t>`。删除段落标记位于
`<w:pPr><w:rPr><w:del .../></w:rPr></w:pPr>`，表示与后续段落连接；真正删除整段还需
把该段所有运行纳入删除修订。`<w:del/>` 在运行属性中的位置受模式顺序约束。

```bash
"$WEKNORA_SKILL_DIR/.venv/bin/python" "$WEKNORA_SKILL_DIR/scripts/office/validate.py" \
  "$OUTPUT_DOCX" --original "$INPUT_DOCX" --author "审阅人"
```

`--author` 启用修订核对，并要求 `--original`。该检查会发现相对于原文发生变化但没有
插入或删除标记包裹的文字；它不按作者过滤未记录的修改。

## 接受修订

先确认[运行环境](runtime.md)中的宏验收已通过，再执行：

```bash
"$WEKNORA_SKILL_DIR/.venv/bin/python" "$WEKNORA_SKILL_DIR/scripts/accept_changes.py" \
  "$INPUT_DOCX" "$WEKNORA_SKILL_OUTPUT_DIR/已接受修订.docx" --timeout 60
```

脚本只处理 DOCX，拒绝源文件与目标相同。它验证工作副本确实改写并检查剩余修订标记，
通过后才发布。失败或宏不可用时保留修订原件，说明该能力未完成。

删除段落标记需要特别核对：Pandoc 的接受视图可能仅删文字而不连接段落；LibreOffice
在删除段落后紧接空白间隔段落时也可能留下空段或空编号。结合 XML 与渲染判断，
不要只看某一种提取视图就认定原文有多余条目。剩余标记检查也不能证明全部版式语义正确。
