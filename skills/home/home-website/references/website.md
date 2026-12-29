# Home 网站的初始化、刷新与发布

## 启用或激活网站

在已登记项目的 Home 根运行。命令可从其他目录执行，此时用 `--home` 传入实际 Home 根。

~~~sh
node .agents/skills/home-website/scripts/activate.mjs --home . --title "项目进展"
~~~

`--title` 为新站命名，省略时使用 `HomeRepo`。未改过的 v0.1.49 和 v0.1.57 默认配置升级时采用同一命名规则。用户改过的配置沿用当前标题和其他设置。已有 `website/changelogs/` 时可直接初始化，日志随工程保留。

Home 目录迁移后，首次激活会更新未改动的旧版 `scripts/inputs.mjs` 和 `scripts/site.mjs`，让日志来源与刷新命令都指向 `.agents/skills-hub/home/website/`。自定义脚本原样保留，按 `templateConflicts` 核对其中的路径。待分析的 Git 快照只在需要时写到 Home 根下的 `temp/skills-hub/home/website-review-*/`。

1. 有指定项目范围时，先在 `.agents/skills-hub/home/website/site.config.json` 设置 `projectIds`。首次需先生成配置时，可运行 `node .agents/skills/home-website/scripts/init.mjs --home . --title "项目进展"`，再编辑配置并激活。
2. 激活补齐网站模板，并迁移展示范围内可从旧日志恢复且缺少新 JSON 的项目。它核对有仓库登记或子模块关系的项目 checkout 和 Git 节点，为缺失或有增量的项目生成冻结区间。
3. 回执为 `needs-analysis` 时，读取 `review`。激活 `home-project-changelog`，对每个可核实的 snapshot 调用 `evidence`，按日志方法核对提交和实际改动，整理候选并用 `apply` 保存。独立处理可完成的项目，保留不可路由或无法取证的具体原因。提交标题用来定位改动，任务需要 Git 证据。
4. 重跑激活。对同节点的可路由项目，激活按已保存范围补采贡献明细。已有对应数据时复用，明细缺失时从 Git 还原。核对 `contributions` 和 `contributionStats` 中的提交数、缺失项目与待归并数量。缺少站点依赖时，激活在网站工程目录执行 `npm ci`，随后刷新。以 `built` 或 `unchanged` 回执核对公开项目、条目、统计与排除项。若配置范围仍有缺项，按实际回执报告。

已有日志和依赖时，网站工程可独立构建。`node .agents/skills-hub/home/website/scripts/site.mjs sources` 可只读检查 `eligible`、`needsGeneration` 和 `excluded`。`needsGeneration` 只列尚无项目文件的项目。已存在但损坏或无成功区间的文件，由日志技能核对原件。

## 打开已构建的网站

双击 `.agents/skills-hub/home/website/dist/index.html` 可离线浏览。浏览器允许本地脚本时可以筛选、搜索和切换主题。移动或分享制品时保留整个 `dist/`。

验证托管路径和 HTTP 404 时，从 Home 根运行：

~~~sh
npm --prefix .agents/skills-hub/home/website run preview
~~~

打开终端给出的地址。默认是 `http://127.0.0.1:4173/`，配置了 `base` 的站点带部署前缀。按 `Ctrl+C` 结束预览。端口被占用时运行 `node .agents/skills-hub/home/website/scripts/site.mjs preview --port 4174`。

## 公开字段与数据来源

网站配置位于 `.agents/skills-hub/home/website/site.config.json`。

