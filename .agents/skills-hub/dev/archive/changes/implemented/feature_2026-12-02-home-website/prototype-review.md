# Home Atlas 原型走查

## V2 · 按运行区间逐条浏览变更

当前入口为 [V2 密集时间线](prototype/v2/changelog/index.html)。离线样例的 `2026.11.30 — 2026.12.05` 日期组收录 Atlas 两段和 Beacon 一段，共 18 条变更。完整样例有 6 个项目、12 个项目段、30 条变更。另用用户指定的 Home 在本机生成包含 11 个登记项目、5 个日期组、641 条变更的预览。两份页面使用相同的渲染器。本机真实资料保留在本轮 `temp/dev/`，Change 保存虚构样例和可重复运行的读取器。[用户的原图与要求](source/timeline-feedback.md) · [取数及启动方法](changelog-data.md)

| 用户要判断的效果 | V2 的操作和可见结果 | 实现定位 |
| --- | --- | --- |
| 日期属于一次记录覆盖的区间 | 起止日只在组标题出现。真实五份日志都结束在 12 月 1 日，各保留自己的起点。离线样例的 Atlas 两段和 Beacon 一段日期完全相同，各条可追溯回原段 | [分组、项目列与行链接](prototype/v2/source/ledger.mjs) 的 `windows`、`windowTable`、`row` |
| 大量日志可快速扫读 | 每行前两列为仓库 ID 和类别，第三列直接显示正文及影响标记。实测 1440 像素桌面，V1 首条摘要约 100 像素，V2 普通单行 30 像素，项目列 154 像素。390 像素窄屏项目列 92 像素，正文自然换行。320 像素宽也可读 | [表格与窄屏样式](prototype/v2/assets/site.css) 的 `.ledger-table`、`.repo-col` 与 `.change-cell` |
| 长区间可读全 | 默认每个长区间预览 8 行，一键展开本区间或全部区间。完整视图支持 `?view=all`。项目、类别和正文可组合筛选，与结果数联动。关键词命中已折叠的行也会展示 | [筛选、展开与 URL](prototype/v2/assets/app.js) 的 `initTimeline` |
| 从结果回到证据 | 项目列进详情，正文打开该项目原行，搜索结果也指向同一锚点。按浏览器后退恢复筛选。基线和零项另作区间说明，筛选无日志的登记项目可以清除条件重新查找 | [单仓行锚点](prototype/v2/source/pages.mjs) 的 `logPeriod` 与[条目索引](prototype/v2/source/render.mjs) |
| 从一份日志得到不同视图 | 每仓 JSON、各 HTML 页面及搜索都使用同一份可公开条目。真实预览逐项比对了全部 641 条的类别、标记、文字与区间提交数，另六个已登记项目的 JSON 均保留空区间列表 | [分仓读取与投影](prototype/v2/source/project-logs.mjs) · [示例 JSON](prototype/v2/data/projects/beacon.json) |

2026-12-02 使用 Ego Browser / Chromium 走查桌面浅色、390 像素深色、320 像素窄屏、离线文件直开及关闭站点脚本。真实预览中选 `cde-openapi`、`优化`，再输入“游标”，准确定位到第 47 条“限制过深的偏移分页并提示调用方使用游标”。关闭三个站点脚本后，641 行都能浏览并使用普通链接跳转。走查后将项目列收窄，复核了长正文换行。两次读取相同 Home 的生成文件逐字节一致。真实站的 19 个页面、680 处页内锚点和 652 条搜索记录已检查。运行记录、桌面与手机预览图在 `temp/dev/2026-12-02-home-website/integration/prototype-v2/`。

