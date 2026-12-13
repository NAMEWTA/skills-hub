# 17 核实 Archify 交付事务和 PR 附件

[验收票](../tasks/17-archify-delivery.md) · [规格 R4](../spec.md) · [Archify 逐文件清单](../../../../../../../../materials/archify/manifest.tsv)

2026-12-12，Windows，Node.js 24.21.0。在 `0a62643` 工作树上，使用固定来源 `0533457447cf40c351ac2a1744ab642053b88a01` 的完整 3.3.5 中文候选包。使用本仓安装器将候选包安装到隔离项目，以下命令中的 `bin/archify.mjs` 指该项目 `.agents/skills/zh-archify/` 内的入口。过程文件在本机 `temp/dev/opt-arch/`。

## 交付事务

在临时目录以 `node bin/archify.mjs deliver architecture input.json out.html --json` 交付。用 `fault.mjs` 在真实检查器成功返回后更换候选内容或篡改回执摘要，在旧 HTML 存在和目标缺失两种状态核对结果。`delivery2.log` 与 `delivery/` 中的回执记录了以下行为。

- 候选变动和摘要不符均退出 1，给出 `delivery/receipt-invalid`。既有 HTML 仍是原字节，写入 failed 来源记录后清除 pending。两条路径原本均不存在时未发布任何产物，核实缺失后清除 pending。
- 模拟来源文件发布时的 EIO，命令返回 `delivery/commit`，保留原 HTML 与 pending。解除故障后同目录重试成功，来源中的摘要与实际 HTML 一致，pending 消失。
- EIO 同时伴随其他写入者占用 HTML 时返回 `delivery/commit-recovery-required`。竞争内容、恢复目录、旧文件备份和 pending 均保留。未尝试覆盖竞争者恢复。

首次试验发现，原版在检查后原地改写同一 inode 时仍成功覆盖外部内容。见 `delivery.log`。在 [交付命令](../../../../../../../../upstream-skills/zh-archify/bin/cli/delivery-command.mjs) 的渲染前捕获中记录已有目标的摘要和字节数。[事务提交](../../../../../../../../upstream-skills/zh-archify/bin/cli/delivery-transaction.mjs)和[失败来源写入](../../../../../../../../upstream-skills/zh-archify/bin/cli/delivery-provenance.mjs)在取得旧文件绑定时比较这些值。原用例复跑返回 `output/target-changed`，竞争内容未变。后续仍沿用已有的备份前后绑定复查、隔离移除、独占硬链接发布与回读。检查无法禁止其他进程通过已打开的句柄在最后一次检查后继续写入，使用边界见[交付契约](../../../../../../../../upstream-skills/zh-archify/references/delivery-contract.md)。

## PR 附件

用 `pr build examples/checkout-ledger.pr-pack.json --out-dir mock-pr --json` 构建。向已安装包的 `attachPrPack` 注入本地 gh 函数，在附件校验后首次调用替身时改写构建产物。替身收到 6 个独立暂存路径，逐份 SHA-256 与构建回执一致，返回时均清理。保留改写再调用一次，预检在调用替身前以 `pr-attach/attachment-drifted` 拒绝。见 `pr.mjs` 与 `pr.log`。未向任何远端 PR 或 MR 写入。

## 并发复查和自动修复

- 在已安装包上运行 [check:upstream 的等长写入回归](../../../../../../../../scripts/check-upstream-runtime.mjs)，分别在检查器通过后将 HTML 或来源文件原地由 old 改为 new。两次均以状态 1 和 output/target-changed 拒发，保留 new。另在检查器摘要不符的同时原地改写来源，失败标记未覆盖 new。在移除旧 HTML 后、独占链接创建前由替身占据目标，返回 commit-recovery-required 并保留新占用者及 pending。见 `late.mjs`、`late.log`。
- 运行 `restore.mjs`，以本地 Git 提交 0a62643 的 install.mjs 为固定证据，将终点行故意设为 99999。命令自动缩减行范围，随后模拟浏览器缺失。无外部修改时以状态 2 退出且 autoRepair.outcome=reverted，候选文件摘要恢复。模拟修复后外部追加换行时返回 restore-failed，保留编辑。两次都没有保留 current 来源标记。见 `restore.log`、`delivery/reverted.log` 与 `delivery/restore-failed.log`。
