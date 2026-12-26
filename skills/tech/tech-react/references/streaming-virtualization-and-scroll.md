# 流式渲染、虚拟列表与滚动控制

## 虚拟列表贴底滚动与防拉扯

- **三窗口守卫区分「重测回退」与「用户上滑」**：在动态高度虚拟列表（`virtua` / `react-virtuoso`）中，流式 Markdown 重测高度会导致 `onScroll` 收到瞬时 `offset < prevOffset`。仅凭 `offset < prevOffset` 会把布局重测误判为用户上滑，而仅凭距离底部像素在 rAF 轮询恢复又会在用户上滑阅读时强行拉回底部。
  - **做法**：用基于 `performance.now()` 的三窗口状态机：
    1. `AUTO_FOLLOW_SCROLL_GUARD_MS`（~250ms）：程序调用 `scrollTo` 后设窗，窗内无近期用户输入时把瞬时 `offset` 减小视为重测修正，维持贴底。
    2. `USER_SCROLL_INPUT_GUARD_MS`（~500ms）：滚轮（`|deltaY| >= 0.5`）、触屏拖拽（`touchmove` 纵向位移 > 8px，**切忌在 `touchstart` 就解除自动滚动**，否则点击按钮/链接全被误判）、或滚动容器自身按键（须校验 `e.target === e.currentTarget`，防子控件冒泡）触发，立即覆盖程序守卫。
    3. `USER_SCROLL_PAUSE_MS`（~1200ms）：用户上滑后阻塞所有自动贴底，直到暂停窗结束或用户主动滚回底部极小容差（≤5px）或点「回到底部」按钮；追加新消息的自动滚动路径同样必须检查该暂停标记。
- **Footer 生长、视口收缩与 `ResizeObserver` 陷阱**：
  - `react-virtuoso` 的 `followOutput` 只响应 `data` 变化，忽略 `Footer` 高度增长与输入框增高导致的 `scroller.clientHeight` 收缩；且防抖后的 `isAtBottom` 在 >120px 尾部挂载时会滞后翻转。在 `[data-testid="virtuoso-item-list"]`、Footer 与 `scroller` 上挂 `ResizeObserver`（布局后、绘制前执行，零跳帧），同步计算 `gapBefore = scrollHeight - scrollTop - clientHeight - effectiveGrowth` 来决定是否贴底。
  - **`ResizeObserver` 观测自身 `min-height` 陷入自盲**：为了防底部锚定列表收缩跳动而给容器设单调 `min-height` 下界时，若把 `ResizeObserver` 挂在**同一个**设了 `min-height` 的元素上，观测到的永远是被锁死的下界，再也测不到内部内容缩回（留下整屏空白）。必须把 `min-height` 设在外层 `bodyRef`、把 `ResizeObserver` 挂在内层自然高度 `contentRef` 上，并将最大空白余量限制在视口 40% 内；活体工具/阶段流优先改为只追加不替换。
  - **`entry.contentRect` 不含 padding/border**：测量外盒高度定位悬浮按钮时，用 `element.getBoundingClientRect().height` 或 `entry.borderBoxSize[0].blockSize`。
  - **短内容不溢出永不触发 `scroll`**：展开/折叠活动区时解除贴底后若等下一次 `scroll` 事件再重武装，短会话（`scrollHeight <= clientHeight`）永远不会发 `scroll` 导致「回到底部」按钮常驻。须在稳定延迟（~700ms）后主动检查 `isScrolledToEnd()` 重武装。
- **虚拟列表切页、跳转与自定义滚动条**：
  - 复用 `VirtualizedMessageList` 时，组件级 `pinDisengagedRef` 会把旧会话的「已上滑」泄漏到新会话；且切入先到 1 条再加载整批历史的会话时不会重新滚底。在 `useLayoutEffect([scrollKey, messages.length])` 中按 `scrollKey` 重置并处理 `1 -> N` 补滚；单条首挂传 `initialItemCount={1}` 且省略 `initialTopMostItemIndex` 避开 50–190ms 闪烁。
  - 跳往历史锚点消息时：按**已加载数据 ID**（非 URL 参数）定列表 key；命令式跳转前同时解除虚拟器内部 pin 锁；目标未就绪前绝不提前消费待跳目标。
  - 外层壳用 `overflow-hidden` 防父容器劫持内层滚动；窗口滚虚拟器（如 `masonic`）不能嵌套在 `h-screen` + `overflow-y-auto` 内，并须跳过首挂 `onRender` 误触发 `loadMore`。
  - 水平滚动虚拟 diff 行宽 `width: 100%` 只等于视口宽，右滚后背景截断，需预计算最长行设内层 `minWidth`，且 `sticky left-0` 行号栏须有**不透明底色层**防文字透出。
  - 动态高度虚拟列表的自定义滚动条拇指用低通滤波（`alpha = 0.28`）消抖，拖拽时与 90ms 静止后即时对齐真实值。

