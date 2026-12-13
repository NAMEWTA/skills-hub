# 01 为各类持久化知识建立逐目录索引与唯一正文

父项 [#28 refactor(dev): 完善子系统知识、Change 归档反思与文档测试同步机制](https://github.com/NAMEWTA/skills-hub/issues/28)。以[用户更正后的范围](../decisions.md)为准。

承担[规格](../spec.md)第 2 节和第 6 节的导航约束。直接依赖 [09](09-domain-roots.md) 的统一目录和四域入口。

按[渐进式披露](../agent-guidance.md#渐进式披露)维护每个实际承载知识的目录入口。开发者从领域、分类的 `AGENTS.md` 定位 `.agents/skills-hub/dev/notes/subsystems/<名称>.md`，看懂实际职责、状态、失败和验证方法。当前契约不再散写到背景、学习导读或其他目录。

从 [dev-archive](../../../../../../../../skills/dev/dev-archive/SKILL.md) 的知识方法、`references/notes-guide.md`、`retention-criteria.md`、`retention.md`、`consolidation.md` 与 `assets/context.md`、`error.md` 开始。拟新增包内 `references/subsystem-reference.md` 和 `assets/subsystem.md`。保留旧方法的有效例子、决策理由和反例，更新参考索引。核对 [dev-learn 导读](../../../../../../../../skills/dev/dev-learn/assets/module-map.md)、dev-recall、dev-handoff 和[托管导航源](../../../../../../../../scripts/persistence/)，只改存在职责冲突的部分。

本票维护分类、知识模板、相关导航和错误经验判据。重复事件依据沿用[现有方法](../../../../../../../../skills/dev/dev-guardrails/references/recurring-corrections.md)。项目业务内容留给 06，安装器不建业务骨架。

## 验收

- [x] [A1、A2、A6](../validation.md#a-现行知识与历史) 对照已有正文、首次建立、部分替代和决策反转。由真实代码入口反查，只剩一份当前契约。
- [x] A5 同一错误的多份记录、不同日期的独立事件和严重首例分别处理，保留不适用条件及防错依据。
- [x] [E4](../validation.md#e-整域与结构检查) 在隔离项目激活完整 dev，统一入口下 dev 域仍有九份托管导航，根指令和业务资料未被覆盖。复查现有持久化初始化测试。
- [x] [G6、G7、G9](../validation.md#g-渐进式入口) 验证已有知识补建本层索引、新分类首次写入、功能和别名命中、项目索引重装保留。固定层只写类别和条件，项目层维护本地目标。

## 执行结果

已实施并复核本票范围。见[同名报告](../evidences/01-knowledge.md)。
