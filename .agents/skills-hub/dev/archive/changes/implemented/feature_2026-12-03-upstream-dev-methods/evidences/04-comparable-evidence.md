# 04 复验证据的任务归属与可比基线

[原票](../tasks/04-comparable-evidence.md) · [证据方法](../../../../../../../../skills/dev/dev-verify/references/evidence-storage.md#识别原始任务与可比基线) · [PR 证据](../../../../../../../../skills/dev/dev-pr/references/pull-request-evidence.md#证据)

## 已核对

Windows、Node.js 24.21.0，安装自本工作树的 `zh-archify` 3.3.4。对一个隔离的两模块 TS 仓库运行公开的 `code-analysis prepare` 与 `verify-change`。复用 02 已保留的三种原始回执，再补测配置改变、原路径重新检出和固定 PR 提交。工具观察均为静态分析，不代替应用行为测试或独立执行的项目检查。

| 场景 | 结果 |
| --- | --- |
| 原任务间隔两次捕获后复验 | 原始 findings 与相邻上次捕获不同。任务 `COUP-9c35f3272825` 从历史取回，退出 0，`comparable=true`，`coupling/cycle` 的选定结果为 `not-detected`。 |
| 显式传入无归属基线 | 同一份原始 findings 经 `--unverified-baseline` 传入，退出 0，`comparable=false`，原因为 `legacy-owner-unverified`。选定结果为 `inconclusive`，新增计数为空。 |
| 无效基线 | 退出 2，`cli/input-invalid`，诊断参数为 `--unverified-baseline`。 |
| 改配置 | 忽略循环规则并重新分析，退出 0。可比性为 false，原因含 `config-changed`、`rules-removed`。工具观察显示未检测到，选定结果仍为 `inconclusive`，限制为 `rule-not-run`。 |
| 同路径更换检出 | 将原仓库移开，在同一路径克隆并沿用原输出目录。两次归属身份不同，复验退出 2，返回 `verification/no-comparison`。 |
| 固定 PR 输入 | 用本地固定提交模式比较，追加未提交改动后以相同参数重跑。两份页面上下文均记录 base `d86982b6ac742e9fff9a8bfc302d3a59c53ffa2a`、head `8d52d1a33773f95439b7132c9967bc3411f7b21a`。 |

## 复跑

从项目根执行 `node temp/dev/upstream-dev-implementation/comparable-evidence/extended-probe.mjs`，每次产生独立的 `run-*` 目录。原始三种回执、命令及初始输入已收集到 `temp/dev/upstream-dev-implementation/comparable-evidence/prior/`。本轮结果在同父目录下的 `run-KTCp8N/extended-summary.json`，对应的执行参数和退出码在 `*.execution.json`，工具原件在 `*.stdout.json`，固定 PR 版本在 `07-pr-fixed-pair.context.json` 和 `08-pr-fixed-pair-retry.context.json`。原件在执行主机的忽略目录内。

无历史功能时采用首次捕获和已有运行目录的做法由证据方法覆盖。本轮运行了支持历史的公开工具，未增加一个模拟旧工具或对远端 PR 执行操作。
