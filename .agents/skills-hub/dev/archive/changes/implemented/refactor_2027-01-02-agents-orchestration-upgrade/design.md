# 架构与接口设计：Agents 团队配置与多智能体编排重构

本文基于 [brief.md](brief.md) 与 [decisions.md](decisions.md)，定义重构后 `skills/agents/`（`agents-team-setup` 与 `agents-dispatch`）及 `materials/` 上游跟踪的模块职责、权威数据归属、极简 YAML/TSV 契约、6 状态流转、主题目录边界与确定性工具接口。

## 1. 系统架构图与权威边界

- **覆盖范围**：单项目与跨项目协调仓内，从团队建档、派遣准入、任务交接、跨主题态势汇总到维护侧上游材料跟踪的全链路。
- **起点**：用户请求或上层业务领域（如 Dev、Home、人工任务）交入的授权任务输入。
- **连线含义**：实线表示核心权威读写/控制路径；虚线表示可降级辅助路径（无 Node.js 时手工按同契约编辑 Markdown/TSV）或仅限于维护态的材料对照路径。
- **读者可作出的判断**：明确每类持久化文件的唯一写入者、单装包之间无隐式文件耦合、跨域禁止直接读写外域目录、以及上游材料绝不进入运行时发现。

```mermaid
flowchart TB
  subgraph Caller["外部调用方（跨域只传授权输入、结果与回执标识）"]
    User["用户 / 主会话"]
    Domain["业务领域（Dev / Home / 非开发任务）"]
  end

  subgraph TeamPkg["agents-team-setup（可单装）"]
    TeamSkill["SKILL.md + configure-team + team-examples"]
    TeamCLI["scripts/team.mjs（可选确定性助手）"]
  end

  subgraph DispatchPkg["agents-dispatch（可单装）"]
    DispSkill["SKILL.md + dispatch + delivery + persistence + host-resources"]
    DispCLI["scripts/dispatch.mjs（check / status / next-id / init / prepare / transition）"]
  end

  subgraph Store["协调项目持久化与运行原件（.agents/skills-hub/agents/）"]
    TeamFile[("team/<team_name>.md\n权威：团队静态契约\n唯一写者：team-setup / 用户")]
    TopicFile[("dispatch/<topic>/topic.md\n权威：批次契约与关键决定\n唯一写者：当前负责人")]
    ManifestFile[("dispatch/<topic>/manifest.tsv\n权威：7 列总账与 6 状态\n唯一写者：当前负责人")]
    TaskFile[("dispatch/<topic>/taskNN.md\n发布后不可变\n唯一写者：当前负责人")]
    ReportFile[("dispatch/<topic>/reportNN.md\n同号终稿\n唯一写者：执行者或注明来源的代录人")]
    TempDir[("temp/skills-hub/agents/<topic>/\n运行原件与遥测日志（不入 Git）")]
  end

  subgraph Runtime["本地 / 远端执行通道（按当地授权选定）"]
    Channel["原生子代理 / Herdr Core / 外部 CLI / 人工转交"]
    Worker["执行者会话（session_id）"]
  end

  subgraph Maint["仅源仓维护态（不安装、不分发、不加载）"]
    Materials[("materials/noodle-*/\nmanifest.tsv + upstream/ + zh/")]
  end

  User -->|"建队 / 预览 / 检查"| TeamSkill
  TeamSkill -.->|"有 Node.js 时调用"| TeamCLI
  TeamSkill -->|"无工具时按同契约编辑"| TeamFile
  TeamCLI -->|"独占新建 / 只读校验"| TeamFile

  User -->|"分工 / 查容量 / 派遣 / 恢复"| DispSkill
  Domain -->|"目标、基线、独立性、验收条件"| DispSkill
  DispSkill -->|"仅在选队时只读"| TeamFile
  DispSkill -.->|"有 Node.js 时调用"| DispCLI
  DispCLI -->|"只读：check / status / next-id（含同级 active 主题去重）"| TopicFile
  DispCLI -->|"只读：check / status / next-id"| ManifestFile
  DispCLI -->|"只读：check / status"| TaskFile
  DispCLI -->|"只读：check / status"| ReportFile
  DispCLI -->|"显式原子写：init / prepare / transition"| ManifestFile
  DispCLI -->|"显式独占写：init"| TopicFile
  DispCLI -->|"显式独占写：prepare"| TaskFile
  DispSkill -->|"按能力契约投递与回查"| Channel
  Channel --> Worker
  Worker -->|"交付产物与证据；写终稿或回报代录"| ReportFile
  Worker -->|"原始日志 / 截图 / 采样"| TempDir
  DispSkill -->|"交回实证结果、阻断与缺口"| Domain

  Materials -.->|"维护者核对 runtime_reviewed_blob"| TeamPkg
  Materials -.->|"维护者核对 runtime_reviewed_blob"| DispatchPkg
```

