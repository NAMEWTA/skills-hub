# 按技术问题选装技能

`tech` 提供平台、框架、运行时和协议的专项做法。每项可单独安装。只做 Android 原生界面时可只选 `tech-android`。当现象横跨界面、网络和数据层，先找最早出现偏差的地方，再补需要的专项。

## 安装和使用

在使用技能的项目根运行。把下例的 `/path/to/skills-hub` 换成本地源码仓库位置。第一条列出本版提供的技术项，第二条预览，第三条实际安装。

```sh
node /path/to/skills-hub/install.mjs list --domain tech
node /path/to/skills-hub/install.mjs install --skill tech-ios tech-android tech-realtime --dry-run
node /path/to/skills-hub/install.mjs install --skill tech-ios tech-android tech-realtime
```

需要整组时用 `install --domain tech`。通过 npm 使用时先核对所选版本的 `list --domain tech` 输出。命令前缀、更新和冲突处理见[安装契约](installation.md)。技术技能随各自安装包提供方法，不安装编译器、模拟器、SDK 或外部服务，不新建技术领域的项目资料目录。

交给技能的输入包括要改变的行为、当前版本、出错环境、已有证据和允许操作的范围。只读审查可以直接返回判断和可验证的复现方案。实现时把改动、反例、实际执行环境与未测范围交回原任务。已经使用 [Dev 工作流](../development/workflow.md) 的项目沿用同一规格、票据和验证记录。独立使用时沿用项目自己的测试与文档位置。

开始专项前，按当前症状、实际符号与历史名称查项目的既有决定和回归用例。先验证旧约束对目标版本是否仍然成立。遇到复发，指出已有保护遗漏了哪个入口、时序或环境，把能复现问题的样本和合法对照交回原任务。已有记录原地更新或链接，不把故障另抄到安装包里。

## 选装地图

| 具体问题 | 使用的技能 | 优先取得的证据 |
| --- | --- | --- |
| iPhone 键盘一弹页面空白，iPad 切栏丢位置 | [tech-ios](../../skills/tech/tech-ios/SKILL.md) | 模型实例、可见行、视口和真机操作 |
| Android 旧机开效果闪退，Compose 写到一半停止 | [tech-android](../../skills/tech/tech-android/SKILL.md) | 安装变体、API、设备回放和内容完整度 |
| Mac 上旧系统打不开，外屏拔掉后窗口找不到 | [tech-macos](../../skills/tech/tech-macos/SKILL.md) | 应用包每个启动依赖的下限、窗口状态转换 |
| Windows 文件选择器找不到 WSL 或网络目录 | [tech-windows](../../skills/tech/tech-windows/SKILL.md) | 根目录枚举、实际选择与打开位置 |
| Linux 特定桌面或库版本崩溃，分数缩放错位 | [tech-linux](../../skills/tech/tech-linux/SKILL.md) | 库、架构、显示后端和压力对照 |
| MyGo 小动画重建整窗，拖动源行消失后无法结束 | [tech-mygo](../../skills/tech/tech-mygo/SKILL.md) | 实际模块、构建次数、逐帧绘制和输入 |
| Electron 窗口关闭后触发回调，托盘阻止退出 | [tech-electron](../../skills/tech/tech-electron/SKILL.md) | 进程、窗口、文档与 IPC 的事件顺序 |
| 网页直达 404，升级后 Wasm 加载失败 | [tech-web](../../skills/tech/tech-web/SKILL.md) | 真实导航、响应类型、资产版本和缓存 |
| React 占位项替换后重播动画，旧请求覆盖新页 | [tech-react](../../skills/tech/tech-react/SKILL.md) | 组件身份、订阅和提交顺序 |
| Go 取消后锁未释放，改写服务后语义变了 | [tech-go](../../skills/tech/tech-go/SKILL.md) | 并发次序、资源释放与两套实现的黑盒对照 |
| Node.js 流式处理内存暴涨，原生模块加载失败 | [tech-nodejs](../../skills/tech/tech-nodejs/SKILL.md) | 实际装载模块、队列和分配曲线 |
| SQLite 迁移后外键断裂，备份少一页 | [tech-sqlite](../../skills/tech/tech-sqlite/SKILL.md) | 隔离旧库、中断恢复、还原后数据比对 |
| 多端重连后重复、消失、状态不一致 | [tech-realtime](../../skills/tech/tech-realtime/SKILL.md) | 提交与回执边界、快照和增量重放 |
| 模型接入、工具参数被拒、升级后摘要失效 | [tech-llm](../../skills/tech/tech-llm/SKILL.md) | 实际序列化、协议样本及调用点覆盖 |
| Agent 压缩后忘事、审批与子任务无法恢复 | [tech-agent-runtime](../../skills/tech/tech-agent-runtime/SKILL.md) | 原任务、持久状态和重启后的执行次数 |
| 终端镜像乱码、PTY 回显慢、滚动跳行 | [tech-terminal](../../skills/tech/tech-terminal/SKILL.md) | 双向字节来源、网格状态和显示时间 |
| 机器人发错话题、群聊卡忙、长消息被截断 | [tech-bots](../../skills/tech/tech-bots/SKILL.md) | 通道路由、分片回执和接收端可见内容 |

