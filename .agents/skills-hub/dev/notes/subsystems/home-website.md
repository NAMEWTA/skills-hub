# Home 网站与多仓日志

站点输入由登记与日志提供，发布和恢复由网站工程负责。设计与过往验收见[维护背景](../context/home-website.md)。

登记提供项目身份，每个 `website/changelogs/<repo-id>.json` 保存该仓的任务、逐项 Git 依据、观测区间和游标。网站激活时补采所选项目的增量，通过同一公开投影生成目录、时间线、任务搜索和下载。单独刷新可完全离线使用已保存的数据。模板归技能，网站工程与数据归使用者的 Home。[现行归属](../../../../../docs/home/method-ownership.md) · [日志契约](../../../../../skills/home/home-project-changelog/references/schema.md)

模板按实际采集区间组织任务。同一批的仓库共用采集时间，区间收起时保留分类和文本增删。筛选展开命中的任务，旧段沿用已保存的日期。展示来源由登记、项目选择、可见设置和有效 JSON 共同决定。[公开模型](../../../../../skills/home/home-website/references/website.md) · [显示代码](../../../../../skills/home/home-website/assets/website/site/templates/ledger.mjs)

顶部汇总由模板预渲染。曾出现公开数据和区间小计已更新，筛选脚本仍保留顶部累计值的情况。跨项目页和单项目页都需逐项比较筛选后的五类、任务数和匹配行。Git 统计只跟随项目及区间。[统计核对](../../../../../skills/home/home-website/references/website.md#核对筛选统计) · [浏览器回归](../../../../../tests/browser/home-website.mjs)

卡片上的仓库累计提交取最新成功节点的可达提交数，周期统计按范围内各提交的实际月份计数。一个提交可支撑多个独立结果。功能包含新增能力和重要行为变化，精确新增数由功能任务的显式标记或旧段的原始统计表提供。[统计口径](../../../../../skills/home/home-project-changelog/references/git-ranges.md#区间统计)

贡献按每仓提交去重，身份由 `contributors.json` 在公开投影前解析。`contributions/` 中的本机数据可以按最近一次基线和最新日志节点重建。逐笔新增行与原日志首尾差异分别统计。验收时核对单仓、全站、个人和当日四个层级，重点检查多账号归并、无任务提交、合并去重和跨时区日界。[配置与覆盖](../../../../../skills/home/home-website/references/contributors.md) · [回归用例](../../../../../tests/home-contributions.test.mjs)

更新接在批次保存后。一轮构建只在输入复核、链接及公开制品检查通过后切换。回退从保留的完整产物恢复。发布前在实际 base 上检查资产、两仓深链接和真实 404。[刷新与恢复代码](../../../../../skills/home/home-website/assets/website/scripts/site.mjs) · [网站操作](../../../../../skills/home/home-website/references/website.md)
