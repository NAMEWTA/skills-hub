# 关键决策与待确认取舍

本文区分**已定约束**（来自用户本次要求与仓库硬规则）与**推荐方案**（实施前可由用户确认或微调的接口与设计选择）。经首轮减法审计，已剔除所有无机械消费者或与正文重复的冗余 YAML 字段与微状态。如后续有修订，失效决定归入本 Change 的 `history/`，正文仅保留有效结论。

## 已定约束

1. **元数据格式**：`taskNN.md`、`reportNN.md` 等持久化文档淘汰 `- key = value` 列表行，改用标准 Markdown YAML frontmatter（`--- ... ---`）。
2. **字段极简原则**：只保留会被确定性脚本（`team.mjs` / `dispatch.mjs`）校验或直接改变恢复/编排判断的字段；**可选字段在无值时直接省略，严禁写 `: null` 占位**；禁止在 frontmatter 放无消费的自由文本说明或易由模型编造的时间戳。
3. **上游材料跟踪**：`https://github.com/poteto/noodle` 按本仓 `materials/` 规范（父/子 `manifest.tsv`、`upstream/`、`zh/`、`licenses/`、`THIRD_PARTY_NOTICES.md`、`materials/README.md`）正式跟踪；运行技能 `skills/agents/` 严禁出现上游出处名称或外链（遵守 `scripts/validate.mjs` 规则）。
4. **无向后兼容包袱**：按根 `AGENTS.md` 约定，本仓以当前最合适设计为准，无需为旧格式保留长期兼容层；模板、脚本、文档与测试在同一 Change 内同步更新，已有项目由使用者按新约定重新激活或初始化，历史归档原件留在原位不批量改写。
5. **领域与单装边界**：`agents` 域内 `agents-team-setup` 与 `agents-dispatch` 必须保持逐包独立可单装，不得互相依赖同伴私有文件，不得引用其他领域（`dev`/`home`/`tools`/`ops`/`system`）的持久化或临时路径。
6. **本轮终点**：当前仅完善 Change 文档，不改动源码、技能、材料或外部状态。

---

## 核心设计决策

### D1 YAML Frontmatter 覆盖范围与极简字段裁剪

采用 **四类文档统一采用 YAML frontmatter**（`team.md`、`topic.md`、`taskNN.md`、`reportNN.md`），但经逐字段消费审计后做严格减法：

| 文档 | 保留字段（均为硬消费字段） | 明确删掉的冗余字段及删除理由 |
| --- | --- | --- |
| `team.md` | **必填 2**：`team`、`max_agents`<br>**可选 2**：`autonomy`（默认 `supervised`）、`retry_budget`（默认 `2`） | 删 `dispatch_channel`、`communication`、`topology`：三者为开放式自然语言/自定义协议，无脚本分支消费，留在正文 `## 派遣与自治边界`、`## 交流与拓扑` 维护一份即可，避免双写漂移 |
| `topic.md` | **必填 4**：`topic`、`coordinator`、`channel`、`status`（`active` \| `closed`）<br>**可选 4**（省略即继承/无）：`team`、`origin_ref`、`autonomy`、`retry_budget` | 删 `session_scheme`（自由文本说明，非机读协议；特殊通道核实方式在正文写一句即可）；删 `baseline`（在 `yanbench` 一个主题里基线变了 31 次，真源在最新 `taskNN.md`，`topic.md` 再存必漂移）；删 `created_at`（目录名已带 `YYYY-MM-DD-`，避免模型编造时钟） |
| `taskNN.md` | **必填 8**：`topic`、`dispatch_id`、`task_id`、`role`、`session_id`、`baseline`、`workspace`、`mode`（`write` \| `read-only`）<br>**可选 1**：`predecessor`（仅返工/接管/重验填写） | 删 `gate`（任何报告都可按需声明 `blocking: true`，无需在任务单重复加布尔开关）；删 `worker_alias`（`role` + `session_id` 已足够，无脚本消费）；删 `continues_from`（同一 `session_id` 在 `manifest.tsv` 中天然可见历史任务，正文写明衔接即可，避免与 `predecessor` 混淆）；删 `stage`/`wave`（纯文书标签，无校验消费）；删 `created_at`（顺序由递增 `dispatch_id` 唯一确定） |
| `reportNN.md` | **必填 6**：`topic`、`dispatch_id`、`task_id`、`session_id`、`baseline`、`result`<br>**可选 1**：`blocking`（仅需阻断或显式解除疑虑阻断时写布尔值） | 删 `stopped_writing`（LLM 写的布尔值无法证明 OS 进程已退，停写核对证据应放正文）；删 `recorded_by`（代录来源在正文首句说明即可，无脚本消费）；删 `completed_at`（避免编造时间） |

