# Home 网站的初始化、刷新与发布

## 打开已构建的网站

双击 `.agents/home/website/dist/index.html` 即可离线浏览。浏览器允许本地脚本时，项目导航、筛选、搜索和主题切换都可使用。移动或分享制品时，保留整个 `dist/` 目录。

验证托管路径或 HTTP 404 时，从 Home 根运行：

~~~powershell
npm --prefix .agents/home/website run preview
~~~

在浏览器打开终端输出的地址。默认是 `http://127.0.0.1:4173/`，配置了 `base` 的站点会显示对应的路径。终端保持运行，按 `Ctrl+C` 结束预览。

端口被占用时，运行 `node .agents/home/website/scripts/site.mjs preview --port 4174` 改用 4174。

## 初始化与构建

在确认的 Home 根运行以下命令。单装网站技能即可，工程生成后也可以独立构建。记录中的 `repos.json` 由 home-setup 提供。

~~~sh
node .agents/skills/home-website/scripts/init.mjs --home .
npm --prefix .agents/home/website ci
npm --prefix .agents/home/website run build
~~~

构建回执包含 `built` 或 `unchanged`、站点前缀、公开项目数、条目数、统计和输入诊断。重新初始化只补缺并报告与模板不同的文件，保留本地内容。

## 更新已有模板

更新已安装的 `home-website` 技能后，从实际 Home 根在临时目录生成一份新模板。将原网站的脚本和站点源文件备份，再比较两个版本。以下为 PowerShell 示例。

~~~powershell
$atlasSite = (Resolve-Path .agents/home/website).Path
$atlasScratch = Join-Path ([IO.Path]::GetTempPath()) ('home-atlas-' + [guid]::NewGuid())
New-Item -ItemType Directory -Path $atlasScratch | Out-Null
node .agents/skills/home-website/scripts/init.mjs --home $atlasScratch
$atlasNew = Join-Path $atlasScratch '.agents/home/website'
$atlasBackup = Join-Path $atlasScratch 'backup'
New-Item -ItemType Directory -Path $atlasBackup | Out-Null
Copy-Item -LiteralPath "$atlasSite/scripts","$atlasSite/site" -Destination $atlasBackup -Recurse
git diff --no-index -- "$atlasSite/scripts" "$atlasNew/scripts"
git diff --no-index -- "$atlasSite/site" "$atlasNew/site"
~~~

`git diff --no-index` 返回 1 表示找到差异。逐文件应用模板变更，原样使用模板的文件可直接从新版本复制，改过的文件合并差异。`site.config.json` 和 Home 的登记、日志及状态沿用手头版本。此版使用原有依赖锁定，缺依赖时在实际网站目录运行 `npm ci`。执行 `node .agents/home/website/scripts/site.mjs refresh` 并核对排除项、统计与原文链接。需要撤回时，用备份恢复刚合入的文件并重新刷新，上一份成功制品也留在 `.cache/previous-dist/`。

## 公开字段与数据来源

修改网站工程中的 `site.config.json`。`title` 是网站标题，`base` 为 `/` 或以斜线结尾的部署前缀，例如 `/portfolio/`。`scope` 为 `all`。`publicGroups` 缺省为空。`overrides` 以登记项目 ID 为键，可设置 `displayName`、`summary`、`docsUrl`、`repoUrl`、`hidden` 或 `showChangelog`。

- 公开集合取当前登记、`changelogs/state.json` 中成功保存的记录和展示配置。已保存且匹配正文的零项基线有公开区间。排除无状态、仅 Markdown、撤登、`hidden: true` 或 `showChangelog: false` 的项目。目录、详情、日志、搜索、JSON 和统计使用同一集合。
- 分组仅公开与 `publicGroups` 同名的登记值。源码与文档入口取站主明确提供的 HTTPS 地址。本机路径、内部引用和原始状态留在 Home。
- `changelogs/<id>.md` 是可编辑的展示原文。以日期、区间提交数和统计核对成功段。正文按文本生成，保留已匹配日期段、区间说明与可公开的无日期补记。缺少对应成功记录的日期段留在 Home。应公开项目有 pending、成功正文缺失或无法核对时，刷新失败并保留上一份完整制品。
- `dist/data/catalog.json` 提供站点 `stats`、项目清单和 `windows`。`dist/data/projects/<id>.json` 提供项目 `stats` 和各区间 `ranges[].stats`。区间和条目有独立键，单条摘要沿用所属段的日期。人工调整段内顺序可能改变基于条目序号的旧链接。

## 时间线与统计

连续的观测截止日划分全站窗口。首窗显示“截至”首个截止日，后续窗口从上一个截止日的次日开始。每段只进自己的结束日窗口，保留原始起止日。项目详情按区间结束日倒序，全文保留日志文件的段落顺序。

首页和时间线统计全部公开区间，详情和单仓日志统计该项目的所有区间。展开“本窗全部记录统计”可看对应窗口。筛选命中单独计数。提交数为所含原区间的提交数合计，变更总数为五类条目数之和。

“功能（含新增能力）”也包含重要的预期行为变化。若已核实某段的独立新增条数，可在该段原统计表添加 `新增` 列。

| 变更总数 | 功能 | 修复 | 重构 | 优化 | 维护 | 本次提交 | 新增 |
| ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 3 | 2 | 1 | 0 | 0 | 0 | 4 | 1 |

新增取 0 到该段功能条数之间的整数。没有功能的核实段为 0。有功能且缺少新增列的段显示“未单列”。范围内任一段未单列时，新增合计也显示“未单列”，公开 JSON 的 `added` 为 `null`。现有日志可直接构建，补齐精确新增数据时再按证据修订原段。

## 更新和安全切换

完成一批登记或 Git 日志保存后，从真实 Home 根调用 `node .agents/home/website/scripts/site.mjs refresh`。手改 Markdown、网站展示设置或模板之后也用该命令。只读查询、同节点无变化和仅清除 pending 回执没有新的展示内容。正常批次更新时独立报告各仓保存结果和网站结果。

刷新按网站目录串行。构建候选在 `.cache/`，核对页面、链接和索引后才替换 `dist/`。上一个完整产物保留于 `.cache/previous-dist/`。重新构建可加 `--force`。构建输入仅使用 Home 登记、日志和站点工程，安装完成后无需子仓可用。

## 修复本地刷新

1. 缺少依赖时在网站工程运行 `npm ci`。`repos.json` 缺失先核对是否指向正确的 Home。日志 pending、损坏或正文缺失先交 home-project-changelog。
2. 中断后核对 `.refresh.lock/owner.json` 中的主机与 PID。原进程确认结束后运行 `node .agents/home/website/scripts/site.mjs recover`，再从最新输入刷新。恢复会在需要时将上一版完整产物放回 `dist/`。
3. 若构建或发布前预览出现需隐去的文字，回到登记、源 Markdown 或 `site.config.json` 修订并刷新。构建回执可检查本轮项目增删及日志解析诊断。

## 交付静态产物

在部署前按目标设置 `base` 并重建。将 `dist/` 作为静态制品，供 GitHub Pages、Nginx 或其他静态主机读取。目标必须能提供目录下的 `index.html` 和真实 404。配置后用匿名访问核对站点首页、跨仓时间线、两个不同仓的深链接和未知路由。保留成功部署版本和上一版本的制品作为回退依据。
