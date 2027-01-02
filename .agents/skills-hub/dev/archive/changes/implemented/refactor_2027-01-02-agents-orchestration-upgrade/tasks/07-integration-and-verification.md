# 07 同步自用副本、隔离场景演练与全仓验收

规格：覆盖全部 [S1–S6](../spec.md#场景与行为契约) 的整合验收与制品核对。
共享上下文：[spec.md](../spec.md)、[design.md](../design.md)、[plan.md](../plan.md)。
影响关系：在全部运行包、上游材料、文档与测试落地后，同步本仓自用安装副本 `.agents/skills/agents-*`（及 `.agents/skills-hub/agents/AGENTS.md` 若已装），在隔离临时项目端到端演练真实建队与多波次编排（含 `yanbench` 同形反例），并运行仓库完整静态、回归与 npm 打包校验，为本 Change 产出最终验收结论。
交付：与源包完全一致的本仓自用副本、隔离项目端到端演练记录、全仓 `check` / `check:full` / `check:package` 通过证据与 Change 最终收口依据。
直接依赖：
- [05](05-materials-runtime-mapping.md) 完成的 `materials/noodle-*/` 运行映射与 `materials/methods.md`；
- [06](06-docs-persistence-and-doctor.md) 完成的导航模板、文档、子系统知识与回归同步。
边界：仅同步本仓自用副本 `.agents/skills/agents-team-setup/`、`.agents/skills/agents-dispatch/`（及必要导航同步）并在隔离临时目录（`temp/skills-hub/dev/2027-01-02-agents-orchestration-upgrade/` 或系统临时目录）执行演练验证；不修改外部项目 `yanbench`，不擅自执行 `npm publish` 或未授权的远端推送。

## 实施要点

1. 核对并同步本仓自用副本：使用本仓安装器只更新已安装的 `agents-team-setup` 与 `agents-dispatch`（遵循 `AGENTS.md`“更新源仓自己的安装副本时，独立领域按已有清单逐包选择”），并确认与 `skills/agents/` 摘要完全一致。
2. 在隔离临时项目执行四组端到端演练（过程原件留 `temp/skills-hub/dev/2027-01-02-agents-orchestration-upgrade/`，不入 Git）：
   - **单装 `agents-team-setup`**：空项目安装 → 核对仅创建 `.agents/skills-hub/agents/AGENTS.md`、`version.json` 与 `/temp/skills-hub/` 忽略项 → 用 `team.mjs preview/create/check` 创建含 YAML frontmatter 与 4 列角色表的团队，验证冲突草案被拦截、合法错峰放行。
   - **单装 `agents-dispatch`**：空项目仅装 `agents-dispatch`（无 `team.md`、无 `dev-*`）→ 用 `dispatch.mjs init`、`next-id`、`prepare`、`transition`、`status`、`check` 完整重放一条多波次编排：实施 `01` 通过 → 盲审 `02` 以 `result: DONE` + `blocking: true` 标阻断并 `accepted` → 修复 `03` 续用原 `session_id` → 复验 `04`（`predecessor: "02"`）再阻断触发 `retry_budget: 2` 熔断预警 → 第 3 轮通过解除阻断，验证同写 `workspace` 冲突拦截、`ephemeral:05` 不可复用、跨 `active` 主题去重汇总与只读命令零写入。
   - **整域 `--domain agents` 与 `agents` + `dev-workflow` 混装**：确认 `dispatch.mjs status --team <name>` 正确读取同项目 `team.md` 的 `max_agents` 与 `retry_budget`，且不越域写任何 `dev/` 文件。
   - **材料与分发核对**：运行 `npm run check`、`npm run check:full`、`npm run check:package`，确认打包产物包含更新后的 `skills/agents/`、`scripts/persistence/agents.md`、`licenses/noodle-MIT.txt`、`THIRD_PARTY_NOTICES.md`，且**完全排除 `materials/`**。
3. 核对全部 01–07 的 `evidences/<同名票据>.md` 实证记录完整后，按授权终点撰写 Change 根 `evidence.md`（若实施阶段尚未到整体验收则不提前创建）。

## 验收

- [x] `npm run check` 退出 `0`（入口预算、元数据与本地链接、持久化路径、材料校验全部通过）。
- [x] `npm run check:full` 退出 `0`（含全量 Node.js 隔离回归测试与有限状态演示；注：本机并发下无关 `home-*` 临时目录受 Windows AV `EPERM` 抖动，已以 `--test-concurrency=1` 全绿复核并将在三平台 CI 复验）。
- [x] `npm run check:package` 退出 `0`，核对 tarball 包含 `skills/agents/agents-dispatch/scripts/dispatch.mjs`、`licenses/noodle-MIT.txt`，不含已移除的 `check-dispatch.mjs` 与整个 `materials/` 目录。
- [x] 本仓 `.agents/skills/agents-team-setup/` 与 `.agents/skills/agents-dispatch/` 自用副本与 `skills/agents/` 逐文件树摘要一致。
- [x] 隔离项目端到端演练均取得可核查退出码与快照证据，且明确记录未覆盖边界（如未实跑真实远端多模型 CLI 通道与 Windows 无符号链接权限）。

## 验证入口

- `npm run check`
- `npm run check:full`
- `npm run check:package`
- 隔离临时项目直接运行 `node install.mjs install ...`、`node .agents/skills/agents-team-setup/scripts/team.mjs ...`、`node .agents/skills/agents-dispatch/scripts/dispatch.mjs ...`
