# MiniMax PDF

Claude 创建和编辑可视化技术 PDF.
三条路线，一个设计系统，托肯斯从内容分析中流经每个渲染器。

## 快速开始( E)

```bash
bash scripts/make.sh check   # verify deps
bash scripts/make.sh fix     # auto-install missing deps
bash scripts/make.sh demo    # → demo.pdf
```

---

## 路线A:CREATE——生成新的PDF

```bash
bash scripts/make.sh run \
  --title   "Q3 Strategy Review" \
  --type    "proposal" \
  --author  "Strategy Team" \
  --date    "October 2025" \
  --content content.json \
  --out     report.pdf
```

**`--type` 选项 :**

| 类型 | 调色板 | 覆盖图案 | Google 字体( 覆盖) |
|---|---|---|---|
| `report` | 深墨、口音、口音 | `fullbleed` | Playfair 显示 / IBM Plex Sans |
| `proposal` | 近黑，琥珀口音 | `split` | 桑尼托语/ 南尼托语 |
| `resume` | 白色，海军口音 | `typographic` | DM Serif 显示 / DM 圣数 |
| `portfolio` | 深紫罗兰，珊瑚口音 | `atmospheric` | Fraunces / Inter (法语) |
| `academic` | 温暖的白色，海军口音 | `typographic` | EB 加拉蒙德/来源桑斯3 |
| `general` | 深色的蓝色口音 | `fullbleed` | 外配/外配对 |
| `minimal` | 近白红口音 | `minimal` | 加拉蒙德勋爵/约斯特勋爵 |
| `stripe` | 暗海军，琥珀口音 | `stripe` | 巴洛凝固/ 巴洛 |
| `diagonal` | 深蓝色的舌音 | `diagonal` | 蒙特塞拉特/蒙特塞拉特 |
| `frame` | 发烧的奶油，棕色口音 | `frame` | 科莫伦特/ 青色Pro |
| `editorial` | 白色，红色口音 | `editorial` | 贝巴斯·诺伊/利布尔·富兰克林 |
| `magazine` | 温暖的亚麻布，深海军口音 | `magazine` | Playfair 显示 / EB 加拉蒙德 |
| `darkroom` | 深海军，钢蓝口音 | `darkroom` | Playfair 显示 / EB 加拉蒙德 |
| `terminal` | 近黑，霓虹绿口音 | `terminal` | 空间单曲 |
| `poster` | 白色，近黑口音 | `poster` | 巴洛凝固/ 凝固质 |

**content.json 块类型 :**

```json
[
  {"type": "h1",      "text": "Section Title"},
  {"type": "h2",      "text": "Subsection"},
  {"type": "h3",      "text": "Sub-subsection"},
  {"type": "body",    "text": "Paragraph. Supports <b>bold</b> and <i>italic</i>."},
  {"type": "bullet",  "text": "Unordered list item"},
  {"type": "numbered","text": "Ordered list item — counter auto-resets between lists"},
  {"type": "callout", "text": "Key insight or highlighted finding"},
  {"type": "table",
    "headers": ["Col A", "Col B"],
    "rows":    [["a", "b"], ["c", "d"]]
  },
  {"type": "image",   "path": "chart.png", "caption": "Figure 1: optional caption"},
  {"type": "code",    "text": "def hello():\n    print('world')"},
  {"type": "math",    "text": "\\int_0^\\infty e^{-x^2} dx = \\frac{\\sqrt{\\pi}}{2}", "label": "(1)"},
  {"type": "divider"},
  {"type": "caption", "text": "Table 1: standalone caption label"},
  {"type": "pagebreak"},
  {"type": "spacer",  "pt": 16}
]
```

---

## B路线:FILL——以现有的PDF填表字段

```bash
# See what fields the PDF has
bash scripts/make.sh fill --input form.pdf --inspect

# Fill fields
bash scripts/make.sh fill \
  --input  form.pdf \
  --out    filled.pdf \
  --values '{"FirstName": "Jane", "Agree": "true", "Country": "US"}'

# Or from a JSON file
bash scripts/make.sh fill --input form.pdf --out filled.pdf --data values.json
```

字段值规则 :
- `text` – 任意字符串
- `checkbox` — `"true"` 或 `"false"` 键
- `dropdown` — 必须匹配 `--inspect` 显示的选择值
- `radio` — 必须匹配 `--inspect` 显示的无线电值

---

## C路由: REFORMAT – 对现有文档应用设计

```bash
bash scripts/make.sh reformat \
  --input  source.md \
  --title  "Annual Report" \
  --type   "report" \
  --author "Research Team" \
  --out    output.pdf
```

支持的输入 : `.md` `.txt` `.pdf` `.json`

---

## 建筑

