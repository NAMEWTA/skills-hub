# 正式派遣的记录与恢复

正式实施、测试、独立复核、长时并行调查、跨项目交付或要求留档的工作，从首次投递前开始记录。预览、容量查询、单人直接完成、普通问答和会话内简短澄清不建档。明确只允许消息时遵守授权，说明无法持久恢复的部分。已发布任务仍在原位置交回，接手时先核对旧事实，不重编号或自动搬运。

## 主题目录的创建与复用

在协调项目 `.agents/skills-hub/agents/dispatch/<日期-主题>/` 下按独立协调批次建立记录。目录名使用 `<启动日YYYY-MM-DD>-<slug>` 单段小写连字符名称，如 `2027-01-02-order-api`。先核实项目、真实绝对路径、共享权限与已有内容，拒绝链接、越界和覆盖。多个工作区协调同一批次时共用同一协调根，各执行位置可以不同。

| 场景 | 目录策略 | 说明 |
| --- | --- | --- |
| 预览、容量查询、单人直做、普通问答 | 不建目录 | 零写入 |
| 中小型单一目标或单阶段交付（预计总派遣约 20–30 次以内、共用一次整合验收） | 一个目标建 1 个主题目录 | 全周期共用一份 `manifest.tsv`，返工与复验链条一目了然 |
| 大型多里程碑或多票交付（每个子交付各自独立验收与合入、单项即可达数十次派遣） | 按独立交付批次拆多个主题目录 | 如 `2027-01-02-api-01`、`-02`，每批收口将 `topic.md` 置 `status: closed` 封存，防单张清单膨胀失控 |
| 同批次内的续派、返工、换人接管、同切片复验、中断恢复 | **必须复用原 `active` 目录，严禁新建** | 即使跨天也不改目录日期，确保 `predecessor` 链、`session_id` 历史与熔断计数闭环 |
| 原主题已置 `status: closed` 后的新一轮回归或专项审计 | 新建一个主题目录 | 保持已封存历史档案不可变 |

同一协调项目若同时存在多个 `status: active` 主题，`dispatch.mjs status` 会自动只读扫描同级其他活跃主题并去重汇总总占用，防止多个活跃批次各自以为占满团队名额。

## 四类文件与极简 YAML Frontmatter

四类 Markdown 文档全部采用标准 YAML frontmatter（`--- ... ---`）保存机读契约，正文只写面向人的说明与证据。**可选字段无值或沿用默认时直接省略，严禁填写 `null` 占位；不写无消费的自由文本或时间戳字段。**

| 文件 | 谁写 | Frontmatter 硬消费字段 |
| --- | --- | --- |
| [topic.md](../assets/topic.md) | 仅当前负责人 | 必填：`topic`、`coordinator`、`channel`、`status`（`active`/`closed`）；可选：`team`、`origin_ref`、`autonomy`、`retry_budget` |
| [manifest.tsv](../assets/manifest.tsv) | 仅当前负责人 | 固定 7 列 UTF-8 制表符分隔总账，按编号严格递增 |
| [taskNN.md](../assets/task.md) | 仅当前负责人 | 必填：`topic`、`dispatch_id`、`task_id`、`role`、`session_id`、`baseline`、`workspace`、`mode`（`write`/`read-only`）；可选：`predecessor`；发布后冻结不可改 |
| [reportNN.md](../assets/report.md) | 执行者或注明来源的代录人 | 必填：`topic`、`dispatch_id`、`task_id`、`session_id`、`baseline`、`result`；可选：`blocking`（`true`/`false`） |

`topic.md` 只保存共同约定与改变后续分工、基线升级、熔断升级或负责人交接的单行关键决定；每轮主机采样、原始日志、构建输出与证据索引放协调项目根 `temp/skills-hub/agents/<主题>/`，禁止在 `topic.md` 堆砌每轮采样流水账或抄写清单状态。

## 7 列清单与 6 状态机

清单表头固定为：

```tsv
dispatch_id	task_id	role	session_id	status	result	predecessor
```

- `dispatch_id`：同一主题内从 `01` 递增，超 99 继续 `100`，永不回收；在 YAML 中以带引号字符串（如 `"01"`）保存前导零。
- `task_id`：原工作项或切片标识；并行独立复核使用不同切片标识。
- `role`：本次承担的角色名。
- `session_id`：执行通道中可实际回查、续派或确认退出的真实会话句柄（如 `/root/order_store`、`build/t7`）。同一持久会话在同一主题沿用同一 `session_id`，换会话换标识。**不支持续派的一次性通道统一记为 `ephemeral:<dispatch_id>`**（如 `ephemeral:06`），严禁跨编号复用。
- `status`：严格限定为 6 个互不重叠的状态：

| 阶段 | 状态 | 占位锁 | 含义 |
| --- | --- | --- | --- |
| 在途（2 态） | `prepared` | `session_id` + `task_id` + 写 `workspace` | `taskNN.md` 已独占发布并登记，尚未确认通道启动 |
| | `running` | `session_id` + `task_id` + 写 `workspace` | 执行中（原会话内简短澄清保持 `running`，不另造状态） |
| 待核验（1 态） | `reported` | `task_id` | 终稿 `reportNN.md` 已提交，待负责人核验裁决 |
| 终态（3 态） | `accepted` | 无（全部释放） | 负责人核实证据后接受（要求 `result` 为 `DONE` 或 `DONE_WITH_CONCERNS`） |
| | `rejected` | 无（全部释放） | 已交终稿但未通过验收、执行受阻或需返工（要求存在 `reportNN.md`） |
| | `cancelled` | 无（全部释放） | 未交付即取消、崩溃废弃或因基线变更作废（允许无报告；接管行填 `predecessor` 指向本行） |

