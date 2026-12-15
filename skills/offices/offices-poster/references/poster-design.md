# 海报设计

活动、宣传、公告、产品发布和周期汇报默认用单文件 HTML、CSS 与内联 SVG 编排，交付可编辑源稿并用本包 `scripts/render.mjs` 渲染 PNG。打印或另需 PDF 时，先确认成品尺寸和印厂要求。PNG 导出不替代 PDF 转换或印前检查。

## 第 1 步　读取设计背景

1. 读取当前项目中匹配系列的 `profile.md`，核对品牌色（十六进制）、字体、风格和本次明确要求。只有适用的历史设计才可复用。
2. 首次制作或没有可用约定时，从受众、媒介和内容选择版式与风格，交付时说明所用默认值。手机竖版长图默认导出宽 1080px，高度随内容确定。
3. 海报往往比其他形式有更大的创作空间，品牌色和品牌字体仍应作为设计依据。先确定画布、首要信息和阅读顺序，再决定是否需要生成素材。

## 可选的 AI 主视觉

用户明确选择且宿主支持时，按[主视觉生成方法](image-generation.md)制作背景或插画。下面的示例是完整构图意图，生图时仅传递素材描述和需要留空的区域。文案、商标、数据和图形用本地代码叠加，不将业务原文发往外部服务。

1. 按第 2 步选比例，素材先用 2K 预览。印刷时按实际工具能力为确认的版本准备 4K 素材，18 x 24in 及以上考虑 8K。可编辑需求保留独立的 HTML 文字或 SVG `<text>` 图层，方便后续替换日期和地点。具体参数以当前绘图工具为准。
2. 为裁切和出血保留空间，构图时让文字距每条边至少 5%。按印刷规格复核裁切线和安全边距。
3. 打开输出的 PNG，逐字核对活动名称、日期、时间、场地、价格和网址。日期出错会让整张海报失效。每轮只改一处问题，若素材有乱码，重新生成无字素材再本地排字。

### 构图示例

- **活动海报**。按[风格]和[配色]为[活动名称]设计主视觉。顶部留出大号标题区，底部留日期、场地信息区。
- **演唱会海报**。为[艺人/乐队]在[场地]的演出制作深色背景，配[霓虹/鲜艳]强调色和做旧纹理。艺人名用粗窄字体，底部放日期与票务信息。
- **打折传单**。用[颜色]突出最大的“[折扣]% OFF”字样，下方放产品图。横幅条突出[截止日期]，营造紧迫感。零售版式简洁、有活力。

---

## 第 2 步　确定海报类型和尺寸

### 标准尺寸

| 格式 | 印刷尺寸 | 300 DPI 下成品像素（裁切后） | 生图比例 | 用途 |
| --- | --- | --- | --- | --- |
| A4 竖版 | 210 x 297mm | 2480 x 3508 | 2:3 或 3:4，再裁剪 | 标准传单 |
| A3 竖版 | 297 x 420mm | 3508 x 4961 | 2:3 或 3:4，再裁剪 | 大型海报 |
| US Letter | 8.5 x 11in | 2550 x 3300 | 3:4，再裁剪 | 美式标准传单 |
| US Tabloid | 11 x 17in | 3300 x 5100 | 2:3，再裁剪 | 美式大型海报 |
| 18 x 24in | 18 x 24in | 5400 x 7200 | 3:4 | 标准海报 |
| 24 x 36in | 24 x 36in | 7200 x 10800 | 2:3 | 大型海报 |
| 网页海报 | 不适用 | 800 x 1200 | 2:3 | 数字分发 |
| 社交媒体海报 | 不适用 | 1080 x 1350 | 4:5 | Instagram 竖版 |

72 DPI 下，A4 为 595 x 842，Letter 为 612 x 792，仅用于屏幕预览。

### 印刷规格

- **出血**。背景从裁切线向四边各延伸 3mm（公制）或 0.125in（美制）。A4 含出血为 216 x 303mm，在 300 DPI 下为 2551 x 3579px。生成图应裁到含出血的尺寸，不能沿成品裁切线提前裁掉出血。
- **安全边距**。文字和标志至少放在裁切线以内 3–5mm（0.125–0.25in）处。
- **分辨率**。手持传单按成品尺寸达到 300 DPI。观看距离在 1m 以上的大型海报可采用 150–200 DPI。以实际长短边像素为准。例如，若 4K 档输出长边约 5500px，比例合适时可供 A3/Tabloid 以约 300 DPI 印刷。若 8K 档放大后长边约 11000px，可考虑大幅面使用。不同工具档位含义不同，像素或细节不足时用矢量或代码重建。
- **颜色**。图像模型和浏览器输出 RGB。向印厂确认是否接收 RGB PDF。若要求 CMYK，使用印厂的 ICC 配置文件，通过支持色彩管理的排版工具转换。重新检查变化最大的高饱和蓝色和绿色。
- **设置 DPI 元数据**。按印厂要求在排版工具中设置水平与垂直分辨率（例如均为 300 DPI）。画质取决于实际像素，修改元数据不会提升画质。
- **可读距离**。观看距离每增加 10 英尺（3m），标题字高约需 1 英寸（25mm）。

