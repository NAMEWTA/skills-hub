# 精简与泛化 v0.1.104 技能改动

## 目标与背景

基线为 `v0.1.104`（`78e771dc`）。上一轮工程质量升级把合成演练案例（订单页缓存、切换组织 A→B、A1/B2 混版回执、固定 30 秒 TTL / 100 项 LRU、具体 ESLint 订单代码）直接写入了多个通用技能，并将“双人计划复核”“架构图与流程图”“真实集成优先”三组细则复制到 8~10 处入口；同时画图触发条件对小型新功能过宽，`agent-progress-pill` 核心提取片段硬编码了步数和主导者名称，本仓自装目录也残留了历史退役技能。

用户明确要求：**本次优化的 skills 中不需要有示例**，制定详细可实施的优化计划。

本变更的目标：
1. 让 `v0.1.104` 新增和修改的技能正文完全脱离具体业务示例，成为面向任意技术栈和业务形态的纯通用方法与判据。
2. 恢复“唯一归属 + 入口轻指针”结构，消除跨技能复读和入口文字墙。
3. 把强制画图门槛收窄到真正存在跨边界、权限、并发或失败恢复风险的新行为，避免给简单小需求增加仪式感。
4. 让 `agent-progress-pill` 提取到宿主的核心组件代码不再写死分母和特定厂商名称。
5. 同步本仓 `.agents/skills/` 副本并清理历史残留的退役目录，保持全量门禁通过。

## 范围之外

- 不清扫未受 `v0.1.104` 影响的其他存量技能。
- 不删除 `dev-ui-motion` 画廊离线演示页本身（`@part` 之外的演示回放脚本属于画廊试玩资产，不属于规则文档示例）。
- 历史既有独立示例文件（`dev-plan/references/task-examples.md`、`dev-tdd/references/behavior-tests.md` 中 `v0.1.104` 之前已有的通用示例结构）默认不整篇删除；仅清理 `v0.1.104` 新引入的业务特化句（详见「待决问题」）。
- 不在本变更内直接执行 npm / GitHub Release 发布（发布另按用户指令走 `skills-hub-release`）。

## 核心决定与唯一归属矩阵

每项方法仅在唯一归属文件中展开完整规则、判断条件、缺口处理和反例判据；其余技能入口只保留 1 句触发条件与跳转指针，不再复述细则。

| 方法主题 | 唯一归属文件 | 其他技能入口的允许写法 |
| --- | --- | --- |
| 设计图审核（架构图、流程图、并发与退路） | `skills/dev/dev-architecture/references/reviewable-design.md` | 仅在涉及跨模块数据流、写入归属、权限隔离、异步并发或失败恢复的新行为时提示复用或补齐，指向 `dev-architecture` |
| 大任务开工前计划交叉复核 | `skills/dev/dev-review/references/plan-cross-review.md` | 最多 1 句条件跳转（高风险跨模块迁移、权限变更或共享关键约束开工前按 `dev-review` 核实同版计划复核） |
| 测试边界选择与行为断言判据 | `skills/dev/dev-guardrails/references/behavior-tests.md` | 最多 1 句引用（真实集成优先、关键旅程端到端、单测补独有风险、替身限于最小边界并记录缺口） |
| 架构 Lint 与静态边界限制 | `skills/dev/dev-guardrails/references/architecture-lint.md` | 最多 1 句引用（先收紧可见边界与类型，再选静态规则，静态盲区留给集成验证） |
| 只凭已有材料核验发布 | `skills/ops/ops-inspect/references/inspection-method.md#只凭已有材料核验发布` | 保持锚点不变，引用归属矩阵 |

## 行为契约与验收

### R1 核心方法正文去示例、全泛化
- `reviewable-design.md`、`architecture-lint.md`、`behavior-tests.md`（新增节）、`plan-cross-review.md`、`inspection-method.md`（`#只凭已有材料核验发布` 节）不再包含订单页缓存、切换组织 A→B、A1/B2 混版、30 秒 TTL、100 项 LRU、ESLint 订单配置、付款超时等具体业务示例。
- 上述文档的标题、结构、表格与检查项均为通用工程抽象，不依赖任何本仓私有 Change 或前端/电商语境即可直接用于后端 API、CLI、数据迁移、队列消费、权限控制或前端应用。
- 已有对外锚点（`#只凭已有材料核验发布`）和文件名（`reviewable-design.md`、`architecture-lint.md`、`plan-cross-review.md`）保持有效，无断链。

