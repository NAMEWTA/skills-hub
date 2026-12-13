# 11 把指令精简接到防错、评测与帮助

需要审计现有智能体指令时，能判断哪些可用检查取代、哪些必须留下。

[规格 R3](../spec.md) · [逐文件影响](../source/upstream-delta.md) · [计划](../plan.md) · P1 · [已实施](../evidences/11-instruction-audit.md)

直接依赖为 [10](10-eval.md)。使用 10 的盲评和失真判据。

## 范围与做法

拟新增 `dev-guardrails/references/instruction-audit.md`。按范围清点文件和字节，逐条区分复述、可机械约束与仍需判断。先验证真实违规能令检查失败，再提议删除冗余。保留无执行保障的操作限制、授权、法律与不可重建的经验。只审计就返回候选清单，未授权不删除。

确需判断剩余文字价值时调用 10。取 1–2 个真实任务，完整、仅领域、最少根指令三组，各 3 次隔离运行。预登记规则要标明上游“中位数至少多 2 分且探针不退步”是示例。无剩余文字或仅保留短小必要约束时结束。帮助同步纠错与精简的分工、术语辨析与意图复述示例。

## 验收

- 列出修改前后体量、未读文件、泄漏、探针结果与波动。没有独立裁判或真实记录时说明限制，不能凭缺少访问记录删除方法。
- 相同输入分别要求“只列建议”“帮我复述”“这个系统叫什么”。检查选中审计、dev-restate、dev-learn 三个不同结果。

## 核对入口

[materials/pstack/zh/claude-code/skills/no-prose/SKILL.md](../../../../../../../../materials/pstack/zh/claude-code/skills/no-prose/SKILL.md) · [skills/dev/dev-guardrails/references/structural-learning.md](../../../../../../../../skills/dev/dev-guardrails/references/structural-learning.md) · [skills/dev/dev-guardrails/references/recurring-corrections.md](../../../../../../../../skills/dev/dev-guardrails/references/recurring-corrections.md) · [skills/dev/dev-help/references/guide-personal.md](../../../../../../../../skills/dev/dev-help/references/guide-personal.md) · [skills/dev/dev-help/references/help-method.md](../../../../../../../../skills/dev/dev-help/references/help-method.md) · [skills/dev/dev-help/references/recipes.md](../../../../../../../../skills/dev/dev-help/references/recipes.md) · [skills/dev/dev-learn/references/reframe.md](../../../../../../../../skills/dev/dev-learn/references/reframe.md)