## 流式 Markdown、平滑揭示与 DOM 冲突

- **流式结束切静态模式重播动画**：把 `Streamdown` `mode` 直接绑到 `isStreaming` 会在结束瞬间拆建块级 DOM 重播整段淡入。用 `useRef(isStreaming)` 锁存生命周期（流式产出的保持 `streaming` 模式，历史消息首挂直接 `static` 模式）。
- **流式结束后平滑器拖尾**：`useSmoothStreamContent` 在 `streaming === false` 后继续按 20–50 CPS 慢刷会遮住尾部工具卡并拖死滚动；`!streaming` 立刻 `syncImmediate`；流式平滑切片须做 Markdown 链接边界对齐，避免把 `[text](url)` 截半引发解析器抖动。
- **Rehype 包装 vs React 位置键**：在 rehype/HAST 插件里包 `<span class="fade">` 会因每次增量重解析重建全部节点导致已显示文字反复淡入。改在 React 渲染层用 `Intl.Segmenter` 按稳定位置 `key` 拆分（排除 `code`/`pre`/`svg`/`math`），并在 `useLayoutEffect` 给预挂载块打 `data-pre-mounted` 跳过动画。
- **`components` 覆盖剥离内置样式与列表标号折行**：`Streamdown` / `react-markdown` 对 `components` 做全量替换而非合并类名。把 `li`、`h1`–`h6`、`blockquote` 替换成裸标签会剥掉 `li` 的 `[&>p]:inline`，配合 `list-style-position: inside` 让松散列表（含空行）的 `<p>` 掉到 `1.` 标号的下一行！仅覆写无样式的 `p`，其他标签留给库默认实现。
- **直接 DOM 改写撞毁 React `removeChild`**：在流式 React 容器内跑 `twemoji.parse` + `MutationObserver` 把文本节点替换成 `<img>`，下一次流式调和必抛 `NotFoundError: removeChild`。流式期间暂停外部 DOM 改写器或直接以 React 元素渲染；流式代码预览期先用原生 `<pre>`，完成后再切高亮，diff 行高亮须保留 `(source, originalLineIndex)` 索引全文件 Shiki 分词结果而非单行孤立分词。
- **流式自动展开吞掉用户折叠**：在 `useEffect([isStreaming, parts])` 无条件 `setIsOpen(true)` 会把用户手动收起的卡片在下一块立刻弹开；记录 `userCollapsedRef` 直到 `!isStreaming` 才复位。

## 流式主线程饱和与布局漂移（CLS）检查表

流式高速输出（200+ delta/s）或滚动大历史出现 >100ms 长任务与大幅 `scrollTop` 修正时，逐项核查：

1. **CSS 样式重算风暴**：给流式频繁更新宽度/位置的指示器加 `transition-all` 会每帧重启几十条 CSS 过渡；高频变异子树上用 `:has(...)` 会触发整棵子树样式失效。改量化尺寸、去过渡、用简单选择器。
2. **React 120Hz 全树重算**：流式提交节流到 ≥40ms（~25Hz），大 `messages` 派生改 `WeakMap` 按消息缓存，备忘 `Context` 的 `value` 与零参 `t(key)`，稳定 `<Layout>` `children`。
3. **第三方挂载同步重排**：`@radix-ui/react-collapsible` 的 `CollapsibleContent` 在 `useLayoutEffect` 每次挂载调用 `getBoundingClientRect()`（虚拟滚动中单次阻塞 230–300ms）；遥测库（如 `posthog-js`）的 `ScrollManager` 会在捕获阶段每次 `scroll` 读 `scrollHeight`（需 `disable_scroll_properties: true`）。
4. **内联大 Base64 `<img>` 与卸载期动态加载重引擎**：兆字节 `data:;base64` 图片每挂一次都在主线程同步解码并引发 100ms+ GC，改 LRU `Blob` URL + `decoding="async"`，并直接从 Base64 头字节同步解析 PNG/JPEG/GIF/WebP 宽高预留 `aspect-ratio` 消除 CLS；重型音频/图引擎仅在点击播放时懒加载，卸载 `stop()` 若未初始化必须直接短路（勿在卸载时 `import(...)`！）。
5. **挂载后行高突变**：自动展开态在 `useState(() => ...)` 计算初值（勿在 `useEffect` 翻转）；普通文本与高亮代码空行统一用 `&nbsp;` 对齐行高；虚拟列表侧边栏只为当前已挂载可见行拉取附加统计，严禁全表轮询；拖拽改宽直接操作 `ref.style.width` 并暂停 CSS 过渡，`mouseup` 时提交一次 state。