离线交付目录为 `prototype/v2/`，共 37 个文件。内容 SHA-256 为 `54f358875bb35671345d676e5db1438b0ac116bbffa8c35342101dd155e7f7e8`，可恢复的 Git tree 为 `f4e733cc9f54294b10722110d7f03e86016974da`，本仓本地引用为 `refs/prototypes/2026-12-02-home-website/v2`。已从此 tree 导出 ZIP 并核对解压后的指纹。仓库检查和 npm 实包检查通过，当前 Windows 环境因 EPERM 跳过 72 个 Claude 兼容符号链接。正式的发布白名单、并发切换和线上部署属于实施票据。本轮已在原技能的工具说明中补充跨仓只读边界，writer 继续按现有方式保存。[日志工具](../../../../../../../skills/home/home-project-changelog/references/tools.md#只读数据边界) · [实施计划](plan.md)

**V2 确认。** 用户在 V1 批注中认可完整时间线，并指定运行区间、具体内容和更高密度。2026-12-02 用户要求按已确认的原型和方案实施。V2 的页面与交互作为实施依据，真实数据和发布设置按规格接入。[实施授权](source/implementation-request.md)

---

## V1 · 原始走查归档

双击 [V1 固定首页](prototype/v1/index.html) 即可浏览当时的版本。样例以 2026-12-02 为截止日，包含 6 个虚构的登记项目，其中 5 个有日志，共 12 个有日期的区间。首页的横线表示日志覆盖的日期，圆点标记区间结束日，双圈表示同日多段，空心圈表示基线。表中的入口也可独立打开。

## 三条体验路线

1. **按项目看。** 从首页进入“全部项目”，选择“开发工具”。两个 Atlas 同名，可以按 ID 分辨，输入 `SDK` 后仅剩 `atlas-sdk`。打开 `atlas` 的详情可以阅读完整日志，或另开项目的公开文档样例。[项目目录](prototype/v1/projects/index.html) · [Atlas 详情](prototype/v1/projects/atlas/index.html)
2. **按变更看。** 在时间线选 Atlas 的 `atlas` 项目，同时出现两段 11 月 29 日至 12 月 2 日的记录。点击“修复包含空格的路径在 Windows 上打开失败的问题”直达第二段。也可从任意页打开搜索，输入“跨仓变更”，回车即到 Beacon 对应的区间。[跨仓时间线](prototype/v1/changelog/index.html) · [Beacon 完整日志](prototype/v1/projects/beacon/changelog/index.html)
3. **看资料更新后会怎样。** 从页脚的“原型演示”进入 Home 更新演示，保存 Harbor 的首次登记和首段日志。模拟一次构建失败时右侧仍是 6 个项目，再次刷新后变为 7 个项目、13 个区间。还可解除 Relay 的登记、清空登记、重置样例。这个页面单独模拟站主的操作。[更新演示](prototype/v1/demo/index.html)

## 设计依据与源码

这个 Change 为 Home 新建公开展示面。纸白底色、墨蓝标题、金色强调、吸顶导航和浅深主题沿用用户给出的 `cde-agent/docs/website`。查阅版本为 `3fe49a3bfcd56d7d27bf6c785e64f3ecab9b49e5`，依据是 `shared/brand.css` 的 `--wk-ink`、`--wk-paper`、`--wk-gold` 和 `shared/header.css` 的 `.wk-header`。Home 的三个主导航在窄屏排成第二行，仓库活动图、项目卡片和按日期组织的时间线服务于多仓阅读。本次采用 Home Atlas 作为样例站名。[本地工程对照](research.md) · [原型页框与项目卡片](prototype/v1/source/layout.mjs) · [主题与断点](prototype/v1/assets/site.css)

| 使用场景 | 页面上的操作与反馈 | 实施时可对照的位置 |
| --- | --- | --- |
| 首页与项目目录 | 访客可点活动图上的点打开日志，也可从项目卡进入详情。目录支持分组与关键字叠加，清除筛选回到六项，浏览器后退恢复已选条件 | `overview`、`chartLane`、`catalog`、`initCatalog`。 [首页](prototype/v1/index.html) · [页面源码](prototype/v1/source/pages.mjs) |
| 单仓详情与公开资源 | 展示项目用途、最近区间与入口。Quiet 保留登记并显示“尚无已记录变更”。Atlas 的“公开文档”和“源代码”分别另开可阅读的本地样例页 | `detail`、`resourceButtons`、`sample`。 [Quiet](prototype/v1/projects/quiet/index.html) · [文档样例](prototype/v1/samples/atlas-docs.html) |
| 跨仓时间线与准确定位 | 以区间结束日排序，可选定单仓。Atlas 两段日期相同的记录各有摘要和锚点。筛选 Quiet 得到空状态，可恢复全部项目 | `timeline`、`timelineRow`、`initTimeline`，Atlas 的 `#range-catalog` 与 `#range-paths`。 [排序与样例](prototype/v1/source/fixture.mjs) · [Atlas 全文](prototype/v1/projects/atlas/changelog/index.html) |
| 阅读不同口径的日志 | Folio 的基线统计全为零。Relay 的区间保留缓存说明，并区分“2 次提交、0 条变更”。Beacon 的无日期历史补记保留在单仓页，缺失数字标为未提供 | `repositoryLog`、`logPeriod`、`.stat-strip`。 [Folio 基线](prototype/v1/projects/folio/changelog/index.html) · [Relay 日志](prototype/v1/projects/relay/changelog/index.html) |
| 搜索与键盘 | 用页头搜索或 Ctrl+K 打开，中文词可匹配记录正文。方向键选择，Enter 打开，Escape 关闭并归还焦点。无结果时可直接改词 | `initSearch`、`#global-query`。 [交互源码](prototype/v1/assets/app.js) · [静态搜索索引](prototype/v1/assets/search-index.js) |
| 保存、失败与恢复 | 演示页把已保存资料和公开结果并列。失败保留上次结果，重试同步新清单，重复写入和刷新保持同一项目数，重置恢复初始视图 | `demo`、`initDemo`、`#demo-public`。 [演示页面源码](prototype/v1/source/demo.mjs) |

## 实际走查

2026-12-02 使用 Ego Browser 的 Chromium 打开最终版本。桌面视口为 1440 × 960，窄屏视口为 390 × 844，另以 320 像素宽复查首页图例和单仓日志。目录、详情、时间线与搜索在 390 像素宽度可操作，切换深色后跨页保持主题。同日两段在窄屏的区间导航中各有摘要。临时关闭三个站点脚本后，仍可从目录进入单仓日志，再用普通链接定位区间。从双击入口也实际走通了离线筛选与详情、日志跳转。

桌面逐项操作了上述三条路线和空态、返回、重复保存、失败重试。走查中修正了搜索框按 Escape 仅清空输入的问题，也给窄屏的同日区间补上可辨认的摘要。复验时从键盘搜索“跨仓变更”准确落在 Beacon 的 `#range-report`，关闭搜索后焦点回到原入口。子路径 HTTP 预览下检查了 18 个页面。含离线总入口在内，19 份 HTML 的 323 处文件和片段引用均能解析，其中有 69 处页内锚点。

桌面浅色首页、窄屏浅色首页、窄屏深色日志均用浏览器导出的有背景页面核对过排版。本轮运行原件位于 `temp/dev/2026-12-02-home-website/integration/prototype-v1/`。交互记录在该目录的 `*-journeys.json`，浏览器页面导出及其 PNG 在 `screenshots/`。

## 版本、恢复与本轮边界

可恢复的 V1 存放在 `prototype/v1/`，共 28 个文件，含预生成 HTML、离线样例、样式、交互脚本、生成器及可选的本地预览服务。该目录的 Git tree 为 `706210f2e1a2aa50e48bab80fcce870628da82fd`，本仓本地引用为 `refs/prototypes/2026-12-02-home-website/v1`。目录内容的 SHA-256 为 `e67a87704c57bedfe3c33827f20b66860d71354bac533a6099b2ee8e2d31625e`。从该对象导出快照可得到同一份资源，确认记录保存在目录外。

从仓库根可用下列命令导出保留原始 LF 换行的 ZIP。已经对导出后解压的目录和再次生成后的工作目录分别核对，两者均匹配上述指纹。

```sh
git -c core.autocrlf=false archive --format=zip -o temp/dev/2026-12-02-home-website/integration/prototype-v1/v1-lf.zip 706210f2e1a2aa50e48bab80fcce870628da82fd
```

从仓库根运行下列命令可按需提供 HTTP 预览，终端会显示挂在 `/portfolio/` 下的本机网址。直接打开 HTML 无需启动服务。修改样例后用同目录的 `render.mjs` 重生成页面与搜索索引。[预览服务](prototype/v1/source/serve.mjs) · [页面生成器](prototype/v1/source/render.mjs)

```sh
node .agents/dev/changes/2026-12-02-home-website/prototype/v1/source/serve.mjs
```

V1 的页面与数据均随 Change 保存。资料更新在浏览器内模拟，未来的 VitePress 工程、真实 `repos.json` 和 Markdown 解析、Home 刷新触发、公开字段检查、站内文档导入与部署，需要依规格分别接入和验证。已有的 VitePress 隔离构建和本轮用样例走查的结果分开记录。[原型请求](source/prototype-request.md) · [VitePress 构建实测](evidences/00-research.md) · [实施切片](plan.md)

V1 交付后的反馈涉及时间线的区间、行内容和密度，已在本记录的 V2 小节逐项对应。首页或其他页面尚无单独的用户确认记录。
