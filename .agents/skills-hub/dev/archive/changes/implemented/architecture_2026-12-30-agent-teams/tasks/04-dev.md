# 04 让开发流程只交接任务要求并保留业务验收

交付 [S5 的 Dev 分工](../spec.md#s5-业务与通道边界)。直接依赖为无。[约定的任务输入](../spec.md#一次交接传什么)和[演练](../examples.md)足以先用模拟回执验证本侧。该票不依赖真实派遣通道。与真实派遣包的联验放在整合时。

## 改动范围

| 当前入口 | 保留或接回 | 从开发侧退出 |
| --- | --- | --- |
| [dev-workflow](../../../../../../../../skills/dev/dev-workflow/SKILL.md) 及 `delegate-role.md`、`operating-method.md`、`method-handoffs.md`、帮助页 | 阶段与前置、是否有可委派的业务单元、项目接入、如何接回和继续 | 直接选读团队路径，重复的角色人数计算、续派和通道选择 |
| [dev-parallel](../../../../../../../../skills/dev/dev-parallel/SKILL.md)、`program-coordination.md` 与 [dev-build](../../../../../../../../skills/dev/dev-build/references/delegation.md) | 切片覆盖、候选比较、项目进度、工程输入、独占写入、差异与组合验证。将开发专用简报拟收在 `dev-parallel/assets/development-brief.md` | 第二份通用派遣简报和运行调度细则。保留实施依据，交给已选方法映射 |
| `dev-goal`、`dev-plan`、`dev-worktree`、`dev-verify`、`dev-review`、`dev-archive` | 真实依赖、资源需求和预留结果、独立复核、工作树清理、任务证据 | 要求打开外域团队文件或重算全机名额。单人构建、验证和清理仍须核对资源 |
| [开发接入](../../../../../../../../skills/dev/dev-workflow/references/help/guide-setup.md) | `formal-options.md` 按内容融入 `dev-formal-verify`，最小运行链交 `dev-verify`，监控来源交 `dev-issue-setup`，持续推进和唤醒交 `dev-workflow`，回收交 `dev-worktree` | 与通用建队绑在一起的必要前提。不得丢掉原有判断、工具限制和反例 |

核对现行 [方法归属](../../../../../../../../docs/development/method-ownership.md)、[开发流程](../../../../../../../../docs/development/workflow.md)、[环境指南](../../../../../../../../docs/development/environment.md)与子系统索引。Dev 的环境、开发接入和运行条件仍能单独查询。更新 `scripts/persistence/dev.md` 与 `context.md` 中失效指引，由整合负责人串行同步导航。模板不能读 Agent 域记录。用法文档可解释混装，通用运行技能按能力交接，不能硬编码外域名称。

## 验收

- [x] 只装 Dev，在无团队的空项目完成一个明确切片、一次候选比较与验证，能接回模拟结果并发现输入版错配。未选派遣时不创建团队。无独审能力时不把作者自查算成独审。
- [x] 先验证两个工作区都包含已确认的基础提交、交回给正确的整合分支。另给同一任务两份“通过”但组合后失败的回执。原负责人仍用真实组合结果判定，只有原票有验收。在“必须合并前审查”的任务中，未审时禁止推进合并。
- [x] 覆盖方案、隔离、基线、权限、工具、证据和项目接入在新位置各有唯一方法。调用方不去外域查路径。用不同说法复查入口可发现性。
- [x] 更新 [迁移映射](../../../../../../../../tests/fixtures/dev-resource-moves.tsv) 中本票负责的开发资源并核实终点。执行 `node --test tests/skill-composition.test.mjs tests/persistence-roots.test.mjs`。旧生成器退场断言随最终切换修改。
