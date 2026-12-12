# 动效与交互：仪表盘上哪些元素该动，为什么

这项研究考察了 [marked.dev](https://marked.dev/explore?tag=data) 上的动效参考（2026 年 12 月 3 日）。收录所有带 Data 标签的作品（36 份），再加入带 Chart、Table、Counter、Timeline、Status 或 Dashboard 标签且尚未计入的作品（68 份），共 104 份。每份都是署有创作者姓名的真实界面短视频。研究者逐一查看一帧画面并阅读说明。下文的计数表示“采用该做法的作品数 / 104”。

仪表盘需要悬停、实时数字、下钻、面板、批量操作或任何动画时，以及评审要回答“用起来舒服吗”时，使用本文件。静态规则仍优先。动效不能让问题从第一眼的视野里消失，不能让数值不一致，也不能多加一句话。

## 规则：动效必须有用途

仪表盘上的每个动作都要完成以下三件事之一。其余都是装饰，对需要持续监看的屏幕来说，装饰就是干扰。

1. **显示指向的对象**。悬停的柱子亮起，它的值取代主数字，图例标签填亮对应的圆弧。
2. **显示数值变化**。数字滚动到新值，状态图标改变形状，新行带着淡色出现，再逐渐恢复正常。
3. **显示内容去了哪里**。点击柱子打开对应表格，点击行在列表旁打开面板，勾选行后出现批量操作栏。

由此可得以下规则。

- **第一眼就能看清，无须等待。** 加载时所有数字已经是最终值。数字不从小到大递增，柱子不从零长起，图表不逐步绘出。只对加载之后发生的变化加动画，例如实时数据、筛选或用户操作。加载时数字递增还会破坏截图 QA，截图可能恰好截到中间值。
- **没有变化就保持静止**（将“克制”这一核心关键词用于时间维度）。界面稳定后，不循环、不闪动、不扫光，唯一例外是“Live”旁的呼吸圆点。
- **平滑变形，避免重绘。** 筛选条件或范围改变后，让每根柱、每条线从旧值过渡到新值，使人看清变化。清空图表再从零绘制，反而掩盖了图表本应展示的对比。
- **切实支持减少动态效果设置。** 启用 `prefers-reduced-motion: reduce`（Web）或“减弱动态效果”（Apple）时，所有动作都改为瞬间完成或短暂淡入淡出。读者需要的信息不能只靠动效传达。

## 时长

| 动效 | 时长 | 缓动 |
|---|---|---|
| 悬停高亮、选中填色、图例标签 | 120–150 ms | ease-out |
| 工具提示 | 立即出现（100 ms 淡入），在柱子间移动时无延迟 | ease-out |
| 滑动查看时的主数字 | 瞬间切换，不做计数动画 | 无 |
| 数字变化（实时或操作后） | 滚动 300–500 ms | ease-out |
| 筛选条件或范围变化后的图表变形 | 300–450 ms | ease-in-out |
| 状态图标改变形状 | 180–240 ms | ease-in-out |
| 在列表旁打开面板或抽屉 | 240–320 ms | `cubic-bezier(.2,.8,.2,1)` |
| 批量操作栏进出 | 180–220 ms，滑动 8–12 px 并淡入淡出 | 进入用 ease-out，退出用 ease-in |
| 新行带底色出现，再淡回正常样式 | 1.2–1.5 s | 线性淡出 |

数据不要使用弹簧过冲或回弹效果。柱子超过实际高度时，哪怕只有一瞬，也显示了错误的数值。

## 值得借鉴的模式

| 模式 | 数量 | 创作者 |
|---|---|---|
| 悬停时标记亮起，其余保持浅色，显示该项数值或明细 | 10/104 | M A L、Lorenzo Cabra、Flo、Akash、Babayanski、Jubayer |
| 数字在原位变化，包括实时跳动、滚动和计数 | 8/104 | Noe、Chloé、Noah、Maksym Kunytsia、Maxim Kuznetsov |
| 每个标记都能打开它概括的内容（柱子 → 表格、单元格 → 详情、行 → 面板） | 6/104 | Noe、Jubayer、Moyò、Charles Postiaux |
| 总量与上限并列，配按类别分段的条形（“175.6K of 200K”） | 5/104 | Lorenzo Cabra、Flo、Maxim Kuznetsov、keshav、sucodee |
| 形状和颜色共同表达状态，状态间平滑变形 | 3/104 | pablo、Kevin、Noe |
| 用计时步骤显示一次运行，再收拢成时长条和总耗时 | 3/104 | Charles Postiaux、Elia、Zafar Ismatullaev |
| 勾选行后出现悬浮批量操作栏 | 3/104 | Max Podgorski、Kishor、Jubayer |
| 一张图提供多种视图（折线 ↔ 柱状，圆环 ↔ 条形 ↔ 矩形树图） | 2/104 | Akash、sucodee |
| 在绘画、照片或毛皮背景上展示（按画面统计） | 18+/104 | rico、Akanksha、BOB、Bakers Studio、Samina Rehman |

计数依据各作品的标签、说明和一帧画面，一份作品可以同时展示多个模式。样本中点赞最多的有带运行中和已完成卡片的智能体树（Flo，3.8k）、逐步填满存储条的磁盘扫描器（keshav，3.3k）、智能体运行卡片（Elia，2.4k）、动态状态图标（Kevin，1.1k）和支出圆环（Lorenzo Cabra，897）。解释状态变化的动效比装饰更受欢迎。

### 1. 滑动查看主数字

卡片在低调的柱状图上方显示总量。悬停在某根柱子上时将它点亮，其余柱子进一步变淡，**卡片主数字和标签切换到该柱的数值和日期**。移出图表后恢复总量。（M A L 的现金流与资产卡片、Akash、配有明细工具提示的 Babayanski。）

- 标签与数字一起切换（“5 月 12 日”替换“总现金流”），避免把单日值误当作总量。
- 瞬间切换，只有柱子高亮渐变。
- 方向键以相同方式移动选中项，主数字区域设置 `aria-live="polite"`。
- 在触屏上按住并拖动以滑动查看，抬起手指恢复总量。

### 2. 明细放在工具提示中

悬停在某天的柱子上，显示当天的构成。先列出主要贡献项及占比，最后列“其他”（Flo 的用量图按工具拆分单日用量，Charles Postiaux 的财务聊天用图表作答，工具提示可展开到交易记录）。图表始终只有一个系列，按需展示堆叠明细。最多五行，按大小排序，颜色与图例一致。

### 3. 图例就是控件

在 Lorenzo Cabra 的支出圆环中（897 赞，Data 类作品中最高），悬停在类别图标上会填亮对应的圆弧，并将中央总额换为该类别的支出。遵守以下规则，避免误导。

- 图例标签、圆弧和中央数字一起变化，其他圆弧变灰，仍然可见。
- 中央标明展示的内容（“食品 · $612”），指针离开后恢复总额。
- 仅当整体由不超过五个部分构成，且各部分本身比精确大小更重要时才用圆环。其余情况用分段条（components.md），交互相同。

### 4. 带上限的计量条

用大号数字显示当前值，后面弱化显示上限（“175.6K of 200K”），配一根按类别着色的分段条，下方放标签式图例，并**把操作放在计量条上**（“压缩”“清理”“升级”）。可见于上下文窗口（Lorenzo Cabra、Flo）、Token 仪表盘（Maxim Kuznetsov）和磁盘扫描器（keshav、sucodee）。配额、存储空间、预算、速率限制、席位等有硬性上限的项目都适用这种目标卡片（components.md）。

- 默认不用暖色，超过警戒线才切换为暖色（产品没有自定阈值时用 80%）。
- 计量条实时填充时，数字滚动，分段原位增长。扫描结束后就停下来。

### 5. 保持数位稳定

- 所有可能变化的数字都用**等宽数字**。使用比例数字的时钟或计数器每跳一次都可能改变宽度，导致整行抖动（Chloé 的 TabularTimer 并排展示两种效果，一条 CSS 属性就能解决）。
- **滚动，避免闪烁**。数值变化时，每一位都原位滑到新值（Noah 的定价卡从 20 滚到 16，Maksym Kunytsia 的标尺随着金额移动而滚动显示费用）。
- **绝不显示超出实际的金额。** 简写或取整的余额向零截断。$1,299.99 显示为“$1.2K”，不能写成“$1.3K”（Noe 的“The living balance”展示了舍入或截断，以及金额变化时保持数位稳定的方法）。仍要在工具提示中给出精确值。

### 6. 每个信号都能打开详情

Noe 的事件日志“按一个系统构建”。点击事件开始数量柱，打开按当天筛选的严重程度表。Jubayer 的 cohort 网格能放大高亮的单元格。仪表盘上的图表是详情索引。

- 点击柱子、单元格或分段即可筛选下方表格（或打开表格），筛选条件以可移除的标签显示。
- URL 保留筛选条件，方便分享视图，后退按钮可撤销筛选。
- 点击一行在列表上方打开侧面板（Moyò 的转账单、Noe 的日历事件）。关闭后回到相同的滚动位置和选中项。

### 7. 让人看得见变化，又不打扰阅读

- 新行从顶部滑入，带有浅淡的实体色，在约 1.5 秒内淡回正常样式（Max Podgorski 逐条添加记录的动态流、Elia 的实时访客流）。
- **保持指针下的顺序稳定。** 用户悬停在排名列表或表格上，或焦点位于其中时，新数据先排队（顶部显示“新增 3 条”胶囊），不要打乱用户正在阅读的行。
- 状态变化时，项目在原位改变颜色和形状（Noe 的日历块随状态变色）。等用户移开视线或重新加载后再移到另一组。

### 8. 用形状和颜色共同表示状态

pablo 的状态指示器和 Kevin 的状态菜单为各状态设置独立形状。旋转圆弧表示运行中，空心圆环表示空闲，实心对勾表示已完成，虚线圆表示待办。图标在约 200 ms 内完成变形。色盲读者或查看灰度截图的人仍能区分各状态，绝不单靠红绿传达含义（SKILL.md 中“颜色跟随实体”规则）。

### 9. 运行过程收拢成摘要

Charles Postiaux 的部署日志（624 赞）在运行中显示每一步的时间戳和耗时，随后将整次运行收拢为一根分段条，末尾显示“Live”和总耗时。Elia 的智能体运行卡片用计时器和分段进度条实现同样效果。它的静态形式就是 components.md 中的追踪瀑布图。

### 10. 批量操作栏

勾选一行后，悬浮栏从底边滑入，显示数量和操作（“已选 3 项 · 批准 · 导出 · ✕”）。取消勾选最后一行时收起（Max Podgorski、Kishor 的算力目录、Jubayer 的批量批准）。它悬浮在表格上方，不挤动布局，按 Escape 清除选择。

### 11. 原位切换视图

用分段开关（折线 | 柱状）将同一份数据平滑变为另一种形式，保留坐标轴和范围，无须重新加载（Akash 的“一张图，多种视图”）。sucodee 的磁盘卡片把同一数据集绘制成圆环图、条形图和矩形树图。只有第二种视图能回答不同问题（趋势与比较）时才提供，避免单纯切换样式。

## 避免这些做法

- **页面加载时数字递增、柱子长出**。读者第一眼还要等动画结束（见前文规则）。
- **数据上的光晕、粒子和流光**。例如股价后的亮面波纹、发光粒子填充、沿屏幕四周移动的光晕（George、sucodee）。支付流程中的一次确认可以用，在整天监看的屏幕上却会干扰阅读。
- **永不结束的处理中高光**。Noman 的 AI 电子表格（906 赞）在生成时发光，数据行一出现就停止。借鉴高光效果时也要学会及时停止。
- **脉动的 KPI 和循环迷你趋势图**。数字没有变化就保持静止。
- **绘画、照片和毛皮背景**（18+/104）。它们是帖子的展示外框，不属于产品。与 inspiration.md 中概念图的结论相同，学习制作技巧，略过背景。

## 代码（Web）

```css
/* 所有可能变化的数字 */
.tnum { font-variant-numeric: tabular-nums; }

/* 整个页面共用一个开关 */
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after { transition-duration: 1ms !important; animation: none !important; }
}
```

```tsx
// 滑动查看主数字。悬停柱子的数值和日期替换总量，移开后恢复。
const [i, setI] = useState<number | null>(null);
const shown = i === null ? { label: 'Total cash flow', value: total } : { label: fmtDay(days[i].d), value: days[i].v };
<div aria-live="polite"><p className="text-[13px] text-muted">{shown.label}</p>
  <p className="tnum text-[28px] font-medium">{money.format(shown.value)}</p></div>
<div className="flex h-40 items-end gap-1" onPointerLeave={() => setI(null)}>
  {days.map((d, k) => (
    <button key={d.d} aria-label={`${fmtDay(d.d)}, ${money.format(d.v)}`} onPointerEnter={() => setI(k)} onFocus={() => setI(k)}
      className={`flex-1 rounded-t-[3px] transition-colors duration-150 ${i === k ? 'bg-money' : i === null ? 'bg-money/35' : 'bg-money/15'}`}
      style={{ height: `${(d.v / max) * 100}%` }} />
  ))}
</div>
```

```tsx
// 滚动数字。每位数字都是纵排的 0–9，移动到相应值。仅用于加载后的变化。
function Rolling({ text }: { text: string }) {          // 传入格式化后的字符串，例如 money.format(v)
  return <span className="tnum inline-flex overflow-hidden" aria-label={text}>
    {[...text].map((c, k) => /\d/.test(c)
      ? <span key={k} aria-hidden className="inline-block h-[1lh] overflow-hidden"><span className="flex flex-col transition-transform duration-[400ms] ease-out"
          style={{ transform: `translateY(${-Number(c)}lh)` }}>{'0123456789'.split('').map(n => <span key={n}>{n}</span>)}</span></span>
      : <span key={k} aria-hidden>{c}</span>)}
  </span>;
}
```

```ts
// 简写金额不能超出实际值，$1,299.99 → "$1.2K"。
const compactMoney = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', notation: 'compact',
  minimumFractionDigits: 0, maximumFractionDigits: 1, roundingMode: 'trunc' });
```

图表变形时，以日期作为每个柱子元素的键，避免用索引。这样切换范围时同一根柱子的高度会平滑过渡，元素得以保留。Recharts 和 ECharts 中将 `animationDuration` 设为约 400 ms，开启 `isAnimationActive` / `animation` 并关闭首次渲染动画，即可实现这一效果。

## 代码（SwiftUI）

- 在 `withAnimation(.easeOut(duration: 0.4))` 中使用 `Text(value, format: .currency(code: "USD")).monospacedDigit().contentTransition(.numericText(value: value))`，即可让变化的数字滚动。
- 滑动查看时，`.chartXSelection(value: $selectedDay)`（iOS 17、macOS 14）像 Web 代码一样驱动主数字，值为 nil 时恢复总量。
- `@Environment(\.accessibilityReduceMotion)` 为 true 时，动画传入 `nil`。
- 状态形状用 `Image(systemName:)` 配合 `.contentTransition(.symbolEffect(.replace))` 在状态间变形。

## QA

在截图流程（qa.md）中增加以下画面：滑动查看到一半（主数字显示单日值而非总量）、批量操作栏打开、面板覆盖在列表上、页面开启减少动态效果。检查加载时不会截到动画中途。页面刚稳定就截第一张图，此时每个数字都必须已经是最终值。
