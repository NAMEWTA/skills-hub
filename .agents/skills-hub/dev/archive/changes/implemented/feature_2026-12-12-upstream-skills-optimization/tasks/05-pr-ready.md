# 05 在草稿转可审前核实版本和正文

草稿转可审时，正文、审查和关闭引用都对应最终提交。

[规格 R1](../spec.md) · [逐文件影响](../source/upstream-delta.md) · [计划](../plan.md) · P0 · [已实施](../evidences/05-pr-ready.md)

直接依赖为 [04](04-public-content.md)。使用 04 的公开影响判据和 PR 表述方式。

## 范围与做法

替换任务图第 8 步的直接转状态。实现者提交最终差异、审查版本、修正及复验。dev-pr 读取原草稿，使用 04 的公开影响结果整理最终正文，保留已经授权的关闭引用。把改正文、发布评审、转可审和关闭工单作为不同副作用。调试按本次可用的派遣条件安排，串行同样可完成。

每项写入前核对目标和 head。重试先回读已生效动作，缺少必要权限时交付草稿与剩余动作。没有 PR 时回到实际任务约定。

## 验收

- 用本地替身模拟草稿过时、head 在审查后变化、只许改正文、评论返回超时以及无 PR 五类输入。不得越权发评论、重复留言或关闭工单。
- 在可审范围内核对最终正文、关闭引用、证据和 PR 状态。受阻时说清已完成部分。

## 核对入口

[materials/mattpocock-skills/zh/engineering/implement-spec/SKILL.md](../../../../../../../../materials/mattpocock-skills/zh/engineering/implement-spec/SKILL.md) · [skills/dev/dev-build/references/implement-task-graph.md](../../../../../../../../skills/dev/dev-build/references/implement-task-graph.md) · [skills/dev/dev-pr/references/pull-request-procedure.md](../../../../../../../../skills/dev/dev-pr/references/pull-request-procedure.md)
