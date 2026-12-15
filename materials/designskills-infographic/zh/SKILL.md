---
name: infographic
description: >
  将数据、流程、对比和时间线制作成独立、便于分享的信息图。数字必须准确时默认使用 HTML/CSS/SVG，
  文字较少且以插图为主时可使用 AI 生图。涵盖色彩编码、统计重点、SVG 图表及布局模板。
  适用于单张图解。交互式应用仪表盘使用 dashboard-design，信息流中的统计帖子使用 social-media-graphic。
  触发语包括“创建信息图”“设计图表”“数据可视化”“流程图”“对比信息图”“时间线设计”“统计图”“信息图设计”“把数据画成图”。
license: MIT
---

# 信息图设计

将数字、流程和对比关系转化为生动、直观的数据可视化与信息图。

**选择制作方式**。图像模型绘制的图形和数字只能用作示意，柱高可能与数据不符，数字也可能出错。绘制真实数据或短文字标签超过约 8 个时，使用 HTML/CSS/SVG。图标、场景和少量醒目统计数字等文字较少的插图可用 AI 生成，也可以先生成插图（用 `--transparent` 输出透明底素材效果较好），再用代码在图周围排布数据。

---

## 第 1 步　读取设计背景

1. 先读 `.agents/design-context.md`，了解品牌色（十六进制）、字体和风格类型。
2. 若文件缺失，采用 `design-context` 的默认备用方案，并告知用户已使用默认值。
3. 信息图尤其需要为数据类别建立一致的配色体系。

---

## AI 生图方式

生成流程与命令行工具见 `image-generation`。提示词编写、裁切与文字叠加备用方案见 `graphic-design` 第 3 步。

1. 竖图（Pinterest 风格）用 2:3 或 9:16，长滚动图用 1:4，信息流用 4:5 或 1:1，幻灯片用 16:9。高而窄的画面容易让文字过小，使用 `--size 2K` 或 `4K`。
2. 每个数字和标签都按原文加引号，短标签控制在约 8 个。长信息图分段生成，再用代码纵向拼接。
3. 打开输出的 PNG，逐个对照原始数据检查数字、标签与单位。任何不一致都要在下一轮修正，或改为用代码叠加相应文字。

### 提示词示例

- **统计信息图**。“制作一张展示[主题]统计数据的信息图。用大数字和图标突出[数量]项关键指标，采用[配色方案]。用简洁的网格布局和分区标题，整体专业，以数据为主。”
- **流程图**。“为[流程名称]制作流程信息图。用箭头连接[数量]个步骤，每步配图标、标题和一行说明。从起点到终点使用[颜色]渐变，采用现代风格的竖版布局。”
- **时间线**。“为[主题]制作时间线信息图，展示从[起始年份]到[结束年份]的[数量]个里程碑。沿竖线左右交替排布，采用[配色方案]。每个节点标出关键日期并配简短说明。”

---

## 第 2 步　确定信息图类型

| 类型 | 适合表达 | 布局 |
|------|----------|--------|
| **流程** | 分步操作 | 横向或纵向串联 |
| **对比** | 两个或更多选项 | 分栏或分区 |
| **统计** | 关键数字和指标 | 统计卡片网格 |
| **时间线** | 按时间排序的事件 | 竖线或横线 |
| **列表或排名** | 前 N 项 | 带编号的纵向列表 |
| **数据图表** | 定量数据 | 用 SVG 绘制条形图、饼图或折线图 |
| **图标网格** | 类别总览 | 图标和标签成对排入网格 |

---

## 第 3 步　建立色彩编码体系

按规则分配颜色，切勿随机为数据类别配色。

### 配色类型

```css
/* 顺序色（有序数据） */
:root { --data-1: #EFF6FF; --data-2: #BFDBFE; --data-3: #60A5FA; --data-4: #2563EB; --data-5: #1E40AF; }

/* 分类色（不同类别） */
:root { --cat-a: #6366F1; --cat-b: #EC4899; --cat-c: #F59E0B; --cat-d: #10B981; --cat-e: #8B5CF6; --cat-f: #EF4444; }

/* 发散色（正负值） */
:root { --neg-strong: #EF4444; --neg-light: #FCA5A5; --neutral: #E5E7EB; --pos-light: #86EFAC; --pos-strong: #22C55E; }
```

