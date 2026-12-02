# Home 网站维护脉络

登记提供项目身份，`state.json` 保存成功区间、结构化任务、逐项 Git 依据和游标，项目 Markdown 提供同一批任务的可读正文。网站先校对两者，再投影公开字段，用同一份模型生成项目页、跨仓时间线、分仓 JSON 与搜索。模板归技能，使用者工程归自己的 Home。[现行归属](../../../../docs/home/method-ownership.md) · [日志契约](../../../../skills/home/home-project-changelog/references/tools.md)

当前模板按任务完成提交的月份组织明细，同时保留原观测窗口的 JSON 和分仓原文。缺少逐项日期的旧段有独立分组。目录、全文、搜索、JSON 和计数只使用登记中成功保存、能匹配正文且允许公开的项目。[公开模型](../../../../skills/home/home-website/references/website.md) · [显示代码](../../../../skills/home/home-website/assets/website/site/templates/ledger.mjs)

卡片上的仓库累计提交取最新成功节点的可达提交数，周期统计按范围内各提交的实际月份计数。一个提交可支撑多个独立结果。功能包含新增能力和重要行为变化，精确新增数由功能任务的显式标记或旧段的原始统计表提供。[统计口径](../../../../skills/home/home-project-changelog/references/git-ranges.md#区间统计)

网站采用 VitePress MPA。首次集成中，客户端重挂载替换了已绑定筛选事件的 DOM。MPA 保留服务端生成的页面，由独立脚本提供交互。替换主题或引入客户端路由时，要在最终站点操作目录筛选、从搜索打开正文、再关闭站点脚本验证静态阅读。[生成入口](../../../../skills/home/home-website/assets/website/scripts/render.mjs) · [浏览器验收](../../archive/changes/implemented/feature_2026-12-02-home-website/evidences/02-timeline.md)

更新接在批次保存后。一轮构建只在输入复核、链接及公开制品检查通过后切换。回退从保留的完整产物恢复。发布前在实际 base 上检查资产、两仓深链接和真实 404。[刷新与恢复代码](../../../../skills/home/home-website/assets/website/scripts/site.mjs) · [网站操作](../../../../skills/home/home-website/references/website.md)

2026-12-02 在实际 Home 重建并验证同窗 5 个项目、5 段、641 条。随后核对 npm 与 GitHub 发布的 v0.1.48 安装包。[本机验收](../../archive/changes/implemented/feature_2026-12-02-home-atlas-timeline/evidence.md) · [发布记录](../../deploy/npm/releases/0.1.48.md)

同日按上述任务口径复核相同 Git 区间，五个公开项目得到 1,375 项任务和 2,861 次提交，分布在九个自然月。项目详情与跨仓明细均在初次加载时显示任务原文。[细化与网页验收](../../archive/changes/implemented/feature_2026-12-02-home-task-changelog/evidence.md) · [v0.1.49 发布记录](../../deploy/npm/releases/0.1.49.md)
