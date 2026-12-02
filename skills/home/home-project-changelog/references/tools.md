# 项目变更日志工具

使用 Node.js 22.14+ 执行 `scripts/changelog.mjs`。以下示例从技能目录运行，`HOME_ROOT` 替换为已核实的 Home 根。`TMP_DIR` 使用会话临时目录。命令返回 JSON，错误带 `code`，退出码为 2。`--output` 创建新的临时文件。CLI 参数可用各命令的 `--help` 核对。

## 查看

~~~sh
node scripts/changelog.mjs show --home HOME_ROOT
node scripts/changelog.mjs show --home HOME_ROOT --repo project-a
~~~

不传 ID 时列出已有的普通 Markdown 项目 ID。传入时按字节读取目标正文。此路径无需状态、登记、Git 或连接。

## 只读数据边界

按已登记项目生成目录或跨仓视图时，先取 Home 登记的稳定 `repo.id`，再读取 `changelogs/<repo-id>.md`。解除登记后正文可以继续留在磁盘，因此 `show` 枚举出的文件集合可能比当前登记多。没有 Markdown 的登记项目仍可进入目录。

Markdown 含日期区间、提交统计、说明、任务日期和模块。新写入的区间以 `state.json` 的 `projects[id].ranges[].ledger` 保存规范化任务，与 Markdown 一同确认。每个任务有公开键 `id`、`category`、`area`、`date`、`text` 和 `markers`，内部保留完成提交 `deliveredBy`、主要提交 `commits` 与可选的历史关联。区间的 `ledger.commitMonths` 按每个唯一提交在 Home 时区的提交者月份计数。采集日期和任务日期分别使用。[区间日期与统计](git-ranges.md#区间日期) · [正文和标记](writing.md)

网站按白名单输出公开字段。没有 `ledger` 的旧区间仍可按 Markdown 类别和区间统计读取，使用原观测范围；逐条日期未知。调整任务或为历史数据补日期时，使用下面的历史修订命令。人工补记可以写在分类任务清单之外。

## 冻结和批量取证

先运行同仓安装的 `home-route`，例如 `node .agents/skills/home-route/scripts/route.mjs --home HOME_ROOT --repo project-a --branch-only`。将对应项目的 JSON 保存为 UTF-8。使用 `--group` 时逐个取 `results` 内的成功对象。仅安装本技能时，可以提供同等现场证据，包括 `status: "resolved"`、`repoId`、`homeRoot`、`actualCheckout`、`commonDir`、`executionHost`、`observedAt`、`identityEvidence` 及 `effectiveFetchUrls`。本地独有的 `identityEvidence` 使用 `type: "local-only"` 和相同 `commonDir`。远端来源使用 `type: "remote"`、`primaryRemote` 和已核实的 `expected.kind`/`expected.identity`，并提供实际 `effectiveFetchUrls` 的 `name`/`url`。工具回读真实 Git 位置和有效 fetch 地址。单有项目名或旧回执不足以建立本次身份。

~~~sh
node scripts/changelog.mjs freeze --home HOME_ROOT --route TMP_DIR/route.json --output TMP_DIR/frozen.json
node scripts/changelog.mjs snapshot --home HOME_ROOT --frozen TMP_DIR/frozen.json --output TMP_DIR/snapshot.json
node scripts/changelog.mjs evidence --snapshot TMP_DIR/snapshot.json --offset 0 --limit 25 --output TMP_DIR/batch-0.json
node scripts/changelog.mjs evidence --snapshot TMP_DIR/snapshot.json --commit FULL_OID --patch
~~~

`snapshot` 使用同一冻结节点并记录预期项目修订和 Markdown 字节摘要。`no-changes` 时报告零增量。`ready` 时按 `nextOffset` 读取全部提交。需要查看区间之前相关的提交时使用 `--related FULL_OID --patch`，该节点必须属于起点历史。每条证据包括作者和提交时间、主题、正文、父节点及按父节点核对的文件变化。单次补丁以一个提交为单位。

用 `freeze --selection TMP_DIR/selection.json` 提供需要覆盖的选择。

| 字段 | 值与条件 |
| --- | --- |
| `mode` | 首次的 `full-history`、`from` 或 `baseline`，缺省为完整历史 |
| `base` | `from` 的完整提交 OID 或 `refs/tags/…` |
| `tracking` | `{kind:"remote-branch",remote:"主远端名",ref:"refs/heads/分支"}`、`{kind:"local-branch",ref:"refs/heads/分支"}` 或 `{kind:"revision",ref:"完整OID或refs/tags/…"}` |
| `timezone` | Home 的 IANA 时区。缺省沿用上次记录，首次使用当前执行机时区 |
| `offline` | `true` 时使用已保存同源引用对应的现有远端跟踪缓存 |
| `completeHistory` | `true` 时允许联网获取完整历史，目标仍为本次已观察的 H |
| `changeReason` | 同仓跟踪引用发生明确变化时，记实际决定 |
| `rebaselineReason` | 已初始化项目按明确意图重建基线并记录前一来源，必要时给出新跟踪引用 |
| `adoptExisting` | 成功状态缺失而已有 Markdown 时，按明确意图以 `baseline` 或 `from` 接管并保留正文 |

## 候选与应用

按 [切片方法](writing.md) 写候选。用完整 OID 替换下面的内部占位值，`rangeId` 从 snapshot 读取。

~~~json
{
  "repoId": "project-a",
  "rangeId": "<snapshot.record.rangeId>",
  "batches": [["<完整提交 OID>"]],
  "entries": [
    {"category":"修复","area":"项目设置","text":"重新打开项目后恢复已选分支","commits":["<完整提交 OID>"]}
  ]
}
~~~

条目用 `area` 指明业务模块。有多个主要提交时填写其中一个 `deliveredBy`。单证据直接采用该提交。早期无模块的候选可读取，缺少显式完成节点时采用首个主要提交；修订时逐项核实。可加 `markers`、`relatedCommits` 和功能的 `added` 布尔值。可选 `displayName` 用于新文件标题。`batches` 记录实际完成的取证覆盖。工具按最终任务统计分类，同一区间拒绝重复的类别、模块和正文。有提交且条目为空时写 `noSignificantChanges: true`。基线可以省略候选。

~~~sh
node scripts/changelog.mjs apply --home HOME_ROOT --snapshot TMP_DIR/snapshot.json --candidate TMP_DIR/candidate.json
~~~

## 修订成功区间

~~~sh
node scripts/changelog.mjs reopen --home HOME_ROOT --route TMP_DIR/route.json --range RANGE_ID --output TMP_DIR/review.json
node scripts/changelog.mjs evidence --snapshot TMP_DIR/review.json --commit FULL_OID --patch
node scripts/changelog.mjs revise --home HOME_ROOT --snapshot TMP_DIR/review.json --candidate TMP_DIR/candidate.json
~~~

历史修订使用已确认的 Git 节点。可复用与本次区间一致的批次证据。对照实际 Markdown 核查原段定位，遇到重复日期、并发或正文与统计不符时按报错回读。一次成功修订替换指定区间的任务和分类行，保留其他成功区间、观测节点和人工补记。一批项目完成后统一刷新网站。

## 写入与恢复

`apply` 锁外复核冻结范围、统计、候选和正文。随后获取 Home 全局短锁，重读本项目修订与实际文档。先写 state.json 的 pending，再原子替换 Markdown，最后确认成功 JSON 并回读。任何发生在 pending 或正式文件写入之后的失败都以实际磁盘状态为准。

成功 JSON `formatVersion: 1` 按项目保存 `initialization`、`lastSuccessfulRangeId` 和 `ranges`。记录包含 `kind`、来源、跟踪引用、前一范围、`from`、`to`、`freshness`、`displayDates` 和 `stats`。节点包含 commit OID、Git 原始 `committedAt` 与 `observedAt`。新建全历史记录还保存 `firstCommitAt`。已有成功记录沿旧游标接续。`generatedAt` 在接受候选时记录，`savedAt` 在最终确认时记录。范围 ID 使用稳定项目、来源、前一范围、种类、引用、初始化与节点。pending 另有 `transactionId`、预期项目修订与 before/after 的存在位和文件 SHA-256。文档摘要按原始字节计算。

~~~sh
node scripts/changelog.mjs recover --home HOME_ROOT --repo project-a
~~~

| 现场 | 操作 |
| --- | --- |
| 正文等于 beforeDocument | 清除 pending，从旧成功节点重新生成 |
| 正文等于 afterDocument | 仅确认 JSON，随后从新成功节点续写 |
| 正文与两者均不同 | 保留现场，由用户核对编辑或备份后恢复 |
| 成功记录已确认 | 同候选回读 `already-saved`。正常同节点重跑回读 `no-changes` |
| 已有成功状态但正文丢失 | 从可信 Git 或备份恢复真实 Markdown，再继续 |
| JSON 不能解析、版本或记录无效 | 保留原件，从可信副本恢复状态。Markdown 日期不足以判断游标 |
| `LOCK_BUSY` | 核对锁中主机、PID 和运行。运行已结束且确认同一锁仍在时，清理由崩溃留下的 `.state.lock`，再恢复该项目 |
| 人工编辑或其他运行抢先保存 | 重新读取实际正文和项目状态，按新边界生成 |

锁协调同一 Home 的写入者。不同克隆先协调并合入最新状态。正式替换前再次检查实际字节。临时文件和锁沿用 Home Git 忽略规则。
