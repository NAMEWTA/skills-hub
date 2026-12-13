# 06 父项与只读查询验收

[原票](../tasks/06-parent-tickets.md)的 D4 已实施。[票据模板](../../../../../../../../skills/dev/dev-plan/references/plan-template.md)和[出票方法](../../../../../../../../skills/dev/dev-plan/references/vertical-slicing.md)采用 Matt `engineering/to-tickets/SKILL.md` 的可选「父项标题与引用」。[GitHub 操作](../../../../../../../../skills/dev/dev-issue/references/github-operations.md#查询父项下的可认领项)采用 `engineering/setup-matt-pocock-skills/issue-tracker-github.md` 的原生关系、按父项顺序过滤与正文后备读取，明确保留未知依赖。

用 Node.js v24.21.0 运行 `node temp/dev/upstream-dev-implementation/methods/run-parent-tickets.mjs`，查询隔离捕获数据。原生路径验证从第一页走到第二页。正文后备路径逐项读取，保留相同顺序。两条路径均按规则排除已关闭、已指派和仍有开放阻塞的子项，未纳入不属于父项的同名工单。排在候选前的 #15 依赖待查，首个已确认候选为「解析配置」#18，输出完整跟踪器引用。

有真实父工单时的示例草稿带实际标题与引用。无父工单的本地草稿省略该栏。运行日志只有 GET 读取，隔离来源前后 SHA-256 相同。原件为 `temp/dev/upstream-dev-implementation/methods/parent-read-only.json` 和 `parent-tickets.log`。这一验收覆盖方法的数据判断与分页顺序，未连接 GitHub。
