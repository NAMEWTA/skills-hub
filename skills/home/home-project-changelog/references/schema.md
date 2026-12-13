# 项目 JSON 数据契约

权威记录位于 Home 的 `.agents/skills-hub/home/website/changelogs/<repoId>.json`。每个文件可用[本地 JSON Schema](../assets/project-changelog.schema.json)按 Draft 2020-12 校验结构，写入工具还会检查范围语义。参见[含迁移区间和新任务区间的示例](../assets/project-changelog.example.json)。示例中的 OID 用于演示结构。

## 项目

| 字段 | 来源和用途 |
| --- | --- |
| `schemaVersion` | 必填，当前固定为 `1` |
| `repoId` | 必填，Home 登记的稳定项目 ID，须与文件名一致 |
| `initialization` | 必填，初始采集意图。含 `mode` 和 `base`。`mode` 为 `full-history`、`baseline` 或 `from`；`base` 在 `from` 模式为解析后的提交 OID，其余为 `null` |
| `lastSuccessfulRangeId` | 必填，最后一个成功区间的 ID，指向 `ranges` 的尾项 |
| `ranges` | 必填，自最早成功区间起顺序保存，至少一项。后续采集基于当前尾项 |
| `displayName` | 可选，源文件自带的备用展示名。用户指定的首选名称保存在 Home 的 `repos.json` 顶层 `projectNames`。 |
| `notes` | 可选，项目人工备注，内容为非空字符串数组，可保留多行 |

## 成功区间

| 字段 | 来源和用途 |
| --- | --- |
| `kind` | 必填，`full-history` 为初次全历史，`delta` 为有起点的增量，`baseline` 为初始基线，`rebaseline` 为明确重新建立的基线 |
| `rangeId` | 必填，工具按项目 ID、种类、来源、跟踪、初始化、前次区间、B/H 计算 SHA-256。修订任务时继续指向同一 Git 区间 |
| `sourceIdentity` | 必填，路由和 Git 共同核实的真实来源 |
| `tracking` | 必填，含 `kind` 和 `ref`。本地 `local-branch` 和远端 `remote-branch` 使用完整 `refs/heads/…`。远端分支还包含 `remote`。固定节点 `revision` 使用完整 OID 或 `refs/tags/…` |
| `initialization` | 必填，复用项目初始化意图，参与唯一范围计算 |
| `previousRangeId` | 必填，前一成功区间 ID，初次写入为 `null` |
| `from`、`to` | 必填，B/H 节点。节点含完整 `commit`、Git 提交者时间 `committedAt` 和实际观测时间 `observedAt`。全历史与基线的 `from` 为 `null` |
| `collectionAt` | 当次采集的 UTC 时间。多仓同一次执行共用此值，旧记录可省略。时间与补录或修订的写入时间分别记录。 |
| `freshness` | 必填，`local`、`remote-observed` 或 `remote-cache` |
| `displayDates` | 必填，按 `timezone` 换算的 `from`、`to`，格式为 `YYYY-MM-DD`。基线或部分旧全历史记录的 `from` 可为 `null` |
| `coverage` | 必填，实际采集为 `complete`，只建立基线为 `not-backfilled` |
| `stats` | 必填，含 `rangeCommitCount`、`totalCommitCountAtHead`、`linesAdded`、`linesDeleted`、`lineMetricScope`、`unavailable`。行统计口径固定为 `all-git-text-files`。累计或行数缺失时对应值为 `null`，`unavailable` 以原字段名记原因 |
| `generatedAt`、`savedAt` | 必填，分别记录候选生成和实际写入的 ISO 8601 时间 |
| `firstCommitAt` | 全历史写入时保存，所选 H 可达的最早根提交时间。迁入的旧区间可能缺少该字段 |
| `changeReason`、`previousSourceIdentity` | 变更跟踪引用或重建基线时保存实际理由和前一来源 |
| `ledger`、`legacy` | 二选一。正常写入和修订生成 `ledger`，迁移缺少逐项依据的旧区间使用 `legacy` |
| `notes` | 可选，区间人工备注，内容为非空字符串数组 |
| `revisionRequest` | 可选，工具写入的历史修订重试标识 |

## 任务与旧区间

`ledger.version` 固定为 `1`。`commitMonths` 以 `YYYY-MM` 为键，值为该月的唯一提交数，合计等于 `stats.rangeCommitCount`。计数使用每个 Git 提交的提交者时间和区间时区。基线使用空对象和空任务数组。

| `ledger.tasks[]` 字段 | 来源和用途 |
| --- | --- |
| `id` | 必填，创建时按项目、区间、类别、模块和任务文案派生的稳定标识，格式为 `task-<16位十六进制>`。人工润色可保留 ID |
| `category` | 必填，功能、修复、重构、优化或维护 |
| `area`、`text` | 必填，用户能识别的模块与可独立验证的单行描述。早期无模块任务用 `null` |
| `date` | 必填，完成提交的提交者时间按区间时区换算后的日期 |
| `markers` | 必填，可为空。现有标记为破坏性、安全、弃用、移除、回退 |
| `commits`、`deliveredBy` | 必填，区间内主要依据的完整提交 OID 列表和其中使任务成立的提交 |
| `relatedCommits` | 可选，属于 B 可达历史的关联 OID |
| `added` | 可选，仅功能类别使用，布尔值表示是否实际新增能力 |

`legacy.entries` 保留可确认的旧类别、描述和标记，每条含 `category`、`text`、`markers`。`legacy.added` 可选，明确记录过的新增数可保留，未知为 `null` 或省略。缺少证据时使用原区间展示，不推算任务日期、模块、提交月份和 OID。使用 `reopen` / `revise` 重新取证后可写入 `ledger`。

## 公开范围和写入校验

完整 JSON 用于 Home 内部取证和续写。网站按白名单投影项目、区间日期、统计、公开任务字段和备注。来源、Git 引用与 OID、完整时间和修订标识留在源文件。任务描述、模块和备注使用读者需要的文字，省去工单号、提交作者和内部 URL。

运行工具另行检查范围和游标链、OID、任务 ID 唯一性、任务日期所在的月份、计数合计、缺项原因、初始化和日期之间的关系。冻结和历史修订还会从实际 Git 核对提交集合和日期。人工修改任务文案时保留原 ID 和证据。内容更改会使较早冻结的写入快照失效。使用新的冻结或历史修订快照继续。

## 本机贡献明细

网站按需使用同级的 `website/contributions/<repoId>.json`。`schemaVersion: 1` 与项目 ID、起点 `start`、成功节点 `head`、区间 `rangeId` 和设置 `policy` 绑定。`rows` 每个提交一行，含 `oid`、原作者 `name` 和 `email`、提交者时间 `committedAt`、合并标记 `merge`、新增行 `additions`。允许公开 Git 标题时才采集 `subject`。`checksum` 为其余字段按序 JSON 序列化后的 SHA-256，用于发现损坏。

正规日志仍是采集游标和任务依据。本机明细可缺省，缺失时保留日志并标明贡献覆盖。显示身份由网站单独配置，不写回 Git 和任务。多条任务可引用同一提交，贡献按每仓唯一提交计算。详见[贡献明细工具](tools.md#贡献明细)。
