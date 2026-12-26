# UIKit 布局、键盘、弹窗与导航陷阱

## `LazyVStack` 空白视口与 `UICollectionView` 迁移

- **混合容器重叠**：在外层 `VStack` 内把历史消息放 `LazyVStack`、最新消息放同级 `ZStack`，键盘变化时 `LazyVStack` 上报高度滞后于真实绘制帧，导致新消息压在上一条之上。所有消息行必须处于同一容器。
- **把滚动锚点放进 `LazyVStack` 内部**：当 `.defaultScrollAnchor(.bottom)` 首帧错位把整个 `LazyVStack` 排到视口外时，内部 1pt `"bottom"` 锚点根本不会被实例化，导致 `scrollTo("bottom")` 永久失效。锚点必须放在 `LazyVStack` 外的包裹 `VStack` 中。
- **行跨急切/懒加载边界迁移**：发送消息时把已渲染短行从急切尾部移入 `LazyVStack`，若上方存在高行，均值估算会让总高度瞬间暴涨数千 pt，视口停留在空白区。发送后应锁定边界不迁移已有行，仅在尾部超阈值时推进。
- **动态高度 + 键盘下的零实例化空白**：当 `LazyVStack` 反复出现视口合法但零可见行时，应改用平铺 Diffable `UICollectionView` + `UIHostingConfiguration`（由视口几何确定性驱动 cell 实例化），并避开四个 UIKit 坑：
  1. `scrollToItem` 首次打开会先布局顶部旧行再滚到底部；改用 `layoutAttributesForItem(at: last)` 定位并在**首次 layout 之后**调用 `setContentOffset(_:animated: false)`（直接赋 `contentOffset =` 不会取消 UIKit 自动生成的动画滚动，在 layout 前调用则会被 layout 再次覆盖）。
  2. 估算行高宁偏大勿偏小（偏小会在首帧多建一倍离屏 cell）。
  3. UIKit 会在内容收缩、改宽、键盘 inset 变化时自动改写 `contentOffset`；切勿用手工布尔值追踪拖拽（松手回调可能被跳过），直接读 `scrollView.isDragging || scrollView.isDecelerating`，并用外层 `isOpening` / `isFitting` 作用域屏蔽嵌套程序滚动，防止把 8pt 布局修正误判为用户上滑。
  4. **回复结束整页下坠（展示层叠加动画）**：超过一屏高的 cell 增长时，UIKit 不仅改 `contentOffset`，还会给 `bounds.origin` 挂载约 0.44s 的 additive CoreAnimation。同帧回收底部 inset 虽让 `contentOffset` 数值抵消，但 additive 动画仍存在，肉眼看到整页掉下 14–42pt 再弹回。不要只断言 `contentOffset`，要检查 `layer.animationKeys()` 中 `beginTime == 0` 的新动画（数组无时间顺序）并加等大反向动画抵消，或让后续揭示文本与时间戳自然消耗预留高度。

## 键盘、安全区与对齐

- **`UIWindow.keyboardLayoutGuide` 永远为 0**：必须读取 `rootViewController.view.keyboardLayoutGuide`，切勿用 `UIWindow.keyboardLayoutGuide`，也不要把键盘通知 frame 与 `UIScreen.main.bounds` 硬比（第三方输入法和挂载时键盘已开均会失效）。
- **iOS 26.1+ `.safeAreaBar(edge: .bottom)` 内 `@FocusState` 失灵**：其内部 `TextField` 的 `@FocusState` 永远保持 `false`。改用非交互 `UIViewRepresentable` 监听归属自身视图树的 `UITextView`/`UITextField` `textDidBeginEditingNotification` 与 `textDidEndEditingNotification`。
- **无条件 `resignFirstResponder` 导致跳滚**：键盘未显示时在带可选 Markdown 的页面点击背景调用 `resignFirstResponder` 会触发焦点与滚动暴跳；必须先监听 `keyboardWillShow`/`WillHide` 确认键盘可见再收起。
- **`.background(Color.black)` 吞并安全区**：SwiftUI `ShapeStyle` 重载默认 `ignoresSafeAreaEdges: .all`，横屏贴边时会把视图和无障碍 frame 撑进安全区；需要严格贴合边界时写 `.background { Color.black }`。
- **同级底栏对齐与负 padding**：用负 `.padding(.bottom, -4)` 会把底部 4pt 推出 iOS 26.1+ 安全区触控范围并与使用 `safeAreaPadding` 的相邻栏错位 ~20pt；同级底栏必须统一使用 `ignoresSafeArea(.container)` + `safeAreaPadding`。
- **`.sheet` 弹出瞬时挤压多行文本**：弹出/关闭 `.sheet` 会瞬时压扁底部安全区一帧，令多行横幅永久裁短；给横幅加 `.fixedSize(horizontal: false, vertical: true)`。

## 弹窗、外观与 iPad 分栏

