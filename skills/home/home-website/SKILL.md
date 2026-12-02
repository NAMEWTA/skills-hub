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
| 浏览已构建的网站 | 打开 `dist/index.html` 离线浏览，或运行 `npm run preview` 并访问输出的 HTTP 地址。按构建回执核对公开项目、条目数、排除项和诊断 |
| 上次构建中断或启动失败 | 按[修复本地刷新](references/website.md#修复本地刷新)核对进程、恢复已有产物并重试 |
| 发布到指定目标 | 使用已验证的 `dist/`，按实际托管目标回读线上版本 |

公开模型取登记、已成功保存的日志和展示设置的交集。跨仓时间线按结束日划分观测窗口，窗口内按项目显示原段。目录先选项目再按日期查阅日志。站点、项目、窗口和单段的统计可从静态页面及 `dist/data/` 读取。[公开字段与统计](references/website.md#公开字段与数据来源) · [更新已有模板](references/website.md#更新已有模板)

任务结束时说明构建状态、地址或制品位置、未纳入的项目和诊断。Home 更新成功但站点待刷新时分别报告，重试网站命令即可。
