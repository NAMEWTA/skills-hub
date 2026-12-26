# iOS 性能、渲染与媒体内存

## 消除主线程循环动画与待机功耗

- **SwiftUI `.repeatForever` 与未限频 `TimelineView`**：`.repeatForever` 在应用进程内逐帧推进（位移动画占主线程，透明度/旋转占进程内渲染线程），未设 `minimumInterval` 的 `TimelineView(.animation)` 在 ProMotion 上跑满 120Hz，甚至带 Metal `.colorEffect` 仍每帧在主线程做 SwiftUI 视图求值。
  - **做法**：呼吸点/旋转/扫光/加载球改用 Core Animation（`CABasicAnimation`、`CAKeyframeAnimation` on `contents` / `contentsRect` 图集、`CAGradientLayer` + `.sourceAtop`），由系统渲染服务脱离应用进程执行；设置明确 `preferredFrameRateRange`（30fps 淡入淡出、60fps 位移）；离屏停止动画并按墙钟相位对齐；将常驻休眠/静态状态转为真正零帧动画。
  - **反例 1**：严禁把 `UIViewRepresentable` 放进 SwiftUI `.layerEffect`/`.colorEffect`（无法光栅化，会直接画出黄色禁止图标）。
  - **反例 2**：在布局检查中比较 `layer.frame` 会在位移动画期间每帧误判尺寸变化并重启动画，应比较 `bounds` 与 `position`。
  - **反例 3**：长标题无限跑马灯在待机时持续燃烧系统 `backboardd` 120+ ms/s；应限制有限圈数（如 2 圈）后静止，仅在标题变化或重新进入页面时重启，并移除布局期自动重挂动画的逻辑。
  - **排查技巧**：待机间隔 1 秒拍两张截图做像素差，立即定位隐藏动画；跑动画基准时彻底释放旧测试 `UIWindow`（`rootViewController = nil`），隐藏窗口 `isHidden = true` 仍会继续跑动画污染基线。

## 长文本、表格、Diff 与流式渲染

- **单一 `Text` 极限与横向 `ScrollView` 破坏懒加载**：
  - 单一 `Text` 放几十 KB 文本/转义 JSON 会超出 Core Animation 纹理上限直接绘制空白，或每帧触发布局卡顿 290ms+。
  - 把 `LazyVStack` 放进横向 `ScrollView` 会使其完全退化为急切构建（2,900 行 diff 冻结 3.7 秒、暴涨 600MB）。
  - **做法**：长代码/日志/diff 后台分行与高亮，按 8 行合并为统一高度块做视口窗口化（仅实例化可见区 ±300pt）；长列表分页加载（如首屏 60 行）且急切尾部设上限（如 12 行）。
- **`.textSelection(.enabled)` 与 `.contextMenu` 开销**：
  - `.textSelection(.enabled)` 按每个 `Text` 节点分配选区视图与手势，在表格或逐行列表中占 30%–50%+ 滚动开销。滚停后再分批（如每步 4 行）惰性切换为可选，且注意：**在自适应宽度气泡上超过约 13,000 字符的英文文本，开启与关闭 `.textSelection` 的换行结果会偏移**，高于安全阈值（如 4,000 字符）应跳过延迟切换以防跳行；VoiceOver 开启时直接提供可选。
  - 8 行合并块切单行可选时，单行 `Text`（如 19.33pt）与多行 `Text`（如 21pt/行）存在行高差，需在打开时实测高度差并用负 `lineSpacing` 补偿；同时注意 SwiftUI `.lineSpacing` 是**替换**字体内置 leading 而非叠加，须跨全部 12 档 Dynamic Type 校验。
  - `.contextMenu` 闭包在行构造时就会急切求值，把文本提取与菜单构建推迟到真正展示或点击时。
- **Swift 字符串与正则陷阱**：
  - Swift `Character` 把 `"\r\n"` 视为单个扩展字形簇，`ch == "\n"` 会漏掉 Windows CRLF 换行把整份 diff 合并成一行；按 UTF-8 字节 `0x0A` 分行并剥离尾随 `0x0D`。
  - `AttributedString` 会静默剥离链接内部的粗体/斜体/行内代码样式，含富文本链接的段落回退至完整 Markdown 渲染器。
  - 对每段文本跑数十条正则前，先用单遍 UTF-8 字节扫描生成触发字符位掩码跳过无关正则，并做内容级缓存。
