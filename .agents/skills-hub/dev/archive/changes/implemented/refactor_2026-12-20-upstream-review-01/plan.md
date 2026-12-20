# 0.1.78 全仓升级实施计划

按[本轮请求](source/request.md)连续完成评审与实施。开轮 18 仓库、26 来源、84 个运行包。18 项提交未变，3 项仅提交前移，5 项有内容变化。第一阶段独立应用 6 个来源，第二阶段完成另外 2 个来源和中文运行包的联动，固定版本见[范围](scope.md)。[规格](spec.md)与[意见表](recommendations.tsv)按意见号关联[优化计划](optimization.md)和[重构计划](refactor.md)。

用户已经要求实施整轮。执行 A01 至 A10，保持 K01、K02 原行为。每个组的来源、核对与风险见[依据](research/sources.md)。两份独立包由主协调者在隔离验证通过后整合。其他任务由各领域负责人按表中范围准备候选，主协调者串行审核、应用并维护父子映射。

| 票据 | 直接依赖与交付 |
| --- | --- |
| [01 固定上游](tasks/01-sync.md) | 先核对来源、变动与原映射，[同步结果](evidences/01-sync.md)已记录。 |
| [02 从历史规划恢复上下文](tasks/02-history.md) · [验收](evidences/02-history.md) | 01 固定原件和任务归属后落实 A01。 |
| [03 交接与审查完整改动](tasks/03-delivery.md) · [验收](evidences/03-delivery.md) | 01 固定原件和任务归属后落实 A02、K01。 |
| [04 恢复 Home 三处来源](tasks/04-ownership.md) · [验收](evidences/04-ownership.md) | 01 固定原件和任务归属后落实 A03。 |
| [05 精简选择依据并限定写入](tasks/05-discovery.md) · [验收](evidences/05-discovery.md) | 01 固定原件和任务归属后落实 A04、A05、A09。 |
| [06 补齐字段提取版本差异](tasks/06-extraction.md) · [验收](evidences/06-extraction.md) | 01 固定原件和任务归属后落实 A06。 |
| [07 联动更新 Web 指南](tasks/07-web.md) · [验收](evidences/07-web.md) | 01 固定原件和任务归属后落实 A07。 |
| [08 联动更新独立图包](tasks/08-archify.md) · [验收](evidences/08-archify.md) | 01 固定原件和任务归属后落实 A08。 |
| [09 让正式升级、演练和历史记录可辨](tasks/09-maintenance.md) · [验收](evidences/09-maintenance.md) | 02 至 08 全部交付后落实 A10、K02。 |

核验中断时从原票和已有同名报告恢复，不重拉远端。冲突组保留原版与准备目录，逐项查因，其他组独立推进。先核对原任务、相近请求和失败用例，再验证项目安装副本、全仓检查、状态图、实际打包和浏览器。研发归档后提交推送，npm 和 GitHub 发布按精确版本与提交另行核对。

9 张票均已核对。A01 至 A10 已实施，K01、K02 保留。实施时补录 3 个调用入口和 7 份配套参考，与最初 396 条合计 406 条。逐文件对照开轮副本，两个运行根和 AGENTS.md 的 397 处变化全部可在表内找到。
