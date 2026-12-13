# 08 区分交接时间、历史事实与当前状态

收到交接后，区分撰写时事实、当前事实与待核状态，避免重派工作。

[规格 R2](../spec.md) · [逐文件影响](../source/upstream-delta.md) · [计划](../plan.md) · P1 · [已实施](../evidences/08-handoff.md)

直接依赖为 [02](02-assessment.md)。使用 02 的来源分析与本地取舍。

## 范围与做法

将已有“记录时间”移到开头，标明可取得的精度和时区，与资源采样时间分开。恢复前重新核实分支、PR、Issue、负责人、任务回执和授权。状态有差异时只修订受影响的下一步。

Home 已区分发生、整理和核验时间。保持按事件检索、现行知识互链与按需协作。检查交接对应两个域的全部运行文件后统一决定核对依据。不引入固定日程、常驻会话或强制派遣。

## 验收

- 交接后 PR 已合并、分支前移、工单不可读、回执丢失时，能够停止重复操作并指出下一项独立工作。
- 修订当前规则后按旧日期查询仍能找到原事件。没有精确时间时不填虚构秒数。运行 Home 相关隔离用例。

## 核对入口

[materials/mattpocock-skills/zh/productivity/handoff/SKILL.md](../../../../../../../../materials/mattpocock-skills/zh/productivity/handoff/SKILL.md) · [materials/mattpocock-skills/zh/in-progress/chief-of-staff/SKILL.md](../../../../../../../../materials/mattpocock-skills/zh/in-progress/chief-of-staff/SKILL.md) · [skills/dev/dev-handoff/assets/handoff.md](../../../../../../../../skills/dev/dev-handoff/assets/handoff.md) · [skills/dev/dev-handoff/references/handoff-method.md](../../../../../../../../skills/dev/dev-handoff/references/handoff-method.md) · [skills/dev/dev-handoff/references/session-resume.md](../../../../../../../../skills/dev/dev-handoff/references/session-resume.md) · [skills/home/home-history/references/history-method.md](../../../../../../../../skills/home/home-history/references/history-method.md) · [skills/home/home-knowledge/references/knowledge-method.md](../../../../../../../../skills/home/home-knowledge/references/knowledge-method.md) · [skills/home/home-workflow/references/coordination.md](../../../../../../../../skills/home/home-workflow/references/coordination.md)
