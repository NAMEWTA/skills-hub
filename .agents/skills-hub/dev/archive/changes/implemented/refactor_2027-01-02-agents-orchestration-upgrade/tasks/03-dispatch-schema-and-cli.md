# 03 重构 agents-dispatch 持久化契约（YAML、7 列 TSV）与 dispatch.mjs 工具

规格：[S2 统一极简 Markdown YAML Frontmatter 与 `manifest.tsv` 7 列契约](../spec.md#s2-统一极简-markdown-yaml-frontmatter-与-manifesttsv-7-列契约)、[S3 6 状态机、门禁阻断与 `dispatch.mjs` 确定性工具](../spec.md#s3-6-状态机门禁阻断与-dispatchmjs-确定性工具)；完整模板与 CLI 契约见 [design.md 第 3、4.2 节](../design.md#3-极简数据契约与模板设计)。
共享上下文：[spec.md](../spec.md)、[decisions.md](../decisions.md)（D1、D2、D3、D5、D7）。
影响关系：将 `agents-dispatch` 的 `topic.md`、`task.md`、`report.md` 升级为极简硬消费 YAML frontmatter（零 `: null`），将 `manifest.tsv` 升级为 7 列 + 6 状态（`session_ref` 演进为 `session_id`、去掉冗余 `worker_id`、补齐 `result` 与 `predecessor`），以统一的 `scripts/dispatch.mjs` 替代 `scripts/check-dispatch.mjs`，同步重写 `references/persistence.md` 与 `tests/agents-dispatch.test.mjs`。
交付：新版 4 份持久化模板、确定性零依赖 `scripts/dispatch.mjs`（含只读 `check`/`status`/`next-id` 与原子写 `init`/`prepare`/`transition`）、新版 `persistence.md` 与覆盖 `yanbench` 实测失败场景的隔离回归测试。
直接依赖：无。
边界：仅写入 `skills/agents/agents-dispatch/{assets/{topic.md,manifest.tsv,task.md,report.md},references/persistence.md,scripts/dispatch.mjs}`（并删除旧 `scripts/check-dispatch.mjs`）与 `tests/agents-dispatch.test.mjs`。不改动 `agents-dispatch/SKILL.md` 及其他参考文档（留交 [04](04-dispatch-orchestration-methods.md) 统一收口，避免跨票双写），不引入第三方依赖或跨域路径，不出现上游出处名。
可选导航：以 `ae22945e` 为基线，核对 [assets/manifest.tsv](../../../../../../../../skills/agents/agents-dispatch/assets/manifest.tsv)、[assets/task.md](../../../../../../../../skills/agents/agents-dispatch/assets/task.md)、[assets/report.md](../../../../../../../../skills/agents/agents-dispatch/assets/report.md)、[assets/topic.md](../../../../../../../../skills/agents/agents-dispatch/assets/topic.md)、[references/persistence.md](../../../../../../../../skills/agents/agents-dispatch/references/persistence.md)、已退役的 `scripts/check-dispatch.mjs`（现由 [scripts/dispatch.mjs](../../../../../../../../skills/agents/agents-dispatch/scripts/dispatch.mjs) 取代）与 [tests/agents-dispatch.test.mjs](../../../../../../../../tests/agents-dispatch.test.mjs)。

## 实施要点

1. 按 [design.md 第 3.3–3.6 节](../design.md#33-topicmd-模板agentsskills-hubagentsdispatchtopictopicmd) 重写 4 份极简模板（可选字段无值即省略，严禁写 `: null`）：
   - `assets/manifest.tsv`：`dispatch_id\ttask_id\trole\tsession_id\tstatus\tresult\tpredecessor\n`
   - `assets/topic.md`：极简 YAML frontmatter（必填 `topic`/`coordinator`/`channel`/`status`，可选 `team`/`origin_ref`/`autonomy`/`retry_budget`）+ 精简共同约定与关键决定正文（不放 `session_scheme`/`baseline`/`created_at`，明示禁止堆砌逐轮主机采样流水账）。
   - `assets/task.md`：极简 YAML frontmatter（必填 `topic`/`dispatch_id`/`task_id`/`role`/`session_id`/`baseline`/`workspace`/`mode`，可选 `predecessor`）+ 精简正文（不放 `gate`/`worker_alias`/`continues_from`/`stage`/`wave`/`created_at`）。
   - `assets/report.md`：极简 YAML frontmatter（必填 `topic`/`dispatch_id`/`task_id`/`session_id`/`baseline`/`result`，可选 `blocking`）+ 实际结果与资源释放正文（不放 `stopped_writing`/`recorded_by`/`completed_at`）。
2. 实现零依赖 `scripts/dispatch.mjs`（内置安全 YAML frontmatter 解析器，拒绝未知键与 `: null`，逐级 `lstat` 拒绝符号链接与路径逃逸），并删除旧 `scripts/check-dispatch.mjs`：
   - `check <topic>`（严格只读）：核对全部不变量（7 列 TSV、6 状态 `prepared/running/reported/accepted/rejected/cancelled`、递增 `dispatch_id`、5 项身份跨文件一致、在途 2 态 `prepared/running` 的 `session_id` / `task_id` / 写 `workspace`（`mode: write`）三重互斥、`reported` 的 `task_id` 互斥、`ephemeral:*` 不可跨行复用、`predecessor` 指向已终结的更小编号且与 `taskNN.md` 一致、`BLOCKED`/`NEEDS_CONTEXT` 不可标 `blocking: false` 且不可 `accepted`、报告存在时 `result` 必须同步、磁盘无未登记孤立 `task*/report*`）。
   - `status <topic> [--team <team>] [--json]`（严格只读）：聚合当前主题去重活跃 `session_id`、**扫描同级其他 `status: active` 主题并去重汇总跨主题总活跃会话**、若指定团队或 `topic.md` 声明的团队存在则只读 `team/<team>.md` 的 `max_agents`/`retry_budget` 计算余量（缺失则诚实标未知不崩溃）、列出在途项、`reported` 待核实项、尚未被更新非阻断通过记录解除的 `blocking: true` 阻断门禁、沿 `predecessor` 链统计连续退回/阻断次数并输出熔断预警、从最新 `taskNN.md` 派生当前基线。
   - `next-id <topic>`（严格只读）：返回下一递增编号（如 `01`、`100`）。
   - `init <topic>`（独占新建）：从 stdin 读取并校验 `topic.md`，以不覆盖方式建立主题目录、`topic.md` 与表头 `manifest.tsv`。
   - `prepare <topic>`（原子写）：从 stdin 读取并校验 `taskNN.md`，校验 `topic.md` 为 `active`、编号递增、无 `session_id`/`task_id`/写 `workspace` 冲突、`ephemeral:*` 不复用、前驱已终结；以 `flag: 'wx'` 独占写 `taskNN.md`，再用同目录临时文件 + 原子 `rename` 追加 `manifest.tsv` 的 `prepared` 行；若 TSV 写入失败回滚已新建文件。
   - `transition <topic> <dispatch_id> <status>`（原子写）：核对 6 状态合法迁移（进入 `reported`/`accepted`/`rejected` 必须存在合法 `reportNN.md` 且 `accepted` 排除 `BLOCKED`/`NEEDS_CONTEXT`），自动同步 `result` 列并原子替换 `manifest.tsv`。
3. 全面更新 `references/persistence.md`：讲清极简 YAML frontmatter 字段、`session_id`（含 `ephemeral:<dispatch_id>`）、6 状态机与可选 `blocking` 门禁、`dispatch/<YYYY-MM-DD>-<topic>/` 按独立协调批次 1:1 / 1:N 创建与同批复用规则、`topic.md` 防膨胀边界、`dispatch.mjs` 全部子命令及无 Node.js 手工降级步骤。
4. 重写并扩充 `tests/agents-dispatch.test.mjs`，覆盖：
   - 同一会话连续 10 次接续 + 另开独立会话 + `ephemeral:<id>` 一次性调用（并验证跨行复用 `ephemeral:*` 报错）；
   - **单写者 `workspace` 互斥与多只读放行**：两个在途 `mode: write` 指向同一 `workspace` 被拦截退出 `1`；两个在途 `mode: read-only` 共享同一 `workspace` 放行退出 `0`；
   - **跨 `active` 主题占用汇总与 `closed` 主题拒绝新派**：同项目新建第二个 `active` 主题后，`status --json` 准确去重汇总两个活跃主题总占位；把 `topic.md` 改为 `status: closed` 后 `prepare` 退出 `1`；
   - **`yanbench` 同形盲审退回与熔断回归**：`03` 盲审报告 `result: DONE` + `blocking: true` 并转为 `accepted`，随后新基线 `05`（`predecessor: "03"`）正常 `prepare` 与 `check`；连续 2 轮阻断后 `status --json` 准确触发熔断预警；第 3 轮非阻断通过后阻断解除；
   - `init` / `prepare` / `transition` 原子性与失败不留孤立文件；`check` / `status` / `next-id` 执行前后目录快照完全一致（零写入）；
   - 迟到旧回执冒充新编号或错 `baseline`、前驱未终结即重派、旧式 `- key = value` 格式、多余未知键（如 `gate`/`worker_alias`）、`: null` 占位、重复 YAML 键、正文含 `- foo = bar`（合法不误报）、缺失报告、孤立文件、符号链接与路径越界。

## 验收

- [x] `node --test tests/agents-dispatch.test.mjs` 全部通过，退出 `0`。
- [x] 在隔离项目实测 `dispatch.mjs init` → `next-id` → `prepare` → `transition` → `status` → `check` 全链均按契约返回预期退出码与输出，只读子命令零写入。
- [x] 复现 `yanbench` 实测故障（盲审完成后以 `blocking: true` 标记并开启下一轮同切片复验）：新契约顺利放行新尝试，同时 `status` 持续高亮未解除阻断及熔断预警。
- [x] 复现旧 `- key = value` 文件、多余未知键 / `: null`、`ephemeral:01` 被 02 复用、两项 `mode: write` 撞同一 `workspace`、`closed` 主题新派、前驱处于 `running` 时创建新尝试：均被 `dispatch.mjs check` 与 `prepare` 拦截退出 `1`。

## 验证入口

- `node --test tests/agents-dispatch.test.mjs`
- `node scripts/check-persistence-roots.mjs`（确认本票全部改动无跨域路径）
- 注意：因本票删除了 `scripts/check-dispatch.mjs`，`scripts/validate.mjs` 中针对 `agents-dispatch` 入口/文档的链接检查待 [04](04-dispatch-orchestration-methods.md) 与 [06](06-docs-persistence-and-doctor.md) 更新旧链接后整体验证；本票验收先确认 `persistence.md` 内部链接全部有效。
