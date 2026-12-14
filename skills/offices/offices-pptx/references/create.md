# 创建与主题

## 画布与基本设置

使用本技能安装的 `pptxgenjs`，每个输出新建一个实例。在添加任何幻灯片前设置
`pres.layout`：`LAYOUT_16x9` 为 10 × 5.625 英寸，`LAYOUT_WIDE` 约为 13.3 × 7.5 英寸。
超出画布的坐标不会自动收回。

- 颜色使用六位十六进制值，不加 `#`，不加入透明度后缀。填充与图片透明度使用 `transparency: 0-100`，阴影使用 `opacity: 0.0-1.0`。
- 库会就地修改部分选项对象，每次 `add*` 调用创建独立选项，尤其不要复用阴影对象。
- 阴影 `offset` 必须非负；向上投影使用正偏移并设置 `angle: 270`。
- 字间距字段是 `charSpacing`，不是 `letterSpacing`。
- 列表各项使用 `bullet: true`，除最后一项外设置 `breakLine: true`；段间距用 `paraSpaceAfter`。不要在文本里再放一个圆点。
- `rectRadius` 仅适用于圆角矩形。渐变背景可用图片，库不支持直接渐变填充。
- 没有 `placeholder` 的 `addText` 设置 `isTextBox: true`，帮助阅读器按文本框识别。
- 需要文字边缘与其他对象对齐时设置 `margin: 0`；检查默认内边距。
- 演讲备注用每页一次的 `slide.addNotes("备注正文")`，不要把讲稿塞进页面文本框。

## 主题与布局

默认建立可统一改色、改字体和继续编辑的文稿：

1. 定义 `THEME`：名称、`headFontFace`、`bodyFontFace`，以及 `dk1`、`lt1`、`dk2`、`lt2`、`accent1` 到 `accent6`、`hlink`、`folHlink` 颜色。`pres.theme` 只接受两组字体，颜色要在写出后补入。
2. 普通对象使用 `pres.SchemeColor`。`text1/text2` 对应 `dk1/dk2`，`background1/background2` 对应 `lt1/lt2`。网格线、阴影及部分图表颜色选项只接受实际十六进制颜色；不要在那里写主题颜色标识。
3. 每类页面定义布局：封面、章节页、标题页、图表加说明、表格。页脚、标志与页码放在布局，正文区域用有名称的占位符。
4. `defineSlideMaster()` 在该库中生成的是布局，不能对用户称作多个独立母版。
5. 每节第一张之前调用 `pres.addSection({title})`，该节每张使用 `sectionTitle`，避免落到意外的默认分节。
6. 用 `addSlide({masterName, sectionTitle})` 和 `addText("正文", {placeholder: "title"})` 填写。名称拼错可能静默生成错误位置的对象，生成后核对。
7. `addImage({placeholder})` 仍需明确 `w/h`；`addTable` 至少需 `w`。自动分页表格还需明确 `x/y/autoPageSlideStartY`，给布局下边距留出页脚，并通过 `slide.newAutoPagedSlides` 补齐续页标题。
8. 页面上的卡片、图标与数据强调仍需逐页编排，使用主题颜色和有意义的 `objectName`。

写出后调用主题工具：

```javascript
const { applyTheme } = require(process.env.WEKNORA_SKILL_DIR + "/scripts/apply_theme.js");
await pres.writeFile({ fileName: outputPath });
await applyTheme(outputPath, THEME);
```

不执行主题写入时，主题颜色可能仍使用 Office 的默认色板。工具发现不接受主题颜色的字段时
会拒绝写入；修正生成代码后重新生成。

## 图表与图标

能用 PowerPoint 原生图表表达的内容使用 `addChart()`，保留编辑能力。组合图传入
`{type, data, options}` 数组。趋势线或误差线等未暴露的能力可补充序列或审慎处理 OOXML；
只有桑基图、网络图等没有对应原生形式的内容才以图片嵌入。

- 明确图表标题、数据标签、颜色、坐标轴字体和网格线。单序列通常不需要重复图例。
- 堆积柱形或条形图的数据标签位置只能是 `ctr`、`inEnd`、`inBase`；`outEnd` 会产生不兼容文件。
- 组合图使用次坐标轴时，`valAxes` 和 `catAxes` 都必须各有两个配置项；只给其中一组会造成未声明的坐标轴引用。
- 图表文字的主题字体使用 `+mn-lt`，标题主题字体使用 `+mj-lt`，避免默认字体与全稿不一致。
- 图标可由 `react-icons` 经 `ReactDOMServer.renderToStaticMarkup` 生成 SVG，再用 `sharp` 栅格化为至少 256 像素图片。嵌入数据需要 `image/png;base64,` 前缀。

## XML 边界

`pres.company` 和布局 `title` 的特殊字符需转义，例如 `&` 写为 `&amp;`，对应
`masterName` 保持一致。正文、备注、作者等由库处理的字段不要重复转义。

不要重排 `<p:presentation>` 的子元素。生成器写入的备注母版顺序以及共享主题有其兼容性
约束。写出后运行[验收与转换](verify.md)，结构错误优先修生成脚本再重建。
