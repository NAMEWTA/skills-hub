# React 状态、Hooks 与异步缓存陷阱

## `StrictMode` 与 `useEffect` 循环

- **`StrictMode` 双调 `setState(prev => ...)` 复制副作用**：React 18+ 开发模式下 `StrictMode` 会把函数式状态更新器执行两遍。在 `setRetryCount(prev => { setTimeout(...); return prev + 1; })` 里调度定时器、请求或回调会让副作用跑两次。状态更新器必须 100% 纯函数，同步计数用 `useRef` 维护并在 `setState` 外触发副作用。
- **`Map`/对象依赖自激死循环**：`useEffect` 依赖 `Map` 状态并在内部无条件 `setState(new Map(...))`（即便全为缓存命中），每次生成新引用立刻重触发 `useEffect` 锁死主线程。用 `useRef` 镜像缓存供效应读取，仅在确有新增条目时经 `prev => new Map(prev)` 提交，并加 `cancelled` 卸载标记。
- **路由到 Store 单向同步回弹**：把路由参数同步到 Store 的 `useEffect` 若把目标 Store 状态也放进依赖数组，用户手动切状态（URL 尚未更新）时会立刻触发效应把它弹回旧路由参数。用 `useRef` 记录上次已应用的路由参数，并从依赖数组移除目标 Store 状态。
- **自引用状态依赖与非原始依赖**：在 `useEffect` 内同时读取并修改同一状态（如 `threadContentReady`），或依赖每次渲染新建的数组引用，会形成渲染风暴。将依赖收敛为原始值（如 `messagesLength`、`lastMessageId`）。
- **子组件 `useEffect` 先于父组件运行破坏守卫**：同一 React commit 中子 `useEffect` 早于父 `useEffect` 执行。若子组件在观察到旧数据消失时立刻清除了共享豁免标记（如 `pendingReplacement`），紧接着执行的父级不变量守卫会将其误判为非法丢失并复活旧数据。豁免标记只能在终态事件或 TTL 中清理，绝不在子 `useEffect` 里消费。

## Ref、挂载时机与异步竞态

- **`useRef` + `useEffect(..., [])` 漏绑条件挂载节点**：组件首帧渲染加载态，异步完成后才挂载目标 DOM 时，`ref.current` 在空依赖 `useEffect` 运行时为 `null`，后续赋值不会重跑效应，导致滚轮/拖拽监听永久失效。改用回调 ref + `useState`（`const [el, setEl] = useState(null)`）驱动 `useEffect(..., [el])`。
- **回调 `ref` 无条件 `setState` 死循环**：部分库（如 `react-virtuoso` 的 `scrollerRef`）每次渲染都会拿**同一个 DOM 节点**再调一次回调 ref。无条件 `setEpoch(e => e + 1)` 或 `setEl(node)` 会引发无限渲染饿死列表。回调内必须先做身份守卫：`if (elRef.current === el) return;` 或 `setState(prev => (prev === node ? prev : node))`。
- **异步加载前 `useEffect` 破坏首屏 FOUC 与持久偏好**：
  - 异步配置尚未回来（`settings === undefined`）时，主题 `useEffect` 立即运行并回退默认值，会主动删掉内联启动脚本刚写好的 `data-theme` 属性造成闪屏。必须以 `if (!settingsLoaded) return;` 保护 DOM 写入，并在所有多窗口 HTML 入口的内联脚本中同步完整根属性。
  - 模型能力自动钳制 `useEffect` 若在异步持久化偏好加载完成前触发，且复用了用户修改的 `onChange` 回调，会把钳制后的默认值反向写进数据库覆盖用户保存的设置。给状态写入标注来源（`user` / `automatic` / `persisted`），自动钳制永不落盘也不覆盖后到的持久值。
- **跨 `rAF` 提前消费一次性令牌**：在 `useEffect` 里立刻 `delete window.__pendingSubmit` 再放进两层 `requestAnimationFrame` 执行发送，中途卸载重挂会永久丢掉首条操作。把读取、删除与发送原子放进最终 `rAF` 回调并配存活 ref 守卫。
- **循环调用读 Ref 的单条插入丢数据**：循环调单条插入回调时每次读到的是 React 提交前的旧 `inputRef.current`，后一项覆盖前一项。提供事务型批量插入函数，在局部变量中串行推进文本、令牌与光标后一次性提交。
- **跨路由共享栏卸载与 `key` 滥用**：把持久侧边栏放进单个 `<Route>` 内，或给带状态/队列的布局容器挂 `key={entityId}`，每次切页都会销毁重建 DOM、丢滚动位置并打断未提交副作用。把持久导航提到 `<Routes>` 外；实体切换时在 `useEffect` 里精确重置实体态。乐观项替换为服务端正式记录时，使用持久的逻辑 `slotId` 作 `key`（而非会变的临时 ID），禁止把易变 `isStreaming` 拼进 `key`。

## SWR / 异步缓存与实时流协同

- **关掉 `revalidateIfStale` 却不向缓存写实时事件**：为防止乐观预热被首挂自动重拉覆盖而设 `revalidateIfStale: false` 后，若 WebSocket 增量只写本地 React state 而从未更新 SWR 缓存，切回旧页将永久看到空白或陈旧快照。要么让 WS 同步更新缓存，要么切页时带 `activeIdRef.current === id` 守卫强制刷新（仅豁免活跃乐观握手），并设 `keepPreviousData: false` 防串页。
- **Fetcher 吞掉瞬时错误导致永久加载中**：Fetcher 调用会 `catch` 后返回 `undefined`/`null` 的辅助函数时，SWR 会把 `null` 当作成功响应而不再重试，配合 `revalidateIfStale: false` 永久卡在 Loading。Fetcher 仅对明确领域 404 返回 `null`，其余网络/5xx 异常一律上抛。
- **仅改缓存元数据触发全对象覆盖**：对缓存里未同步 WS 的对象做 `mutate(cur => ({ ...cur, isGenerating }))` 会产生新对象引用，触发下游 `useEffect([swrData])` 用陈旧消息列表覆盖实时流。元数据补丁不得碰活跃实体的列表数组，须经统一合并入口且受用户本地覆写标记保护。
- **其他常见 Hooks 陷阱**：
  - `useCallback` 零依赖或长寿 WS 回调读取开关状态形成陈旧闭包，改用同步更新的 `useRef` 镜像。
  - JS 暂时性死区（TDZ）：在声明 `const fn = useCallback(...)` 之前就被上方 `useEffect` 引用会在初始化报错。
  - 相对时间（「1 分钟前」）不要每行建定时器，改用单一基于 `useSyncExternalStore` 且在 `document.hidden` 时暂停、恢复可见即刻刷新的共享分钟时钟（注意 `jsdom` 单测默认 `document.hidden === true`）；且基于 `messages.length` 的 `useMemo` 会漏掉就地编辑。
  - 在第三方渲染回调（如语法高亮自定义 `renderer`）内无条件 `setState` 会触发同步死循环，应存入 ref 并仅在源码/行数/主题实变时更新。
