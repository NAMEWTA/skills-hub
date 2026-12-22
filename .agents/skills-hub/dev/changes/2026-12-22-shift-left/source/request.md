# 纠错时把防错前移

2026-12-22，用户在本次会话先询问方法归属，随后要求实施。没有外部工单或附件。

> 针对当前的 D:/Document/code/skills-hub/skills/dev 关于
> 遵循 Shift Left 原则，每当我纠正你的错误或你主动发现问题时，不要仅仅修复当前问题，还要分析错误产生的根本原因，将纠错机制前置到工作流程中，优先通过架构设计、数据结构和类型约束消除错误，其次通过自动化测试、静态检查和前置校验拦截错误，再考虑将经验沉淀至 AGENTS.md 或 Skill，在避免过度工程化的前提下，建立能够长期生效、重复执行且可验证的防错机制，尽可能避免同类错误再次发生
>
> 请你看看应该放置到哪个dev-* 里更加合适，是否应该是放在D:/Document/code/skills-hub/skills/dev/dev-recall D:/Document/code/skills-hub/skills/dev/dev-reflect ？先给我建议结论

归属建议为 `dev-guardrails` 维护防错方法，`dev-workflow` 负责跨阶段触发，`dev-build` 与 `dev-debug` 在当前任务中使用，`dev-reflect` 复盘效果。`dev-recall` 保持原有职责。

> 非常棒，那现在请你帮我进行增强，优化相关的SKILL

用户随后补充经验的持久化位置。

> 必要的 AGENTS.md 或 SKILL 或 skills-hub/dev/ 下对应的持久化文件 这个调整一下D:/Document/code/skills-hub/.agents/skills-hub 这个也是持久化的目录之一
