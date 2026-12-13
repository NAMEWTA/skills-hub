# 02 按观测窗口浏览并定位原文

实现 [D1](../decisions.md#d1-窗口按原段结束日) 和 [规格 A1、A2、A5](../spec.md#验收) 的访客路径。依赖 [01](01-public-projects.md) 输出的合格项目与原段模型，以及已确认的窗口和交互。时间线由窗口进入连续项目组，再到每仓正文。目录从项目进入倒序区间，并指向相同原段。

## 实施入口

`observationWindows` 在模型中组织窗口和项目组。`windowSection`、`segment` 生成静态的组和正文链接。目录、详情和全文走页面模板，匹配计数和展开全部走站点增强脚本。[模型](../../../../../../../../skills/home/home-website/assets/website/site/templates/model.mjs) · [时间线](../../../../../../../../skills/home/home-website/assets/website/site/templates/ledger.mjs) · [页面](../../../../../../../../skills/home/home-website/assets/website/site/templates/pages.mjs) · [交互](../../../../../../../../skills/home/home-website/assets/website/site/public/home-assets/app.js) · [确认原型](../prototype-review.md)

## 验收

- 在只读真实快照得到一个截至 2026-12-01 的窗口，按项目形成五组，原段日期和 641 条正文、类别、标记、目标锚点逐项对应。
- 从 12-01、12-08 的两窗加入结束于 12-04 的补录，复核月日边界重算、12-08 锚点可用及跨窗段仅出现一次。复核单日未知起点、零项基线、同仓同结束日的两段和同标题不同段。
- 逐段及全部展开，按项目、类别和正文联合筛选，展开后的命中深链到对应行。浏览器后退可继续同样筛选。目录项目详情倒序列段，点开任一行到同一份单仓正文。键盘可到达操作，窄屏可读长正文。
- 在生产模板保留普通链接和静态正文，验证离线、历史导航与旧单仓正文锚点，保住 [前序相对路径测试](../../../../../../../../tests/home-website.test.mjs) 覆盖的能力。
