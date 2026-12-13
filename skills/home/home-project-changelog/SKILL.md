---
name: home-project-changelog
description: 把指定项目的 Git 变更拆成可独立验收的最小任务，生成带日期、模块、类别、提交依据和周期统计的 changelog。用于查看、续写或重新细化一个或多个项目的历史区间，供 Home 展示站按采集区间和项目读取。可从已保存节点采集逐笔贡献明细。
---

# Home 项目变更日志

先读取实际 Home 的 `.agents/skills-hub/home/AGENTS.md` 和本次有关的偏好。按稳定项目 ID 采集，先核对冻结 Git 区间，再按独立结果拆分任务。每个项目的全部成功区间、任务、Git 依据和统计保存在 `.agents/skills-hub/home/website/changelogs/<repoId>.json`。

- **查看**按[工具接口](references/tools.md#查看)枚举项目，或按稳定 ID、用户指定的首选名称或登记别名读取原始 JSON。汇总或生成静态视图时遵循[只读数据边界](references/tools.md#只读数据边界)。查看可独立于 Git 和网络完成。
- **更新或初始化**从 [执行方法](references/workflow.md) 选择项目并核对各自 checkout。按 [Git 区间与来源](references/git-ranges.md) 冻结目标，读取和验证整个范围。按 [摘要与展示](references/writing.md) 归并变化，再用 [工具接口](references/tools.md) 校验候选并保存。
- **细化已有日志**按[调整已有区间](references/workflow.md#调整已有区间)用 `reopen` 重开原 Git 区间，用 `revise` 更新指定区间的任务。
- **采集贡献**按[贡献明细](references/tools.md#贡献明细)核对已有成功节点，逐仓采集作者、时间和新增行。身份归并和展示范围由 `home-website` 管理。
- **恢复或迁移**按[写入与恢复](references/tools.md#写入与恢复)核对磁盘上的项目 JSON。旧的双文件资料按[一次性迁移](references/tools.md#一次性迁移)处理。

首次默认完整历史，允许明确指定起点或只建基线。后续按成功游标续写。一次执行同步采集多仓时，共用一个 `collectionAt`。同一跟踪来源的同节点空跑返回零增量。重型任务按项目或冻结批次[并行取证](references/workflow.md#使用已有派遣方法)，由主 Agent 复核、合并候选并写入。

参阅[数据契约](references/schema.md)、[项目 JSON 示例](assets/project-changelog.example.json)和[派遣任务模板](assets/worker-brief.md)。登记、路由和派遣分别沿用 `home-setup`、`home-route`、`home-workflow` 和 `home-tasks`。目标项目提交、发布或部署按该项目的事实和流程处理。