| 键 | 作用 |
| --- | --- |
| `title` | 站点标题 |
| `headline`、`intro` | 首页标题和项目集合介绍 |
| `timezone` | 贡献热力图和榜单使用的 IANA 时区，例如 `Asia/Taipei` |
| `base` | `/` 或部署前缀，例如 `/portfolio/` |
| `scope` | 固定为 `all`，可省略 |
| `projectIds` | 可选的稳定 ID 数组，限制展示和补采范围，也可点名仅有日志的项目。省略时检查登记项目和显式关联的子模块。 |
| `publicGroups` | 允许公开的登记分组名称。省略时无公开分组。 |
| `overrides` | 按稳定 ID 设置备用显示名 `displayName`、简介 `summary`、公开 HTTPS 地址 `docsUrl` 或 `repoUrl`。可用 `hidden: true` 或 `showChangelog: false` 排除项目。 |

精选卡、版本、详情介绍、产品图片、多账号归并、提交公开选项和新增行排除规则见[项目卡片与贡献者](contributors.md)。新增的 `contributors/`、`contributors/<id>/`、`projects/<id>/commits/` 和 `projects/<id>/contributors/` 也支持部署前缀和离线浏览。

展示名依次取 `repos.json` 顶层的 `projectNames[id]`、站点备用 `displayName`、日志中的 `displayName` 和稳定 ID。修改首选名称由 `home-setup` 负责，然后执行 `site.mjs refresh`。读者可按首选名称或 ID 搜索。其他登记别名只用于 Home 的项目查询。

目录、详情、日志、搜索和统计使用同一集合。展示项目须在配置范围内、未被排除且有成功的 JSON 源。零项基线仍是成功区间。已发布且仍在当前范围的项目若缺文件，刷新保留上一版制品并报告需恢复的项目。

- 正式日志在 `.agents/skills-hub/home/website/changelogs/<repo-id>.json`。修改 `ledger.tasks` 的公开任务文字、历史 `legacy.entries` 或项目与区间 `notes` 后刷新，页面、搜索和公开 JSON 同步读取该文件。补采区间与修订任务证据由 `home-project-changelog` 负责。
- `dist/data/catalog.json` 提供 `schemaVersion: 2`、全站统计、项目记录区间的提交数、最新已记录 HEAD 的累计提交数 `headCommits`，以及 `months` 和 `windows`。
- 项目页的“项目日志 JSON”链接到 `dist/data/projects/<repo-id>.json`。公开区间提供日期、覆盖状态、统计、说明、`commitMonths` 及 `entries`。任务条目提供显示键、类别、模块、日期、正文和标记。历史条目的模块和日期可以是 `null`。源文件中的私有提交 OID、取证对象、无公开配置的 URL 和本机路径留在 Home。

### 展示 Git 子模块

在 `site.config.json` 的 `overrides` 中为子模块设置 `submoduleOf`（已登记父项目的 ID）。检出路径默认使用子模块 ID，目录不同时设置 `submodulePath`。例如 `"backend": {"submoduleOf":"platform","submodulePath":"modules/backend"}`。选择父项目会纳入显式配置的子模块；每个仓只计一次。父子详情页互相链接。离线刷新读取各自的 JSON，激活时按父仓 HEAD 的 Git 登记和已初始化的检出核对来源。独立存档要公开时将稳定 ID 加入 `projectIds`。没有 checkout 绑定的存档由激活回执 `storedOnly` 列出，直接使用已保存的日志。仅为存档设置名称不会将其加入网站。

## 时间线与统计

首页展示项目介绍、精选卡片、最近更新和贡献排行。明细完整时显示累计提交与逐笔新增行，覆盖不全时标明采用区间统计。首页的统计展开区和跨项目页保留区间提交、增删行数和五类任务。卡片上的仓库累计提交来自最新已记录 HEAD 的可达历史。

项目页可在概览、变更日志、提交记录和项目贡献榜之间切换。任务正文可展开关联提交，提交可定位一个或多个关联任务。个人热力图按实际提交日着色。`data/contributors.json` 提供公开榜单与分项目汇总。

跨项目明细按实际采集批次合并同一次运行的各仓日志。每次激活为当次写入的日志区间共用 `collectionAt`，同一天多次采集可按时间区分。旧日志按已保存的截止日归组。相邻执行之间以此前截止时间为起点，首次从可核实的最早起点展示。无增量的检查复用原记录。项目详情使用该仓保存的区间，可展开任务并进入对应原文。