---

## 第 3 步　选择构图方式

以下为局部示例，按需组合。示例使用的 `--primary`、`--accent`、`--font-heading`、`--font-body` 由当前海报定义。将纹理和照片换为有权使用的内嵌图片或代码绘制的图案，不依赖外部文件。

### Z 形构图

视线自然地沿 Z 字形扫读，适合阅读顺序明确的海报。

```
[Logo/Brand].............[Date]
.............................
......[MAIN VISUAL].........
.............................
[Details]...........[CTA/URL]
```

排列位置如下。

- 左上放品牌标志或识别符。
- 右上放关键日期或标签。
- 中央放主视觉或主标题。
- 左下放活动详情。
- 右下放行动号召（CTA）或购票链接。

### 焦点构图（居中）

所有元素围绕一个中心向外展开，适合图形醒目的海报。顶部装饰向下依次引出主标题、视觉元素、副标题和底部详情。

```
         [Decorative Top]
     -------------------------
     |                       |
     |    [MAIN HEADLINE]    |
     |    [Visual Element]   |
     |    [Subheadline]      |
     |                       |
     -------------------------
         [Details / Footer]
```

### 分层与叠放

通过元素重叠和堆叠形成纵深感，适合有动感的现代海报。从后向前依次放满版出血的渐变或图片、大号透明文字或图形、承载标题和详情的半透明卡片、装饰细节和悬浮元素。

```
Background layer:  Full-bleed gradient or image
Middle layer:      Large transparent text or shape
Content layer:     Headline + details on semi-transparent card
Top layer:         Decorative accents, floating elements
```

### 分区构图

将画布垂直或沿对角线切分为两个区域，一侧放图像，另一侧放文字与信息。

```
[Image/Visual Half] | [Text/Info Half]
```

对角线分割可用以下 CSS。

```css
.poster { position: relative; }
.visual-half {
  clip-path: polygon(0 0, 65% 0, 45% 100%, 0 100%);
  position: absolute; inset: 0;
}
.text-half {
  clip-path: polygon(65% 0, 100% 0, 100% 100%, 45% 100%);
  position: absolute; inset: 0;
}
```

### 网格构图

用可见或隐形网格组织版面，适合信息密集的海报。

```css
.poster-grid {
  display: grid;
  grid-template-rows: auto 1fr auto;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
  padding: 40px;
}
.poster-grid .headline { grid-column: 1 / -1; }
.poster-grid .visual { grid-column: 1; }
.poster-grid .details { grid-column: 2; }
.poster-grid .footer { grid-column: 1 / -1; }
```

---

## 第 4 步　建立海报文字层级

海报要拉开文字层级，让读者站在远处或快速滚动时也能看清主标题。

### 四级层次

固定尺寸画布在 `.poster` 上设置 `container-type: inline-size`，使 `cqw` 随海报宽度缩放，不受浏览器窗口宽度影响。主标题吸引注意，可按风格选择全大写。副标题交代背景，正文给出具体细节，小字说明次要信息。

```css
/* Fixed-size poster canvas: set `container-type: inline-size` on .poster so cqw
   scales with the poster width, not the browser window */
/* Level 1: Display / Headline -- the hook */
.poster-headline {
  font-family: var(--font-heading);
  font-size: clamp(48px, 10cqw, 160px);
  font-weight: 800;
  line-height: 0.95;
  letter-spacing: -0.03em;
  text-transform: uppercase; /* optional, depends on style */
}

/* Level 2: Subheadline -- context */
.poster-subheadline {
  font-family: var(--font-heading);
  font-size: clamp(20px, 4cqw, 48px);
  font-weight: 400;
  line-height: 1.3;
  letter-spacing: 0.02em;
}

/* Level 3: Body / Details -- the specifics */
.poster-body {
  font-family: var(--font-body);
  font-size: clamp(14px, 2.2cqw, 24px);
  font-weight: 400;
  line-height: 1.5;
}

/* Level 4: Fine print / Meta -- secondary info */
.poster-meta {
  font-family: var(--font-body);
  font-size: clamp(11px, 1.5cqw, 16px);
  font-weight: 500;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}
```

中文主标题遇到挤压、上下行接触或标点悬空时，优先按语义分行，放宽行高和字距。标题数值是示例，不能代替以实际字体检查手机缩放效果。

### 海报字体处理

可以让标题逐词换行，混搭字重，放大首字母，或用镂空文字透出背景。

