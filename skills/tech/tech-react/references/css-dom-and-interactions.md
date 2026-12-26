# CSS 层叠、浏览器 DOM 与交互事件陷阱

## CSS 层叠、裁剪与包含块

- **CSS Cascade Layers `@layer` `!important` 优先级反转**：在 `@layer` 规范下，`!important` 会**反转**层级顺序——**层内的 `!important` 击败未分层的 `!important`**，且越早声明的层越强。未分层的主题覆盖 `border-radius: 0 !important` 永远赢不了 Tailwind `@layer components`/`@layer utilities` 里的 `!important`。须放进最早声明的层（如 `@layer theme`）或在原层用 `:not([data-theme=...])` 豁免。
- **`animation-fill-mode: forwards/both` 永久锁死样式**：在 `100%` 关键帧里写出静止态属性（如 `box-shadow: 0 0 0 transparent`）且带 `forwards`/`both` 时，动画级联源高于普通样式表，动画结束后会永久盖掉主题或 hover 的 `box-shadow`。静止态属性应从 `100%` 关键帧中省略，让控制权自然退回常规级联。
- **`body { overflow: hidden }` 传播到视口不裁圆角**：当 `<html>` 为 `overflow: visible` 时，`<body>` 的 `overflow: hidden` 会传播到视口而不会裁剪 `<body>` 自身的 `border-radius`（且多个子层各画圆角会产生锯齿杂边）。用 `clip-path: inset(0 round ...)` 单一主控裁剪，并在需要与原生毛玻璃协调时避免重叠圆角层。
- **隐式包含块突变**：
  - 删除 `backdrop-filter`（以及 `transform`、`filter`、`perspective`、`contain`）会瞬间取消它为 `position: absolute` / `position: fixed` 后代建立的包含块，导致绝对定位按钮漂移或 `fixed` 窗口按钮被内层变换劫持。删除前核对后代定位并补 `position: relative`；全窗 `fixed` 控件挂到无 `transform` 的根节点或 `createPortal(..., document.body)`。
  - 同一元素同时设 `filter: blur()` 与 `backdrop-filter` 会破坏背景毛玻璃采样；把 `filter` 移到子元素，且不要给不透明背景加无意义的 `backdrop-blur`。
- **兄弟层叠上下文墙**：`z-[9999]` 无法突破先于兄弟节点结束的父级层叠上下文（如 `relative z-10`、`opacity < 1`、`isolation: isolate`）。跨栏浮层与全屏遮罩一律 `createPortal(node, document.body)`；不要用 `opacity: 0` 假装隐藏却留节点截获点击，配 `transitionEnd: { visibility: 'hidden' }` 并在退场后卸载。
- **Tailwind 隐性失效**：
  - 父级 `[&>*]:pointer-events-auto` 任意变体在级联中会静默击败子元素的 `.pointer-events-none`，须改内联样式或缩小父选择器范围。
  - Tailwind JIT 会**静默丢弃三项 `calc()` 任意值类**（如 `rounded-[calc(1.375rem+0.5rem+2px)]` 零报错却不生成任何 CSS），应先合并为两项 rem 表达式。
  - 全局 `!important` 密度规则会拉扁固定正方形图标按钮，须对 `[data-button-size^='icon-']` 显式豁免。
  - 避免宽泛 `:has(> .child)` 误中方形外层容器，改用精确 `data-slot` 选择器。

## Flexbox、跨平台滚动条与排版裁剪

- **Flex `min-height: auto` / `min-width: auto` 溢出**：
  - Flex 列中的 `<ScrollArea className="flex-1">` 缺 `min-h-0` 无法缩到小于内容高度，永远滚不动。
  - Flex 行中的 `<input className="flex-1">` 及每个中间包裹层缺 `min-w-0` 会按固有宽度把按钮或输入挤出窄容器；配合 `@container` + `flex-wrap` 在窄宽下换行。
  - `align-self: flex-start` 包裹层自身也须声明 `max-width: 100%`，子元素的 `max-width: 100%` 才生效。
- **Windows 经典滚动条与 CJK 断字**：
  - `scrollbar-none` / `scrollbar-hide` 若未在全局 CSS 实际定义（`scrollbar-width: none` + `::-webkit-scrollbar { display: none }`），在 macOS 覆层滚动条下完全隐身，到 Windows 立刻在 32px 顶栏里挤出 8px 横向滚动条，按规范 `overflow-x: auto` 还会迫使 `overflow-y: visible` 计算成 `auto` 再长出第二条竖向滚动条！固定高标签栏改用 `overflow-hidden` + 共用同一渲染函数的隐形探测探针 + 溢出折叠菜单（或显式加 `overflow-y-hidden` + 竖向滚轮映射横滚），宽窄模式切换加 ~24px 滞回带防震荡。
  - CJK 字符可在任意两字之间换行，工具栏里不希望折行的控件必须统加 `shrink-0 whitespace-nowrap`。