跨项目页和项目详情默认显示各自的累计值。项目与区间限定统计范围，类别与关键词进一步筛选任务。顶部汇总、区间小计、项目分组和明细计数共用匹配的任务。功能、修复、重构、优化、维护五类之和等于任务数。收起明细不改变结果，区间说明和零项基线不增加任务。“功能中新增”是功能的子集，旧日志可能只有区间合计，按关键词筛选时隐藏。

记录区间提交和代码增删行按所选项目与区间各计一次。类别或关键词无法拆分一次提交涉及的多项任务，切换它们时保留这些 Git 数字。增删行取区间首尾的 Git 文本差异，包含配置和文档。缺统计时使用 `null`，页面显示“未核实”。仓库累计提交始终取最新已记录 HEAD。

公开目录 `windows` 包含区间键、执行时间和统计。已有 `months` 和分仓 `commitMonths` 可供数据读者使用。

### 核对筛选统计

先区分两个问题。核对“比上次多了多少”时，比较前后两版已保存的范围和任务键。同日追加或合入较早的提交都可能带来日期不晚于上次截止日的新任务。核对“指定日期内有多少”时，按站点时区和起止日核对任务日期。若站点按采集批次展示，先核对批次能否完整对应指定日期，单列日期缺失或边界不明的条目。

