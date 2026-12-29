---
name: home-website
description: 创建、刷新、预览或部署 Home 多项目展示站。按采集区间浏览变更日志，排查切换区间后任务数或五类统计不变的问题。配置项目卡片、产品介绍、提交、贡献榜、账号归并与个人热力图。激活时通过 home-project-changelog 补采 Git 日志与已启用的贡献明细。
---

# Home 项目展示站

确认实际 Home 根，读取其中的 `.agents/skills-hub/home/AGENTS.md` 和本次相关设置。按[网站操作](references/website.md)执行。

| 要做的事 | 入口 |
| --- | --- |
| 首次启用、显式激活或初始化时选用网站 | 运行 `node .agents/skills/home-website/scripts/activate.mjs --home .`，按回执补采缺失日志和增量，再重跑至成功构建。可用 `--title` 为新站命名。 |
| 配置项目介绍、封面、头像或贡献统计 | 按[项目卡片与贡献者](references/contributors.md)配置，核实公开范围。 |
| 只核对排行或热力图 | 先查已有页面和公开 JSON。需要确认覆盖时只运行 `node .agents/skills-hub/home/website/scripts/site.mjs audit`，不改映射、不刷新。 |
| 已授权归并账号 | 按[采集与归并](references/contributors.md#采集与归并)在本机用 `identities` 核实归属，确认后更新 `contributors.json`，运行 `audit` 和 `refresh`。 |
| 日志或展示项更新 | 已有日志的文字、名称、图片或展示时区变更后运行 `node .agents/skills-hub/home/website/scripts/site.mjs refresh`。`publishCommits` 或 `excludePaths` 改变，或明细与日志节点不一致时，重新激活并核对贡献覆盖。 |
| 指定最新区间、任务或分类数字没变 | 按[核对筛选统计](references/website.md#核对筛选统计)确认起止日期、项目与采集批次，逐层比对分仓日志、公开 JSON 和筛选后的页面。 |
| 浏览已构建的网站 | 双击 `dist/index.html`，或运行 `npm --prefix .agents/skills-hub/home/website run preview` 打开输出的 HTTP 地址。 |
| 上次构建中断或启动失败 | 按[修复本地刷新](references/website.md#修复本地刷新)核对进程并恢复。 |
| 发布到指定目标 | 部署已验证的 `dist/`，按托管目标回读线上版本。 |

激活回执为 `needs-analysis` 时，按 `review` 中的冻结区间调用 `home-project-changelog` 取证、整理并保存。冻结快照留在 `temp/skills-hub/home/`，正式日志写入 `.agents/skills-hub/home/website/changelogs/`。所有可补采项目处理后重跑激活。同一节点复用已有日志。配置了明确项目范围时，补采和展示均采用该范围。

站点从 `repos.json` 的 `projectNames` 读取首选名称，目录、区间明细、日志和搜索共用该名称。发布范围按稳定 ID 配置。仅有日志的项目可用 `projectIds` 显式纳入。

每仓的 `.agents/skills-hub/home/website/changelogs/<repo-id>.json` 保存成功区间、任务与提交统计。编辑该文件的展示文字和补记可直接重建。网站链接提供从源文件导出的[公开 JSON](references/website.md#公开字段与数据来源)。

同一提交只计一次。贡献者只比较提交次数与新增行数，按 Git 提交者时间分日。明细、身份规则和待归并清单留在 Home。默认隐藏 Git 消息和提交标识，只发布核对过的 `dist/`。

更新日志、统计或模板后，在跨项目页和单项目页[核对筛选统计](references/website.md#核对筛选统计)。发布后在实际地址复验。交付时说明构建状态、制品位置或浏览地址、未纳入的项目、核对的区间和任务分类结果。启用贡献统计时说明覆盖范围与待归并数量。