### 架构边界正文复述（脱离图形独立可审）

1. **权威数据源与唯一写入者**：
   - `team/<team_name>.md` 仅由 `agents-team-setup` 或用户写入；`agents-dispatch` 严格只读，绝不回写临时人数、主机余量或当次通道选择。
   - `dispatch/<topic>/manifest.tsv`、`topic.md`、`taskNN.md` 仅由当前唯一负责人串行写入；`taskNN.md` 一旦发布即冻结不可原地篡改，变更任务或基线必须开新编号。
   - `dispatch/<topic>/reportNN.md` 仅由对应执行者（或注明来源与记录人的负责人代录）以不覆盖已有终稿的方式发布；执行者严禁修改 `manifest.tsv`、`topic.md` 或其他编号的文件。
   - 原始过程日志、多轮资源采样快照、截图与命令输出写入协调项目根 `temp/skills-hub/agents/<topic>/`，不写入 `topic.md`。
2. **信任与单装边界**：
   - `agents-team-setup` 与 `agents-dispatch` 互不引用对方私有脚本或模板（两者各自内置小巧的独立 YAML frontmatter 解析函数，确保单装任意一包均可运行）。
   - `agents` 域所有技能文件禁止出现其他业务域（`dev`/`home`/`ops`/`system`/`tools`/`offices`/`learning`/`tech`）的持久化路径，跨域仅通过任务输入、结果与回执标识交接。
   - `materials/noodle-*` 仅存在于源仓维护区，不参与安装或分发；运行包正文中不出现上游项目名或作者名。
3. **可选降级路径**：
   - `team.mjs` 与 `dispatch.mjs` 均是零外部依赖的确定性助手（Node.js 22.14+）。若目标环境无 Node.js 或用户采用自定义格式，负责人直接按相同 YAML/TSV 契约手工维护与复查，主流程不受阻断。

---

## 2. 编排与 6 状态流转流程图

- **覆盖范围**：从收到待编排工作集到主题目录决策、准入检查、建档投递、执行交回、门禁裁决、熔断升级、中断恢复及最终整合提交的完整 6 状态流转。
- **起点**：当前负责人收到业务任务集合（含目标、基线版本、写入边界与独立性要求）。
- **连线含义**：实线表示主推进路径；标注 `[拒绝/阻断/熔断/漂移]` 的分支为受守卫控制的异常与安全终态。
- **读者可作出的判断**：验证每一处不可绕行的准入守卫、活跃占用（`session_id` / `task_id` / 写 `workspace`）与终态释放时机、迟到旧回执如何被拦截，以及连续失败如何触发熔断。