```css
/* Stacked headline -- each word on its own line */
.stacked-headline {
  display: flex;
  flex-direction: column;
  line-height: 0.9;
}
.stacked-headline span {
  display: block;
}
.stacked-headline span:nth-child(odd) {
  font-style: italic;
  font-weight: 300;
}

/* Mixed weight headline */
.mixed-weight span.light { font-weight: 300; }
.mixed-weight span.bold { font-weight: 800; }

/* Oversized first letter */
.drop-cap::first-letter {
  font-size: 3em;
  float: left;
  line-height: 0.8;
  margin-right: 8px;
  font-weight: 800;
}

/* Knockout text (text reveals background) */
.knockout-text {
  background: linear-gradient(120deg, var(--primary), var(--accent));
  -webkit-background-clip: text;
  background-clip: text;
  -webkit-text-fill-color: transparent;
}
```

---

## 第 5 步　处理背景

### 网格渐变

```css
.gradient-mesh {
  background:
    radial-gradient(at 0% 0%, rgba(99, 102, 241, 0.4) 0%, transparent 50%),
    radial-gradient(at 100% 0%, rgba(236, 72, 153, 0.4) 0%, transparent 50%),
    radial-gradient(at 100% 100%, rgba(34, 197, 94, 0.3) 0%, transparent 50%),
    radial-gradient(at 0% 100%, rgba(245, 158, 11, 0.3) 0%, transparent 50%),
    linear-gradient(180deg, #0F172A, #1E293B);
}
```

### 照片叠加渐变

将 `--event-photo` 设为包含实际图像字节的 `url(data:…)`，并检查图片是否成功解码。

```css
.photo-bg {
  background:
    linear-gradient(180deg, rgba(0,0,0,0.7) 0%, rgba(0,0,0,0.2) 40%, rgba(0,0,0,0.8) 100%),
    var(--event-photo) center/cover;
}
```

### 几何图案

```css
.geo-pattern {
  background-color: var(--primary);
  background-image:
    linear-gradient(30deg, rgba(255,255,255,0.05) 12%, transparent 12.5%, transparent 87%, rgba(255,255,255,0.05) 87.5%),
    linear-gradient(150deg, rgba(255,255,255,0.05) 12%, transparent 12.5%, transparent 87%, rgba(255,255,255,0.05) 87.5%),
    linear-gradient(30deg, rgba(255,255,255,0.05) 12%, transparent 12.5%, transparent 87%, rgba(255,255,255,0.05) 87.5%),
    linear-gradient(150deg, rgba(255,255,255,0.05) 12%, transparent 12.5%, transparent 87%, rgba(255,255,255,0.05) 87.5%);
  background-size: 80px 140px;
  background-position: 0 0, 0 0, 40px 70px, 40px 70px;
}
```

### 叠加噪点纹理

```html
<svg style="position:absolute;inset:0;width:100%;height:100%;opacity:0.06;pointer-events:none;">
  <filter id="noiseFilter">
    <feTurbulence type="fractalNoise" baseFrequency="0.65" numOctaves="3" stitchTiles="stitch"/>
  </filter>
  <rect width="100%" height="100%" filter="url(#noiseFilter)"/>
</svg>
```

### 半色调效果（复古）

```html
<svg style="position:absolute;inset:0;width:100%;height:100%;mix-blend-mode:multiply;opacity:0.15;">
  <pattern id="halftone" x="0" y="0" width="6" height="6" patternUnits="userSpaceOnUse">
    <circle cx="3" cy="3" r="1.5" fill="currentColor"/>
  </pattern>
  <rect width="100%" height="100%" fill="url(#halftone)"/>
</svg>
```

---

## 第 6 步　编排活动信息

### 活动必备信息区

下列内容仅用于说明排版，交付时按真实活动资料逐项替换。字库不含图标时改用内联矢量图。

示例为 2026 年 3 月 28 日星期六，晚上 7 点开放入场。地点为加州旧金山主街 123 号 The Grand Hall。早鸟票 25 美元，现场票 35 美元，附购票网址。

```html
<div class="event-details">
  <div class="detail-row">
    <span class="detail-icon">&#x1F4C5;</span>
    <div>
      <strong>Saturday, March 28, 2026</strong>
      <span>Doors open 7:00 PM</span>
    </div>
  </div>
  <div class="detail-row">
    <span class="detail-icon">&#x1F4CD;</span>
    <div>
      <strong>The Grand Hall</strong>
      <span>123 Main Street, San Francisco, CA</span>
    </div>
  </div>
  <div class="detail-row">
    <span class="detail-icon">&#x1F3AB;</span>
    <div>
      <strong>$25 Early Bird / $35 Door</strong>
      <span>tickets.example.com</span>
    </div>
  </div>
</div>
```

