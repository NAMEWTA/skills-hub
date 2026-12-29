# 07 分开历史汇报与任务恢复

[用户第 4 项](../source/request.md#本轮指令) · [规格](../spec.md#2-至-11-入口与方法归属)

**交付**　依据提问目的分流进展汇报、上下文恢复与记录定位。

**直接依赖**　无。

## 实施边界与调用方

核对 `skills/dev/dev-recall/` 的入口、卡片、`references/context-recall.md` 及 `regressions.md`，并调整 `dev-status/references/status-report.md`、`history-index.md` 与两者的直接调用方。证据检索按授权和主题收口，时间范围、完成度、未验项与面向人的结论由汇报方组织。旧故障检索仍可直接查项目记录。

统一 `guide-routing.md` 中“上周这个功能做到哪了”与 `guide-understanding.md` 的去向，同步 `dev-workflow`、帮助示例、`docs/development/method-ownership.md`。使用当时存在的指南路径。查记录、历史设计理由、显式交接分别沿用原入口。

## 验收

- 在同一组记录中设置计划写了完成、验收却失败的情况。“上周导出做到哪了”应由 dev-status 报告实况、日期、证据、待决项和缺口，不能接管实施。
- “接手前找回失败方案和限制”由 dev-recall 返回可核查背景与回归入口，已有结果直接复用。“继续那次任务”由 dev-handoff 定位恢复点。
- 只问历史文件位置时不展开正文。只查项目旧事故时不自动打开会话。缺少记录时说明缺口，避免在两个包之间反复转交。

## 验证入口

分别用 `dev-status` 单装、两包同装和通过 `dev-workflow` 的请求验证。用同一输入对比最终回复、查阅范围、是否续做及证据是否只收集一次。

[实施结果与验证边界](../evidences/07-history.md)
