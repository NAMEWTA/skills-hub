---
name: pptx
description: "涉及 .pptx 或 .potx 时使用，无论是输入、输出还是两者兼有。包括制作幻灯片、路演文稿或演示，读取、解析和提取文本（即使文本只用于邮件或摘要），编辑、修改或更新已有演示文稿，合并或拆分幻灯片文件，操作模板（.potx）、版式、演讲者备注或批注。只要用户提到 deck、slides、presentation 或 .pptx、.potx 文件名，无论其后续用途如何都应触发。凡需打开、新建或处理这两类文件都使用本技能。"
license: 完整条款见 LICENSE.txt
---

# PPTX 创建、编辑和分析

`.pptx`是 XML 文件的 ZIP 归档。 按任务选择你的处理方式 :

| 任务 | 做法 |
|---|---|
| **创建** 一个新的演示文稿 | 写一个 `pptxgenjs` 脚本——见下面的 Gotchas —— 并把它建成一个 [结构演示文稿](#structured-decks) 除非用户要求快速丢弃 |
| **编辑** 现有演示文稿，或从模板中构建 | 解开 – 编辑 `ppt/slides/slideN.xml` → zip |
| **读取** 内容 | `python scripts/slide_text.py deck.pptx`(`<!-- Slide number: N -->`标记下每幻灯片一个块);视觉网格:`python scripts/thumbnail.py deck.pptx` |

## 脚本

路径与此技能的目录相对。 其他的都是普通的 Python, `node`, 或 shell 。

| 脚本 | 它会做什么 |
|---|---|
| `scripts/slide_text.py deck.pptx` | 每张幻灯片的标题、文本、表格、图表数据(散块和泡泡图:仅包括系列名称)、图片备选案文文本和扬声器注释，作为标记。读 `.potx` 也 |
| `scripts/thumbnail.py deck.pptx [prefix]` | 每个幻灯片的标签网格，用于选择模板布局。 `.pptx`。 仅通过 `prefix` —— 它默认为 `thumbnails`, 它覆盖在同一目录中完成的任何其他演示文稿的网格  |
| `scripts/add_slide.py unpacked/ slide2.xml [--after slideN.xml]` | 复制一个幻灯片( 或 `slideLayoutN.xml` ) , 包含所有软件包的簿记。 同时直接带 `.pptx` 与 `-o out.pptx` |
| `scripts/clean.py unpacked/` | 删除幻灯片、 介质和回历文件不再引用。 运行 **之后** `<p:sldIdLst>`是最终的 |
| `scripts/apply_theme.js` | 节点模块:`const { applyTheme } = require("<this skill's directory>/scripts/apply_theme.js")`. `await applyTheme("deck.pptx", THEME)`在`pres.writeFile()`之后将`THEME`的颜色和名称(为XML而逃避)写入演示文稿的主题，用于 [结构演示文稿](#structured-decks)。同样是 CLI: `node scripts/apply_theme.js deck.pptx theme.json`  |
| `scripts/office/validate.py deck.pptx [--original src.pptx]` | Schema,关系，内容类型，图表和幻灯片检查;每个故障都命名它的固定。 通过`--original`来获取任何模板的演示文稿——它比照模板来测算计划检查，所以模板自己的XSD错误不会读作你的|
| `scripts/office/soffice.py --headless --convert-to pdf deck.pptx` | LibreOffice 包装器 — 赤色的`soffice` 挂在这个沙盒中 |

## 使用 pptxgenjs 创建时的注意事项

`pptxgenjs`是预先安装的——不要先运行`npm install`;直接写入脚本和`require('pptxgenjs')`. 只有在这样失败时: `npm install pptxgenjs` 。 车型知道API,这些是脚枪:

- **在添加幻灯片前设定 `pres.layout` 。** 默认画布为 `LAYOUT_16x9` = **10" × 5.625"**,而不是 13.3 " 宽。坐标通过边缘是写出的，而不是夹住的。 (`LAYOUT_WIDE`是 13.3 " × 7.5 " )
- **十六进制颜色不能带 `#`，也不能写成 8 位。** 正确写法为 `color: "FF0000"`。`"#FF0000"` 和含透明通道的 `"00000020"` 都会损坏文件。填充和图像用 `transparency: 0-100`，阴影用 `opacity: 0.0-1.0`。混用时设置会被忽略且不会报错。
- **pptxgenjs 变异选项对象已设置** (第一次使用时将值转换为EMU). 绝不共享一个`shadow`/选项对象跨越两个`add*`呼叫——每次构建一个新对象。
- **阴影 `offset` 必须是 # ## #0 #** ——负抵消会腐蚀文件。要向上投影，请使用带有正抵消的`angle: 270` 。
- **`letterSpacing`被默默忽略了 ** - 真正的选项是`charSpacing`。
- **列表 :** 每件物品的`bullet: true`,绝不为字面`•`(交双弹). 除最后一个外，在每个阵列项目上设置 `breakLine: true` 。 空格以 `paraSpaceAfter` 而不是 `lineSpacing` 键( 宽度差距) 。
- **每个输出文件一个 `new pptxgen()`** - 绝不重用一个实例。
- **`rectRadius`只在`ROUNDED_RECTANGLE`上工作过**,不是`RECTANGLE`。 (笑声) (掌声)
- **不支持渐变填充** ——用梯度图像作为背景。
- **每个没有`placeholder`的`addText`呼叫都需要`isTextBox: true`** ——没有它，形状缺少`txBox="1"`,所以屏幕阅读器宣布文本为"图形"而不是文本框，没有视觉变化。
- **文本框已内置内嵌内嵌编版** ——当文本必须和形状、行或图标一致时，在同一 x 上设置 `margin: 0`。
- **议长的笔记在`slide.addNotes("...")`** (平面文本，每张幻灯片一次),绝不在幻灯片上的文本框中。
- **保持图原生。** 使用 `addChart()` 来进行 PowerPoint 能绘制的每样图(通过一个组合的 `{type, data, options}` 阵列). 对于PowerPoint - 内在特性，库不暴露(趋势线，错误条),自行计算附加序列或后处理生成的OOXML - 不要回落到渲染的图像。 只有图类型PowerPoint没有本地形态(Sankey, network, 和弦)作为图像进入。
- **默认图表渲染为赤** ——没有标题，没有数据标签，日期调色板。 设定 `showTitle` + `title`, `showValue: true` + `dataLabelPosition`, `chartColors: [...]` 从你的调色板，安静的框(`catAxisLabelColor`/`valAxisLabelColor`, `valGridLine: { color, size }`, `catGridLine: { style: "none" }`, `showLegend: false` 用于单一系列。
- **在堆叠的栏或列图上，`dataLabelPosition`必须是`ctr`,`inEnd`,或`inBase`.** `outEnd` **损坏文件**.
- **一个使用`secondaryValAxis` / `secondaryCatAxis`的组合序列在图表选项上需要`valAxes`和`catAxes`两个，每个条目两个。** 没有他们 pptxgenjs 写轴 * ids * 它 绝不 宣告，和 PowerPoint **丢弃该图表** 并报告文件为腐败。仅提供 `valAxes` 是不够的。
- **`writeFile()`之后，运行`python scripts/office/validate.py deck.pptx`.** 它报告许多图表和滑动 — XML 断层的PowerPoint 拒绝或修复，上面两个断层，并命名每个断层。 固定在你的生成器中，而不是用手编辑装好的XML 。
- **绝不重排`<p:presentation>`的孩子们。** pptxgenjs在`<p:sldIdLst>`之后写`<p:notesMasterIdLst>`,并将两个主人公都点在一个主题部分。 PowerPoint读到: 快乐的——移动元素和同一个演示文稿变得无法打开。
- **图标 :** 提交 `react-icons` 到 SVG (`ReactDOMServer.renderToStaticMarkup`),用 `sharp` 年月日时256px,然后通过 `addImage({ data: "image/png;base64," + buf.toString("base64") })` - 电话响了 `image/png;base64,` 需要前缀( N)`react-icons`, `react`, `react-dom`,以及 `sharp` 已预先安装.. `npm install react-icons react react-dom sharp` 只有在一项要求失败时才能这样做)。
- **`defineSlideMaster()` 创建幻灯片 * layout *, 不是主机** – 每通电话一个`slideLayoutN.xml`, 在单主机下你不能会更改。 在与用户交谈时，请调用其布局 。
- **`pres.company` 和一个 `defineSlideMaster()` `title` 写入 XML 未脱逃** ——一个`&`在任一(`"Harrow & Sons"`)中留下`docProps/app.xml`或布局无法解析，`validate.py`失败。 写入 `&amp;` 在那里，和在匹配中 `masterName`. `title`, `subject`, `author`,各节标题， `objectName`,注释和幻灯片文本为你所忽略。

<a id="structured-decks"></a>
### 结构演示文稿

一个基于主题，布局，占位符和分区而建的演示文稿可以在一个地方重新排列，在PowerPoint中编辑而不与之对抗。 除非用户要求快速丢弃，否则使用这种方式构建每一个新的演示文稿。

1. **主题第一:** `const THEME = { name, headFontFace, bodyFontFace, colors: { dk1, lt1, dk2, lt2, accent1 … accent6, hlink, folHlink } }`,颜色为十六进制。 `pres.theme`取两个字体，别无其他。 之后不命名字体——标题获得标题字体，其他文字获得正体字体——除了图表文本外，它是硬编码的Arial:给出其`*FontFace`选项`"+mn-lt"`(主题正体字体;`"+mj-lt"`是标题字体).
2. **每种颜色的 `const C = pres.SchemeColor`** — `C.text1`/`C.text2` 已经 `dk1`/`dk2`, `C.background1`/`C.background2` 已经 `lt1`/`lt2`. 这些只收六分钱，读自 `THEME`: `valGridLine.color`, `catGridLine.color`, `shadow.color`,并在单系列条形图上 `invertedColors` 或多个 `chartColors`. 里面的图案颜色被写成`<a:srgbClr val="bg2"/>`,没有抱怨，而作为hex,这些不会跟随后来的主题变化。
3. **区域 :** 在片段第一次幻灯片之前的`pres.addSection({ title })`, 然后每张`addSlide`的`sectionTitle`。 一个没有一张的幻灯片——或者，当各段全部在前方宣布时，一个表格的自动页接续幻灯片——会降落在一条流浪的"Default-N"区段。
4. **每个幻灯片框架一个布局** (`defineSlideMaster()`):标题，区划符，仅标题，图表+注释，表;暗光变体，如果设计替代。 文本区域是带有位置、大小、重量和 `color` 的指定占位符——图表、图像和表格占位符也需要`color`,或者快速文本和数组的运行输出硬码`000000` 。 脚印文本，标志和`slideNumber`在布局上，绝不在幻灯片上。
5. **按名称填充 :** `addSlide({ masterName, sectionTitle })`,然后是无位置，大小或颜色的`addText("…", { placeholder: "title" })`——占位符自己的选项获胜，任何它没有设置的(斜体，`align`,`fontFace`)仍然适用;风格一与`[{ text, options }]`运行。 错误的 `placeholder` 或 `masterName` 无声失败( 0,0 的一个偏差文本框; 空白版式) 。 仅 `title`, `body` 和 `chart` 单用姓名填入: `addImage({ placeholder })` 取占位符的x和y,但不取其大小(a) 1" × 1" 图片)——通过 `w`/`h` 也一样。 `addTable({ placeholder })` 仅取其x和y——总是通过 `w`;当它自动页面时，它会忽略占位符，然后从幻灯片上运行，所以也会通过 `x`, `y` 和 `autoPageSlideStartY` (与 `y`,或继续页从顶端边距排列出来),使布局为 `margin` 其底部清除页脚，并填充继续幻灯片的标题通过 `slide.newAutoPagedSlides`.
6. **一个布局是框架，而不是"layout"设计理念的意思。** 卡片，图标，Stat点名和图像仍然通过幻灯片在上方通过幻灯片来编组幻灯片，以方案颜色，每张幻灯片都有一个`objectName`——每个Design Idea应用，大多数内容幻灯片都坐落在只标题的布局上。
7. **写入，然后应用主题 :** `await pres.writeFile({ fileName: "deck.pptx" })`, 然后是`await applyTheme("deck.pptx", THEME)`. pptxgenjs 不能 写入主题颜色: 直到此运行，方案颜色解析到 Office 的股票调色板 。 它将任何改变都抛在只用六重奏的方案中的图案颜色上——固定它的名称并重建。

## 编辑现有演示文稿和模板

首先选择布局:`python scripts/thumbnail.py template.pptx template-thumbs`写一个每张幻灯片的标签网格，并打印它创建的文件——`template-thumbs.jpg`,通过12幻灯片分割为`template-thumbs-N.jpg`. **总是通过第二个论据，以演示文稿命名。** 它默认为`thumbnails`,因此在一个目录中缩略的两个演示文稿会默默地覆盖对方的网格——第一个演示文稿的只是消失了(只有模板分析——视觉QA需要从中实现的全解析) [转换成图像](#converting-to-images);它只接受`.pptx`,所以先将一个`.potx`复制到一个`.pptx`名称). 用`slide_text.py`将每个内容部分映射到模板幻灯片上，并改变布局——不要将每个部分都放在同一个标题和bullets幻灯片上。

```bash
python3 -c "import sys,zipfile; zipfile.ZipFile(sys.argv[1]).extractall('unpacked')" deck.pptx
python scripts/add_slide.py unpacked/ slide2.xml --after slide2.xml   # duplicate a slide (or slideLayoutN.xml); prints the new slide's path
# reorder / delete slides = edit <p:sldIdLst> in ppt/presentation.xml
python scripts/clean.py unpacked/                                     # after deletions: removes orphaned slides, media, rels
# edit slide content in ppt/slides/slideN.xml
(cd unpacked && rm -f ../out.pptx && zip -XrDy ../out.pptx .)         # zip from INSIDE the dir; rm first or deleted parts survive
python scripts/office/validate.py out.pptx --original deck.pptx
```

- **在编辑任何幻灯片的内容之前，做所有的结构工作——添加，删除，重排。** `add_slide.py` 复制幻灯片文件的逐字记录，因此在你编辑复制了编辑的内容后复制; `clean.py` 删除了 `<p:sldIdLst>` 中丢失的任何幻灯片，包括你刚刚写的幻灯片 。
- **绝不 手抄幻灯片文件** ——`add_slide.py`每一次注册都需要新的幻灯片，并报告其制作内容(`Created ppt/slides/slide17.xml from slide2.xml`). 它也直接在文件上工作: `add_slide.py deck.pptx slide2.xml -o out.pptx` -**通过 `-o` ,否则它会重写到位的输入演示文稿。** 重复的幻灯片仍然 * 引用 * 其源代码的图表/ SmartArt / 嵌入式对象部件而不是克隆它们，因此编辑一个幻灯片的图表会改变另一个的。
- **如果你使用 `python-pptx` 键**,三件事它不会做: 复制幻灯片(其唯一的入口是 `add_slide(layout)`),保留格式化通过 `text_frame.text = "..."` (将段落折叠为单个无样式的运行——指定) `run.text` 或读取 SVG/EMF 大部分模板艺术使用( I)`add_picture` 提高额 `UnidentifiedImageError`).
- 遗留的`.ppt`必须首先转换:`python scripts/office/soffice.py --headless --convert-to pptx file.ppt` . `.potx`模板解包和包装完全相同——在输出上保留`.potx`扩展。
- 要重用模板图标或图像，请复制已经包含的幻灯片或布局。

填入模板时 :

- 如果用 XML 转换脚本，则用 `defusedxml.minidom` —— 圆形拖动 OOXML 通过 `xml.etree.ElementTree` 重写命名空间前缀并损坏演示文稿 。
- **模板槽QQ源项。** 如果模板显示为4团队成员，而你有3,则删除4th成员的全部组(图像+文本框),而不仅仅是其文本——然后检查QA中的孤影。
- 单项1`<a:p>`——绝不将各项目合并成单段。 复制兄弟姐妹的`<a:pPr>`以保留间隔，并将`b="1"`放在标题，区头，以及内含标签(`Status:`,`Owner:`)的`<a:rPr>`上。
- 让项目从布局中继承;只添加`<a:buChar>`,`<a:buAutoNum>`(数字),或`<a:buNone>`来覆盖——文本中绝不为字面`•`.
- 带有前导或后导空格的文本需要`xml:space="preserve"`在其 `<a:t>`上 。

## 演示内容与叙述顺序

- **每个幻灯片一个消息。** 一个演示文稿按主题走，信息按信息走。
- **一个共同的结构是金字塔:** 前面的主要信息，一个执行摘要，预览各节，各节本身，然后是结论，通常有接下来的步骤来对结果采取行动。
- **将结构与演示文稿大小匹配。** 短演示文稿可能不需要介绍和结论;长演示文稿可能需要在专题之间划分。
- **向演示文稿的方向发展:** 决定、协商一致、庆祝、解决分歧或展开讨论。
- **构建如何使用它。** 一个活的演示文稿得到叙述，可能还有讨论;一个预读必须携带整个叙述本身。 现场会面中的执行观众需要很少的文字和高度视觉的幻灯片。 详细，文字重的幻灯片有时对主题专家或演示文稿脱线读写正确。 分析报告依靠图表。
- **向谈话显示一个直播演示文稿大小 :** 每张幻灯片大约为1.5至2分钟，如果有任何问题，则留有时间提问。

## 设计理念

**不要创造无聊的幻灯片。** 白色背景的普通子弹不会给任何人留下深刻印象。每张幻灯片都考虑本列表中的想法。

### 开始前

- **选择一个大胆的，内容丰富的调色板**: 调色板应该感觉为 THIS 主题设计。 如果将你的颜色换成完全不同的演示文稿，你还没有做出足够的具体选择 。
- **平等至上**:一种颜色应占主导地位(60 - 70%视觉重量),其中1 - 2支持音调和一种尖锐的重音。 绝不赋予所有颜色同等的重量。
- **暗/ 淡对比**:标题+结论幻灯片的暗色背景，内容的浅色背景(“sandwich”结构),或者为了溢价感受而承诺全暗。
- **承诺到一个视觉的动机**:选择 ONE 特性元素并重复它——四舍五入的图像框，在彩色圆形的图标中，将它贯穿每张幻灯片。 **不要 使用彩色条形或口音条纹作为动机** (见“避免清单”)。

### 彩色调色板

选择符合你主题的颜色—— 不默认为通用蓝色。 使用这些调色板作为灵感 :

| 主题 | 小学 | 中学 | 百分点 |
|-------|---------|-----------|--------|
| **午夜执行** | `1E2761` (导航) | `CADCFC`( 冰蓝) | `FFFFFF`( 白色 ) |
| **森林和Moss( 森林和Moss)** | `2C5F2D`(森林) | `97BC62` (摩斯语) | `F5F5F5`(尖叫声) |
| **珊瑚能源** | `F96167`(摄氏度) | `F9E795`( 黄金) | `2F3C7E` (导航) |
| **温暖的特拉科塔** | `B85042`( 特拉科塔) | `E7E8D1`( 沙子) : | `A7BEAE`( 年龄) |
| **海洋渐变** | `065A82`(深蓝色) | `1C7293`( 计数) | `21295C`( 午夜) (中文( 简体) ) |
| **木炭最小值( M)** | `36454F`( 焦炭) Name | `F2F2F2`( 脱白) | `212121`( 黑色 ) |
| **Teal信托基金** | `028090`( 计数) | `00A896`( 海水泡沫) | `02C39A`( 薄荷) |
| **贝利和奶油** | `6D2E46`( 树莓) | `A26769`( 白玫瑰 ) | `ECE2D0`(尖叫声) |
| **贤者冷静** | `84B59F`( 年龄) | `69A297` (厄卡利普图斯) | `50808E`( 较晚) |
| **樱桃粗体** | `990011`(樱桃) | `FCF6F5`( 脱白) | `2F3C7E` (导航) |

### 每张幻灯片

**每张幻灯片都需要视觉元素** 图像、图表、图标或形状。仅文本幻灯片是可忘的。

**版式选项 :**
- 两栏(左文，右图)
- 图标+文本行(彩色圆形的icon,粗体头，下面描述)
- 2 x2 或 2 x3 网格(图像在一边，内容块在另一边)
- 半流图像( 完全左侧或右侧) , 内容覆盖

**数据显示 :**
- 大型定点电(大号60 - 72pt,下面有小标签)
- 比较栏(前后，有利/有利，边行选项)
- 时间线或流程流(编号步骤，箭头)

**视觉光泽 :**
- 区域标题旁边的小色圆的图标
- 用于密钥统计或标记线的斜体重音文字

### 排版

**你写入 . pptx 的字体名称由用户的 PowerPoint 提供，而不是由此环境提供 。** 你的视觉 QA 通过 LibreOffice 使它没有的字体被替换—— 对于一些字体来说，替代的字体有不同的宽度，因此你的 QA 预览可以显示真实的演示文稿不会有的文本溢出( 或者适合) 。 为了保持你的QA的可信度:

- **安全字体** (在QA中交付真对无) *和* 舰与Office: **Arial, Calibri坎布里亚， Times New Roman, Courier New, Bookman Old Style, 世纪教科书**。用这些文字和任何合适的内容。
- **个性零QA风险信头**: 将安全列表的Serif头( Cambria, Bookman Old Style, Century Schoolbook) 与安全列表的sans 体( Calibri 或 Arial ) 配对。 你可以在不放弃可靠溢出检查的情况下获得视觉对比 。
- **如果用户请求在安全列表外添加字体** (e.g. Georgia或Trebuchet MS :在用户询问的地方使用它，但大小是那些有额外松懈(~10%)的容器，而不要相信QA文本配对这些元素——该字体的预览是大致的。 如果用户尚未指定，则选择安全列表字体作为正文文本。
- **QA - 不可靠的字体** (替代的宽度不同——溢出检查可能错误): 佐治亚州，特雷布切特MS , 撞击区，Arial Black, Garamond, Consolas, Palatino Linotype. Calibri轻置替代因环境而异;作为QA - 不可靠处理。 标题/cacents 的罚款，并且不信任 QA 文本。
- **绝不 默认为 Aptos** ——Office的后2023默认在这里没有与参数兼容的替代物 *,*在Office旧安装中缺失，所以两端都不可靠。

| 元素 | 大小 |
|---------|------|
| 幻灯片标题 | 36 - 44pt 粗体 |
| 区头 | 20 - 24pt 粗体 |
| 正文文本 | 14-16pt |
| 说明 | 10 - 12pt 变音 |

### 间距

- 0.5 " 最小边距
- 内容块之间的 0.3 - 0.5 "
- 离开呼吸室，不要每寸都填满

### 避免(共同错误)

- **不要重复同样的布局** ——跨幻灯片的列、牌和点名表各有不同
- **不要以周期结束幻灯片标题**
- **不要让标题在同类幻灯片之间漂移** ——标题位于顶部的内容幻灯片将其置于每张幻灯片的相同位置，字体，大小和对齐;不同的幻灯片类型(带有标题中滑块的区划符)可以将其置于不同的位置
- **不要改变图表标签从图表到图表的样子** ——轴和数据标签在演示文稿的每个图表上都使用相同的颜色，字体和大小;仅在图表需要时更改一个(第二个轴，突出显示的序列，坐在暗条上的标签)
- **别在文字上居中** ——左对齐的段落和列表;仅以标题为中心
- **不要小看大小对比** ——标题需要36pt+,以突出于14 - 16pt体
- **不要默认为蓝色** - 选择反映具体主题的颜色
- **不要随意混合间隔** - 选择0.3 " 或0.5 " 差距并一致使用
- **千万别乱动，别乱动** - 充分承诺或使整个过程变得简单
- **不要创建只使用文本的幻灯片** — 添加图像、图标、图表或视觉元素;避免纯标题+项目符号
- **不要忘记文本框的粘贴** —— 当线条或形状与文本边缘对齐时，在文本框上设置 `margin: 0` 或抵消形状以计数
- **不要使用低调元素** ——图标 AND 文本需要与背景强烈对比;避免光背景上的浅色文本或暗背景上的暗色文本
- **绝不 标题下使用重音线** ——这些是 AI 的标志 - 生成的幻灯片; 使用白空间或背景颜色代替
- **绝不 添加装饰性的颜色条或重音条** — this includes: header/footer bars spanning the slide width, vertical sidebar stripes down one edge of the slide, thin accent stripes along one edge of a card or content block, and "single-side borders" on rectangles. 这些读作 AI - 生成填充器 。 如果你想把牌分开，使用微妙的背景图案，投影，或者图标——而不是边缘条纹。
- **不要默认为奶油/碧眼背景** ——在没有指定背景时，使用白色(`FFFFFF`)或用户的品牌调色板;避免`F5F5DC`,`FAF0E6`,`FAEBD7`,`FFF8E1`等温暖中性默认
- **别把文字传出去，它会溢出形状** ——如果文本不匹配，缩小字体大小，在幻灯片之间分割，或者扩大容器;绝不留下内容断断或溢出过去界限。 **字典表的尺寸不要缩小** (body text 14pt,标题10pt ) 在你创建的演示文稿中—— 一旦你到达该层，剪切字词，放大容器，或者将幻灯片分割; 当编辑一个已有的演示文稿或模板时，匹配其大小

## QA（必需）

你的第一个渲染通常有一些真正的问题—— 重叠、 溢出、 错位。 找到并修复这些，只重新投递你更改的幻灯片，然后停止 。

### 内容 QA（必需）

```bash
python scripts/slide_text.py output.pptx
```

检查缺少的内容，字迹，错误的顺序 。

**使用模板时，请检查剩余占位符文本 :**

```bash
python scripts/slide_text.py output.pptx | grep -iE "\bx{3,}\b|lorem|ipsum|\bTODO|\[insert|this.*(page|slide).*layout"
```

如果 grep 返回结果，在宣布成功前先修复它们 。

### 文件 QA（必需）

```bash
python scripts/office/validate.py output.pptx                      # built from scratch
python scripts/office/validate.py output.pptx --original src.pptx  # built from a template
```

**如果演示文稿来自一个模板，总是通过`--original`.** 模板本身可能
包含 XSD 拒绝的部分，因此一个空运行可以报告你 绝不 造成的失败 —— 而真正的回归可以隐藏其中。 `--original` 基线是相对于模板的策略和幻灯片检查，以抑制它已经存在的错误 。
结构检查——关系，内容类型，图表——忽略`--original`,报告模板继承的问题也无论用哪一种方式，所以根据自身优点来解读。

pptxgenjs 发件人图表 XML PowerPoint 拒绝打开，其他工具都接受: 蟒蛇 -pptx 打开那些演示文稿， LibreOffice 让他们， XSD
每一次故障都叫它修补把它修好在发电机上重建

**通行证不是有效文件的证据 :** `validate.py` 不捕捉到所有PowerPoint修复(一个图元素重复过其限制通道);当从模板幻灯片中删除一个动画形状时，也删除该幻灯片的`<p:timing>`元素(它的动画随它一起进行),或者PowerPoint主动提出修复演示文稿。

### 视觉 QA（必需）

将幻灯片转换为图像( 见 [转换成图像](#converting-to-images)),并检查每一个。 看着生成代码后，你往往看到自己期望的而不是得到的，所以看看这些图像新鲜(一个副剂如果有的话，它效果很好). 要查找的用户可见缺陷 :

- **文本溢出或文本在框或幻灯片边界上切除 – 请先检查此选项 。** 这是最常见的缺陷，并且总是用户可见的 。 (对于一个字体，预览器使每个字典都无法令人信服，预览是大致的 : 信任你留下的 ~ 10% 跳动，而不是它明显适合 。 )
- 重叠元素(文字通过形状，行通过文字，堆叠的元素)
- 来源引用或页脚与以上内容相冲突
- 元素太接近( < 0.3 " 间隙)或几乎触摸到的卡片/部分
- 差距不均匀(一个地方有大片空地，另一个地方有抽筋)
- 滑动边距不足( < 0.5 " )
- 未一致对齐的栏或类似要素
- 低调文本(例如，在奶油色背景上的浅灰色文本)
- 模板装饰在文本替换后位置错误——例如，一个标题下划线为一行的位置，但被替换的标题被包裹为两行
- 低相容图标(例如，暗背景上的暗图标没有对比圆)
- 文本框太窄，导致过度包装
- 不同高度的标题，或图表中不同的图表标签，跨同一类型的幻灯片——相互比较幻灯片，而不仅仅是每张幻灯片本身
- 一个字或数字突破两行——一个字分割中字，或者一个数字从它的单位中分离出来("26"在一行，"M"在下一行)
- 剩余占位符内容

<a id="converting-to-images"></a>
## 转换成图像

将演示文稿转换成单个幻灯片图像进行视觉检查 :

```bash
python scripts/office/soffice.py --headless --convert-to pdf output.pptx
rm -f slide-*.jpg
pdftoppm -jpeg -r 150 output.pdf slide
ls -1 "$PWD"/slide-*.jpg
```

**将上面打印的绝对路径直接传递到视图工具。**  `rm` 清除先前运行的陈旧图像。 `pdftoppm` 基于页面数的零页 : `slide-1.jpg` 用于演示文稿下方 10 页面 `slide-01.jpg` 用于 10-99, `slide-001.jpg` 用于 100+.

**修复后，重运行上面的全部四个命令** ——PDF必须从编辑过的`.pptx`中重新生成，然后`pdftoppm`才能反映你的变化。

## 依赖

`pptxgenjs` (npm, 预安装—— 只有在 `require('pptxgenjs')` 失败) ^ `python-pptx`, `Pillow`, `defusedxml`, `lxml` (中文(简体)) slide_text,缩略图，清空，验证)_ LibreOffice (`soffice`,用于沙箱环境的自动配置，通过 `scripts/office/soffice.py`) · `pdftoppm` (Poppler)