```mermaid
flowchart TD
  Start["收到待编排工作集\n（目标 / 基线 / 写入范围 / 独立性）"] --> Worth{"委派成本判断\n单项或强耦合？"}
  Worth -->|"是（自做更省）"| SelfExec["主会话直接执行\n不建派遣目录"]
  Worth -->|"否（可独立并行或需盲审）"| TopicPick["确定协调批次目录\n同批/返工复用 active 目录\n新独立交付批建 <日期-slug>"]
  TopicPick --> GateCheck["准入五项核对\n1. 授权与自治档位(autonomy)\n2. 团队/角色人数与跨 active 主题占用\n3. 通道能力契约(rtcap)\n4. 主机资源余量与重任务槽\n5. 共享写入隔离（workspace + mode）"]
  GateCheck -->|"任一必需条件不足"| Hold["排队或报告缺口\n（零投递、不降级必需审查）"]
  GateCheck -->|"全部满足"| SessionPick{"会话选择\n相关续做且原持久会话空闲？"}
  SessionPick -->|"是"| Reuse["复用真实 session_id\n（不新增并发占用）"]
  SessionPick -->|"否（独立切片或需盲审）"| NewSess["新启会话或标 ephemeral:<id>\n（需占新并发名额）"]
  Reuse --> Prep["独占写 taskNN.md（极简 YAML）\n原子登记 manifest.tsv = prepared"]
  NewSess --> Prep
  Prep --> Send["通过选定通道投递\n确认启动 → running\n（原地澄清保持 running）"]
  Send --> ExecWait{"执行中事件"}
  ExecWait -->|"失联 / 超时 / 负责人重启"| Recover["按 topic + manifest + 通道回查\n未确认停写前禁止重复派写"]
  Recover -->|"原会话仍在跑"| Send
  Recover -->|"已停写未交终稿"| TermCancel["status = cancelled\n释放全部占用\n新编号 predecessor=旧id 接管"]
  ExecWait -->|"收到 reportNN.md 终稿"| VerifyReceipt{"回执身份与代次核验\ntopic / dispatch_id / task_id\nsession_id / baseline 一致？"}
  VerifyReceipt -->|"不符（迟到旧回执或错版）"| DiscardLate["保留原件作线索\n拒绝覆盖新状态并告警"]
  VerifyReceipt -->|"一致 → status = reported"| GateVerdict{"门禁与证据裁决\n1. 核对产物与实证\n2. 判定 blocking 语义\n3. 复核工作区有无外部漂移"}
  GateVerdict -->|"工作区发生外部漂移"| DriftStop["暂停整合\n核对受管差异再决定重验或升基线"]
  GateVerdict -->|"通过且无阻断"| AcceptPass["status = accepted\n解锁下游 / 依 autonomy 合入"]
  GateVerdict -->|"评审有效且发现缺陷（blocking=true）"| AcceptBlock["status = accepted（评审有效）\n门禁阻断合入 → 触发返工"]
  GateVerdict -->|"执行失败 / BLOCKED / NEEDS_CONTEXT"| RejectAttempt["status = rejected\n（终态，释放全部占用）"]
  AcceptBlock --> Breaker{"同切片连续阻断/拒绝\n≥ retry_budget？"}
  RejectAttempt --> Breaker
  Breaker -->|"否"| NextAttempt["在新基线开新编号\npredecessor=旧id\n按影响范围定向复验"]
  Breaker -->|"是（触发熔断）"| Escalate["停止盲目并行扇出\n查根因 / 缩范围 / 升级用户决策"]
  AcceptPass --> Release{"还有后续相关任务或收口？"}
  Release -->|"有相关任务"| SessionPick
  Release -->|"本批次全部完成"| CloseTopic["确认进程退出释放资源\ntopic.md 置 status: closed"]
```

### 流程关键守卫与终态正文复述

1. **触发与唯一代次**：每次派遣在 `manifest.tsv` 串行分配严格递增的 `dispatch_id`（`01`、`02`……`100`），冻结 `taskNN.md` 的 8 项必填身份（`topic`、`dispatch_id`、`task_id`、`role`、`session_id`、`baseline`、`workspace`、`mode`）。返工、崩溃接管或同切片重验产生新 `dispatch_id`，并在 `predecessor` 指向已终结的旧编号。
2. **准入与拒绝分支**：投递前必须同时满足授权与自治档位（`manual` 需逐次确认开派）、团队人数与跨 `active` 主题去重占用、通道能力（要求强制只读或目录绑定而通道不支持时拦截）、主机资源余量以及单写者隔离（同一 `workspace` 不得同时存在两个在途 `mode: write` 派遣）。缺项进入 `Hold`，禁止跳过必需复核或擅换未授权通道。
3. **6 状态流转与迟到回执仲裁**：
   - 在途 2 态（`prepared`、`running`）：同时锁定 `session_id`、`task_id` 与写 `workspace`（当 `mode: write`）。会话内简短提问澄清保持 `running`，不额外造状态。
   - 待核验 1 态（`reported`）：锁定 `task_id` 直到负责人裁决。
   - 终态 3 态（`accepted`、`rejected`、`cancelled`）：释放全部占位。其中未交付即崩溃/作废记 `cancelled`（接管者填 `predecessor` 即可表达接替关系）；交回终稿但未通过或执行受阻记 `rejected`；通过核验记 `accepted`。
   - 收到回执校验 5 项身份（`topic`、`dispatch_id`、`task_id`、`session_id`、`baseline`）；不符或对应尝试已 `cancelled` 的迟到旧回执直接丢弃。
   - 整合前复查工作区 `HEAD`/受管清单摘要，发生外部提交漂移时停批核对。
