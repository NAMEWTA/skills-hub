# 上游同步与 dev 技能实施验收

2026-12-03，已完成 11 张票据。15 个登记来源与 4 个独立中文包完成复核，41 个 dev 技能均有保留或调整的理由。经维护者确认，Lean 审计直接进入现有 `dev-statechart`。同一个已安装的命令接受 TLA+ 模型或 Lean 定理。工作区基于 `2516f9b2`，本次验收使用本地实物包。[规格](spec.md) · [逐包取舍](domain-review.md) · [两种模式的设计](design.md) · [用户实施请求](source/implementation-request.md)

## 逐票交付

| 票据 | 结果与证据 |
| --- | --- |
| 01–02 上游材料和独立包 | 对照 13 个仓库的 15 棵选定树与 2,299 份原件。7 个提交前移，5 个选定根有内容变化。核对 4 个中文包共 858 份来源映射，实跑 Archify 与 Web Guidance。[来源同步](evidences/01-materials.md) · [独立中文包](evidences/02-independent-zh.md) |
| 03–04 审查与复验 | 审查可从同一输入找到两个宿主的模型工具差异与过期例外。复验可取回相隔两次采样的原始任务，对换配置与换仓分别给出可核对的结论。[宿主差异](evidences/03-host-parity.md) · [可比基线](evidences/04-comparable-evidence.md) |
| 05 库文档站 | 实跑 CLI 与库快速入门，定位导出改名后的陈旧示例和参考条目，并在 Chromium 验证历史锚点恢复可达。[写作审计](evidences/05-library-docs.md) |
| 06–07 父子票与实施审查 | 子票保留真实父项的标题和引用。在只读分页数据里能找出已知可认领项和仍待查的依赖。实现提交、后继修正及纯工作区审查均可辨认所审版本。[工单查询](evidences/06-parent-tickets.md) · [版本交接](evidences/07-review-revision.md) |
| 08–09 状态图与证明图 | TLC 实跑额度不变量和时序属性。Lean 实跑闭合证明、直接与传递的 `sorry`、开放目标、失败 tactic、自定义公理和原生计算。含邻近本地依赖的 Lake 工程在副本完成，原工程摘要相同。固定事实与真实编译分别取证。[真实入口与退出码](evidences/08-lean-audit.md) · [画图、主题与回放](evidences/09-lean-charts.md) |
| 10 可见焦点 | Chromium 在 800 × 850 视口复现后台焦点完全被挡，并验证修复。日期条和普通消息流分别检查首次焦点、方向键和跳转目标。原生与回退各 26 个观测点。[浏览器结果](evidences/10-visible-focus.md) |
| 11 集成 | 14 条自然请求走查，11 份安装后参考逐份核对。Windows 和 Ubuntu 各从真实 tarball 完成单装、整域安装及从 0.1.49 升级。9 项已有映射前移，31 项首次采用，1 项 ADR 维持原复核依据。[发现、采用与制品](evidences/11-routing.md) |

## 组合验证

| 检查 | 运行结果 |
| --- | --- |
| `npm run check` 与 `npm run check:upstream` | 71 个技能、849 份 Markdown、1,735 个本地链接通过检查。持久化及 15 个材料清单通过。已安装 `zh-archify` 通过真实浏览器交付、代码分析、SARIF、固定提交比较、架构漂移和 PR 图包 |
| `npm run check:statechart` | 33 份 TLC 捕获、10 份 Lean 捕获全部通过。Lean 的 6 组闭合、4 组有发现，9 组有证明树。5 个额外回归覆盖事实损坏、公理、证明树、视图与显示预算 |
| 真实模型、定理与图 | Windows 使用 TLC 1.7.4 与 Lean 4.34.1 / Lake 5.0.0。TLC 的安全和时序反例均可回读。Pele 1.9.0 渲染 4 份 SVG，Chromium 核对两种主题共 8 次。SVG 截图接口超时，保留实际 SVG、节点几何和计算样式。Linux 实跑 TLC，收到 SIGINT、SIGTERM 后分别退出 130、143，Java 子进程均被回收 |
| `npm run check:package` | 本地 0.1.50 制品共 71 个技能、1,606 个分发文件。安装、完整资源、许可、命令和重复安装通过。Windows 普通账户跳过 71 个 Claude 链接。Ubuntu 消费安装核实相对链接指向正确目录 |
| Ubuntu `npm run check:full` | 594 项，591 通过，0 失败，3 跳过。跳过项为 Windows 专用情形和两个缺少可选 Mihomo 工具的检查。随后有限状态例子的正常、故障、恢复流程通过 |
| Windows `npm run check:full` | 最终复跑 588 项，540 通过、23 失败、25 跳过。23 项安装与符号链接回滚用例和原提交在同宿主上的失败名称完全一致。首次全量 586 项中另有 1 项 Home 派生来源索引检查失败，单独重跑与第二轮全量均通过。首次失败的 24 项在 Ubuntu 全量中逐项通过 |

Lean 的真实编译覆盖 Windows。Ubuntu 的消费测试覆盖实际 TLC、链接和信号。焦点检查覆盖上述 Chromium 视口及无障碍树。GitHub 子项查询使用带分页的隔离数据，未写入远端。运行原件分放 `temp/dev/upstream-refresh-20261203/` 与 `temp/dev/upstream-dev-implementation/`。后者的 `consumer/linux-full-final.log`、`root/check-full-windows-repeat.log` 和 `root/platform-comparison.json` 保存整库结果与逐项对照。本次验收对应工作区与本地 tarball，线上版本另以发布记录为准。

## 归档

主类型为 `feature`。2026-12-03 将原 Change `.agents/dev/changes/2026-12-03-upstream-dev-methods/` 归入 `.agents/dev/archive/changes/implemented/feature_2026-12-03-upstream-dev-methods/`。来源、方案、11 张票及同名报告随目录保留。[执行计划](plan.md)
