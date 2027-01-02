# 04 升级 agents-dispatch 编排方法与入口验收报告

- 对应票据：[04-dispatch-orchestration-methods.md](../tasks/04-dispatch-orchestration-methods.md)
- 执行时间：2027-01-02

## 实际交付

1. 升级 [references/dispatch.md](../../../../../../../../skills/agents/agents-dispatch/references/dispatch.md)：新增委派成本矩阵与主上下文保护、单批次聚焦、自治档位三道门、外部工作区漂移核验、合入前强制门禁与默认阻断、`retry_budget` 连续失败熔断与分级复验，同步 `session_id` / `ephemeral:` 会话选择规则。
2. 升级 [references/delivery.md](../../../../../../../../skills/agents/agents-dispatch/references/delivery.md)：新增 5 维度通道能力核对矩阵（工作目录绑定、强制只读沙箱、持久会话续派 vs `ephemeral:`、中途引导/停写、完成信号与存活探测），同步 6 状态机与 `dispatch.mjs` 恢复入口。
3. 同步 [references/host-resources.md](../../../../../../../../skills/agents/agents-dispatch/references/host-resources.md) 衔接边界（采样原件归 `temp/skills-hub/agents/` 不堆进 `topic.md`，逻辑占位需结合主机余量核对）。
4. 更新 [SKILL.md](../../../../../../../../skills/agents/agents-dispatch/SKILL.md) 与 [agents/openai.yaml](../../../../../../../../skills/agents/agents-dispatch/agents/openai.yaml)，链接全部包内模板、参考与 `scripts/dispatch.mjs`。

## 验证结果

| 命令 / 检查 | 退出码 | 实际结果 |
| --- | --- | --- |
| `node scripts/check-skill-quality.mjs --report` | 0 | `skills/agents/agents-dispatch/SKILL.md` 为 24/500 行、1763/12000 字符（远低于 500 行 / 12,000 字符上限） |
| `node scripts/validate.mjs` | 0 | 包内全部 `.md` 可从 `SKILL.md` 可达，零上游出处泄露、零非例示外链、`openai.yaml` 点名 `$agents-dispatch` |
| `node scripts/check-persistence-roots.mjs` | 0 | 零跨域持久化路径违规 |
