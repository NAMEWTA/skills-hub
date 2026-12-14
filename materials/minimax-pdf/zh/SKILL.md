---
name: minimax-pdf
description: "PDF 需要视觉质量和统一设计时使用。CREATE 从零制作，例如“做一份 PDF”“生成报告”“写提案”“制作简历”“精美 PDF”“专业文档”“封面”“排版精良的 PDF”“可直接交给客户的文档”。FILL 填写字段，例如“填表”“填这份 PDF”“补齐表单字段”“向 PDF 写入值”“这份 PDF 有哪些字段”。REFORMAT 为现有文件应用设计，例如“重排这份文档”“套用我们的风格”“把 Markdown 或文本转为 PDF”“美化这份文档”“重新设计这份 PDF”。设计系统根据文档类型生成配色、字体排版和间距参数，并贯穿所有页面，可直接打印。对外观有要求时优先使用，无须为所有 PDF 输出都选它。"
license: MIT
metadata:
  version: "1.0"
  category: document-generation
---

# MiniMax PDF

一个技能覆盖三类任务

## 开始 CREATE 或 REFORMAT 前先阅读 `design/design.md`

---

## 路由表

| 用户意图 | 路线 | 使用的脚本 |
|---|---|---|
| 从零开始生成新的 PDF | **CREATE** | `palette.py` → `cover.py` → `render_cover.js` → `render_body.py` → `merge.py` |
| 填写或补全现有 PDF 的表单字段 | **FILL** | `fill_inspect.py` → `fill_write.py` |
| 重新排版或修改现有文档样式 | **REFORMAT** | `reformat_parse.py` — 然后执行完整的 CREATE 流程 |

**选择原则**  无法确定是新建还是重排时，询问用户是否已有原稿。有原稿选 REFORMAT，无原稿选 CREATE。

---

## 路径 A · CREATE

依次准备内容、生成设计参数、制作封面、排版正文并合并成 PDF。

```bash
bash scripts/make.sh run \
  --title "Q3 Strategy Review" --type proposal \
  --author "Strategy Team" --date "October 2025" \
  --accent "#2D5F8A" \
  --content content.json --out report.pdf
```

**文档类型** `report` · `proposal` · `resume` · `portfolio` · `academic` · `general` · `minimal` · `stripe` · `diagonal` · `frame` · `editorial` · `magazine` · `darkroom` · `terminal` · `poster`

| 类型 | 封面样式 | 视觉特征 |
|---|---|---|
| `report` | `fullbleed` | 深色背景、点阵网格、Playfair Display |
| `proposal` | `split` | 左侧面板、右侧几何图案、Syne |
| `resume` | `typographic` | 放大首词、DM Serif Display |
| `portfolio` | `atmospheric` | 近黑背景、径向光晕、Fraunces |
| `academic` | `typographic` | 浅色背景、古典衬线体、EB Garamond |
| `general` | `fullbleed` | 深石板灰、Outfit |
| `minimal` | `minimal` | 白底和一条 8px 强调色带、Cormorant Garamond |
| `stripe` | `stripe` | 三条醒目的水平色带、Barlow Condensed |
| `diagonal` | `diagonal` | SVG 斜切、明暗两半、Montserrat |
| `frame` | `frame` | 内嵌边框、角饰、Cormorant |
| `editorial` | `editorial` | 淡化的大字母、全大写标题、Bebas Neue |
| `magazine` | `magazine` | 暖奶油底色、居中堆叠、主图、Playfair Display |
| `darkroom` | `darkroom` | 海军蓝背景、居中堆叠、灰度图、Playfair Display |
| `terminal` | `terminal` | 近黑背景、网格线、等宽字体、霓虹绿 |
| `poster` | `poster` | 白底、粗侧栏、超大标题、Barlow Condensed |

可用 `--abstract` 和 `--cover-image` 指定封面参数。

- `--abstract "text"` 为 magazine 或 darkroom 添加封面摘要。
- `--cover-image "url"` 指定 magazine、darkroom 或 poster 的主图地址或路径。

**根据内容覆盖配色**

- `--accent "#HEX"` 设置强调色，系统将它向白色调亮，自动生成 `accent_lt`。
- `--cover-bg "#HEX"` 设置封面背景色。

**选择强调色**

根据标题、行业、用途和受众决定强调色。强调色用于章节分隔线、提示条、表头和封面，决定整份文档的视觉风格。避免套用通用配色。

| A. 背景情况 | 建议的口音范围 |
|---|---|
| 法律/遵守/财务 | 深海军`#1C3A5E`,木炭`#2E3440`,板块`#3D4C5E` |
| 保健/医疗 | Teal-绿色 `#2A6B5A`, 凉爽的绿色 `#3A7D6A` |
| 技术/工程 | 钢蓝色`#2D5F8A`,indigo `#3D4F8A` |
| 环境/可持续性 | 森林`#2E5E3A`,橄榄`#4A5E2A` |
| 创造性/艺术/文化 | 勃艮第 `#6B2A35`,梅花 `#5A2A6B`,特拉科塔 `#8A3A2A` |
| 学术/研究 | 深 Tal `#2A5A6B`, 库蓝 `#2A4A6B` |
| 公司/中立 | 板块 `#3D4A5A`, 石墨 `#444C56` |
| 奢侈/溢价 | 暖黑`#1A1208`,深青铜`#4A3820` |

