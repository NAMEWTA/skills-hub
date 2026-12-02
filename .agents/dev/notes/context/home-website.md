# Home 网站维护脉络

Home 分开保存登记、正文和发布设置。登记提供项目身份，Markdown 供人编辑，`state.json` 供日志写入者续写和恢复。网站在构建前投影公开字段，再从同一份模型生成项目页、跨仓时间线、分仓 JSON 与搜索索引。模板归技能，使用者工程归自己的 Home。[现行归属](../../../../docs/home/method-ownership.md) · [数据结构与格式取舍](../../archive/changes/implemented/feature_2026-12-02-home-website/changelog-data.md)

同一个右端日期可涵盖多组不同起点。合并时以完整日期对为键。同仓同日两段各有正文锚点。没有独立时间的单条变更在时间线上呈现为项目、类别和一行正文。首页摘要、时间线和全文使用相同源数据。[V2 确认与边界](../../archive/changes/implemented/feature_2026-12-02-home-website/prototype-review.md) · [正式显示代码](../../../../skills/home/home-website/assets/website/site/templates/ledger.mjs)

网站采用 VitePress MPA。首次集成中，客户端重挂载替换了已绑定筛选事件的 DOM。MPA 保留服务端生成的页面，由独立脚本提供交互。替换主题或引入客户端路由时，要在最终站点操作目录筛选、从搜索打开正文、再关闭站点脚本验证静态阅读。[生成入口](../../../../skills/home/home-website/assets/website/scripts/render.mjs) · [浏览器验收](../../archive/changes/implemented/feature_2026-12-02-home-website/evidences/02-timeline.md)

更新接在批次保存后。一轮构建只在输入复核、链接及公开制品检查通过后切换。回退从保留的完整产物恢复。发布前在实际 base 上检查资产、两仓深链接和真实 404。[刷新与恢复代码](../../../../skills/home/home-website/assets/website/scripts/site.mjs) · [网站操作](../../../../skills/home/home-website/references/website.md)

2026-12-02 以 `7e26abf` 与隔离 npm 包、本机 Home 的最终制品核对。
