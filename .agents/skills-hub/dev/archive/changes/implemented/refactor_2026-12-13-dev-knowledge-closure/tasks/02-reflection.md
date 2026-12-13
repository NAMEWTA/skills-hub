# 02 把项目经验和 AGENTS.md 同步带入收尾

父项 [#28 refactor(dev): 完善子系统知识、Change 归档反思与文档测试同步机制](https://github.com/NAMEWTA/skills-hub/issues/28)。以[用户更正后的范围](../decisions.md)为准。

承担[规格](../spec.md)第 3、5 节。直接依赖 [01](01-knowledge.md) 的知识归属、主题入口和经验去重判据。

归档者复用项目反思，逐项判断交付与移动，并核对下一次任务实际会读到的根入口、领域和分类索引。批量归档共用项目经验，多个任务分别保留交付依据。

本票负责 [archive 入口](../../../../../../../../skills/dev/dev-archive/SKILL.md)、[收尾方法](../../../../../../../../skills/dev/dev-archive/references/change-closure.md)、相关提示与知识维护分支，核对[现有反思方法](../../../../../../../../skills/dev/dev-reflect/references/reflection-method.md)和[指令审计](../../../../../../../../skills/dev/dev-guardrails/references/instruction-audit.md)。保留原有 dev-reflect 方法与会话入口，不引入独立 Change 模式。把调用、项目经验回传、共享正文单人整合和返回原任务写清。同步实际受影响的 dev-workflow、dev-help 路由。

根据知识的新增、改名、合并、退役，从最近的目录索引向上核对入链。执行[入口更新步骤](../agent-guidance.md#更新步骤)。归档自身仅改变位置和指针时核对结构；若改动行为或测试则回原任务补证，不能继续移动。不接管其他项目、全局技能和用户配置。

## 验收

- [x] [B1–B7](../validation.md#b-反思与返回) 由独立执行者用完整 dev 处理跨任务纠正、复盘缺口与知识维护请求，检查返回路径和越权写入。
- [x] [G1–G4、G8](../validation.md#g-渐进式入口) 对照错误指针、有效指针、用户新增规则和重复归档。入口能指导实际动作，未命中内容不加载。
- [x] [D1–D3、D5](../validation.md#d-归档与恢复) 以及 C5 用受控实例检查分类、重复请求、冲突、失效与中断恢复。脚本化检查在 05 补齐。

## 执行结果

已实施并复核本票范围。见[同名报告](../evidences/02-reflection.md)。
