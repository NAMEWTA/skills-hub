# 07 按限界上下文核对模块取舍

选择重构方案时，领域术语、模块接缝与测试边界能相互印证。

[规格 R2](../spec.md) · [逐文件影响](../source/upstream-delta.md) · [计划](../plan.md) · P1 · [已实施](../evidences/07-domain.md)

直接依赖为 [02](02-assessment.md)。使用 02 的来源分析与本地取舍。

## 范围与做法

按 DDD 限界上下文比较语言、规则与隐含不变量。候选模块选定后核对术语、约束、依赖、替代接口和保留测试。能用代码查证的先查，只有影响设计且未定的选择才交访谈。保留可独立推进的问题。

安装目录只说明物理边界。上游设置工具和 TypeScript 专用依赖策略留在材料层。

## 验收

- 给出单包内两个“订单”含义不同、多包共享一个结算上下文两例。解释隔离或共享所依据的业务约束和回归测试。
- 关键事实待核不能宣称设计完成。已有明确选择不再追问，新的矛盾有来源和影响记录。

## 核对入口

[materials/mattpocock-skills/zh/engineering/domain-modeling/SKILL.md](../../../../../../../../materials/mattpocock-skills/zh/engineering/domain-modeling/SKILL.md) · [materials/mattpocock-skills/zh/engineering/improve-codebase-architecture/SKILL.md](../../../../../../../../materials/mattpocock-skills/zh/engineering/improve-codebase-architecture/SKILL.md) · [materials/mattpocock-skills/zh/productivity/grilling/SKILL.md](../../../../../../../../materials/mattpocock-skills/zh/productivity/grilling/SKILL.md) · [skills/dev/dev-architecture/references/domain-modeling.md](../../../../../../../../skills/dev/dev-architecture/references/domain-modeling.md) · [skills/dev/dev-architecture/references/module-design.md](../../../../../../../../skills/dev/dev-architecture/references/module-design.md) · [skills/dev/dev-grill/references/decision-interview.md](../../../../../../../../skills/dev/dev-grill/references/decision-interview.md)