### 用色规则
- 最重要的数据点使用品牌主色。
- 背景参照数据与基准数据使用中性色（灰阶）。
- 图表标记（柱条、线条、扇区）与背景、相邻标记之间的对比度须达到 3:1（WCAG 1.4.11）。浅色色阶如 `--data-1`、琥珀色 `--cat-c` 在白底上不达标，应加深色描边，或仅在深色背景上使用。
- 文字对比度须达到 4.5:1，字号至少为 24px 或粗体至少为 18.66px 时可用 3:1。
- 避免只用颜色区分数据。在数据系列旁直接标注，或配合纹理、图标（WCAG 1.4.1）。
- 单张图表最多使用 6 种不同颜色。

---

## 第 4 步　绘制流程图

### 横向流程

```css
.process-flow { display: flex; align-items: flex-start; gap: 0; padding: 40px; }
.step { flex: 1; text-align: center; position: relative; padding: 0 20px; }
.step-icon {
  width: 48px; height: 48px; border-radius: 50%; background: var(--primary);
  color: #fff; display: flex; align-items: center; justify-content: center;
  font-size: 18px; font-weight: 700; margin: 0 auto 16px; position: relative; z-index: 2;
}
.step-connector {
  position: absolute; top: 24px; left: calc(50% + 24px); right: calc(-50% + 24px);
  height: 2px; background: var(--primary); opacity: 0.3; z-index: 1;
}
.step:last-child .step-connector { display: none; }
```

### 纵向流程
使用 `flex-direction: column`，用 `::before` 伪元素绘制连接线，将它绝对定位在各项左侧。

---

## 第 5 步　制作对比图

### 并列比较功能

```css
.comparison-table { width: 100%; border-collapse: separate; border-spacing: 0; }
.comparison-table thead th { padding: 20px; font-size: 18px; font-weight: 700; text-align: center; border-bottom: 2px solid #E5E7EB; }
.comparison-table thead th.highlighted { background: var(--primary); color: #fff; border-radius: 12px 12px 0 0; }
.comparison-table td { padding: 14px 20px; text-align: center; border-bottom: 1px solid #F3F4F6; font-size: 14px; }
.check { color: #15803D; } .cross { color: #6B7280; } /* 白底上对比度 >=3:1，配合 ✓/✗ 符号，避免只用颜色区分 */
```

### 两项对决
采用三列网格 `grid-template-columns: 1fr auto 1fr`，在两个选项卡片中间放置醒目的“VS”并居中。

---

## 第 6 步　突出统计数据与数字

### 大数字卡片

```css
.stat-card { text-align: center; padding: 32px; border-radius: 16px; background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.1); }
.stat-number {
  font-size: 56px; font-weight: 800;
  background: linear-gradient(135deg, var(--primary), var(--accent));
  -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text;
  line-height: 1; margin-bottom: 8px;
}
.stat-label { font-size: 14px; font-weight: 500; color: #9CA3AF; text-transform: uppercase; letter-spacing: 0.05em; }
```

### 进度指示器

```css
/* 百分比进度条 */
.percent-bar { height: 8px; background: #E5E7EB; border-radius: 4px; overflow: hidden; }
.percent-bar .fill { height: 100%; background: linear-gradient(90deg, var(--primary), var(--accent)); border-radius: 4px; animation: fillBar 1.5s ease-out; }
@keyframes fillBar { from { width: 0; } }

/* 环形进度使用 conic-gradient，设置不带单位的 --progress，例如 style="--progress: 72" */
.circle-progress {
  width: 120px; height: 120px; border-radius: 50%;
  background: conic-gradient(var(--primary) 0deg, var(--primary) calc(var(--progress) * 3.6deg), #E5E7EB calc(var(--progress) * 3.6deg));
  display: flex; align-items: center; justify-content: center;
}
```

---

## 第 7 步　制作时间线信息图

### 纵向时间线

