---
name: home-project-changelog
description: 查看或更新 Home 已登记项目的 Git 变更日志。用于按上次成功节点续写一个、多个、分组或全部项目的 changelog，也处理首次全历史、指定起点、仅建基线、引用变化和中断恢复。
---

# Home 项目变更日志

先读取实际 Home 的 `.agents/home/AGENTS.md` 和与本次有关的用户偏好。按稳定 `repo.id` 管理 `.agents/home/changelogs/<repo-id>.md`。每段以日期区间为标题，展示变更总数、各类条目数和本次提交数，正文按类别逐行记录具体切片。统一 `changelogs/state.json` 保存各项目的 Git 游标与恢复状态。

- **查看**直接读 Home 的项目 Markdown。按 [工具接口](references/tools.md#查看) 枚举已有日志或读取已确定的 ID。需要汇总多个项目或生成静态视图时，按[只读数据边界](references/tools.md#只读数据边界)选择项目和段落。查看可独立于 Git、网络和状态文件完成。
- **更新或初始化**从 [执行方法](references/workflow.md) 选择项目并核对各自 checkout。按 [Git 区间与来源](references/git-ranges.md) 冻结目标，读取和验证整个范围。按 [摘要与展示](references/writing.md) 归并变化，再用 [工具接口](references/tools.md) 校验候选并保存。
- **调整已有展示**按 [调整已有段落](references/workflow.md#调整已有段落) 核对成功区间后修订正文。
- **恢复或诊断**按 [写入与恢复](references/tools.md#写入与恢复) 核对 pending、字节摘要、原 writer 和实际文件。正文缺失时找真实备份，未知状态交相应 owner 核查。恢复确认了新正文时，按[批次收尾](references/workflow.md)刷新已启用的网站。

首次默认完整历史，允许明确指定起点或只建基线。后续按成功游标续写。遇到同一跟踪来源的同节点空跑，报告零增量并沿用原文件。源提交证据由当前执行者逐项目读取，也可以按 Home 已有授权派遣。主 Agent 负责最终校验与保存。

使用 [展示示例](assets/project-changelog.md) 和 [派遣任务模板](assets/worker-brief.md)。登记、路由和派遣分别沿用 `home-setup`、`home-route`、`home-workflow` 和 `home-tasks`。目标项目提交、发布或部署仍按该项目的实际事实和工作流程处理。