## 怎样组合

**同一消息在两个客户端表现不同。** 先用 `tech-realtime` 重放“本地提交、连接中断、回执晚到、重新读取”。服务端只处理一次且两端收到相同事件时，把同一序列交给 `tech-ios` 和 `tech-android`，检查稳定行身份、滚动位置与状态恢复。若只有一个平台真的运行过，另一个保留待验。换框架时继续使用原序列与用户可见断言。

**新桌面版本移除了旧界面。** 从实际进程和构建产物识别渲染器。原生窗口由 MyGo 负责时用 `tech-mygo`，发布成品在旧 Mac 上无法启动再查 `tech-macos`。保留在旧目录的 Node.js 服务可单用 `tech-nodejs`。旧界面的回归案例仍可提供行为基准，不能据旧目录把新功能写回已停用的渲染器。

**群聊中模型已经回答，用户却没收到。** 先用 `tech-bots` 查接收端、房间、话题和分片。若模型只返回了工具调用，用 `tech-llm` 验证结束原因。若执行器在批准后重启，用 `tech-agent-runtime` 核对结果归属。以同一次业务操作串起证据，避免多次发送真实消息。

相邻任务有证据表明需要时才展开。缺少某项安装包可以直接核对当前代码、工具和实际产物，不自动安装。选装技术技能不扩大写入、联网、部署、发布或向外发送消息的权限。

## 专项写什么

优先保留能改变判断的非显然经验。例如收到重复回执时，检查本地已提交而确认尚未落盘的时间窗，分别断言真实写入次数和界面行数。再验证两次独立操作不会因为内容一样而被吞掉。只列“注意幂等”无法指导排错，语言语法、入门教程和方法出处无需放入技能。

## 什么时候更新方法

- 平台、工具链、驱动、协议或默认开关改变时，对照锁文件、实际二进制与目标环境，重新跑能暴露旧故障的样本和一条合法对照。记录哪些版本还适用、哪些行为已变化，区分模拟服务与真实服务、编译与设备运行、存在测试与实际执行。
- 日常开发只更新业务项目已有的本地记录。配置值、设备日志、具体故障、当前责任人和取舍按项目约定保存，不改已安装的技能。采用 Dev 资料体系时参照[知识与记忆](../reference/knowledge.md)。
- 仅当维护者在 Skills Hub 源仓专门发起技能维护时，才把可跨项目复用的判断写回负责该技术的技能，保留触发条件、机制、反例和验证边界。已有条目能完成时更新原方法和这张地图。只有新技术带来可独立请求、独立验证的任务时才新增技能。维护者同步核对相邻请求的选择、单项安装与既有证据，规则被替代时写清原因，避免旧检查误拦合法用法。