- `result`：未交回终稿时填 `-`；收到 `reportNN.md` 后必须与报告一致，取 `DONE`、`DONE_WITH_CONCERNS`、`BLOCKED`、`NEEDS_CONTEXT`。
- `predecessor`：首次尝试填 `-`；返工、崩溃接管或同切片新基线复验填更小且已终结的旧 `dispatch_id`（必须与 `taskNN.md` frontmatter 一致）。

**执行结论与门禁阻断（`blocking`）解耦**：
- `BLOCKED` 与 `NEEDS_CONTEXT` 固有阻断（不可标 `blocking: false`，且不可记为 `accepted`）。
- `DONE_WITH_CONCERNS` 默认阻断（`true`），仅当确认为非阻断提醒时显式写 `blocking: false`。
- `DONE` 默认不阻断（`false`）；但**独立复核/验证任务若正常完成评审并发现阻断缺陷**，可在 `reportNN.md` 写 `result: DONE`（或 `DONE_WITH_CONCERNS`）+ `blocking: true`，负责人核实证据后将清单标为 `accepted`（释放切片名额且保留有效评审依据），同时门禁持续处于阻断状态，直到同一 `task_id` 的后续新尝试（`predecessor` 指向旧编号）以非阻断通过解除。

下表示意同一会话续派（`01`→`04`）、盲审发现缺陷后新基线复验（`03`→`05`）与一次性咨询（`06`），实际文件用真实制表符分隔：

| dispatch_id | task_id | role | session_id | status | result | predecessor |
| --- | --- | --- | --- | --- | --- | --- |
| 01 | order-store | 实施 | /root/order_store | accepted | DONE | - |
| 03 | order-tx-review | 独立复核 | /root/tx_review_r1 | accepted | DONE | - |
| 04 | order-store-fix | 实施 | /root/order_store | accepted | DONE | - |
| 05 | order-tx-review | 独立复核 | /root/tx_review_r2 | accepted | DONE | 03 |
| 06 | idempotency-ttl | 顾问 | ephemeral:06 | running | - | - |

## 投递、交回与恢复

1. **初始化与准备**：首次正式派遣先用 `dispatch.mjs init`（或按模板手工）建立主题目录。每次派单前核实 `status` 与主机资源，准备 `taskNN.md`（写明精确 `workspace` 与 `mode: write | read-only`），通过 `dispatch.mjs prepare` 独占发布并登记 `prepared` 后再投递。单写者串行编号，禁止两项在途 `mode: write` 指向同一 `workspace`；只读盲审可共享同一只读候选目录。
2. **交接与执行**：共享文件时发送准确任务与回执路径；无法共享时由负责人经获准通道转交必要内容并按原始答复代录（正文首句注明来源与核实方式）。确认通道启动后转为 `running`。执行者严禁改写 `manifest.tsv`、`topic.md` 或他人编号。
3. **交回与核验**：先完成产物与实证，再提交同号 `reportNN.md`（不覆盖已有终稿）。负责人核对 5 项身份（`topic`/`dispatch_id`/`task_id`/`session_id`/`baseline`）、产物与停写状态后，通过 `dispatch.mjs transition` 裁决为 `accepted` 或 `rejected`。不符的迟到旧回执只留作线索，严禁覆盖新状态。
4. **中断恢复与收口**：中断后先运行 `dispatch.mjs check` 与 `dispatch.mjs status`，再按通道回查在途会话、真实进程与差异。未确认停写前禁止重复派写；已停写且未交终稿的旧尝试置 `cancelled`，新尝试以 `predecessor` 接管。本批次全部完成并确认资源释放后，将 `topic.md` 的 `status` 改为 `closed`。

仅派遣自身的运行原件按需放协调项目根 `temp/skills-hub/agents/<主题>/taskNN/<运行名>/`，不保存凭据或整段原始对话到持久记录。

## 确定性工具（`dispatch.mjs`）

在协调项目根用 Node.js 22.14+ 运行[派遣工具](../scripts/dispatch.mjs)。只读子命令严格零写入；写入子命令采用独占新建与同目录临时文件原子替换，逐级拒绝符号链接与越界路径。

```text
node .agents/skills/agents-dispatch/scripts/dispatch.mjs check <主题名>
node .agents/skills/agents-dispatch/scripts/dispatch.mjs status <主题名> [--team <团队名>] [--json]
node .agents/skills/agents-dispatch/scripts/dispatch.mjs next-id <主题名>
node .agents/skills/agents-dispatch/scripts/dispatch.mjs init <主题名>       # 从 stdin 读 topic.md
node .agents/skills/agents-dispatch/scripts/dispatch.mjs prepare <主题名>    # 从 stdin 读 taskNN.md
node .agents/skills/agents-dispatch/scripts/dispatch.mjs transition <主题名> <编号> <状态>
```

无 Node.js 环境时按本页规则手工编辑并逐项复查。工具检查通过不等于执行者已真实停写或业务验收通过，通道状态与实际产物仍须负责人核实。