4. **门禁阻断与失败熔断**：
   - `BLOCKED` 与 `NEEDS_CONTEXT` 固有阻断（不可标 `blocking: false`）；`DONE_WITH_CONCERNS` 默认阻断（仅明确无阻断时标 `blocking: false`）；`DONE` 默认放行，若评审/检查正常完成并发现缺陷则显式标 `blocking: true`（清单记 `accepted` 保留有效评审证据，同时 `dispatch.mjs status` 标红阻断合入直至同切片后续新尝试以非阻断通过解除）。
   - 同一 `task_id` 沿 `predecessor` 链连续阻断/拒绝达到 `retry_budget`（默认 `2`），触发熔断：停止全量扇出，转向根因诊断、缩范围或升级用户。

### 用破坏性反例挑战设计图

| 破坏测试 | 图与契约如何拦截 | 对应的既有缺陷 |
| --- | --- | --- |
| 盲审完成并发现缺陷，交回终稿后负责人马上在同一切片新基线上派下一轮复验 | 盲审写 `result: DONE`、`blocking: true`，清单记 `accepted`（终态释放 `task_id` 锁），新复验带新 `baseline` 和 `predecessor` 顺利通过 `dispatch.mjs prepare/check`，且 `status` 在新复验未通过前持续高亮阻断 | 根治 `yanbench` `engineering-04` `17:08 UTC` 因 `blocked` 占锁导致校验失败的真实故障 |
| 两个并发写任务误配同一个 `workspace` 路径 | `dispatch.mjs check/prepare` 检查 `mode: write` 的规范化 `workspace` 互斥，直接拒绝退出 `1`（但允许多个 `mode: read-only` 共享只读候选目录） | 把“同一工作区同一时刻只能有一位写入者”从文字规则前移为结构守卫 |
| 同项目存在两个 `status: active` 主题，各自以为有全队 6 个空闲名额 | `dispatch.mjs status` 扫描同级其他 `active` 主题的在途 `session_id` 并去重汇总总占用，提示真实剩余名额 | 防止多批次并行时超额过载 |
| 删去 `baseline` 校验，让超时旧尝试的报告晚到覆盖新尝试 | `VerifyReceipt` 逐项校验 5 项 YAML 身份；且已 `cancelled` 尝试的迟到回执禁止覆盖新状态 | 防止旧回执冒充新候选通过 |
| 一次性通道（如 `codex exec`）被误按历史 `session_id` 续派 | `ephemeral:<dispatch_id>` 被 `dispatch.mjs prepare/check` 严禁跨行复用 | 消除假续派与伪造假句柄 |
| 同一切片连续返工第 3 次仍准备一次性派 3 名新盲审 | `dispatch.mjs status` 沿 `predecessor` 链计数达到 `retry_budget`，输出熔断告警 | 防止 `yanbench` 31 轮无止损盲审循环重演 |
| 目标机器没有 Node.js | 所有记录均为纯文本极简 YAML + TSV，按同契约手工维护与核对 | 保持零运行时强依赖 |

---

## 3. 极简数据契约与模板设计

### 3.1 零依赖严格 YAML Frontmatter 子集规则

`team.mjs` 与 `dispatch.mjs` 各自内置等价的最小 YAML frontmatter 解析器，遵守统一契约：

- 文件必须以 UTF-8（允许剥离 BOM，统一 `\n`）开头即 `---\n`，以独立行 `---` 结束。
- 仅解析顶层 `key: value` 标量（字符串、整数、布尔）与必要时的单层简单列表。
- **可选字段原则**：无值/继承默认时**直接省略该键，严禁写 `: null` 占位**。
- 严格拒绝：重复键、未知顶层嵌套对象、YAML 锚点/别名（`&` / `*`）、控制字符、未替换中文占位符 `〈...〉` 与空必填值。
- 序列化输出时，对可能被误判为数字/布尔/特殊符号的字符串标量（如 `dispatch_id: "01"` 或含冒号文本）加双引号，确保往返一致。

### 3.2 `team.md` 模板（`.agents/skills-hub/agents/team/<team_name>.md`）

**Frontmatter 仅 4 个机读字段**（必填 2：`team`、`max_agents`；可选 2：`autonomy`、`retry_budget`）：

