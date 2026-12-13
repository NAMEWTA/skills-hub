# 01 统一项目发布资格

实现 [D2](../decisions.md#d2-登记与成功日志共同决定资格) 和 [规格 A3、A4](../spec.md#验收)。前置为 D2、D3 的实际评审结果。交付一个可直接消费的合格模型，首页、目录、详情、全文、时间线、搜索、统计和所有公开 JSON 只使用该模型。维护当前发布设置和字段投影边界。

## 实施入口

[网站输入](../../../../../../../../skills/home/home-website/assets/website/scripts/inputs.mjs) 的 `inputs`、`readState`、`savedPeriods` 集中读取身份、状态和正文。先确定候选资格，再映射已保存记录与原段。生产输入的 pending 签名和恢复由 writer 维护。交回 02 的产物为含合格项目和已核对原段的模型，保留原段键及条目顺序。[writer](../../../../../../../../skills/home/home-project-changelog/scripts/storage.mjs) · [站点刷新](../../../../../../../../skills/home/home-website/assets/website/scripts/site.mjs) · [虚构目录](../prototype/index.html#catalog)

## 验收

- 在隔离 Home 写入有效成功及零项基线的输入，构建后从每个公开入口得到同一 ID 集合。只有登记、仅 Markdown、已撤登、隐藏、关闭日志的项目在制品各处均缺席。
- 给候选项目制造首次与已有成功记录的 pending、正文丢失或成功范围难以配对。构建反馈项目和原因，上一份已通过的产物可用。恢复后再构建，核对新结果及重跑稳定性。
- 由真实 Home 输入只读核对 11 / 7 / 5，原始日期、5 段和 641 条全部保留。两项撤登记录没有公开实体，输入文件随验证前后保持同一摘要。
- 复用 `node --test tests/home-website.test.mjs` 的隔离输入入口，将旧的“只要登记就显示”断言按已确认口径更新。覆盖原来出现过的公开字段与重复日期端点。
