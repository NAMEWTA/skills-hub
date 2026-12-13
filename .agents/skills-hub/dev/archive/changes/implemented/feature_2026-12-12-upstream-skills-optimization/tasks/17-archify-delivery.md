# 17 核实 Archify 交付事务和 PR 附件

一次 Archify 交付失败或重试不会错发旧文件，也不会破坏其他人刚写入的产物。

[规格 R4](../spec.md) · [逐文件影响](../source/upstream-delta.md) · [计划](../plan.md) · P0 · [已实施](../evidences/17-archify-delivery.md)

直接依赖为 [02](02-assessment.md)。使用 02 的来源分析与本地取舍。

## 范围与做法

负责 `bin/` 27 项、`pr/` 4 项及交付约定。保留 bin/cli 的职责拆分与 visual-check 系列模块。核对候选位置、目标所有权、摘要、回执、失败日志与暂存文件的顺序。按失败来源或实物与来源确已不存在的证据决定何时移除日志。

在拟集成版本的隔离副本核对命令、动态导入、执行位与浏览器检查。对外附件只用本地替身，禁止向真实 PR 发布。

## 验收

- 成功交付后回执能定位同一文件。候选变动、回执不符、写入中断或修复失败时拒绝误发，外部并发编辑保持原样。
- 在构建与模拟挂载之间替换目标，确认提交给替身的是核实过的暂存字节或操作拒绝。留存失败日志和恢复证据，交 21。

## 核对入口

[materials/archify/zh/references/delivery-contract.md](../../../../../../../../materials/archify/zh/references/delivery-contract.md) · [materials/archify/upstream/bin/cli/delivery-transaction.mjs](../../../../../../../../materials/archify/upstream/bin/cli/delivery-transaction.mjs) · [materials/archify/upstream/bin/cli/delivery-journal.mjs](../../../../../../../../materials/archify/upstream/bin/cli/delivery-journal.mjs) · [materials/archify/upstream/pr/attach-common.mjs](../../../../../../../../materials/archify/upstream/pr/attach-common.mjs) · [upstream-skills/zh-archify/bin/archify.mjs](../../../../../../../../upstream-skills/zh-archify/bin/archify.mjs)
