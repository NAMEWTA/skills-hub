# Home Atlas 时间线与项目目录优化

2026-12-02 发起。交付到 Change 文档和可双击走查的原型，供 Home 独立验收。下述用户意图来自原话和两张截图。[原始反馈与截图](source/user-feedback.md)

## 用户需要什么

1. **时间线先按时间。** 同一个时间区间内可以出现多个项目，属于同一项目的变更连续排列。
2. **项目目录先按项目。** 进入一个项目后按时间读该仓的历史，再打开具体日志。
3. **项目需要日志状态。** 没有登记日志状态的项目从可浏览站点消失，包括间接打开它们的入口。
4. **正文格式可以商量。** 评估 Markdown 与 JSON 的职责和迁移代价，再就存储做选择。

用户确认 v1 的默认取舍和浏览路径，随后追加站点、项目和窗口统计。实施沿用同一 Change，真实 Home 接入与发布由 Home Lead 负责。[实施授权与增补](source/implementation-request.md) · [取舍](decisions.md)

## 当前站点为什么看起来不同

现行时间线从解析后的 Markdown 段读取日期，用完整起止日期对建组。登记与公开设置决定项目目录，日志状态用于发现待恢复写入和成功正文缺失。没有日志的登记项目仍进入模型，因而也有卡片、详情、搜索记录和分仓 JSON。[时间线分组实现](../../../../../../../skills/home/home-website/assets/website/site/templates/ledger.mjs) · [项目输入](../../../../../../../skills/home/home-website/assets/website/scripts/inputs.mjs) · [产物生成](../../../../../../../skills/home/home-website/assets/website/scripts/render.mjs)

本次只读核对本机 Home 的登记、日志状态、公开 Markdown 投影与已构建的 `website/dist/`。登记有 11 项，状态有 7 项，交集有 5 项。这 5 份已保存日志共 641 条，原文起始日各异，均截至 2026-12-01，当前制品显示为 5 个日期组。另 6 个登记项无对应状态。撤登的 `cde-base` 和 `cde-monorepo` 还留有状态和 Markdown，沿用登记约束才能继续排除它们。完整数据和核对脚本存于本机验证目录。[现有设计沿革](../../../../notes/context/home-website.md) · [前一版已确认原型](../feature_2026-12-02-home-website/prototype-review.md)

## 交付和接续

打开原型，从时间线点进原文，再从目录进入某个项目，核对同一批原始记录在两条路径上的次序和定位。真实样例放在本机运行目录。源截图与虚构样例随 Change 维护。[规格](spec.md) · [实施计划](plan.md) · [原型与走查](prototype-review.md)
