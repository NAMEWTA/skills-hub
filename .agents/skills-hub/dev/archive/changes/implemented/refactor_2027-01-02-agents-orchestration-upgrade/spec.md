# Agents 领域编排体系重构、YAML 元数据与 Noodle 上游跟踪行为规格

## 问题

当前 `skills/agents/`（`agents-team-setup`、`agents-dispatch`）与上游跟踪存在五类明确短板（事实依据见 [brief.md](brief.md)）：

1. **元数据格式非标且解析脆弱**：`task.md`、`report.md` 使用 `- key = value` 列表行，`topic.md` 无结构化头，`team.md` 靠中文段落正则抽并发数。
2. **实战清单冗余与状态冲突**：在 `yanbench` 10 个派遣主题（单主题高达 120 次派遣）实测中，`manifest.tsv` 的 `session_ref` 命名不直观、与 `worker_id` 几乎 100% 镜像冗余；同时缺失 `result` 与 `predecessor` 链条，且 `blocked` 混杂“在途暂停”与“评审退回”导致新复验被 `check-dispatch.mjs` 报错拦截。
3. **缺少关键编排机制**：团队配置缺少自治档位、权限与隔离列、通信拓扑和失败熔断阈值；派遣阶段缺少委派成本矩阵、默认阻断门禁、通道能力契约、同写工作区互斥校验、连续失败熔断、外部工作区漂移核验和只读态势简报工具，导致实战中出现 31 轮无止损盲审循环与 264 行 `topic.md` 膨胀。
4. **主题目录粒度与跨主题占用不清**：`yanbench` 2 个 Change 建出 11 个 `dispatch/<日期-主题>/` 目录，但原规范未约定何时 1:1、何时按交付批次 1:N、何时复用原目录，也缺少同项目多 `active` 主题的并发去重汇总。
5. **上游跟踪不合规范**：`agents` 领域参考的 `https://github.com/poteto/noodle` 尚未按本仓 `materials/` 规范登记到 `materials/manifest.tsv`，缺少固定快照原件、中文对照、运行映射、许可原文与第三方声明。

## 目标体验

- **建队极简清晰**：`team/<team_name>.md` 仅有 4 个机读 YAML 字段（`team`、`max_agents` 及可选 `autonomy`、`retry_budget`）与四列角色表（含权限与隔离），通道/拓扑等开放约定留在正文不双写；`team.mjs` 能同时校验结构与人数下限冲突。
- **派遣极简高信噪**：`topic.md`、`taskNN.md`、`reportNN.md` 全部采用极简 YAML frontmatter（零 `: null` 占位、零无消费字段、零易编造时间戳）；`manifest.tsv` 采 7 列 + 6 状态（`prepared`/`running`/`reported`/`accepted`/`rejected`/`cancelled`），一次性通道以 `ephemeral:<dispatch_id>` 显式标注；`dispatch.mjs` 确定性拦截同 `session_id`、同 `task_id`、同写 `workspace` 三重冲突，并在 `status` 中汇聚同级其他 `active` 主题占用、门禁阻断与熔断预警。
- **主题目录边界明确**：按“独立协调批次”决定 1:1 或 1:N 建目录，同批返工/复验/跨天续做一律复用原 `active` 目录，收口置 `status: closed` 封存。
- **上游材料合规可追溯**：`materials/` 中 6 个 `noodle-*` 单元通过 `validate-materials.mjs` 与 `sync-materials.mjs` 校验，逐文件记录 `runtime_paths`、`runtime_reviewed_blob` 与 `adaptation`，运行技能保持零出处泄露。

## 来源与约束

- 用户原始要求与现状事实见 [brief.md](brief.md)。
- 关键取舍与减法审计结论见 [decisions.md](decisions.md)（D1–D7）。
- 架构图、6 状态编排流程图、破坏性反例与完整模板契约见 [design.md](design.md)。
- 仓库铁律：
  - 遵循 [AGENTS.md](../../../../../../../AGENTS.md) 与 [skill-authoring.md](../../../../../../../docs/maintenance/skill-authoring.md)：无向后兼容包袱，模板/脚本/文档/测试同步更新；`skills/agents/` 两包逐包独立可单装，零跨域持久化路径；自有 `SKILL.md` 仅含 `name`、`description`，正文不超 500 行 / 12,000 非空白 Unicode 字符；运行技能不含上游出处名或外链（`scripts/validate.mjs`）。
  - 所有脚本使用 Node.js 22.14+ 纯 ESM（`.mjs`），零第三方运行时依赖。
  - 当前阶段仅完善本 Change 文档，获准实施后再改动业务文件。