```markdown
---
team: 〈单段团队名，须与文件名一致〉
max_agents: 〈正整数，含主会话〉
autonomy: supervised
retry_budget: 2
---

# 〈项目和团队用途〉

## 并行上限与角色人数

最大并行 Agent 数为 〈正整数〉，含主会话。〈说明主会话职责、哪些角色按需启用、何时必须在场〉

| 角色 | 并行人数 | 权限与隔离 | 职责 |
| --- | --- | --- | --- |
| 〈角色名〉 | 〈固定 N / 最多 N / 至少 N / N–M / 按需〉 | 〈如：主仓整合写 / 独占工作区写 / 只读独立上下文〉 | 〈何时需要、交付物与独立性要求〉 |

## 派遣与自治边界

〈说明谁可派遣、接续或转派；自治档位 manual / supervised / auto 在开派、合入、外发三道门的具体权限；未指定通道时写“执行时按当地约定确认”。只保留明确授权的备选或禁令〉

## 交流与拓扑

〈说明消息拓扑（如星型经 Lead 统一转达 / 允许指定 peer / 共享清单）、提问与升级路径、回执与验收方式。未指定协议时写“执行时单独确认”。只观察时写提醒对象与条件〉

## 项目要求

〈运行环境、约束、验证入口、工作区隔离与失败止损要求。按需补充已核实的模型、推理和成本偏好，只保留适用内容〉

## 通用派遣规则

- 只有团队允许派遣且满足本次自治档位授权时，才根据委派成本、依赖、读写边界、独立性与并行收益决定自做还是派遣。只用用户选定的派遣与交流方式，不扩大授权。
- 主会话按任务决定启用哪些角色、各派几人。启用时遵守人数、写权限与独立性要求，必需角色与合入前必需复核不得省略。所有途径共用团队上限，主会话与其他独立活跃会话各计 1 个；等待、超时或正常压缩不自动腾出名额。
- 同一持久会话可依次承接相关任务，一次只执行一项，每项单独交代目标、基线、边界与验收并分别交回证据；独立切片或盲审按需另开独立上下文，一次性通道禁止冒充续派。
- 报告区分执行结论与门禁阻断：非通过或门禁阻断报告在负责人核实解除前阻止下游推进。同一工作项连续返工或被阻断达到熔断阈值时停止盲目扇出，先查根因或升级用户裁决。
- 需要独立判断或隔离权限时在获准范围内另选执行者；无法续派或发生中断时先核实原任务、停写状态与工作区基线，再交接或改派。缺少合格人选或能力时如实报告缺口。
```

### 3.3 `topic.md` 模板（`.agents/skills-hub/agents/dispatch/<topic>/topic.md`）

**Frontmatter 仅 4 必填 + 最多 4 可选**（删去 `session_scheme`、`baseline`、`created_at`；可选字段未用到直接省略）：

```markdown
---
topic: 〈单段主题目录名，如 2027-01-02-api-review〉
coordinator: 〈当前负责人身份与所在主会话标识〉
channel: 〈本次选定通道，如 codex-subagent / herdr-core / human-relay〉
status: active
# 以下为可选字段，仅适用或覆盖团队默认值时保留，否则直接省略：
team: 〈选用的团队名〉
origin_ref: 〈原任务、工单或目标标识〉
autonomy: supervised
retry_budget: 2
---

# 〈本批目标〉

## 共同约定

- 交付与验收：〈共同目标、完成判据、合入前必需门禁与最终整合人〉
- 权限与隔离：〈有效授权范围、工作区隔离策略、禁止动作与停止条件；若自定义通道需特殊会话核实步骤，在此补一句〉
- 共享输入与冻结契约：〈关键依赖、冻结接口与只读参考位置〉

## 关键决定

仅记录改变后续分工、基线升级、熔断升级或负责人交接的关键决定（单条一行，附时间与编号）。
禁止在此重复抄写每轮主机采样流水账或复制 `manifest.tsv` 状态；原始资源采样、命令日志与证据索引放 `temp/skills-hub/agents/<topic>/`。
```

### 3.4 `manifest.tsv` 契约（`.agents/skills-hub/agents/dispatch/<topic>/manifest.tsv`）

表头固定 7 列，UTF-8、真实制表符（`\t`）分隔、LF 换行，单元格非空、无首尾空白、无控制字符、无未替换占位符：

```tsv
dispatch_id	task_id	role	session_id	status	result	predecessor
```

