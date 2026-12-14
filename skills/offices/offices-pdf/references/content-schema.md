# 内容块接口

`content.json` 顶层为有序数组；每项通过 `type` 选择块，其他字段使用英文协议名，呈现给读者的文字使用中文。所有块共享 `tokens.json` 的色彩、字体与尺寸。

## 支持的块

| `type` | 作用 | 主要字段及约束 |
|---|---|---|
| `h1` | 一级标题与强调分隔线 | `text`；保持标题与分隔线一起 |
| `h2`、`h3` | 二、三级标题 | `text`；通过字号字重区分 |
| `body` | 正文段落 | `text`；支持 `<b>`、`<i>`、`<font>` 等 ReportLab 标记 |
| `bullet` | 无序列表 | `text` |
| `numbered` | 自动编号列表 | `text`；遇其他块后计数重置 |
| `callout` | 强调说明框 | `text` |
| `table` | 数据表 | `headers`、`rows`，可选 `col_widths` 比例、`caption` |
| `image` | 图片 | `path` 或 `src`、可选 `caption` |
| `figure` | 自动编号图片 | 与 `image` 相同，图号自动递增 |
| `code` | 等宽代码 | `text`、可选 `language`；保留空格，不自动高亮 |
| `math` | 独立公式 | `text`、可选 `label`、`caption`；使用数学排版语法 |
| `chart` | 柱状、折线、饼图 | `chart_type`、`labels`、`datasets`；可选标题、轴标题、图注、`figure` |
| `flowchart` | 流程图 | `nodes`、`edges`、可选 `caption`、`figure` |
| `bibliography` | 参考文献 | `items` 为 `id`、`text` 对象；`title` 默认“参考文献” |
| `divider` | 全宽细线 | 无必填内容 |
| `caption` | 小字说明 | `text` |
| `pagebreak` | 强制分页 | 无必填内容 |
| `spacer` | 留白 | `pt`，默认 12 |

## 完整的小示例

```json
[
  {"type":"h1","text":"项目进展"},
  {"type":"body","text":"本期完成<b>文档处理</b>基础能力建设。"},
  {"type":"numbered","text":"核对输入与处理范围。"},
  {"type":"numbered","text":"生成结果并检查实际输出。"},
  {"type":"table","headers":["任务","状态"],"rows":[["页面切割","完成"],["逐页检查","进行中"]],"col_widths":[0.65,0.35],"caption":"任务状态"},
  {"type":"chart","chart_type":"bar","labels":["第一季","第二季","第三季"],"datasets":[{"label":"处理量","values":[120,145,178]}],"title":"季度处理量","y_label":"份","caption":"各季度文档数量"},
  {"type":"math","text":"E=mc^2","label":"(1)","caption":"质能关系"},
  {"type":"flowchart","nodes":[{"id":"s","label":"开始","shape":"oval"},{"id":"v","label":"校验通过","shape":"diamond"},{"id":"e","label":"交付","shape":"rect"}],"edges":[{"from":"s","to":"v"},{"from":"v","to":"e","label":"是"}],"caption":"交付流程"},
  {"type":"bibliography","items":[{"id":"1","text":"项目团队（2026）。文档处理规范。"}]}
]
```

## 图表与公式

图表由 `matplotlib` 本地绘制，色板从文档强调色派生。`bar` 比较类别，`line` 显示趋势，`pie` 使用 `datasets[0].values`；每组 `values` 长度必须与 `labels` 相同。多序列通过多个 `datasets` 对象表达。`figure` 默认真，设置假时不添加图号。

公式由 `matplotlib.mathtext` 解析，不依赖 TeX 编译器；支持 `\frac{}{}`、`\int`、`\sum`、`\sqrt{}`、希腊字母、上下标。复杂的 `align`、`cases`、`matrix` 环境不保证支持，拆分为多个块或预先生成已验证的公式图片。缺少渲染依赖时可能退化为代码或中文占位提示；这种输出不能作为正式完成品交付，必须解决依赖或采用有效替代路线。

## 流程图

节点按数组顺序自上而下排列。`shape` 支持 `rect`、`diamond`、`oval`、`terminal`、`parallelogram`；边使用 `from`、`to`、可选 `label`。向前边为直箭头，返回边为弧线。标签保持简短，控制节点数量，避免 A4 列宽缩放后不可读。

## 图片、代码与参考文献

优先 PNG、JPEG，按比例缩小到正文宽度，不放大小图。`figure`、`chart`、`flowchart` 共享图号计数，`image` 不编号。缺图会显示中文占位提示，应在交付前解决。

代码文字保留输入空白，JSON 中不要额外缩进代码；A4 正文宽度下每行建议少于约 90 字符。中文注释需要可用中文字体并实测，不应强制使用仅覆盖拉丁字符的 Courier。

参考文献 `id` 可用数字或字母数字；`title` 设为空字符串时隐藏标题。格式由内容提供者统一，渲染器不检查引用真实性或 APA 等格式。每个引用必须有可靠来源，不能保留示例文献作为真实文献。