## 影响关系

| 维度 | 变更前 | 变更后 | 保持不变的不变量 |
| --- | --- | --- | --- |
| 上游材料 | 仅 `materials/methods.md` 记研究笔记，未纳入 `materials/manifest.tsv` | `materials/manifest.tsv` 新增 6 个 `noodle-*` 单元（36 份纯 MIT 文件），补 `licenses/noodle-MIT.txt`、`THIRD_PARTY_NOTICES.md`、`materials/README.md` | `materials/` 不参与技能发现、安装或 npm 分发；不执行上游脚本 |
| 持久化文档格式 | `task.md`/`report.md` 用 `- key = value`；`topic.md`/`team.md` 无 frontmatter | 四类文档统一采用极简硬消费 YAML frontmatter（可选字段无值即省略，不写 `null`）+ Markdown 正文 | 目录根固定为 `.agents/skills-hub/agents/{team,dispatch}/` 与 `temp/skills-hub/agents/` |
| `manifest.tsv` 与状态机 | 6 列含冗余 `worker_id` + `session_ref`；8 状态无 `rejected`；无 `blocking` | 7 列（`dispatch_id`、`task_id`、`role`、`session_id`、`status`、`result`、`predecessor`）；6 状态（`prepared`/`running`/`reported`/`accepted`/`rejected`/`cancelled`）；报告可选 `blocking` | `dispatch_id` 严格递增永不回收；仅唯一负责人可写 `manifest.tsv` |
| 确定性脚本 | `team.mjs`（正则抽上限）+ `check-dispatch.mjs`（78 行只读校验） | `team.mjs`（极简 YAML + 4 列表 + 下限冲突检出）+ `dispatch.mjs`（`check`/`status`/`next-id` 只读 + `init`/`prepare`/`transition` 原子写，含写工作区互斥与跨 `active` 主题去重） | 只读子命令严格零写入；逐级拒绝符号链接与路径越界；无 Node.js 时可手工同契约运行 |
| 直接消费者与文档 | `scripts/persistence/agents.md`、`docs/usage/agents.md`、`docs/development/environment.md`、`docs/reference/persistence-roots.md`、`.agents/skills-hub/dev/notes/subsystems/AGENTS.md` | 同批同步为新契约、新命令 `dispatch.mjs` 与主题目录粒度规范 | `tools-doctor` 的旧包迁移保护与非 `agents` 领域单装零耦合不变 |
| 回归入口 | `tests/agents-dispatch.test.mjs`、`tests/persistence-initialization.test.mjs`、`tests/materials.test.mjs`、`tests/doctor.test.mjs`、`tests/persistence-roots.test.mjs`、`tests/skill-composition.test.mjs` | 同步更新并扩充极简 YAML、7 列 6 态 TSV、写工作区冲突、跨 `active` 主题汇总、`status` 熔断、`team.mjs` 下限冲突、6 单元材料与 `yanbench` 同形反例测试 | `npm run check`、`npm run check:full`、`npm run check:package` 全绿 |

---

## 场景与行为契约

### S1 `materials/` 规范跟踪 `poteto/noodle`

