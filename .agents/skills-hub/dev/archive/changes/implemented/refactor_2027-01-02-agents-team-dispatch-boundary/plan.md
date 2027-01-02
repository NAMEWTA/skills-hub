# 收口 agents 配置态与运行态边界实施计划

目标：彻底消除 `agents-team-setup` 与 `agents-dispatch` 在组织形态与派遣工具选定上的职责串味，同步文档、自用副本并通过全仓验证与发版。
共享上下文：[spec.md](spec.md)。
接续点：单票直接实施 [01-boundary-cleanup.md](tasks/01-boundary-cleanup.md)，完成后连同工作区其他已验收未提交 Change 一并完成提交、推送与 `v0.1.108` 发布。
交付点：本地验证 + `commit` + `push` + `v0.1.108` 公开验收。

| 票据 | 交付摘要 | 直接依赖与产物 |
| --- | --- | --- |
| [01 收口配置态与运行态边界](tasks/01-boundary-cleanup.md) | 组织形态与工具交互初始化归 `agents-team-setup`，选队消费与运行时验真编排归 `agents-dispatch` | 无 |

## 完成边界

单票验证后连同工作区已验收的 `2027-01-02-dashboard-design`、`2027-01-02-clash-site-routing` 一起跑全仓检查、真包检查、原子推送与 `v0.1.108` 发布核验。
