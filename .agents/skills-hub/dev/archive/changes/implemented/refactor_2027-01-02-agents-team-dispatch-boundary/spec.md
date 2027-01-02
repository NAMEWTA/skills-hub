# 理清 agents-team-setup 与 agents-dispatch 的配置/运行边界

## 问题

[dispatch.md](../../../../../../../skills/agents/agents-dispatch/references/dispatch.md) 顶部仍残留早期拆包前的三段团队模式定义（`1 Lead + N Worker`、`观察`、`项目自定义`），读起来像在派遣阶段重新设计团队；而 [configure-team.md](../../../../../../../skills/agents/agents-team-setup/references/configure-team.md) 未将组织形态选型与“通过用户交互在初始化阶段敲定派遣工具与交流拓扑”写成清晰的交互流程，导致两个技能在“谁定义团队模式、谁定派遣工具、谁负责选队并执行”上边界不够锐利。

## 目标行为

1. **`agents-team-setup` 独占团队静态设计（配置态）**：在 `configure-team.md` 与 `SKILL.md` 明确交互式初始化四项确认——① 组织形态（`1 Lead + N Worker` / 只读观察 / 跨项目协调 / 项目自定义）② `max_agents` 与四列角色隔离表 ③ `autonomy` 与 `retry_budget` ④ 与用户交互敲定常用派遣工具与交流拓扑并直接落盘（仅当用户明确暂不定工具时才留待执行期确认，绝不替用户猜默认工具）。
2. **`agents-dispatch` 专注运行态消费与编排**：从 `dispatch.md` 移除重复定义三种团队组织形态的段落，改为明确“如何按用户点名/项目约定消费已选 `team/<team_name>.md`（多队不猜队、无队才按临时约束）→ 优先沿用 `team.md` 初始化好的角色隔离与派遣工具 → 仅在延迟绑定、当次临时覆盖或无队协作时确认通道 → 开派前做运行时通道能力验真与容量准入”。
3. 同步 `delivery.md`、`agents-dispatch/SKILL.md`、`docs/usage/agents.md` 及本仓 `.agents/skills/agents-*` 自用副本，保持两包单装独立、零跨域路径、入口预算达标。

## 验收

- [ ] `agents-team-setup/references/configure-team.md` 完整承载 `1 Lead + N Worker` / 只读观察 / 跨项目协调 / 项目自定义的组织形态说明与交互式初始化引导（含派遣工具与交流拓扑确认）；`agents-dispatch/references/dispatch.md` 不再重复定义这三种团队模式，改为聚焦选队读取、工具沿用/验真与运行时编排守则。
- [ ] `node scripts/check.mjs`、`node scripts/check-skill-quality.mjs --report`、`node --test tests/agents-dispatch.test.mjs tests/persistence-initialization.test.mjs tests/skill-composition.test.mjs` 全部通过，且 `.agents/skills/agents-{team-setup,dispatch}/` 与源码摘要一致。