**选择原则**  按当前文档的需要选色，避免套用类型默认值。优先考虑柔和、低饱和度的颜色，避开鲜艳的原色。拿不准时选更深、更中性的色调。

**content.json 块类型**

| 块 | 用途 | 关键字段 |
|---|---|---|
| `h1` | 章节标题和强调色横线 | `text` |
| `h2` | 小节标题 | `text` |
| `h3` | 三级标题（加粗） | `text` |
| `body` | 两端对齐的段落，支持 `<b>` 和 `<i>` 标记 | `text` |
| `bullet` | 无序列表项（以 • 开头） | `text` |
| `numbered` | 有序列表项，遇到其他类型的块自动重置计数 | `text` |
| `callout` | 带左侧强调色条的重点提示框 | `text` |
| `table` | 数据表格，表头用强调色，行交替着色 | `headers`, `rows`, `col_widths`?, `caption`? |
| `image` | 按栏宽缩放的嵌入式图片 | `path`/`src`, `caption`? |
| `figure` | 自动编号的图注（Figure N:）和图片 | `path`/`src`, `caption`? |
| `code` | 等宽字体代码块，左侧有强调色边框 | `text`, `language`? |
| `math` | 独立公式，用 matplotlib mathtext 解析 LaTeX 语法 | `text`, `label`?, `caption`? |
| `chart` | 用 matplotlib 绘制条形图、折线图或饼图 | `chart_type`, `labels`, `datasets`, `title`?, `x_label`?, `y_label`?, `caption`?, `figure`? |
| `flowchart` | 用 matplotlib 绘制含节点和边的流程图 | `nodes`, `edges`, `caption`?, `figure`? |
| `bibliography` | 带悬挂缩进的编号参考文献列表 | `items` [{id, text}], `title`? |
| `divider` | 通栏强调色分隔线 | — |
| `caption` | 小号、低对比度标签 | `text` |
| `pagebreak` | 强制分页 | — |
| `spacer` | 垂直留白 | `pt` (默认 12) |

**图表与流程图的数据结构**

```json
{"type":"chart","chart_type":"bar","labels":["Q1","Q2","Q3","Q4"],
 "datasets":[{"label":"Revenue","values":[120,145,132,178]}],"caption":"Q results"}

{"type":"flowchart",
 "nodes":[{"id":"s","label":"Start","shape":"oval"},
          {"id":"p","label":"Process","shape":"rect"},
          {"id":"d","label":"Valid?","shape":"diamond"},
          {"id":"e","label":"End","shape":"oval"}],
 "edges":[{"from":"s","to":"p"},{"from":"p","to":"d"},
          {"from":"d","to":"e","label":"Yes"},{"from":"d","to":"p","label":"No"}]}

{"type":"bibliography","items":[
  {"id":"1","text":"Author (Year). Title. Publisher."}]}
```

---

## 路径 B · FILL

将窗体字段填充到现有的 PDF 中，而不改变布局或设计。

```bash
# Step 1: inspect
python3 scripts/fill_inspect.py --input form.pdf

# Step 2: fill
python3 scripts/fill_write.py --input form.pdf --out filled.pdf \
  --values '{"FirstName": "Jane", "Agree": "true", "Country": "US"}'
```

| 字段类型 | 数值格式 |
|---|---|
| `text` | 任意字符串 |
| `checkbox` | `"true"` 或 `"false"` 键 |
| `dropdown` | 检查输出时必须匹配选择值 |
| `radio` | 必须匹配无线电值( 通常以 `/` 开头) |

总是先运行 `fill_inspect.py` 以获取准确的字段名称 。

---

## 路径 C · REFORMAT

解析现有文档，生成 content.json，随后执行 CREATE 流程。

```bash
bash scripts/make.sh reformat \
  --input source.md --title "My Report" --type report --out output.pdf
```

**支持的输入格式 :** `.md` `.txt` `.pdf` `.json`

---

## 环境

```bash
bash scripts/make.sh check   # verify all deps
bash scripts/make.sh fix     # auto-install missing deps
bash scripts/make.sh demo    # build a sample PDF
```

| 工具 | 被使用过的 | 安装 |
|---|---|---|
| Python 3.9+ | 所有 `.py` 脚本 | 系统 |
| `reportlab` | `render_body.py` | `pip install reportlab` |
| `pypdf` | 填充、合并、重构 | `pip install pypdf` |
| Node.js 18+ | `render_cover.js` | 系统 |
| `playwright` + Chromium | `render_cover.js` | `npm install -g playwright && npx playwright install chromium` |
