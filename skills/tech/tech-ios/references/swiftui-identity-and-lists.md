# SwiftUI 身份、列表与观察陷阱

## SwiftUI `List` 懒加载静默失效

`List` 只有在能静态推断「1 个 `ForEach` 元素 = 1 行且为固定静态视图类型」时才保持懒加载。以下任一写法都会让 2,000 行列表瞬间构造约 4,000 次行视图（额外吃掉数十 MB 内存，单次更新卡顿数百毫秒）：

- 在 `ForEach` 内或 `Group` 内直接使用 `if` / `switch` 返回不同行视图。
- 把 `if` / `switch` 放进自定义 `struct MyRow: View`——`List` 会穿透自定义 `View` 看到分支，依然退化为全量构建。
- 给 `ForEach` 行视图额外附加 `.id(...)`（`ScrollViewReader.scrollTo` 已直接识别 `ForEach` ID，无需再挂 `.id()`）。
- 单个 `ForEach` 元素产出多行或可变行数（如嵌套子列表）。

**正确做法**：将分组头、父行、子行、折叠行拍平为单一一维行模型数组（1 元素 = 1 行）；异构分支包在 `HStack` / `ZStack` 或 `.equatable()` 内部单元中；用构造计数单元测试给行实例化设上限。

## `.equatable()` 与行特征修饰符顺序

- **静默丢失行特征**：SwiftUI `List` 只读取每个 `ForEach` 最外层视图上的 `.listRowBackground`、`.listRowInsets`、`.listRowSeparator`、`.swipeActions`、`.listItemTint`、`.selectionDisabled`。把它们包进 `.equatable()`、`AnyView` 或自定义包装视图内，会被静默丢弃（深色模式下回退到纯黑背景且左滑操作消失）。
  - **做法**：只把昂贵的行内容与 `.contextMenu` 放进 `.equatable()`，所有 `listRow*` 和 `.swipeActions` 留在 `.equatable()` 外层。
- **陈旧闭包陷阱**：给含闭包的视图实现 `Equatable` 并在 `==` 中跳过闭包比较时，SwiftUI 会保留旧视图实例及其捕获过时状态的旧闭包。应先将回调放入稳定的引用容器并原地更新闭包，再让视图遵循 `Equatable`。
- **`Binding` 比较失效**：在 `Equatable.==` 里写 `lhs.binding.wrappedValue == rhs.binding.wrappedValue` 时，两侧读到的都是底层 `@State` 的当前最新值，永远返回 `true` 并吞掉合法刷新。应同时传入不可变值快照参与 `==` 比较。

## `@Observable` 与视图重算放大

- **写相同值与数组单元素修改仍会广播**：给 `@Observable` 属性或数组元素赋相同值、调用 `Set.remove(absent)`、把空数组重新赋值为 `[]`，都会触发观察者全量重算。写前先比较 `old != new`；流式更新仅改时间戳而不改变排序时，先缓存在非观察字典中，等顺序变化或回合结束再合并。
- **在父视图 `body` 里创建 `$observable.prop`**：写 `Child(val: $nav.tab)` 或 `Binding(get:set:)` 会立即在父视图 `body` 中读取属性，把整个父页面注册为订阅者。应直接把 `@Observable` 对象传给轻量包装子视图，由子视图内部创建 `$nav.tab`。
- **在页面 `body` 扫描全局列表**：读取会遍历全量数组的 computed property 或 `.onChange(of: list.map(\.id))`，会让详情页和被覆盖的根列表随任意无关项更新而整页重算。用基于 `withObservationTracking` 的 `ObservedSelector` / `ObservedMemo` 仅在投影后的 `Equatable` 结果变化时通知视图。
- **被压在导航栈底的列表仍在订阅**：`NavigationStack` 压栈后的底层列表依然保持挂载并响应实时快照，且订阅藏在三处：列表 `body`、`ForEach` 行调用的全局辅助方法、以及已关闭弹窗修饰符上的 `.onChange`。根据导航路径（而非 `onDisappear`，多步跳转会漏）冻结底层快照，把冻结快照显式传给行辅助方法，并仅在弹窗打开时订阅其 `.onChange`。
- **非 `Equatable` 环境闭包与根视图 `@Environment(\.dismiss)`**：把裸闭包放进 `EnvironmentValues` 会让每次环境变动都触发全量重算；在页面根读 `@Environment(\.dismiss)` 会在 push/pop 时下发新 `DismissAction` 导致整页重算。将环境动作包进按 ID 比较的 `Equatable` 结构体（实现 `callAsFunction`），把 `@Environment(\.dismiss)` 下沉到叶子返回按钮。
- **其他高频重算源**：
  - `onGeometryChange` 读到的动画中坐标（如导航标题 X）存入页面 `@State` 会在转场期间每帧重建整页；把尺寸/坐标直接推给目标控制器或叶子视图。
  - 初始测量宽度 `@State` 设为 `0` 会导致首次打开必然双遍布局，应使用上次已知宽度初始化。
  - `navigationDestination` 每次路径变化都会重建目标结构体；若其内部声明非 `Equatable` 默认值（如 `@State var box = MyClass()`），SwiftUI 会判定不等并重算正在退出的页面。用只含 ID 的轻量壳结构体包裹目标页。
  - 切换容器（如自建 Tab 容器）不要保存 `@ViewBuilder` 闭包并在每次刷新时重新调用，应在 `init` 中构建稳定子视图；若用缓存 `AnyView`，每次 `body` 仍须在快路径读取输入快照并同步响应 `withObservationTracking`（避免包进异步 `Task` 破坏 `withAnimation`）。

