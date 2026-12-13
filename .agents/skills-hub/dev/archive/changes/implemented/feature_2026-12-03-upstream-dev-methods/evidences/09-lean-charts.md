# 09 同一份定理事实生成引理图与证明树

[原票](../tasks/09-lean-charts.md)的 D6 已实施。从真实 `LocalSample.clean` 得到 `facts.json`、`lemmas.mmd`、`proof.mmd` 和 `report.md`。启用中文视图及 `--tactics` 隐藏干净辅助引理后，完整事实与默认运行逐字段相同，报告明确记录隐藏数。尝试隐藏 `LocalSample.partialLemma` 则退出 2，拒绝说明指向该引理的未证缺口。[Lean 方法](../../../../../../../../skills/dev/dev-statechart/references/lean-proof.md) · [处理管线](../../../../../../../../skills/dev/dev-statechart/scripts/lean/pipeline.mjs)

| 覆盖 | 实测结果 |
| --- | --- |
| 固定回放 | `npm run check:statechart` 分别验证 33 个 TLC 捕获和 10 个 Lean 捕获。后者 6 组为 0、4 组为 1，9 组有证明树，`TermMode` 仅有引理图。核对公理、目标、疑点路径、边及信任标记 |
| 健全性 | 畸形 JSON、错误版本、遗漏的公理以及在证明上下文中已消失的可达目标分别触发诊断。开放目标保留记录。隐藏干净引理桥接传递边，试图掩盖公理、缺口或原生计算会拒绝。5 项自动化专项通过 |
| 预算 | 60 个引理节点、40 个证明块优先保留疑点。保护证据超过预算时仍保留完整路径。不同且不可折叠的干净叶子也可能使证明块数超过 40，运行指南已写明 |
| 实际渲染 | 使用 Pele 1.9.0 经正式 `render.mjs` 生成四份 SVG。Chromium 分别以亮、暗主题检查引理图、`sorry`、开放目标与错误步骤，共 8 组。对照实际节点的标签、形状、填色、描边和几何。浏览器截图接口超时，留存了实际 SVG 和计算样式 |
| 发布一致性 | 并发争同一空目录只有一份完整结果，重跑保留原件。Linux 的真实中断与安装入口由 [11](11-routing.md) 验收 |

[回放脚本](../../../../../../../../scripts/check-lean-replay.mjs) · [回归用例](../../../../../../../../tests/lean-replay.test.mjs) · [主题 CSS](../../../../../../../../skills/dev/dev-statechart/assets/theme.css)

原件在 `temp/dev/upstream-dev-implementation/graphs/`。`validation.json` 及十个具名目录保存逐例产物，`formal-replay.log` 和 `lean-replay-tests.log` 记录正式脚本输出。`theme-check/computed-style.json` 和同目录 SVG 是实际浏览器观测对象。真实 Lean 运行的归属与回放来源分别记录。[08 真实定理](08-lean-audit.md)
