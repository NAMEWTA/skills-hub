# 03 重构 agents-dispatch 持久化契约与 dispatch.mjs 工具验收报告

- 对应票据：[03-dispatch-schema-and-cli.md](../tasks/03-dispatch-schema-and-cli.md)
- 执行时间：2027-01-02

## 实际交付

1. 升级 4 份持久化模板至极简硬消费 YAML frontmatter（零 `: null`、零冗余字段）与 7 列 TSV 表头：
   - [assets/manifest.tsv](../../../../../../../../skills/agents/agents-dispatch/assets/manifest.tsv)（`dispatch_id`/`task_id`/`role`/`session_id`/`status`/`result`/`predecessor`）
   - [assets/topic.md](../../../../../../../../skills/agents/agents-dispatch/assets/topic.md)（4 必填 + 4 可选）
   - [assets/task.md](../../../../../../../../skills/agents/agents-dispatch/assets/task.md)（8 必填 + 1 可选）
   - [assets/report.md](../../../../../../../../skills/agents/agents-dispatch/assets/report.md)（6 必填 + 1 可选）
2. 实现零依赖确定性工具 [scripts/dispatch.mjs](../../../../../../../../skills/agents/agents-dispatch/scripts/dispatch.mjs)（`check`/`status`/`next-id` 严格只读，`init`/`prepare`/`transition` 独占新建与原子替换，含三重互斥、跨 `active` 主题去重汇总与连续阻断熔断预警），并移除旧 `scripts/check-dispatch.mjs`。
3. 重写 [references/persistence.md](../../../../../../../../skills/agents/agents-dispatch/references/persistence.md) 与 [tests/agents-dispatch.test.mjs](../../../../../../../../tests/agents-dispatch.test.mjs)。

## 过程中发现并修复的问题

- 首跑单测发现：执行者先将 `reportNN.md` 落盘时，清单原行仍为 `running` + `-`，`transition` 调用前检若强要求所有行 `result === report.result` 会阻断正常登记。已调整为：对 `reported`/`accepted`/`rejected` 严格要求 `result` 同步，对尚未登记终态的 `running`/`prepared`/`cancelled` 仍校验 `reportNN.md` 身份并允许原行 `result` 暂为 `-`，再经 `transition` 原子同步。

## 验证结果

| 命令 / 检查 | 退出码 | 实际结果 |
| --- | --- | --- |
| `node --test tests/agents-dispatch.test.mjs` | 0 | 4/4 套综合场景全通过（连续 10 次续派、`ephemeral:` 不可复用、同会话/同切片/同写工作区三重互斥与多只读放行、盲审 `blocking: true` 触发熔断及复验解除、跨 `active` 主题去重、`closed` 主题禁新派、旧格式/未知字段/`: null`/迟到旧回执拦截、只读零写入快照） |
| `node scripts/check-persistence-roots.mjs` | 0 | 零跨域持久化路径违规 |