- **流式文本零抖动**：
  - 每次增量全量重解析 Markdown 按长度 $O(N)$ 退化；改用增量排版（TextKit 2）+ 单行 `CALayer` 缓存 + 尾部渐变遮罩，并在接手交互态时对齐 SwiftUI 像素规则：首行基线取整物理像素，行内代码背景向外取整，每行 `CALayer` 位置与高度严格为整数物理像素防模糊。
  - 异步网站图标预先占位防 17pt 排版跳动；对未闭合的 Markdown 链接 `[text](https://` 缓冲显示与请求，并用 **1 字符切片**压测流式边界。
- **自定义 `Layout` 与增量切片预构建**：
  - SwiftUI `Grid` 与 `ViewThatFits`（全候选测量）开销显著高于直接定位的自定义 `Layout`；自写 `Layout` 时严格匹配累积浮点求和顺序防止最小字号下 1px 舍入偏差。
  - 仅在滚停后预构建无法消除连续快滑的长回复卡顿；在 `CFRunLoopActivity.beforeWaiting`（排在 CA commit 之后）把重行拆成「外壳 + 每步 1 块」增量切片，预构建容器必须放在**同一 `UIWindow` 内的兄弟离屏 `UIScrollView`**（`contentInsetAdjustmentBehavior = .always`）才能拿对安全区并完成真正排版绘制；若视口提前追上则同步刷完剩余切片，`willDisplay` 时复核数据版本并复用宿主视图。注意：**总 CPU 下降不等于单帧峰值下降**，每项优化须独立开关 A/B 测超帧峰值。

## 冷启动与首开卡顿

- **SwiftUI 深层泛型链 $O(N^2)$ 类型元数据构造**：顶层 `body` 串 30+ 修饰符时，首次求值即使 `-O` 也在 Swift 运行时耗费数百毫秒构造嵌套泛型元数据，连未命中的 `if/else` 分支也会实例化。在**页面级**关键节点插入 `AnyView` 截断嵌套深度（严禁放进 `List` 行内）；把行闭包对 `self` 的捕获改为极小引用盒，避免复制几十个视图属性。
- **避免冷启动同步阻塞项**：
  - 非首屏必需的自定义字体不要放进 `Info.plist` `UIAppFonts`（`main()` 前会急切打开全部字体文件），改为按需 CoreText 注册并首帧后后台预注册。
  - 进程首次创建 `WKWebView`（50–65ms）、首次挂载 `keyboardLayoutGuide`（创建 Text Effects 窗口）、首次加载 SF Symbols、首次初始化 `UITextView`、`AVSpeechSynthesizer()` 均会卡主线程。用静态 WebP 占位延后创建 `WKWebView`（离屏超宽限后卸载释放 45–58MB WebContent/GPU 进程），后台预热符号/日期格式器/Markdown 解析器，首帧后空闲再预热键盘追踪与文本控件；**切勿离屏预渲染完整 SwiftUI 业务页**（会触发 `onAppear`/`.task` 消费深链并修改业务状态）。
  - 预热未选中 `TabView` 标签页时，未选标签页的 `.toolbar(.visible, for: .tabBar)` 会异步泄漏到隐藏标签栏的首页，未选态须镜像当前页标签栏可见性。
  - 触摸预取（用永不转 `.recognized` 的被动 `UIGestureRecognizer` 绕开 `List` 约 100ms 延迟）若在 push 动画前就把数据塞进列表，会阻塞动画启动；动画 push 时须等到视图挂载进 `UIWindow` **且**首帧提交后再插入行。

## 图像解码与渲染服务内存

- **SwiftUI `Image` 撑爆系统渲染服务（`backboardd`）**：直接把原图交给 `Image` 会由系统渲染进程解压完整 30MB+ RGBA 位图，连翻 10 张截图即达 366MB 触发 Jetsam OOM，而只看应用自身内存（45MB）完全发现不了！
  - **做法**：后台线程按屏幕像素尺寸降采样（仅在放大时按缩放比上限如 50MP 重解，缩回后释放；下载原字节跨预览/保存/标注共享）；压缩、读文件、Base64 打包放进 `Task.detached`。
  - **坑点**：`CGImageSourceCreateThumbnailAtIndex` 请求的 `maxPixelSize` ≥ 原图尺寸时返回的是未解码图；把每页图片放在父视图 `@State` 会导致每次翻页重建整个浏览器，改由叶子页读取独立 `@Observable`；手势拖动用 `GeometryEffect` 避免触发 `body`。
- **图片 EXIF 方向**：重编码或标注前先还原 EXIF 方向，防止竖拍照片横向发出或标注错位。
