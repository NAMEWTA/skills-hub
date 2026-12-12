# Home 网站维护脉络

登记提供项目身份，每个 `website/changelogs/<repo-id>.json` 保存该仓的任务、逐项 Git 依据、观测区间和游标。网站激活时补采所选项目的增量，通过同一公开投影生成目录、时间线、任务搜索和下载。单独刷新可完全离线使用已保存的数据。模板归技能，网站工程与数据归使用者的 Home。[现行归属](../../../../docs/home/method-ownership.md) · [日志契约](../../../../skills/home/home-project-changelog/references/schema.md)

模板按实际采集区间组织任务。同一批的仓库共用采集时间，区间收起时保留分类和文本增删。筛选展开命中的任务，旧段沿用已保存的日期。展示来源由登记、项目选择、可见设置和有效 JSON 共同决定。[公开模型](../../../../skills/home/home-website/references/website.md) · [显示代码](../../../../skills/home/home-website/assets/website/site/templates/ledger.mjs)

卡片上的仓库累计提交取最新成功节点的可达提交数，周期统计按范围内各提交的实际月份计数。一个提交可支撑多个独立结果。功能包含新增能力和重要行为变化，精确新增数由功能任务的显式标记或旧段的原始统计表提供。[统计口径](../../../../skills/home/home-project-changelog/references/git-ranges.md#区间统计)

贡献按每仓提交去重，身份由 `contributors.json` 在公开投影前解析。`contributions/` 中的本机数据可以按最近一次基线和最新日志节点重建。逐笔新增行与原日志首尾差异分别统计。验收时核对单仓、全站、个人和当日四个层级，重点检查多账号归并、无任务提交、合并去重和跨时区日界。[配置与覆盖](../../../../skills/home/home-website/references/contributors.md) · [回归用例](../../../../tests/home-contributions.test.mjs)

网站采用 VitePress MPA。首次集成中，客户端重挂载替换了已绑定筛选事件的 DOM。MPA 保留服务端生成的页面，由独立脚本提供交互。替换主题或引入客户端路由时，要在最终站点操作目录筛选、从搜索打开正文、再关闭站点脚本验证静态阅读。[生成入口](../../../../skills/home/home-website/assets/website/scripts/render.mjs) · [浏览器验收](../../archive/changes/implemented/feature_2026-12-02-home-website/evidences/02-timeline.md)

更新接在批次保存后。一轮构建只在输入复核、链接及公开制品检查通过后切换。回退从保留的完整产物恢复。发布前在实际 base 上检查资产、两仓深链接和真实 404。[刷新与恢复代码](../../../../skills/home/home-website/assets/website/scripts/site.mjs) · [网站操作](../../../../skills/home/home-website/references/website.md)

2026-12-02 在实际 Home 重建并验证同窗 5 个项目、5 段、641 条。随后核对 npm 与 GitHub 发布的 v0.1.48 安装包。[本机验收](../../archive/changes/implemented/feature_2026-12-02-home-atlas-timeline/evidence.md) · [发布记录](../../deploy/npm/releases/0.1.48.md)

同日按上述任务口径复核相同 Git 区间，五个公开项目得到 1,375 项任务和 2,861 次提交，分布在九个自然月。项目详情与跨仓明细均在初次加载时显示任务原文。[细化与网页验收](../../archive/changes/implemented/feature_2026-12-02-home-task-changelog/evidence.md) · [v0.1.49 发布记录](../../deploy/npm/releases/0.1.49.md)

v0.1.50 将七仓记录迁入网站下的 JSON。按五个展示项目重新激活后，从 14 次新提交核出 107 项任务，月度与项目统计在收起任务时保留，筛选后展开匹配的任务。[数据迁移与真实网站验收](../../archive/changes/implemented/feature_2026-12-02-home-json-dashboard/evidence.md)
