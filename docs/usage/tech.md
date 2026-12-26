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
| iPhone 键盘一弹页面空白，iPad 切栏丢位置，SwiftUI 列表全量构建或看图触发渲染进程 OOM | [tech-ios](../../skills/tech/tech-ios/SKILL.md) | 模型实例、行构造数、展示层偏移、系统渲染进程内存与真机操作 |
| Android 旧机 `checkcast` 闪退，后台建 Compose 状态崩快照，弹层掉 60Hz 或自更新后变慢 | [tech-android](../../skills/tech/tech-android/SKILL.md) | 安装变体、API 版本、字节码检查、`simpleperf` 与设备回放 |
| React 占位项替换后重播动画，流式滚动拉扯卡顿，CSS `@layer` / 经典滚动条 / 焦点与指针交互异常 | [tech-react](../../skills/tech/tech-react/SKILL.md) | 组件身份、提交次数、长任务栈、计算样式与事件传播链 |
| Electron 窗口销毁回调崩溃，托盘/页面阻止退出，打包原生模块失败，macOS/Windows/Linux 平台集成或更新清单 404 | [tech-electron](../../skills/tech/tech-electron/SKILL.md) | 进程与窗口事件序、安装包 Mach-O/资源树、OS 会话与公网 `HEAD` |
| Node.js 流式复制 OOM，`fetch` 代理/IPv4/TLS 失效，子进程孤儿，跨平台路径失配或本机 API 跨域风险 | [tech-nodejs](../../skills/tech/tech-nodejs/SKILL.md) | 实际运行时、分配栈、网络 `err.cause`、请求头与进程树 |
| Go 并发 `database/sql` 死锁，退出漏清状态，`s[:0]`/切片钉死内存，或 Linux 原生库信号写坏 Go 堆 | [tech-go](../../skills/tech/tech-go/SKILL.md) | goroutine 栈、单连接与 `-race` 测试、`pprof` 与 `SA_ONSTACK` 压测 |
| SQLite 迁移改坏外键，并发写看见半截状态，备份静默截成 100 条，或大行/Wasm 驱动 OOM | [tech-sqlite](../../skills/tech/tech-sqlite/SKILL.md) | 隔离旧库、中断恢复、双连接读写与空库还原主键比对 |
| 多端重连后消息消失、重复、半途加入丢前半段、中继互踢死循环或弱网发送丢弃 | [tech-realtime](../../skills/tech/tech-realtime/SKILL.md) | 提交与回执边界、快照/增量序号重放与背压心跳轨迹 |
| 模型接入、工具 Schema 被拒、AI SDK 升级后后台任务静默失败、本地 Ollama 截断或 MCP OAuth 异常 | [tech-llm](../../skills/tech/tech-llm/SKILL.md) | 真实发出 HTTP 报文、原始 SSE 帧、调用点覆盖与多模态回放 |
| Agent 压缩后忘任务或上下文反涨、中止漏存压缩、输出撑爆上下文、重启并发死锁或会话授权写成永久规则 | [tech-agent-runtime](../../skills/tech/tech-agent-runtime/SKILL.md) | 原任务与持久状态、三轮连续压缩保留率、重启执行次数与授权落盘范围 |

## 怎样组合

**同一消息在两个客户端表现不同。** 先用 `tech-realtime` 重放「本地提交、连接中断、回执晚到、半途加入、重新读取」。服务端只处理一次且两端收到相同事件时，把同一序列交给 `tech-ios` 和 `tech-android`，检查稳定 `sendKey` 行身份、滚动位置与状态恢复。若只有一个平台真的运行过，另一个保留待验。换框架时继续使用原序列与用户可见断言。

**桌面打包版与本地开发表现不一致。** 先用 `tech-electron` 核对 `asarUnpack`、真实启动路径、`LC_BUILD_VERSION` 最低系统版本、三端窗口行为与发布清单顺序；涉及 Node 后台 V8 堆、代理/TLS、`127.0.0.1` Origin 安全或跨平台路径时，再结合 `tech-nodejs` 排查；前端流式虚拟滚动、经典滚动条与 CSS 交互交给 `tech-react`。

**长会话 Agent 执行中断或上下文失控。** 先用 `tech-agent-runtime` 核对压缩线协议、任务落盘、全出口清理与审批作用域；涉及提供商 Schema、Responses/Chat 协议差异、本地模型截断、多模态载荷或 MCP 握手时，再由 `tech-llm` 抓取真实出站请求与 SSE 帧。以同一次业务操作串起证据，避免重复触发外部副作用。

相邻任务有证据表明需要时才展开。缺少某项安装包可以直接核对当前代码、工具和实际产物，不自动安装。选装技术技能不扩大写入、联网、部署、发布或向外发送消息的权限。

## 专项写什么

优先保留能改变判断的非显然经验。例如收到重复回执时，检查本地已提交而确认尚未落盘的时间窗，分别断言真实写入次数和界面行数。再验证两次独立操作不会因为内容一样而被吞掉。只列“注意幂等”无法指导排错，语言语法、入门教程和方法出处无需放入技能。

## 什么时候更新方法

- 平台、工具链、驱动、协议或默认开关改变时，对照锁文件、实际二进制与目标环境，重新跑能暴露旧故障的样本和一条合法对照。记录哪些版本还适用、哪些行为已变化，区分模拟服务与真实服务、编译与设备运行、存在测试与实际执行。
- 日常开发只更新业务项目已有的本地记录。配置值、设备日志、具体故障、当前责任人和取舍按项目约定保存，不改已安装的技能。采用 Dev 资料体系时参照[知识与记忆](../reference/knowledge.md)。
- 仅当维护者在 Skills Hub 源仓专门发起技能维护时，才把可跨项目复用的判断写回负责该技术的技能，保留触发条件、机制、反例和验证边界。已有条目能完成时更新原方法和这张地图。只有新技术带来可独立请求、独立验证的任务时才新增技能。维护者同步核对相邻请求的选择、单项安装与既有证据，规则被替代时写清原因，避免旧检查误拦合法用法。
