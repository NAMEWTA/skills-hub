# Home 网站的初始化、刷新与发布

## 初始化与预览

在确认的 Home 根运行以下命令。单装网站技能即可，工程生成后也可以独立构建。记录中的 `repos.json` 由 home-setup 提供。

~~~sh
node .agents/skills/home-website/scripts/init.mjs --home .
npm --prefix .agents/home/website ci
npm --prefix .agents/home/website run build
npm --prefix .agents/home/website run preview
~~~

构建回执包含 `built` 或 `unchanged`、站点前缀、公开项目数、条目数和每项读取诊断。`preview` 输出仅本机可访问的 HTTP 地址。可用 `npm --prefix .agents/home/website run preview -- --port 0` 自动选择空闲端口。重新初始化只补缺并报告与模板不同的文件，保留本地内容。

## 公开字段与数据来源

修改网站工程中的 `site.config.json`。`title` 是网站标题，`base` 为 `/` 或以斜线结尾的部署前缀，例如 `/portfolio/`。`scope` 为 `all`。`publicGroups` 缺省为空。`overrides` 以登记项目 ID 为键，可设置 `displayName`、`summary`、`docsUrl`、`repoUrl`、`hidden` 或 `showChangelog`。

- 默认从 `repos.json` 展示登记 ID 和用途。已解除登记的旧日志不会生成页面。无日志的登记项目仍有目录和详情。
- `hidden: true` 移除整个项目。`showChangelog: false` 保留项目详情。分组仅公开与 `publicGroups` 同名的登记值。源码与文档入口取站主明确提供的 HTTPS 地址。
- `changelogs/<id>.md` 是可编辑的展示原文。日期、单条正文、影响标记和可核实的统计进入页面。站点保留可公开的无日期历史补记和区间说明。正文按文本生成，显式链接设置负责外链。本机路径、内部引用数据和原始状态留在 Home。
- `dist/data/catalog.json` 与 `dist/data/projects/<id>.json` 从同一公开模型生成。各项目中的区间与条目有独立键，单条变更数据没有时间字段。人工重排某段条目会改变使用该段内序号的旧链接。

## 更新和安全切换

完成一批登记或 Git 日志保存后，从真实 Home 根调用 `node .agents/home/website/scripts/site.mjs refresh`。手改 Markdown、网站展示设置或模板之后也用该命令。只读查询、同节点无变化和仅清除 pending 回执没有新的展示内容。正常批次更新时独立报告各仓保存结果和网站结果。

刷新按网站目录串行。构建候选在 `.cache/`，核对页面、链接和索引后才替换 `dist/`。上一个完整产物保留于 `.cache/previous-dist/`。重新构建可加 `--force`。构建输入仅使用 Home 登记、日志和站点工程，安装完成后无需子仓可用。

## 修复本地刷新

1. 缺少依赖时在网站工程运行 `npm ci`。`repos.json` 缺失先核对是否指向正确的 Home。日志 pending、损坏或正文缺失先交 home-project-changelog。
2. 中断后核对 `.refresh.lock/owner.json` 中的主机与 PID。原进程确认结束后运行 `node .agents/home/website/scripts/site.mjs recover`，再从最新输入刷新。恢复会在需要时将上一版完整产物放回 `dist/`。
3. 若构建或发布前预览出现需隐去的文字，回到登记、源 Markdown 或 `site.config.json` 修订并刷新。构建回执可检查本轮项目增删及日志解析诊断。

## 交付静态产物

在部署前按目标设置 `base` 并重建。将 `dist/` 作为静态制品，供 GitHub Pages、Nginx 或其他静态主机读取。目标必须能提供目录下的 `index.html` 和真实 404。配置后用匿名访问核对站点首页、跨仓时间线、两个不同仓的深链接和未知路由。保留成功部署版本和上一版本的制品作为回退依据。
