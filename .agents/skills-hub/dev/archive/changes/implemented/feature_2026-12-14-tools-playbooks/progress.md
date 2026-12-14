# 本地实施记录

2026-12-14，用户在规划完成后明确要求实施本 Change。复核主线 `72edcd08` 与 #29 正文未变，评论仍为 0。原始来源保持原貌。实施前审查中的两个旧包链接已指向原基线。当前为未提交的本地工作树。

## 随包示例调整

根据用户后续要求，示例目录只保留 [Issue 交付](../../../../../../../skills/tools/tools-playbook/assets/examples/issue-to-delivery.md)和[缺陷排查](../../../../../../../skills/tools/tools-playbook/assets/examples/debug.md)，按此顺序导航。两份剧本假定已装 dev 和 ops，具体方法在步骤内引用。确认后开发与月报继续作为隔离验收场景。单装仍可自行编写剧本。见[分流验证](evidences/08-debug-issue.md)和[分发验证](evidences/10-package-scenarios.md)。

## 上一轮场景剧本改版

用户确认仿照 pstack 的场景写法，项目规则按需保存到 `playbooks/common/`，技能在实际步骤点名，文档和通用规则用相对链接。以[修订后的约定](playbook.md#正文约定)替代首轮示例中的表格、固定编号和方法清单。现行依据见票 05 至 10 的同名报告首节。

隔离项目实际验证了单装、两个场景共用同一条规则、重装保留及模拟确认后的本地接续。当时的四份示例在无其他技能时都能通过检查。`npm run check`、`npm run check:package` 和 `npm run check:full` 均通过，625 通过、26 跳过、0 失败。Windows 权限限制、未实测环境及记录位置见[整合报告](evidences/10-package-scenarios.md)。

## 首轮结果

本次采用[设计建议](decisions.md)中的分域移动、独立诊断、索引与定义分离、阶段确认及原负责人接续。对非空旧 Herdr 主题取保守边界，即使 manifest 标记 done 也不能证明 worker 已退出，先在原入口交接。若未授权整理旧资料，保留其位置并暂停相应改名。单装管理工具仍可继续。

| 实施票 | 本地核对记录 |
| --- | --- |
| [01 在冲突项目单装 tools 并完成只读诊断](tasks/01-install-doctor.md) | [同名报告](evidences/01-install-doctor.md) |
| [02 按当前规则修复目录并核对后清理](tasks/02-repair-records.md) | [同名报告](evidences/02-repair-records.md) |
| [03 通过新入口派发和回读 Herdr 任务](tasks/03-herdr-tools.md) | [同名报告](evidences/03-herdr-tools.md) |
| [04 接续旧 Herdr 主题并切换发现入口](tasks/04-herdr-handoff.md) | [同名报告](evidences/04-herdr-handoff.md) |
| [05 在统一目录创建、选择和维护剧本](tasks/05-manage-playbooks.md) | [同名报告](evidences/05-manage-playbooks.md) |
| [06 只读检查剧本结构与显式依赖](tasks/06-check-playbook.md) | [同名报告](evidences/06-check-playbook.md) |
| [07 让确认后的开发任务跨会话接续](tasks/07-resume-development.md) | [同名报告](evidences/07-resume-development.md) |
| [08 分流 Debug 与 Issue 并复用真实证据](tasks/08-debug-issue.md) | [同名报告](evidences/08-debug-issue.md) |
| [09 按明确区间生成日报和月报](tasks/09-periodic-report.md) | [同名报告](evidences/09-periodic-report.md) |
| [10 从真实分发包走完安装、修复与执行](tasks/10-package-scenarios.md) | [同名报告](evidences/10-package-scenarios.md) |

## 可复查范围

- 仓库检查、全量测试和真实 npm 包检查均通过。共 650 个测试，624 项通过，26 项受运行条件限制跳过。实际包安装 75 个技能本体。本机不能建立相对目录链接，Claude 入口仍未实测。链接权限不足、条件回滚和目录联接另有验证。
- Codex 在隔离项目完成规格确认前停下、换上下文恢复、红绿测试和本地交付。另一独立项目只安装剧本技能，完成日报、月报、缺失来源和停用复查。doctor 的现场验证包括两端资料合并、临时目录迁移、清理中断和重跑。
- 51 项为行为与验收设计总数。[验收矩阵](validation.md)对应的结构测试、方法走查、模拟结果和真实外部交付分开记录。未勾项至少还有一部分未做现场验证。复查时优先用具备相对目录链接权限的环境验证搬迁与真实发现，再按实际授权和环境核对终端、UI、并发触发、部署和外部回执。没有将其计为已完成的线上验证。

本次保留活动 Change，未执行归档、Git 提交、推送或版本发布。
