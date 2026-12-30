# 一支团队用一份文件约定协作方式

2026-12-30 · `2026-12-30-dev-team-setup` · [实施与交付授权](source/implementation.md) · [实施验收](evidence.md)

每份团队文件先写全队最多能并行多少个 Agent，再按角色写人数与职责。用户指定角色和人数边界，Lead 按任务决定具体分配。派遣方式与交流方式由用户分别选择。

[初始委托和参考规范](source/request.md) · [补充要求](source/team-rules.md) · [并发上限要求](source/agent-limits.md) · [角色人数要求](source/role-counts.md) · [行为规格](spec.md) · [四份团队样稿](examples.md) · [实施计划](plan.md)

## 全队设上限，各角色分别约定人数

[最大并行 Agent 数](spec.md#每队必须有明确的最大并行-agent-数)是每队必填的正整数，含主会话。“最多 4 个 Agent”允许再安排 3 位协作者，“1 Lead 加最多 4 个 Worker”则共 5 个 Agent。

[完整交付样稿](examples.md#多人协作交付)含 Lead 最多并行 9 个 Agent。角色设为 Lead 1、架构 1、审查 1–3、实现 1–5。各角色上限相加为 10，实际同时参与的会话仍须控制在 9 个以内。Lead 按需启用角色，另行遵守工作区和写入限制。

[角色人数](spec.md#角色人数怎样填写和校验)可写固定值、下限、上限或范围。按需角色的下限在启用时生效。全程必需或有明确触发条件的角色按约定安排。团队文件不预排每种场景的人员组合。

## 保留的约定

- 用户决定派遣方式。可以选原生 subagent、指定工具、接续已有会话或不派人。
- 用户另行决定交流方式。派人可用同一工具，任务与结果可以按用户意愿通过消息、指定模板或项目既有协议交换。选定其中一项不会替用户决定另一项。
- 每份团队文件都带完整的通用派遣规则。独立打开文件即可了解怎样判断分工、连续派任务、压缩后继续和逐项验收。
- 环境只保留项目的稳定要求。实际执行条件可以收紧当次安排，不改写团队上限。

## 为什么要改入口

对照 `eafb86b2a5f3d7b5d21294afd9ea3bc78913e285` 的 `skills/dev/dev-setup/`，现有入口和宿主提示优先生成 `context/environment.md`。团队另存于 `context/team/<team_name>.md`，会话续派段落还需要用户主动选择。

入口改名为 `dev-team-setup`。沿用原团队目录，按项目和用户要求初始化。用户可以选 1 Lead + N Worker、观察员或其他分工。初始化只交付团队配置。

## 取舍依据

- 用户举例的 `tools-herdr-core` 支持短任务消息及[文件协作](../../../../../docs/usage/herdr-coordination.md)。已对照其 `topic.md`、`manifest.tsv`、`task.md` 和 `report.md`。同一执行者可接多项任务，任务与回执分别对应。示例只展示用户明确选择这套协作方式的情况。
- [上次团队入口调整](../../archive/changes/implemented/refactor_2026-11-24-explicit-team-context/evidence.md)已取消其他阶段重复提示配置。本次改变保存内容，保留同批沿用、无关任务不继承的边界。
- [容量评估验收](../../archive/changes/implemented/feature_2026-11-25-dev-setup-capacity/evidence.md)保留原有资源判断的适用条件，按实际执行或用户单独查询需要使用。
- [委派归属调整](../2026-12-29-dev-workflow-video/tasks/11-delegation.md)已分别安排委派决策、通用简报与实施验收。团队文件写清本项目的角色、人数约束和协作选择，执行仍沿用现有流程。
- [外部方法对照](../../../../../materials/methods.md#项目团队初始化与会话复用)比较了续派和新建、按角色限制工具和实际权限、任务状态和真实结果。实施时核对了公开资料与安装后的实际文件，未在各厂商产品上运行真实团队。