1. 先记录用户指定的起止日期和项目范围。用 `dist/data/catalog.json` 的 `windows[]` 核对 `from`、`to`、`key`、`collectionAt` 和参与项目。全站 `stats`、自然月和最后一次采集可能对应不同范围。指定区间跨批次时逐仓核实覆盖与重叠，说明缺口，避免只改日期标签或重复相加。
2. 按相同范围从 `dist/data/projects/<repo-id>.json` 的 `ranges[].entries` 逐项按 `category` 计数，和对应的 `windows[].stats.changes`、`byCategory` 核对。总数碰巧相同时再比较任务键和正文。分仓原件缺段或节点落后时交给 `home-project-changelog` 核实。原件正确而导出落后时检查展示范围和构建回执，再刷新。
3. 打开跨项目页和一个有记录的项目详情页。依次查看累计、指定区间、一个有匹配的类别、无匹配关键词，再清除筛选。有多个区间时选取任务分布不同的两段互切。每一步比对顶部任务数、五类各项、区间和项目小计及实际匹配任务行。无匹配时任务和五类均为零，清除后恢复累计。通过 HTTP 打开时刷新带筛选参数的网址，再核对一次。
4. 若公开 JSON 正确，明细随筛选变化但顶部不变，检查 `site/public/home-assets/app.js` 的 `initTimeline` 和[模板升级结果](#更新已有模板)。核实顶部 `[data-stat="changes"]`、五类 `[data-kind]` 与 `#timeline-count` 均已更新。此时无需重采 Git。仅线上出错时比对线上 HTML、脚本与公开 JSON 是否来自同一版 `dist/`，再查部署前缀和缓存。

构建成功或 HTTP 200 只能说明产物已生成或页面可达。交付时给出实际筛选的范围、任务数和五类数，区分已核对的数据与未能操作的页面。

## 更新和安全切换

若 `publishCommits` 或 `excludePaths` 改变，或贡献明细与日志节点不一致，按[启用或激活网站](#启用或激活网站)补采并核对覆盖。只改日志文字、展示配置、图片、已核实的身份映射或模板时，从 Home 根运行 `node .agents/skills-hub/home/website/scripts/site.mjs refresh`。刷新使用已保存数据，缺少新登记项目的日志时在回执列出。需要补采时执行[激活](#启用或激活网站)。分别报告各仓保存结果和网站结果。

刷新在网站目录串行运行。候选制品在 `.cache/`，核对页面、链接、索引和公开数据后替换 `dist/`。上一份完整制品保留于 `.cache/previous-dist/`。可用 `refresh --force` 强制重建。刷新只使用 Home 登记、成功日志、已有贡献明细、身份配置、公开素材和站点工程。

## 更新已有模板

`refresh --force` 只重建当前站点。升级技能后运行 `init.mjs` 或激活，检查 `site/public/home-assets/app.js` 与 `site/templates/` 中的 `layout.mjs`、`ledger.mjs`、`pages.mjs` 是否配套。旧脚本只更新明细时，即使新日志已写入，顶部仍会停留在构建时的累计值。

独立维护模板和配置解析的站点可在自己的 `site.config.json` 声明 `managedTemplates: false`。初始化保留现有工程，不补回已删除的默认页面。保留 `scripts/site.mjs` 入口，由站点自行合并筛选修复。若该入口的 `sources` 回执指定 `collectContributions: false`，激活仍核对 Git 日志，跳过贡献明细采集。标准模板沿用默认设置。

初始化或激活时，程序逐个比对本机文件与已识别的发布模板。完整匹配的文件可自动升级。初始化回执用 `updated` 列出自动升级的路径，用 `conflicts` 列出已有修改的文件。激活回执用 `templateConflicts` 提示配置以外的定制文件。已有身份映射、项目日志和用户图片会保留。需要为有修改的站点脚本或页面合并更新时，在临时 Home 生成一份可比较的模板。下面以 PowerShell 为例。

~~~powershell
$website = (Resolve-Path .agents/skills-hub/home/website).Path
$templateHome = Join-Path ([IO.Path]::GetTempPath()) ('home-website-' + [guid]::NewGuid())
New-Item -ItemType Directory -Path $templateHome | Out-Null
node .agents/skills/home-website/scripts/init.mjs --home $templateHome
$templateSite = Join-Path $templateHome '.agents/skills-hub/home/website'
$templateBackup = Join-Path $templateHome 'backup'
New-Item -ItemType Directory -Path $templateBackup | Out-Null
Copy-Item -LiteralPath "$website/scripts","$website/site" -Destination $templateBackup -Recurse
git diff --no-index -- "$website/scripts" "$templateSite/scripts"
git diff --no-index -- "$website/site" "$templateSite/site"
~~~

`git diff --no-index` 返回 1 表示有差异。逐文件应用模板改动，合并用户编辑，沿用原工程的标题、展示设置和正式日志。应用后重新激活并检查统计与公开日志链接。需要撤回模板改动时，恢复备份并再次刷新。

## 修复本地刷新

1. 缺依赖时在网站工程运行 `npm ci`。缺 `repos.json` 时核对 Home 根。项目日志 JSON 损坏或丢失时，由 `home-project-changelog` 核对或恢复。
2. 刷新中断时核对 `.refresh.lock/owner.json` 中的主机和 PID。确认原进程结束后运行 `node .agents/skills-hub/home/website/scripts/site.mjs recover`，再刷新。恢复会在需要时把上一份完整制品放回 `dist/`。
3. 身份重叠时核对 `contributors.json`。明细过期时重新激活，如校验失败则保留原件，核对来源并用 `home-project-changelog` 的 `contributions --rebuild` 重采。`audit` 可检查当前展示范围的输入，不会改动日志。
4. 公开预览发现需隐去的文字时，编辑产生该文字的登记、项目 JSON 或展示设置，再刷新并核对该项及其搜索结果。

## 交付静态产物

按部署目标设置 `base` 后重建。将整个 `dist/` 交给支持目录下 `index.html` 和真实 404 的静态主机。部署后匿名访问首页、跨仓时间线、两个项目的深链接、公开 JSON 和未知路由，在实际地址[核对筛选统计](#核对筛选统计)。按站点启用范围检查个人热力图和项目提交。保留成功部署版本与上一版本的制品供回退。