- **列定义**：`dispatch_id`（`01` 起严格递增，超 99 继续 `100`）、`task_id`（工作项/切片）、`role`（本次角色）、`session_id`（真实持久会话句柄或一次性 `ephemeral:<dispatch_id>`）、`status`（6 选 1：`prepared` / `running` / `reported` / `accepted` / `rejected` / `cancelled`）、`result`（未交稿 `-`，交稿后 `DONE` / `DONE_WITH_CONCERNS` / `BLOCKED` / `NEEDS_CONTEXT`）、`predecessor`（首次 `-`，返工/接管/重验填更小且已终结的 `dispatch_id`）。
- **核心不变量**（由 `dispatch.mjs check` 强制校验）：
  1. 在途 2 态（`prepared`、`running`）：同一 `session_id` 不可同时出现两次，`ephemeral:*` 全表不可重复；同一 `task_id` 不可同时出现两次；`mode: write` 的规范化 `workspace` 不可同时出现两次。
  2. 待核验 1 态（`reported`）：同一 `task_id` 不可同时存在另一行在途或待核验派遣。
  3. 报告与结论同步：`reported` / `accepted` / `rejected` 必须存在 `reportNN.md` 且 `manifest.tsv` 的 `result` 与报告 frontmatter 一致（不得为 `-`）；任意行只要磁盘存在 `reportNN.md`，即校验 5 项身份一致与 `result` 一致；`accepted` 禁止 `BLOCKED` / `NEEDS_CONTEXT`。
  4. 前驱链合法：`predecessor != "-"` 时必须指向本清单中更小且处于终态（`accepted` / `rejected` / `cancelled`）的 `dispatch_id`；且须与 `taskNN.md` frontmatter 的 `predecessor` 一致。
  5. 磁盘无未登记孤立 `task*.md` / `report*.md`。

### 3.5 `taskNN.md` 模板（`.agents/skills-hub/agents/dispatch/<topic>/taskNN.md`）

**Frontmatter 仅 8 必填 + 1 可选**（全部有确定性脚本消费，零 `null`）：

```markdown
---
topic: 〈主题目录名〉
dispatch_id: "〈编号，如 01〉"
task_id: 〈原工作项或切片〉
role: 〈本次角色〉
session_id: 〈真实会话句柄或 ephemeral:01〉
baseline: 〈输入版本或可复查的快照标识〉
workspace: 〈实际独占工作目录，只读任务写只读目标位置〉
mode: write
# predecessor: "01"  # 可选：仅返工、接管或同切片重验时填写，首次尝试省略
---

# 〈本次派遣目标〉

## 目标与输入

〈要交付的行为或回答的问题；输入、适用规格与冻结契约。续派原会话或返工时写明前序编号可沿用的结论与本次增量变化，避免执行者重复探索〉

## 范围与执行条件

- 写入边界与禁区：〈允许修改的精确路径与禁止触碰的区域；`mode: read-only` 时写明只读〉
- 方法与独立性：〈必需能力或指定技能、独立性/盲审隔离要求、禁止动作、对外权限、是否允许转派〉
- 资源配额：〈执行主机、核查时间、内部并发/重任务额度、停止与释放条件〉

## 验证与交回

- 完成判据与真实入口：〈可观察验证命令、预期对照与反例；首败处理规则〉
- 回执约定：〈同号 `reportNN.md` 交回位置或代录人、运行原件存放目录 `temp/skills-hub/agents/<topic>/taskNN/` 与停写核对要求〉
```

### 3.6 `reportNN.md` 模板（`.agents/skills-hub/agents/dispatch/<topic>/reportNN.md`）

**Frontmatter 仅 6 必填 + 1 可选**（零 `null`）：

```markdown
---
topic: 〈主题目录名〉
dispatch_id: "〈编号，如 01〉"
task_id: 〈原工作项或切片〉
session_id: 〈实际会话句柄或 ephemeral:01〉
baseline: 〈实际核对的输入版本〉
result: DONE
# blocking: true     # 可选：发现阻断缺陷或禁止合入/推进时写 true；DONE_WITH_CONCERNS 若确属非阻断可显式写 false
---

# 〈本次交回摘要〉

## 实际结果与证据

〈工作目录、成果版本、改动与产物位置。列出实际入口、命令或观察、退出码、产物摘要和运行原件位置。由负责人代录时首句注明原始来源与核实方式〉

## 缺口、风险与资源释放

〈未执行项、发现的阻断缺陷（`blocking: true` 时逐条列复现路径）、剩余风险、下一步前提〉

〈进程退出核对、已释放预留、仍保留的可续派会话或工作区〉
```

