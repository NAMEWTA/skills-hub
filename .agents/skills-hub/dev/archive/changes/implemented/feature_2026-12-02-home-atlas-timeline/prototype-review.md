# Home Atlas 原型走查

2026-12-02 走查 v1。用户确认采用本版窗口、资格边界、正文方案和浏览路径，再提出统计追加要求。[首次反馈](source/user-feedback.md) · [实施授权](source/implementation-request.md)

## 打开和核对版本

本机验证目录为 `temp/dev/2026-12-02-home-atlas-timeline/integration/prototype-v1/`，以下本机样例、快照和浏览器取证均位于该目录。

- 双击 `prototype/index.html`，默认进入变更时间线。虚构样例含 6 个合格项目、3 个窗口、10 段和 25 条变更。CSS 和交互脚本为同目录文件。[打开虚构样例](prototype/index.html)
- 打开本机验证目录中的 `home/index.html`。Home 快照含 5 个真实项目、5 段、641 条，显示为“截至 2026.12.01”一个窗口。输入取自经当前网站投影并与现有分仓 JSON 核对的公开字段。
- 虚构原型共 5 个文件，目录指纹为 `e5b0082906afe4b9c2367aa0da53a7385c6f5e652e72d65d47b79e1aed56c1d3`。本机 `fiction-version/` 保留该版本副本。真实样例的 3 个页面资源指纹为 `c52a0ab36470106c40a0c2aa3542bf97b927492c3ceb27c77665df145b5816b4`。
- 视觉沿用现行 Atlas 的纸白与墨蓝、细分隔线、日期等宽字和目录卡片。窗口保留现行密集日志样式，把项目名提到组标题，类别和正文仍逐行可扫读。[现行样式](../../../../../../../skills/home/home-website/assets/website/site/public/home-assets/site.css) · [原型样式](prototype/atlas.css)

## 可自行走查的路径

| 场景 | 操作与可见结果 | 对应源码 |
| --- | --- | --- |
| 五仓同日 | 打开真实快照，依次读同一个窗口的五个项目组。标题为“截至 2026.12.01”，每组保留自己的起点。按项目、类别和“游标”筛选，打开命中的摘要，后退恢复筛选 | `#timeline`、`#window-2026-12-01`、`.project-group`、`filterTimeline`、`showFragment` |
| 不同日与原段 | 用虚构样例检查首窗、12.02—12.04 与 12.05—12.08。Folio 的长段整体进入 12.04 窗口，组内仍可看到 10.02 起点。Quiet 的说明能够打开零项原段 | `observationWindows`、`timelineRange`、`[data-more]` |
| 同仓同日两段 | 从“项目目录”进入 Meridian CLI，先见同日第 2 段、第 1 段，再见较旧日期。打开任一段或从时间线展开并点击一条文字，可定位到各自原文。复制该片段后重新打开仍能找到相同原文 | `#project-meridian-cli`、`.range-list`、`.source-line`、`showFragment` |
| 排除项目 | 虚构数据中的无状态、仅 Markdown、撤登、隐藏与关闭日志项目均缺席。搜索 `retired-console` 得到 0 个结果，试开其项目片段到缺页。真实目录显示 5 项 | `fixture.mjs` 的 `candidates` 和 `fixture`、`#project-grid`、`searchIndex`、`#unavailable` |

[HTML 入口](prototype/index.html) · [静态生成器](prototype/render.mjs) · [浏览交互](prototype/atlas.js) · [虚构输入](prototype/fixture.mjs)

## 浏览器走查结果

- Ego Browser 0.6.4.23 的 Chromium 158.0.8127.89 在 1440 × 900 通过 Windows `file://` 打开两个样例。测试了键盘展开、展开及收起全部、组合筛选、筛选无结果与清除、项目详情、全站搜索、搜索关闭后的焦点返回、原文深链重载和浏览器后退。
- 对真实样例逐条比对 641 条的类别、正文、影响标记和目标锚点，并核对全部 5 组的原始起止日。目录 5 项，`cde-base`、`cde-monorepo` 和无状态样例 `fastcli` 的搜索测试均返回 0 项。桌面记录见 `browser-desktop.json`，截图为 `home-timeline-1440.png` 和 `home-catalog-1440.png`。
- 在 390 × 844 深色触屏模拟中检查真实时间线、目录和日志锚点。在 320 × 760 将搜索控件收为图标后复验，页头为两行，页面无横向溢出，定位的原文在页头下方。关闭脚本后，通过原生链接完成目录、项目和日志段的导航。窄屏记录见 `browser-narrow.json`，截图为 `home-timeline-390-dark.png` 和 `fiction-timeline-320.png`。

以上覆盖 Chromium 的浏览器行为和模拟视口。其他浏览器、生产发布白名单、pending 恢复、全套 JSON 与制品切换等验收按 [实施计划](plan.md) 接续。

## 用户确认

用户于 2026-12-02 确认指纹为 `e5b0082906afe4b9c2367aa0da53a7385c6f5e652e72d65d47b79e1aed56c1d3` 的 v1。范围涵盖窗口与补录、登记与成功记录资格、零项与隐藏、Markdown 正文，以及目录、筛选、展开和深链接。统计依据追加请求及既有 Atlas 样式实施。上列原型走查保留对应版本，最终制品另行验收。[用户确认与增补](source/implementation-request.md) · [详细取舍](decisions.md)
