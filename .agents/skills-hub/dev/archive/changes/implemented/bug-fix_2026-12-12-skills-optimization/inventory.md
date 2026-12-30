# 逐文件处理建议

> 2026-12-30 修链。上限探索技能已移除，相关文件链接改指本次审查的源码快照 `b522880d`，原结论保留。

[返回计划](plan.md) · [查阅口径](audit.md) · [项目](#项目) · [dev](#dev) · [home](#home) · [ops](#ops) · [system](#system)

快照 `b522880d`。617 个文件中，596 个本轮保留，19 个拟改写，2 个兼有改写和精简。没有建议整份删除的文件。按文件归类，多项建议用不同编号关联。B04 的短描述与复用条件归入改写。

表中的保留表示本轮没有足够依据改动。常规条目说明保留其职责的理由，重点项链接到对应差异或待决事项。这是静态清点与重点对读，未逐条在真实宿主运行。可选的表达试验和附加建议均不计入前两批。

## 项目

61 个文件，5 个进入前两批。

### 本仓导航与维护资料

| 文件 | 建议 | 理由 |
| --- | --- | --- |
| [`.agents/dev/AGENTS.md`](../../../../AGENTS.md) | 保留 | 保留“开发资料导航”的目录职责，便于从正确范围接续任务。 |
| [`.agents/dev/archive/AGENTS.md`](../../../AGENTS.md) | 保留 | 本地归档索引含项目定制，需要按原样保留。 |
| [`.agents/dev/archive/changes/implemented/AGENTS.md`](../AGENTS.md) | 保留 | 保留“已交付的变更历史”的目录职责，便于从正确范围接续任务。 |
| [`.agents/dev/archive/changes/rejected/AGENTS.md`](../../rejected/AGENTS.md) | 保留 | 保留“明确不实施的变更历史”的目录职责，便于从正确范围接续任务。 |
| [`.agents/dev/changes/AGENTS.md`](../../../../changes/AGENTS.md) | 保留 | 保留“当前变更”的目录职责，便于从正确范围接续任务。 |
| [`.agents/dev/context/AGENTS.md`](../../../../context/AGENTS.md) | 保留 | 保留“开发环境与任务上下文”的目录职责，便于从正确范围接续任务。 |
| [`.agents/dev/deploy/AGENTS.md`](../../../../deploy/AGENTS.md) | 保留 | 保留“历史部署资料与项目发布”的目录职责，便于从正确范围接续任务。 |
| [`.agents/dev/deploy/npm/runbook.md`](../../../../deploy/npm/runbook.md) | 保留 | 保留“npm 与 GitHub 发布记录”的现行说明，未发现需要随本批改变的约定。 |
| [`.agents/dev/notes/AGENTS.md`](../../../../notes/AGENTS.md) | 保留 | 本地知识索引含项目定制，安装覆盖可能丢失入口。 |
| [`.agents/dev/notes/context/home-website.md`](../../../../notes/context/home-website.md) | 保留 | 保留项目对“Home 网站维护脉络”的事实或历史取舍，供后续任务追溯。 |
| [`.agents/dev/notes/errors/verification-and-build.md`](../../../../notes/errors/verification-and-build.md) | 保留 | 保留项目对“Windows 验证与静态制品的常见误判”的事实或历史取舍，供后续任务追溯。 |
| [`.agents/dev/notes/glossary.md`](../../../../notes/glossary.md) | 保留 | 保留项目对“开发验收术语”的事实或历史取舍，供后续任务追溯。 |
| [`.agents/dev/notes/index.md`](../../../../notes/index.md) | 保留 | 保留项目对“skills-hub 项目知识”的事实或历史取舍，供后续任务追溯。 |
| [`.agents/dev/notes/reflection-2026-12-02.md`](../../../../notes/reflection-2026-12-02.md) | 保留 | 保留项目对“2026-12-02 开发会话反思”的事实或历史取舍，供后续任务追溯。 |
| [`.agents/dev/project/AGENTS.md`](../../../../project/AGENTS.md) | 保留 | 保留“项目配置”的目录职责，便于从正确范围接续任务。 |
| [`.agents/skills/skills-hub-release/SKILL.md`](../../../../../../skills/skills-hub-release/SKILL.md) | 保留 | 双触发与标签语义需维护者选择，见 [D3](decisions.md#d3)。 |
| [`.agents/system/AGENTS.md`](../../../../../system/AGENTS.md) | 保留 | 保留“系统维护资料”的目录职责，便于从正确范围接续任务。 |

### 根文件

| 文件 | 建议 | 理由 |
| --- | --- | --- |
| [`AGENTS.md`](../../../../../../../AGENTS.md) | 改写 | [B01](proposals/02-routing.md#b01) 在项目入口明示当前指令、只读要求与技能默认行为的优先关系，保留安全和授权边界。 |
| [`CHANGELOG.md`](../../../../../../../CHANGELOG.md) | 保留 | 历史版本记录是选择依据，文案更新不能改变已发布事实。 |
| [`README.md`](../../../../../../../README.md) | 保留 | 保留安装入口，固定版本示例另列为[可选项 E1](decisions.md#e1)。 |
| [`THIRD_PARTY_NOTICES.md`](../../../../../../../THIRD_PARTY_NOTICES.md) | 保留 | 来源与许可用于追溯，不能按字数精简。 |

### 维护与使用指南

| 文件 | 建议 | 理由 |
| --- | --- | --- |
| [`docs/README.md`](../../../../../../../docs/README.md) | 改写 | [A15](proposals/01-corrections.md#a15) 区分环境运行记录与本仓 npm 及 GitHub Release 核验记录，避免按错误目录归档。 |
| [`docs/development/environment.md`](../../../../../../../docs/development/environment.md) | 保留 | 保留“开发环境、资源与团队配置”的现行说明，未发现需要随本批改变的约定。 |
| [`docs/development/handoff.md`](../../../../../../../docs/development/handoff.md) | 保留 | 保留“开发交接与接续”的现行说明，未发现需要随本批改变的约定。 |
| [`docs/development/issue-sources.md`](../../../../../../../docs/development/issue-sources.md) | 保留 | 保留“报告来源、初始化与持续任务”的现行说明，未发现需要随本批改变的约定。 |
| [`docs/development/issues.md`](../../../../../../../docs/development/issues.md) | 保留 | 保留“用 dev-issue 撰写和维护 Issue”的现行说明，未发现需要随本批改变的约定。 |
| [`docs/development/method-ownership.md`](../../../../../../../docs/development/method-ownership.md) | 保留 | 保留“开发技能的方法归属”的现行说明，未发现需要随本批改变的约定。 |
| [`docs/development/prototype.md`](../../../../../../../docs/development/prototype.md) | 保留 | 保留“可交互原型与可视化意图确认”的现行说明，未发现需要随本批改变的约定。 |
| [`docs/development/ui-design.md`](../../../../../../../docs/development/ui-design.md) | 保留 | 保留“提取设计规范、审计和优化 UI”的现行说明，未发现需要随本批改变的约定。 |
| [`docs/development/workflow.md`](../../../../../../../docs/development/workflow.md) | 保留 | 保留“开发流程与衔接”的现行说明，未发现需要随本批改变的约定。 |
| [`docs/home/method-ownership.md`](../../../../../../../docs/home/method-ownership.md) | 保留 | 保留“Home 方法归属”的现行说明，未发现需要随本批改变的约定。 |
| [`docs/home/overview.md`](../../../../../../../docs/home/overview.md) | 保留 | 保留“使用个人 Home”的现行说明，未发现需要随本批改变的约定。 |
| [`docs/home/sources.md`](../../../../../../../materials/methods.md#home-来源与适配) | 保留 | 保留“Home 来源与适配”的现行说明，未发现需要随本批改变的约定。 |
| [`docs/home/validation.md`](../../../../../../../docs/home/validation.md) | 保留 | 保留“Home 验证”的现行说明，未发现需要随本批改变的约定。 |
| [`docs/maintenance/development-constraints.md`](../../../../../../../docs/maintenance/development-constraints.md) | 保留 | 保留“技能维护与上游同步约束”的现行说明，未发现需要随本批改变的约定。 |
| [`docs/maintenance/release.md`](../../../../../../../docs/maintenance/release.md) | 保留 | 保留现行发布入口与制品核验，见 [D3](decisions.md#d3)。 |
| [`docs/maintenance/skill-authoring.md`](../../../../../../../docs/maintenance/skill-authoring.md) | 改写 | [A14](proposals/01-corrections.md#a14) 补齐遗漏的 Home 持久化根，并说明已有 Home 入口的所有权。 |
| [`docs/maintenance/skill-quality.md`](../../../../../../../docs/maintenance/skill-quality.md) | 保留 | 保留“技能入口预算与检查”的现行说明，未发现需要随本批改变的约定。 |
| [`docs/maintenance/validation.md`](../../../../../../../docs/maintenance/validation.md) | 保留 | 保留“验证指南”的现行说明，未发现需要随本批改变的约定。 |
| [`docs/operations/method-ownership.md`](../../../../../../../docs/operations/method-ownership.md) | 保留 | 保留“ops 方法归属”的现行说明，未发现需要随本批改变的约定。 |
| [`docs/operations/overview.md`](../../../../../../../docs/operations/overview.md) | 保留 | 现场操作和历史记录的审计语义尚待 [D2](decisions.md#d2) 决定。 |
| [`docs/operations/validation.md`](../../../../../../../docs/operations/validation.md) | 保留 | 保留“ops 验证方法”的现行说明，未发现需要随本批改变的约定。 |
| [`docs/reference/architecture.md`](../../../../../../../docs/reference/architecture.md) | 改写 | [A12](proposals/01-corrections.md#a12) 架构概览对齐技能补选、忽略项及已有 Home 入口的处理方式，保留安装边界。 |
| [`docs/reference/knowledge.md`](../../../../../../../docs/reference/knowledge.md) | 保留 | 保留“知识、记忆与归档”的现行说明，未发现需要随本批改变的约定。 |
| [`docs/reference/persistence-roots.md`](../../../../../../../docs/reference/persistence-roots.md) | 保留 | 保留“领域持久化目录与迁移”的现行说明，未发现需要随本批改变的约定。 |
| [`docs/reference/resources.md`](../../../../../../../docs/reference/resources.md) | 保留 | 保留“资源组织与完整性”的现行说明，未发现需要随本批改变的约定。 |
| [`docs/usage/herdr-coordination.md`](../../../../../../../docs/usage/herdr-coordination.md) | 保留 | 保留“Herdr 协作与文件通信”的现行说明，未发现需要随本批改变的约定。 |
| [`docs/usage/installation.md`](../../../../../../../docs/usage/installation.md) | 改写 | [A13](proposals/01-corrections.md#a13) 说明取消勾选在选择展示站时的例外，用户可按最终清单核对实际安装范围。 |
| [`docs/usage/upstream-skills.md`](../../../../../../../docs/usage/upstream-skills.md) | 保留 | 保留“上游独立中文技能”的现行说明，未发现需要随本批改变的约定。 |

### 持久化模板

| 文件 | 建议 | 理由 |
| --- | --- | --- |
| [`scripts/persistence/archive.md`](../../../../../../../scripts/persistence/archive.md) | 保留 | 保留“历史归档”的初始化模板，避免改变新安装项目的导航。 |
| [`scripts/persistence/changes.md`](../../../../../../../scripts/persistence/changes.md) | 保留 | 保留“当前变更”的初始化模板，避免改变新安装项目的导航。 |
| [`scripts/persistence/context.md`](../../../../../../../scripts/persistence/context.md) | 保留 | 保留“开发环境与任务上下文”的初始化模板，避免改变新安装项目的导航。 |
| [`scripts/persistence/deploy.md`](../../../../../../../scripts/persistence/deploy.md) | 保留 | 保留“历史部署资料与项目发布”的初始化模板，避免改变新安装项目的导航。 |
| [`scripts/persistence/dev.md`](../../../../../../../scripts/persistence/dev.md) | 保留 | 保留“开发资料导航”的初始化模板，避免改变新安装项目的导航。 |
| [`scripts/persistence/home.md`](../../../../../../../scripts/persistence/home.md) | 保留 | 保留“Home 工作入口”的初始化模板，避免改变新安装项目的导航。 |
| [`scripts/persistence/implemented.md`](../../../../../../../scripts/persistence/implemented.md) | 保留 | 保留“已交付的变更历史”的初始化模板，避免改变新安装项目的导航。 |
| [`scripts/persistence/notes.md`](../../../../../../../scripts/persistence/notes.md) | 保留 | 保留“项目长期知识”的初始化模板，避免改变新安装项目的导航。 |
| [`scripts/persistence/ops.md`](../../../../../../../scripts/persistence/ops.md) | 保留 | 保留“运维资料”的初始化模板，避免改变新安装项目的导航。 |
| [`scripts/persistence/project.md`](../../../../../../../scripts/persistence/project.md) | 保留 | 保留“项目配置”的初始化模板，避免改变新安装项目的导航。 |
| [`scripts/persistence/rejected.md`](../../../../../../../scripts/persistence/rejected.md) | 保留 | 保留“明确不实施的变更历史”的初始化模板，避免改变新安装项目的导航。 |
| [`scripts/persistence/system.md`](../../../../../../../scripts/persistence/system.md) | 保留 | 保留“系统维护资料”的初始化模板，避免改变新安装项目的导航。 |

## dev

357 个文件，8 个进入前两批。

### dev-architecture

| 文件 | 建议 | 理由 |
| --- | --- | --- |
| [`skills/dev/dev-architecture/SKILL.md`](../../../../../../../skills/dev/dev-architecture/SKILL.md) | 保留 | 保留“架构与接口设计”的触发范围及按任务进入具体方法的入口。 |
| [`skills/dev/dev-architecture/agents/openai.yaml`](../../../../../../../skills/dev/dev-architecture/agents/openai.yaml) | 保留 | 保留 dev-architecture 在技能选择器中的名称、说明与调用提示。 |
| [`skills/dev/dev-architecture/references/alternative-brief.md`](../../../../../../../skills/dev/dev-architecture/references/alternative-brief.md) | 保留 | 保留“架构候选执行者提示词”的专项判断依据，由对应任务按需读取。 |
| [`skills/dev/dev-architecture/references/alternative-designs.md`](../../../../../../../skills/dev/dev-architecture/references/alternative-designs.md) | 保留 | 保留“设计两次”的专项判断依据，由对应任务按需读取。 |
| [`skills/dev/dev-architecture/references/architecture-method.md`](../../../../../../../skills/dev/dev-architecture/references/architecture-method.md) | 保留 | 保留“架构设计”的专项判断依据，由对应任务按需读取。 |
| [`skills/dev/dev-architecture/references/dependency-design.md`](../../../../../../../skills/dev/dev-architecture/references/dependency-design.md) | 保留 | 保留“加深模块”的专项判断依据，由对应任务按需读取。 |
| [`skills/dev/dev-architecture/references/design-red-flags.md`](../../../../../../../skills/dev/dev-architecture/references/design-red-flags.md) | 保留 | 保留“设计危险信号”的专项判断依据，由对应任务按需读取。 |
| [`skills/dev/dev-architecture/references/design-review.md`](../../../../../../../skills/dev/dev-architecture/references/design-review.md) | 保留 | 保留“设计检查与依赖策略”的专项判断依据，由对应任务按需读取。 |
| [`skills/dev/dev-architecture/references/domain-modeling.md`](../../../../../../../skills/dev/dev-architecture/references/domain-modeling.md) | 保留 | 保留“领域建模”的专项判断依据，由对应任务按需读取。 |
| [`skills/dev/dev-architecture/references/module-design.md`](../../../../../../../skills/dev/dev-architecture/references/module-design.md) | 保留 | 保留“代码库设计”的专项判断依据，由对应任务按需读取。 |
| [`skills/dev/dev-architecture/references/rationale-template.md`](../../../../../../../skills/dev/dev-architecture/references/rationale-template.md) | 保留 | 保留“设计理由模板”的专项判断依据，由对应任务按需读取。 |

### dev-archive

| 文件 | 建议 | 理由 |
| --- | --- | --- |
| [`skills/dev/dev-archive/SKILL.md`](../../../../../../../skills/dev/dev-archive/SKILL.md) | 保留 | 保留“归档与项目记忆”的触发范围及按任务进入具体方法的入口。 |
| [`skills/dev/dev-archive/agents/openai.yaml`](../../../../../../../skills/dev/dev-archive/agents/openai.yaml) | 保留 | 保留 dev-archive 在技能选择器中的名称、说明与调用提示。 |
| [`skills/dev/dev-archive/assets/context.md`](../../../../../../../skills/dev/dev-archive/assets/context.md) | 保留 | 保留“模块或领域”的示例或输出结构，供相应流程直接使用。 |
| [`skills/dev/dev-archive/assets/decision.md`](../../../../../../../skills/dev/dev-archive/assets/decision.md) | 保留 | 保留“决定的主题”的示例或输出结构，供相应流程直接使用。 |
| [`skills/dev/dev-archive/assets/error.md`](../../../../../../../skills/dev/dev-archive/assets/error.md) | 保留 | 保留“错误模式”的示例或输出结构，供相应流程直接使用。 |
| [`skills/dev/dev-archive/assets/retrospective.md`](../../../../../../../skills/dev/dev-archive/assets/retrospective.md) | 保留 | 保留“需求 收尾”的示例或输出结构，供相应流程直接使用。 |
| [`skills/dev/dev-archive/references/active-notes.md`](../../../../../../../skills/dev/dev-archive/references/active-notes.md) | 保留 | 保留“现役笔记的维护”的专项判断依据，由对应任务按需读取。 |
| [`skills/dev/dev-archive/references/archive-method.md`](../../../../../../../skills/dev/dev-archive/references/archive-method.md) | 保留 | 保留“按未来价值归档项目笔记”的专项判断依据，由对应任务按需读取。 |
| [`skills/dev/dev-archive/references/archive-rationale.md`](../../../../../../../skills/dev/dev-archive/references/archive-rationale.md) | 保留 | 保留“当前知识与历史记录分开维护”的专项判断依据，由对应任务按需读取。 |
| [`skills/dev/dev-archive/references/change-closure.md`](../../../../../../../skills/dev/dev-archive/references/change-closure.md) | 保留 | 保留“Change 收尾、分类与重命名”的专项判断依据，由对应任务按需读取。 |
| [`skills/dev/dev-archive/references/consolidation.md`](../../../../../../../skills/dev/dev-archive/references/consolidation.md) | 保留 | 保留“知识提取、纠错与合并”的专项判断依据，由对应任务按需读取。 |
| [`skills/dev/dev-archive/references/decision-examples.md`](../../../../../../../skills/dev/dev-archive/references/decision-examples.md) | 保留 | 保留“决策记录示例”的专项判断依据，由对应任务按需读取。 |
| [`skills/dev/dev-archive/references/decision-format.md`](../../../../../../../skills/dev/dev-archive/references/decision-format.md) | 保留 | 保留“ADR 格式”的专项判断依据，由对应任务按需读取。 |
| [`skills/dev/dev-archive/references/glossary-format.md`](../../../../../../../skills/dev/dev-archive/references/glossary-format.md) | 保留 | 保留“领域词汇表格式”的专项判断依据，由对应任务按需读取。 |
| [`skills/dev/dev-archive/references/historical-notes.md`](../../../../../../../skills/dev/dev-archive/references/historical-notes.md) | 保留 | 保留“历史笔记的使用”的专项判断依据，由对应任务按需读取。 |
| [`skills/dev/dev-archive/references/index.md`](../../../../../../../skills/dev/dev-archive/references/index.md) | 保留 | 保留“本地材料导航”的专项判断依据，由对应任务按需读取。 |
| [`skills/dev/dev-archive/references/knowledge.md`](../../../../../../../skills/dev/dev-archive/references/knowledge.md) | 保留 | 保留“写入值得记住的项目知识”的专项判断依据，由对应任务按需读取。 |
| [`skills/dev/dev-archive/references/notes-guide.md`](../../../../../../../skills/dev/dev-archive/references/notes-guide.md) | 保留 | 保留“知识目录与笔记格式”的专项判断依据，由对应任务按需读取。 |
| [`skills/dev/dev-archive/references/retention-criteria.md`](../../../../../../../skills/dev/dev-archive/references/retention-criteria.md) | 保留 | 保留“哪些知识值得长期保留”的专项判断依据，由对应任务按需读取。 |
| [`skills/dev/dev-archive/references/retention.md`](../../../../../../../skills/dev/dev-archive/references/retention.md) | 保留 | 保留“保留、替代与归档”的专项判断依据，由对应任务按需读取。 |
| [`skills/dev/dev-archive/references/writing-guide.md`](../../../../../../../skills/dev/dev-archive/references/writing-guide.md) | 保留 | 保留“项目文字规范”的专项判断依据，由对应任务按需读取。 |

### dev-benchmark

| 文件 | 建议 | 理由 |
| --- | --- | --- |
| [`skills/dev/dev-benchmark/SKILL.md`](../../../../../../../skills/dev/dev-benchmark/SKILL.md) | 保留 | 保留“性能数字必须能被解释”的触发范围及按任务进入具体方法的入口。 |
| [`skills/dev/dev-benchmark/agents/openai.yaml`](../../../../../../../skills/dev/dev-benchmark/agents/openai.yaml) | 保留 | 保留 dev-benchmark 在技能选择器中的名称、说明与调用提示。 |
| [`skills/dev/dev-benchmark/assets/experiments.md`](../../../../../../../skills/dev/dev-benchmark/assets/experiments.md) | 保留 | 保留“持续优化记录”的示例或输出结构，供相应流程直接使用。 |
| [`skills/dev/dev-benchmark/assets/measurement.md`](../../../../../../../skills/dev/dev-benchmark/assets/measurement.md) | 保留 | 保留“性能比较”的示例或输出结构，供相应流程直接使用。 |
| [`skills/dev/dev-benchmark/references/hillclimb.md`](../../../../../../../skills/dev/dev-benchmark/references/hillclimb.md) | 保留 | 保留“围绕一个指标持续优化”的专项判断依据，由对应任务按需读取。 |
| [`skills/dev/dev-benchmark/references/measurement-checklist.md`](../../../../../../../skills/dev/dev-benchmark/references/measurement-checklist.md) | 保留 | 保留“基准测量检查清单”的专项判断依据，由对应任务按需读取。 |
| [`skills/dev/dev-benchmark/references/performance-issue.md`](../../../../../../../skills/dev/dev-benchmark/references/performance-issue.md) | 保留 | 保留“修复具体性能问题”的专项判断依据，由对应任务按需读取。 |
| [`skills/dev/dev-benchmark/references/runtime-forensics.md`](../../../../../../../skills/dev/dev-benchmark/references/runtime-forensics.md) | 保留 | 保留“对运行进程取证”的专项判断依据，由对应任务按需读取。 |
| [`skills/dev/dev-benchmark/references/trace-forensics.md`](../../../../../../../skills/dev/dev-benchmark/references/trace-forensics.md) | 保留 | 保留“对已有轨迹取证”的专项判断依据，由对应任务按需读取。 |

### dev-breakthrough

| 文件 | 建议 | 理由 |
| --- | --- | --- |
| [`skills/dev/dev-breakthrough/SKILL.md`](https://github.com/NAMEWTA/skills-hub/blob/b522880dba7906721871826dab79e62859d56fce/skills/dev/dev-breakthrough/SKILL.md) | 保留 | 保留“从第一性原理探索系统上限”的触发范围及按任务进入具体方法的入口。 |
| [`skills/dev/dev-breakthrough/agents/openai.yaml`](https://github.com/NAMEWTA/skills-hub/blob/b522880dba7906721871826dab79e62859d56fce/skills/dev/dev-breakthrough/agents/openai.yaml) | 保留 | 保留 dev-breakthrough 在技能选择器中的名称、说明与调用提示。 |
| [`skills/dev/dev-breakthrough/assets/report.md`](https://github.com/NAMEWTA/skills-hub/blob/b522880dba7906721871826dab79e62859d56fce/skills/dev/dev-breakthrough/assets/report.md) | 保留 | 保留“能力的提升空间与验证方案”的示例或输出结构，供相应流程直接使用。 |
| [`skills/dev/dev-breakthrough/references/limits.md`](https://github.com/NAMEWTA/skills-hub/blob/b522880dba7906721871826dab79e62859d56fce/skills/dev/dev-breakthrough/references/limits.md) | 保留 | 保留“怎样判断数量级提升是否可能”的专项判断依据，由对应任务按需读取。 |

### dev-build

| 文件 | 建议 | 理由 |
| --- | --- | --- |
| [`skills/dev/dev-build/SKILL.md`](../../../../../../../skills/dev/dev-build/SKILL.md) | 保留 | 保留“按规格实现”的触发范围及按任务进入具体方法的入口。 |
| [`skills/dev/dev-build/agents/openai.yaml`](../../../../../../../skills/dev/dev-build/agents/openai.yaml) | 保留 | 保留 dev-build 在技能选择器中的名称、说明与调用提示。 |
| [`skills/dev/dev-build/assets/action-contract.md`](../../../../../../../skills/dev/dev-build/assets/action-contract.md) | 保留 | 保留“状态界面与动作约定”的示例或输出结构，供相应流程直接使用。 |
| [`skills/dev/dev-build/references/action-ui.md`](../../../../../../../skills/dev/dev-build/references/action-ui.md) | 保留 | 保留“构建连接真实动作的状态界面”的专项判断依据，由对应任务按需读取。 |
| [`skills/dev/dev-build/references/behavior-preserving-refactor.md`](../../../../../../../skills/dev/dev-build/references/behavior-preserving-refactor.md) | 保留 | 保留“重构”的专项判断依据，由对应任务按需读取。 |
| [`skills/dev/dev-build/references/delegation.md`](../../../../../../../skills/dev/dev-build/references/delegation.md) | 保留 | 保留“委派与整合”的专项判断依据，由对应任务按需读取。 |
| [`skills/dev/dev-build/references/feature-delivery.md`](../../../../../../../skills/dev/dev-build/references/feature-delivery.md) | 保留 | 保留“功能开发”的专项判断依据，由对应任务按需读取。 |
| [`skills/dev/dev-build/references/implement-request.md`](../../../../../../../skills/dev/dev-build/references/implement-request.md) | 保留 | 保留“按请求实现”的专项判断依据，由对应任务按需读取。 |
| [`skills/dev/dev-build/references/implement-task-graph.md`](../../../../../../../skills/dev/dev-build/references/implement-task-graph.md) | 保留 | 保留“按任务图实现”的专项判断依据，由对应任务按需读取。 |
| [`skills/dev/dev-build/references/method-index.md`](../../../../../../../skills/dev/dev-build/references/method-index.md) | 保留 | 保留“本技能的方法与资源”的专项判断依据，由对应任务按需读取。 |

### dev-debug

| 文件 | 建议 | 理由 |
| --- | --- | --- |
| [`skills/dev/dev-debug/SKILL.md`](../../../../../../../skills/dev/dev-debug/SKILL.md) | 保留 | 保留“根因诊断与修复”的触发范围及按任务进入具体方法的入口。 |
| [`skills/dev/dev-debug/agents/openai.yaml`](../../../../../../../skills/dev/dev-debug/agents/openai.yaml) | 保留 | 保留 dev-debug 在技能选择器中的名称、说明与调用提示。 |
| [`skills/dev/dev-debug/references/bug-repair.md`](../../../../../../../skills/dev/dev-debug/references/bug-repair.md) | 保留 | 保留“缺陷修复”的专项判断依据，由对应任务按需读取。 |
| [`skills/dev/dev-debug/references/diagnostic-loop.md`](../../../../../../../skills/dev/dev-debug/references/diagnostic-loop.md) | 保留 | 保留“诊断手段与记录”的专项判断依据，由对应任务按需读取。 |
| [`skills/dev/dev-debug/references/diagnostic-method.md`](../../../../../../../skills/dev/dev-debug/references/diagnostic-method.md) | 保留 | 保留“缺陷诊断”的专项判断依据，由对应任务按需读取。 |
| [`skills/dev/dev-debug/references/manual-reproduction.md`](../../../../../../../skills/dev/dev-debug/references/manual-reproduction.md) | 保留 | 保留“人工参与的最小复现”的专项判断依据，由对应任务按需读取。 |
| [`skills/dev/dev-debug/references/method-index.md`](../../../../../../../skills/dev/dev-debug/references/method-index.md) | 保留 | 保留“本技能的方法与资源”的专项判断依据，由对应任务按需读取。 |

### dev-formal-verify

| 文件 | 建议 | 理由 |
| --- | --- | --- |
| [`skills/dev/dev-formal-verify/SKILL.md`](../../../../../../../skills/dev/dev-formal-verify/SKILL.md) | 保留 | 保留“形式化验证与维护”的触发范围及按任务进入具体方法的入口。 |
| [`skills/dev/dev-formal-verify/agents/openai.yaml`](../../../../../../../skills/dev/dev-formal-verify/agents/openai.yaml) | 保留 | 保留 dev-formal-verify 在技能选择器中的名称、说明与调用提示。 |
| [`skills/dev/dev-formal-verify/assets/check-record.md`](../../../../../../../skills/dev/dev-formal-verify/assets/check-record.md) | 保留 | 保留“检查记录：实际业务承诺”的示例或输出结构，供相应流程直接使用。 |
| [`skills/dev/dev-formal-verify/assets/verify-skill.md`](../../../../../../../skills/dev/dev-formal-verify/assets/verify-skill.md) | 保留 | 保留“领域形式验证”的示例或输出结构，供相应流程直接使用。 |
| [`skills/dev/dev-formal-verify/references/create-check.md`](../../../../../../../skills/dev/dev-formal-verify/references/create-check.md) | 保留 | 保留“创建形式化验证技能”的专项判断依据，由对应任务按需读取。 |
| [`skills/dev/dev-formal-verify/references/example.md`](../../../../../../../skills/dev/dev-formal-verify/references/example.md) | 保留 | 保留“可执行有限状态示例”的专项判断依据，由对应任务按需读取。 |
| [`skills/dev/dev-formal-verify/references/maintain-check.md`](../../../../../../../skills/dev/dev-formal-verify/references/maintain-check.md) | 保留 | 保留“维护形式化验证技能”的专项判断依据，由对应任务按需读取。 |
| [`skills/dev/dev-formal-verify/references/tla-guide.md`](../../../../../../../skills/dev/dev-formal-verify/references/tla-guide.md) | 保留 | 保留“本地运行 TLA+ 并解释反例”的专项判断依据，由对应任务按需读取。 |
| [`skills/dev/dev-formal-verify/references/tool-choice.md`](../../../../../../../skills/dev/dev-formal-verify/references/tool-choice.md) | 保留 | 保留“工具选择、假设与证明范围”的专项判断依据，由对应任务按需读取。 |

### dev-grill

| 文件 | 建议 | 理由 |
| --- | --- | --- |
| [`skills/dev/dev-grill/SKILL.md`](../../../../../../../skills/dev/dev-grill/SKILL.md) | 保留 | 保留“决策访谈”的触发范围及按任务进入具体方法的入口。 |
| [`skills/dev/dev-grill/agents/openai.yaml`](../../../../../../../skills/dev/dev-grill/agents/openai.yaml) | 保留 | 保留 dev-grill 在技能选择器中的名称、说明与调用提示。 |
| [`skills/dev/dev-grill/references/clarification.md`](../../../../../../../skills/dev/dev-grill/references/clarification.md) | 保留 | 保留“澄清记录与大需求展开”的专项判断依据，由对应任务按需读取。 |
| [`skills/dev/dev-grill/references/decision-interview.md`](../../../../../../../skills/dev/dev-grill/references/decision-interview.md) | 保留 | 保留“逐轮保存与接续”的专项判断依据，由对应任务按需读取。 |
| [`skills/dev/dev-grill/references/interview-entry.md`](../../../../../../../skills/dev/dev-grill/references/interview-entry.md) | 保留 | 保留“interview-entry”的专项判断依据，由对应任务按需读取。 |

### dev-guardrails

| 文件 | 建议 | 理由 |
| --- | --- | --- |
| [`skills/dev/dev-guardrails/SKILL.md`](../../../../../../../skills/dev/dev-guardrails/SKILL.md) | 保留 | 保留“让工程约束落在真实结构上”的触发范围及按任务进入具体方法的入口。 |
| [`skills/dev/dev-guardrails/agents/openai.yaml`](../../../../../../../skills/dev/dev-guardrails/agents/openai.yaml) | 改写 | [B07](proposals/02-routing.md#b07) 让界面入口能发现只读体检场景，只有收到实施授权才进入工程防错。 |
| [`skills/dev/dev-guardrails/assets/constraint.md`](../../../../../../../skills/dev/dev-guardrails/assets/constraint.md) | 保留 | 保留“约束或决定”的示例或输出结构，供相应流程直接使用。 |
| [`skills/dev/dev-guardrails/references/authorized-progress.md`](../../../../../../../skills/dev/dev-guardrails/references/authorized-progress.md) | 保留 | 保留“不让工作等待人类”的专项判断依据，由对应任务按需读取。 |
| [`skills/dev/dev-guardrails/references/behavior-tests.md`](../../../../../../../skills/dev/dev-guardrails/references/behavior-tests.md) | 保留 | 保留“测试行为，不测试实现”的专项判断依据，由对应任务按需读取。 |
| [`skills/dev/dev-guardrails/references/boundary-discipline.md`](../../../../../../../skills/dev/dev-guardrails/references/boundary-discipline.md) | 保留 | 保留“边界纪律”的专项判断依据，由对应任务按需读取。 |
| [`skills/dev/dev-guardrails/references/comment-review.md`](../../../../../../../skills/dev/dev-guardrails/references/comment-review.md) | 保留 | 保留“可选的注释与抑制审查”的专项判断依据，由对应任务按需读取。 |
| [`skills/dev/dev-guardrails/references/comment-reviewer.md`](../../../../../../../skills/dev/dev-guardrails/references/comment-reviewer.md) | 保留 | 保留“独立注释审查任务书”的专项判断依据，由对应任务按需读取。 |
| [`skills/dev/dev-guardrails/references/context-budget.md`](../../../../../../../skills/dev/dev-guardrails/references/context-budget.md) | 保留 | 保留“保护上下文窗口”的专项判断依据，由对应任务按需读取。 |
| [`skills/dev/dev-guardrails/references/design-alternatives.md`](../../../../../../../skills/dev/dev-guardrails/references/design-alternatives.md) | 保留 | 保留“充分探索设计空间”的专项判断依据，由对应任务按需读取。 |
| [`skills/dev/dev-guardrails/references/domain-structure.md`](../../../../../../../skills/dev/dev-guardrails/references/domain-structure.md) | 保留 | 保留“对领域建模”的专项判断依据，由对应任务按需读取。 |
| [`skills/dev/dev-guardrails/references/experience-first.md`](../../../../../../../skills/dev/dev-guardrails/references/experience-first.md) | 保留 | 保留“体验优先”的专项判断依据，由对应任务按需读取。 |
| [`skills/dev/dev-guardrails/references/explain-numbers.md`](../../../../../../../skills/dev/dev-guardrails/references/explain-numbers.md) | 保留 | 保留“解释数字”的专项判断依据，由对应任务按需读取。 |
| [`skills/dev/dev-guardrails/references/foundations.md`](../../../../../../../skills/dev/dev-guardrails/references/foundations.md) | 保留 | 保留“基础性思考”的专项判断依据，由对应任务按需读取。 |
| [`skills/dev/dev-guardrails/references/idempotence.md`](../../../../../../../skills/dev/dev-guardrails/references/idempotence.md) | 保留 | 保留“让操作幂等”的专项判断依据，由对应任务按需读取。 |
| [`skills/dev/dev-guardrails/references/instruction-audit.md`](../../../../../../../skills/dev/dev-guardrails/references/instruction-audit.md) | 保留 | 保留指令体检的证据标准，以及只给建议时的只读限制。 |
| [`skills/dev/dev-guardrails/references/migrate-callers.md`](../../../../../../../skills/dev/dev-guardrails/references/migrate-callers.md) | 保留 | 保留“先迁移调用者，再删除旧 API”的专项判断依据，由对应任务按需读取。 |
| [`skills/dev/dev-guardrails/references/minimal-change.md`](../../../../../../../skills/dev/dev-guardrails/references/minimal-change.md) | 保留 | 保留“懒惰协议”的专项判断依据，由对应任务按需读取。 |
| [`skills/dev/dev-guardrails/references/outcome-execution.md`](../../../../../../../skills/dev/dev-guardrails/references/outcome-execution.md) | 保留 | 保留“面向结果执行”的专项判断依据，由对应任务按需读取。 |
| [`skills/dev/dev-guardrails/references/question-premise.md`](../../../../../../../skills/dev/dev-guardrails/references/question-premise.md) | 保留 | 保留“质疑前提”的专项判断依据，由对应任务按需读取。 |
| [`skills/dev/dev-guardrails/references/reader-load.md`](../../../../../../../skills/dev/dev-guardrails/references/reader-load.md) | 保留 | 保留“减少读者负担”的专项判断依据，由对应任务按需读取。 |
| [`skills/dev/dev-guardrails/references/real-evidence.md`](../../../../../../../skills/dev/dev-guardrails/references/real-evidence.md) | 保留 | 保留“证明它确实有效”的专项判断依据，由对应任务按需读取。 |
| [`skills/dev/dev-guardrails/references/recurring-corrections.md`](../../../../../../../skills/dev/dev-guardrails/references/recurring-corrections.md) | 保留 | 保留“把重复纠正转成可靠约束”的专项判断依据，由对应任务按需读取。 |
| [`skills/dev/dev-guardrails/references/redesign.md`](../../../../../../../skills/dev/dev-guardrails/references/redesign.md) | 保留 | 保留“从第一性原理重新设计”的专项判断依据，由对应任务按需读取。 |
| [`skills/dev/dev-guardrails/references/repeatable-tools.md`](../../../../../../../skills/dev/dev-guardrails/references/repeatable-tools.md) | 保留 | 保留“构建执行工具”的专项判断依据，由对应任务按需读取。 |
| [`skills/dev/dev-guardrails/references/root-causes.md`](../../../../../../../skills/dev/dev-guardrails/references/root-causes.md) | 保留 | 保留“修复根因”的专项判断依据，由对应任务按需读取。 |
| [`skills/dev/dev-guardrails/references/shared-state.md`](../../../../../../../skills/dev/dev-guardrails/references/shared-state.md) | 保留 | 保留“共享状态先隔离再串行”的专项判断依据，由对应任务按需读取。 |
| [`skills/dev/dev-guardrails/references/structural-learning.md`](../../../../../../../skills/dev/dev-guardrails/references/structural-learning.md) | 保留 | 保留“把经验编码进结构”的专项判断依据，由对应任务按需读取。 |
| [`skills/dev/dev-guardrails/references/subtract-first.md`](../../../../../../../skills/dev/dev-guardrails/references/subtract-first.md) | 保留 | 保留“先删后加”的专项判断依据，由对应任务按需读取。 |
| [`skills/dev/dev-guardrails/references/type-discipline.md`](../../../../../../../skills/dev/dev-guardrails/references/type-discipline.md) | 保留 | 保留“类型系统纪律”的专项判断依据，由对应任务按需读取。 |
| [`skills/dev/dev-guardrails/references/typescript-method.md`](../../../../../../../skills/dev/dev-guardrails/references/typescript-method.md) | 保留 | 保留“TypeScript 最佳实践”的专项判断依据，由对应任务按需读取。 |
| [`skills/dev/dev-guardrails/references/typescript-patterns.md`](../../../../../../../skills/dev/dev-guardrails/references/typescript-patterns.md) | 保留 | 保留“TypeScript 模式”的专项判断依据，由对应任务按需读取。 |
| [`skills/dev/dev-guardrails/references/verifiable-units.md`](../../../../../../../skills/dev/dev-guardrails/references/verifiable-units.md) | 保留 | 保留“按可验证单元排列工作”的专项判断依据，由对应任务按需读取。 |

### dev-handoff

| 文件 | 建议 | 理由 |
| --- | --- | --- |
| [`skills/dev/dev-handoff/SKILL.md`](../../../../../../../skills/dev/dev-handoff/SKILL.md) | 保留 | 保留“开发交接与接续”的触发范围及按任务进入具体方法的入口。 |
| [`skills/dev/dev-handoff/agents/openai.yaml`](../../../../../../../skills/dev/dev-handoff/agents/openai.yaml) | 保留 | 保留 dev-handoff 在技能选择器中的名称、说明与调用提示。 |
| [`skills/dev/dev-handoff/assets/handoff.md`](../../../../../../../skills/dev/dev-handoff/assets/handoff.md) | 保留 | 保留“当前任务交接”的示例或输出结构，供相应流程直接使用。 |
| [`skills/dev/dev-handoff/references/handoff-method.md`](../../../../../../../skills/dev/dev-handoff/references/handoff-method.md) | 保留 | 保留“交接方法”的专项判断依据，由对应任务按需读取。 |
| [`skills/dev/dev-handoff/references/safe-pause.md`](../../../../../../../skills/dev/dev-handoff/references/safe-pause.md) | 保留 | 保留“安全暂停”的专项判断依据，由对应任务按需读取。 |
| [`skills/dev/dev-handoff/references/session-resume.md`](../../../../../../../skills/dev/dev-handoff/references/session-resume.md) | 保留 | 保留“会话接续”的专项判断依据，由对应任务按需读取。 |

### dev-help

| 文件 | 建议 | 理由 |
| --- | --- | --- |
| [`skills/dev/dev-help/SKILL.md`](../../../../../../../skills/dev/dev-help/SKILL.md) | 保留 | 保留“开发技能导航”的触发范围及按任务进入具体方法的入口。 |
| [`skills/dev/dev-help/agents/openai.yaml`](../../../../../../../skills/dev/dev-help/agents/openai.yaml) | 保留 | 保留 dev-help 在技能选择器中的名称、说明与调用提示。 |
| [`skills/dev/dev-help/references/capabilities.md`](../../../../../../../skills/dev/dev-help/references/capabilities.md) | 保留 | 保留“开发能力地图”的专项判断依据，由对应任务按需读取。 |
| [`skills/dev/dev-help/references/guide-autonomous.md`](../../../../../../../skills/dev/dev-help/references/guide-autonomous.md) | 保留 | 保留“在用户离开后持续推进工作”的专项判断依据，由对应任务按需读取。 |
| [`skills/dev/dev-help/references/guide-building.md`](../../../../../../../skills/dev/dev-help/references/guide-building.md) | 保留 | 保留“实现改动并清理差异”的专项判断依据，由对应任务按需读取。 |
| [`skills/dev/dev-help/references/guide-design.md`](../../../../../../../skills/dev/dev-help/references/guide-design.md) | 保留 | 保留“写代码前先设计”的专项判断依据，由对应任务按需读取。 |
| [`skills/dev/dev-help/references/guide-index.md`](../../../../../../../skills/dev/dev-help/references/guide-index.md) | 保留 | 保留“本项目技能 指南”的专项判断依据，由对应任务按需读取。 |
| [`skills/dev/dev-help/references/guide-personal.md`](../../../../../../../skills/dev/dev-help/references/guide-personal.md) | 保留 | 保留“让工程方法适合当前用户与项目”的专项判断依据，由对应任务按需读取。 |
| [`skills/dev/dev-help/references/guide-principles.md`](../../../../../../../skills/dev/dev-help/references/guide-principles.md) | 保留 | 保留“用原则名称引导工作”的专项判断依据，由对应任务按需读取。 |
| [`skills/dev/dev-help/references/guide-recipes.md`](../../../../../../../skills/dev/dev-help/references/guide-recipes.md) | 保留 | 保留“常用做法与常见问题”的专项判断依据，由对应任务按需读取。 |
| [`skills/dev/dev-help/references/guide-routing.md`](../../../../../../../skills/dev/dev-help/references/guide-routing.md) | 保留 | 保留“通过 $dev-workflow 分派工作”的专项判断依据，由对应任务按需读取。 |
| [`skills/dev/dev-help/references/guide-setup.md`](../../../../../../../skills/dev/dev-help/references/guide-setup.md) | 保留 | 保留“接入开发技能并运行首个任务”的专项判断依据，由对应任务按需读取。 |
| [`skills/dev/dev-help/references/guide-understanding.md`](../../../../../../../skills/dev/dev-help/references/guide-understanding.md) | 保留 | 保留“修改代码之前先理解它”的专项判断依据，由对应任务按需读取。 |
| [`skills/dev/dev-help/references/guide-verification.md`](../../../../../../../skills/dev/dev-help/references/guide-verification.md) | 保留 | 保留“验证结果并打开 PR”的专项判断依据，由对应任务按需读取。 |
| [`skills/dev/dev-help/references/harness-adapter.md`](../../../../../../../skills/dev/dev-help/references/harness-adapter.md) | 保留 | 保留“按真实能力适配开发宿主”的专项判断依据，由对应任务按需读取。 |
| [`skills/dev/dev-help/references/help-method.md`](../../../../../../../skills/dev/dev-help/references/help-method.md) | 保留 | 保留“开发技能 帮助”的专项判断依据，由对应任务按需读取。 |
| [`skills/dev/dev-help/references/prompting.md`](../../../../../../../skills/dev/dev-help/references/prompting.md) | 保留 | 保留“组织提示词”的专项判断依据，由对应任务按需读取。 |
| [`skills/dev/dev-help/references/recipes.md`](../../../../../../../skills/dev/dev-help/references/recipes.md) | 保留 | 保留“值得复制的提示词”的专项判断依据，由对应任务按需读取。 |

### dev-intake

| 文件 | 建议 | 理由 |
| --- | --- | --- |
| [`skills/dev/dev-intake/SKILL.md`](../../../../../../../skills/dev/dev-intake/SKILL.md) | 保留 | 保留“需求整理”的触发范围及按任务进入具体方法的入口。 |
| [`skills/dev/dev-intake/agents/openai.yaml`](../../../../../../../skills/dev/dev-intake/agents/openai.yaml) | 保留 | 保留 dev-intake 在技能选择器中的名称、说明与调用提示。 |
| [`skills/dev/dev-intake/assets/brief.md`](../../../../../../../skills/dev/dev-intake/assets/brief.md) | 保留 | 保留“需求简报：主题”的示例或输出结构，供相应流程直接使用。 |
| [`skills/dev/dev-intake/references/input-evidence.md`](../../../../../../../skills/dev/dev-intake/references/input-evidence.md) | 保留 | 保留“按来源处理证据”的专项判断依据，由对应任务按需读取。 |
| [`skills/dev/dev-intake/references/requirement-triage.md`](../../../../../../../skills/dev/dev-intake/references/requirement-triage.md) | 保留 | 保留“事项与 PR 来源整理”的专项判断依据，由对应任务按需读取。 |
| [`skills/dev/dev-intake/references/scope-boundaries.md`](../../../../../../../skills/dev/dev-intake/references/scope-boundaries.md) | 改写、精简 | [A04](proposals/01-corrections.md#a04) 两处章节锚点缺少 dev，在阅读导航和正文标题之间恢复可达性。 [B02](proposals/02-routing.md#b02) 先按概念与别名找关联决定，漏检风险高时扩展到全读。保留既有决定和冲突处理。 |

### dev-issue-fix

| 文件 | 建议 | 理由 |
| --- | --- | --- |
| [`skills/dev/dev-issue-fix/SKILL.md`](../../../../../../../skills/dev/dev-issue-fix/SKILL.md) | 保留 | 保留“问题复现与修复”的触发范围及按任务进入具体方法的入口。 |
| [`skills/dev/dev-issue-fix/agents/openai.yaml`](../../../../../../../skills/dev/dev-issue-fix/agents/openai.yaml) | 保留 | 保留 dev-issue-fix 在技能选择器中的名称、说明与调用提示。 |
| [`skills/dev/dev-issue-fix/assets/feature-map.md`](../../../../../../../skills/dev/dev-issue-fix/assets/feature-map.md) | 保留 | 保留“功能映射示例”的示例或输出结构，供相应流程直接使用。 |
| [`skills/dev/dev-issue-fix/assets/fix-prompt.md`](../../../../../../../skills/dev/dev-issue-fix/assets/fix-prompt.md) | 保留 | 保留“复现自动化提示词”的示例或输出结构，供相应流程直接使用。 |
| [`skills/dev/dev-issue-fix/references/control-adapter.md`](../../../../../../../skills/dev/dev-issue-fix/references/control-adapter.md) | 保留 | 保留“控制适配器契约”的专项判断依据，由对应任务按需读取。 |
| [`skills/dev/dev-issue-fix/references/fix-method.md`](../../../../../../../skills/dev/dev-issue-fix/references/fix-method.md) | 保留 | 保留“复现并修复问题”的专项判断依据，由对应任务按需读取。 |
| [`skills/dev/dev-issue-fix/references/method-index.md`](../../../../../../../skills/dev/dev-issue-fix/references/method-index.md) | 保留 | 保留“本技能的方法与资源”的专项判断依据，由对应任务按需读取。 |
| [`skills/dev/dev-issue-fix/references/verify-existing-fix.md`](../../../../../../../skills/dev/dev-issue-fix/references/verify-existing-fix.md) | 保留 | 保留“验证已有修复”的专项判断依据，由对应任务按需读取。 |

### dev-issue-setup

| 文件 | 建议 | 理由 |
| --- | --- | --- |
| [`skills/dev/dev-issue-setup/SKILL.md`](../../../../../../../skills/dev/dev-issue-setup/SKILL.md) | 保留 | 保留“问题自动化配置”的触发范围及按任务进入具体方法的入口。 |
| [`skills/dev/dev-issue-setup/agents/openai.yaml`](../../../../../../../skills/dev/dev-issue-setup/agents/openai.yaml) | 保留 | 保留 dev-issue-setup 在技能选择器中的名称、说明与调用提示。 |
| [`skills/dev/dev-issue-setup/assets/collection-prompt.md`](../../../../../../../skills/dev/dev-issue-setup/assets/collection-prompt.md) | 保留 | 保留“来源收集与需求汇总提示词”的示例或输出结构，供相应流程直接使用。 |
| [`skills/dev/dev-issue-setup/assets/source-report.md`](../../../../../../../skills/dev/dev-issue-setup/assets/source-report.md) | 保留 | 保留“来源报告标题”的示例或输出结构，供相应流程直接使用。 |
| [`skills/dev/dev-issue-setup/references/automation-intent.md`](../../../../../../../skills/dev/dev-issue-setup/references/automation-intent.md) | 保留 | 保留“自动化目标与运行契约”的专项判断依据，由对应任务按需读取。 |
| [`skills/dev/dev-issue-setup/references/method-index.md`](../../../../../../../skills/dev/dev-issue-setup/references/method-index.md) | 保留 | 保留“本技能的方法与资源”的专项判断依据，由对应任务按需读取。 |
| [`skills/dev/dev-issue-setup/references/package-overview.md`](../../../../../../../skills/dev/dev-issue-setup/references/package-overview.md) | 保留 | 保留“问题自动化概览”的专项判断依据，由对应任务按需读取。 |
| [`skills/dev/dev-issue-setup/references/setup-method.md`](../../../../../../../skills/dev/dev-issue-setup/references/setup-method.md) | 保留 | 保留“配置问题自动化”的专项判断依据，由对应任务按需读取。 |
| [`skills/dev/dev-issue-setup/references/source-adapter.md`](../../../../../../../skills/dev/dev-issue-setup/references/source-adapter.md) | 保留 | 保留“来源适配与触发配置”的专项判断依据，由对应任务按需读取。 |

### dev-issue-triage

| 文件 | 建议 | 理由 |
| --- | --- | --- |
| [`skills/dev/dev-issue-triage/SKILL.md`](../../../../../../../skills/dev/dev-issue-triage/SKILL.md) | 保留 | 保留“问题报告分诊”的触发范围及按任务进入具体方法的入口。 |
| [`skills/dev/dev-issue-triage/agents/openai.yaml`](../../../../../../../skills/dev/dev-issue-triage/agents/openai.yaml) | 保留 | 保留 dev-issue-triage 在技能选择器中的名称、说明与调用提示。 |
| [`skills/dev/dev-issue-triage/assets/routing.md`](../../../../../../../skills/dev/dev-issue-triage/assets/routing.md) | 保留 | 保留“分流映射示例”的示例或输出结构，供相应流程直接使用。 |
| [`skills/dev/dev-issue-triage/assets/triage-prompt.md`](../../../../../../../skills/dev/dev-issue-triage/assets/triage-prompt.md) | 保留 | 保留“分诊自动化提示词”的示例或输出结构，供相应流程直接使用。 |
| [`skills/dev/dev-issue-triage/references/method-index.md`](../../../../../../../skills/dev/dev-issue-triage/references/method-index.md) | 保留 | 保留“本技能的方法与资源”的专项判断依据，由对应任务按需读取。 |
| [`skills/dev/dev-issue-triage/references/triage-method.md`](../../../../../../../skills/dev/dev-issue-triage/references/triage-method.md) | 保留 | 保留“问题报告分诊”的专项判断依据，由对应任务按需读取。 |

### dev-issue

| 文件 | 建议 | 理由 |
| --- | --- | --- |
| [`skills/dev/dev-issue/SKILL.md`](../../../../../../../skills/dev/dev-issue/SKILL.md) | 保留 | 保留“编写与维护 Issue”的触发范围及按任务进入具体方法的入口。 |
| [`skills/dev/dev-issue/agents/openai.yaml`](../../../../../../../skills/dev/dev-issue/agents/openai.yaml) | 保留 | 保留 dev-issue 在技能选择器中的名称、说明与调用提示。 |
| [`skills/dev/dev-issue/assets/comment.md`](../../../../../../../skills/dev/dev-issue/assets/comment.md) | 保留 | 保留“本次补充的具体结论或主题”的示例或输出结构，供相应流程直接使用。 |
| [`skills/dev/dev-issue/assets/issue.md`](../../../../../../../skills/dev/dev-issue/assets/issue.md) | 保留 | 保留“对象与预期改变”的示例或输出结构，供相应流程直接使用。 |
| [`skills/dev/dev-issue/references/authoring.md`](../../../../../../../skills/dev/dev-issue/references/authoring.md) | 保留 | 保留“把需求写成可认领的 Issue”的专项判断依据，由对应任务按需读取。 |
| [`skills/dev/dev-issue/references/github-operations.md`](../../../../../../../skills/dev/dev-issue/references/github-operations.md) | 保留 | 保留“创建、更新与评论 GitHub Issue”的专项判断依据，由对应任务按需读取。 |

### dev-learn

| 文件 | 建议 | 理由 |
| --- | --- | --- |
| [`skills/dev/dev-learn/SKILL.md`](../../../../../../../skills/dev/dev-learn/SKILL.md) | 保留 | 保留“读懂一个功能”的触发范围及按任务进入具体方法的入口。 |
| [`skills/dev/dev-learn/agents/openai.yaml`](../../../../../../../skills/dev/dev-learn/agents/openai.yaml) | 保留 | 保留 dev-learn 在技能选择器中的名称、说明与调用提示。 |
| [`skills/dev/dev-learn/assets/module-map.md`](../../../../../../../skills/dev/dev-learn/assets/module-map.md) | 保留 | 保留“功能或模块 导读”的示例或输出结构，供相应流程直接使用。 |
| [`skills/dev/dev-learn/references/explanation-prompt.md`](../../../../../../../skills/dev/dev-learn/references/explanation-prompt.md) | 保留 | 保留“讲解者提示词模板”的专项判断依据，由对应任务按需读取。 |
| [`skills/dev/dev-learn/references/exploration-prompt.md`](../../../../../../../skills/dev/dev-learn/references/exploration-prompt.md) | 保留 | 保留“探索者提示词模板”的专项判断依据，由对应任务按需读取。 |
| [`skills/dev/dev-learn/references/index.md`](../../../../../../../skills/dev/dev-learn/references/index.md) | 保留 | 保留“本地材料导航”的专项判断依据，由对应任务按需读取。 |
| [`skills/dev/dev-learn/references/investigation.md`](../../../../../../../skills/dev/dev-learn/references/investigation.md) | 保留 | 保留“调查”的专项判断依据，由对应任务按需读取。 |
| [`skills/dev/dev-learn/references/learning-workflow.md`](../../../../../../../skills/dev/dev-learn/references/learning-workflow.md) | 保留 | 保留“学习与图解工作流”的专项判断依据，由对应任务按需读取。 |
| [`skills/dev/dev-learn/references/lesson-format.md`](../../../../../../../skills/dev/dev-learn/references/lesson-format.md) | 保留 | 保留“学习说明的写法”的专项判断依据，由对应任务按需读取。 |
| [`skills/dev/dev-learn/references/module-exploration.md`](../../../../../../../skills/dev/dev-learn/references/module-exploration.md) | 保留 | 保留“如何运作”的专项判断依据，由对应任务按需读取。 |
| [`skills/dev/dev-learn/references/plain-restatement.md`](../../../../../../../skills/dev/dev-learn/references/plain-restatement.md) | 保留 | 保留“用普通语言重述”的专项判断依据，由对应任务按需读取。 |
| [`skills/dev/dev-learn/references/reading-code.md`](../../../../../../../skills/dev/dev-learn/references/reading-code.md) | 保留 | 保留“沿业务路径读代码”的专项判断依据，由对应任务按需读取。 |
| [`skills/dev/dev-learn/references/reframe.md`](../../../../../../../skills/dev/dev-learn/references/reframe.md) | 保留 | 保留“用专业术语重述问题”的专项判断依据，由对应任务按需读取。 |
| [`skills/dev/dev-learn/references/teaching.md`](../../../../../../../skills/dev/dev-learn/references/teaching.md) | 保留 | 保留“讲清楚”的专项判断依据，由对应任务按需读取。 |

### dev-merge-conflict

| 文件 | 建议 | 理由 |
| --- | --- | --- |
| [`skills/dev/dev-merge-conflict/SKILL.md`](../../../../../../../skills/dev/dev-merge-conflict/SKILL.md) | 保留 | 保留“定位、解决和验证 Git 冲突”的触发范围及按任务进入具体方法的入口。 |

### dev-parallel

| 文件 | 建议 | 理由 |
| --- | --- | --- |
| [`skills/dev/dev-parallel/SKILL.md`](../../../../../../../skills/dev/dev-parallel/SKILL.md) | 保留 | 保留“并行工作与候选比选”的触发范围及按任务进入具体方法的入口。 |
| [`skills/dev/dev-parallel/agents/openai.yaml`](../../../../../../../skills/dev/dev-parallel/agents/openai.yaml) | 保留 | 保留 dev-parallel 在技能选择器中的名称、说明与调用提示。 |
| [`skills/dev/dev-parallel/assets/result.md`](../../../../../../../skills/dev/dev-parallel/assets/result.md) | 保留 | 保留“并行结果与综合”的示例或输出结构，供相应流程直接使用。 |
| [`skills/dev/dev-parallel/assets/worker-brief.md`](../../../../../../../skills/dev/dev-parallel/assets/worker-brief.md) | 保留 | 保留“执行简报”的示例或输出结构，供相应流程直接使用。 |
| [`skills/dev/dev-parallel/references/candidate-comparison.md`](../../../../../../../skills/dev/dev-parallel/references/candidate-comparison.md) | 保留 | 保留“候选方案比选”的专项判断依据，由对应任务按需读取。 |
| [`skills/dev/dev-parallel/references/parallel-coverage.md`](../../../../../../../skills/dev/dev-parallel/references/parallel-coverage.md) | 保留 | 保留“并行群体执行”的专项判断依据，由对应任务按需读取。 |
| [`skills/dev/dev-parallel/references/program-coordination.md`](../../../../../../../skills/dev/dev-parallel/references/program-coordination.md) | 保留 | 保留“多执行者项目协调”的专项判断依据，由对应任务按需读取。 |

### dev-personalize

| 文件 | 建议 | 理由 |
| --- | --- | --- |
| [`skills/dev/dev-personalize/SKILL.md`](../../../../../../../skills/dev/dev-personalize/SKILL.md) | 保留 | 保留“提炼个人工程方式”的触发范围及按任务进入具体方法的入口。 |
| [`skills/dev/dev-personalize/agents/openai.yaml`](../../../../../../../skills/dev/dev-personalize/agents/openai.yaml) | 保留 | 保留 dev-personalize 在技能选择器中的名称、说明与调用提示。 |
| [`skills/dev/dev-personalize/assets/personal-mode.md`](../../../../../../../skills/dev/dev-personalize/assets/personal-mode.md) | 保留 | 保留“项目工程方式”的示例或输出结构，供相应流程直接使用。 |
| [`skills/dev/dev-personalize/assets/preference-evidence.md`](../../../../../../../skills/dev/dev-personalize/assets/preference-evidence.md) | 保留 | 保留“偏好证据”的示例或输出结构，供相应流程直接使用。 |
| [`skills/dev/dev-personalize/references/derive-preferences.md`](../../../../../../../skills/dev/dev-personalize/references/derive-preferences.md) | 保留 | 保留“把工作惯例整理成个人技能”的专项判断依据，由对应任务按需读取。 |

### dev-plan

| 文件 | 建议 | 理由 |
| --- | --- | --- |
| [`skills/dev/dev-plan/SKILL.md`](../../../../../../../skills/dev/dev-plan/SKILL.md) | 保留 | 保留“生成票据与实施计划”的触发范围及按任务进入具体方法的入口。 |
| [`skills/dev/dev-plan/agents/openai.yaml`](../../../../../../../skills/dev/dev-plan/agents/openai.yaml) | 保留 | 保留 dev-plan 在技能选择器中的名称、说明与调用提示。 |
| [`skills/dev/dev-plan/references/local-work-records.md`](../../../../../../../skills/dev/dev-plan/references/local-work-records.md) | 保留 | 保留“本地 Markdown 工作记录”的专项判断依据，由对应任务按需读取。 |
| [`skills/dev/dev-plan/references/multiphase-plan.md`](../../../../../../../skills/dev/dev-plan/references/multiphase-plan.md) | 保留 | 保留“多阶段或多 PR 计划”的专项判断依据，由对应任务按需读取。 |
| [`skills/dev/dev-plan/references/plan-review.md`](../../../../../../../skills/dev/dev-plan/references/plan-review.md) | 保留 | 保留“交付计划前核对”的专项判断依据，由对应任务按需读取。 |
| [`skills/dev/dev-plan/references/plan-template.md`](../../../../../../../skills/dev/dev-plan/references/plan-template.md) | 保留 | 保留“计划与票据模板”的专项判断依据，由对应任务按需读取。 |
| [`skills/dev/dev-plan/references/research-method.md`](../../../../../../../skills/dev/dev-plan/references/research-method.md) | 保留 | 保留“research-method”的专项判断依据，由对应任务按需读取。 |
| [`skills/dev/dev-plan/references/task-examples.md`](../../../../../../../skills/dev/dev-plan/references/task-examples.md) | 保留 | 保留“任务示例与反例”的专项判断依据，由对应任务按需读取。 |
| [`skills/dev/dev-plan/references/uncertainty-map.md`](../../../../../../../skills/dev/dev-plan/references/uncertainty-map.md) | 保留 | 保留“大型需求的决策地图”的专项判断依据，由对应任务按需读取。 |
| [`skills/dev/dev-plan/references/vertical-slicing.md`](../../../../../../../skills/dev/dev-plan/references/vertical-slicing.md) | 保留 | 保留“转为实施票据”的专项判断依据，由对应任务按需读取。 |

### dev-pr

| 文件 | 建议 | 理由 |
| --- | --- | --- |
| [`skills/dev/dev-pr/SKILL.md`](../../../../../../../skills/dev/dev-pr/SKILL.md) | 保留 | 保留“拉取请求交付”的触发范围及按任务进入具体方法的入口。 |
| [`skills/dev/dev-pr/agents/openai.yaml`](../../../../../../../skills/dev/dev-pr/agents/openai.yaml) | 保留 | 保留 dev-pr 在技能选择器中的名称、说明与调用提示。 |
| [`skills/dev/dev-pr/references/autonomous-queue.md`](../../../../../../../skills/dev/dev-pr/references/autonomous-queue.md) | 保留 | 保留“完全自动执行”的专项判断依据，由对应任务按需读取。 |
| [`skills/dev/dev-pr/references/autopilot-stack.md`](../../../../../../../skills/dev/dev-pr/references/autopilot-stack.md) | 保留 | 保留“自动堆叠”的专项判断依据，由对应任务按需读取。 |
| [`skills/dev/dev-pr/references/babysit.md`](../../../../../../../skills/dev/dev-pr/references/babysit.md) | 保留 | 保留“跟进 PR”的专项判断依据，由对应任务按需读取。 |
| [`skills/dev/dev-pr/references/local-tools.md`](../../../../../../../skills/dev/dev-pr/references/local-tools.md) | 保留 | 保留“本地 PR 观察”的专项判断依据，由对应任务按需读取。 |
| [`skills/dev/dev-pr/references/pull-request-evidence.md`](../../../../../../../skills/dev/dev-pr/references/pull-request-evidence.md) | 保留 | 保留“PR 证据与说明”的专项判断依据，由对应任务按需读取。 |
| [`skills/dev/dev-pr/references/pull-request-procedure.md`](../../../../../../../skills/dev/dev-pr/references/pull-request-procedure.md) | 保留 | 保留“打开 PR”的专项判断依据，由对应任务按需读取。 |
| [`skills/dev/dev-pr/references/verified-landing.md`](../../../../../../../skills/dev/dev-pr/references/verified-landing.md) | 保留 | 保留“验证后落地”的专项判断依据，由对应任务按需读取。 |

### dev-program

| 文件 | 建议 | 理由 |
| --- | --- | --- |
| [`skills/dev/dev-program/SKILL.md`](../../../../../../../skills/dev/dev-program/SKILL.md) | 保留 | 保留“把一批 Change 编入同一目标”的触发范围及按任务进入具体方法的入口。 |
| [`skills/dev/dev-program/agents/openai.yaml`](../../../../../../../skills/dev/dev-program/agents/openai.yaml) | 保留 | 保留 dev-program 在技能选择器中的名称、说明与调用提示。 |
| [`skills/dev/dev-program/assets/program.md`](../../../../../../../skills/dev/dev-program/assets/program.md) | 保留 | 保留“〈批次主题〉”的示例或输出结构，供相应流程直接使用。 |
| [`skills/dev/dev-program/references/batch.md`](../../../../../../../skills/dev/dev-program/references/batch.md) | 保留 | 保留“从成员清单推进到整体验收”的专项判断依据，由对应任务按需读取。 |
| [`skills/dev/dev-program/references/invitation-example.md`](../../../../../../../skills/dev/dev-program/references/invitation-example.md) | 保留 | 保留“示例：把邀请、邮件与权限一起交付”的专项判断依据，由对应任务按需读取。 |

### dev-prototype

| 文件 | 建议 | 理由 |
| --- | --- | --- |
| [`skills/dev/dev-prototype/SKILL.md`](../../../../../../../skills/dev/dev-prototype/SKILL.md) | 保留 | 保留“可视化意图确认”的触发范围及按任务进入具体方法的入口。 |
| [`skills/dev/dev-prototype/agents/openai.yaml`](../../../../../../../skills/dev/dev-prototype/agents/openai.yaml) | 保留 | 保留 dev-prototype 在技能选择器中的名称、说明与调用提示。 |
| [`skills/dev/dev-prototype/assets/prototype-review.md`](../../../../../../../skills/dev/dev-prototype/assets/prototype-review.md) | 保留 | 保留“原型走查与用户确认”的示例或输出结构，供相应流程直接使用。 |
| [`skills/dev/dev-prototype/references/change-prototype.md`](../../../../../../../skills/dev/dev-prototype/references/change-prototype.md) | 保留 | 保留“从完整需求到确认原型”的专项判断依据，由对应任务按需读取。 |
| [`skills/dev/dev-prototype/references/design-evidence-example.md`](../../../../../../../skills/dev/dev-prototype/references/design-evidence-example.md) | 保留 | 保留“示例：采购申请原型的 DESIGN 引用”的专项判断依据，由对应任务按需读取。 |
| [`skills/dev/dev-prototype/references/design-evidence.md`](../../../../../../../skills/dev/dev-prototype/references/design-evidence.md) | 保留 | 保留“DESIGN 与原型证据”的专项判断依据，由对应任务按需读取。 |
| [`skills/dev/dev-prototype/references/logic-prototype.md`](../../../../../../../skills/dev/dev-prototype/references/logic-prototype.md) | 保留 | 保留“逻辑探索原型”的专项判断依据，由对应任务按需读取。 |
| [`skills/dev/dev-prototype/references/prototype-method.md`](../../../../../../../skills/dev/dev-prototype/references/prototype-method.md) | 保留 | 保留“探索原型”的专项判断依据，由对应任务按需读取。 |
| [`skills/dev/dev-prototype/references/prototype.md`](../../../../../../../skills/dev/dev-prototype/references/prototype.md) | 保留 | 保留“轻量探索与方案比选”的专项判断依据，由对应任务按需读取。 |
| [`skills/dev/dev-prototype/references/ui-prototype.md`](../../../../../../../skills/dev/dev-prototype/references/ui-prototype.md) | 保留 | 保留“UI 探索原型”的专项判断依据，由对应任务按需读取。 |

### dev-recall

| 文件 | 建议 | 理由 |
| --- | --- | --- |
| [`skills/dev/dev-recall/SKILL.md`](../../../../../../../skills/dev/dev-recall/SKILL.md) | 保留 | 保留“回忆工作上下文”的触发范围及按任务进入具体方法的入口。 |
| [`skills/dev/dev-recall/references/context-recall.md`](../../../../../../../skills/dev/dev-recall/references/context-recall.md) | 保留 | 保留“回忆工作上下文”的专项判断依据，由对应任务按需读取。 |

### dev-reflect

| 文件 | 建议 | 理由 |
| --- | --- | --- |
| [`skills/dev/dev-reflect/SKILL.md`](../../../../../../../skills/dev/dev-reflect/SKILL.md) | 保留 | 保留“从会话改进开发方法”的触发范围及按任务进入具体方法的入口。 |
| [`skills/dev/dev-reflect/references/reflection-method.md`](../../../../../../../skills/dev/dev-reflect/references/reflection-method.md) | 保留 | 保留“会话反思方法”的专项判断依据，由对应任务按需读取。 |

### dev-restate

| 文件 | 建议 | 理由 |
| --- | --- | --- |
| [`skills/dev/dev-restate/SKILL.md`](../../../../../../../skills/dev/dev-restate/SKILL.md) | 保留 | 保留“意图复述”的触发范围及按任务进入具体方法的入口。 |
| [`skills/dev/dev-restate/agents/openai.yaml`](../../../../../../../skills/dev/dev-restate/agents/openai.yaml) | 保留 | 保留 dev-restate 在技能选择器中的名称、说明与调用提示。 |
| [`skills/dev/dev-restate/references/goal-restatement.md`](../../../../../../../skills/dev/dev-restate/references/goal-restatement.md) | 保留 | 保留“用自己的话说明用户目标”的专项判断依据，由对应任务按需读取。 |

### dev-review

| 文件 | 建议 | 理由 |
| --- | --- | --- |
| [`skills/dev/dev-review/SKILL.md`](../../../../../../../skills/dev/dev-review/SKILL.md) | 保留 | 保留分轴输出及现行独立审查要求，执行方式待 [D4](decisions.md#d4) 决定。 |
| [`skills/dev/dev-review/agents/openai.yaml`](../../../../../../../skills/dev/dev-review/agents/openai.yaml) | 改写 | [B08](proposals/02-routing.md#b08) 区分审查交付与比较指令效果，提示把直接证据、推断和未核实结论分开。 |
| [`skills/dev/dev-review/references/adversarial-review.md`](../../../../../../../skills/dev/dev-review/references/adversarial-review.md) | 保留 | 保留“对抗性质询”的专项判断依据，由对应任务按需读取。 |
| [`skills/dev/dev-review/references/change-impact.md`](../../../../../../../skills/dev/dev-review/references/change-impact.md) | 保留 | 保留“影响范围”的专项判断依据，由对应任务按需读取。 |
| [`skills/dev/dev-review/references/eval.md`](../../../../../../../skills/dev/dev-review/references/eval.md) | 保留 | 保留“评测技能与指令变体”的专项判断依据，由对应任务按需读取。 |
| [`skills/dev/dev-review/references/host-parity.md`](../../../../../../../skills/dev/dev-review/references/host-parity.md) | 保留 | 保留“双宿主产物对照”的专项判断依据，由对应任务按需读取。 |
| [`skills/dev/dev-review/references/method-index.md`](../../../../../../../skills/dev/dev-review/references/method-index.md) | 保留 | 保留“本技能的方法与资源”的专项判断依据，由对应任务按需读取。 |
| [`skills/dev/dev-review/references/public-content.md`](../../../../../../../skills/dev/dev-review/references/public-content.md) | 保留 | 保留“公开内容与实际行为”的专项判断依据，由对应任务按需读取。 |
| [`skills/dev/dev-review/references/review-baseline.md`](../../../../../../../skills/dev/dev-review/references/review-baseline.md) | 保留 | 保留“审查基线”的专项判断依据，由对应任务按需读取。 |
| [`skills/dev/dev-review/references/review-report.md`](../../../../../../../skills/dev/dev-review/references/review-report.md) | 保留 | 保留“审查报告模板”的专项判断依据，由对应任务按需读取。 |
| [`skills/dev/dev-review/references/review-triage.md`](../../../../../../../skills/dev/dev-review/references/review-triage.md) | 保留 | 保留“审查机器人分类”的专项判断依据，由对应任务按需读取。 |
| [`skills/dev/dev-review/references/two-axis-review.md`](../../../../../../../skills/dev/dev-review/references/two-axis-review.md) | 改写、精简 | [A03](proposals/01-corrections.md#a03) 让汇总步骤遵循主入口的两轴输出，避免单一排序丢失规格或规范依据。 [B03](proposals/02-routing.md#b03) 给可访问的审查者同一份基线位置，隔离环境仍提供完整所需正文，减少无条件复制。 |

### dev-session-history

| 文件 | 建议 | 理由 |
| --- | --- | --- |
| [`skills/dev/dev-session-history/SKILL.md`](../../../../../../../skills/dev/dev-session-history/SKILL.md) | 保留 | 保留“定位当前项目的会话”的触发范围及按任务进入具体方法的入口。 |

### dev-setup

| 文件 | 建议 | 理由 |
| --- | --- | --- |
| [`skills/dev/dev-setup/SKILL.md`](https://github.com/NAMEWTA/skills-hub/blob/b522880dba7906721871826dab79e62859d56fce/skills/dev/dev-setup/SKILL.md) | 保留 | 保留“开发环境与资源配置”的触发范围及按任务进入具体方法的入口。 |
| [`skills/dev/dev-setup/agents/openai.yaml`](https://github.com/NAMEWTA/skills-hub/blob/b522880dba7906721871826dab79e62859d56fce/skills/dev/dev-setup/agents/openai.yaml) | 保留 | 保留 dev-setup 在技能选择器中的名称、说明与调用提示。 |
| [`skills/dev/dev-setup/assets/environment.md`](https://github.com/NAMEWTA/skills-hub/blob/b522880dba7906721871826dab79e62859d56fce/skills/dev/dev-setup/assets/environment.md) | 保留 | 保留“开发环境与并发建议”的示例或输出结构，供相应流程直接使用。 |
| [`skills/dev/dev-setup/assets/team.md`](https://github.com/NAMEWTA/skills-hub/blob/b522880dba7906721871826dab79e62859d56fce/skills/dev/dev-setup/assets/team.md) | 保留 | 保留“团队主题”的示例或输出结构，供相应流程直接使用。 |
| [`skills/dev/dev-setup/references/configure-team.md`](https://github.com/NAMEWTA/skills-hub/blob/b522880dba7906721871826dab79e62859d56fce/skills/dev/dev-setup/references/configure-team.md) | 保留 | 保留“按需保存团队配置”的专项判断依据，由对应任务按需读取。 |
| [`skills/dev/dev-setup/references/formal-options.md`](https://github.com/NAMEWTA/skills-hub/blob/b522880dba7906721871826dab79e62859d56fce/skills/dev/dev-setup/references/formal-options.md) | 保留 | 保留“配置形式化验证接入”的专项判断依据，由对应任务按需读取。 |
| [`skills/dev/dev-setup/references/host-resources.md`](https://github.com/NAMEWTA/skills-hub/blob/b522880dba7906721871826dab79e62859d56fce/skills/dev/dev-setup/references/host-resources.md) | 保留 | 保留“主机资源与任务准入”的专项判断依据，由对应任务按需读取。 |

### dev-sharpen

| 文件 | 建议 | 理由 |
| --- | --- | --- |
| [`skills/dev/dev-sharpen/SKILL.md`](../../../../../../../skills/dev/dev-sharpen/SKILL.md) | 保留 | 保留“请求改写”的触发范围及按任务进入具体方法的入口。 |
| [`skills/dev/dev-sharpen/agents/openai.yaml`](../../../../../../../skills/dev/dev-sharpen/agents/openai.yaml) | 保留 | 保留 dev-sharpen 在技能选择器中的名称、说明与调用提示。 |
| [`skills/dev/dev-sharpen/assets/request.md`](../../../../../../../skills/dev/dev-sharpen/assets/request.md) | 保留 | 保留“任务请求”的示例或输出结构，供相应流程直接使用。 |
| [`skills/dev/dev-sharpen/references/deepen-task.md`](../../../../../../../skills/dev/dev-sharpen/references/deepen-task.md) | 保留 | 保留“deepen-task”的专项判断依据，由对应任务按需读取。 |

### dev-skill-authoring

| 文件 | 建议 | 理由 |
| --- | --- | --- |
| [`skills/dev/dev-skill-authoring/SKILL.md`](../../../../../../../skills/dev/dev-skill-authoring/SKILL.md) | 保留 | 保留“编写或修改项目技能”的触发范围及按任务进入具体方法的入口。 |
| [`skills/dev/dev-skill-authoring/agents/openai.yaml`](../../../../../../../skills/dev/dev-skill-authoring/agents/openai.yaml) | 保留 | 保留 dev-skill-authoring 在技能选择器中的名称、说明与调用提示。 |
| [`skills/dev/dev-skill-authoring/references/authoring-a-skill.md`](../../../../../../../skills/dev/dev-skill-authoring/references/authoring-a-skill.md) | 保留 | 保留“编写或修改技能”的专项判断依据，由对应任务按需读取。 |
| [`skills/dev/dev-skill-authoring/references/skill-authoring.md`](../../../../../../../skills/dev/dev-skill-authoring/references/skill-authoring.md) | 保留 | 保留“本地技能结构规则”的专项判断依据，由对应任务按需读取。 |

### dev-spec

| 文件 | 建议 | 理由 |
| --- | --- | --- |
| [`skills/dev/dev-spec/SKILL.md`](../../../../../../../skills/dev/dev-spec/SKILL.md) | 保留 | 保留“行为规格”的触发范围及按任务进入具体方法的入口。 |
| [`skills/dev/dev-spec/agents/openai.yaml`](../../../../../../../skills/dev/dev-spec/agents/openai.yaml) | 保留 | 保留 dev-spec 在技能选择器中的名称、说明与调用提示。 |
| [`skills/dev/dev-spec/references/implementation-brief.md`](../../../../../../../skills/dev/dev-spec/references/implementation-brief.md) | 保留 | 保留“编写完整实施简报”的专项判断依据，由对应任务按需读取。 |
| [`skills/dev/dev-spec/references/spec-template.md`](../../../../../../../skills/dev/dev-spec/references/spec-template.md) | 保留 | 保留“规格模板”的专项判断依据，由对应任务按需读取。 |
| [`skills/dev/dev-spec/references/specification-method.md`](../../../../../../../skills/dev/dev-spec/references/specification-method.md) | 保留 | 保留“流程”的专项判断依据，由对应任务按需读取。 |

### dev-statechart

| 文件 | 建议 | 理由 |
| --- | --- | --- |
| [`skills/dev/dev-statechart/SKILL.md`](../../../../../../../skills/dev/dev-statechart/SKILL.md) | 保留 | 保留“状态图与证明图”的触发范围及按任务进入具体方法的入口。 |
| [`skills/dev/dev-statechart/agents/openai.yaml`](../../../../../../../skills/dev/dev-statechart/agents/openai.yaml) | 保留 | 保留 dev-statechart 在技能选择器中的名称、说明与调用提示。 |
| [`skills/dev/dev-statechart/references/lean-proof.md`](../../../../../../../skills/dev/dev-statechart/references/lean-proof.md) | 保留 | 保留“审计已有的 Lean 定理”的专项判断依据，由对应任务按需读取。 |
| [`skills/dev/dev-statechart/references/render.md`](../../../../../../../skills/dev/dev-statechart/references/render.md) | 保留 | 保留“渲染状态图与证明图”的专项判断依据，由对应任务按需读取。 |
| [`skills/dev/dev-statechart/references/runtime.md`](../../../../../../../skills/dev/dev-statechart/references/runtime.md) | 保留 | 保留“本地运行环境与复现”的专项判断依据，由对应任务按需读取。 |
| [`skills/dev/dev-statechart/references/statechart-method.md`](../../../../../../../skills/dev/dev-statechart/references/statechart-method.md) | 保留 | 保留“状态图”的专项判断依据，由对应任务按需读取。 |

### dev-status-video

| 文件 | 建议 | 理由 |
| --- | --- | --- |
| [`skills/dev/dev-status-video/SKILL.md`](../../../../../../../skills/dev/dev-status-video/SKILL.md) | 保留 | 保留“视频进展回顾”的触发范围及按任务进入具体方法的入口。 |
| [`skills/dev/dev-status-video/agents/openai.yaml`](../../../../../../../skills/dev/dev-status-video/agents/openai.yaml) | 保留 | 保留 dev-status-video 在技能选择器中的名称、说明与调用提示。 |
| [`skills/dev/dev-status-video/assets/storyboard.md`](../../../../../../../skills/dev/dev-status-video/assets/storyboard.md) | 保留 | 保留“视频分镜计划”的示例或输出结构，供相应流程直接使用。 |
| [`skills/dev/dev-status-video/references/status-video.md`](../../../../../../../skills/dev/dev-status-video/references/status-video.md) | 保留 | 对成片节奏及停留进行检查属于交付验收，不能按模型能力删去。 |

### dev-status

| 文件 | 建议 | 理由 |
| --- | --- | --- |
| [`skills/dev/dev-status/SKILL.md`](../../../../../../../skills/dev/dev-status/SKILL.md) | 保留 | 保留“开发进展”的触发范围及按任务进入具体方法的入口。 |
| [`skills/dev/dev-status/agents/openai.yaml`](../../../../../../../skills/dev/dev-status/agents/openai.yaml) | 保留 | 保留 dev-status 在技能选择器中的名称、说明与调用提示。 |
| [`skills/dev/dev-status/assets/status.md`](../../../../../../../skills/dev/dev-status/assets/status.md) | 保留 | 保留“进展记录”的示例或输出结构，供相应流程直接使用。 |
| [`skills/dev/dev-status/references/history-index.md`](../../../../../../../skills/dev/dev-status/references/history-index.md) | 保留 | 保留“历史进展的取证资料”的专项判断依据，由对应任务按需读取。 |
| [`skills/dev/dev-status/references/status-report.md`](../../../../../../../skills/dev/dev-status/references/status-report.md) | 保留 | 保留“进展回顾”的专项判断依据，由对应任务按需读取。 |

### dev-tdd

| 文件 | 建议 | 理由 |
| --- | --- | --- |
| [`skills/dev/dev-tdd/SKILL.md`](../../../../../../../skills/dev/dev-tdd/SKILL.md) | 保留 | 保留“测试驱动开发”的触发范围及按任务进入具体方法的入口。 |
| [`skills/dev/dev-tdd/agents/openai.yaml`](../../../../../../../skills/dev/dev-tdd/agents/openai.yaml) | 保留 | 保留 dev-tdd 在技能选择器中的名称、说明与调用提示。 |
| [`skills/dev/dev-tdd/references/behavior-tests.md`](../../../../../../../skills/dev/dev-tdd/references/behavior-tests.md) | 保留 | 保留“好测试与坏测试”的专项判断依据，由对应任务按需读取。 |
| [`skills/dev/dev-tdd/references/bug-regression-tdd.md`](../../../../../../../skills/dev/dev-tdd/references/bug-regression-tdd.md) | 保留 | 保留“用 TDD 修复缺陷”的专项判断依据，由对应任务按需读取。 |
| [`skills/dev/dev-tdd/references/method-index.md`](../../../../../../../skills/dev/dev-tdd/references/method-index.md) | 保留 | 保留“本技能的方法与资源”的专项判断依据，由对应任务按需读取。 |
| [`skills/dev/dev-tdd/references/tdd-method.md`](../../../../../../../skills/dev/dev-tdd/references/tdd-method.md) | 保留 | 保留“测试驱动开发”的专项判断依据，由对应任务按需读取。 |
| [`skills/dev/dev-tdd/references/test-doubles.md`](../../../../../../../skills/dev/dev-tdd/references/test-doubles.md) | 保留 | 保留“何时使用模拟”的专项判断依据，由对应任务按需读取。 |

### dev-ui-design

| 文件 | 建议 | 理由 |
| --- | --- | --- |
| [`skills/dev/dev-ui-design/SKILL.md`](../../../../../../../skills/dev/dev-ui-design/SKILL.md) | 改写 | [A02](proposals/01-corrections.md#a02) 按交付对象分开合并和环境部署，移除已迁移的 dev-deploy 名称，避免把授权合并扩大为部署。 |
| [`skills/dev/dev-ui-design/agents/openai.yaml`](../../../../../../../skills/dev/dev-ui-design/agents/openai.yaml) | 保留 | 保留 dev-ui-design 在技能选择器中的名称、说明与调用提示。 |
| [`skills/dev/dev-ui-design/assets/design.md`](../../../../../../../skills/dev/dev-ui-design/assets/design.md) | 保留 | 保留“界面设计记录”的示例或输出结构，供相应流程直接使用。 |
| [`skills/dev/dev-ui-design/assets/ui-audit.md`](../../../../../../../skills/dev/dev-ui-design/assets/ui-audit.md) | 保留 | 保留“UI 审计与复验”的示例或输出结构，供相应流程直接使用。 |
| [`skills/dev/dev-ui-design/references/design-system.md`](../../../../../../../skills/dev/dev-ui-design/references/design-system.md) | 保留 | 保留“从项目提取可实施的设计规范”的专项判断依据，由对应任务按需读取。 |
| [`skills/dev/dev-ui-design/references/design-tokens.md`](../../../../../../../skills/dev/dev-ui-design/references/design-tokens.md) | 保留 | 保留“语义角色与 CSS 映射”的专项判断依据，由对应任务按需读取。 |
| [`skills/dev/dev-ui-design/references/interaction-review.md`](../../../../../../../skills/dev/dev-ui-design/references/interaction-review.md) | 保留 | 保留“检查操作、反馈与恢复”的专项判断依据，由对应任务按需读取。 |
| [`skills/dev/dev-ui-design/references/landing-page-guide.md`](../../../../../../../skills/dev/dev-ui-design/references/landing-page-guide.md) | 保留 | 保留“按访客任务组织落地页”的专项判断依据，由对应任务按需读取。 |
| [`skills/dev/dev-ui-design/references/layout-review.md`](../../../../../../../skills/dev/dev-ui-design/references/layout-review.md) | 保留 | 保留“在真实内容中检查对齐、间距和重排”的专项判断依据，由对应任务按需读取。 |
| [`skills/dev/dev-ui-design/references/minimal-style.md`](../../../../../../../skills/dev/dev-ui-design/references/minimal-style.md) | 保留 | 保留“无基线项目的极简预设”的专项判断依据，由对应任务按需读取。 |
| [`skills/dev/dev-ui-design/references/motion.md`](../../../../../../../skills/dev/dev-ui-design/references/motion.md) | 保留 | 保留“按状态变化设计和验收动效”的专项判断依据，由对应任务按需读取。 |
| [`skills/dev/dev-ui-design/references/product-ui.md`](../../../../../../../skills/dev/dev-ui-design/references/product-ui.md) | 保留 | 保留“产品 UI：把一条用户任务做完整”的专项判断依据，由对应任务按需读取。 |
| [`skills/dev/dev-ui-design/references/visual-refinement.md`](../../../../../../../skills/dev/dev-ui-design/references/visual-refinement.md) | 保留 | 保留“把审美请求落实为细节修改”的专项判断依据，由对应任务按需读取。 |

### dev-verify

| 文件 | 建议 | 理由 |
| --- | --- | --- |
| [`skills/dev/dev-verify/SKILL.md`](../../../../../../../skills/dev/dev-verify/SKILL.md) | 保留 | 保留“真实行为验证”的触发范围及按任务进入具体方法的入口。 |
| [`skills/dev/dev-verify/agents/openai.yaml`](../../../../../../../skills/dev/dev-verify/agents/openai.yaml) | 保留 | 保留 dev-verify 在技能选择器中的名称、说明与调用提示。 |
| [`skills/dev/dev-verify/references/evidence-storage.md`](../../../../../../../skills/dev/dev-verify/references/evidence-storage.md) | 保留 | 保留“运行原件与验收报告”的专项判断依据，由对应任务按需读取。 |
| [`skills/dev/dev-verify/references/feature-map-example.md`](../../../../../../../skills/dev/dev-verify/references/feature-map-example.md) | 保留 | 保留“创建笔记”的专项判断依据，由对应任务按需读取。 |
| [`skills/dev/dev-verify/references/feature-map-index.md`](../../../../../../../skills/dev/dev-verify/references/feature-map-index.md) | 保留 | 保留“笔记验证图”的专项判断依据，由对应任务按需读取。 |
| [`skills/dev/dev-verify/references/feature-search-example.md`](../../../../../../../skills/dev/dev-verify/references/feature-search-example.md) | 保留 | 保留“搜索笔记”的专项判断依据，由对应任务按需读取。 |
| [`skills/dev/dev-verify/references/method-index.md`](../../../../../../../skills/dev/dev-verify/references/method-index.md) | 保留 | 保留“本技能的方法与资源”的专项判断依据，由对应任务按需读取。 |
| [`skills/dev/dev-verify/references/verification-authoring.md`](../../../../../../../skills/dev/dev-verify/references/verification-authoring.md) | 保留 | 保留“创建验证技能”的专项判断依据，由对应任务按需读取。 |
| [`skills/dev/dev-verify/references/verification-maintenance.md`](../../../../../../../skills/dev/dev-verify/references/verification-maintenance.md) | 保留 | 保留“维护验证技能”的专项判断依据，由对应任务按需读取。 |
| [`skills/dev/dev-verify/references/visual-equivalence.md`](../../../../../../../skills/dev/dev-verify/references/visual-equivalence.md) | 保留 | 保留“视觉一致”的专项判断依据，由对应任务按需读取。 |

### dev-why

| 文件 | 建议 | 理由 |
| --- | --- | --- |
| [`skills/dev/dev-why/SKILL.md`](../../../../../../../skills/dev/dev-why/SKILL.md) | 保留 | 保留“追溯设计理由”的触发范围及按任务进入具体方法的入口。 |
| [`skills/dev/dev-why/agents/openai.yaml`](../../../../../../../skills/dev/dev-why/agents/openai.yaml) | 保留 | 保留 dev-why 在技能选择器中的名称、说明与调用提示。 |
| [`skills/dev/dev-why/assets/investigation.md`](../../../../../../../skills/dev/dev-why/assets/investigation.md) | 保留 | 保留“设计理由调查”的示例或输出结构，供相应流程直接使用。 |
| [`skills/dev/dev-why/references/evidence-confidence.md`](../../../../../../../skills/dev/dev-why/references/evidence-confidence.md) | 保留 | 保留“证据与可信度”的专项判断依据，由对应任务按需读取。 |
| [`skills/dev/dev-why/references/incident-investigation.md`](../../../../../../../skills/dev/dev-why/references/incident-investigation.md) | 保留 | 保留“事故与复盘背景”的专项判断依据，由对应任务按需读取。 |
| [`skills/dev/dev-why/references/investigation-method.md`](../../../../../../../skills/dev/dev-why/references/investigation-method.md) | 保留 | 保留“为什么如此”的专项判断依据，由对应任务按需读取。 |
| [`skills/dev/dev-why/references/investigation-synthesis.md`](../../../../../../../skills/dev/dev-why/references/investigation-synthesis.md) | 保留 | 保留“综合者提示词模板”的专项判断依据，由对应任务按需读取。 |
| [`skills/dev/dev-why/references/investigator-brief.md`](../../../../../../../skills/dev/dev-why/references/investigator-brief.md) | 保留 | 保留“调查者提示词模板”的专项判断依据，由对应任务按需读取。 |
| [`skills/dev/dev-why/references/source-analytics.md`](../../../../../../../skills/dev/dev-why/references/source-analytics.md) | 保留 | 保留“Databricks 分析与系统表”的专项判断依据，由对应任务按需读取。 |
| [`skills/dev/dev-why/references/source-code-history.md`](../../../../../../../skills/dev/dev-why/references/source-code-history.md) | 保留 | 保留“代码考古（git 与仓库内部）”的专项判断依据，由对应任务按需读取。 |
| [`skills/dev/dev-why/references/source-conversations.md`](../../../../../../../skills/dev/dev-why/references/source-conversations.md) | 保留 | 保留“Slack 对话”的专项判断依据，由对应任务按需读取。 |
| [`skills/dev/dev-why/references/source-documents.md`](../../../../../../../skills/dev/dev-why/references/source-documents.md) | 保留 | 保留“Notion 文档”的专项判断依据，由对应任务按需读取。 |
| [`skills/dev/dev-why/references/source-errors.md`](../../../../../../../skills/dev/dev-why/references/source-errors.md) | 保留 | 保留“Sentry 错误历史”的专项判断依据，由对应任务按需读取。 |
| [`skills/dev/dev-why/references/source-investigation.md`](../../../../../../../skills/dev/dev-why/references/source-investigation.md) | 保留 | 保留“来源调查手册”的专项判断依据，由对应任务按需读取。 |
| [`skills/dev/dev-why/references/source-issues.md`](../../../../../../../skills/dev/dev-why/references/source-issues.md) | 保留 | 保留“Linear 工单”的专项判断依据，由对应任务按需读取。 |
| [`skills/dev/dev-why/references/source-telemetry.md`](../../../../../../../skills/dev/dev-why/references/source-telemetry.md) | 保留 | 保留“Datadog 遥测”的专项判断依据，由对应任务按需读取。 |

### dev-workflow

| 文件 | 建议 | 理由 |
| --- | --- | --- |
| [`skills/dev/dev-workflow/SKILL.md`](../../../../../../../skills/dev/dev-workflow/SKILL.md) | 改写 | [B05](proposals/02-routing.md#b05) 区分规则体检、变体比较、能力上限探索和已有性能指标测量，补齐方法发现入口。 |
| [`skills/dev/dev-workflow/agents/openai.yaml`](../../../../../../../skills/dev/dev-workflow/agents/openai.yaml) | 保留 | 保留 dev-workflow 在技能选择器中的名称、说明与调用提示。 |
| [`skills/dev/dev-workflow/assets/decision-trail.md`](../../../../../../../skills/dev/dev-workflow/assets/decision-trail.md) | 保留 | 保留“工作主题的决策记录”的示例或输出结构，供相应流程直接使用。 |
| [`skills/dev/dev-workflow/references/autonomous-execution.md`](../../../../../../../skills/dev/dev-workflow/references/autonomous-execution.md) | 保留 | 保留“自主执行”的专项判断依据，由对应任务按需读取。 |
| [`skills/dev/dev-workflow/references/custom-workflow.md`](../../../../../../../skills/dev/dev-workflow/references/custom-workflow.md) | 保留 | 保留“为复杂请求设计可审计的执行流程”的专项判断依据，由对应任务按需读取。 |
| [`skills/dev/dev-workflow/references/decision-trail.md`](../../../../../../../skills/dev/dev-workflow/references/decision-trail.md) | 保留 | 保留“保留可审查的决策证据”的专项判断依据，由对应任务按需读取。 |
| [`skills/dev/dev-workflow/references/delegate-role.md`](../../../../../../../skills/dev/dev-workflow/references/delegate-role.md) | 保留 | 保留“委派执行者任务书”的专项判断依据，由对应任务按需读取。 |
| [`skills/dev/dev-workflow/references/execution-support.md`](../../../../../../../skills/dev/dev-workflow/references/execution-support.md) | 保留 | 保留“本地执行支持”的专项判断依据，由对应任务按需读取。 |
| [`skills/dev/dev-workflow/references/execution.md`](../../../../../../../skills/dev/dev-workflow/references/execution.md) | 保留 | 保留“推进与恢复”的专项判断依据，由对应任务按需读取。 |
| [`skills/dev/dev-workflow/references/method-handoffs.md`](../../../../../../../skills/dev/dev-workflow/references/method-handoffs.md) | 改写 | [B06](proposals/02-routing.md#b06) 让二级交接表能找到体检、变体比较和能力上限探索的责任技能及交付内容。 |
| [`skills/dev/dev-workflow/references/method-index.md`](../../../../../../../skills/dev/dev-workflow/references/method-index.md) | 保留 | 保留“本技能的方法与资源”的专项判断依据，由对应任务按需读取。 |
| [`skills/dev/dev-workflow/references/operating-method.md`](../../../../../../../skills/dev/dev-workflow/references/operating-method.md) | 改写 | [A01](proposals/01-corrections.md#a01) 保留可验证事实、用户偏好与体验确认的区分，消除“只有用户能决定却自行默认”的矛盾和没有落点的暂停清单。 |
| [`skills/dev/dev-workflow/references/phase-boundaries.md`](../../../../../../../skills/dev/dev-workflow/references/phase-boundaries.md) | 保留 | 保留“阶段边界”的专项判断依据，由对应任务按需读取。 |
| [`skills/dev/dev-workflow/references/workflow-routing.md`](../../../../../../../skills/dev/dev-workflow/references/workflow-routing.md) | 保留 | 保留“需求到实施的阶段衔接”的专项判断依据，由对应任务按需读取。 |

### dev-worktree

| 文件 | 建议 | 理由 |
| --- | --- | --- |
| [`skills/dev/dev-worktree/SKILL.md`](../../../../../../../skills/dev/dev-worktree/SKILL.md) | 保留 | 保留“Git 工作树”的触发范围及按任务进入具体方法的入口。 |
| [`skills/dev/dev-worktree/references/lifecycle.md`](../../../../../../../skills/dev/dev-worktree/references/lifecycle.md) | 保留 | 保留“创建与接手工作树”的专项判断依据，由对应任务按需读取。 |
| [`skills/dev/dev-worktree/references/parent-merge.md`](../../../../../../../skills/dev/dev-worktree/references/parent-merge.md) | 保留 | 保留“逐个合并回父分支”的专项判断依据，由对应任务按需读取。 |
| [`skills/dev/dev-worktree/references/worktree-audit.md`](../../../../../../../skills/dev/dev-worktree/references/worktree-audit.md) | 保留 | 保留“工作树审计”的专项判断依据，由对应任务按需读取。 |
| [`skills/dev/dev-worktree/references/worktree-cleanup.md`](../../../../../../../skills/dev/dev-worktree/references/worktree-cleanup.md) | 保留 | 保留“工作树和模拟器清理”的专项判断依据，由对应任务按需读取。 |

### dev-writing

| 文件 | 建议 | 理由 |
| --- | --- | --- |
| [`skills/dev/dev-writing/SKILL.md`](../../../../../../../skills/dev/dev-writing/SKILL.md) | 保留 | 保留“技术写作”的触发范围及按任务进入具体方法的入口。 |
| [`skills/dev/dev-writing/agents/openai.yaml`](../../../../../../../skills/dev/dev-writing/agents/openai.yaml) | 保留 | 保留 dev-writing 在技能选择器中的名称、说明与调用提示。 |
| [`skills/dev/dev-writing/assets/brief.md`](../../../../../../../skills/dev/dev-writing/assets/brief.md) | 保留 | 保留“写作简报”的示例或输出结构，供相应流程直接使用。 |
| [`skills/dev/dev-writing/references/agent-writing.md`](../../../../../../../skills/dev/dev-writing/references/agent-writing.md) | 保留 | 保留“面向 Agent 的文档写作”的专项判断依据，由对应任务按需读取。 |
| [`skills/dev/dev-writing/references/clear-writing.md`](../../../../../../../skills/dev/dev-writing/references/clear-writing.md) | 保留 | 保留“清理机械写作”的专项判断依据，由对应任务按需读取。 |
| [`skills/dev/dev-writing/references/library-docs.md`](../../../../../../../skills/dev/dev-writing/references/library-docs.md) | 保留 | 保留“编写和审计库文档站”的专项判断依据，由对应任务按需读取。 |
| [`skills/dev/dev-writing/references/skill-format.md`](../../../../../../../skills/dev/dev-writing/references/skill-format.md) | 保留 | 保留“技能机制”的专项判断依据，由对应任务按需读取。 |
| [`skills/dev/dev-writing/references/technical-writing.md`](../../../../../../../skills/dev/dev-writing/references/technical-writing.md) | 保留 | 保留“技术写作”的专项判断依据，由对应任务按需读取。 |

## home

53 个文件，3 个进入前两批。

### home-doctor

| 文件 | 建议 | 理由 |
| --- | --- | --- |
| [`skills/home/home-doctor/SKILL.md`](https://github.com/NAMEWTA/skills-hub/blob/b522880dba7906721871826dab79e62859d56fce/skills/home/home-doctor/SKILL.md) | 保留 | 保留“Home 结构诊断”的触发范围及按任务进入具体方法的入口。 |
| [`skills/home/home-doctor/references/diagnosis.md`](https://github.com/NAMEWTA/skills-hub/blob/b522880dba7906721871826dab79e62859d56fce/skills/home/home-doctor/references/diagnosis.md) | 保留 | 保留“诊断与修复路由”的专项判断依据，由对应任务按需读取。 |

### home-history

| 文件 | 建议 | 理由 |
| --- | --- | --- |
| [`skills/home/home-history/SKILL.md`](../../../../../../../skills/home/home-history/SKILL.md) | 保留 | 保留“Home 历史与接续”的触发范围及按任务进入具体方法的入口。 |
| [`skills/home/home-history/assets/event.md`](../../../../../../../skills/home/home-history/assets/event.md) | 保留 | 保留“事件标题”的示例或输出结构，供相应流程直接使用。 |
| [`skills/home/home-history/assets/resumption.md`](../../../../../../../skills/home/home-history/assets/resumption.md) | 保留 | 保留“现有任务的接续说明”的示例或输出结构，供相应流程直接使用。 |
| [`skills/home/home-history/references/history-method.md`](../../../../../../../skills/home/home-history/references/history-method.md) | 保留 | 保留“历史维护与检索”的专项判断依据，由对应任务按需读取。 |
| [`skills/home/home-history/references/tools.md`](../../../../../../../skills/home/home-history/references/tools.md) | 保留 | 保留“历史文件工具参考”的专项判断依据，由对应任务按需读取。 |

### home-integrate

| 文件 | 建议 | 理由 |
| --- | --- | --- |
| [`skills/home/home-integrate/SKILL.md`](../../../../../../../skills/home/home-integrate/SKILL.md) | 保留 | 保留“跨项目联合验收”的触发范围及按任务进入具体方法的入口。 |
| [`skills/home/home-integrate/assets/integration.md`](../../../../../../../skills/home/home-integrate/assets/integration.md) | 保留 | 保留“组合验收目标”的示例或输出结构，供相应流程直接使用。 |
| [`skills/home/home-integrate/references/integration.md`](../../../../../../../skills/home/home-integrate/references/integration.md) | 保留 | 保留“组合验证方法”的专项判断依据，由对应任务按需读取。 |

### home-knowledge

| 文件 | 建议 | 理由 |
| --- | --- | --- |
| [`skills/home/home-knowledge/SKILL.md`](../../../../../../../skills/home/home-knowledge/SKILL.md) | 保留 | 保留“Home 现行知识”的触发范围及按任务进入具体方法的入口。 |
| [`skills/home/home-knowledge/assets/candidate.md`](../../../../../../../skills/home/home-knowledge/assets/candidate.md) | 保留 | 保留“待核验事项”的示例或输出结构，供相应流程直接使用。 |
| [`skills/home/home-knowledge/assets/exclusions.md`](../../../../../../../skills/home/home-knowledge/assets/exclusions.md) | 保留 | 保留“不再摄取的来源”的示例或输出结构，供相应流程直接使用。 |
| [`skills/home/home-knowledge/assets/soul.md`](../../../../../../../skills/home/home-knowledge/assets/soul.md) | 保留 | 保留“长期合作约定”的示例或输出结构，供相应流程直接使用。 |
| [`skills/home/home-knowledge/assets/topic.md`](../../../../../../../skills/home/home-knowledge/assets/topic.md) | 保留 | 保留“主题”的示例或输出结构，供相应流程直接使用。 |
| [`skills/home/home-knowledge/references/agent-entry.md`](../../../../../../../skills/home/home-knowledge/references/agent-entry.md) | 保留 | 保留“Home 入口与合作约定”的专项判断依据，由对应任务按需读取。 |
| [`skills/home/home-knowledge/references/knowledge-method.md`](../../../../../../../skills/home/home-knowledge/references/knowledge-method.md) | 保留 | 保留“读取与形成 Home 知识”的专项判断依据，由对应任务按需读取。 |
| [`skills/home/home-knowledge/references/maintenance.md`](../../../../../../../skills/home/home-knowledge/references/maintenance.md) | 保留 | 保留“更正、整理与忘记”的专项判断依据，由对应任务按需读取。 |
| [`skills/home/home-knowledge/references/tools.md`](../../../../../../../skills/home/home-knowledge/references/tools.md) | 保留 | 保留“知识文件工具参考”的专项判断依据，由对应任务按需读取。 |

### home-map

| 文件 | 建议 | 理由 |
| --- | --- | --- |
| [`skills/home/home-map/SKILL.md`](../../../../../../../skills/home/home-map/SKILL.md) | 保留 | 保留“项目关系与影响范围”的触发范围及按任务进入具体方法的入口。 |
| [`skills/home/home-map/assets/relations.md`](../../../../../../../skills/home/home-map/assets/relations.md) | 保留 | 保留“项目关系”的示例或输出结构，供相应流程直接使用。 |
| [`skills/home/home-map/references/relations.md`](../../../../../../../skills/home/home-map/references/relations.md) | 保留 | 保留“关系核实与影响分析”的专项判断依据，由对应任务按需读取。 |

### home-project-changelog

| 文件 | 建议 | 理由 |
| --- | --- | --- |
| [`skills/home/home-project-changelog/SKILL.md`](../../../../../../../skills/home/home-project-changelog/SKILL.md) | 保留 | 保留“Home 项目变更日志”的触发范围及按任务进入具体方法的入口。 |
| [`skills/home/home-project-changelog/assets/worker-brief.md`](../../../../../../../skills/home/home-project-changelog/assets/worker-brief.md) | 保留 | 保留“项目日志取证任务”的示例或输出结构，供相应流程直接使用。 |
| [`skills/home/home-project-changelog/references/git-ranges.md`](../../../../../../../skills/home/home-project-changelog/references/git-ranges.md) | 保留 | 保留“Git 区间、来源与统计”的专项判断依据，由对应任务按需读取。 |
| [`skills/home/home-project-changelog/references/schema.md`](../../../../../../../skills/home/home-project-changelog/references/schema.md) | 保留 | 保留“项目 JSON 数据契约”的专项判断依据，由对应任务按需读取。 |
| [`skills/home/home-project-changelog/references/tools.md`](../../../../../../../skills/home/home-project-changelog/references/tools.md) | 保留 | 保留“项目变更日志工具”的专项判断依据，由对应任务按需读取。 |
| [`skills/home/home-project-changelog/references/workflow.md`](../../../../../../../skills/home/home-project-changelog/references/workflow.md) | 保留 | 保留“更新一个或多个已登记项目”的专项判断依据，由对应任务按需读取。 |
| [`skills/home/home-project-changelog/references/writing.md`](../../../../../../../skills/home/home-project-changelog/references/writing.md) | 保留 | 保留“切片和写变更条目”的专项判断依据，由对应任务按需读取。 |

### home-route

| 文件 | 建议 | 理由 |
| --- | --- | --- |
| [`skills/home/home-route/SKILL.md`](../../../../../../../skills/home/home-route/SKILL.md) | 保留 | 保留“定位项目与实际 checkout”的触发范围及按任务进入具体方法的入口。 |
| [`skills/home/home-route/references/routing.md`](../../../../../../../skills/home/home-route/references/routing.md) | 保留 | 保留“路由与身份核查”的专项判断依据，由对应任务按需读取。 |

### home-setup

| 文件 | 建议 | 理由 |
| --- | --- | --- |
| [`skills/home/home-setup/SKILL.md`](../../../../../../../skills/home/home-setup/SKILL.md) | 保留 | 保留“接入 Home 与用户配置”的触发范围及按任务进入具体方法的入口。 |
| [`skills/home/home-setup/assets/dispatch.md`](../../../../../../../skills/home/home-setup/assets/dispatch.md) | 保留 | 保留“命名派遣方式”的示例或输出结构，供相应流程直接使用。 |
| [`skills/home/home-setup/assets/environment.md`](../../../../../../../skills/home/home-setup/assets/environment.md) | 保留 | 保留“Home 有关环境事实”的示例或输出结构，供相应流程直接使用。 |
| [`skills/home/home-setup/assets/home-navigation.md`](../../../../../../../skills/home/home-setup/assets/home-navigation.md) | 保留 | 保留“根导航片段”的示例或输出结构，供相应流程直接使用。 |
| [`skills/home/home-setup/assets/preferences.md`](../../../../../../../skills/home/home-setup/assets/preferences.md) | 保留 | 保留“Home 运行偏好”的示例或输出结构，供相应流程直接使用。 |
| [`skills/home/home-setup/assets/profile.md`](../../../../../../../skills/home/home-setup/assets/profile.md) | 保留 | 保留“Home 定位与用户背景”的示例或输出结构，供相应流程直接使用。 |
| [`skills/home/home-setup/assets/team.md`](../../../../../../../skills/home/home-setup/assets/team.md) | 保留 | 保留“协作配置名称”的示例或输出结构，供相应流程直接使用。 |
| [`skills/home/home-setup/references/configuration.md`](../../../../../../../skills/home/home-setup/references/configuration.md) | 保留 | 保留“用户背景、偏好与协作配置”的专项判断依据，由对应任务按需读取。 |
| [`skills/home/home-setup/references/dispatch.md`](../../../../../../../skills/home/home-setup/references/dispatch.md) | 保留 | 保留“派遣方式与 Home team”的专项判断依据，由对应任务按需读取。 |
| [`skills/home/home-setup/references/environment.md`](../../../../../../../skills/home/home-setup/references/environment.md) | 保留 | 保留“有关环境事实与能力核查”的专项判断依据，由对应任务按需读取。 |
| [`skills/home/home-setup/references/git.md`](../../../../../../../skills/home/home-setup/references/git.md) | 保留 | 保留“Home Git 基线与换机恢复”的专项判断依据，由对应任务按需读取。 |
| [`skills/home/home-setup/references/registry.md`](../../../../../../../skills/home/home-setup/references/registry.md) | 保留 | 保留“仓库登记与 Home 入口”的专项判断依据，由对应任务按需读取。 |

### home-tasks

| 文件 | 建议 | 理由 |
| --- | --- | --- |
| [`skills/home/home-tasks/SKILL.md`](../../../../../../../skills/home/home-tasks/SKILL.md) | 保留 | 保留“Home 派遣记录”的触发范围及按任务进入具体方法的入口。 |
| [`skills/home/home-tasks/references/records.md`](../../../../../../../skills/home/home-tasks/references/records.md) | 保留 | 保留“主题、派发与回执记录”的专项判断依据，由对应任务按需读取。 |

### home-website

| 文件 | 建议 | 理由 |
| --- | --- | --- |
| [`skills/home/home-website/SKILL.md`](../../../../../../../skills/home/home-website/SKILL.md) | 改写 | [A05](proposals/01-corrections.md#a05) 把查看、核对统计覆盖、修改身份和更新采集分开，防止普通查询访问私有身份或重建站点。 |
| [`skills/home/home-website/references/contributors.md`](../../../../../../../skills/home/home-website/references/contributors.md) | 保留 | 保留私有映射、公开范围、去重与按提交计日的统计约定。 |
| [`skills/home/home-website/references/website.md`](../../../../../../../skills/home/home-website/references/website.md) | 改写 | [A06](proposals/01-corrections.md#a06) 说明已有数据离线刷新和需要重新激活的边界，避免使用不匹配的贡献明细。 |

### home-workflow

| 文件 | 建议 | 理由 |
| --- | --- | --- |
| [`skills/home/home-workflow/SKILL.md`](../../../../../../../skills/home/home-workflow/SKILL.md) | 改写 | [B04](proposals/02-routing.md#b04) 让描述聚焦协作意图，入口复用仅限同根同版本。项目身份和实际 checkout 仍须核对。 |
| [`skills/home/home-workflow/assets/coordination.md`](../../../../../../../skills/home/home-workflow/assets/coordination.md) | 保留 | 保留“业务任务目标”的示例或输出结构，供相应流程直接使用。 |
| [`skills/home/home-workflow/assets/project-brief.md`](../../../../../../../skills/home/home-workflow/assets/project-brief.md) | 保留 | 保留“项目级任务目标”的示例或输出结构，供相应流程直接使用。 |
| [`skills/home/home-workflow/references/coordination.md`](../../../../../../../skills/home/home-workflow/references/coordination.md) | 保留 | 保留“协调、接续与收尾”的专项判断依据，由对应任务按需读取。 |
| [`skills/home/home-workflow/references/delegation.md`](../../../../../../../skills/home/home-workflow/references/delegation.md) | 保留 | 保留“项目任务与多级本地自治”的专项判断依据，由对应任务按需读取。 |

## ops

89 个文件，1 个进入前两批。

### ops-deploy

| 文件 | 建议 | 理由 |
| --- | --- | --- |
| [`skills/ops/ops-deploy/SKILL.md`](../../../../../../../skills/ops/ops-deploy/SKILL.md) | 保留 | 保留“环境部署”的触发范围及按任务进入具体方法的入口。 |
| [`skills/ops/ops-deploy/agents/openai.yaml`](../../../../../../../skills/ops/ops-deploy/agents/openai.yaml) | 改写 | [A07](proposals/01-corrections.md#a07) 让技能选择器与 ops-deploy 正文一致，按当前版本恢复服务保留给 ops-recover。 |
| [`skills/ops/ops-deploy/assets/host.md`](../../../../../../../skills/ops/ops-deploy/assets/host.md) | 保留 | 保留“主机总入口”的示例或输出结构，供相应流程直接使用。 |
| [`skills/ops/ops-deploy/assets/release.md`](../../../../../../../skills/ops/ops-deploy/assets/release.md) | 保留 | 保留“发布记录：环境 / 版本”的示例或输出结构，供相应流程直接使用。 |
| [`skills/ops/ops-deploy/assets/runbook.md`](../../../../../../../skills/ops/ops-deploy/assets/runbook.md) | 保留 | 保留“环境运行手册”的示例或输出结构，供相应流程直接使用。 |
| [`skills/ops/ops-deploy/references/environments.md`](../../../../../../../skills/ops/ops-deploy/references/environments.md) | 保留 | 保留“按实际环境发布”的专项判断依据，由对应任务按需读取。 |
| [`skills/ops/ops-deploy/references/method-index.md`](../../../../../../../skills/ops/ops-deploy/references/method-index.md) | 保留 | 保留“本技能的方法与资源”的专项判断依据，由对应任务按需读取。 |
| [`skills/ops/ops-deploy/references/project-deployment.md`](../../../../../../../skills/ops/ops-deploy/references/project-deployment.md) | 保留 | 保留“项目与共享服务部署”的专项判断依据，由对应任务按需读取。 |
| [`skills/ops/ops-deploy/references/secrets-recovery.md`](../../../../../../../skills/ops/ops-deploy/references/secrets-recovery.md) | 保留 | 保留“凭据、备份与恢复”的专项判断依据，由对应任务按需读取。 |

### ops-diagnose

| 文件 | 建议 | 理由 |
| --- | --- | --- |
| [`skills/ops/ops-diagnose/SKILL.md`](../../../../../../../skills/ops/ops-diagnose/SKILL.md) | 保留 | 保留“调查运行异常”的触发范围及按任务进入具体方法的入口。 |
| [`skills/ops/ops-diagnose/agents/openai.yaml`](../../../../../../../skills/ops/ops-diagnose/agents/openai.yaml) | 保留 | 保留 ops-diagnose 在技能选择器中的名称、说明与调用提示。 |
| [`skills/ops/ops-diagnose/assets/diagnosis.md`](../../../../../../../skills/ops/ops-diagnose/assets/diagnosis.md) | 保留 | 保留“运行诊断”的示例或输出结构，供相应流程直接使用。 |
| [`skills/ops/ops-diagnose/assets/project-handoff.md`](../../../../../../../skills/ops/ops-diagnose/assets/project-handoff.md) | 保留 | 保留“项目后续处理”的示例或输出结构，供相应流程直接使用。 |
| [`skills/ops/ops-diagnose/references/examples.md`](../../../../../../../skills/ops/ops-diagnose/references/examples.md) | 保留 | 保留“运行调查示例”的专项判断依据，由对应任务按需读取。 |
| [`skills/ops/ops-diagnose/references/failure-classes.md`](../../../../../../../skills/ops/ops-diagnose/references/failure-classes.md) | 保留 | 保留“按症状选择首检”的专项判断依据，由对应任务按需读取。 |
| [`skills/ops/ops-diagnose/references/investigation-method.md`](../../../../../../../skills/ops/ops-diagnose/references/investigation-method.md) | 保留 | 保留“完整运行调查方法”的专项判断依据，由对应任务按需读取。 |
| [`skills/ops/ops-diagnose/references/method-index.md`](../../../../../../../skills/ops/ops-diagnose/references/method-index.md) | 保留 | 保留“调查方法索引”的专项判断依据，由对应任务按需读取。 |

### ops-execute

| 文件 | 建议 | 理由 |
| --- | --- | --- |
| [`skills/ops/ops-execute/SKILL.md`](../../../../../../../skills/ops/ops-execute/SKILL.md) | 保留 | 执行留痕和恢复依赖同一 run，见 [D2](decisions.md#d2)。 |
| [`skills/ops/ops-execute/agents/openai.yaml`](../../../../../../../skills/ops/ops-execute/agents/openai.yaml) | 保留 | 保留 ops-execute 在技能选择器中的名称、说明与调用提示。 |
| [`skills/ops/ops-execute/assets/run-request.md`](../../../../../../../skills/ops/ops-execute/assets/run-request.md) | 保留 | 保留“运维请求”的示例或输出结构，供相应流程直接使用。 |
| [`skills/ops/ops-execute/assets/step.md`](../../../../../../../skills/ops/ops-execute/assets/step.md) | 保留 | 保留“运维步骤”的示例或输出结构，供相应流程直接使用。 |
| [`skills/ops/ops-execute/assets/summary.md`](../../../../../../../skills/ops/ops-execute/assets/summary.md) | 保留 | 保留“当前运维结果”的示例或输出结构，供相应流程直接使用。 |
| [`skills/ops/ops-execute/assets/writer-handoff.md`](../../../../../../../skills/ops/ops-execute/assets/writer-handoff.md) | 保留 | 保留“运维记录写入责任交接”的示例或输出结构，供相应流程直接使用。 |
| [`skills/ops/ops-execute/references/backends.md`](../../../../../../../skills/ops/ops-execute/references/backends.md) | 保留 | 保留“后端与连接方法”的专项判断依据，由对应任务按需读取。 |
| [`skills/ops/ops-execute/references/execution-method.md`](../../../../../../../skills/ops/ops-execute/references/execution-method.md) | 保留 | 保留“执行方法”的专项判断依据，由对应任务按需读取。 |
| [`skills/ops/ops-execute/references/interruption.md`](../../../../../../../skills/ops/ops-execute/references/interruption.md) | 保留 | 保留“中断、重试与写入交接”的专项判断依据，由对应任务按需读取。 |
| [`skills/ops/ops-execute/references/method-index.md`](../../../../../../../skills/ops/ops-execute/references/method-index.md) | 保留 | 保留“方法与资源索引”的专项判断依据，由对应任务按需读取。 |
| [`skills/ops/ops-execute/references/record-contract.md`](../../../../../../../skills/ops/ops-execute/references/record-contract.md) | 保留 | 保留“运维记录契约”的专项判断依据，由对应任务按需读取。 |
| [`skills/ops/ops-execute/references/record-tool.md`](../../../../../../../skills/ops/ops-execute/references/record-tool.md) | 保留 | 保留“本地记录助手”的专项判断依据，由对应任务按需读取。 |

### ops-history

| 文件 | 建议 | 理由 |
| --- | --- | --- |
| [`skills/ops/ops-history/SKILL.md`](../../../../../../../skills/ops/ops-history/SKILL.md) | 保留 | 查询本身有记录要求，例外需明确决定，见 [D2](decisions.md#d2)。 |
| [`skills/ops/ops-history/agents/openai.yaml`](../../../../../../../skills/ops/ops-history/agents/openai.yaml) | 保留 | 保留 ops-history 在技能选择器中的名称、说明与调用提示。 |
| [`skills/ops/ops-history/assets/handoff.md`](../../../../../../../skills/ops/ops-history/assets/handoff.md) | 保留 | 保留“运维任务交接”的示例或输出结构，供相应流程直接使用。 |
| [`skills/ops/ops-history/assets/history-report.md`](../../../../../../../skills/ops/ops-history/assets/history-report.md) | 保留 | 保留“运维历史查询”的示例或输出结构，供相应流程直接使用。 |
| [`skills/ops/ops-history/references/continuity.md`](../../../../../../../skills/ops/ops-history/references/continuity.md) | 保留 | 保留“接续与交接”的专项判断依据，由对应任务按需读取。 |
| [`skills/ops/ops-history/references/history-query.md`](../../../../../../../skills/ops/ops-history/references/history-query.md) | 保留 | 保留“查询与证据方法”的专项判断依据，由对应任务按需读取。 |
| [`skills/ops/ops-history/references/method-index.md`](../../../../../../../skills/ops/ops-history/references/method-index.md) | 保留 | 保留“本技能的方法与资源”的专项判断依据，由对应任务按需读取。 |

### ops-inspect

| 文件 | 建议 | 理由 |
| --- | --- | --- |
| [`skills/ops/ops-inspect/SKILL.md`](../../../../../../../skills/ops/ops-inspect/SKILL.md) | 保留 | 保留“检查当前运行状态”的触发范围及按任务进入具体方法的入口。 |
| [`skills/ops/ops-inspect/agents/openai.yaml`](../../../../../../../skills/ops/ops-inspect/agents/openai.yaml) | 保留 | 保留 ops-inspect 在技能选择器中的名称、说明与调用提示。 |
| [`skills/ops/ops-inspect/assets/inspection-report.md`](../../../../../../../skills/ops/ops-inspect/assets/inspection-report.md) | 保留 | 保留“运行检查”的示例或输出结构，供相应流程直接使用。 |
| [`skills/ops/ops-inspect/references/error-observability.md`](../../../../../../../skills/ops/ops-inspect/references/error-observability.md) | 保留 | 保留“只读错误观测”的专项判断依据，由对应任务按需读取。 |
| [`skills/ops/ops-inspect/references/examples.md`](../../../../../../../skills/ops/ops-inspect/references/examples.md) | 保留 | 保留“检查示例与反例”的专项判断依据，由对应任务按需读取。 |
| [`skills/ops/ops-inspect/references/inspection-method.md`](../../../../../../../skills/ops/ops-inspect/references/inspection-method.md) | 保留 | 保留“只读检查方法”的专项判断依据，由对应任务按需读取。 |
| [`skills/ops/ops-inspect/references/method-index.md`](../../../../../../../skills/ops/ops-inspect/references/method-index.md) | 保留 | 保留“检查方法索引”的专项判断依据，由对应任务按需读取。 |
| [`skills/ops/ops-inspect/references/ssh-runtime-checks.md`](../../../../../../../skills/ops/ops-inspect/references/ssh-runtime-checks.md) | 保留 | 保留“SSH 与现有运行单元检查”的专项判断依据，由对应任务按需读取。 |

### ops-inventory

| 文件 | 建议 | 理由 |
| --- | --- | --- |
| [`skills/ops/ops-inventory/SKILL.md`](../../../../../../../skills/ops/ops-inventory/SKILL.md) | 保留 | 保留“核验运行对象与项目关系”的触发范围及按任务进入具体方法的入口。 |
| [`skills/ops/ops-inventory/agents/openai.yaml`](../../../../../../../skills/ops/ops-inventory/agents/openai.yaml) | 保留 | 保留 ops-inventory 在技能选择器中的名称、说明与调用提示。 |
| [`skills/ops/ops-inventory/assets/host-registration.md`](../../../../../../../skills/ops/ops-inventory/assets/host-registration.md) | 保留 | 保留“单主机登记”的示例或输出结构，供相应流程直接使用。 |
| [`skills/ops/ops-inventory/assets/registry-index.md`](../../../../../../../skills/ops/ops-inventory/assets/registry-index.md) | 保留 | 保留“主机资产索引”的示例或输出结构，供相应流程直接使用。 |
| [`skills/ops/ops-inventory/assets/registry.md`](../../../../../../../skills/ops/ops-inventory/assets/registry.md) | 保留 | 保留“运行关系记录”的示例或输出结构，供相应流程直接使用。 |
| [`skills/ops/ops-inventory/references/discovery.md`](../../../../../../../skills/ops/ops-inventory/references/discovery.md) | 保留 | 保留“发现与核验”的专项判断依据，由对应任务按需读取。 |
| [`skills/ops/ops-inventory/references/example-topology.md`](../../../../../../../skills/ops/ops-inventory/references/example-topology.md) | 保留 | 保留“两个项目与共享服务示例”的专项判断依据，由对应任务按需读取。 |
| [`skills/ops/ops-inventory/references/host-alias.md`](../../../../../../../skills/ops/ops-inventory/references/host-alias.md) | 保留 | 保留“主机档案与别名”的专项判断依据，由对应任务按需读取。 |
| [`skills/ops/ops-inventory/references/method-index.md`](../../../../../../../skills/ops/ops-inventory/references/method-index.md) | 保留 | 保留“本技能的方法与资源”的专项判断依据，由对应任务按需读取。 |
| [`skills/ops/ops-inventory/references/queries.md`](../../../../../../../skills/ops/ops-inventory/references/queries.md) | 保留 | 保留“双向查询与影响分析”的专项判断依据，由对应任务按需读取。 |
| [`skills/ops/ops-inventory/references/runtime-model.md`](../../../../../../../skills/ops/ops-inventory/references/runtime-model.md) | 保留 | 保留“运行关系模型”的专项判断依据，由对应任务按需读取。 |

### ops-maintain

| 文件 | 建议 | 理由 |
| --- | --- | --- |
| [`skills/ops/ops-maintain/SKILL.md`](../../../../../../../skills/ops/ops-maintain/SKILL.md) | 保留 | 保留“维护已有运行环境”的触发范围及按任务进入具体方法的入口。 |
| [`skills/ops/ops-maintain/agents/openai.yaml`](../../../../../../../skills/ops/ops-maintain/agents/openai.yaml) | 保留 | 保留 ops-maintain 在技能选择器中的名称、说明与调用提示。 |
| [`skills/ops/ops-maintain/assets/maintenance-plan.md`](../../../../../../../skills/ops/ops-maintain/assets/maintenance-plan.md) | 保留 | 保留“维护计划与结果”的示例或输出结构，供相应流程直接使用。 |
| [`skills/ops/ops-maintain/references/examples.md`](../../../../../../../skills/ops/ops-maintain/references/examples.md) | 保留 | 保留“维护边界示例”的专项判断依据，由对应任务按需读取。 |
| [`skills/ops/ops-maintain/references/host-maintenance.md`](../../../../../../../skills/ops/ops-maintain/references/host-maintenance.md) | 保留 | 保留“OS、内核与主机重启”的专项判断依据，由对应任务按需读取。 |
| [`skills/ops/ops-maintain/references/maintenance-method.md`](../../../../../../../skills/ops/ops-maintain/references/maintenance-method.md) | 保留 | 保留“计划性维护方法”的专项判断依据，由对应任务按需读取。 |
| [`skills/ops/ops-maintain/references/method-index.md`](../../../../../../../skills/ops/ops-maintain/references/method-index.md) | 保留 | 保留“维护方法索引”的专项判断依据，由对应任务按需读取。 |
| [`skills/ops/ops-maintain/references/service-maintenance.md`](../../../../../../../skills/ops/ops-maintain/references/service-maintenance.md) | 保留 | 保留“证书、日志、容量与备份维护”的专项判断依据，由对应任务按需读取。 |

### ops-recover

| 文件 | 建议 | 理由 |
| --- | --- | --- |
| [`skills/ops/ops-recover/SKILL.md`](../../../../../../../skills/ops/ops-recover/SKILL.md) | 保留 | 保留“恢复已有服务运行”的触发范围及按任务进入具体方法的入口。 |
| [`skills/ops/ops-recover/agents/openai.yaml`](../../../../../../../skills/ops/ops-recover/agents/openai.yaml) | 保留 | 保留 ops-recover 在技能选择器中的名称、说明与调用提示。 |
| [`skills/ops/ops-recover/assets/recovery-plan.md`](../../../../../../../skills/ops/ops-recover/assets/recovery-plan.md) | 保留 | 保留“恢复计划与结果”的示例或输出结构，供相应流程直接使用。 |
| [`skills/ops/ops-recover/references/data-recovery.md`](../../../../../../../skills/ops/ops-recover/references/data-recovery.md) | 保留 | 保留“在当前部署兼容范围内恢复数据”的专项判断依据，由对应任务按需读取。 |
| [`skills/ops/ops-recover/references/examples.md`](../../../../../../../skills/ops/ops-recover/references/examples.md) | 保留 | 保留“恢复场景与反例”的专项判断依据，由对应任务按需读取。 |
| [`skills/ops/ops-recover/references/method-index.md`](../../../../../../../skills/ops/ops-recover/references/method-index.md) | 保留 | 保留“运行恢复方法索引”的专项判断依据，由对应任务按需读取。 |
| [`skills/ops/ops-recover/references/runtime-recovery.md`](../../../../../../../skills/ops/ops-recover/references/runtime-recovery.md) | 保留 | 保留“在既有部署内恢复运行”的专项判断依据，由对应任务按需读取。 |

### ops-runbook

| 文件 | 建议 | 理由 |
| --- | --- | --- |
| [`skills/ops/ops-runbook/SKILL.md`](../../../../../../../skills/ops/ops-runbook/SKILL.md) | 保留 | 保留“让项目运维方法可复用”的触发范围及按任务进入具体方法的入口。 |
| [`skills/ops/ops-runbook/agents/openai.yaml`](../../../../../../../skills/ops/ops-runbook/agents/openai.yaml) | 保留 | 保留 ops-runbook 在技能选择器中的名称、说明与调用提示。 |
| [`skills/ops/ops-runbook/assets/lessons.md`](../../../../../../../skills/ops/ops-runbook/assets/lessons.md) | 保留 | 保留“运维经验”的示例或输出结构，供相应流程直接使用。 |
| [`skills/ops/ops-runbook/assets/ops-example-shared-health/SKILL.example.md`](../../../../../../../skills/ops/ops-runbook/assets/ops-example-shared-health/SKILL.example.md) | 保留 | 示例使用非入口文件名，避免宿主误注册为独立技能。 |
| [`skills/ops/ops-runbook/assets/project-skill.md`](../../../../../../../skills/ops/ops-runbook/assets/project-skill.md) | 保留 | 保留“项目运维任务”的示例或输出结构，供相应流程直接使用。 |
| [`skills/ops/ops-runbook/assets/replay-results.md`](../../../../../../../skills/ops/ops-runbook/assets/replay-results.md) | 保留 | 保留“运维方法回放结果”的示例或输出结构，供相应流程直接使用。 |
| [`skills/ops/ops-runbook/references/knowledge-lifecycle.md`](../../../../../../../skills/ops/ops-runbook/references/knowledge-lifecycle.md) | 保留 | 保留“经验筛选与知识演进”的专项判断依据，由对应任务按需读取。 |
| [`skills/ops/ops-runbook/references/maintenance.md`](../../../../../../../skills/ops/ops-runbook/references/maintenance.md) | 保留 | 保留“维护项目运维方法”的专项判断依据，由对应任务按需读取。 |
| [`skills/ops/ops-runbook/references/method-index.md`](../../../../../../../skills/ops/ops-runbook/references/method-index.md) | 保留 | 保留“本技能的方法与资源”的专项判断依据，由对应任务按需读取。 |
| [`skills/ops/ops-runbook/references/project-skill-authoring.md`](../../../../../../../skills/ops/ops-runbook/references/project-skill-authoring.md) | 保留 | 保留“生成项目运维技能”的专项判断依据，由对应任务按需读取。 |
| [`skills/ops/ops-runbook/references/replay-evaluation.md`](../../../../../../../skills/ops/ops-runbook/references/replay-evaluation.md) | 保留 | 保留“独立回放评估”的专项判断依据，由对应任务按需读取。 |

### ops-workflow

| 文件 | 建议 | 理由 |
| --- | --- | --- |
| [`skills/ops/ops-workflow/SKILL.md`](../../../../../../../skills/ops/ops-workflow/SKILL.md) | 保留 | 保留“协调服务器与项目运维”的触发范围及按任务进入具体方法的入口。 |
| [`skills/ops/ops-workflow/agents/openai.yaml`](../../../../../../../skills/ops/ops-workflow/agents/openai.yaml) | 保留 | 保留 ops-workflow 在技能选择器中的名称、说明与调用提示。 |
| [`skills/ops/ops-workflow/assets/result.md`](../../../../../../../skills/ops/ops-workflow/assets/result.md) | 保留 | 保留“本次运维结果”的示例或输出结构，供相应流程直接使用。 |
| [`skills/ops/ops-workflow/assets/task-brief.md`](../../../../../../../skills/ops/ops-workflow/assets/task-brief.md) | 保留 | 保留“本次运维目标”的示例或输出结构，供相应流程直接使用。 |
| [`skills/ops/ops-workflow/references/continuation.md`](../../../../../../../skills/ops/ops-workflow/references/continuation.md) | 保留 | 保留“接续与结果收束”的专项判断依据，由对应任务按需读取。 |
| [`skills/ops/ops-workflow/references/coordination.md`](../../../../../../../skills/ops/ops-workflow/references/coordination.md) | 保留 | 保留“任务与共享对象”的专项判断依据，由对应任务按需读取。 |
| [`skills/ops/ops-workflow/references/method-index.md`](../../../../../../../skills/ops/ops-workflow/references/method-index.md) | 保留 | 保留“方法与资源”的专项判断依据，由对应任务按需读取。 |
| [`skills/ops/ops-workflow/references/routing.md`](../../../../../../../skills/ops/ops-workflow/references/routing.md) | 保留 | 保留“意图与路由”的专项判断依据，由对应任务按需读取。 |

## system

57 个文件，4 个进入前两批。

### system-clash-proxy-config

| 文件 | 建议 | 理由 |
| --- | --- | --- |
| [`skills/system/system-clash-proxy-config/SKILL.md`](../../../../../../../skills/system/system-clash-proxy-config/SKILL.md) | 改写 | [A08](proposals/01-corrections.md#a08) 按查询与修改选择所需信息，只查时区不需要订阅，保留变更验证要求。 |
| [`skills/system/system-clash-proxy-config/agents/openai.yaml`](../../../../../../../skills/system/system-clash-proxy-config/agents/openai.yaml) | 改写 | [A09](proposals/01-corrections.md#a09) 删去界面默认提示对订阅操作的单一假设，进入地区查询时保留只读语义。 |
| [`skills/system/system-clash-proxy-config/assets/configuration.md`](../../../../../../../skills/system/system-clash-proxy-config/assets/configuration.md) | 保留 | 保留“配置变更记录”的示例或输出结构，供相应流程直接使用。 |
| [`skills/system/system-clash-proxy-config/assets/network.md`](../../../../../../../skills/system/system-clash-proxy-config/assets/network.md) | 保留 | 保留“网络操作记录”的示例或输出结构，供相应流程直接使用。 |
| [`skills/system/system-clash-proxy-config/references/acceptance.md`](../../../../../../../skills/system/system-clash-proxy-config/references/acceptance.md) | 保留 | 保留“网络变更、验收与恢复”的专项判断依据，由对应任务按需读取。 |
| [`skills/system/system-clash-proxy-config/references/browser-privacy.md`](../../../../../../../skills/system/system-clash-proxy-config/references/browser-privacy.md) | 保留 | 保留“浏览器解析与 WebRTC”的专项判断依据，由对应任务按需读取。 |
| [`skills/system/system-clash-proxy-config/references/changes.md`](../../../../../../../skills/system/system-clash-proxy-config/references/changes.md) | 保留 | 保留“配置的来源、改动与恢复”的专项判断依据，由对应任务按需读取。 |
| [`skills/system/system-clash-proxy-config/references/clash-verge.md`](../../../../../../../skills/system/system-clash-proxy-config/references/clash-verge.md) | 保留 | 保留“Clash Verge Rev：先识别版本，再处理持久配置”的专项判断依据，由对应任务按需读取。 |
| [`skills/system/system-clash-proxy-config/references/diagnosis.md`](../../../../../../../skills/system/system-clash-proxy-config/references/diagnosis.md) | 保留 | 保留“分层取证与最小修改”的专项判断依据，由对应任务按需读取。 |
| [`skills/system/system-clash-proxy-config/references/dns-fields.md`](../../../../../../../skills/system/system-clash-proxy-config/references/dns-fields.md) | 保留 | 保留“DNS 字段与类型”的专项判断依据，由对应任务按需读取。 |
| [`skills/system/system-clash-proxy-config/references/dns-misconceptions.md`](../../../../../../../skills/system/system-clash-proxy-config/references/dns-misconceptions.md) | 保留 | 保留“DNS 与代理的常见误判”的专项判断依据，由对应任务按需读取。 |
| [`skills/system/system-clash-proxy-config/references/dns-workflow.md`](../../../../../../../skills/system/system-clash-proxy-config/references/dns-workflow.md) | 保留 | 保留“DNS 与节点出口”的专项判断依据，由对应任务按需读取。 |
| [`skills/system/system-clash-proxy-config/references/egress-macos.md`](../../../../../../../skills/system/system-clash-proxy-config/references/egress-macos.md) | 保留 | 保留“macOS PF 出站保护”的专项判断依据，由对应任务按需读取。 |
| [`skills/system/system-clash-proxy-config/references/egress-troubleshooting.md`](../../../../../../../skills/system/system-clash-proxy-config/references/egress-troubleshooting.md) | 保留 | 保留“已部署 TUN 后的连通故障”的专项判断依据，由对应任务按需读取。 |
| [`skills/system/system-clash-proxy-config/references/egress-windows.md`](../../../../../../../skills/system/system-clash-proxy-config/references/egress-windows.md) | 保留 | 保留“Windows 原生出站保护”的专项判断依据，由对应任务按需读取。 |
| [`skills/system/system-clash-proxy-config/references/egress.md`](../../../../../../../skills/system/system-clash-proxy-config/references/egress.md) | 保留 | 保留“整机出口切换”的专项判断依据，由对应任务按需读取。 |
| [`skills/system/system-clash-proxy-config/references/flclash.md`](../../../../../../../skills/system/system-clash-proxy-config/references/flclash.md) | 保留 | 保留“FlClash：禁止猜写持久化格式”的专项判断依据，由对应任务按需读取。 |
| [`skills/system/system-clash-proxy-config/references/index.md`](../../../../../../../skills/system/system-clash-proxy-config/references/index.md) | 保留 | 保留“本地材料导航”的专项判断依据，由对应任务按需读取。 |
| [`skills/system/system-clash-proxy-config/references/linux-cutover.md`](../../../../../../../skills/system/system-clash-proxy-config/references/linux-cutover.md) | 保留 | 保留“Linux 切换方法”的专项判断依据，由对应任务按需读取。 |
| [`skills/system/system-clash-proxy-config/references/locale-linux.md`](../../../../../../../skills/system/system-clash-proxy-config/references/locale-linux.md) | 保留 | 保留“Linux / WSL / 容器的时区与 locale”的专项判断依据，由对应任务按需读取。 |
| [`skills/system/system-clash-proxy-config/references/locale-macos.md`](../../../../../../../skills/system/system-clash-proxy-config/references/locale-macos.md) | 保留 | 保留“macOS 时区与区域”的专项判断依据，由对应任务按需读取。 |
| [`skills/system/system-clash-proxy-config/references/locale-windows.md`](../../../../../../../skills/system/system-clash-proxy-config/references/locale-windows.md) | 保留 | 保留“Windows 时区与区域”的专项判断依据，由对应任务按需读取。 |
| [`skills/system/system-clash-proxy-config/references/locale-workflow.md`](../../../../../../../skills/system/system-clash-proxy-config/references/locale-workflow.md) | 保留 | 保留“按请求调整宿主地区”的专项判断依据，由对应任务按需读取。 |
| [`skills/system/system-clash-proxy-config/references/mihomo.md`](../../../../../../../skills/system/system-clash-proxy-config/references/mihomo.md) | 保留 | 保留“Clash / Mihomo 配置要点”的专项判断依据，由对应任务按需读取。 |
| [`skills/system/system-clash-proxy-config/references/network-performance.md`](../../../../../../../skills/system/system-clash-proxy-config/references/network-performance.md) | 保留 | 保留“网络优化：在已验证的路径上测量”的专项判断依据，由对应任务按需读取。 |
| [`skills/system/system-clash-proxy-config/references/nodes-and-dns.md`](../../../../../../../skills/system/system-clash-proxy-config/references/nodes-and-dns.md) | 保留 | 保留“节点与 DNS 配置”的专项判断依据，由对应任务按需读取。 |
| [`skills/system/system-clash-proxy-config/references/platform-dns.md`](../../../../../../../skills/system/system-clash-proxy-config/references/platform-dns.md) | 保留 | 保留“原生系统 DNS 的现场核验”的专项判断依据，由对应任务按需读取。 |
| [`skills/system/system-clash-proxy-config/references/platforms.md`](../../../../../../../skills/system/system-clash-proxy-config/references/platforms.md) | 保留 | 保留“真实主机与平台”的专项判断依据，由对应任务按需读取。 |
| [`skills/system/system-clash-proxy-config/references/session.md`](../../../../../../../skills/system/system-clash-proxy-config/references/session.md) | 保留 | 保留“客户端退出后按域名放行”的专项判断依据，由对应任务按需读取。 |
| [`skills/system/system-clash-proxy-config/references/subscription.md`](../../../../../../../skills/system/system-clash-proxy-config/references/subscription.md) | 保留 | 保留“修改指定订阅”的专项判断依据，由对应任务按需读取。 |
| [`skills/system/system-clash-proxy-config/references/troubleshooting.md`](../../../../../../../skills/system/system-clash-proxy-config/references/troubleshooting.md) | 保留 | 保留“规则模式、应用代理、DNS/IPv6 与 crash 排查”的专项判断依据，由对应任务按需读取。 |
| [`skills/system/system-clash-proxy-config/references/tun-dns.md`](../../../../../../../skills/system/system-clash-proxy-config/references/tun-dns.md) | 保留 | 保留“TUN 与 DNS 接管”的专项判断依据，由对应任务按需读取。 |
| [`skills/system/system-clash-proxy-config/references/verification.md`](../../../../../../../skills/system/system-clash-proxy-config/references/verification.md) | 保留 | 保留“公网防直连验收”的专项判断依据，由对应任务按需读取。 |

### system-cleanup

| 文件 | 建议 | 理由 |
| --- | --- | --- |
| [`skills/system/system-cleanup/SKILL.md`](../../../../../../../skills/system/system-cleanup/SKILL.md) | 保留 | 保留“磁盘清理”的触发范围及按任务进入具体方法的入口。 |
| [`skills/system/system-cleanup/agents/openai.yaml`](../../../../../../../skills/system/system-cleanup/agents/openai.yaml) | 保留 | 保留 system-cleanup 在技能选择器中的名称、说明与调用提示。 |
| [`skills/system/system-cleanup/assets/cleanup.md`](../../../../../../../skills/system/system-cleanup/assets/cleanup.md) | 保留 | 保留“磁盘清理记录”的示例或输出结构，供相应流程直接使用。 |
| [`skills/system/system-cleanup/references/development-caches.md`](../../../../../../../skills/system/system-cleanup/references/development-caches.md) | 保留 | 保留“开发缓存与容器”的专项判断依据，由对应任务按需读取。 |
| [`skills/system/system-cleanup/references/index.md`](../../../../../../../skills/system/system-cleanup/references/index.md) | 保留 | 保留“本地材料导航”的专项判断依据，由对应任务按需读取。 |
| [`skills/system/system-cleanup/references/linux-cleanup-policy.md`](../../../../../../../skills/system/system-cleanup/references/linux-cleanup-policy.md) | 改写 | [A10](proposals/01-corrections.md#a10) 区分转 Windows 分支和离开清理技能，保留纯资源查询的正确去向。 |
| [`skills/system/system-cleanup/references/linux-cleanup-workflow.md`](../../../../../../../skills/system/system-cleanup/references/linux-cleanup-workflow.md) | 保留 | 保留“Linux 开发机清理工作流”的专项判断依据，由对应任务按需读取。 |
| [`skills/system/system-cleanup/references/platforms.md`](../../../../../../../skills/system/system-cleanup/references/platforms.md) | 保留 | 保留“平台清理方法”的专项判断依据，由对应任务按需读取。 |
| [`skills/system/system-cleanup/references/windows-cleanup-policy.md`](../../../../../../../skills/system/system-cleanup/references/windows-cleanup-policy.md) | 改写 | [A11](proposals/01-corrections.md#a11) 跨平台缓存清理仍属于 system-cleanup，使反例与平台导航一致。 |
| [`skills/system/system-cleanup/references/windows-cleanup-workflow.md`](../../../../../../../skills/system/system-cleanup/references/windows-cleanup-workflow.md) | 保留 | 保留“Windows 开发机清理工作流”的专项判断依据，由对应任务按需读取。 |

### system-herdr-core

| 文件 | 建议 | 理由 |
| --- | --- | --- |
| [`skills/system/system-herdr-core/SKILL.md`](https://github.com/NAMEWTA/skills-hub/blob/b522880dba7906721871826dab79e62859d56fce/skills/system/system-herdr-core/SKILL.md) | 保留 | 完整单文件为已记录的设计，权限默认值另见 [D1](decisions.md#d1)。 |
| [`skills/system/system-herdr-core/assets/report.md`](https://github.com/NAMEWTA/skills-hub/blob/b522880dba7906721871826dab79e62859d56fce/skills/system/system-herdr-core/assets/report.md) | 保留 | 保留“派发回执”的示例或输出结构，供相应流程直接使用。 |
| [`skills/system/system-herdr-core/assets/task.md`](https://github.com/NAMEWTA/skills-hub/blob/b522880dba7906721871826dab79e62859d56fce/skills/system/system-herdr-core/assets/task.md) | 保留 | 保留“task01.md 任务名称”的示例或输出结构，供相应流程直接使用。 |
| [`skills/system/system-herdr-core/assets/topic.md`](https://github.com/NAMEWTA/skills-hub/blob/b522880dba7906721871826dab79e62859d56fce/skills/system/system-herdr-core/assets/topic.md) | 保留 | 保留“主题”的示例或输出结构，供相应流程直接使用。 |

### system-herdr

| 文件 | 建议 | 理由 |
| --- | --- | --- |
| [`skills/system/system-herdr/SKILL.md`](https://github.com/NAMEWTA/skills-hub/blob/b522880dba7906721871826dab79e62859d56fce/skills/system/system-herdr/SKILL.md) | 保留 | 保留协调与启动契约，权限改动须和 Core 一并处理，见 [D1](decisions.md#d1)。 |
| [`skills/system/system-herdr/assets/report.md`](https://github.com/NAMEWTA/skills-hub/blob/b522880dba7906721871826dab79e62859d56fce/skills/system/system-herdr/assets/report.md) | 保留 | 保留“派发回执”的示例或输出结构，供相应流程直接使用。 |
| [`skills/system/system-herdr/assets/task.md`](https://github.com/NAMEWTA/skills-hub/blob/b522880dba7906721871826dab79e62859d56fce/skills/system/system-herdr/assets/task.md) | 保留 | 保留“task01.md：任务名称”的示例或输出结构，供相应流程直接使用。 |
| [`skills/system/system-herdr/assets/topic.md`](https://github.com/NAMEWTA/skills-hub/blob/b522880dba7906721871826dab79e62859d56fce/skills/system/system-herdr/assets/topic.md) | 保留 | 保留“主题”的示例或输出结构，供相应流程直接使用。 |

### system-inspect

| 文件 | 建议 | 理由 |
| --- | --- | --- |
| [`skills/system/system-inspect/SKILL.md`](../../../../../../../skills/system/system-inspect/SKILL.md) | 保留 | 保留“系统取证”的触发范围及按任务进入具体方法的入口。 |
| [`skills/system/system-inspect/agents/openai.yaml`](../../../../../../../skills/system/system-inspect/agents/openai.yaml) | 保留 | 保留 system-inspect 在技能选择器中的名称、说明与调用提示。 |
| [`skills/system/system-inspect/references/health-audit.md`](../../../../../../../skills/system/system-inspect/references/health-audit.md) | 保留 | 保留“跨平台系统健康审计”的专项判断依据，由对应任务按需读取。 |
| [`skills/system/system-inspect/references/index.md`](../../../../../../../skills/system/system-inspect/references/index.md) | 保留 | 保留“本地材料导航”的专项判断依据，由对应任务按需读取。 |
| [`skills/system/system-inspect/references/platform-audit.md`](../../../../../../../skills/system/system-inspect/references/platform-audit.md) | 保留 | 保留“系统健康：按平台取证，不套用一键优化”的专项判断依据，由对应任务按需读取。 |
| [`skills/system/system-inspect/references/platforms.md`](../../../../../../../skills/system/system-inspect/references/platforms.md) | 保留 | 保留“按实际平台取证”的专项判断依据，由对应任务按需读取。 |
