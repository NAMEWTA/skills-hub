# 19 核对图形布局、校验器与导出

[验收票](../tasks/19-archify-render.md) · [规格 R4](../spec.md) · [Archify 逐文件清单](../../../../../../../../materials/archify/manifest.tsv)

2026-12-12，Windows，Node.js 24.21.0。在 `0a62643` 工作树上，使用固定来源 `0533457447cf40c351ac2a1744ab642053b88a01` 的完整 3.3.5 中文候选包。使用本仓安装器将候选包安装到隔离项目，以下命令中的 `bin/archify.mjs` 指该项目 `.agents/skills/zh-archify/` 内的入口。过程文件在本机 `temp/dev/opt-arch/`。

## 十类图与布局

[命令入口](../../../../../../../../upstream-skills/zh-archify/bin/archify.mjs)在 Chrome 158.0.8127.108 实跑。用 `render.mjs` 从包内示例准备候选，`cases.mjs` 构造边界，`finalize.mjs` 逐个调用 `finalize <type> <input.json> <output.html> --quality standard --json`。修订后各回执位于 `finalize/`，来源与实物摘要相符。

| 类型 | 实测结果 |
| --- | --- |
| Architecture、Lifecycle、Tree、Timeline、Waterfall | 分别使用 web-app、agent-run、payment-platform、payment-incident、checkout-request，完整交付各阶段及浏览器检查通过。 |
| Workflow | 首次 release-delivery 在改用 standard 后被浏览器以 viewport-overflow 拒绝，同时发现分组标题遮挡。保留失败记录 `renders/workflow.log`。使用独立的准备、检查、交付三节点 v2 流程 `flow.json` 完整通过。没有修改上游示例来掩盖诊断。 |
| Dataflow | 初次删除 event-stream 的行号仍保留手工路由，触发 endpoint-side-direction。改用三阶段自动布局样本，省略行号可完整交付。分别固定 0 至 4 均通过 validate，−1、5、缺 stage 均退出 1。 |
| ERD | 六表单列的 `tall.json` 通过，浏览器判断为 readable-vertical-scroll。实际 1440×900 视口下页面高 1690，滚动 122px 后仍能读字段，见 `images/tall.png`。 |
| Sequence | 原生时序图完整通过。去掉所有消息 id 仍可校验，首条添加 payload 却不加 id 时报 payload/missing-id，补上 id 恢复。 |
| Class | 支付类图删除关系 id 仍可交付。将两处支付网关目标写错，得到两条 unknown-endpoint。根据原示例确认 `payment_gateway`，第二条的 verifiedRepairAt 指回第一条。按 verifiedRepair 中的顺序替换第 0、2 条关系的 to，逐项对回源关系，再完整 finalize 通过。 |

## 导出与证据

运行 `export-svg architecture`、`story draft`、`story attach`、`story svg --theme both` 和 `compare architecture`。空白故事草稿被拒绝，补齐开场、结束和要点正文后导出成功。双主题原生、故事及静态 SVG 共 6 份，以及附加故事的 HTML 均保留 users-to-cdn、HTTPS、Redis、CloudFront 等标识与文案。对 checkout-platform 的 base/head 文件和输出 HTML 分别复核 SHA-256。差异报告 28/28 检查通过，显示新增 Fraud Gate、移除 Session Cache，authorize-payment 的来源由 orders 改为 fraud。这里验证编写的 IR 对比，未推断运行影响，也未测试 MP4 或 WebM。

原始记录在 `cases/`、`renders/`、`finalize/`、`clean/delta.receipt.json` 和 `integrate.log`。完整交付使用覆盖各类型的样本，不代表所有内置示例的任意布局都可通过。
