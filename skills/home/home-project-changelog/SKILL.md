---
name: home-project-changelog
description: 把指定项目的 Git 变更拆成可独立验收的最小任务，生成带日期、模块、类别、提交依据和周期统计的 changelog。用于查看、续写或重新细化一个或多个项目的历史区间，供 Home 展示站按月和项目读取。
---

# Home 项目变更日志

先读取实际 Home 的 `.agents/home/AGENTS.md` 和本次有关的偏好。按稳定项目 ID 采集，先核对冻结 Git 区间，再按独立结果拆分任务。`changelogs/state.json` 在各成功区间保存结构化任务、Git 依据及提交统计。`changelogs/<repo-id>.md` 同步输出可直接阅读的分类日志。两者都位于 `.agents/home/`。

- **查看**直接读 Home 的项目 Markdown。按 [工具接口](references/tools.md#查看) 枚举已有日志或读取已确定的 ID。需要汇总多个项目或生成静态视图时，按[只读数据边界](references/tools.md#只读数据边界)选择项目和段落。查看可独立于 Git、网络和状态文件完成。
- **更新或初始化**从 [执行方法](references/workflow.md) 选择项目并核对各自 checkout。按 [Git 区间与来源](references/git-ranges.md) 冻结目标，读取和验证整个范围。按 [摘要与展示](references/writing.md) 归并变化，再用 [工具接口](references/tools.md) 校验候选并保存。
- **细化已有日志**按[调整已有段落](references/workflow.md#调整已有段落)用 `reopen` 重开原区间，核实可进一步独立验收的行为，用 `revise` 同步更新任务数据和正文。
- **恢复或诊断**按 [写入与恢复](references/tools.md#写入与恢复) 核对 pending、字节摘要、原 writer 和实际文件。正文缺失时找真实备份，未知状态交相应 owner 核查。恢复确认了新正文时，按[批次收尾](references/workflow.md)刷新已启用的网站。

首次默认完整历史，允许明确指定起点或只建基线。后续按成功游标续写。遇到同一跟踪来源的同节点空跑，报告零增量并沿用原文件。源提交证据由当前执行者逐项目读取，也可以按 Home 已有授权派遣。主 Agent 负责最终校验与保存。

使用 [展示示例](assets/project-changelog.md) 和 [派遣任务模板](assets/worker-brief.md)。登记、路由和派遣分别沿用 `home-setup`、`home-route`、`home-workflow` 和 `home-tasks`。目标项目提交、发布或部署仍按该项目的实际事实和工作流程处理。
