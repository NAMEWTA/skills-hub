# Home 项目网站本机验收

2026-12-02 完成本 Change 的技能、网站工程、本机交付和静态制品。用户确认的 V2 是页面与交互依据。正式站在 `D:/Document/code/.agents/home/website/`，`dist/` 是通过校验的制品。实测本机根路径显示 11 个登记项目、5 个有日志的项目、5 个完整日期组与 641 条具体变更。[实施授权](source/implementation-request.md) · [V2 走查](prototype-review.md)

| 交付 | 实际结果 |
| --- | --- |
| Home 技能 | `home-website` 可单独安装。实际 Home 已安装网站技能，并更新已知版本的 setup、workflow 和 project-changelog。网站按明确请求初始化，重复运行可补缺并保留本机设置。原有导航入口和业务记录由原 owner 使用 |
| 网站 | VitePress 1.6.4 静态多页。首页、项目目录、单仓正文、跨仓时间线、全站搜索和控制台预览可用。项目外链通过网站设置声明。登记、日志 Markdown 继续由各自技能维护，静态分仓 JSON 与页面来自同一公开内容 |
| 刷新 | 成功保存一批后可调用同一刷新命令。重复刷新保持制品字节和修改时间。异常、并发、撤项、路径切换及上版恢复在隔离工程核对 |
| 可移植性 | 从实际 npm tarball 安装后重新初始化，重新安装锁定依赖。在 Windows Node 22.14.0 和没有项目 checkout 的 Home 中完成构建。检查根路径、`/portfolio/`、静态资源、深链接和 HTTP 404 |

桌面和手机实测行为见[目录报告](evidences/01-catalog.md)、[时间线报告](evidences/02-timeline.md)及[刷新报告](evidences/03-refresh-deploy.md)。原件位于 `temp/dev/2026-12-02-home-website/integration/implementation/`，其中 `fixture-result.json` 记录最终包的隔离执行，`browser-results.json` 记录真实站浏览。

`npm run check`、`npm run check:package`、19 项新增及相关校验测试、Node 22.14.0 项目日志的 18 项测试通过。整仓 `check:full` 受当前 Windows 符号链接权限限制，安装器回滚的两个重定向用例失败。同主机从改动前的 `43440e5` 解包重跑该安装器测试文件，复现相同两项失败。两份运行日志是 `baseline-persistence.log` 和 `current-persistence.log`。实际安装的 Codex 技能目录可用，新 Claude 链接因 EPERM 跳过。

线上目标、域名和平台尚未指定。本次验收覆盖本机网站与可发布静态制品，线上匿名验证与回退以实际部署为准。[部署方案](plan.md#部署到哪里)

## 2026-12-02 归档记录

Home 网站技能、用户确认的 V2 体验和本机静态制品已交付。线上发布由实际托管目标决定。 最近一笔修改原 Change 的提交为 `7e26abf`。原目录为 `.agents/dev/changes/2026-12-02-home-website/`，归档至 `.agents/dev/archive/changes/implemented/feature_2026-12-02-home-website/`。