- **条件**：从 `https://github.com/poteto/noodle.git` 的固定提交 `82d2921c52370f23f29086de81ccfb600939c037`（`ref: main`）读取 6 个纯 MIT 子目录：`noodle-schedule`（`.agents/skills/schedule`）、`noodle-execute`（`.agents/skills/execute`）、`noodle-quality`（`.agents/skills/quality`）、`noodle-adversarial-review`（`.agents/skills/adversarial-review`）、`noodle-docs-concepts`（`docs/concepts`）、`noodle-principles`（`brain/principles`）。
- **行为**：
  1. 在 `materials/manifest.tsv` 登记上述 6 个来源单元，按 Git 对象写入各单元 `upstream/<path>`（保留原字节、执行位、零符号链接）并逐文件完成忠实中文翻译写入 `zh/<path>`。
  2. 为每单元生成 `materials/noodle-*/manifest.tsv`，在 02–04 实施落地后逐文件核对并回填实际采用的 `runtime_paths`、`runtime_reviewed_blob` 与 `adaptation`（未直接采用条目留空映射并说明原因）。
  3. 原字节保存 `82d2921c:LICENSE` 至 `licenses/noodle-MIT.txt`，更新 `THIRD_PARTY_NOTICES.md`、`materials/README.md` 与 `materials/methods.md`。
- **结果**：`node scripts/validate-materials.mjs`、`node --test tests/materials.test.mjs tests/materials-sync.test.mjs` 与 `node scripts/validate.mjs` 全部通过；`skills/agents/` 不含任何上游出处名或外链。
- **重要边界**：不得收录 `.claude/*` 符号链接，不得夹带 `.agents/skills/` 中与编排无关的第三方技能（`react-best-practices`、`skill-creator`、`frontend-design` 等），不得对未真实核对的文件填写 `runtime_reviewed_blob`。

### S2 统一极简 Markdown YAML Frontmatter 与 `manifest.tsv` 7 列契约

