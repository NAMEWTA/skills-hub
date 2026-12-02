# Home 网站维护脉络

Home 分开保存登记、正文和发布设置。登记提供项目身份，Markdown 供人编辑，`state.json` 供日志写入者续写和恢复。网站在构建前投影公开字段，再从同一份模型生成项目页、跨仓时间线、分仓 JSON 与搜索索引。模板归技能，使用者工程归自己的 Home。[现行归属](../../../../docs/home/method-ownership.md) · [数据结构与格式取舍](../../archive/changes/implemented/feature_2026-12-02-home-website/changelog-data.md)

当前模板按原段结束日组织观测窗口。相同结束日的不同项目连续分组，组内保留各自起止日。同仓同日多段各有原文锚点。目录、全文、搜索、JSON 和计数只使用登记中成功保存、能匹配正文且允许公开的项目。[当前规格](../../archive/changes/implemented/feature_2026-12-02-home-atlas-timeline/spec.md) · [显示代码](../../../../skills/home/home-website/assets/website/site/templates/ledger.mjs)

提交数汇总各原段的提交数，五个变更类别按实际条目计数。`新增` 可由 Markdown 原段表显式提供。功能包含新增能力和重要行为变化。只要范围内有功能段缺少独立新增数，合计显示“未单列”。[统计设计](../../archive/changes/implemented/feature_2026-12-02-home-atlas-timeline/decisions.md#d4-汇总与显式新增) · [各层实测](../../archive/changes/implemented/feature_2026-12-02-home-atlas-timeline/evidences/04-public-statistics.md)

网站采用 VitePress MPA。首次集成中，客户端重挂载替换了已绑定筛选事件的 DOM。MPA 保留服务端生成的页面，由独立脚本提供交互。替换主题或引入客户端路由时，要在最终站点操作目录筛选、从搜索打开正文、再关闭站点脚本验证静态阅读。[生成入口](../../../../skills/home/home-website/assets/website/scripts/render.mjs) · [浏览器验收](../../archive/changes/implemented/feature_2026-12-02-home-website/evidences/02-timeline.md)

更新接在批次保存后。一轮构建只在输入复核、链接及公开制品检查通过后切换。回退从保留的完整产物恢复。发布前在实际 base 上检查资产、两仓深链接和真实 404。[刷新与恢复代码](../../../../skills/home/home-website/assets/website/scripts/site.mjs) · [网站操作](../../../../skills/home/home-website/references/website.md)

2026-12-02 在实际 Home 重建并验证同窗 5 个项目、5 段、641 条。随后核对 npm 与 GitHub 发布的 v0.1.48 安装包。[本机验收](../../archive/changes/implemented/feature_2026-12-02-home-atlas-timeline/evidence.md) · [发布记录](../../deploy/npm/releases/0.1.48.md)
