# Home 多仓库项目展示站

本 Change 建议用一个 **VitePress 静态站**展示 Home 登记的全部项目。访客可以从项目目录进入单仓详情，也可以在同一条时间线上查看各仓库已经记录的 Git 变更。管理者继续在 Home 登记项目、整理日志，再用同一份网站工程预览和发布。

**Home Atlas V2** 已按用户批注改为密集时间线。每组显示完整运行区间，每行显示项目、类别和一条具体变更。用真实 Home 的 11 个登记项目和 641 条变更验证了这套读取方法，随 Change 保存的离线样例另演示多仓覆盖相同日期的情形。正式技能与本机网站已交付。线上发布以选定的部署环境为准。[直接打开时间线](prototype/v2/changelog/index.html) · [日志数据方案](changelog-data.md) · [原型走查记录](prototype-review.md)

## 这次需要决定什么

| 问题 | 建议 |
| --- | --- |
| 站点从哪里取数 | `.agents/home/repos.json` 决定有哪些项目，`changelogs/<repo-id>.md` 提供项目日志。两者按稳定的 `repo.id` 关联。项目没有日志也进入目录 |
| 网站代码放在哪里 | 技能仓库在 `skills/home/home-website/` 分发通用模板和初始化工具。使用者在自己的 `.agents/home/website/` 获得完整、可修改、可独立构建的工程 |
| 何时生成和更新 | 首次明确启用网站，或在完整 Home 初始化时选用网站。此后登记和日志成功保存时合并触发一次本地刷新，也可以单独运行网站技能 |
| 什么可以部署 | 校验通过的 `website/dist/`。默认按本需求呈现全部登记项目，展示字段和日志正文按公开规则投影。部署目的地、账号和域名留到实际发布时选择 |
| 项目文档如何接入 | 首期详情页支持项目已有的公开文档网址。需要统一搜索和导航时，再按项目 ID、固定修订和指定子目录导入经过选择的文档 |

## 阅读顺序

1. [选型调研](research.md)比较 VuePress、VitePress、Astro/Starlight 等方案，列出 GitHub 实例、版本依据和 `cde-agent` 的可复用做法。
2. [产品与架构规格](spec.md)给出页面、目录树、数据来源、更新、公开范围、部署和文档扩展契约。
3. [实施计划](plan.md)列出可独立验收的切片、部署步骤和完成条件。
4. [已执行的调研验证](evidences/00-research.md)记录实际构建、对照条件、偏差和未验证项。

## 与既有工作的关系

用户先要求调研并创建 Change，随后要求制作原型，并确认按 V2 实施。项目登记和 Git 日志已由各自技能交付，原有 Change 继续解释这些数据如何产生。本站新增的是面向访客的读取、展示与构建能力。[调研需求原文](source/user-request.md) · [原型请求原文](source/prototype-request.md) · [实施授权](source/implementation-request.md) · [登记规格](../feature_2026-11-25-home-registry-v2/spec.md) · [日志规格](../feature_2026-12-01-home-project-changelog/spec.md) · [当前 Home 方法归属](../../../../../../../docs/home/method-ownership.md)
