# 03 让当前说明与回归随行为一起交付

父项 [#28 refactor(dev): 完善子系统知识、Change 归档反思与文档测试同步机制](https://github.com/NAMEWTA/skills-hub/issues/28)。以[用户更正后的范围](../decisions.md)为准。

承担[规格](../spec.md)第 1、3、4 节。直接依赖 [02](02-reflection.md) 已定义的仅维护知识并返回原票的分支。

一项契约变化从规格到审查沿用一份影响关系。写明前后差异、不变量、实际入口与消费者、当前说明和验证方式。规格与设计描述目标，代码交付时同步更新子系统正文和命中的目录索引。审查者从用户的功能或领域描述出发，沿 `AGENTS.md` 找到当前契约，再验证实际消费者。不要强制增加独立清单或最后集中补文档。

核对 [dev-spec 模板](../../../../../../../../skills/dev/dev-spec/references/spec-template.md)、[架构方法](../../../../../../../../skills/dev/dev-architecture/references/architecture-method.md)、[实施票模板](../../../../../../../../skills/dev/dev-plan/references/plan-template.md)、[行为保持重构](../../../../../../../../skills/dev/dev-build/references/behavior-preserving-refactor.md)和[影响审查](../../../../../../../../skills/dev/dev-review/references/change-impact.md)。本票负责这些阶段的输入和交接，完整证据方法由 04 维护。

## 验收

- [x] [A3、A4](../validation.md#a-现行知识与历史) 使用一次接口或失败语义变化贯穿实施与审查，删掉一处消费者更新能被发现。无语义变化的重排不制造说明差异。
- [x] [B6](../validation.md#b-反思与返回) 从实施中调用知识维护只返回该票，归档目录不变。
- [x] C3 对照旧断言，能指出哪些按有效契约改变，哪些须保留。没有实现证据的目标不出现在现行知识中。

## 执行结果

已实施并复核本票范围。见[同名报告](../evidences/03-delivery.md)。
