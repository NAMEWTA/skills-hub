# 08 在现有入口实跑 Lean 定理

[原票](../tasks/08-lean-audit.md)的 D6 已在现有 `dev-statechart` 入口实现。Windows 上使用 Node 24.21.0、Lean 4.34.1（`5045d005`）、配套 Lake 5.0.0 和按 SHA-256 校验的外部提取器。官方 Windows 发行 ZIP 的 SHA-256 为 `457698d4e2132243e899ff32178d7ae63c16431d09ed9ad524d859c3581992af`。提取器与运行指南的固定字节相符。临时工具全部在项目忽略目录内。[公共入口](../../../../../../../../skills/dev/dev-statechart/SKILL.md) · [工具定位和隔离](../../../../../../../../skills/dev/dev-statechart/scripts/lean/run.mjs)

| 实际输入 | 退出 | 报告与副作用 |
| --- | ---: | --- |
| `LocalSample.clean` | 0 | 输入文件还包含另一声明的失败 tactic。当前闭合定理仍通过，公理列表为空 |
| `Audited.logicalEquality` | 0 | 用 `propext` 完成项式证明，报告列出该标准公理，输出事实、引理图和报告 |
| `partialLemma`、`dependsOnGap` | 1 | 标出直接或传递的 `sorryAx`。纯项目标保留引理图与报告 |
| `usesAxiom`、`nativeEval` | 1 | 分别列出 `LocalSample.localAssumption` 和原生计算生成的公理，可区分自定义假设与原生计算 |
| `fails`、`unfinished` | 1 | 前者标出步骤失败，后者还指出开放目标及其分支。实际诊断和源码范围保存在结果中 |
| 不存在或重名的定理、完整名的 `unsafeValue` 与 `ordinary`、`module` 头、错误 pin、错误提取器摘要 | 2 | 输出给出具体错误。没有发布部分检查结果 |
| 导入另一文件的 Lake 包、依赖 `../Sibling` 的独立 Lake 包 | 0 | 后者从上级目录继承工具链 pin，在临时副本解析相邻的本地依赖。所有源文件、目录和摘要在运行前后相同 |

正常入口使用原定理重新提取事实。CLI 交叉参数、未知模型、缺定理、试图用回放环境变量替代真实提取器都有针对性检查。篡改公理集合和证明树的夹具分别触发 `checkAxioms` 与 `checkTree` 的诊断。两条真实 Lean 调用争用同一空目录时，一条完整发布四份文件，另一条退出 2。重试同一非空目录时发布结果的 SHA-256 集合保持一致。[入口回归](../../../../../../../../tests/runtime.test.mjs) · [事实与图语义回归](../../../../../../../../tests/lean-replay.test.mjs)

同一 Windows 命令在无有效 Lean 配置时使用真实 Java 和 TLC 1.7.4 检查额度模型。失败配置产生 `NoOversell` 和退出 1，修复配置退出 0。时序属性 `EventuallySent` 也返回 1，独立的 TLC 轨迹和报告均保留永久停在 `waiting` 的反例。Lean 实跑则将 Java 和 JAR 设为不可用，照常完成。单包安装及信号验收见 [11 的消费验证](11-routing.md)。

运行原件位于 `temp/dev/upstream-dev-implementation/`。`root/live-check.mjs` 与 `live/cli-a/`、`live/cli-b/`、`live/cli-exact/`、`live/cli-tlc/`、`live/cli-extra/` 保存定理、TLC、诊断、命令和退出值。`root/deep-qa.mjs` 及 `live/deep-0MVdBI/results.json` 保存相邻包与并发测试，`graphs/validation.json` 保存损坏事实诊断。