- **`line-clamp` + 竖向 `padding` 露半行字**：`overflow: hidden` 裁在 padding box，给带 `py-*` 的元素直接加 `line-clamp-4` 会在省略号下方露出第 5 行上半截。把 `padding` 放外层、`line-clamp-*` 放无内边距内层 `<span>`。
- **焦点环被 `overflow` 裁扁**：`overflow-hidden` 或 `overflow-y-auto overflow-x-hidden` 会在边界切掉 3px `focus-visible` 外框；用对称内边距与负外边距（`p-1 -m-1`，右侧留滚动条槽）扩大裁剪盒而不改变外部布局。
- **其他排版/画布陷阱**：
  - CSS `aspect-ratio` 为 `width / height`（写反会颠倒横竖图）；CSS `columns` 按列优先排列，按时间序展示用 `grid`。
  - 125% 分数缩放下相邻行内背景出现亚像素细缝，将行高对齐设备像素、用 `inline-block` 并监听 `matchMedia` DPR 变化。
  - `<canvas>` 切忌写死 `width`/`height` 属性再靠 CSS 拉伸，须在绘制前与 `ResizeObserver` 中按 `getBoundingClientRect() * devicePixelRatio` 同步像素缓冲并调用 `ctx.setTransform(dpr, 0, 0, dpr, 0, 0)`。
  - 精确代码文本高亮坐标不要靠隐藏 `<span>` + `lineIndex * lineHeight`（遇连字、软换行即错位），用 `TreeWalker(SHOW_TEXT)` + `Range.getClientRects()` 按视觉行合并。

## 指针、焦点、弹层与输入交互

- **W3C Pointer Events：`pointerdown` 调 `preventDefault()` 杀死全部鼠标事件**：在捕获阶段对 `pointerdown` 调用 `e.preventDefault()` 会让浏览器抑制后续全部 `mousedown`/`mousemove`/`mouseup` 兼容事件，人工鼠标拖拽彻底失灵（直接派发合成 `MouseEvent` 的单测却测不出来）。只调 `stopPropagation()` 或全程改用 Pointer Events + `setPointerCapture`；并在捕获阶段拦截 `dragstart`、`selectstart` 防图片/链接劫持拖拽。用 CDP `Input.dispatchMouseEvent` 验证。
- **输入框镜像高亮覆盖层错位**：把镜像层高亮词标成 `inline-block` 会整块换行，立刻与底层按空格换行的 `<textarea>` 脱节。必须用 `display: inline` + `box-decoration-break: clone`。
- **弹层焦点、Escape 与点击穿透**：
  - 向上展开的 Popover 底边固定、顶边随内容高度上下跳动；把标签栏放顶边会在切短页时把按钮从鼠标下抽走触发 `mouseleave` 误关，应放固定底边并锁定常量高度避免重排闪烁。
  - 展开面板后立刻出现按钮在静止鼠标下，手部 1–2px 微抖会瞬间触发一次 `pointermove`；防误触护盾须要求欧氏位移 ≥24px 且设短超时（如 150ms），因为 `pointer-events: none` 同时也会让 CSS `:hover` 失效！
  - `document.activeElement === document.body` 无法区分「弹窗正在打开过渡」与「用户点击空白背景」，直接查询真实打开的弹层选择器（`[data-radix-popper-content-wrapper]` 等）。
  - 窗口级 `Escape` 监听先检查是否存在打开的嵌套 Popover 再关闭父弹窗；在持续打开的托盘弹窗里执行插入操作时提供 `focus: false` 选项防 `setTimeout(() => focus())` 触发 `focus-outside` 误关弹窗。
  - Sonner 等 Toast 关闭时会把焦点还给之前失焦的元素，抢走你刚 `focus()` 的输入框；在 Toast 按钮 `onClick` 开头先调 `event.currentTarget.blur()`。
  - 悬停瞄准菜单用可重置静止驻留计时器（~90ms）替代脆弱的 `movementX/Y` 速度向量，且相邻兄弟 DOM 的 `mousemove` 须取消卡片 `mouseleave` 启动的关闭计时器。
  - 可点击卡片内嵌删除按钮须在子按钮 `stopPropagation()` 并在父 `onKeyDown` 检查 `e.target === e.currentTarget`；`<input type="number">` 的 `onWheel` 仅在 `document.activeElement === input` 时 `preventDefault()`，否则会截死整个页面滚轮。
- **国际化输入与正则**：
  - 命令/提及前缀解析不要写死 `/^([a-zA-Z_-]+):/`，需同时支持半角 `:` 与全角 `：`，索引本地化 UI 标签，含空格的未知前缀退回普通搜索；动态构造 `new RegExp` 先转义元字符；多行粘贴文本按 `/\r?\n/` 拆分兼容 Windows CRLF。
  - 嵌套 hash 路由片段拼 `#id` 会被编码成 `%23id`，跨项深链改用查询参数 `?message=...`。
