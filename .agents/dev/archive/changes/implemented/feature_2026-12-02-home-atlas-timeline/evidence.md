# Home Atlas 时间线、目录与统计验收

2026-12-02 按已确认的浏览原型完成实施和统计增补。在时间线内，同一截止日的原段共用一个观测窗口，窗口内按项目归集。项目目录进入单仓后按结束日浏览原区间。目录、页面、搜索、路由和数据使用同一组已登记、已成功保存并能核对正文的公开项目。[用户授权](source/implementation-request.md) · [规格](spec.md) · [原型确认](prototype-review.md)

| 验收 | 实际结果 |
| --- | --- |
| 公开资格 | 实际 Home 展示 5 个具备成功区间的登记项目。隔离验证仅有 Markdown、撤登、隐藏、待确认事务、部分正文及状态异常。输入不能核对的刷新保留上一份完整制品。 [验收](evidences/01-public-projects.md) |
| 时间线与目录 | 5 个原段共用“截至 2026.12.01”的窗口，保留各自起止日和全部 641 个条目键。从过滤结果可以定位到对应项目的原文。 [验收](evidences/02-observation-windows.md) |
| 静态制品 | 本机实际 Home 已更新，连续刷新结果为 `unchanged`。在根路径、带前缀的隔离地址和 `file://` 检查页面、资产、深链与筛选。核对窄屏、缺页和关闭脚本后的静态阅读。 [验收](evidences/03-artifact-acceptance.md) |
| 统计 | 全站、窗口、项目及原段使用同一口径。全站共 641 条，区间提交数之和 2,861，功能 400、修复 155、重构 42、优化 44、维护 0。历史正文的独立新增数未单列，站点也通过了明确给出新增数和零项基线的隔离验证。 [分仓与分类核对](evidences/04-public-statistics.md) |

版本 `0.1.48` 已完成 npm 和 GitHub 发布。三平台发布验证通过，公开制品的版本、标签及下载字节与摘要已回读核对。本次站点验收覆盖实际本机 Home 和可发布的静态制品。[发布记录](../../../../deploy/npm/releases/0.1.48.md) · [GitHub Release](https://github.com/NAMEWTA/skills-hub/releases/tag/v0.1.48)

## 2026-12-02 归档记录

以 `feature` 归档。归档前源码与 Change 在发布提交 `586e593f412decdc86e439498a914d7ac85073df`。原目录为 `.agents/dev/changes/2026-12-02-home-atlas-timeline/`，归档至 `.agents/dev/archive/changes/implemented/feature_2026-12-02-home-atlas-timeline/`。保留确认的原型、来源、讨论、规格与验收证据。[现行维护脉络](../../../../notes/context/home-website.md)