- **为何保留 `taskNN.md` 的 `workspace` + `mode`**：两者有明确的确定性消费——`dispatch.mjs check/prepare` 用它**结构化拦截“同一 `workspace` 同时存在两个在途 `mode: write` 派遣”**，而允许多个 `mode: read-only` 盲审共享同一只读候选目录！
- **YAML 子集约束**：仅允许顶层标量（字符串、整数、布尔）与必要时的单层简单列表，零第三方依赖，拒绝 YAML 锚点/别名、嵌套复杂对象、重复键、未替换占位符 `〈...〉` 与控制字符。

---

### D2 `session_ref` 语义厘清与 `manifest.tsv` 7 列契约

#### `session_ref` 原本是什么

在现行 [persistence.md](../../../../../../../skills/agents/agents-dispatch/references/persistence.md) 中，`session_ref`（session reference，会话引用）表示**执行通道/宿主里可实际回查、投递、续派或确认退出的真实会话句柄**（例如 Codex 内置子代理路径 `/root/range_fix`、Herdr 终端地址 `build/t7`、Claude subagent ID）。它原本用于和人类代号 `worker_id` 区分，并作为 `check-dispatch.mjs` 检查“同一会话不能同时承接两项在途任务”的唯一键。

#### `yanbench` 实战暴露的问题与重构选择

1. `session_ref` 命名不直观；在 `yanbench` 10 个主题、205 条真实记录中，`worker_id` 与 `session_ref` 几乎 100% 镜像冗余（如 `vault_host` + `/root/vault_host`），脚本实际从未用 `worker_id` 做任何约束校验。
2. 一次性无状态通道（如 `codex exec` / `claude -p`）没有持久句柄，原规范缺少表示法。
3. 清单缺少 `result`（交回结论）和 `predecessor`（前驱尝试），超几十行后难以追踪返工链。

**采用 7 列紧凑总账**：`dispatch_id`、`task_id`、`role`、`session_id`、`status`、`result`、`predecessor`。
- `session_id`：持久可续派会话填通道真实标识（如 `/root/range_fix`、`build/t7`）；一次性不可续派调用统一填 `ephemeral:<dispatch_id>`，禁止跨行复用。
- `result`：尚未收到终稿时填 `-`；收到报告后同步为 `DONE`、`DONE_WITH_CONCERNS`、`BLOCKED`、`NEEDS_CONTEXT`。
- `predecessor`：首次尝试填 `-`；返工、崩溃接管或同切片重验填被接替的旧 `dispatch_id`（必须指向更小且已终结的编号）。

---

### D3 精简为 6 状态生命周期与可选 `blocking` 门禁解耦

针对 `yanbench` 205 条真实记录分布（实际只用到了 `accepted`、`superseded`、`running`，且 `blocked` 还在 `17:08 UTC` 引发校验冲突），对原 9 状态做减法审计：

- **删去 `dispatched`**：与 `prepared`、`running` 高度重叠，每次派单都要改两遍 TSV。精简为 **`prepared`**（任务单已落盘，尚未确认通道启动，用于崩溃防重发）→ **`running`**（已启动执行，含原地简短澄清）。
- **删去 `blocked`**：根治 `yanbench` `17:08 UTC` 冲突。原地补信息仍在途 → 保持 **`running`**（继续占锁）；已停写交回 `BLOCKED`/`NEEDS_CONTEXT` 终稿 → 走 **`reported` → `rejected`**（终态立即释放名额）。
- **删去 `superseded`**：未交付即中止、崩溃或被上游基线作废 → 统一记 **`cancelled`**，由接替新行的 `predecessor` 指向旧编号即可表达“接替关系”，不重复编码。

**最终 6 状态字典（零重叠）**：

| 类别 | 状态 | 含义与占位规则 |
| --- | --- | --- |
| **在途活跃（2 态）** | `prepared` | `taskNN.md` 已发布，待确认通道启动；占 `session_id`、`task_id` 与写 `workspace` 锁 |
| | `running` | 执行中（含原会话内澄清）；占 `session_id`、`task_id` 与写 `workspace` 锁 |
| **待核验（1 态）** | `reported` | 终稿 `reportNN.md` 已提交，待负责人裁决；占 `task_id` 防抢派 |
| **终态（3 态）** | `accepted` | 负责人核实证据后接受（要求 `result ∈ {DONE, DONE_WITH_CONCERNS}`）；释放全部占位 |
| | `rejected` | 已交回但未通过核验、或执行受阻/缺输入需返工（要求存在 `reportNN.md`）；释放全部占位 |
| | `cancelled` | 未交付即取消、崩溃废弃或因基线变化作废（允许无 `reportNN.md`）；释放全部占位 |

