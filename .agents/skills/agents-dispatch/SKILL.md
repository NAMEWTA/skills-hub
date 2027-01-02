---
name: agents-dispatch
description: 按团队或临时要求分工、估算并发、派遣、编排波次与接续 Agent。提供极简 YAML 任务/报告模板、7 列 6 态总账、只读态势简报与写工作区互斥检查，支持门禁阻断、连续失败熔断、跨项目交接与中断恢复。只查容量、状态或预览时不启动。
---

# 安排本批协作与编排

由当前负责人使用本方法，不额外创建调度员。接收原任务、已就绪输入、目标和验收条件。单项或强耦合任务按[委派成本矩阵](references/dispatch.md#委派成本与上下文保护)直接自做，不强行建档。按用户要求选择交付范围。

| 请求 | 操作与停止点 |
| --- | --- |
| 只问容量 | 读[主机资源](references/host-resources.md)，按[容量答复](assets/environment.md)报告建议、依据和未知，不要求先选团队 |
| 只看安排、只查态势 | 读[分工与编排](references/dispatch.md)；已有主题可运行 [dispatch.mjs](scripts/dispatch.mjs) `status`/`check` 只读汇总，不预留、不发信、不写记录 |
| 安排人员、编排波次或恢复 | 先核实下方条件，按[交接与通道能力](references/delivery.md)处理。正式协作先读[派遣记录与恢复](references/persistence.md) |
| 只保存或调整团队 | 交给可用的 `agents-team-setup`。不持久改动团队、通道或宿主设置 |

## 从团队约定到本批编排

1. **选队与批次目录。** 只有本次明确选队、项目有效约定点名或接续同一任务时，才从本项目 `.agents/skills-hub/agents/team/<team_name>.md` 只读沿用已初始化的组织职责、四列角色隔离、`max_agents`、`autonomy`、`retry_budget` 以及已选定的派遣工具与交流方式。核实项目根与单段名称，逐层拒绝链接与越界；多队并存时不猜队，同名队不跨项目继承；未选队按当次临时要求工作，不依赖设置包。正式协作按[主题目录创建与复用](references/persistence.md#主题目录的创建与复用)建或复用 `dispatch/<日期-主题>/`。
2. **核算名额与隔离。** 读取含主会话的 `max_agents` 与角色表，先满足同时在场且不可兼任的岗位。区分工作份数、独立判断次数与同时占用会话数。同项目存在多个 `active` 主题时用 `dispatch.mjs status` 去重核算跨主题总占用；并按[主机资源](references/host-resources.md)核对硬件与重任务余量。同一 `workspace` 同一时刻只允许 1 个在途 `mode: write` 派遣。
3. **沿用并验真通道能力。** 优先使用已选 `team.md` 敲定的派遣工具；仅在团队留待执行期确认、用户当次临时覆盖或无队协作时才补问途径，且绝不回写团队文件。投递前按[通道能力核对矩阵](references/delivery.md#通道能力核对矩阵)逐项验真目录绑定、只读沙箱、续派与停写能力，并按[会话选择](references/dispatch.md#选择会话)决定续派持久 `session_id` 或另开新上下文（一次性通道统一记 `ephemeral:<dispatch_id>`）。
4. **建档、门禁与熔断。** 正式派遣使用含极简 YAML frontmatter 的[主题](assets/topic.md)、[任务单](assets/task.md)、[执行报告](assets/report.md)与 7 列 6 态[清单](assets/manifest.tsv)，优先通过 `dispatch.mjs` 独占准备与原子迁移状态。合入前必须核对开放阻断门禁（`blocking`）与工作区外部漂移；同一切片连续阻断或退回达到 `retry_budget` 立即熔断停扇出，转根因定位或升级用户。批次收口后将 `topic.md` 置 `status: closed`。

## 独立容量查询

只在用户查询容量、需要验证运行条件或执行前需核对实际资源时，读[主机资源与准入](references/host-resources.md)。单独查询在对话中按[容量答复模板](assets/environment.md)给出当前建议、证据和未知项。只有另行明确要求保存报告时才写到指定位置，不默认生成环境文件；原始采样留项目根 `temp/skills-hub/agents/`。

默认只读调查宿主与业务环境，不为生成报告自动安装依赖、构建、跑测试、创建会话/工作树或清理文件。校准须有授权并约定上限与停止条件；没有稳定可比样本不宣称最优。
