# 精简与泛化 v0.1.104 技能改动实施计划

目标：彻底清除 `v0.1.104` 引入到 `skills/` 与配套 `docs/` 中的具体业务示例（订单页缓存、切换组织 A→B、A1/B2 混版等），按唯一归属消除跨技能复读并收窄画图门槛，泛化 `agent-progress-pill` 可提取片段，同步本仓自装目录并清理退役技能残留，全量门禁通过。

共享上下文：
- 行为规格与唯一归属矩阵：[spec.md](spec.md)
- 代码基线：`v0.1.104`（`78e771dc`）
- 共同约束：
  1. 本轮改造涉及的 `skills/` 正文**不写业务示例**，统一为纯通用工程方法、检查表与反例判据；
  2. 保持既有对外文件名与锚点兼容（`reviewable-design.md`、`architecture-lint.md`、`plan-cross-review.md`、`#只凭已有材料核验发布`、`#新功能开工前看什么`）；
  3. 仅在唯一归属文件中展开细则，其他技能入口最多保留 1 句条件跳转；
  4. 规划阶段不改业务实现、不预建 `evidences/` 占位报告；实施时每票首次取得实测结果写同名 `evidences/<NN>-<slug>.md`，全部完成后写根 `evidence.md`。

接续点：
- **当前可立即并行开工**：[01 重写核心方法正文](tasks/01-generalize-methods.md) 与 [04 泛化 agent-progress-pill](tasks/04-generalize-agent-progress-pill.md)（写入边界完全隔离，无共享文件冲突）。
- **待前置就绪**：`01` 完成后解锁 [02 收口跨技能入口复读](tasks/02-dedup-skill-entries.md)；`01` 与 `02` 完成后解锁 [03 同步开发文档与子系统索引](tasks/03-align-docs-and-notes.md)；`01`~`04` 全部完成后执行 [05 同步本仓自装与整体验收](tasks/05-sync-local-install-and-cleanup.md)。
- **可选决策（不阻塞开工）**：`spec.md` 中关于 `dev-tdd/references/behavior-tests.md` 与 `dev-plan/references/task-examples.md` 两个历史文件是否一并清空旧版示例，默认只清理 `v0.1.104` 新增句；若用户希望彻底清零，在启动 `02` 前确认即可。
- **进展记录**：各票据 `tasks/*.md` 与对应 `evidences/*.md` 为权威进度记录。

交付点：当前仅交付规划；用户确认“开始实施”后在本地完成全部 5 票并通过全量门禁，不自动执行版本发布（发布另按用户指令处理）。

## 实施票据与依赖图

| 票据 | 交付摘要 | 直接依赖与产物 |
| --- | --- | --- |
| [01 重写核心方法正文](tasks/01-generalize-methods.md) | 5 份核心方法归属文档及运维配套文档彻底去业务示例、全泛化，保留全部对外锚点 | 无 |
| [02 收口跨技能入口复读](tasks/02-dedup-skill-entries.md) | 10 个技能入口收口复读为 1 句轻指针、收窄画图门槛、去除缓存/闪现特化、拆解长段 | [01](tasks/01-generalize-methods.md) 的纯通用术语、锚点与归属正文 |
| [03 同步开发文档与子系统索引](tasks/03-align-docs-and-notes.md) | `docs/development/` 指南、方法归属表与子系统索引去示例并与新口径对齐 | [01](tasks/01-generalize-methods.md) 与 [02](tasks/02-dedup-skill-entries.md) 的最终锚点与触发口径 |
| [04 泛化 agent-progress-pill](tasks/04-generalize-agent-progress-pill.md) | 核心提取片段支持自定义 `steps`、动态总分母与通用默认 `lead`，补齐宿主挂载浏览器测试 | 无 |
| [05 同步本仓自装与整体验收](tasks/05-sync-local-install-and-cleanup.md) | 同步 `.agents/skills/` 副本、清理残留 `dev-help`/`dev-program` 并补装 `dev-goal`，全量门禁验收 | [01](tasks/01-generalize-methods.md)、[02](tasks/02-dedup-skill-entries.md)、[03](tasks/03-align-docs-and-notes.md)、[04](tasks/04-generalize-agent-progress-pill.md) 全部完成 |

依赖流向：

```text
01 ──► 02 ──► 03 ──┐
                   ├──► 05（同步自装 + 清理旧目录 + 全量整合验收）
04 ────────────────┘
```

## 规格覆盖

| 规格要求 | 实现归属 | 验证归属与入口 |
| --- | --- | --- |
| R1 核心方法正文去示例、全泛化 | [01](tasks/01-generalize-methods.md) | [01](tasks/01-generalize-methods.md)（关键词零残留扫描 + `npm run check`） |
| R2 消除跨技能复读、收窄画图门槛与拆解长段 | [02](tasks/02-dedup-skill-entries.md) | [02](tasks/02-dedup-skill-entries.md)（复读/特化扫描 + `tests/playbook.test.mjs` + `npm run check`） |
| R3 文档与项目索引口径一致 | [03](tasks/03-align-docs-and-notes.md) | [03](tasks/03-align-docs-and-notes.md)（特化词扫描 + `npm run check`） |
| R4 `agent-progress-pill` 提取片段可配置且无厂商硬编码 | [04](tasks/04-generalize-agent-progress-pill.md) | [04](tasks/04-generalize-agent-progress-pill.md)（`tests/ui-motion.test.mjs` + `tests/browser/ui-motion.mjs`） |
| R5 本仓自装同步、清理退役目录与全量门禁 | [05](tasks/05-sync-local-install-and-cleanup.md) | [05](tasks/05-sync-local-install-and-cleanup.md)（`diff -rq` + `check` / `check:full` / `check:package` / `ui-motion.mjs`） |

## 完成边界

- **整合负责人**：执行 [05](tasks/05-sync-local-install-and-cleanup.md) 的主实施者。
- **并行与写入边界**：`01`（5 份归属正文 + `ops` 文档）与 `04`（`dev-ui-motion` 组件及动效测试）完全隔离可并行；`02` 与 `03` 沿 `01` 定稿的口径依次执行，避免改口径返工；全部源改动稳定后由 `05` 一次性同步本仓安装副本与打包验证（避免并行写 `skills/` 导致打包比对漂移）。
- **最终整合通过判据**：
  1. 01~05 各自验收勾选并通过；
  2. 全局关键词扫描确认本轮范围无业务示例残留与越权复读；
  3. `.agents/skills/` 无 `dev-help`/`dev-program` 残留、含 `dev-goal` 且受影响技能与 `skills/` 逐字节一致；
  4. `npm run check`、`npm run check:full`、`npm run check:package` 及 `node tests/browser/ui-motion.mjs` 全部通过并归档 `evidence.md`。