- **条件**：创建或检查任意 `team/<team_name>.md`、`dispatch/<topic>/topic.md`、`taskNN.md`、`reportNN.md` 或 `manifest.tsv`。
- **行为**：
  1. 四类 Markdown 模板均采用 [design.md 第 3 节](design.md#3-极简数据契约与模板设计) 定义的极简 YAML frontmatter（`team.md` 2 必填+2 可选、`topic.md` 4 必填+4 可选、`taskNN.md` 8 必填+1 可选、`reportNN.md` 6 必填+1 可选），可选字段无值时直接省略不写 `null`；正文不再使用 `- key = value` 列表行。
  2. `manifest.tsv` 使用固定 7 列表头：`dispatch_id\ttask_id\trole\tsession_id\tstatus\tresult\tpredecessor`。
  3. 明确区分持久可续派会话句柄（`session_id` 为通道真实标识）与一次性不可续派调用（`session_id` 为 `ephemeral:<dispatch_id>`）。
- **结果**：
  - 合法极简 YAML + 7 列 TSV 在 `team.mjs check` / `dispatch.mjs check` 均退出 `0`。
  - 旧式 `- key = value` 文件、缺 frontmatter、含未知键/重复键/锚点/`: null`/未替换占位符 `〈...〉`、TSV 列数非 7、或 `ephemeral:*` 跨行复用均被拒绝（退出 `1` 并指明具体字段）。
- **重要边界**：零外部依赖解析；`dispatch_id` 序列化为字符串（如 `"01"`）保留前导零；正文内普通 `- key = value` 列表行或代码块不得被误判为 frontmatter。

### S3 6 状态机、门禁阻断与 `dispatch.mjs` 确定性工具

- **条件**：协调项目存在派遣主题目录 `.agents/skills-hub/agents/dispatch/<topic>/`，调用 `node .agents/skills/agents-dispatch/scripts/dispatch.mjs <subcommand>`。
- **行为**：
  1. **`check <topic>`（严格只读）**：校验路径安全（拒符号链接/越界）、`topic.md`（`status ∈ {active, closed}`）、`manifest.tsv` 7 列与 6 状态（`prepared`/`running`/`reported`/`accepted`/`rejected`/`cancelled`）及递增编号、`taskNN.md`/`reportNN.md` 5 项身份一致、在途 2 态（`prepared`/`running`）的 `session_id` / `task_id` / 写 `workspace`（`mode: write`）三重互斥、`reported` 的 `task_id` 互斥、`ephemeral:*` 不可跨行复用、`predecessor` 指向已终结的更小编号且与 `taskNN.md` 一致、`BLOCKED`/`NEEDS_CONTEXT` 不可设 `blocking: false` 且不可 `accepted`、报告存在时 `result` 必须同步、磁盘无孤立 `task*/report*` 文件。
  2. **`status <topic> [--team <team>] [--json]`（严格只读）**：输出当前主题去重活跃 `session_id`、扫描同级其他 `status: active` 主题并去重汇总跨主题总活跃会话数、若指定或引用团队存在则只读 `max_agents` 与 `retry_budget` 计算估算余量（缺失则标未知不崩溃）、列出在途与 `reported` 项、列出尚未被同 `task_id` 后续非阻断尝试解除的 `blocking: true` 阻断门禁、沿 `predecessor` 链统计连续阻断/拒绝次数并输出熔断预警、从最新 `taskNN.md` 派生当前基线。
  3. **`next-id <topic>`（严格只读）**：输出下一递增编号（空清单 `01`，`99` 后 `100`）。
  4. **`init <topic>`（独占新建）**：从 stdin 读 `topic.md` 校验后独占创建目录、`topic.md` 与 7 列表头 `manifest.tsv`。
  5. **`prepare <topic>`（原子写）**：校验 `topic.md` 为 `active` 及全部互斥/编号/前驱约束，以 `flag: 'wx'` 独占写 `taskNN.md`，再用同目录临时文件 + 原子 `rename` 登记 `prepared`（失败回滚不留孤立文件）。
  6. **`transition <topic> <dispatch_id> <status>`（原子写）**：校验 6 状态合法迁移与报告前置条件，自动从 `reportNN.md` 同步 `result` 列并原子替换 `manifest.tsv`。
- **结果**：
  - 只读子命令执行前后目录树快照完全不变。
  - 盲审提交 `report03.md`（`result: DONE`、`blocking: true`）并转为 `accepted` 后，新基线 `05`（`predecessor: "03"`）顺利通过 `prepare`/`check`；`status` 在 `05` 未以非阻断通过前持续标红阻断，连续阻断/拒绝达到 `retry_budget` 输出熔断预警。
  - 两个活跃 `mode: write` 任务指向同一 `workspace` 时被 `prepare`/`check` 拦截退出 `1`；两个活跃 `mode: read-only` 盲审共享同一 `workspace` 放行退出 `0`。
  - 旧 `scripts/check-dispatch.mjs` 退出分发。

### S4 `agents-team-setup` 团队建档与语义检查增强

- **条件**：用户在单项目或跨项目协调仓预览、创建、局部更新或检查团队配置。
- **行为**：
  1. [assets/team.md](../../../../../../../skills/agents/agents-team-setup/assets/team.md) 升级为极简 4 字段 YAML frontmatter + 四列角色表（`角色 | 并行人数 | 权限与隔离 | 职责`）+ `派遣与自治边界` + `交流与拓扑` + `项目要求` + 更新后的 `通用派遣规则`。
  2. [references/configure-team.md](../../../../../../../skills/agents/agents-team-setup/references/configure-team.md) 补齐自治档位三道门（开派/整合/外发）、消息拓扑选型、失败熔断阈值与能力核验（继续严守不代选通道、不猜模型枚举）。
  3. [references/team-examples.md](../../../../../../../skills/agents/agents-team-setup/references/team-examples.md) 升级全部示例并新增完整编排流水线团队样稿（Lead + 实施 + 测试 + 独立/跨模型复核 + 只读顾问 + 星型通信 + 合入前门禁）。
  4. [scripts/team.mjs](../../../../../../../skills/agents/agents-team-setup/scripts/team.mjs) 升级校验：解析并校验 4 字段 YAML frontmatter、4 列表结构、同时必需且不可兼任角色下限总和超额拦截、全固定/至少下限超额错峰提醒、通用派遣规则差异明细提示；保留 `preview`/`check` 零写入与 `create` 独占新建。
- **结果**：总额 2 且 Lead 1（全程必需）+ 独立审查至少 2（同时必需）时 `team.mjs` 退出 `1`；总额 2 且 Lead 1 + 实施最多 1 + 审查 1（可错峰）时退出 `0`。

### S5 `agents-dispatch` 多 Agent 编排方法升级

- **条件**：负责人使用 `agents-dispatch` 进行只读推演、容量查询、正式派遣、多波次编排、返工复验或中断恢复。
- **行为**：
  1. [references/dispatch.md](../../../../../../../skills/agents/agents-dispatch/references/dispatch.md) 体系化补充：委派成本决策矩阵（自做 vs 轻量 Subagent vs 正式建档团队）、上下文前载与主上下文保护、单批次聚焦与合入前门禁（`blocking` 阻断与 `manual`/`supervised`/`auto` 三道门）、失败熔断与分级复验（定向复验 vs 全量盲审）、外部工作区漂移核验，以及 `session_id` 与 `ephemeral:` 续派边界。
  2. [references/delivery.md](../../../../../../../skills/agents/agents-dispatch/references/delivery.md) 补充**通道能力核对矩阵**（工作目录绑定、强制只读沙箱 vs 提示约定、持久会话续派 vs `ephemeral:`、中途引导/停写、存活探测）。
  3. [references/persistence.md](../../../../../../../skills/agents/agents-dispatch/references/persistence.md) 全面切换至极简 YAML frontmatter + 7 列 6 态 `manifest.tsv` + `blocking` + `dispatch.mjs` 用法 + `topic.md` 防膨胀边界，并**明确写入 `dispatch/<YYYY-MM-DD>-<topic>/` 的创建与复用规则**（按独立协调批次 1:1 或 1:N、同批返工/跨天一律复用原 `active` 目录、收口置 `closed` 封存，用领域中性措辞不硬编码外域路径）。
  4. [SKILL.md](../../../../../../../skills/agents/agents-dispatch/SKILL.md) 与 [agents/openai.yaml](../../../../../../../skills/agents/agents-dispatch/agents/openai.yaml) 同步触发摘要、路由与链接，严守入口预算与单装独立性。
- **结果**：单装 `agents-dispatch` 可独立运行全部临时与正式任务，`SKILL.md` 符合预算，通过 `validate.mjs`、`check-persistence-roots.mjs` 与 `check-skill-quality.mjs`。

### S6 导航、文档、自用副本与全仓验证同步

- **行为**：同步更新 `scripts/persistence/agents.md`、`docs/usage/agents.md`（明确说明与 `dev` Change 的 1:1 / 1:N 对应案例）、`docs/development/environment.md`、`docs/reference/persistence-roots.md`、`.agents/skills-hub/dev/notes/subsystems/AGENTS.md`、相关测试与本仓 `.agents/skills/agents-*` 自用副本；核对全仓无活跃旧名 `check-dispatch.mjs` 与 `session_ref` 残留。
- **结果**：`npm run check`、`npm run check:full`、`npm run check:package` 全绿；隔离临时项目单装与混装均与预览一致且零越域写入。

---

## 验收（含反例核对）

- [ ] **S1 材料完整性与零泄露**：`node scripts/validate-materials.mjs`、`node --test tests/materials.test.mjs tests/materials-sync.test.mjs` 与本地 bare Git `checkSourceTree` 校验 6 个 `noodle-*` 单元（36 文件）全通过；`node scripts/validate.mjs` 证实 `skills/agents/` 零出处泄露。
  - *反例排除*：未译英文副本、无效 `runtime_paths` 或运行包出现上游名称均必须失败退出 `1`。
- [ ] **S2 极简 YAML 与 7 列 TSV 契约**：四类文档仅含约定的硬消费 YAML 字段，零 `: null`；`dispatch.mjs check` 拒绝旧式 `- key = value`、未知/重复键、未替换 `〈...〉`、列数非 7、`ephemeral:*` 跨行复用。
  - *反例排除*：Markdown 正文（frontmatter 之外）写 `- key = value` 列表行不得误报；frontmatter 写多余 `gate: true` 或 `worker_alias: foo` 或 `predecessor: null` 必须报错。
- [ ] **S3 6 状态机、单写者工作区互斥、跨主题汇总与 `dispatch.mjs`**：
  - 重放 `yanbench` 同形场景：盲审 `03` 交回 `result: DONE` + `blocking: true` 并转为 `accepted` 后，新基线 `05`（`predecessor: "03"`）顺利 `prepare`/`check`；`status` 在 `05` 通过前高亮阻断，连续阻断/拒绝达 `retry_budget` 输出熔断预警。
  - 两个在途 `mode: write` 任务写同一 `workspace` 被拒退出 `1`；两个在途 `mode: read-only` 共享同一 `workspace` 放行退出 `0`。
  - 同项目存在第二个 `status: active` 主题且有在途会话时，`status` 去重汇总两个活跃主题的总占位并提示跨主题占用；`topic.md` 为 `closed` 时 `prepare` 拒绝新增派遣。
  - `check`/`status`/`next-id` 执行前后目录树快照严格不变（零写入）。
- [ ] **S4 `agents-team-setup` 与 `team.mjs`**：单装 `agents-team-setup` 可 `preview/create/check` 含 4 字段 YAML 与 4 列角色表的团队；总额 2 且 Lead 1（全程必需）+ 审查至少 2（同时必需）退出 `1`，可错峰配置退出 `0`。
- [ ] **S5 编排方法与预算**：两包 `SKILL.md` 均满足 ≤500 行、≤12,000 非空白字符预算，包内链接全可达、零跨域路径；单装 `agents-dispatch` 无 `team.md` 也可运行 `status`。
- [ ] **S6 全仓集成与分发**：`npm run check`、`npm run check:full`、`npm run check:package` 全绿；隔离项目单装与混装一致，自用副本与源包一致。

## 设计视图

系统架构图、6 状态编排流程图、破坏性反例核对及极简模板契约见 [design.md](design.md)。

## 验证决定

- **真实入口**：
  - 材料链：`node scripts/validate-materials.mjs`、`node --test tests/materials.test.mjs tests/materials-sync.test.mjs` + 隔离 bare Git `checkSourceTree`。
  - 静态门禁：`node scripts/check.mjs`。
  - 行为回归：`node --test tests/agents-dispatch.test.mjs tests/persistence-initialization.test.mjs tests/doctor.test.mjs tests/persistence-roots.test.mjs tests/skill-composition.test.mjs` 与全量 `npm run check:full`。
  - 分发与真实安装：`npm run check:package` + 隔离临时项目单装/混装与完整 CLI 演练。
- **重要回归风险**：旧 `check-dispatch.mjs`/`session_ref` 死链残留、`team.md` 新模板与既有测试夹具失配、材料树符号链接/未译文档、运行包文案误提上游名。
- **环境限制**：Windows `stat` 不暴露 Unix 执行位需靠 Git 对象/stage 核对；真实远端/多模型通道行为不在纯隔离单测范围内，仅测契约与 CLI 并在验收如实标明边界。

## 范围之外

- 不构建常驻调度守护进程、Web UI、数据库或跨进程锁服务。
- 不改动非 `agents` 领域自有技能的 `SKILL.md` frontmatter 规范。
- 不批量重写外部项目（如 `yanbench`）既有历史 `dispatch/` 档案。
- 不在本规划阶段改动任何源码、技能、材料、测试或发布版本。

## 待决问题

详见 [decisions.md](decisions.md#开工前请用户确认的开放项如无异议将按推荐默认值实施)（D1–D7 推荐默认值），待用户审阅确认后即可开工。

## 现状证据

- 观察基线：`ae22945ebfed41fc9d9fd36f7e2650cbb813d609`（`v0.1.106`），Node.js `v24.21.0`，工作区干净。
- 实证案例：`C:\Data\01-Code\yanbench\.agents\skills-hub\agents\`（1 份团队配置 + 11 个主题目录、205+ 条真实派遣，实际仅用 `accepted`/`superseded`/`running`）。
- 上游快照：`https://github.com/poteto/noodle.git` `HEAD` = `82d2921c52370f23f29086de81ccfb600939c037`（MIT, 2026 Lauren Tan），根下 `.claude/*` 有 3 个符号链接，6 个编排子目录共 36 份纯 Markdown、0 符号链接。
- 历史架构参考：[architecture_2026-12-30-agent-teams](../architecture_2026-12-30-agent-teams/evidence.md)。
