# Agents 领域编排体系重构、YAML 元数据与 Noodle 跟踪实施计划

目标：在不破坏 `agents` 领域两包单装独立性的前提下，完成 `poteto/noodle` 核心编排材料在 `materials/` 的规范跟踪、将 `agents` 域四类持久化文档统一为极简硬消费 YAML frontmatter（零 `: null`）、重构 7 列 6 态 `manifest.tsv` 与门禁阻断机制、明确 `dispatch/<YYYY-MM-DD>-<topic>/` 批次创建与复用边界、交付确定性零依赖编排工具 `dispatch.mjs` 与增强版 `team.mjs`，并系统升级多 Agent 团队创建与编排方法，全部通过静态、回归与打包检查。

共享上下文：
- 需求与 `yanbench` / `poteto/noodle` 现状证据：[brief.md](brief.md)
- 关键取舍、减法审计与 4 项默认待确认点（D1–D7）：[decisions.md](decisions.md)
- 系统架构图、6 状态流转图、破坏性反例与极简数据/CLI 契约：[design.md](design.md)
- 正式行为契约与验收标准（S1–S6）：[spec.md](spec.md)
- 观察基线：`ae22945e`（`@namewta/skills-hub` `v0.1.106`，Node.js 22.14+ 要求，本机实测 `v24.21.0`）；上游快照 `poteto/noodle` `82d2921c52370f23f29086de81ccfb600939c037`（MIT）

