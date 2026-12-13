# 04 公开变更统计

用 01 的合格原段和 02 的窗口聚合，交付全站、单项目、窗口和原段的统计。站点首页与时间线常驻全站统计，详情和全文常驻项目统计，窗口统计可展开。筛选命中另行计数。[规格](../spec.md#统计) · [D4](../decisions.md#d4-汇总与显式新增) · [用户增补](../source/implementation-request.md)

`statistics` 汇总每个范围。`parseMarkdown` 识别可选的 `新增` 列。HTML 和公开 JSON 使用相同的已核对原段。[统计模型](../../../../../../../../skills/home/home-website/assets/website/site/templates/model.mjs) · [正文解析与分仓投影](../../../../../../../../skills/home/home-website/assets/website/site/templates/project-logs.mjs)

## 验收

- 比对真实快照中的 5 段、641 条和 2,861 次区间提交。主页、时间线、窗口、每仓详情、全文、原段与导出数量相符。
- 功能（含新增能力）与独立新增分别显示。用隔离输入覆盖显式新增、全零基线、旧字段未单列和范围内部分缺数，确保缺数返回 `null`，功能条数不替代新增。
- 时间线操作筛选和展开，匹配计数随结果变化，全部公开区间统计仍对应各自范围。