```css
.timeline { position: relative; padding: 20px 0; max-width: 600px; margin: 0 auto; }
.timeline::before {
  content: ''; position: absolute; left: 50%; top: 0; bottom: 0; width: 2px;
  background: linear-gradient(180deg, transparent, var(--primary), var(--primary), transparent);
  transform: translateX(-50%);
}
.timeline-item { display: flex; align-items: flex-start; margin-bottom: 40px; position: relative; }
.timeline-item:nth-child(odd) { padding-right: calc(50% + 30px); text-align: right; }
.timeline-item:nth-child(even) { flex-direction: row-reverse; padding-left: calc(50% + 30px); text-align: left; }
.timeline-dot {
  position: absolute; left: 50%; transform: translateX(-50%);
  width: 16px; height: 16px; border-radius: 50%; background: var(--primary);
  border: 3px solid var(--bg-color); z-index: 2;
}
.timeline-content { padding: 16px 20px; background: rgba(255,255,255,0.05); border-radius: 12px; border: 1px solid rgba(255,255,255,0.1); }
```

### 横向时间线
使用 `display: flex` 与 `::before` 伪元素绘制水平线。每项都有一个圆点，下方放置内容。

---

## 第 8 步　用 SVG 绘制图表

### 柱状图
根据纵轴基线定位 `<rect>` 元素。在高度与 y 坐标属性上添加 `<animate>` 实现入场动画。用 `<text>` 标注坐标轴，用 `<line>` 绘制网格线。

### 环形图
用 `<circle>` 元素的 `stroke-dasharray` 和 `stroke-dashoffset` 划分区段。用 `rotate(-90)` 将起点转到顶部。在中心添加 `<text>` 显示关键指标。

### 折线图
用 `<polyline>` 绘制数据折线，用带 `fill` 的 `<path>` 填充折线下方区域，用 `<circle>` 标出数据点。添加 `<linearGradient>` 作为区域填充色。

所有 SVG 图表均可采用以下基本结构。
```html
<svg viewBox="0 0 400 250" width="400" height="250" xmlns="http://www.w3.org/2000/svg">
  <!-- 网格线、坐标轴、标签 -->
  <!-- 数据元素，可选用 <animate> -->
  <!-- 在 <defs> 中定义渐变 -->
</svg>
```

---

## 第 9 步　用图标呈现数据点

### 图标与统计数字的布局

```css
.icon-stats { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 32px; padding: 40px; }
.icon-stat { display: flex; align-items: flex-start; gap: 16px; }
.icon-stat .icon-circle {
  width: 48px; height: 48px; border-radius: 12px;
  background: rgba(var(--primary-rgb), 0.1); display: flex; align-items: center; justify-content: center; flex-shrink: 0;
}
.icon-stat .value { font-size: 28px; font-weight: 800; line-height: 1; margin-bottom: 4px; }
.icon-stat .label { font-size: 13px; color: #6B7280; }
```

---

## 第 10 步　选择信息图布局模板

### 竖版长图
网页宽度为 800px，印刷宽度为 1000px。结构依次为页首、第 1 节、分隔线、第 2 节、分隔线、第 3 节、结论和页脚。节与节之间留出 60px。

### 仪表盘式网格

```css
.info-dashboard { display: grid; grid-template-columns: repeat(3, 1fr); gap: 20px; padding: 40px; }
.info-dashboard .header { grid-column: 1 / -1; }
.info-dashboard .chart-main { grid-column: 1 / 3; }
.info-dashboard .chart-side { grid-column: 3; }
.info-dashboard .footer { grid-column: 1 / -1; }
```

---

## 质量检查清单

- 数据表达准确，数字与图形一致。柱条和扇区的大小按数据计算，禁止目测估算。
- 已打开输出的 PNG（通过生图或代码渲染获得），并对照来源逐项检查数字、标签与单位。
- 色彩编码一致、含义明确，最多 6 种颜色。
- 所有数据点都有清晰标签。
- 视觉层级能引导读者按顺序阅读。
- 适当标注数据来源。
- 已使用设计背景中指定的品牌色。
- SVG 图表的 `viewBox` 与缩放正确，响应式布局用 CSS `width: 100%; height: auto`。
- 文字与图表标记对比度达标，颜色之外另有区分方式。
- 动画克制，有助于理解。
- 各节之间留白充足。