接续点：
- **本轮交付终点**：仅完成本 Change 规划文档，不修改源码、技能、材料、测试或外部状态，不预建 `evidences/` 或 `evidence.md`。
- **开工前提**：用户审阅 [decisions.md](decisions.md#开工前请用户确认的开放项如无异议将按推荐默认值实施) 中的 4 项开放默认值（D1 极简 YAML、D2+D3 7 列 6 态清单、D4 6 单元跟踪、D5+D7 `dispatch.mjs` 与批次目录策略）并授权开始实施。
- **首个可开工前沿**：无外部阻塞，获准后 **[01](tasks/01-materials-noodle.md)、[02](tasks/02-team-setup-upgrade.md)、[03](tasks/03-dispatch-schema-and-cli.md)** 三票写入边界完全互不重叠，可并行或顺序启动。实际实施进展将在开工后回写各票验收框，并在首次取得真实结果时按同名写入 `evidences/<票据名>.md`。

交付点：本轮停在“可实施的 Change 规划文档”；后续获准实施后的目标交付点为本地全仓验收通过（含自用副本同步），提交/推送/发版另依届时用户授权执行。

## 实施票据一览

| 票据 | 交付摘要 | 直接依赖与必需产物 |
| --- | --- | --- |
| [01 收录并翻译 poteto/noodle 材料](tasks/01-materials-noodle.md) | 6 个纯 MIT 来源单元（36 文件）原件与忠实中文对照、`licenses/noodle-MIT.txt`、`THIRD_PARTY_NOTICES.md`、`materials/README.md` | 无 |
| [02 升级 agents-team-setup](tasks/02-team-setup-upgrade.md) | `team.md` YAML frontmatter + 4 列角色表 + 自治档位/拓扑/熔断规则 + 增强版 `team.mjs` 与单测回归 | 无 |
| [03 重构 agents-dispatch 契约与 dispatch.mjs](tasks/03-dispatch-schema-and-cli.md) | `topic`/`task`/`report` 极简 YAML frontmatter、7 列 6 态 `manifest.tsv`（`session_id`/`result`/`predecessor`）、写工作区互斥与跨 `active` 主题去重、`scripts/dispatch.mjs` CLI、`persistence.md` 与 `yanbench` 同形回归测试 | 无 |
| [04 升级 agents-dispatch 编排方法与入口](tasks/04-dispatch-orchestration-methods.md) | `dispatch.md`（委派经济学、波次流水线、熔断分级复验、漂移核验）、`delivery.md`（通道能力契约）、`SKILL.md` 与 `openai.yaml` | [03](tasks/03-dispatch-schema-and-cli.md) 的最终 YAML/TSV 契约与 `dispatch.mjs` 接口；如 02 调整 `team.md` 字段则同步核对 [02](tasks/02-team-setup-upgrade.md) |
| [05 回填 Noodle 运行映射与 methods.md](tasks/05-materials-runtime-mapping.md) | 逐文件核实回填 `materials/noodle-*/manifest.tsv` 的 `runtime_paths`、`runtime_reviewed_blob`、`adaptation`，更新 `materials/methods.md` | [01](tasks/01-materials-noodle.md) 的材料快照与译文，以及 [02](tasks/02-team-setup-upgrade.md)、[03](tasks/03-dispatch-schema-and-cli.md)、[04](tasks/04-dispatch-orchestration-methods.md) 落地后的真实运行文件 |
| [06 同步导航、文档、知识与迁移测试](tasks/06-docs-persistence-and-doctor.md) | 同步 `scripts/persistence/agents.md`、`docs/`、`notes/subsystems/AGENTS.md` 与 `doctor`/`persistence-roots`/`skill-composition` 回归，清除旧 `check-dispatch.mjs`/`session_ref` 活跃引用 | [02](tasks/02-team-setup-upgrade.md)、[03](tasks/03-dispatch-schema-and-cli.md)、[04](tasks/04-dispatch-orchestration-methods.md) 的最终公开契约与脚本路径 |
| [07 自用副本、隔离演练与全仓验收](tasks/07-integration-and-verification.md) | 同步 `.agents/skills/agents-*` 自用副本，在隔离项目跑通四组单装/混装与多波次熔断演练，执行 `check` / `check:full` / `check:package` | [05](tasks/05-materials-runtime-mapping.md) 的材料映射与 [06](tasks/06-docs-persistence-and-doctor.md) 的全仓文档/测试同步 |

## 任务依赖 DAG

```mermaid
flowchart LR
  T01["01 Noodle 材料收录与翻译"] --> T05["05 回填运行映射与 methods.md"]
  T02["02 agents-team-setup 重构"] --> T05
  T02 --> T06["06 导航/文档/知识/迁移同步"]
  T03["03 dispatch 契约与 dispatch.mjs"] --> T04["04 dispatch 编排方法与入口"]
  T04 --> T05
  T04 --> T06
  T05 --> T07["07 自用副本、隔离演练与全仓验收"]
  T06 --> T07
```

## 规格覆盖表

| 规格要求或明确产物 | 实现归属 | 验证归属与入口 |
| --- | --- | --- |
| [S1 `materials/` 规范跟踪 `poteto/noodle`](spec.md#s1-materials-规范跟踪-potetonoodle)（6 单元 36 文件 + MIT 许可 + 运行映射 + 零泄露） | [01](tasks/01-materials-noodle.md)（快照、翻译、许可）、[05](tasks/05-materials-runtime-mapping.md)（运行映射与 `methods.md`） | 01 跑 `validate-materials.mjs` + `checkSourceTree` + `tests/materials*.test.mjs`；05 核对反向查询与空映射反例；07 跑全仓 `check` |
| [S2 统一极简 Markdown YAML Frontmatter 与 7 列 `manifest.tsv`](spec.md#s2-统一极简-markdown-yaml-frontmatter-与-manifesttsv-7-列契约) | [02](tasks/02-team-setup-upgrade.md)（`team.md`）、[03](tasks/03-dispatch-schema-and-cli.md)（`topic`/`task`/`report`/`manifest.tsv`） | 02 跑 `tests/persistence-initialization.test.mjs`；03 跑 `tests/agents-dispatch.test.mjs`（含旧 `- key = value`、未知键/`: null` 拒绝与正文列表不误报对照） |
| [S3 6 状态机、门禁阻断与 `dispatch.mjs`](spec.md#s3-6-状态机门禁阻断与-dispatchmjs-确定性工具) | [03](tasks/03-dispatch-schema-and-cli.md) | 03 与 07 实测 `init`/`next-id`/`prepare`/`transition`/`status`/`check` 全链、写工作区冲突、跨 `active` 主题汇总、只读零写入快照与 `yanbench` 同形盲审退回/熔断场景 |
| [S4 `agents-team-setup` 增强与 `team.mjs` 下限冲突检查](spec.md#s4-agents-team-setup-团队建档与语义检查增强) | [02](tasks/02-team-setup-upgrade.md) | 02 与 07 实测单装建队、冲突草案拦截、合法错峰放行与入口预算检查 |
| [S5 `agents-dispatch` 多 Agent 编排方法升级与入口预算](spec.md#s5-agents-dispatch-多-agent-编排方法升级) | [04](tasks/04-dispatch-orchestration-methods.md) | 04 跑 `check-skill-quality.mjs`、`validate.mjs`、`check-persistence-roots.mjs`；07 隔离单装验证无 `team.md` 也可运行 |
| [S6 导航、文档、自用副本与全仓分发一致](spec.md#s6-导航文档自用副本与全仓验证同步) | [06](tasks/06-docs-persistence-and-doctor.md)、[07](tasks/07-integration-and-verification.md) | 06 核对零残留旧名与 `doctor`/`persistence-roots`/`skill-composition` 回归；07 跑 `npm run check`、`check:full`、`check:package` |

## 并行归属与整合安排

- **唯一整合负责人**：由执行本 Change 的主会话担任，统一负责跨票契约冻结（以 [design.md 第 3、4 节](design.md#3-极简数据契约与模板设计) 为准）、07 的自用副本同步与最终整体验收。
- **文件写入隔离**：
  - 第一波并行前沿（01、02、03）分别独占 `materials/` + `licenses/` + `THIRD_PARTY_NOTICES.md`、`skills/agents/agents-team-setup/` + `tests/persistence-initialization.test.mjs`、`skills/agents/agents-dispatch/{assets,persistence.md,scripts}` + `tests/agents-dispatch.test.mjs`，零文件重叠。
  - 若 01 需修改根 `install.mjs` 的 `licenseBundleFiles`，由整合负责人单独复核 `install.mjs` 改动并确认与打包测试兼容。
  - 03 删除 `scripts/check-dispatch.mjs` 到 04/06 更新全部引用之间存在短暂过渡期（此时整仓 `validate.mjs` 会报旧链接缺失）；按“诚实的整合边界”，03 仅验收自身单测与内部契约，整仓 `validate.mjs` 与 `npm run check` 在 04 与 06 汇合后通过并在 07 最终锁定。
- **资源与授权**：本次规划不预设机器并发或外部团队；若实施阶段选用多 Agent 并行推进，按实际执行主机核对容量并在每个独立工作区隔离写入，不提前假设并行人数。

## 完成边界

- **跨模块复核建议**：本 Change 同时改动 `agents` 持久化契约、`dispatch.mjs`/`team.mjs` 校验工具、`materials/` 6 个新来源单元与全仓文档，建议在开工前由用户或独立复核者确认 [decisions.md](decisions.md) 的 4 项默认值及 [design.md](design.md) 的两张设计图与反例表。
- **最终验收通过判据**：
  1. 01–07 全部票据在 `evidences/` 均有真实可核查的实证报告；
  2. `npm run check`、`npm run check:full`、`npm run check:package` 全部退出 `0`；
  3. 隔离临时项目单装与混装演练覆盖 `agents-team-setup`、`agents-dispatch`、`--domain agents` 与 `agents + dev-workflow`，实测通过 `team.mjs` 与 `dispatch.mjs` 全链及 `yanbench` 同形反例；
  4. 本仓 `.agents/skills/agents-*` 自用副本与源包一致，且工作区无未清理的临时测试目录；
  5. 整体验收完成后写入 Change 根 `evidence.md` 并如实标注未在实机多模型通道上运行的验证边界。