### 3.7 主题目录创建与复用规则（`dispatch/<YYYY-MM-DD>-<topic>/`）

- **建档触发**：仅正式协作（实施、测试、独立复核、长时并行调查、跨项目交付、需留档/恢复）建目录；预览、容量查询、单人直做与普通问答零建档。
- **命名**：`<启动日YYYY-MM-DD>-<slug>`，单段小写连字符目录名。
- **粒度（独立协调批次）**：
  - 中小型单一目标/单阶段交付（预计总派遣 ≤ 20–30 次、一次整合收口）→ **1 对 1**：一个目标建 1 个主题目录。
  - 大型多里程碑/多票交付（每张里程碑票各自独立实施、盲审与合入，单票即可能 10–50+ 次派遣）→ **1 对多**：按独立交付票/里程碑拆为多个主题目录（如 `2027-01-02-foo-01`、`2027-01-02-foo-02`），每批收口即把 `topic.md` 标为 `status: closed` 封存，避免单张 TSV 失控。
- **复用纪律**：同一交付批次内的续派、返工、换人接管、复验与中断恢复**必须复用当前 `status: active` 的原主题目录**（跨天不改目录日期）；原目录置 `status: closed` 后不再追加新编号，后续新回归另开新主题目录。

---

## 4. 确定性工具接口设计（零外部依赖，Node.js 22.14+）

### 4.1 `skills/agents/agents-team-setup/scripts/team.mjs` 升级契约

```text
node .agents/skills/agents-team-setup/scripts/team.mjs preview <team_name>
node .agents/skills/agents-team-setup/scripts/team.mjs create <team_name>
node .agents/skills/agents-team-setup/scripts/team.mjs check <team_name>
```

能力要点：
1. 解析并校验 4 字段 YAML frontmatter（`team` 匹配文件名、`max_agents` 正整数与正文首句一致、可选 `autonomy ∈ {manual, supervised, auto}`、可选 `retry_budget` 正整数），拒绝未知字段与 `: null`。
2. 校验 4 列角色表（`角色 | 并行人数 | 权限与隔离 | 职责`）、单行下限 `<= max_agents`，并对显式标注“全程/同时必需且不可兼任”的角色下限总和做冲突阻断（超过 `max_agents` 退出 `1`）；对全部固定/至少下限之和超过 `max_agents` 输出错峰提醒。
3. 省略 `派遣与自治边界`、`交流与拓扑` 或 `通用派遣规则` 时自动补标准占位（不代选通道）；`check` 指出通用派遣规则具体漂移项；保持 `preview`/`check` 零写入与 `create` 独占安全写。

### 4.2 `skills/agents/agents-dispatch/scripts/dispatch.mjs` 契约

替代旧 `scripts/check-dispatch.mjs`：

| 子命令 | 读写属性 | 功能与退出码 |
| --- | --- | --- |
| `dispatch.mjs check <topic>` | **严格只读** | 校验路径防符号链接、`topic.md` frontmatter、`manifest.tsv` 7 列 + 6 状态 + 递增编号、每行 `taskNN.md`/`reportNN.md` YAML 一致、在途 `session_id`/`task_id`/写 `workspace` 三重互斥、`ephemeral:*` 无复用、`predecessor` 指向已终结更小编号、无孤立文件。通过退出 `0`，异常退出 `1` |
| `dispatch.mjs status <topic> [--team <team>] [--json]` | **严格只读** | 输出当前主题去重活跃 `session_id`、**同级其他 `status: active` 主题的在途会话跨主题去重汇总**、团队上限与估算余量（团队文件不存在时诚实标未知）、在途与 `reported` 列表、未解除的 `blocking: true` 阻断门禁、沿 `predecessor` 链统计的连续退回/阻断次数与**熔断预警**、从最新 `taskNN.md` 派生的当前基线。严格零写入 |
| `dispatch.mjs next-id <topic>` | **严格只读** | 输出下一递增编号（`01`、`15`、`100`） |
| `dispatch.mjs init <topic>` | **独占新建** | 从 stdin 读入并校验 `topic.md`，拒绝覆盖已有目录，创建 `topic.md` 与 7 列表头 `manifest.tsv` |
| `dispatch.mjs prepare <topic>` | **原子写** | 从 stdin 读入并校验 `taskNN.md`（含 `topic.md` 必须为 `active`、编号递增、无 `session_id`/`task_id`/写 `workspace` 冲突、无 `ephemeral:*` 复用、前驱已终结）；以 `wx` 独占写 `taskNN.md`，再用同目录临时文件 + 原子 `rename` 登记 `prepared`（失败回滚不留孤立文件） |
| `dispatch.mjs transition <topic> <dispatch_id> <status>` | **原子写** | 校验 6 状态合法迁移（`reported`/`accepted`/`rejected` 须有合法 `reportNN.md`，`accepted` 排除 `BLOCKED`/`NEEDS_CONTEXT`），自动同步 `result` 列并原子替换 `manifest.tsv` |