```
SKILL.md                      ← Claude entry point, route table
design/design.md              ← Aesthetic system (read before CREATE/REFORMAT)
scripts/
  make.sh                     ← Unified CLI
  palette.py                  ← metadata → tokens.json       [CREATE, REFORMAT]
  cover.py                    ← tokens.json → cover.html     [CREATE, REFORMAT]
  render_cover.js             ← cover.html → cover.pdf       [CREATE, REFORMAT]
  render_body.py              ← tokens + content → body.pdf  [CREATE, REFORMAT]
  merge.py                    ← cover + body → final.pdf     [CREATE, REFORMAT]
  fill_inspect.py             ← PDF → field list             [FILL]
  fill_write.py               ← PDF + values → filled PDF    [FILL]
  reformat_parse.py           ← doc → content.json           [REFORMAT]
```

设计标志(`tokens.json`)从`palette.py`流向每个渲染器——封面和身体总是视觉上一致的。

## 依赖

| 工具 | 被使用过的 | 安装 |
|---|---|---|
| Python 3.9+ | 所有 `.py` 脚本 | 系统 |
| `reportlab` | `render_body.py` | `pip install reportlab` |
| `pypdf` | 填充、合并、重构 | `pip install pypdf` |
| Node.js 18+ | `render_cover.js` | 系统 |
| `playwright` + Chromium | `render_cover.js` | `npm install -g playwright && npx playwright install chromium` |

## 许可证

MIT

## 文档类型

| `--type` | 雾 | 覆盖图案 | 封面字体 |
|---|---|---|---|
| `report` | 权威 | `fullbleed` | Playfair 显示 / IBM Plex Sans |
| `proposal` | 自信 | `split` | 桑尼托语/ 南尼托语 |
| `resume` | 干净 | `typographic` | DM Serif 显示 / DM 圣数 |
| `portfolio` | 表达式 | `atmospheric` | Fraunces / Inter (法语) |
| `academic` | 学者 | `typographic` | EB 加拉蒙德/来源桑斯3 |
| `general` | 中立 | `fullbleed` | 外观 |
| `minimal` | 暂停 | `minimal` | 加拉蒙德勋爵/约斯特勋爵 |
| `stripe` | 粗体 | `stripe` | 巴洛凝固/ 巴洛 |
| `diagonal` | 动态 | `diagonal` | 蒙特塞拉特 |
| `frame` | 经典 | `frame` | 科莫伦特/ 青色Pro |
| `editorial` | 编辑 | `editorial` | 贝巴斯·诺伊/利布尔·富兰克林 |

封面字体在渲染时通过Google字体`@import`加载——没有本地缓存。
体页总是通过ReportLab使用系统字体(Times / Helvetica).

## content.json 计划

```json
[
  {"type": "h1",      "text": "Section Title"},
  {"type": "h2",      "text": "Subsection"},
  {"type": "h3",      "text": "Sub-subsection"},
  {"type": "body",    "text": "Paragraph text. Supports <b>bold</b> and <i>italic</i>."},
  {"type": "bullet",  "text": "Unordered list item"},
  {"type": "numbered","text": "Ordered list item — auto-numbered, counter resets between lists"},
  {"type": "callout", "text": "Highlighted insight or key finding"},
  {"type": "table",
    "headers": ["Column A", "Column B", "Column C"],
    "rows":    [["row1a", "row1b", "row1c"], ["row2a", "row2b", "row2c"]]
  },
  {"type": "image",   "path": "chart.png", "caption": "Figure 1: Sales by quarter"},
  {"type": "code",    "text": "SELECT * FROM users\nWHERE active = 1;"},
  {"type": "math",    "text": "\\sigma = \\sqrt{\\frac{1}{N}\\sum_{i=1}^N (x_i - \\mu)^2}", "label": "(2)"},
  {"type": "divider"},
  {"type": "caption", "text": "Table 2: standalone label"},
  {"type": "pagebreak"},
  {"type": "spacer",  "pt": 16}
]
```

## 建筑

```
SKILL.md                  ← Claude entry point, routing only
design/design.md          ← Aesthetic system (read before any script)
scripts/
  make.sh                 ← Unified CLI: check / fix / run / demo
  palette.py              ← content metadata → tokens.json
  cover.py                ← tokens.json → cover.html
  render_cover.js         ← cover.html → cover.pdf  (Playwright)
  render_body.py          ← tokens.json + content.json → body.pdf  (ReportLab)
  merge.py                ← cover.pdf + body.pdf → final.pdf + QA report
```

设计代币(彩色，印刷，间距)由`palette.py`写出一次，每下游的脚本消耗。 这保证了覆盖和身体之间的视觉一致性，而没有任何人工协调。

## 依赖

| 工具 | 用途 | 安装 |
|---|---|---|
| Python 3.9+ | 调色板、 封面、 render_body、 合并 | 系统 |
| `reportlab` | 正文页面渲染 | `pip install reportlab` |
| `pypdf` | 合并 PDF | `pip install pypdf` |
| Node.js 18+ | 封面渲染 | 系统 |
| `playwright` | 无头的 Chromium 封面 | `npm install -g playwright && npx playwright install chromium` |

运行 `bash scripts/make.sh check` 以立即验证一切 。
运行 `bash scripts/make.sh fix` 自动安装缺失的东西 。

## 许可证

MIT