**执行结论（`result`）与门禁阻断（`blocking`）的配合**：
- `result` 4 选 1：`DONE` / `DONE_WITH_CONCERNS` / `BLOCKED` / `NEEDS_CONTEXT`。
- `blocking` 为 `reportNN.md` 可选布尔字段：
  - `BLOCKED` 与 `NEEDS_CONTEXT` **固有阻断**（默认且不可设为 `false`）；
  - `DONE_WITH_CONCERNS` **默认阻断（`true`）**，仅当确认仅为非阻断提醒时显式写 `blocking: false`；
  - `DONE` **默认不阻断（`false`）**，但独立复核/验证任务若**正常完成评审且发现阻断缺陷**，写 `result: DONE`（或 `DONE_WITH_CONCERNS`）+ `blocking: true`、清单记 `accepted`（代表这份评审报告本身有效），由 `dispatch.mjs status` 持续标红阻断下游合入，直至同一 `task_id` 后续新尝试（`predecessor` 指向旧编号）以 `blocking: false` 通过并解除阻断！

---

### D4 `poteto/noodle` 在 `materials/` 的跟踪粒度

核查 `poteto/noodle` `82d2921c52370f23f29086de81ccfb600939c037` 后，比较三种跟踪粒度：

| 选项 | `source_root` | 文件数 | 可行性与评价 |
| --- | --- | --- | --- |
| A：整仓 `.` | `.` | ~1,200+ | **不可行**。根下 `.claude/{agents,hooks,skills}` 为 3 个符号链接，触发 `validate-materials.mjs` 硬失败；且包含大量 Go/React 源码与 470 份内部归档笔记 |
| B：整个 `.agents/skills` + `docs` | 2 个单元 | 146 | **不合适**。`.agents/skills/` 夹杂 49 份 `react-best-practices`、7 份 `skill-creator` 等无关第三方技能及独立许可；`docs/` 含 VitePress 主题和二进制字体 |
| **C（推荐）：按编排职责拆为 6 个纯 MIT 子目录单元** | 见下表 | **36 个纯 `.md`** | **最优**。沿用本仓 `oncall-*` 同仓多单元模式；零符号链接、零二进制、零无关许可；覆盖全部核心编排方法、原则与概念 |

推荐登记到 `materials/manifest.tsv` 的 6 个单元（仓库 `https://github.com/poteto/noodle.git`，`ref: main`，固定初始 `revision: 82d2921c52370f23f29086de81ccfb600939c037`）：

| `project` | `source_root` | 文件数 | 跟踪内容与对应去向 |
| --- | --- | --- | --- |
| `noodle-schedule` | `.agents/skills/schedule` | 4 | 单计划聚焦、阶段流水线、事件上下文、2+ 次失败止损、路由策略 |
| `noodle-execute` | `.agents/skills/execute` | 3 | 委派决策树、工作树先行、合入前复核、交回信号 |
| `noodle-quality` | `.agents/skills/quality` | 2 | 后置质量门禁、默认阻断消息协议（`blocking`）、跨提供方审查 |
| `noodle-adversarial-review` | `.agents/skills/adversarial-review` | 4 | 跨模型对抗复核、按规模分视角、缺件报缺口与 Lead 裁决 |
| `noodle-docs-concepts` | `docs/concepts` | 7 | Mise 态势简报、Order/Stage 并发、Auto/Supervised/Manual 信任旋钮、Runtime 能力 |
| `noodle-principles` | `brain/principles` | 16 | 委派经济学、共享状态串行化、上下文保护、操作幂等、结构防错 |

配套：保存 `licenses/noodle-MIT.txt`（原字节 `82d2921c:LICENSE`，MIT, Copyright (c) 2026 Lauren Tan），同步 `THIRD_PARTY_NOTICES.md`、`materials/README.md`、`materials/methods.md`。

---

### D5 技能划分与脚本形态

- **技能数量保持 2 个**：维持 `agents-team-setup` 与 `agents-dispatch`，不新建第三包。
- **脚本统一升级为 `scripts/dispatch.mjs`**（取代旧 `scripts/check-dispatch.mjs`，零外部依赖，Node.js 22.14+）：
  - 只读子命令（严格零写入）：`check <topic>`、`status <topic> [--team <team>] [--json]`、`next-id <topic>`
  - 显式原子写子命令：`init <topic>`、`prepare <topic>`、`transition <topic> <dispatch_id> <status>`

---

### D6 对 `poteto/noodle` 的吸收与拒绝边界