- **多层嵌套 `.sheet`/`.fullScreenCover` 真机自关**：三四层嵌套系统弹窗在祖先重建、父页高频更新或分栏列瞬时上报 `.compact` 时会在真机无动画直接消失（模拟器常绿）。页内稳定选择器改为视图树内 overlay，状态提升到长寿模型，禁止在 `onDisappear` 重置打开状态。
- **`.preferredColorScheme(nil)` 无法复位已打开 `.sheet`**：SwiftUI 会写入 `_UIFormSheetPresentationController.overrideTraitCollection`，传 `nil` 切回「跟随系统」后不会清除该覆盖。不要混用两套通道，统一以 `UIWindow.overrideUserInterfaceStyle`（`.light`/`.dark`/`.unspecified`）为唯一真相，并在窗口挂载时设首帧样式；同时验证 `xcrun simctl ui <udid> appearance`（某些模拟器版本中 `XCUIDevice.appearance` 无效）。
- **iPad `.sheet` 与 `NavigationSplitView` 陷阱**：
  - `.sheet` 在 iPad `.regular` 宽下缩成小表单卡片，全屏功能按 `horizontalSizeClass` 自适应 `.fullScreenCover` / `.sheet`。
  - `NavigationSplitView` 在两栏模式下，iPadOS 会把 `.doubleColumn` 写回持有 `.all` 的 `columnVisibility` 绑定，每次点选侧栏都会触发缩回再展开的动画。用归一化 `Binding` setter 仅在布尔可见性真正变化时更新，并在非动画 `Transaction` 中修改路径。
  - 侧栏避免不透明 `.background`（会盖住系统玻璃）与 `.listRowBackground(Color.clear)`（会覆盖原生选中高亮，需传 `nil`）；自定义中性 Accent Color 后须在亮暗模式下检查 iPad 选中行文字对比度，必要时自绘选中背景。
  - 折叠/缩放宽度下，工具栏溢出 `...` 菜单会**静默丢弃**只放 `Image`（哪怕加了 `.accessibilityLabel`）的按钮，必须使用 `Label("标题", systemImage: ...).labelStyle(.iconOnly)` 并配 `.visibilityPriority`，测试须覆盖 iPad 默认 340pt 栏宽与键盘+灵动岛并存场景。

## 导航代理、手势与图形裁剪

- **过早替换 `UINavigationController.delegate`**：在根视图首次显示前替换成代理对象，会导致 SwiftUI 整个生命周期内路径驱动的 push/pop 全部变成 `animated: false`（即便所有方法都转发）。保留原代理对象，通过运行时子类与 `object_setClass` 仅覆写所需方法。
- **实现 `animationControllerFor` 会全局杀死左滑返回**：哪怕该方法返回 `nil`，只要代理实现了该选择器，UIKit 就会禁用系统交互返回，且 UIKit 只在赋值 `delegate` 时缓存 `responds(to:)`。按当前顶页动态覆写 `responds(to:)` 并在切页时重新赋值 `delegate`。
- **`.simultaneousGesture(TapGesture())` 挂在 `List` 上会取消行点选**：改在页面变化时收起键盘，不在 `List` 上加同步点击手势。
- **iOS 26 玻璃按钮命中退化**：iOS 26 上把交互玻璃修饰符放在 `Button` 的 `label` 内且配 `.buttonStyle(.plain)`，会让命中区退化为 14×14 图标笔画，周围点击穿透到底层 `WKWebView`；玻璃默认非交互或移入 `ButtonStyle`，外层固定 44×44 命中区，并在 iOS 26 实测五点命中。
- **`.frame(width:height:).clipped()` 默认居中裁剪**：放大缩放内容时，默认 `.center` 对齐会把顶部溢出推到 `y < 0` 被永久裁掉，平移上限 `offset <= 0` 永远拖不回顶部。显式声明 `alignment: .topLeading`，并分开计算 `fit` 与 `viewport` 坐标。
- **离屏超大 `.clipShape` 掩码错位**：在离屏滑入的 `UISplitViewController` 覆盖侧栏内用 ±10,000pt `.clipShape` 伪装单轴裁剪，SwiftUI 会把 mask `origin.y` 算成 `0` 导致全部内容被推到屏外 10,000pt；改为在精确尺寸的宿主 `UIView` 上设置 `clipsToBounds = true`。
- **缩放 `view.transform` 动画期遭遇布局**：用 `UIView.animate` 把非 `.identity` 的 `view.transform` 动画回 `.identity` 时，中途任何布局都会除以缩放因子写坏 `bounds`。改为纯展示层 `CABasicAnimation(keyPath: "transform")`，保持模型层 `transform == .identity`。
- **交互返回中途清状态与几何探针抖动**：不要在 `show(.primary)` 前清空详情状态，也不要响应转场中期的几何探针；统一挂到 `owningController?.transitionCoordinator?.animate(alongsideTransition: nil)` 完成后再执行。
