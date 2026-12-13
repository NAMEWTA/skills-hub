# 项目变更日志工具

使用 Node.js 22.14+ 执行 `scripts/changelog.mjs`。以下示例从技能目录运行，`HOME_ROOT` 替换为已核实的 Home 根。需要保存运行原件时，在 Home 根下的 `temp/skills-hub/home/` 新建本次工作目录，用它的绝对路径替换 `TMP_DIR`。命令返回 JSON，错误带 `code`，退出码为 2。`--output` 创建新的临时文件。CLI 参数可用各命令的 `--help` 核对。

## 查看

`show --repo` 和 `recover --repo` 接受稳定 ID、`repos.json` 的首选名称和登记别名。重名时使用候选 ID。查看直接返回对应分仓 JSON 的原始内容。更名由 `home-setup` 在 `projectNames` 中保存，后续采集沿用原有文件和成功游标。

~~~sh
node scripts/changelog.mjs show --home HOME_ROOT
node scripts/changelog.mjs show --home HOME_ROOT --repo project-a
node scripts/changelog.mjs show --home HOME_ROOT --repo "结算平台"
~~~

省略 ID 时返回 `{"projects":["project-a"]}`。指定 ID 时校验并输出目标项目 JSON 的原字节。查看无需登记、Git 或网络。

## 只读数据边界

按已登记项目生成目录或跨仓视图时，先取 Home 登记的稳定 `repo.id`，再读取 `.agents/skills-hub/home/website/changelogs/<repoId>.json`。解除登记后日志可以留在磁盘，因此 `show` 列出的集合可能比当前登记多。网站只展示有成功日志、符合公开范围的项目，已声明的子模块和 `projectIds` 显式选取的日志存档也可纳入。

网站从 `ranges[].ledger` 读取结构化任务、日期、模块和月份提交数，按白名单投影公开字段。[数据契约](schema.md)说明公开字段、内部证据和 `legacy` 的展示口径。人工备注可写入项目或区间的 `notes`。

## 冻结和批量取证

先运行同仓安装的 `home-route`，例如 `node .agents/skills/home-route/scripts/route.mjs --home HOME_ROOT --repo project-a --branch-only`。将对应项目的 JSON 保存为 UTF-8。使用 `--group` 时逐个取 `results` 内的成功对象。仅安装本技能时，可以提供同等现场证据，包括 `status: "resolved"`、`repoId`、`homeRoot`、`actualCheckout`、`commonDir`、`executionHost`、`observedAt`、`identityEvidence` 及 `effectiveFetchUrls`。本地独有的 `identityEvidence` 使用 `type: "local-only"` 和相同 `commonDir`。远端来源使用 `type: "remote"`、`primaryRemote` 和已核实的 `expected.kind`/`expected.identity`，并提供实际 `effectiveFetchUrls` 的 `name`/`url`。工具回读真实 Git 位置和有效 fetch 地址。单有项目名或旧回执不足以建立本次身份。

~~~sh
node scripts/changelog.mjs freeze --home HOME_ROOT --route TMP_DIR/route.json --output TMP_DIR/frozen.json
node scripts/changelog.mjs snapshot --home HOME_ROOT --frozen TMP_DIR/frozen.json --output TMP_DIR/snapshot.json
node scripts/changelog.mjs evidence --snapshot TMP_DIR/snapshot.json --offset 0 --limit 25 --output TMP_DIR/batch-0.json
node scripts/changelog.mjs evidence --snapshot TMP_DIR/snapshot.json --commit FULL_OID --patch
~~~

`snapshot` 使用同一冻结节点并记录预期项目修订。`no-changes` 时报告零增量。`ready` 时按 `nextOffset` 读取全部提交。需要查看区间之前相关的提交时使用 `--related FULL_OID --patch`，该节点必须属于起点历史。每条证据包括作者和提交时间、主题、正文、父节点及按父节点核对的文件变化。单次补丁以一个提交为单位。

用 `freeze --selection TMP_DIR/selection.json` 提供需要覆盖的选择。

| 字段 | 值与条件 |
| --- | --- |
| `mode` | 首次的 `full-history`、`from` 或 `baseline`，缺省为完整历史 |
| `base` | `from` 的完整提交 OID 或 `refs/tags/…` |
| `tracking` | `{kind:"remote-branch",remote:"主远端名",ref:"refs/heads/分支"}`、`{kind:"local-branch",ref:"refs/heads/分支"}` 或 `{kind:"revision",ref:"完整OID或refs/tags/…"}` |
| `timezone` | Home 的 IANA 时区。缺省沿用上次记录，首次使用当前执行机时区 |
| `collectionAt` | 同一次多仓采集共用的 UTC 时间，格式如 `2026-12-03T07:00:00.000Z`。单仓省略时采用本次 Git 节点的观测时间。 |
| `offline` | `true` 时使用已保存同源引用对应的现有远端跟踪缓存 |
| `completeHistory` | `true` 时允许联网获取完整历史，目标仍为本次已观察的 H |
| `changeReason` | 同仓跟踪引用发生明确变化时，记实际决定 |
| `rebaselineReason` | 已初始化项目按明确意图重建基线并记录前一来源，必要时给出新跟踪引用 |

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

