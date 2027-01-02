# 06 同步领域导航、使用文档、子系统知识与迁移回归

规格：[S6 导航、文档、自用副本与全仓验证同步](../spec.md#s6-导航文档自用副本与全仓验证同步)。
共享上下文：[spec.md](../spec.md)、[design.md](../design.md)。
影响关系：让所有直接消费者文档、安装器生成的领域导航模板、项目子系统知识索引以及迁移/组成测试与 02、03、04 的最终接口完全一致，消除旧脚本名 `check-dispatch.mjs`、旧字段名 `session_ref` 与旧三列/无 YAML 表述的漂移。
交付：同步更新后的导航模板、四份核心文档、子系统知识段落及对应测试回归。
直接依赖：
- [02](02-team-setup-upgrade.md) 的 `agents-team-setup` 最终契约与 `team.mjs` 用法；
- [03](03-dispatch-schema-and-cli.md) 的 `agents-dispatch` YAML/TSV 契约与 `scripts/dispatch.mjs` 用法；
- [04](04-dispatch-orchestration-methods.md) 的编排方法与入口链接。
边界：仅写入 `scripts/persistence/agents.md`、`docs/usage/agents.md`、`docs/development/environment.md`、`docs/reference/persistence-roots.md`、`.agents/skills-hub/dev/notes/subsystems/AGENTS.md` 以及按需调整 `tests/doctor.test.mjs`、`tests/persistence-roots.test.mjs`、`tests/skill-composition.test.mjs`。不改动 `skills/agents/` 正文或 `materials/`。
可选导航：以 `ae22945e` 为基线，核对 [scripts/persistence/agents.md](../../../../../../../../scripts/persistence/agents.md)、[docs/usage/agents.md](../../../../../../../../docs/usage/agents.md)、[docs/development/environment.md](../../../../../../../../docs/development/environment.md)、[docs/reference/persistence-roots.md](../../../../../../../../docs/reference/persistence-roots.md)、[.agents/skills-hub/dev/notes/subsystems/AGENTS.md](../../../../../notes/subsystems/AGENTS.md) 与 [tests/doctor.test.mjs](../../../../../../../../tests/doctor.test.mjs)。

## 实施要点

1. 更新 `scripts/persistence/agents.md`（安装器写入目标项目 `.agents/skills-hub/agents/AGENTS.md` 的固定模板）：
   - 同步说明团队配置包含上限、角色与隔离权限、自治档位与熔断规则；
   - 同步说明正式派遣使用 YAML frontmatter + 7 列 `manifest.tsv`（`session_id` / `result` / `predecessor`），用 `dispatch.mjs status/check` 只读核对态势与结构。
2. 更新现行文档，同步校准示例、字段名、命令与全部相对链接：
   - `docs/usage/agents.md`：替换旧命令 `check-dispatch.mjs` 为 `dispatch.mjs check` / `dispatch.mjs status`；补充极简 YAML frontmatter、7 列 6 态清单与 `session_id`（含 `ephemeral:`）、自治档位三道门、门禁阻断、失败熔断，以及 **`dispatch/<YYYY-MM-DD>-<topic>/` 与 `dev` Change 的 1:1 / 1:N 创建与同批复用案例**。
   - `docs/development/environment.md`：核对建队与容量入口链接及表述与新版模板一致。
   - `docs/reference/persistence-roots.md`：更新 `agents/team/<team_name>.md` 与 `agents/dispatch/<主题>/` 两行契约描述，以及 `temp/skills-hub/agents/` 承担每轮资源采样与过程日志的防膨胀边界。
3. 同步 `.agents/skills-hub/dev/notes/subsystems/AGENTS.md` 中 `agents` 领域段落：概括新契约（YAML frontmatter、7 列 TSV、终态 `rejected` + `blocking` 默认阻断、`dispatch.mjs` 态势工具与熔断规则）及回归入口 `tests/agents-dispatch.test.mjs`。
4. 全仓检索核实不再有对已移除 `check-dispatch.mjs` 或旧 `session_ref` 的活跃代码/文档引用（归档 Change `archive/` 与历史记录除外），并核对 `tests/doctor.test.mjs`、`tests/persistence-roots.test.mjs`、`tests/skill-composition.test.mjs` 是否需要调整或补充断言。

## 验收

- [x] 全仓检索 `check-dispatch.mjs` 与 `session_ref`：除 `.agents/skills-hub/dev/archive/` 与本 Change 规划/背景说明外，`skills/`、`docs/`、`scripts/`、`tests/` 零残留活跃引用。
- [x] `node scripts/validate.mjs` 与 `node scripts/check-persistence-roots.mjs` 退出 `0`，确认全部文档与导航链接真实有效。
- [x] `node --test tests/doctor.test.mjs tests/persistence-roots.test.mjs tests/skill-composition.test.mjs` 全部退出 `0`（含两代旧包迁移与新域单装、混装检查）。

## 验证入口

- `rg -n "check-dispatch|session_ref" skills/ docs/ scripts/ tests/`
- `node scripts/validate.mjs`、`node scripts/check-persistence-roots.mjs`
- `node --test tests/doctor.test.mjs tests/persistence-roots.test.mjs tests/skill-composition.test.mjs`