## `@AppStorage` 与 `UserDefaults` 风暴

- **无内存缓存 + 全局无键广播**：SwiftUI `@AppStorage` 每次读取 `body` 都直穿透 `UserDefaults`/`CFPreferences`，且监听不带键名的 `UserDefaults.didChangeNotification`。只要向 `UserDefaults` 写入任意一个键（如草稿自动保存、已读回执），内存中所有声明 `@AppStorage` 的页面（含被覆盖的列表页）都会全部重建，且写后紧跟的读会落入 `CFPreferences` 慢路径。
- **正确做法**：用内存缓存且按具体键新旧值比对的 `@Observable` 设置存储或同名自定义 `@AppStorage` 替代；高频只读标记启动时一次性读入内存；切页记录等非关键偏好推迟到退后台时写盘。
- **反例警示**：消除全局重建后，原本在 `body` 里直接读 `UserDefaults` 却未显式订阅的视图会立刻停止刷新（过去只是靠无关写入顺带刷新的）。上线前必须审计所有直接读 `UserDefaults` 的视图并补齐显式按需订阅。

## 结构身份破坏与无意重建

- **`ViewModifier` 内的 `if/else` 销毁子树**：在 `ViewModifier.body` 中写 `if enabled { content.onTapGesture(...) } else { content }` 会生成 `_ConditionalContent`，条件从 `false` 翻 `true` 时销毁并重建整个被包裹的 `WKWebView` / 视频 / 复杂子树。动态开关放进手势闭包内部，或使用 `.disabled`/`.allowsHitTesting` 等非结构性修饰符。
- **工具栏关闭菜单仍急切构造**：SwiftUI `.toolbar` 内的 `Menu` 在每次导航 push/pop 时都会急切构造全部菜单项并重复查找 `CUICatalog`（120 项即带来 20–27ms 卡顿）；`UIDeferredMenuElement` 虽延后构造，但会在首帧弹出空白菜单盒再闪入内容。若菜单项随数据增长，改为包装 `UIButton` 在 `contextMenuInteraction(_:configurationForMenuAtLocation:)` 中同步按需生成，并预解析复用共享系统图标。
- **隐藏导航栏仍会测量**：`.toolbar(.hidden, for: .navigationBar)` 下，挂在页面上的 `.toolbar` 与标题视图依然会被构造和测量；使用自定义顶栏时条件省略系统 `.toolbar` 定义。
- **`Menu` / `Picker` 彩色图标变纯色**：`Menu`/`Picker` 中的 `Label(title, image:)` 默认使用模板渲染，把彩色徽标染成单色块；在 Asset Catalog 中为菜单专用 `.imageset` 显式声明 `"template-rendering-intent": "original"` 并配暗色变体。
- **`.swipeActions` 破坏性按钮变灰**：外层存在 `.tint(accent)` 时，`Button(..., role: .destructive)` 会继承外层 tint 而不再是红色；在每个破坏性按钮上显式声明 `.tint(.red)`（或语义破坏色）。
- **`.listStyle(.plain)` 最小行高**：默认强制 44pt 最小行高并垂直居中自定义表头；显式设置 `.environment(\.defaultMinListRowHeight, 0)`。
