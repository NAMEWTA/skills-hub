# 01 收口 agents-team-setup 与 agents-dispatch 配置/运行职责边界验收报告

- 对应票据：[01-boundary-cleanup.md](../tasks/01-boundary-cleanup.md)
- 执行时间：2027-01-02

## 实际交付

1. 在 `agents-team-setup`（[configure-team.md](../../../../../../../../skills/agents/agents-team-setup/references/configure-team.md)、[SKILL.md](../../../../../../../../skills/agents/agents-team-setup/SKILL.md)）新增“交互式初始化与组织形态”节，明确通过与用户交互完成组织形态（1 Lead + N Worker / 只读观察 / 跨项目协调 / 项目自定义）、人数与四列角色隔离、自治档位与熔断阈值，以及派遣工具与交流拓扑的初始化并落盘（仅当用户明确暂不定途径时留待执行期确认）。
2. 在 `agents-dispatch`（[dispatch.md](../../../../../../../../skills/agents/agents-dispatch/references/dispatch.md)、[delivery.md](../../../../../../../../skills/agents/agents-dispatch/references/delivery.md)、[SKILL.md](../../../../../../../../skills/agents/agents-dispatch/SKILL.md)）移除顶部重复定义三种团队组织形态的段落，收口为“选队读取 → 优先沿用 `team.md` 初始化确定的角色隔离与派遣工具 → 仅在延迟绑定、临时覆盖或无队协作时补问通道 → 开派前能力验真与运行期编排”。
3. 同步更新 [docs/usage/agents.md](../../../../../../../../docs/usage/agents.md) 与本仓 `.agents/skills/agents-{team-setup,dispatch}/` 自用副本。

## 验证结果

| 命令 / 检查 | 退出码 | 实际结果 |
| --- | --- | --- |
| `npm run check` | 0 | 95 技能、3 条提示词、1202 Markdown、3713 本地链接、33 材料项目全通过 |
| 入口预算检查 | 0 | `agents-team-setup/SKILL.md` 20 行 / 1417 字符；`agents-dispatch/SKILL.md` 24 行 / 1851 字符 |
| `node --test tests/agents-dispatch.test.mjs tests/persistence-initialization.test.mjs tests/skill-composition.test.mjs tests/clash*.test.mjs` | 0 | 86 passed, 0 failed, 4 skipped（Mihomo 可执行二进制未安装） |
| `npm run check:statechart` | 0 | TLC 33/33、Lean 10/10 全通过 |
| `npm run check:package` | 0 | `@namewta/skills-hub@0.1.108`，95 技能、3 条提示词、2,731 分发文件，完整安装与重复安装通过 |
| 自用副本摘要比对 | 0 | `.agents/skills/{agents-team-setup,agents-dispatch,dev-ui-design}` 均与源码树摘要一致 |
