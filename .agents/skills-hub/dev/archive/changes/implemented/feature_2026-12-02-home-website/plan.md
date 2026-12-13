# 实施与部署计划

Home Atlas V2 已在真实 Home 中落地。票据 01 至 03 分别记录安装、浏览和刷新验收。站名、视觉主题和部署前缀可在使用者工程调整。[规格](spec.md) · [数据方案](changelog-data.md) · [原型与走查记录](prototype-review.md)

## 交付切片

| 顺序 | 访客或管理者可以完成的事 | 验收位置 |
| --- | --- | --- |
| 00 · 已完成调研 | 比较七种方案与真实案例，查明本地工程边界，用三个登记项目验证静态构建和子路径 | [调研票据](tasks/00-research.md) · [实测报告](evidences/00-research.md) |
| 01 · 项目目录与初始化 | 单装网站技能，在目标 Home 初始化工程。即使没有子仓 checkout，也可浏览全部登记和缺日志状态，改完品牌设置可重建 | [项目目录票据](tasks/01-catalog.md) |
| 02 · 项目日志与跨仓时间线 | 从目录读单仓全部可公开记录，从总体时间线追到来源。能区分同日多段、零项基线、旧格式和缺失输入，并验证中文检索 | [日志票据](tasks/02-timeline.md) |
| 03 · Home 更新和静态发布 | 一次登记或一批日志保存触发一次刷新。从干净候选产物做根路径/子路径预览，可将同份产物交给选定托管服务 | [刷新与部署票据](tasks/03-refresh-deploy.md) |

站内收录项目 docs 是下一阶段扩展。第一版可在详情页挂已有公开文档 URL。首次确有导入需求时，选择两个不同仓库的真实文档子树验证命名空间、相对资源和源修订，再决定文档版本方案。[文档接入契约](spec.md#后续接入各仓-docs)

## 使用者将如何操作

下列命令是拟交付的接口，须在票据实施后从**使用者的 Home 根**执行。`npm run build` 对应网站的完整刷新，供人和 CI 共用。Home 技能直接调用项目内 `scripts/site.mjs refresh`。配置文件的 `base` 对应站点实际挂载位置。

```sh
node .agents/skills/home-website/scripts/init.mjs --home .
npm --prefix .agents/home/website ci
npm --prefix .agents/home/website run build
npm --prefix .agents/home/website run preview
```

第一次从已锁定的依赖安装，平时在网站内构建。预览通过本地 HTTP 地址检查资源、搜索、全页刷新及未知路径。若只是读现有日志或登记项目，沿用各自 Home 技能。发生资料保存成功但站点刷新失败时，修正网站依赖或输入，重跑同一条构建命令即可追平。

## 部署到哪里

| 目的地 | 实施方法 | 选择条件 |
| --- | --- | --- |
| **GitHub Pages** | 在发布仓选择 Pages 的 GitHub Actions 来源。构建作业将通过检查的 `.agents/home/website/dist/` 作为 Pages artifact 上传，`index.html` 直接位于制品根。部署作业使用 `github-pages` 环境及 `pages: write`、`id-token: write`。用户/组织站或独立域名用 `/`，项目站用实际的 `/<发布仓库名>/` | 适合已有 GitHub 发布仓的使用者。私有 Home 能否直接启用 Pages 取决于方案和组织设置。也可在原环境构建，只把产物交给单独的发布仓。[GitHub 自定义工作流](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages) · [VitePress 子路径部署](https://github.com/vuejs/vitepress/blob/v1.6.4/docs/en/guide/deploy.md) |
| **自有静态服务器 / Nginx** | 将完整 `dist/` 传到新的版本目录，按站点前缀挂载，提供目录 `index.html`、CSS、JS、字体和真实 404。验证深链接后切换当前版本。需要时切回上一次仍可公开的制品 | 适合已有服务器或需自行控制域名、缓存和版本切换。访客端只需静态文件，生产机无需安装 Node 或获取子仓 |
| **Cloudflare 静态资产** | 可在可信环境预构建并上传 `dist/`。已有 Pages 项目可按其 Direct Upload 模式发布。新建站可选 Workers Static Assets，将资产目录指向同一份产物 | 适合源 Home 留在本机或私有 CI 的情况。按所选产品核对项目、路由和发布回执。[Pages Direct Upload](https://developers.cloudflare.com/pages/get-started/direct-upload/) · [Workers Static Assets](https://developers.cloudflare.com/workers/static-assets/get-started/) |

如果 CI 能读取 Home 的登记、日志与网站工程，runner 可以直接构建，无需检出所有业务仓。若 runner 不能读私有 Home，则在能读源资料的环境生成制品，只向发布目标交付制品。仓库路径 `.agents/home/website/` 属于构建机，公众 URL 使用 `/projects/…` 等站内路径。静态主机根只指向通过校验的 `dist/`。

GitHub 识别发布仓根 `.github/workflows/` 的工作流文件。默认 Home Git 范围收拢了根目录内容，采用同仓部署时须核对该文件实际受跟踪，或选独立发布仓承载工作流。普通 Home 安装不创建云资源或启用流水线。真正上线时记录托管项目、部署版本与公开 URL，用匿名访问检查首页、两个不同仓的深链、资源及未知路径。[Home Git 约定](../../../../../../../skills/home/home-setup/references/git.md) · [GitHub Pages 发布来源](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

选择同仓自动发布时，建议由 Home 中 `.agents/home/repos.json`、`.agents/home/changelogs/` 和 `.agents/home/website/` 的正式源码变更触发，并保留手动重建入口。用同一部署队列处理同一站点的发布。子仓新提交要等原日志技能将对应区间保存到 Home，才成为站点的下一次输入。

## 实施时如何验证

- 在隔离 Home 验证单包安装、重复初始化和模板升级，保留用户已经改动的工程。用真正的 npm tarball 安装并运行 `npm ci`、构建和预览。检查网站工程不依赖本仓的绝对路径或兄弟技能源码。
- 用两个不同仓库、一个无日志项目、同名别名、孤立旧日志、同日多段、基线、手写内容以及暂不可达的 checkout 核对页面。逐页回读公开字段、日期、分类和计数，对 HTML、浏览器包、搜索索引和所有公开附件核对展示范围。
- 测试 `/` 与 `/portfolio/`，通过 HTTP 直达各仓页面、刷新、用键盘和窄屏访问、禁用 JavaScript 阅读正文。分别用项目 ID、完整中文变更以及句中短词查找。有多条结果时核实链接确实落到目标项目。
- 给有内容的目标制造过期输入、并发刷新和失败构建。上一次可用站点应能继续浏览。重试不重复累计，不用网站错误撤销已成功的登记或日志。从范围移除项目后，重新检查旧页面、索引和平台缓存的实际可见性。
- 技能及文档落地后运行 `npm run check`。初始化、更新接入或校验行为变化时运行 `npm run check:full`，分发模板进入包时运行 `npm run check:package`。在使用者工程另做 Windows 和最低 Node 版本检查。就本次观察到的 Windows Node 22.14 日志写入问题单独复验。网站读取与原日志写入可分开验收。[调研证据](evidences/00-research.md)

执行首个实际结果后更新对应票据的同名报告。所有实施票据及所选交付点完成后，再形成这个 Change 的整体验收。
