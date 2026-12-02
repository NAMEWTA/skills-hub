---
name: home-website
description: 初始化、刷新和预览 Home 已登记项目的静态展示站。用于「创建 Home 网站」「预览多仓变更时间线」「更新项目展示」或从登记和日志任务回写最新站点。项目登记由 home-setup 维护，Git 区间由 home-project-changelog 维护。
---

# Home 项目展示站

先确认实际 Home 根，读取其 `.agents/home/AGENTS.md` 和本次相关设置。按[网站操作](references/website.md)选择入口。只要求查看或定位项目时使用现有 Home 方法。

| 要做的事 | 入口 |
| --- | --- |
| 显式启用网站或完整初始化时选用网站 | `node <本技能目录>/scripts/init.mjs --home "<实际 Home 根>"`，然后在生成的网站工程安装锁定依赖、构建并预览 |
| 重新生成最新页面，或接续登记与日志批次 | 从实际 Home 根运行 `node .agents/home/website/scripts/site.mjs refresh` |
| 本地检查有哪些页面可以交付 | 从网站工程运行 `npm run preview`，按输出地址浏览，再核对构建回执中的公开项目、条目数、排除项和诊断 |
| 上次构建中断或启动失败 | 按[修复本地刷新](references/website.md#修复本地刷新)核对进程、恢复已有产物并重试 |
| 发布到指定目标 | 使用已验证的 `dist/`，按实际托管目标回读线上版本 |

公开模型取自登记与日志。跨仓视图以完整起止日分组，每行一个具体条目。`dist/data/` 提供静态目录和分仓 JSON。用户自定义样式和配置留在自己的网站工程。[公开字段与数据来源](references/website.md#公开字段与数据来源)

任务结束时说明构建状态、地址或制品位置、未纳入的项目和诊断。Home 更新成功但站点待刷新时分别报告，重试网站命令即可。