| 机制 | 判定 | 理由 |
| --- | --- | --- |
| 信任旋钮（`manual`/`supervised`/`auto`）拆清开派、合入、外发三道门 | **吸收** | 授权边界清晰可审计；仅在用户已授权范围内生效 |
| 阶段/波次门禁 + 默认阻断（`blocking`） | **吸收** | 防止后置审查形同虚设，同时解决评审发现缺陷的准确表达 |
| 委派成本矩阵与上下文窗口保护 | **吸收** | 避免过度派单或把原始大日志灌回 Lead 上下文 |
| 失败熔断（`retry_budget`）与定向复验分级 | **吸收** | 直接根治 `yanbench` 连续 31 轮无熔断盲审循环 |
| 通道能力核对契约（`rtcap` 思路）与写工作区互斥 | **吸收** | 在结构层拦截无沙箱/不可续派/同工作区并发写 |
| 只读态势简报（`dispatch.mjs status`，含跨活跃主题占用汇聚） | **吸收** | 确定性汇总占用、余量、阻断项与熔断预警，消除 `topic.md` 264 行流水账 |
| Go 常驻调度循环 / 后台守护进程 / SQLite 状态库 | **拒绝** | 本仓交付技能包与轻工具，不引入常驻服务或第二套状态源 |
| `SKILL.md` 新增 `schedule:` frontmatter 字段 | **拒绝** | 违背本仓自有技能仅保留 `name`/`description` 两字段的硬约束 |
| 自动 `bypassPermissions`、自动强杀进程、自动合并、自动安装技能 | **拒绝** | 违背本仓安全边界与最小授权原则 |
| 硬编码跨模型路由表（如 `claude-opus-4-6` / `gpt-5.4`） | **拒绝** | 违背 `configure-team.md`“不猜测或虚构宿主模型枚举”的既有原则 |

---

### D7 `dispatch/<YYYY-MM-DD>-<topic>/` 目录创建与复用边界

**核心原则：以「一次独立协调批次（Coordination Batch）」建目录，而不机械等于 1 个 Change = 1 个目录，也不为单次派遣建目录。**

| 场景 | 建目录策略 | 命名与行为 |
| --- | --- | --- |
| 预览、容量查询、单人直接完成、一次性口头问答 | **不建目录** | 零写入 |
| **中小型 Change / 单阶段目标**（预计总派遣 ≤ 20–30 次，共用一次整合验收） | **1 个 Change → 1 个 topic 目录** | `<启动日YYYY-MM-DD>-<change-slug>`；全周期共用一份 `manifest.tsv` |
| **大型多票 Change / 多里程碑工程**（像 `yanbench`，每张票 `tasks/01..08` 各自独立实施、盲审与合入，单票就达 10–50+ 次派遣） | **1 个 Change → 按独立交付票/阶段拆为多个 topic 目录** | `<该批次启动日YYYY-MM-DD>-<slug>-01`、`-02`……；每批收口后将 `topic.md` 置 `status: closed` 封存，避免单张 TSV 膨胀到数百行 |
| **同批次内的续派、返工、换人接管、复验、中断恢复** | **必须复用原 `active` 目录，严禁新建** | 即使跨天也沿用原目录名与原 `manifest.tsv`，确保 `predecessor` 链、`session_id` 历史与熔断计数闭环 |
| **原 topic 已 `closed` 后再次发起的新一轮回归/审计** | **新建一个 topic 目录** | 保持已封存历史目录不可变 |
| **非开发/跨项目独立任务**（无 Change） | **按本次独立目标建 1 个 topic 目录** | 与业务领域解耦，可省略 `origin_ref` |

- **多活跃主题并发保护**：同一协调项目若同时存在多个 `status: active` 的 topic 目录，`dispatch.mjs status <topic>` 自动只读扫描同级其他 `active` 主题的在途 `session_id`，去重汇总总活跃人数并给出跨主题占用提示，防止多个活跃批次各自超派突破团队上限。

---

## 开工前请用户确认的开放项（如无异议将按推荐默认值实施）

1. **D1 极简 YAML 范围**：`team.md`（2+2 字段）、`topic.md`（4+4 字段）、`taskNN.md`（8+1 字段）、`reportNN.md`（6+1 字段）全部改用极简 YAML frontmatter，可选字段无值即省略、绝不写 `: null`。默认推荐：**采用**。
2. **D2 + D3 清单与 6 状态机**：`manifest.tsv` 采 7 列（`dispatch_id` / `task_id` / `role` / `session_id` / `status` / `result` / `predecessor`）+ 6 状态（`prepared` / `running` / `reported` / `accepted` / `rejected` / `cancelled`）+ 报告可选 `blocking`。默认推荐：**采用**。
3. **D4 上游跟踪单元**：`poteto/noodle` 按 6 个纯 MIT 核心单元（36 文件）登记 `materials/manifest.tsv`（不含 `.agents/skills/noodle` CLI 手册）。默认推荐：**6 个核心单元**。
4. **D5 + D7 工具与目录策略**：统一为 `scripts/dispatch.mjs` 取代 `check-dispatch.mjs`，支持单写者 `workspace` 冲突校验与跨 `active` 主题占用汇总，并按“独立协调批次”规范 `dispatch/<YYYY-MM-DD>-<topic>/` 的 1:1 / 1:N 创建与复用规则。默认推荐：**采用**。
