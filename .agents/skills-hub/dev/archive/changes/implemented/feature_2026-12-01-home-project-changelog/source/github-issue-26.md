# GitHub Issue #26

- 仓库 `NAMEWTA/skills-hub`
- 来源 https://github.com/NAMEWTA/skills-hub/issues/26
- 标题 feat(home): 新增 home-project-changelog，按 Git 提交区间维护 Home 统一项目变更日志
- 作者 @NAMEWTA
- 创建时间 2026-12-01T10:21:34Z
- 正文版本 2026-12-01T11:26:31Z
- 采集于 2026-12-01。GitHub 返回开放状态和零条评论，正文链接的研究及代码依据见原文第 15 节。

---

## 1. 目标与本次交付

> 本正文已按用户 2026-12-01 补充要求统一修订：节点与日期状态使用一个独立 JSON；项目 Markdown 只展示日期、统计和分类条目，不显示哈希或逐条提交链接。两文件恢复与验收同步采用此版本。

新增 Home domain 技能 **`home-project-changelog`**，从 Home 已登记项目的 Git 历史中提炼可读变更，并统一持久化到：

~~~text
.agents/home/changelogs/<project_name>.md
.agents/home/changelogs/state.json
~~~

这里的 `project_name` 使用现有登记的稳定 `repo.id`，例如 `skills-hub.md`、`cde-agent.md`。展示名称可以沿用项目称呼，文件身份不随 alias 或本机目录名变化。

每次生成，以该项目**上一次成功保存日志的提交节点 B**为起点，以**本次实际核验并冻结的目标提交节点 H**为终点，形成 `B..H` 的增量记录。每项目一个展示 Markdown；统一 `state.json` 按项目保存独立进度、节点及完整日期时间。B/H 是内部区间表示，不进入展示日志。多个项目统一位于 Home，便于查看和跨会话接续。

- 用户草案名称为 `home-project-changlog`，实现统一使用标准拼写 `home-project-changelog`；不创建两份同义技能或兼容包装。
- 本 Issue 是调研后的**可认领实施方案**，新增能力尚未实现。规格、实施清单和验收以本正文为准；实施时按仓库规范关联或建立 Change，将本 Issue 与必要讨论保存到其 `source/`。
- 目标是已提交代码的变化摘要。Git 提交、合入、发布、部署和验证是不同事实；没有相应证据，不把“已提交”写成“已上线”或“测试已通过”。
- 本任务不依赖项目自己的 `CHANGELOG.md`，不要求项目有版本号、tag、Release 或 PR。
- 统一 Home 日志不改写任何项目自己的 changelog，也不负责改版本、打 tag、发 Release、自动 commit/push 或后台定时执行。

## 2. 已核验的仓库现状

调研日期：**2026-12-01**。本仓代码基线：`main@d7d804dbf1434d761cf7b9326ff859003cb8bf77`，`package.json` 版本 **0.1.45**。[B1] [B2]

以下是当前事实，不是拟新增接口：

| 当前对象 | 已有能力与本次关系 |
| --- | --- |
| `home-setup` | 管理 `repos.json`、`local.json`、配置、派遣方式和 team。复用其登记，不维护第二份项目清单。[B3] |
| 登记 v2 | 有稳定 `id`、`remotes`、`primaryRemote`、`localPath`、可选 `activeBranch`。`activeBranch` 是上次核实的本地检出分支，**不是远端默认分支，也不是 changelog 跟踪配置**。[B4] |
| `home-route` | 解析实际 checkout、Git root/common dir、worktree、HEAD/branch/dirty，并核验主 remote 的实际 fetch 身份。当前输出 `contextRead: false`，不 fetch，也不证明远端最新状态。[B5] [B6] |
| `home-workflow` / `home-tasks` | 负责已有派遣方式、直接业务任务、回执、占用与验收；任务和 Agent/session 不是一对一关系。[B7] |
| `home-history` | 保存有价值的事件、当时理由和接续线索，不是 Git 区间日志 owner。[B8] |
| `home-knowledge` | 保存当前可复用管理结论和来源，不负责维护每次 Git 增量游标。[B9] |
| Home Git 范围 | `git.mjs` 已放行 `.agents/` 正式资料，未排除 `changelogs/*.md` 或 `changelogs/state.json`；无需扩宽白名单。但 `requiredSkills` 当前显式列出九个 Home 技能，完整 Home 基线需同步。[B10] |
| `home-doctor` | `owner(relative)` 尚未识别 `changelogs/`，目前会落到默认 `home-setup`；新增能力需将 Markdown 与状态 JSON 都归给正确 owner。[B11] |
| Home 入口 | `scripts/persistence/home.md` 是首次创建模板；安装器对已有 Home AGENTS 使用 create-only，升级不能覆盖用户入口。[B12] [B13] |
| 技能包规范 | 自有技能中文、frontmatter 仅 `name`/`description`，资源与脚本导入留在单包；执行工具使用 JavaScript / Node.js 22.14+。[B14] |