```css
.event-details {
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding: 24px;
  background: rgba(255,255,255,0.05);
  border-left: 3px solid var(--accent);
  border-radius: 0 8px 8px 0;
}
.detail-row {
  display: flex;
  align-items: flex-start;
  gap: 12px;
}
.detail-icon {
  font-size: 20px;
  width: 24px;
  text-align: center;
  flex-shrink: 0;
}
```

### 海报上的行动按钮

印刷品把行动号召排成标签，配短网址或二维码。二维码尺寸至少约 2cm。

```css
.poster-cta {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 14px 32px;
  background: var(--accent);
  color: #000;
  font-family: var(--font-heading);
  font-size: 16px;
  font-weight: 700;
  letter-spacing: 0.05em;
  text-transform: uppercase;
  text-decoration: none;
  border-radius: 4px;
}
/* Print: a CTA is a label, not a button -- pair it with a short URL or QR code (min ~2cm) */
```

---

## 第 7 步　选择风格变体

### 演唱会或音乐海报

- 用黑色、深紫或藏蓝作深色背景。
- 以高对比度的霓虹色或鲜艳颜色强调重点。
- 艺人姓名字号最大，作为视觉主体。
- 加入做旧或粗粝纹理。
- 用声波、扬声器、黑胶唱片装饰。
- 采用粗窄无衬线字体或展示字体。

### 科技活动或会议

- 采用简洁现代的渐变背景。
- 加入几何形状和抽象图案。
- 演讲者头像放在圆形相框内。
- 用电路纹样、代码片段等科技主题元素装饰。
- 选用简洁的无衬线字体，细节用等宽字体。
- 配色以蓝色、紫色和蓝绿色为主。

### 打折或促销

- 用红、黄、橙等明亮醒目的颜色。
- 将折扣百分比作为最大的元素。
- 加粗“SALE”字样。
- 用“限时”或倒计时营造紧迫感。
- 产品图片保持干净。
- 数字用 Impact 或粗窄字体，详情用简洁的无衬线字体。

### 产品发布

- 以产品图为主体，画幅大、照明好。
- 尽量减少文字，让产品本身传达信息。
- 使用有质感的渐变背景。
- 突出发布日期。
- 在产品周围加柔和微光。
- 字体优雅、疏朗、现代。

### 极简活动

- 单一主色配白色或黑色。
- 大量留白。
- 以字体排版为主，让文字本身构成设计。
- 用细线和几何形状点缀。
- 只留必要信息，省去多余装饰。
- 营造精致的画廊氛围。

### 怀旧或复古活动

- 采用暖色调（#C84B31、#F4E8C1、#2D1B00）。
- 用半色调网点图案。
- 采用衬线或粗衬线字体。
- 背景模仿旧纸纹理。
- 加边框和装饰性分隔线。
- 边缘做旧，呈现粗糙效果。

---

## 第 8 步　添加装饰元素

下列样式依次绘制渐变分隔线、居中文字两侧带线的装饰分隔、内容后方的模糊悬浮形状和内缩边框。印刷时把边框保留在安全边距以内。

```css
/* Gradient rule */
.divider { height: 2px; background: linear-gradient(90deg, transparent, var(--accent), transparent); margin: 24px 0; }
/* Ornamental divider: lines either side of a centered label */
.ornament-divider { display: flex; align-items: center; gap: 16px; }
.ornament-divider::before, .ornament-divider::after { content: ''; flex: 1; height: 1px; background: currentColor; opacity: 0.3; }
/* Blurred floating shapes behind content */
.floating-shape { position: absolute; border-radius: 50%; filter: blur(60px); opacity: 0.2; pointer-events: none; }
/* Inset border frame (keep it inside the safe margin for print) */
.poster-frame { position: absolute; inset: 16px; border: 1px solid rgba(255,255,255,0.15); border-radius: 4px; pointer-events: none; }
```

---

## 质量检查

- [ ] 在远处也能看清主标题，字体大而粗，对比度高。
- [ ] 视觉层次清晰，依次为主标题、副标题、详情、辅助信息。
- [ ] 活动海报包含全部必要信息，说明是什么活动、何时何地举行、如何参加。
- [ ] 背景表达合适的情绪与基调。
- [ ] 已应用本次要求及系列约定中的品牌色和字体。
- [ ] 构图有清晰的组织方式，如 Z 形、焦点、分区或网格。
- [ ] 留白充分，版面没有拥挤感。
- [ ] 装饰增强表达，不与内容争夺注意力。
- [ ] 尺寸符合目标格式，印刷文件含出血并达到目标 DPI。
- [ ] 已打开并检查输出的 PNG，日期、时间、场地、价格和网址逐一准确。
- [ ] 使用代码时已交付自包含的 HTML/CSS。
