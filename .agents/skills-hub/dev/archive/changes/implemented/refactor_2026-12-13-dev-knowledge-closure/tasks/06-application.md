# 06 用实际项目资料走通一次收尾

父项 [#28 refactor(dev): 完善子系统知识、Change 归档反思与文档测试同步机制](https://github.com/NAMEWTA/skills-hub/issues/28)。以[用户更正后的范围](../decisions.md)为准。

承担[规格](../spec.md)第 1–5 节的组合行为。直接依赖 [03](03-delivery.md) 的同步流程、[04](04-verification.md) 的证据判据、[05](05-paths.md) 的只读检查。

验证两个不同结果。第一，用 skills-hub 的归档协作作为真实子系统，核实 `.agents/skills-hub/dev/notes/subsystems/change-closure.md` 是否已有对应主题，按需新建或更新，从[根入口](../../../../../../../../AGENTS.md)经 `.agents/skills-hub/AGENTS.md`、[dev](../../../../../AGENTS.md) 和 [notes](../../../../../notes/AGENTS.md) 进入分类索引。给已有 `notes/errors/`、`notes/context/` 和新建的 `notes/subsystems/` 补齐 `AGENTS.md`，同步[跨类索引](../../../../../notes/index.md)，不批量改写历史。第二，在隔离项目中以一项真实完成且获准归档的独立任务验证移动，不能为证明 #28 已完成而先归档 #28。

如需重放，可在隔离副本中读取 [ae29961 的活动记录](https://github.com/NAMEWTA/skills-hub/tree/ae29961f158cb08d9e1330a3d539c2a65952b313/.agents/dev/changes/2026-12-12-skills-optimization)，对照[四领域优化的归档结果](../../../../../archive/changes/implemented/bug-fix_2026-12-12-skills-optimization/evidence.md)。按 01–07、11 的真实获选范围逐票核实，08–10 不虚建报告；比较来源字节、相对引用和结果索引。原历史与原始来源保持不动。仅有模拟数据或历史重放时，明确尚欠哪项真实应用证明。

## 验收

- [x] [A1、A3、A6](../validation.md#a-现行知识与历史) 由真实任务定位现行子系统、直接消费者和验证，保留原背景与历史。
- [x] B1、B7、C5、[D1、D3、D4](../validation.md#d-归档与恢复) 记录从交付、反思和入口更新到移动后回读。中断续作不丢并发改动，原件和证据可达。
- [x] [G1、G2、G5–G9](../validation.md#g-渐进式入口) 从全新上下文检验相关与无关请求。按[自然任务](../validation.md#用自然任务检验查找效果)记录实际查找路径与停止位置。展示根入口前后差异或无需修改的依据、实际落点、未验证边界。

## 执行结果

本仓应用和隔离重放已执行。区分显式读取与宿主自动载入，未提前归档本 Change。见[同名报告](../evidences/06-application.md)。