### R2 消除跨技能复读、收窄画图门槛与拆解长段
- “双人复核触发清单 + 单人缺口处理 + 普通修复豁免”完整规则仅存在于 `dev-review/references/plan-cross-review.md`，不再以整段形式出现在 `dev-workflow`、`dev-plan`、`dev-build`、`dev-tdd`、`tools-playbook`。
- 架构图与流程图的强制核对门槛统一收窄为**涉及跨模块数据流、写入归属、权限隔离、异步并发或失败恢复的新行为**；无此类复杂度的局部新功能与普通缺陷修复均不强制画图。
- 去除 `dev-architecture`、`dev-spec`、`dev-verify` 中对“缓存”和“页面切换闪现”的特化偏置，改为通用风险维度（隔离键、失效/过期、并发仲裁、降级退路、过渡态与迟到响应稳定性）。
- `dev-build/SKILL.md` 与 `dev-tdd/SKILL.md` 中超过 150 字混装多规则的密集段落拆解为精简短段或清晰条目。
- `tools-playbook/assets/examples/development.md` 实施节精简为 1 句轻指针，同时保留按需指向 `dev-review`，确保 `tests/playbook.test.mjs` 的选装预检断言继续成立。

### R3 文档与项目索引口径一致
- `docs/development/workflow.md`（「新功能开工前看什么」）、`docs/development/method-ownership.md`、`docs/operations/validation.md`、`.agents/skills-hub/dev/notes/subsystems/AGENTS.md` 与修订后的技能正文口径完全一致，无订单/缓存/切换组织硬编码残留，且链接全部有效。

### R4 `agent-progress-pill` 提取片段可配置且无厂商硬编码
- 保持 3 行子任务视觉结构、离线画廊试玩体验与无障碍/主题能力不变。
- `node scripts/motion.mjs extract agent-progress-pill` 输出的核心可提取组件代码（`@part agent-progress-pill`）中：
  - 每路进度格数支持按配置/快照（`steps`，默认 `[4, 3, 4]`）生成，总分母 `/N` 与读屏文案动态计算，不再写死 `/11`；
  - 发起人 `lead` 缺省值为通用中文标识（如 `'主任务'`），具体 `'Claude'` 仅留于 `@part` 外的演示回放代码。
- 补齐自定义 `steps` 与 `lead` 的宿主挂载端到端验证，原有演示、回放、洁净提取和窄屏/键盘测试全部通过。

### R5 本仓自装同步、退役目录清理与全量门禁通过
- 受影响技能在本仓 `.agents/skills/` 中与 `skills/` 逐字节一致。
- 清理本仓 `.agents/skills/` 中历史残留的已退役/改名目录 `dev-help` 和 `dev-program`，并补齐安装 `dev-goal`（及按平台能力维护 `.claude/skills/` 符号链接，Windows `EPERM` 按现行约定如实记录）。
- `npm run check`、`npm run check:full`、`npm run check:package` 与 `node tests/browser/ui-motion.mjs` 全部通过。

## 现行验证入口

- 结构与链接检查：`npm run check`
- 剧本选装定向回归：`node --test tests/playbook.test.mjs`
- 动效库检索与提取洁净度：`node --test tests/ui-motion.test.mjs`
- 动效浏览器端到端（含 `agent-progress-pill`）：`node tests/browser/ui-motion.mjs`
- 全量测试与打包验证：`npm run check:full`、`npm run check:package`

## 待决问题（不阻塞 `01`、`03`、`04` 开工，实施 `02` 时按需确认）

- 两个 `v0.1.104` 之前即存在的独立示例文件（`dev-tdd/references/behavior-tests.md` 中的历史结账/用户读取代码块、`dev-plan/references/task-examples.md`）是否也希望一并改为纯抽象规则？当前计划默认只清理 `v0.1.104` 新增的业务特化句，不动旧版原有结构；若需要一并清零示例，在 `02` 实施前确认即可纳入。
