# 读取与编辑

## 阅读现有文稿

```bash
SKILL_PYTHON="$WEKNORA_SKILL_DIR/.venv/bin/python"
"$SKILL_PYTHON" "$WEKNORA_SKILL_DIR/scripts/slide_text.py" "$INPUT_PPTX"
"$SKILL_PYTHON" "$WEKNORA_SKILL_DIR/scripts/thumbnail.py" "$INPUT_PPTX" "$PREVIEW_PREFIX"
```

`slide_text.py` 按页输出标题、正文、表格、图表数据、图片替代文字与讲稿备注，也可读 POTX。
散点图和气泡图只提取系列名称，不能将其输出当成完整数据。缩略图用于选择模板布局，
不能替代全分辨率视觉验收；始终传入与文稿唯一对应的输出前缀。超过十二张时会分组输出。

缩略图工具只接受 PPTX。查看 POTX 时可以复制为临时 PPTX 名称用于预览；正式输出仍应
保留模板的类型与内容类型。旧 PPT 先转换并检查转换结果。

## 模板编辑顺序

1. 用文字提取与缩略图建立“内容章节 → 模板页面”的对应，按内容选择多种布局。
2. 用包内 `safe_extract` 解包到独立工作目录。
3. 先完成页的添加、删除、排序；最后确定 `ppt/presentation.xml` 的 `<p:sldIdLst>`。
4. 再编辑各页内容及确实需要调整的相关部件。
5. 运行 `clean.py` 清理已不再引用的页面、媒体和关系，使用 `rezip` 生成新文件。
6. 以原件作为基线验证，再提取与渲染核对。

```bash
"$SKILL_PYTHON" "$WEKNORA_SKILL_DIR/scripts/add_slide.py" \
  "$INPUT_PPTX" slide2.xml -o "$WEKNORA_SKILL_OUTPUT_DIR/新增页面副本.pptx"
# 解包目录模式；该目录必须是工作副本。
"$SKILL_PYTHON" "$WEKNORA_SKILL_DIR/scripts/add_slide.py" "$WORK_DIR" slide2.xml --after slide2.xml
"$SKILL_PYTHON" "$WEKNORA_SKILL_DIR/scripts/clean.py" "$WORK_DIR"
"$SKILL_PYTHON" "$WEKNORA_SKILL_DIR/scripts/office/validate.py" \
  "$OUTPUT_PPTX" --original "$INPUT_PPTX"
```

文件模式的 `add_slide.py` 必须提供 `-o`。它会完成新增页所需的包注册；手动只复制一份
`slideN.xml` 不够。复制页仍可能与原页共享图表、SmartArt 和嵌入对象，修改前检查引用关系。
不在编辑内容后才复制页面，否则会把已经替换过的内容一起复制；清理前先确定最终页列表。

## 拆分与组合

拆分时保留选中页，并维护它们需要的布局、母版、关系、图表、媒体、备注和嵌入对象；
记录输出页号到原文稿页号的映射。可以在副本中调整页列表再清理，但须核对分节、自定义放映、
跳转与动画是否仍有效。组合不同文稿需要处理重复的部件名、关系编号、母版和主题冲突；
本包没有承诺一个命令即可无损组合任意复杂文稿，不能只拼接页面 XML 就交付。

只要求视觉页面组合时，可将各文稿转换为 PDF，再用本地工具或已安装的 `offices-pdf` 合并；说明可编辑性与
输出格式的变化。需要可编辑 PPTX 时维护完整 OOXML 关系并逐页验收，不能悄悄改交 PDF。

## 修改内容时的细节

- XML 变换使用 `defusedxml.minidom` 保留命名空间前缀；不要直接用普通 ElementTree 重写整包。
- `python-pptx` 不提供完整的复制页接口；`text_frame.text` 会合并运行并丢失其格式，局部替换使用 `run.text`。
- 库不能直接读取部分 SVG/EMF 模板图片；复用模板图形时优先复制已经引用它的页面或布局。
- 模板四个人物卡片而数据只有三人时，删除第四组图片和文本框，不能只清空文字。
- 每个列表项使用独立的 `<a:p>`，复制需要的段落属性。标题与行内标签加粗设置 `<a:rPr b="1">`。
- 项目符号优先继承布局；只在需要覆盖时设置 `<a:buChar>`、`<a:buAutoNum>` 或 `<a:buNone>`。
- 文本首尾空格需在 `<a:t>` 设置 `xml:space="preserve"`。
- 删除带动画的图形后检查 `<p:timing>`；不再有效的动画引用可能导致 PowerPoint 要求修复。
