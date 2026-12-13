# Home 网站维护脉络

现行数据归属、公开投影与刷新接口见[网站与日志](../subsystems/home-website.md)。此处保留设计由来和历次实际验收。

网站采用 VitePress MPA。首次集成中，客户端重挂载替换了已绑定筛选事件的 DOM。MPA 保留服务端生成的页面，由独立脚本提供交互。替换主题或引入客户端路由时，要在最终站点操作目录筛选、从搜索打开正文、再关闭站点脚本验证静态阅读。[生成入口](../../../../../skills/home/home-website/assets/website/scripts/render.mjs) · [浏览器验收](../../archive/changes/implemented/feature_2026-12-02-home-website/evidences/02-timeline.md)

2026-12-02 在实际 Home 重建并验证同窗 5 个项目、5 段、641 条。随后核对 npm 与 GitHub 发布的 v0.1.48 安装包。[本机验收](../../archive/changes/implemented/feature_2026-12-02-home-atlas-timeline/evidence.md) · [发布记录](../../deploy/npm/releases/0.1.48.md)

同日按上述任务口径复核相同 Git 区间，五个公开项目得到 1,375 项任务和 2,861 次提交，分布在九个自然月。项目详情与跨仓明细均在初次加载时显示任务原文。[细化与网页验收](../../archive/changes/implemented/feature_2026-12-02-home-task-changelog/evidence.md) · [v0.1.49 发布记录](../../deploy/npm/releases/0.1.49.md)

v0.1.50 将七仓记录迁入网站下的 JSON。按五个展示项目重新激活后，从 14 次新提交核出 107 项任务，月度与项目统计在收起任务时保留，筛选后展开匹配的任务。[数据迁移与真实网站验收](../../archive/changes/implemented/feature_2026-12-02-home-json-dashboard/evidence.md)