条目用 `area` 指明业务模块。有多个主要提交时填写其中一个 `deliveredBy`。单证据直接采用该提交。早期无模块的候选可读取，缺少显式完成节点时采用首个主要提交，修订时逐项核实。可加 `markers`、`relatedCommits` 和功能的 `added` 布尔值。已有源文件的 `displayName` 可作为网站的备用名称。`batches` 记录实际完成的取证覆盖。工具按最终任务统计分类，同一区间拒绝重复的类别、模块和正文。有提交且条目为空时写 `noSignificantChanges: true`。基线可以省略候选。

~~~sh
node scripts/changelog.mjs apply --home HOME_ROOT --snapshot TMP_DIR/snapshot.json --candidate TMP_DIR/candidate.json
~~~

## 修订成功区间

~~~sh
node scripts/changelog.mjs reopen --home HOME_ROOT --route TMP_DIR/route.json --range RANGE_ID --output TMP_DIR/review.json
node scripts/changelog.mjs evidence --snapshot TMP_DIR/review.json --commit FULL_OID --patch
node scripts/changelog.mjs revise --home HOME_ROOT --snapshot TMP_DIR/review.json --candidate TMP_DIR/candidate.json
~~~

历史修订按 `rangeId` 定位，使用已确认的 Git 节点。可复用与原区间一致的批次证据。一次成功修订替换指定区间的任务，保留其他成功区间、观测节点和人工备注。一批项目完成后统一刷新网站。

## 写入与恢复

`apply` 和 `revise` 在锁外核实冻结范围与候选，随后获取本项目短锁，复查快照修订和实际字节。临时文件完整写入并同步到磁盘后，首次以不可覆盖的方式创建正式 JSON，续写以原子替换生效。工具最后回读旧版或新版完整项目文件。

~~~sh
node scripts/changelog.mjs recover --home HOME_ROOT --repo project-a
~~~

| 现场 | 操作 |
| --- | --- |
| 项目文件可读 | `recover` 返回 `no-pending` 和最后成功区间。按现有游标续写 |
| 项目文件缺失 | `recover` 返回 `missing`。曾保存过日志时先从可信副本恢复 |
| 原子替换前或后的中断 | 查看实际项目文件。相同已保存范围返回 `already-saved`，未保存时重试当前快照 |
| JSON 格式或区间链无效 | 保留原件，从可信副本恢复 |
| `LOCK_BUSY` 或 `lockPresent: true` | 从写入报错或 `.<repoId>.lock` 核对主机、PID 和运行。确认运行已结束且原锁仍在时清理该锁，再查项目 JSON |
| 内容被人工编辑或其他运行抢先保存 | 重新读取实际项目 JSON，按新边界生成 |

锁按项目隔离。不同 Home 克隆先协调并合入最新 JSON。人工编辑宜在同项目写入结束后进行。崩溃遗留的隐藏临时文件可在核实原运行已结束后清理，正式日志以目标 JSON 为准。

## 一次性迁移

~~~sh
node scripts/migrate.mjs --home HOME_ROOT
node scripts/migrate.mjs --home HOME_ROOT --apply
~~~

先查看默认预检结果，再按实际范围应用迁移。迁移读取旧的 `.agents/skills-hub/home/changelogs/state.json` 与对应 Markdown，映射至每仓 JSON。已完成项目可重复核对。预检与应用保留原件，遇到不一致资料时依据原文件和迁移结果核查。

## 贡献明细

启用了新版 Home 展示站，先从 Home 根运行 `node .agents/skills-hub/home/website/scripts/site.mjs sources`，只采集展示范围内已核实路线且已成功保存日志的项目。显式运行 `home-website` 的 `activate` 会完成这一步。单独更新日志时，也可用同一次核实的路由在本技能目录运行以下命令。

~~~sh
node scripts/changelog.mjs contributions --home HOME_ROOT --route TMP_DIR/route.json
~~~

- 工具核对登记绑定，读取最新成功节点和该仓的统计设置。首次覆盖最近一次基线或指定起点之后的范围。后续只采集新增提交。回执 `count` 是已覆盖的提交数，`collected` 是此次实际读取的条数，复用时为零。
- `website/contributions/<repoId>.json` 是可从本地 Git 重建的明细。没有 Git 对象时先恢复相应来源。校验失败时保留原件，核对来源后可在上述命令后加 `--rebuild`。若文件、配置或日志在写入前改变，按新输入重新执行。
- 历史起点、路径排除、标题公开设置或 Git 文本属性变化会触发重算。合并提交计一次，新增行记零。二进制、子模块指针和被排除路径不计行数。本机 `info/attributes` 干预文本判定时行数留空。批次完成后刷新网站，保留正式日志的区间统计。