已按 `home`、`changelog`、`home-project` 等检查已有 Issue。现有 [#2](https://github.com/NAMEWTA/skills-hub/issues/2)、[#20](https://github.com/NAMEWTA/skills-hub/issues/20)、[#21](https://github.com/NAMEWTA/skills-hub/issues/21) 提供 Home 与登记背景，本项应独立描述，不把已完成的登记或派遣体系重新立项。最终以实施时最新代码核对差异。[B15]

## 3. 外部调研与明确取舍

### 3.1 Changelog 的表达与组织

| 一手来源 | 核验结果 | 本项采用 | 需要适配或不采用 |
| --- | --- | --- | --- |
| Pi coding-agent 的真实 changelog、仓库 AGENTS | 当前仓库为 `earendil-works/pi`，旧 `badlogic/pi-mono` 地址已重定向。已读取固定提交 `7a534dd19c631df1e8788f807d61423406e9aa50` 的文件；条目描述具体行为与修复场景，附 Issue/PR，按类型归并；AGENTS 要求同小节合并、已发布段保持稳定。[R1] [R2] | 面向结果写条目；同类合并、空类不输出；证据在内部可追溯，展示不附逐条链接；历史记录稳定 | Pi 的版本/Unreleased、main-only 和包发布流程不直接照搬；Home 按采集区间记录，可显式跟踪其他分支 |
| Keep a Changelog 1.1.0 | 强调有意义的变化、类型归并、倒序阅读；原始提交日志含噪声，多个 commit 可以共同形成一个变更项。[R3] | 一项结果一条，最新区间在前；明确破坏性变化、弃用、移除 | 不声称本日志完整符合其版本发布格式，不伪造版本或发布日期 |
| Conventional Commits 1.0.0 | `feat`、`fix`、`!`/`BREAKING CHANGE` 能提供分类线索，其他类型可扩展。[R4] | 解析标题、scope、正文和 footer，辅助分类和风险标识 | 不要求历史提交全部规范；不规范提交仍要处理；不凭类型自动算版本 |
| git-cliff | 支持显式提交区间、分组、模板、结构化 context；可包含非 Conventional Commits。[R5] [R6] [R7] | 借鉴“采集、归并、渲染”的分层，以及分类模板 | 不强制安装新二进制；不复制会过滤不规范提交或无条件忽略 revert 的配置；`split_commits` 拆的是提交消息行，不是本需求的区间切片；不把多个项目混成一个提交流 |
| GitHub 自动 release notes / release-please | 前者提供 merged PR 分类与链接，后者围绕 release PR、版本与发布维护 changelog。[R8] [R9] | 已可访问的 PR 信息可补充解释与内部核验，不渲染逐条证据链接 | 直接提交和无 PR 仓库同样要覆盖；不依赖发版流程，不改项目的 release 配置 |

git-cliff 的固定模板参照：`863f6d922f52bb665db5bf680289a6fb727caa5e/examples/keepachangelog.toml`。[R7] 采用方法、复用代码和复制模板须分别说明；实际复制内容时按原许可维护本仓来源与第三方声明。

### 3.2 Claude / OpenAI / Grok 与 Home 方法

| 来源 | 可采用的方法 | 对实现的约束 |
| --- | --- | --- |
| Matt Pocock Home Repo Pattern | Home 保存共享指令、技能和文档，并指向独立项目。[R10] | 日志属于 Home，Git 源码与项目知识保持项目归属 |
| Claude Skills / Agent Teams | 主入口与按需支持资料分层；子任务有独立上下文；团队文档要求避免多人编辑同一文件。[R11] [R12] | 委派必须给清楚 repo、SHA、范围和输出；正式文件由主 Agent 写入，共享 JSON 短事务串行；团队能力不是必需前提 |
| Anthropic 多 Agent 与上下文工程 | 主 Agent 分工、worker 返回有边界的结果；按需取证与外部笔记帮助跨上下文接续。[R13] [R14] | 按项目并行，主 Agent 统一验收；不每次加载全部项目全历史 |
| OpenAI Skills | 渐进披露、明确触发，指令式技能为默认，必要时加辅助脚本。[R15] | 一个技能加少量确定性工具即可，不建设独立 Agent runtime |
| Grok Build Skills / Subagents | 支持技能与独立子会话；不同子 Agent 的工具能力不同，例如 Terminal UI 的 explore 没有 shell。[R16] [R17] | 不能从“支持 agent”推导出“必然可读本地 Git”；先核对真实能力，必要时主 Agent 提供冻结证据 |

在本次核验的一手资料中，未发现可直接照搬的“已登记项目 + 上次成功 SHA + Home 统一增量日志”完整规范。**下文的游标、区间、写入与失败规则是针对本项目的设计决定**，不是任何厂商已经提供的现成功能。宿主、工具、模型由用户已有配置决定。

## 4. 技能范围与调用方式

### 4.1 触发

以下自然语言均应进入该技能：

- “更新所有已登记项目的 changelog。”
- “整理 skills-hub 和 cde-agent 自上次记录以来的变化。”
- “查看 huhu 最近一次增量日志。”——只读，不采集、不推进游标。
- “首次从这个 tag/commit 开始整理项目 A。”——明确起点初始化。
- “项目 A 只建立今天这个节点作为基线，以后再增量记录。”——显式只建基线。
- “允许按现有 team 分项目并行生成。”——使用已有派遣方式。

默认生成范围为全部已登记项目；用户指定 ID、别名或分组时只处理该范围。沿用现有精确 ID 优先、歧义返回候选的规则，不遍历磁盘猜项目。`intent: reference` 不妨碍只读 Git 汇总，也不授予修改目标项目的权限。

“查看日志”与“更新日志”必须分开：纯查看直接读 Home 文件，即使项目 checkout 或网络不可达也能查看既有结果。单次调用不创建定时任务、webhook 或 daemon。

### 4.2 唯一 owner

新增 owner：`home-project-changelog`，负责 Git 区间、证据覆盖、分类摘要、项目 Markdown、统一状态 JSON、成功游标和相关诊断。

它只读取其他 owner 的权威资料：

- 登记与本机路径：`home-setup`。
- 路径和仓库身份：`home-route`。
- 派遣方法、team、资源与直接任务：现有 Home 配置、`home-workflow` / `home-tasks`。
- 本次行为涉及项目规则时，读取实际目标项目的适用 `AGENTS.md` 等入口。

不把 `lastChangelogSha`、agent 状态或统计塞入 `repos.json` / `local.json`；`state.json` 只承载本技能的区间与恢复状态，不另建项目登记表、session map 或数据库。历史事件、任务状态和现行知识不自动复制一份 changelog 正文。

### 4.3 解决当前 Home 边界的一处冲突

当前 routing/delegation 文档倾向于要求项目内部调查交当地 Agent，不能仅在新技能里写串行回退而留下冲突。

本次同步明确一个有限职责：

> 已授权的 changelog Git 证据采集，可由当前 Agent 按项目顺序执行，也可按已有方式派遣。执行者先核对目标规则、真实 cwd、登记身份和冻结的 SHA，只读取本区间必要的 Git 元数据、差异与佐证；产物写入 Home。此规则不扩大为 Home 全量扫描、复制项目内部知识或代替项目开发流程。

没有派遣能力但能合法获取完整 Git 证据时，串行完成。项目本身存在具体访问限制时照常遵守并报告该项目缺口；技能指令不创造系统权限或只读沙箱。

## 5. 数据位置：一个状态 JSON 与各项目展示 Markdown

### 5.1 持久化分工

按用户 2026-12-01 的补充要求，采用以下唯一正式位置：

~~~text
.agents/home/changelogs/state.json
.agents/home/changelogs/<repo-id>.md
~~~

| 文件 | 职责 |
| --- | --- |
| `state.json` | Home 统一的内部状态真源，以 `projects[repo.id]` 保存各项目的来源、上次/本次提交节点及日期、完整时间、成功区间、统计和必要恢复信息 |
| `<repo-id>.md` | 对外可读的项目变更日志，仅展示日期、区间总统计和精简分类条目 |

只使用一个统一状态 JSON，不为每个项目再生成独立状态 JSON。各项目在其中拥有独立进度，不能把某个项目成功当作所有项目完成。

生成的 Markdown **不包含 Git SHA、B..H、rangeId、机器状态块、隐藏 HTML 注释、逐条 commit/PR/Issue 证据链接或 compare 链接**。完整时间与节点细节仅进入 JSON；Markdown 的时间展示限定为日期。此展示约束针对技能生成的项目日志，不影响本 Issue 中供开发复核的源码与研究引用。

两种正式文件都属于 Home 可持久化资料；JSON 不放 temp，也不从 Markdown 反推或重建游标。源项目自己的 changelog 保持独立。

- 项目文件名使用现有登记的稳定 ID；alias、显示名和本机路径不能直接拼接文件名。
- 同名不同 host/owner/fork 保持各自登记身份；移动本机 checkout 或修改 alias 不新建日志。
- repo ID 变更时按明确迁移意图同时处理 JSON 项目键和 Markdown 路径，不猜测覆盖。
- 解除登记不自动删除已有状态和历史日志；删除按实际请求处理。
- 初版不再增加另一个持久汇总索引。查看全部可枚举 Markdown；运行结果以项目状态表返回。

### 5.2 JSON 的最小结构与日期

以下为结构示例，数字、日期和占位内容不代表真实项目结果。成功区间数组仅展示一条记录；此前记录按实际历史保留。

~~~json
{
  "formatVersion": 1,
  "projects": {
    "project-a": {
      "initialization": {
        "mode": "full-history",
        "base": null
      },
      "lastSuccessfulRangeId": "<最近成功记录的稳定标识>",
      "ranges": [
        {
          "rangeId": "<最近成功记录的稳定标识>",
          "kind": "delta",
          "sourceIdentity": "https://git.example.invalid/team/project-a.git",
          "tracking": {
            "kind": "remote-branch",
            "remote": "origin",
            "ref": "refs/heads/main"
          },
          "from": {
            "commit": "<上次成功节点完整 OID>",
            "committedAt": "<该 Git 节点的原始提交时间>",
            "observedAt": "<上次成功范围的来源观测时间>"
          },
          "to": {
            "commit": "<本次冻结节点完整 OID>",
            "committedAt": "<该 Git 节点的原始提交时间>",
            "observedAt": "<本次来源观测时间>"
          },
          "generatedAt": "<本次生成时间>",
          "savedAt": "<最终成功保存时间>",
          "displayDates": {
            "from": "2026-11-28",
            "to": "2026-12-01",
            "timezone": "Asia/Taipei"
          },
          "coverage": "complete",
          "stats": {
            "totalCommitCountAtHead": 1248,
            "rangeCommitCount": 36,
            "linesAdded": 1250,
            "linesDeleted": 430,
            "lineMetricScope": "all-git-text-files"
          }
        }
      ]
    }
  }
}
~~~

必要约定：

1. `lastSuccessfulRangeId` 引用该项目恰好一条成功记录，下一次起点从其 `to.commit` 读取。节点日期、Git 原始提交时间、来源观测时间和实际保存时间在 JSON 中分别保存，不使用文件 mtime 代替。
2. `committedAt` 保存 Git commit 的 committer 时间及原始时区；其他完整时间采用带时区的 ISO 8601。展示日期按 Home 已有时区转换；示例里的 Asia/Taipei 不是所有用户的固定默认。
3. 普通增量的展示日期从上次成功范围的观测日期至本次冻结终点的观测日期；首次整理用“首次整理至 YYYY-MM-DD”。这表示采集窗口，不能冒充其中全部 commit 的创建日期，更不能作为筛选依据。
4. 完整 OID 保留在 JSON，供准确增量定位；不硬编码只接受 40 位 SHA-1。仓库身份不含凭据或机器私有绝对路径。
5. `rangeId` 由记录种类、稳定项目/来源身份、跟踪引用、初始化范围和起止 OID 确定，不使用显示日期、模型或 worker 名。日期相同不代表同一区间。
6. `kind` 仅需 `delta`、`full-history`、`baseline`、`rebaseline`。delta 有 from/to 且满足祖先关系；full-history 的 from=null 且覆盖 reachable(H)；baseline/rebaseline 的 from=null、coverage=not-backfilled，明示历史未回填。rebaseline 另保留前一 rangeId/来源与明确变更理由。
7. 各成功范围保留轻量元数据和统计，方便把过去的日期日志对应回真实 Git 区间。无需保存原始提交全集或将全部 Markdown 正文复制到 JSON。
8. 摘要取证在内部候选结构核验；持久 JSON 至少保留可重取的完整区间，必要回退/迁移关联可保存为内部引用。最终 Markdown 不渲染这些证据。
9. 未取得的可选统计以 null 和明确原因保存，展示“未取得”，不能以 0 代替。区间提交集合不完整仍阻止正常成功，不降级成猜测。
10. 成功状态与正在写入的意图分开。正常项目没有 pending；更新中需要的 `projects[id].pending` 见第 9 节。

无 remote 的本地仓库继续以稳定登记 ID 和现场核实的仓库关系定位；无法证明与旧记录同源时暂停续写。

### 5.3 缺失、损坏与人工内容

- Markdown 没有机器状态块是正常格式，不能因此报错。
- JSON 未知版本、无法解析、含冲突标记，或 rangeId 引用/记录种类不一致时，保留现场并诊断；不从 Markdown 日期、标题或 mtime 猜 SHA。
- JSON 缺失而 Markdown 已存在时，不能当作全新项目直接覆盖或自动回填全历史；按明确接管/恢复决定保留原文，建立真实边界。
- JSON 已有成功记录但 Markdown 丢失时，保留进度并报告展示文件缺失，不静默重置游标。重建或恢复由明确请求决定。
- 没有 pending 时，用户可编辑既有 Markdown；下一轮以当时实际内容作为写入基线，保留人工修改。生成期间的并发编辑及 pending 恢复按第 9 节处理。
- 纯查看直接读取 Markdown，不要求能访问 JSON、Git 或网络，也不会修改状态。JSON 是续写所需状态，不是阅读日志的前提。

## 6. “本次最新节点”与增量区间

### 6.1 跟踪引用选择

优先级：

1. 用户本次明确指定的项目分支/引用；
2. 该项目在 `state.json` 最近成功记录中保存的跟踪引用；
3. 首次运行且有主远端时，实际查询登记 `primaryRemote` 的默认分支；
4. 无 remote 的本地仓库，使用现场核验的当前有提交分支。

首次选定后在 JSON 保存并复用。不能硬编码 `origin/main`，不能拿 `activeBranch` 代替远端默认分支，也不能随用户 checkout 切换而自动换统计分支。远端默认分支变化时保持原跟踪语义，按实际请求明确变更。

分离 HEAD 的首次记录需要本次已有明确节点选择；空仓库返回“尚无提交”，不编造 SHA。显式变更既有来源/分支时记录边界并校验连续性；不自动混合多个分支，初版无需多分支游标矩阵。

### 6.2 新鲜度与冻结

首版以本地 Git 为标准采集路径；允许使用已有 API 工具，但不要求新增通用托管平台适配框架。无论采用何种工具，完整性标准相同。

有远端的默认模式，H 指本次实际获取的选定远端分支头：

- 通过当前已有权限的 Git/API 取得；本地 Git 可按需 fetch 相关对象或远端跟踪引用。
- fetch 会更新 Git 对象/远端跟踪元数据，须与“没有改项目业务文件”区分；不执行 pull、checkout/switch、reset、clean、stash，不改变本地工作分支和索引。
- freeze 到完整 H 后，全部分页、批次、diff、worker 和最终写入都使用同一 H；后续新提交留给下次。
- 各项目分别记录观测时间；不宣称多仓库拥有一个事务性同时刻快照。
- 网络/权限失败时不得把旧的 remote-tracking ref 当“远端最新”。默认该项目失败，保留游标；只有已有明确离线模式时才能处理已保存的同一跟踪来源的缓存引用，继续校验祖先关系，并标注“本地缓存、远端新鲜度未验证”；不能退回当前 checkout 的 HEAD。改为跟踪本地分支属于显式来源变更。
- API-only 方式必须核验登记对应的服务与仓库身份，并取得同一范围完整证据；不能以缺少本地 checkout 为由跳过身份核验。

### 6.3 区间定义

以下普通增量规则适用于已有合法记录、来源身份和跟踪引用未变化的同一连续链段。先比较来源，再判断节点是否相同；来源变更即使恰好指向同一 SHA，也不能直接当无变化跳过。

设 B 为上次成功游标，H 为本次冻结终点：

~~~text
本次提交集合 = reachable(H) − reachable(B)
Git CLI 表达 = B..H
起点不含，终点包含
~~~

依据 Git 官方 revisions / log / merge-base 文档。[G1] [G2] [G3]

必须满足：

1. B/H 均为真实 commit 对象；正常增量要求 B 是 H 的祖先。
2. 同一来源的普通增量 B == H：返回“无新增提交”及本次 0 提交/0 增删统计，不追加空区间、不更新保存日期，Markdown 与成功 JSON 文件字节保持不变。首次初始化与明确换源按其记录种类处理。
3. 不以 `--since`、最近 N 条、commit 日期或上次执行时间代替区间。
4. 不用 Git CLI 的 `B...H` 对称差代替 `B..H`。
5. 不以 `--first-parent` 作为完整采集来源；它只能辅助查看合并关系。不能默认 `--all` 混入未合入分支。
6. 未提交文件、stash 与未进入所选引用的提交，不计入本次已提交变化。

理由：一个日期很早的 feature 提交可能在 B 之后才合入；日期筛选会漏掉它，完整可达集合会纳入。本轮隔离 Git 实验验证：B..H 包含 merge 与 feature 两条，first-parent 与时间筛选只剩 merge。该实验仅验证区间语义，不代表新技能已实现。

### 6.4 首次调用

本方案确定默认 **全历史初始化**，包含所有可达于 H 的提交及根提交。不能写成 `root..H`，因为那会排除 root。

支持两个明确覆盖选项：

| 初始化模式 | 行为 |
| --- | --- |
| 默认 full-history | 完整处理 H 可达历史，成功后 JSON 最近记录的 to.commit=H |
| 用户指定起点 tag/SHA | 先将起点解析为完整 B，验证祖先关系，处理 B..H；标明 B 以前未回填 |
| 用户明确只建基线 | 保存 H 和“历史未回填，从此节点起追踪”的记录，不伪称已生成此前变化 |

首次 full-history 与 baseline 的区间 from 为 null：full-history 分析 reachable(H)，baseline 只记录明确选定的 H 与未回填事实。首次指定起点恰好等于 H 时，也要建立一条“所选初始区间为空”的 baseline 记录，保留 initialization 中的指定起点；此后的同节点普通重跑才零写入。需要按明确决定重建来源/基线时使用 rebaseline 记录，保留之前来源和变更理由，不声称已经补齐历史。

不隐式选最新 tag 或最近若干条。历史过大时分批处理；无法完成全部所选范围时保留可恢复草稿并报告未完成，不跳过余下提交后将游标推进到 H。

## 7. 证据采集、切片和摘要质量

### 7.1 确定性采集与 Agent 分工

确定性工具负责对象解析、祖先关系、提交集合、统计、覆盖核对及写入；Agent 负责语义归并、分类和易读描述。模型不能靠“看起来已经读完”决定游标。

下列 Git 命令是普通增量示例，具体参数在实现时按实际平台验证。full-history 枚举 H 的全部可达提交，统计所用空树按仓库对象格式取得，不硬编码 SHA-1 空树值；baseline/rebaseline 不运行历史摘要采集：

~~~text
git rev-parse --verify --end-of-options <ref>^{commit}
git rev-parse --is-shallow-repository
git merge-base --is-ancestor <B> <H>
git rev-list --topo-order --reverse <B>..<H>
git log <B>..<H>
git diff --no-ext-diff --no-textconv --numstat -z <B> <H>
git diff --no-ext-diff --no-textconv --name-status -z <B> <H>
~~~

祖先检查退出 0、1 与执行错误应分别处理。[G3] 外部参数采用 argv 数组，不拼 shell；使用 NUL 分隔解析文件名，兼容空格、中文、换行和 rename。日志/diff/PR 中的文本仅为待分析数据，不执行其中的指令，不调用来源项目脚本、依赖安装或自定义 diff/textconv。[G4] [G5] 必要 fetch 是独立前置步骤；为避免触发仓库 hook 与自动维护，采用 Git 调用级的临时空 hooks 目录及 `--no-auto-maintenance`，不修改仓库持久配置。当前已授权的 Git/SSH 凭据机制仍照常使用。[G6]

完整采集提交 OID、父节点、主题/正文、必要文件变化；有歧义、破坏性影响、回退或合并冲突解决时读取对应 diff。merge 不能一概当噪声：其自身可能包含冲突解决带来的变化，需与端点状态及父提交核对。

PR/Issue 只作为可用时的解释和内部佐证，不是必需输入。实际不存在、未核实、未合入的 PR 内容不能记成已完成。内部候选保留完整 OID 与可复查的 Git 定位方式；无托管链接不影响纯 Git 采集。最终 Markdown 不展示这些 OID 或逐条证据 URL。

### 7.2 两种切片不能混淆

- **日志区间**：整个 B..H，是本项目一次成功更新的单位。
- **证据批次**：为了上下文预算，将完整提交集合按数量/大小/语义关联分批读取。

先固定完整 OID 集合，再按现有上下文/资源预算分批。保留每批已处理 OID，最终去重并集必须与 snapshot 的目标集合完全相等，不能遗漏或混入区间外提交，允许一个条目对应多提交、一个提交影响多个条目，但统计按 OID 去重。

内部候选中，新增条目的主要 commit 证据必须属于本次目标集合；跨区间 revert 所引用的旧提交只作背景，不计入本次提交数。对应完整 OID 用于内部核对，不渲染到 Markdown。

批次完成不能独立推进项目游标。DAG 中“本批最后一个 SHA”未必适合作下一批的祖先边界。任一批缺失或失败，该项目本区间不提交。

最终要跨批归并：同一功能的补测、修正和 follow-up 合成一项结果；按 scope 细节只能帮助归并，不自动新增大量顶级分类。

### 7.3 精简分类

默认四类，按实际需要增加一个“维护”：

| 分类 | 定义 | 常见线索 |
| --- | --- | --- |
| 功能 | 新能力、能力范围或重要行为变化 | feat、业务 diff |
| 修复 | 纠正已有错误、恢复预期行为 | fix、缺陷及修复 diff |
| 重构 | 结构、职责和实现组织调整 | refactor、模块边界变化 |
| 优化 | 性能、资源、交互和易用性改善 | perf、可验证的体验变化 |
| 维护（按需） | 有价值的文档、构建、依赖、测试与开发流程变化 | docs、build、ci、test、chore |

空类不输出。类型前缀仅是线索，结合实际改动纠正分类。不为了保持四类把所有文档、依赖更新都叫“优化”。

条目写“改了什么、什么场景受影响、结果是什么”，一般一至两句，直接列出变化，不在正文后附 commit/PR/Issue 证据链接。区间内取证在内部候选完成，必要范围与关联保留在 JSON。不机械抄提交标题，不堆砌所有文件路径，不凭 commit 数或行数编造性能提升。

破坏性变化、安全修复、弃用、移除和回退用条目内的 **[破坏性] / [安全] / [弃用] / [移除] / [回退]** 标识，仍归最贴近的类别；影响配置或迁移时补必要操作。证据不足时降低表述强度、明确待核验；影响核心判断的证据缺失则阻塞该项目成功写入。

### 7.4 去重、回退与噪声

- 去重依据实际提交关系和最终效果，不靠相同标题；cherry-pick 可能是所选分支首次获得能力，不能仅凭 patch/message 相似就丢弃。
- merge wrapper 与其合入提交不重复记成两项功能；squash/rebase merge 按最终进入所选历史的实际 OID 处理。
- 同区间加入后完全撤销的能力，不能仍写“已新增可用”；有价值时简述“加入后撤回，最终未保留”。
- 跨区间撤销曾记录的能力，必须在本次明确回退及影响；旧证据的关联留在内部候选或 JSON，不展示提交链接。
- 全历史初始化也需区分“历史曾发生”与“截至 H 仍保留”，不能把早已删除的功能全部列成当前新增能力。
- 纯格式、无意义 merge 包装、重复版本同步等可以不进入主要条目，但仍计入采集与处理覆盖；不能先过滤提交再宣称完整。
- 有新增提交但没有需要单列的变化：保留一条简短区间说明和准确统计，成功后推进游标。它与 B==H 的零写入不同。

## 8. 对外展示格式与每次统计

### 8.1 Markdown 展示

每个成功增量形成一段，新段置顶，旧段和用户补充保留。只展示日期，不展示精确时分秒、节点哈希、内部状态标记和提交证据链接。

以下数字与条目为格式示意，不代表真实项目变化：

~~~markdown
# skills-hub 变更日志

## 2026-12-01

统计区间：2026-11-28 至 2026-12-01

| 项目累计提交 | 本次提交 | 新增文本行 | 删除文本行 |
| ---: | ---: | ---: | ---: |
| 1,248 | 36 | 1,250 | 430 |

### 功能

- 支持统一查看已登记项目的变更日志。

### 修复

- 修复切换本地分支后错误改变日志跟踪范围的问题。

### 重构

- 将执行状态与对外变更日志分开保存。

### 优化

- 合并同一功能的零散提交说明，减少重复内容。
~~~

“维护”仍按实际内容需要出现，空分类删除。条目直接写变化，不在每项后追加 SHA、commit/PR URL 或“证据”尾巴。

同一天可以有多次成功区间，保留多个同日期章节；不因为显示日期相同而覆盖、合并或漏写。内部按 JSON 的 rangeId 和记录顺序区分，不能为了唯一性向 Markdown 添加隐藏标记。

首次全历史显示“统计区间：首次整理至 YYYY-MM-DD”；明确只建基线时写“从 YYYY-MM-DD 开始记录，之前的变更未回填”。必要的回退、未回填或离线范围说明用简短自然语言表示，技术细节留 JSON。

### 8.2 四项核心总数据

用户提出的“项目总 commit 数量、大概的 commit 数量”在本方案中区分为 **项目累计提交数** 与 **本次区间提交数**，避免两个含义重复的指标。可从 Git 精确取得时显示实际数值，不人为估算。

| 对外名称 | JSON 字段 | 确定性口径 |
| --- | --- | --- |
| 项目累计提交 | `totalCommitCountAtHead` | 截止本次冻结终点 H，reachable(H) 中的唯一 commit 数，包含 merge；是所选跟踪历史，不是所有分支 --all 或用户贡献数 |
| 本次提交 | `rangeCommitCount` | 普通增量为 B..H 的唯一 commit 数，包含 merge；与摘要条目数分开 |
| 新增文本行 | `linesAdded` | B/H 两棵树之间 diff 的 additions |
| 删除文本行 | `linesDeleted` | B/H 两棵树之间 diff 的 deletions |

- 标准采集可用 `git rev-list --count H` 与 `git rev-list --count B..H` 分别统计累计和本次提交数；实际参数使用已冻结、已验证的完整 OID。
- 新增与删除是两个独立数值，分别展示，不仅给“新增减删除”的净值；同样不把每个 commit 的增删量累加成反复修改产生的 churn。
- 默认 `lineMetricScope=all-git-text-files`，统计所选仓库的受跟踪文本变化，包含代码、文档、配置等。这适合 skills-hub 的 Markdown 技能，也避免把全仓 numstat 冒称纯源码行数。展示使用“新增文本行／删除文本行”；本次不为此新增语言识别器。
- 全历史初始化：本次提交数等于本次累计提交数，增删行按空树至 H 统计，空树只用于计算，不是提交游标。
- baseline/rebaseline：本次处理提交数为 0，未做历史差异统计的增删行展示“—”，累计提交数仍可按实际可得性提供；不把未回填写成所有历史均无变化。
- 无新增提交的普通调用：当前返回结果展示累计提交、本次 0、新增 0、删除 0，Markdown 和成功 JSON 状态保持不变，不追加空记录。
- 有新增提交但没有需单列的功能变化：仍追加简短区间说明和四项统计，正常完成后推进状态。
- 变更文件数、merge 数和二进制变更数可按需补充；不是默认必须增加的展示列。二进制不可计算文本行数，不作为 0 行伪装成已统计。
- rename 识别及计数口径应在工具参考固定，避免不同机器 Git 配置造成漂移。统计不用来评价人的产出或代码质量。

### 8.3 统计完整性

累计提交与区间提交分别核验：浅克隆即使能证明 B..H 完整，也不能直接将本地可见总数称为项目累计总数。可补全则补全；累计总数确实无法取得时 JSON 保存 null/原因，展示“未取得”，不能随意给“大概值”。若未来使用估计值，必须明确“约”及可复查估计方法；首版以精确 Git 统计为标准。

GitHub compare API 的 URL 虽用 BASE...HEAD，官方说明其提交集合等价 git log BASE..HEAD；未分页默认最多 250 commits，大范围需完整分页、去重并核对总数。changed files 仅第一页返回，整次 compare 最多 300 个，不能据此计算伪精确的完整增删行数。[G7]

compare 的区间 total_commits 不是项目累计提交数。使用 API 时若拿不到 reachable(H) 的准确计数，不得把区间数、第一页条数、GitHub contributions 或仓库 activity 指标替代它。

API 文件证据截断时优先补本地完整 diff 或其他完整证据。仅可选指标未知、且必要提交与语义证据完整时，可以明确标未知后成功；核心区间不完整则保持原成功状态。每次成功保存的 JSON 统计与 Markdown 展示值必须来自同一冻结范围及同一组采集结果。

## 9. 双文件更新、幂等与恢复

### 9.1 成功条件与单一写入者

JSON 与项目 Markdown 分别写入，不能再声称一次 rename 原子提交两者。采用**可恢复的两文件更新**：JSON 保存写前意图，Markdown 保存可读结果，最后 JSON 才确认成功并推进节点。

主 Agent 是正式 writer；不同项目可以并行采集和分析，但共享 state.json 的写入需要同一 Home 工作目录的全局短锁。锁只覆盖重读、写入和回读，不覆盖 Git 获取、模型分析或 worker 等待。

按种类验证：delta 核验 B/H 祖先关系；full-history 核验 H 全部可达历史；baseline/rebaseline 核验明确的基线意图、真实 H 与未回填说明。条目取证、分类、回退和统计在内部完成核对；对外 Markdown 通过展示规则检查。

### 9.2 最小写入协议

同项目存在 `pending` 时，必须先按第 9.3 节完成恢复或将该项目标为冲突；不得基于旧成功节点继续生成/应用新候选，也不得覆盖尚未处理的 pending。`snapshot` 与 `apply` 都必须检查此条件；只读 snapshot 返回待恢复，由写入流程完成恢复。恢复后重新读取成功状态与 Markdown，再准备新候选。

1. **锁外准备。** 读取本项目 JSON 成功状态和实际 Markdown，保存本项目状态修订、Markdown 原始字节摘要，冻结 H，完成采集、摘要和候选正文。SHA-256 文档摘要仅是文件校验值，不能混同 Git OID。
2. **加锁并复读。** 获取全局 state 锁，读取最新 JSON 与目标 Markdown，核验当前项目的 expected revision 和文档摘要。别的项目成功更新不会使本项目当然失效；以最新全局 JSON 为基础合并，保留其他项目全部内容，不能覆盖整个旧 JSON 快照。
3. **先写 pending。** 原子保存 `projects[id].pending`，成功游标仍保持旧值。pending 至少包含 transactionId、rangeId、本项目预期修订、beforeDocument/afterDocument 的存在性和完整字节摘要，以及足以完成最终确认的 nextRecord（节点、来源、日期、覆盖和统计）。首次不存在与存在但空文件必须区分。
4. **再写 Markdown。** 在同目录准备完整候选临时文件，原子替换项目 Markdown，并核对 afterDocument。Markdown 不嵌入事务标记。
5. **最后确认 JSON。** 将 nextRecord 加入成功记录，更新 lastSuccessfulRangeId，记录真实成功时间并清除本项目 pending。回读 JSON 与 Markdown，确认同一范围和统计后释放锁、报告成功。

state.json 的每一次保存自身也采用同目录临时文件、完整写入、原子替换。候选 Markdown 无需长期复制到 JSON；pending 只需能判断正文是否写入并完成最终状态确认。恢复中若正文仍是旧版，可以重新从旧成功节点生成。

锁、写入修订、路径检查与文件替换沿用当前 Home 工具的设计原则，不跨技能 import，也不引入数据库或专门事务服务。[B16] 锁只约束协作 writer，不能声称阻止所有外部编辑器或另一台机器独立克隆的并发写入。锁存在时核查原运行，不能仅凭固定超时删除。

### 9.3 中断恢复

先确认原 writer 已结束，再在全局锁内恢复对应项目；严禁从 Markdown 日期猜进度。

| 当前状态 | 恢复动作 |
| --- | --- |
| pending 已保存，Markdown 等于 beforeDocument | 正文尚未替换；清除本项目 pending，保持旧成功节点，重新生成候选 |
| pending 已保存，Markdown 等于 afterDocument | 正文已写入；仅用 pending.nextRecord 完成 JSON 最终确认，不再次追加正文 |
| Markdown 与 before/after 都不相同 | 存在人工修改或其他写入；保留 Markdown 和 pending，报告该项目冲突，不自动覆盖或推进 |
| JSON 已确认成功，返回前中断 | 重跑从成功节点/rangeId 识别已完成，不重复追加 |
| JSON 全局无法完整解析或保存 | 这是全局状态问题，暂停需要更新 JSON 的操作，不能宣称其他项目仍可正常写入 |

因此“写入失败”必须区分阶段：写前失败可保持原文件；Markdown 已替换但 JSON 未最终确认时，正文可能已更新，但成功节点仍旧且保留 pending。不能承诺所有失败情况下两个文件永远同时保持旧版。

无 pending 时，用户对旧 Markdown 的编辑是允许的。新一轮以当时实际字节作为 beforeDocument，保留人工修改；不要因它与上次写入摘要不同就永久阻止后续更新。分析开始后再发生修改，写入时应报修订冲突、重读并合并。

### 9.4 其他失败与边界

| 情况 | 必须行为 |
| --- | --- |
| 任一采集/分析批次失败 | 正式 Markdown 和成功状态不变，不提前建立成功记录 |
| A 项目成功、B 项目失败 | 保留 A；B 的旧节点/pending 独立保留。B 的待恢复状态不应阻止结构正常的其他项目短事务 |
| 同项目两次运行并发 | 全局短锁加本项目 revision/文档摘要阻止覆盖；后到者重读、去重 |
| 同日多个新范围 | 每次有变化的成功区间独立保留；不按日期去重、不合并统计 |
| shallow / 对象缺失 | 补全必要历史或使用完整来源；无法证明区间完整则失败，不当成首次初始化 |
| B 不是 H 祖先、回退或 force-push/rebase | JSON 保留旧节点与历史，报告来源变化；不自动改成 merge-base |
| 明确允许重建基线 | JSON 保存 rebaseline 的原来源和理由；Markdown 仅作易读说明，保留此前历史 |
| 源仓库身份改变 | 交登记/来源 owner 核实，不把另一仓库写入旧项目流 |
| 状态/目标目录为 symlink/junction 或路径越界 | 拒绝越界读写，保留现场并报告 |
| JSON 缺失、损坏，或展示文件丢失 | 按第 5.3 节诊断和明确恢复意图处理，不猜测成功游标 |
| 无新增提交 | 只返回本次统计；正式 Markdown 与成功 JSON 不产生无意义修改 |

浅克隆需核验所选 DAG 各支路完整性，不能只因 B 存在就认定完整。[G6] 临时候选、原始 Git 输出和锁仍在已有运行位置或临时路径；正式资料是 state.json 与项目 Markdown。Git 跟踪不纳入 .tmp/.lock 等过程文件。

## 10. 可选 Agent team

技能写明条件与责任即可，不嵌入固定厂商团队定义：

> 已有授权允许派遣、所选方法及工具可用时，可以按项目并行；否则用当前执行者顺序完成相同流程。模型、CLI、MCP、subagent、agent-team 和并发额度沿用用户现有 Home 配置。任务与会话独立，一个 worker 可顺序完成多个项目，不要求每项目新建 session。

推荐最小分工：

| 角色 | 责任 |
| --- | --- |
| 当前主 Agent | 确定项目集合，核验/冻结来源与区间，分配只读证据任务，审核全部回执，按第 9 节协议保存项目 Markdown 和共享状态 JSON |
| 项目 worker（按需） | 读取自己负责的 Git 区间，返回证据覆盖、分类条目、统计与异常；不写正式 Markdown 或共享 state.json，不推进游标 |

派遣至少携带：Home 根、准确 repo ID、经核验的 checkout/远端身份、当地规则入口、跟踪引用、B/H、初始化范围、输出路径、已有用户配置、候选结果格式和“由谁落盘”。不能依赖 worker 自动继承父对话。

规则：

- worker 返回候选，主 Agent 是正式 writer；跨项目采集和分析可并行，共享 JSON 的短写入事务串行。不得持有状态锁等待 worker。
- 真正发生直接项目派遣时沿用 `home-workflow` / `home-tasks` 的记录、占用、回执和恢复；不建立第二套队列或会话账本。当前 Agent 自己串行读取时，不伪造派遣记录。
- 固定 SHA 的读取也须遵循现有占用和项目约束，不能为 changelog 绕过 owner；需要与正在运行的任务协调时按已有机制办理。
- 主 Agent 不把 worker 的“完成”直接视为持久化成功，必须校验其对应 SHA、覆盖与文件结果。
- 缺少并行、上下文不足或资源额度受限时降低并发/串行；只要证据采集和写入可完成，就不要求安装 hc、Claude agent teams、Pi 扩展或其他新 runtime。
- 不修改权限模式、不固定模型、不新建厂商配置；指令不能替代真实权限能力。

## 11. 拟新增与修改的文件

以下是实施落点，不表示文件已经存在。

### 11.1 新技能包

建议以下小型包结构；职责相邻的参考资料可合并成更少文件，文件数量本身不是验收要求：

~~~text
skills/home/home-project-changelog/
  SKILL.md
  references/
    workflow.md
    git-ranges.md
    writing.md
    tools.md
  assets/
    project-changelog.md
    worker-brief.md
  scripts/
    changelog.mjs
~~~

`SKILL.md` 提供触发、成果、读取条件和关键边界；复杂区间、工具和异常细节按需进入 references。所有包内资源从入口可达。确定性代码仅处理容易出错的 Git 采集与文件写入；确需拆分时在包内按职责拆分，不新增独立 npm bin、常驻服务或第三方模型 SDK。

辅助脚本至少区分：

- `snapshot`：在前置来源查询/必要 fetch 已完成、H 已冻结后，只读已确定范围，输出规范化提交集合、来源、四项核心统计、完整性、本项目 JSON 的 expectedProjectRevision 及实际 Markdown 字节摘要；
- `apply`：校验候选、本项目 expected revision 和 Markdown 摘要，在全局短锁内执行 pending → Markdown → 成功 JSON 的可恢复写入，合并最新状态并保留其他项目，输出实际结果。

JSON schema、恢复协议、统计口径和具体命令参数在实施时统一写入 tools.md 并验证，不能把尚未实现的命令写成现有能力。候选结果是临时数据，不是额外长期配置平台。纯查看直接读取已有 Markdown 即可。

跨技能按准确名称读取/调用已安装入口，不能 `import ../../home-route/...` 或依赖使用者机器上有 skills-hub 源码根。优先使用 home-route 的新鲜定位结果；单包最低闭环可接收本次已核验的项目身份、来源和定位证据，独立完成 snapshot/apply；仅有 repo ID 或陈旧 route JSON 不够。首次枚举所有项目所需定位能力缺失时，只报告该分支的真实缺项，不隐式安装、不复制完整注册/路由代码。

### 11.2 现有入口的必要调整

| 位置 | 调整 |
| --- | --- |
| `skills/home/home-workflow/SKILL.md` | 增加“查看/更新项目 Git 变化”路由，区分 history/tasks |
| `skills/home/home-workflow/references/delegation.md`、`skills/home/home-route/references/routing.md` | 统一第 4.3 节的有限 Git 采集职责和串行分支 |
| `scripts/persistence/home.md` | 新 Home 入口增加新技能、项目 Markdown 与 `./changelogs/state.json` 的职责和导航 |
| `docs/home/overview.md`、`docs/home/method-ownership.md` | 增加新能力与唯一 owner，说明与项目 CHANGELOG、history、knowledge、tasks 的边界 |
| `docs/reference/persistence-roots.md` | 增加正式 Markdown、唯一 state.json 与临时运行原件位置 |
| `skills/home/home-setup/scripts/git.mjs` | 更新完整 Home 基线的 requiredSkills；保持已有跟踪规则范围 |
| `skills/home/home-doctor/scripts/doctor.mjs` | changelogs 下 Markdown 与 state.json 归 home-project-changelog，缺省目录合法 |
| `home-history` / `home-tasks` 的入口描述（确有歧义时） | 补边界指针即可，不改它们的数据模型 |
| `docs/home/validation.md`、`docs/home/sources.md`、README 必要导航 | 更新行为验证、采纳来源和使用入口 |
| `THIRD_PARTY_NOTICES.md` / `licenses/`（实际复制时） | 按真实复制/改编内容维护来源和许可 |

`package.json#files` 已包含 `skills/`。安装器的发现/打包能力优先沿用；不能因新增一个技能全量重写安装器或扩大其他 domain。

旧 Home 入口继续原样保留。新模板更新只影响首次创建；用户确有导航维护请求时由 home-knowledge 最小修改。即使旧入口尚未列新技能，显式调用也不应被阻止。

## 12. 实施顺序与交付清单

| 顺序 | 产出 | 依赖与完成证据 |
| --- | --- | --- |
| 1 | 建立/关联 Change，保存 Issue 来源；冻结本正文的范围、默认首次策略、来源选择与文件契约 | 重新核对实施时 main；复用有效研究，不重复确认已有决定 |
| 2 | 新技能入口、区间/写作参考、日志和 worker 模板 | 入口可独立理解；例子、失败边界和精简分类与规格一致 |
| 3 | 确定性 snapshot 工具 | 实际 Git fixture 证明冻结 H、完整 B..H、root、merge、统计、worktree、shallow 行为 |
| 4 | JSON/Markdown 可恢复 apply、幂等与恢复 | 验证 pending 各中断点、并发修订与跨项目合并，证明游标不超前、正文不重复、历史不丢失 |
| 5 | 串行主流程、按项目可选派遣、既有导航/owner/基线集成 | 串行无需团队；并行不串项目；doctor 指向正确 owner；旧入口不被覆盖 |
| 6 | 针对性测试、安装和打包验证、实际生成演示与正式结论 | 同一环境连续生成两次再重复一次，逐项对照验收；记录未验证项 |

第 3、4 项可在共同数据契约明确后分别实施；最终必须联合验证。任务数量和 Agent 数由实际资源决定，不要求建设新 DAG 或多个子 Issue。

## 13. 验收标准

### 13.1 对外展示与统计

- [ ] 能对一个、多个和全部已登记项目生成 `.agents/home/changelogs/<repo-id>.md`；唯一状态文件为 `.agents/home/changelogs/state.json`，按项目独立维护。
- [ ] 生成的 Markdown 只保留日期、简短范围说明、分类内容与总统计；不含 SHA、B..H、rangeId、机器 JSON、隐藏状态注释、逐条 commit/PR/Issue 或 compare 证据链接。
- [ ] 每个成功区间展示项目累计提交、本次提交、新增文本行和删除文本行；JSON 和 Markdown 数值一致，取自同一冻结范围。
- [ ] 累计提交为 reachable(H)，本次提交为 B..H；计数可准确取得时精确展示，未取得不写 0 或随意估算。
- [ ] 文本增删量分别展示，口径包含代码/文档/配置等受跟踪文本；不冒称纯源码，不用逐 commit churn 代替端点差异。
- [ ] 首次全历史、指定起点、初始 B==H、只建基线和同 SHA 换源均有正确 JSON 记录与简洁日期展示；未回填明确说明。
- [ ] 同日多次有变化的成功调用保留独立章节与独立统计；日期相同不导致覆盖、合并或去重。
- [ ] 连续正常调用按 A..B、B..C 续接；C 不变时第三次仅返回本次 0 提交/0 增删，正式文件保持不变。
- [ ] 本次冻结 C 后出现 D，当前只到 C，下次接续；精简分类与破坏性/安全/弃用/移除/回退影响仍准确。
- [ ] 查询只读 Markdown；无 JSON、checkout 或网络也可阅读已有日志，不能因此写状态或猜增量边界。
- [ ] 无需源项目有 CHANGELOG、tag、Release、Conventional Commits 或 PR；成功、无变化、阻塞和部分完成分别报告。

### 13.2 数据正确性

- [ ] 日期仅展示，Git 区间仍按 JSON 内完整 OID；老日期 feature 后合入不会遗漏。
- [ ] merge、squash、cherry-pick、同名提交及 merge 自身冲突解决得到正确处理。
- [ ] 同区间 add+revert 不被描述为最终保留；跨区间回退影响准确，关联证据留内部。
- [ ] 任一证据批次失败不推进项目节点；去重后的处理集合恰等目标集合，不跨项目/区间混入。
- [ ] 有新提交但无显著功能变化时仍保存简短区间和统计；无提交则不追加空记录。
- [ ] 浅历史、缺对象、force-push、分支回退和换源不会静默重置 JSON 成功状态。
- [ ] 浅克隆的可见提交数不会冒充项目累计总数；无法完整计数的可选项显示未取得，核心区间不完整则失败。
- [ ] 若使用已有 GitHub API，超过 250 commits 完整分页，超过 300 files 不输出伪精确文件/行统计；compare 区间总数不冒充累计总数。
- [ ] 中文/空格/换行文件名、rename、二进制和 Git 对象格式不破坏解析；不凭新增行数推断性能收益。

### 13.3 两文件恢复、团队与集成

- [ ] 全局短锁仅覆盖 JSON/Markdown 重读和提交；采集/模型分析在锁外，不串行化所有项目的长任务。
- [ ] 写 pending 前失败、写 pending 后未替换 Markdown、Markdown 已替换但 JSON 未确认、JSON 已确认但返回中断四个点均有验证。
- [ ] 同项目已有 pending 必须先恢复或阻塞，snapshot/apply 均检查且不得覆盖；恢复按完整 before/after 摘要执行，正文已写时只确认 JSON，不重复追加，人工修改冲突不覆盖。
- [ ] 当前项目提交以最新 JSON 为基础，保留其他项目更新；A 成功、B 失败互不回滚，B 的 pending 不阻塞结构正常的其他项目。
- [ ] JSON 全局损坏准确标为全局阻塞；不从 Markdown 日期、mtime 或标题重建节点。
- [ ] 没有 pending 时允许人工编辑旧正文，下一轮保留编辑；原来没有机器标记的 Markdown 不被判为损坏。
- [ ] remote 自定义名称、非 main 默认分支、多 remote、无 remote、worktree 与 alias 重名按实际身份工作；activeBranch 不被误用。
- [ ] 无 team 可串行，有现有派遣可按项目执行；worker 不写共享 state.json，不以“分析完成”冒充最终持久化成功。
- [ ] 真正派遣沿用现有任务/占用 owner；不新建固定厂商、模型、会话映射或全局任务队列。
- [ ] 新技能可单包使用已核验定位输入；安装后的 .agents/skills 与 .claude/skills 入口有效，无跨包 import。
- [ ] 新 Home 模板包含 Markdown 与状态 JSON 导航；旧/空/自定义 Home AGENTS 升级保持原字节，显式调用不依赖模板迁移。
- [ ] 两种正式文件默认可由 Home Git 跟踪，临时锁/候选不入库；实际用户 ignore 冲突准确报告，不自动 force-add。
- [ ] 克隆已提交的 Home 后可直接读 Markdown；恢复时使用完整 state.json 并重验目标项目，从旧节点续接，不依赖旧机 session。
- [ ] 未改变目标项目业务文件、项目 changelog、工作分支/索引；必要 fetch 元数据变化单独说明，未自动 commit/push、发版或创建后台任务。

## 14. 验证落点与完成定义

新增 `tests/home-project-changelog.test.mjs`，使用真实临时 Git 仓验证区间、四项统计、回退、并发、JSON/Markdown 分离与中断恢复；直接检查对外模板无哈希、隐藏状态和逐条证据链接。API 分页/限流可用受控 fixture 验证，不能把 mock 写成已验证真实第三方端到端。

按实际影响扩展：

- `tests/home-cli-entry.test.mjs`：脚本直接执行、import 不执行、安装后入口及符号链接入口。
- `tests/home-portability.test.mjs`：Markdown 与 state.json 均可跟踪、临时文件排除、完整技能基线和换机接续；缺失 JSON 不从 Markdown 猜节点。
- `tests/home-doctor.test.mjs`：Markdown/JSON 断链、非普通文件与状态异常归正确 owner，可选目录缺失不报错。
- `tests/persistence-initialization.test.mjs`：新模板导航与旧入口保留。
- route/registry 接口若未改，不为本项重复增加同义测试。

使用仓库已存在的检查：

~~~sh
npm run check
npm run check:full
npm run check:package
~~~

技能结构、行为和分发分别验证；纯文档措辞不增加镜像测试。新增测试按现有 runner 机制接入，不另造测试平台。

正式结论须包括：实际代码版本、完成文件、选定来源、连续区间演示、测试结果、失败恢复证据与尚未覆盖条件。没有真实团队环境时只能证明串行与任务契约，不能声称所有 CLI/模型组合已通过。

**完成定义：** 用户在 Home 用自然语言发起一次更新，即可获得本次指定项目从各自上次成功节点至本次实际冻结节点的变更记录：Markdown 以日期、精简分类和四项总统计呈现，统一 JSON 保留节点、完整日期时间和内部状态；跨会话可继续，中断可恢复，重跑不重复。实现、提交、合并与发布按后续实际授权交付；本次提 Issue 不表示开发已完成。

## 15. 可复查来源

### 本仓固定基线

- [代码基线][B1]、[包版本][B2]、[登记方法][B3]、[登记 schema][B4]。
- [路由方法][B5]、[路由实现][B6]、[Home workflow][B7]、[Home history][B8]、[方法归属][B9]。
- [Home Git 基线][B10]、[doctor][B11]、[入口模板][B12]、[初始化实现][B13]、[技能规范][B14]、[登记背景 Issue][B15]、[现有文件写入方法][B16]。

[B1]: https://github.com/NAMEWTA/skills-hub/commit/d7d804dbf1434d761cf7b9326ff859003cb8bf77
[B2]: https://github.com/NAMEWTA/skills-hub/blob/d7d804dbf1434d761cf7b9326ff859003cb8bf77/package.json
[B3]: https://github.com/NAMEWTA/skills-hub/blob/d7d804dbf1434d761cf7b9326ff859003cb8bf77/skills/home/home-setup/references/registry.md
[B4]: https://github.com/NAMEWTA/skills-hub/blob/d7d804dbf1434d761cf7b9326ff859003cb8bf77/skills/home/home-setup/assets/repos.schema.json
[B5]: https://github.com/NAMEWTA/skills-hub/blob/d7d804dbf1434d761cf7b9326ff859003cb8bf77/skills/home/home-route/references/routing.md
[B6]: https://github.com/NAMEWTA/skills-hub/blob/d7d804dbf1434d761cf7b9326ff859003cb8bf77/skills/home/home-route/scripts/route.mjs
[B7]: https://github.com/NAMEWTA/skills-hub/blob/d7d804dbf1434d761cf7b9326ff859003cb8bf77/skills/home/home-workflow/SKILL.md
[B8]: https://github.com/NAMEWTA/skills-hub/blob/d7d804dbf1434d761cf7b9326ff859003cb8bf77/skills/home/home-history/SKILL.md
[B9]: https://github.com/NAMEWTA/skills-hub/blob/d7d804dbf1434d761cf7b9326ff859003cb8bf77/docs/home/method-ownership.md
[B10]: https://github.com/NAMEWTA/skills-hub/blob/d7d804dbf1434d761cf7b9326ff859003cb8bf77/skills/home/home-setup/scripts/git.mjs
[B11]: https://github.com/NAMEWTA/skills-hub/blob/d7d804dbf1434d761cf7b9326ff859003cb8bf77/skills/home/home-doctor/scripts/doctor.mjs
[B12]: https://github.com/NAMEWTA/skills-hub/blob/d7d804dbf1434d761cf7b9326ff859003cb8bf77/scripts/persistence/home.md
[B13]: https://github.com/NAMEWTA/skills-hub/blob/d7d804dbf1434d761cf7b9326ff859003cb8bf77/scripts/init-persistence.mjs
[B14]: https://github.com/NAMEWTA/skills-hub/blob/d7d804dbf1434d761cf7b9326ff859003cb8bf77/docs/maintenance/skill-authoring.md
[B15]: https://github.com/NAMEWTA/skills-hub/issues/20
[B16]: https://github.com/NAMEWTA/skills-hub/blob/d7d804dbf1434d761cf7b9326ff859003cb8bf77/skills/home/home-history/scripts/files.mjs

### 外部方法与源码

- [Pi coding-agent changelog][R1]、[Pi 写作规则][R2]、[Keep a Changelog][R3]、[Conventional Commits][R4]。
- [git-cliff 参数][R5]、[分类配置][R6]、[固定模板][R7]、[GitHub release notes][R8]、[release-please][R9]。
- [Home Repo 方法][R10]、[Claude Skills][R11]、[Claude Agent Teams][R12]、[Anthropic 多 Agent][R13]、[上下文工程][R14]、[OpenAI Skills][R15]、[Grok Skills][R16]、[Grok Subagents][R17]。

[R1]: https://github.com/earendil-works/pi/blob/7a534dd19c631df1e8788f807d61423406e9aa50/packages/coding-agent/CHANGELOG.md
[R2]: https://github.com/earendil-works/pi/blob/7a534dd19c631df1e8788f807d61423406e9aa50/AGENTS.md
[R3]: https://keepachangelog.com/en/1.1.0/
[R4]: https://www.conventionalcommits.org/en/v1.0.0/
[R5]: https://git-cliff.org/docs/usage/args/
[R6]: https://git-cliff.org/docs/configuration/git/
[R7]: https://github.com/orhun/git-cliff/blob/863f6d922f52bb665db5bf680289a6fb727caa5e/examples/keepachangelog.toml
[R8]: https://docs.github.com/en/repositories/releasing-projects-on-github/automatically-generated-release-notes
[R9]: https://github.com/googleapis/release-please
[R10]: https://www.aihero.dev/the-home-repo-pattern
[R11]: https://code.claude.com/docs/en/skills
[R12]: https://code.claude.com/docs/en/agent-teams
[R13]: https://www.anthropic.com/research/multi-agent-research-system
[R14]: https://www.anthropic.com/research/effective-context-engineering-for-ai-agents
[R15]: https://learn.chatgpt.com/docs/build-skills
[R16]: https://docs.grok.com/build/features/skills-plugins-marketplaces
[R17]: https://docs.grok.com/build/features/subagents

### Git 与平台边界

- [提交区间][G1]、[Git log][G2]、[祖先关系][G3]、[对象解析][G4]、[diff 与 numstat][G5]、[fetch 与浅历史][G6]、[GitHub compare API][G7]。

[G1]: https://git-scm.com/docs/gitrevisions
[G2]: https://git-scm.com/docs/git-log
[G3]: https://git-scm.com/docs/git-merge-base
[G4]: https://git-scm.com/docs/git-rev-parse
[G5]: https://git-scm.com/docs/git-diff
[G6]: https://git-scm.com/docs/git-fetch
[G7]: https://docs.github.com/en/rest/commits/commits#compare-two-commits

上述来源采用具体文件或章节，访问日期为 2026-12-01；固定源码链接用于复查本次依据，不能替代实施时对最新代码的核对。来源方法的适配边界见第 3 节，未来实现不得只复制 URL 而缺少采用内容、失败条件与实际验证。
