# #28 子系统知识、归档反思与文档测试同步

**已授权本地实施。** [用户补充要求](source/user-scope.md)与[最新授权](source/user-installation.md#补充临时根并授权实施)优先于原始 Issue，差异见[范围决定](decisions.md)。本轮不认领、回帖、推送或发布。

**新增安装需求。** [用户追加](source/user-installation.md)要求安装时识别项目版本、自动迁移已有四域资料。[安装与迁移规格](spec.md#7-项目版本与自动迁移)采用一个版本文件、一个统一入口和两个根各四个领域的整目录移动。本仓已用安装器将当前 Change 从原开发根整体迁至 `.agents/skills-hub/dev/changes/2026-12-13-dev-knowledge-closure/`。

开发者需要在一次改动里看清三件事：哪个文档描述当前行为，哪个回归保护它，以及收尾时发现的新问题是否让原验证失效。此次重构把这三件事接到同一个 Change 上。项目反思可以综合多次会话和多个 Change，交付与归档仍逐项判断。当前子系统正文固定在 `.agents/skills-hub/dev/notes/subsystems/`，所有长期知识都按目录渐进式披露。每个持久化知识目录的 `AGENTS.md` 将用户说的功能、领域、别名或错误信号指向下一层，直到 AI 找到可核实的具体内容。

## 从哪里开始

| 想了解什么 | 记录 |
| --- | --- |
| 需求原文、16 节方案、验收依据 | [GitHub #28](https://github.com/NAMEWTA/skills-hub/issues/28) · [本地完整快照](source/github-com-namewta-skills-hub-28.md) |
| 如何从任务找到知识，归档时如何更新逐级索引 | [Magpie 提交与宿主加载规则](agent-guidance.md) |
| 哪些建议需要调整，现有代码和上游怎么说 | [方案审查](review.md) |
| 哪些行为必须保持，出错时停在哪里 | [规格与影响关系](spec.md) |
| 按什么依赖实施，各票的实施与验证情况 | [实施计划](plan.md) |
| 原 31 项如何处理，新入口如何验证，有哪些反例 | [验收设计](validation.md) |

## 基线与归属

2026-12-13 按创建时间从新到旧查询 GitHub 全部状态，排除 PR。最新项为开放的 #28，未发现评论或附件。按仓库、编号和来源标记核对活动与归档记录，未找到同一事项，故单独建档。[#22](https://github.com/NAMEWTA/skills-hub/issues/22) 是既有基础。[四领域优化](../../../../archive/changes/implemented/bug-fix_2026-12-12-skills-optimization/evidence.md) 的未选票仍在原范围之外。

GitHub `main`、当前 `HEAD`、合并基点与 Issue 基线均为 [ae29961](https://github.com/NAMEWTA/skills-hub/commit/ae29961f158cb08d9e1330a3d539c2a65952b313)，版本 `0.1.59`，`skills/dev/` 下有 43 个技能。开始时已有三项归档及本地安装副本、导航变动，审查按源码进行，未将这些工作区差异算作 #28 的实施。建档时尚未重装，迁移与复验结果见[实施计划](plan.md)。

本次从已激活的项目入口使用 `dev-issue-setup` 留存来源、`dev-spec` 整理行为、`dev-plan` 拆票、`dev-review` 分规格与规范两轴复核、`dev-writing` 编写文档。核对上述 5 个包以及 Issue 涉及的另 12 个包，`.agents/skills/` 与 `skills/dev/` 对应文件集合及文件内容一致。读取待修改技能仅用于查证现状，不代表运行了未来的反思或归档流程。

远端原文保留历史版本，本地用户更正决定当前范围，`spec.md` 维护本地行为约定，票据维护实施边界和直接依赖。接续时复查来源版本与最新基线，保留旧快照，按变化更新受影响条款。新需求不能用既有实现直接否决。
