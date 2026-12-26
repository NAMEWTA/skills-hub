# iOS 并发、输入、第三方交互与验证陷阱

## Swift 并发与生命周期崩溃

- **TCC / Objective-C 系统回调在 `@MainActor` 内触发 `SIGTRAP`**：在 `@MainActor` 类型或方法里调用 `SFSpeechRecognizer.requestAuthorization { ... }` 等系统回调 API 时，Swift 会隐式推断闭包为 `@MainActor` 隔离（即便 `SWIFT_STRICT_CONCURRENCY: complete` 编译零警告）。系统在后台队列回调时立刻触发运行期执行器断言崩溃。
  - **做法**：把授权包装方法标为 `nonisolated`，回调闭包显式标 `@Sendable`，仅将可安全传递的值（如 `Bool`）恢复给 `withCheckedContinuation` 再回主 actor 更新仍有效的页面。桥接 continuation 时确保取消与结果竞争只 resume 一次。
- **`try? await Task.sleep` 吞掉取消信号**：在 `.task(id:)` 循环里写 `try? await Task.sleep(...)` 后直接执行下一行状态更新，任务被取消时会立刻返回 `nil` 并多执行一次状态变更触发多余重绘。改用 `while (try? await Task.sleep(...)) != nil { ... }` 或显式检查 `!Task.isCancelled`。
- **`isolated deinit` 模拟器运行期中止**：部分 iOS 26.3 模拟器环境上 `isolated deinit` 会触发 `pointer being freed was not allocated` 中止；采用标准 `deinit` 派发清理独立状态盒更稳妥。
- **Block 版 `NotificationCenter` 观察者永久泄漏**：`NotificationCenter.default.addObserver(forName:object:queue:using:)` 返回的令牌**不会**随宿主对象释放自动注销，每次打开页面都建模型不清理会让全应用的通知回调越滚越慢。封装 RAII 令牌容器在 `deinit` 统一 `removeObserver`，重子模型用 `@ObservationIgnored lazy var` 按需构造，且在 `didChangeNotification` 中先检查廉价内存条件再读 `UserDefaults`。
- **非可选 `@Environment(SomeObservable.self)` 后台快照崩溃**：应用退后台生成场景快照时，托管视图环境可能缺少注入的 `@Observable` 对象导致 `fatalError`。对可能被快照的视图将环境声明为可选并安全解包。
- **`onDisappear` 按业务 ID 释放共享模型误杀新页**：SwiftUI 常先建新目标页再调旧页 `onDisappear`。按字符串 ID 从全局表移除会误删刚建的新模型；必须按对象身份（`registry[id] === model`）且无待处理工作时才释放。
- **重连清空模型注册表导致已挂载视图失联**：`onAppear` 不会在重连时重跑；在全局模型维护单调 `connectionGeneration`，页面用 `.onChange(of: app.connectionGeneration)` 重新挂载并补拉未加载完的失败状态。

## 文本输入与跨语言桥接

- **`UIViewRepresentable` 包装 `UITextView` 高负载丢字与毁 IME**：主线程繁忙时，早先排队的 `updateUIView` 携带旧 `@Binding` 值到达。朴素写 `if view.text != text { view.text = text }` 不仅覆盖刚敲的字母、把光标弹回末尾、打断中文/日文 `markedTextRange` 组合输入，还会同步把键盘缓冲按键冲进 `updateUIView` 内部被 SwiftUI 丢弃。
  - **做法**：记录本地脏编辑状态，在本端键入尚未经 `updateUIView` 回显前拒绝用不一致的绑定值覆写 `view.text`；待本轮更新结束后异步复核真实 `@Binding`，区分「外部主动清空/改写」与「更新期间落入的按键需要补写回绑定」。复现须在主线程加压下对比系统设置搜索框。
- **冷启动深链丢失与三态坍塌**：`.onChange` 不会对挂载前已存在的值触发；深链消费必须挂在始终存在的根容器。把「尚未从服务端得知能力（`unknown`）」坍塌进「已确认不支持（`absent`）」会引发不可逆回退跳转，必须保留显式三态。
- **JavaScriptCore 与 `JSONSerialization` 陷阱**：
  - 向 `highlight.js` 传 `nil` 语言名会触发全语法正则自动探测，在 JSC 内引发栈/GC 崩溃；空语言围栏直接绕过高亮走纯等宽文本。
  - `JSONSerialization` 产出的字符串是桥接 `NSString`，在高频 `ForEach` 相等比较中走慢路径；解码为原生 Swift UTF-8 `String`。
  - `Locale.preferredLanguages` 每次调用都走 `CFPreferences`，在 `static let` 中缓存（系统改语言会重启进程）。
- **`UITextView.sizeThatFits` 单宽度缓存失灵**：UIKit 仅缓存最后一次查询的宽度，但 SwiftUI 每轮布局会探测多个候选宽度导致 100% 缓存未命中。在 `UITextView` 子类按宽度字典缓存结果，并在 `NSTextStorage.didProcessEditingNotification`、字体与动态字号变化时失效；基准测试必须模拟多宽度交替查询。

## 测试与取证常见误区

- **未挂载进 `UIWindow` 的 `UIHostingController` 不收 `@Observable` 更新**：单元测试里只实例化托管视图却不挂到窗口上，高度和内容会永远停在初值。
- **主线程空转 `RunLoop` 饿死异步回调**：测试等待后台渲染结果回主线程时，紧循环跑 `RunLoop` 会饿死主队列回调。
- **未卸载重装掩盖首装缺陷**：冷启动深链、权限首次弹窗、空缓存三态必须在全新安装（或真机重置「位置与隐私」）下复现。
- **只测首帧不测完整路径与负载无关指标**：聊天打开必须从列表 push 进入以覆盖安全区到达顺序；在繁忙宿主机上墙钟 CPU 波动可达 1–2 秒，优先用 `thread_selfcounts` / `proc_pid_rusage` 指令数做同轮交替 A/B；真机现场日志 `log show` 会丢 `.info` 级日志，实时抓流用 `log stream --level info`；怀疑 TestFlight 用户未拿到新包时，先核对实际运行版本号再进模拟器排查。
