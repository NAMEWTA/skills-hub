# 01 收口 agents-team-setup 与 agents-dispatch 配置/运行职责边界

规格：[spec.md](../spec.md)。
交付：组织形态与工具交互初始化收归 `agents-team-setup`，运行期选队读取、通道验真与编排收归 `agents-dispatch`，同步文档与自用副本并通过回归检查。
直接依赖：无。
边界：仅修改 `skills/agents/agents-team-setup/{SKILL.md,references/configure-team.md}`、`skills/agents/agents-dispatch/{SKILL.md,references/{dispatch,delivery}.md}`、`docs/usage/agents.md` 与对应自用副本 `.agents/skills/agents-*`。不改 `team.mjs`/`dispatch.mjs` 数据契约，不破坏两包单装独立性。

## 验收

- [x] `configure-team.md` 与 `agents-team-setup/SKILL.md` 清晰引导交互初始化组织形态、四列角色隔离、自治/熔断及派遣工具与交流拓扑。
- [x] `dispatch.md` 删除重复定义团队组织形态的三段，改清选队读取、沿用 `team.md` 已定工具及运行时权责守则；`delivery.md` 与 `agents-dispatch/SKILL.md` 及 `docs/usage/agents.md` 同步一致。
- [x] `npm run check`、`tests/agents-dispatch.test.mjs`、`tests/persistence-initialization.test.mjs`、`tests/skill-composition.test.mjs` 全绿，自用副本与源码树摘要一致。
