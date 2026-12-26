---
name: tech-ios
description: 开发和排查 iPhone、iPad 原生应用的 SwiftUI、UIKit、Core Animation、TextKit 2 与 Swift 并发问题。用于列表懒加载失效、页面空白、键盘错位、嵌套弹窗自关、权限回调崩溃、流式卡顿、待机发热、大图撑爆渲染服务及冷启动卡顿。网页内布局按浏览器处理。
---

# iOS 页面、渲染与设备行为

先确定受影响的 target、工程生成来源、deployment target、实际链接 SDK、Swift 并发模式与复现设备系统版本，区分冷启动、升级保留数据和后台恢复。查项目已有复盘与 XCTest 时，同时按页面名、崩溃栈回调和用户症状检索；从 UIKit 迁到 SwiftUI 后仍查旧控制器名，并将手机竖屏断言带到 iPad 分栏、横屏与折叠形态。

## 按症状读取专项参考

| 遇到的现象 | 读取参考 | 优先取得的证据 |
| --- | --- | --- |
| 列表一次建出全部行、套 `.equatable()` 后行变黑或左滑消失、切页或后台更新整页重算、写 `@AppStorage` 震动全应用 | [SwiftUI 身份、列表与观察](references/swiftui-identity-and-lists.md) | 行构造次数、body 重算次数、状态读取点与依赖关系 |
| 键盘弹出后页面空白或重叠、回复结束整页下坠、嵌套 `.sheet` 自动关闭、外观切回跟随系统失效、侧栏弹跳、滑动返回失效、iOS 26 按钮点击穿透 | [UIKit 布局、键盘与展示层](references/uikit-layout-and-presentations.md) | 展示层坐标、`contentOffset`、安全区与展示链 |
| 待机发热、动画唤醒主线程、长回复/表格/diff 滚动掉帧、冷启动首开卡顿、看图触发系统渲染进程 OOM | [性能、渲染与媒体内存](references/performance-rendering-and-media.md) | `thread_selfcounts` / Instruments、主线程耗时与系统渲染进程内存 |
| 首次授权 `SIGTRAP` 崩溃、高速打字丢字或破坏输入法组合、后台截图快照崩溃、任务取消后继续执行、单元测试收不到 `@Observable` 更新 | [并发、输入与验证陷阱](references/concurrency-input-and-verification.md) | 崩溃线程与隔离域、真实真机权限状态与加载窗口测试 |

## 排查与改动原则

1. **先区分层，不靠猜症状叠加补丁**：页面有数据却空白先查容器实例化与展示层偏移，不要叠加盲目延迟滚动；列表性能先统计实际构造的行数与主线程指令数，再决定是否切 `UICollectionView` 或窗口化。
2. **修性能不破坏交互与外观**：加 `.equatable()` 或自定义 `Layout` 前先固定亮暗色像素、滑动操作、VoiceOver 与多档动态字号对照；单次优化独立开关，分别对比总 CPU 与超帧峰值。
3. **验证环境必须匹配故障条件**：ProMotion 120Hz 掉帧、真机 TCC 权限回调、多系统版本（含 iOS 26 与更新版本）的玻璃按钮命中与弹窗时序，不能仅用 60Hz 模拟器或非冷启中位数代替。

## 验收与交接

用 `xcodebuild -list` 确认 scheme，用 `xcrun simctl list devices available` 确认目标，项目含工作区时传 `-workspace`：

```sh
xcodebuild test -scheme "$SCHEME" -destination "platform=iOS Simulator,id=$SIM_ID"
```

交回构建配置与系统版本、最小复现顺序、实测前后指标（主线程指令数、慢帧数、行构造数或渲染进程内存），并明确区分模拟器验证与仍缺的真机证据。本技能不修改项目外配置，也不新建独立技术资料目录。
