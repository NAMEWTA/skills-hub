---
name: home-website
description: 把 Home 中已登记项目的 Git changelog 生成可部署的静态展示站，按项目、月份、模块关键词和类别查看任务及提交统计。用于创建、刷新、预览或部署多项目变更展示，承接 home-project-changelog 已保存的日志。
---

# Home 项目展示站

先确认实际 Home 根，读取其 `.agents/home/AGENTS.md` 和本次相关设置。按[网站操作](references/website.md)选择入口。只要求查看或定位项目时使用现有 Home 方法。

| 要做的事 | 入口 |
| --- | --- |
| 显式启用网站或完整初始化时选用网站 | `node <本技能目录>/scripts/init.mjs --home "<实际 Home 根>"`，然后在生成的网站工程安装锁定依赖、构建并预览 |
| 重新生成最新页面，或接续登记与日志批次 | 从实际 Home 根运行 `node .agents/home/website/scripts/site.mjs refresh` |
| 浏览已构建的网站 | 打开 `dist/index.html` 离线浏览，或运行 `npm run preview` 并访问输出的 HTTP 地址。按构建回执核对公开项目、条目数、排除项和诊断 |
| 上次构建中断或启动失败 | 按[修复本地刷新](references/website.md#修复本地刷新)核对进程、恢复已有产物并重试 |
| 发布到指定目标 | 使用已验证的 `dist/`，按实际托管目标回读线上版本 |

首页突出公开项目、任务及 Git 提交。项目卡直接给出累计提交和任务量，详情与跨仓时间线默认显示每月的任务正文。构建时按登记、成功记录和展示设置选取公开项目，核对结构化任务与 Markdown 后导出 `dist/data/`。[公开字段与统计](references/website.md#公开字段与数据来源) · [更新已有模板](references/website.md#更新已有模板)

任务结束时说明构建状态、地址或制品位置、未纳入的项目和诊断。Home 更新成功但站点待刷新时分别报告，重试网站命令即可。