---

## 5. `materials/` 跟踪 `poteto/noodle` 方案

按 [materials/README.md](../../../../../../../materials/README.md) 两级清单规范，在 `materials/manifest.tsv` 新增 6 个来源单元（全部固定于 `https://github.com/poteto/noodle.git`、`ref: main`、`revision: 82d2921c52370f23f29086de81ccfb600939c037`，合计 36 份纯 Markdown，全 MIT，零符号链接）：

| `project` | `source_root` | 文件数 | 运行适配主要去向（02–04 落地后于 05 核实回填 `runtime_reviewed_blob`） |
| --- | --- | --- | --- |
| `noodle-schedule` | `.agents/skills/schedule` | 4 | `skills/agents/agents-dispatch/references/{dispatch,persistence}.md` |
| `noodle-execute` | `.agents/skills/execute` | 3 | `skills/agents/agents-dispatch/references/{dispatch,delivery}.md`、`skills/agents/agents-team-setup/references/team-examples.md` |
| `noodle-quality` | `.agents/skills/quality` | 2 | `skills/agents/agents-dispatch/references/persistence.md`、`skills/agents/agents-dispatch/assets/report.md` |
| `noodle-adversarial-review` | `.agents/skills/adversarial-review` | 4 | `skills/agents/agents-team-setup/references/team-examples.md`、`skills/agents/agents-dispatch/references/dispatch.md` |
| `noodle-docs-concepts` | `docs/concepts` | 7 | `skills/agents/agents-team-setup/references/configure-team.md`、`skills/agents/agents-dispatch/references/{delivery,dispatch}.md` |
| `noodle-principles` | `brain/principles` | 16 | `skills/agents/agents-dispatch/references/{dispatch,persistence}.md`、`skills/agents/agents-team-setup/references/configure-team.md`（未直接采用条目留空映射） |

同步维护：`licenses/noodle-MIT.txt`（原字节 `82d2921c:LICENSE`）、`THIRD_PARTY_NOTICES.md`、`materials/README.md`、`materials/methods.md`。

---

## 6. 结构候选方案比较

| 维度 | 方案 A：仅换 YAML 与小修文字 | **方案 B：双包极简契约重构 + 6 状态 `dispatch.mjs` + 6 单元材料跟踪（推荐）** | 方案 C：新增 `agents-orchestrate` 第三包或常驻调度器 |
| --- | --- | --- | --- |
| 解决 `task.md`/`report.md` YAML 诉求 | 是 | 是，且四类统一为极简硬消费字段（零 `null`、零冗余） | 是，但接口重 |
| 解决 `yanbench` 实测痛点 | 仅改格式；`blocked` 撞车、31 轮无熔断、`topic.md` 膨胀、主题粒度不明均未解 | **全部根治**：6 状态无重叠、单写者 `workspace` 守卫、跨 `active` 主题去重、`retry_budget` 熔断、批次目录规则 | 常驻调度器与宿主子代理/Herdr 争夺控制权 |
| 维护与阅读成本 | 极低 | 低（仍为 2 个零外部依赖包，每个脚本约 150–250 行纯 ESM） | 高（触发重叠、跨进程状态锁与部署成本） |
| 上游材料合规与可复查性 | 缺失 | 完整（6 个纯 MIT 单元，36 份中文对照，支持 `sync-materials.mjs`） | 同 B |

**何种证据会导致改判**：若后续出现多个独立终端/主会话跨进程同时争抢同一仓库写锁且单负责人串行准入无法消除竞态，再作为独立需求评估跨进程协调服务（方案 C）。
