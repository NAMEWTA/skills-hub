# 72 个运行包的逐包取舍

> 本文保留 2026-12-12 规划时的源文件与安装范围。实施时合入 `dev-breakthrough`，共 73 个包。采用关系与最终验证见[集成报告](evidences/27-integration.md)。

观察于 2026-12-12。核对当时的工作区入口、目录、清单和本轮变化的对应方法。未做 72 包的逐项功能认证。`30533da` 原有 71 包，工作区另有一个独立的 `dev-restate` 入口。统计保留了该映射。建议当前保留 68 个领域包与 4 个独立包。

[优化顺序](optimization.md) · [票据编号](plan.md) · [逐文件差异与旧映射](source/upstream-delta.md)

表中“采用”计当前指向该包的来源行，“本轮”计变化前有映射的来源行，含同内容移动。“此前待核”计本轮前映射已有、核对依据缺失或不同的行。跨包一行可在多个包出现，不能直接相加。零行也可能有归属声明或本地独立方法。路径链接指向实际运行入口。

## 开发（42）

| 入口 | 采用 | 本轮 | 此前待核 | 票 | 取舍与理由 |
| --- | ---: | ---: | ---: | --- | --- |
| [dev-architecture](../../../../../../../skills/dev/dev-architecture/SKILL.md) | 6 | 2 | 0 | [07](tasks/07-domain.md) | 调整。把术语冲突和调用接缝作为划分证据，继续由同一包持有模块设计与领域建模。 |
| [dev-archive](../../../../../../../skills/dev/dev-archive/SKILL.md) | 6 | 0 | 5 | [25](tasks/25-knowledge.md) | 复核保留。现有后继引用支持无 Git 环境，保留局部替代和拒绝理由。核五条旧映射。 |
| [dev-benchmark](../../../../../../../skills/dev/dev-benchmark/SKILL.md) | 5 | 0 | 0 | [10](tasks/10-eval.md) | 保留。性能实验管理机器条件和测量。技能触发及匿名裁决归审查，不复制评分器。 |
| [dev-build](../../../../../../../skills/dev/dev-build/SKILL.md) | 5 | 2 | 0 | [05](tasks/05-pr-ready.md)、[06](tasks/06-ticket-contract.md) | 调整。接手工单时带有效规格。任务图收尾先核草稿最终正文，委派调试仍受实际工具约束。 |
| [dev-debug](../../../../../../../skills/dev/dev-debug/SKILL.md) | 4 | 1 | 0 | [13](tasks/13-errors.md) | 调整。在诊断循环补类型化错误与别名的漏检，保留最小捕获和取消协议。 |
| [dev-formal-verify](../../../../../../../skills/dev/dev-formal-verify/SKILL.md) | 2 | 0 | 0 | — | 保留。验证属性和工具的输入与专业证据独立，新增文案消融不等价于形式证明。 |
| [dev-grill](../../../../../../../skills/dev/dev-grill/SKILL.md) | 3 | 1 | 0 | [07](tasks/07-domain.md) | 调整。只访谈仍会改变设计的决定。事实待查时标出阻塞范围。 |
| [dev-guardrails](../../../../../../../skills/dev/dev-guardrails/SKILL.md) | 29 | 0 | 0 | [11](tasks/11-instruction-audit.md) | 整合。新增按陈述审计的可选参考，与已有结构防错共用检查和反例，区别于从纠正历史起步。 |
| [dev-handoff](../../../../../../../skills/dev/dev-handoff/SKILL.md) | 3 | 1 | 0 | [08](tasks/08-handoff.md) | 调整。模板已有记录时间，前移至开头，标精度和恢复前核实动作。 |
| [dev-help](../../../../../../../skills/dev/dev-help/SKILL.md) | 14 | 3 | 0 | [11](tasks/11-instruction-audit.md) | 更新导航。同步个人指南、方法表、配方三处，术语请求指向已有 dev-learn。 |
| [dev-intake](../../../../../../../skills/dev/dev-intake/SKILL.md) | 2 | 0 | 0 | [06](tasks/06-ticket-contract.md)、[26](tasks/26-host-discovery.md) | 保留。核实来源与缺口，继续和会话复述、提示改写分开。 |
| [dev-issue](../../../../../../../skills/dev/dev-issue/SKILL.md) | 1 | 0 | 0 | [06](tasks/06-ticket-contract.md) | 联验。正文保留可读父项、规格指针和来源版本。创建或关闭要有单独授权。 |
| [dev-issue-fix](../../../../../../../skills/dev/dev-issue-fix/SKILL.md) | 0 | 0 | 0 | [04](tasks/04-public-content.md) | 保留。处理已分诊的可信修复。公开风险只传审查发现，不自动接手修复。 |
| [dev-issue-setup](../../../../../../../skills/dev/dev-issue-setup/SKILL.md) | 0 | 0 | 0 | [06](tasks/06-ticket-contract.md) | 保留。负责来源版本和附件，保持与计划正文分离。不因文献检索启用持续触发。 |
| [dev-issue-triage](../../../../../../../skills/dev/dev-issue-triage/SKILL.md) | 0 | 0 | 0 | [04](tasks/04-public-content.md) | 保留。分诊使用已有证据。公开检查不能自动升级为复现或公开回复。 |
| [dev-learn](../../../../../../../skills/dev/dev-learn/SKILL.md) | 6 | 0 | 1 | [11](tasks/11-instruction-audit.md)、[25](tasks/25-knowledge.md) | 复核保留。reframe 已含 8–12 个术语与 2–3 个邻域，补帮助示例。核对学习后已授权的接续。 |
| [dev-merge-conflict](../../../../../../../skills/dev/dev-merge-conflict/SKILL.md) | 0 | 0 | 0 | [03](tasks/03-review-scope.md) | 保留。合并中有单独的基线和暂存语义，普通工作区审查不改冲突索引。 |
| [dev-parallel](../../../../../../../skills/dev/dev-parallel/SKILL.md) | 2 | 0 | 0 | [10](tasks/10-eval.md) | 保留。负责隔离和名额，实验设计和评分留给 dev-review。单上下文不标独立。 |
| [dev-personalize](../../../../../../../skills/dev/dev-personalize/SKILL.md) | 1 | 0 | 0 | [11](tasks/11-instruction-audit.md) | 保留。仅提炼有证据的偏好，指令精简不默认读私有历史或写全局偏好。 |
| [dev-plan](../../../../../../../skills/dev/dev-plan/SKILL.md) | 6 | 1 | 1 | [09](tasks/09-prototype.md) | 调整。决策地图只做选择，票据引用可读原型、确认范围与恢复条件。核对 Speculo 票据来源。 |
| [dev-pr](../../../../../../../skills/dev/dev-pr/SKILL.md) | 14 | 1 | 0 | [04](tasks/04-public-content.md)、[05](tasks/05-pr-ready.md) | 调整。消费公开影响检查与版本回执，草稿更新、评论、转状态逐项控制。 |
| [dev-program](../../../../../../../skills/dev/dev-program/SKILL.md) | 1 | 0 | 0 | — | 保留。负责多 Change 的次序和共享产物。单份方案有多张票不新增批次入口。 |
| [dev-prototype](../../../../../../../skills/dev/dev-prototype/SKILL.md) | 10 | 1 | 0 | [09](tasks/09-prototype.md) | 调整。压缩选择说明，保留逻辑探索、UI 变体、源码定位和正式确认。 |
| [dev-recall](../../../../../../../skills/dev/dev-recall/SKILL.md) | 1 | 0 | 0 | [08](tasks/08-handoff.md) | 保留。回顾证据能定位历史事件，不裁定当前分支或审批状态。 |
| [dev-reflect](../../../../../../../skills/dev/dev-reflect/SKILL.md) | 2 | 1 | 0 | [25](tasks/25-knowledge.md) | 调整。修改指导文件前调用现有写作方法，复盘结果优先变成可执行约束。 |
| [dev-restate](../../../../../../../skills/dev/dev-restate/SKILL.md) | 1 | 0 | 0 | [26](tasks/26-host-discovery.md) | 保留并隔离。同期工作区新增，已有独立复述与等待条件。上游 reframe 另有术语教学用途。 |
| [dev-review](../../../../../../../skills/dev/dev-review/SKILL.md) | 7 | 4 | 0 | [03](tasks/03-review-scope.md)、[04](tasks/04-public-content.md)、[10](tasks/10-eval.md)、[14](tasks/14-preset-parity.md) | 拆分参考。差异集合、公开内容、效果评测和宿主一致性各有独立触发与判据。保留同一入口。 |
| [dev-session-history](../../../../../../../skills/dev/dev-session-history/SKILL.md) | 1 | 0 | 0 | [10](tasks/10-eval.md) | 保留。只能取可访问的指定记录。未观察到读取时留空，禁止跨项目搜集评测数据。 |
| [dev-setup](https://github.com/NAMEWTA/skills-hub/blob/0a626439f0617b8051d5aa03ed12d90b70f13dad/skills/dev/dev-setup/SKILL.md) | 1 | 0 | 0 | [26](tasks/26-host-discovery.md) | 保留。只核实宿主能力与资源。新 API 参数不写入团队、模型或全局默认值。 |
| [dev-sharpen](../../../../../../../skills/dev/dev-sharpen/SKILL.md) | 1 | 0 | 0 | [26](tasks/26-host-discovery.md) | 保留。产物是可发送的提示词。不吸收术语教学或启动实施。 |
| [dev-skill-authoring](../../../../../../../skills/dev/dev-skill-authoring/SKILL.md) | 1 | 0 | 0 | [10](tasks/10-eval.md)、[26](tasks/26-host-discovery.md) | 联动。沿用编写与包内读取方法，提供真实意图样例并交审查技能评测效果。 |
| [dev-spec](../../../../../../../skills/dev/dev-spec/SKILL.md) | 2 | 0 | 0 | [06](tasks/06-ticket-contract.md) | 保留。继续持有行为契约。工单只携带必要上下文和准确来源，不建立第二份规格。 |
| [dev-statechart](../../../../../../../skills/dev/dev-statechart/SKILL.md) | 54 | 0 | 0 | — | 保留。此次 pstack 无 TLC 或 Lean 语料差异，不更换解析器或回放基线。 |
| [dev-status](../../../../../../../skills/dev/dev-status/SKILL.md) | 1 | 0 | 0 | [08](tasks/08-handoff.md) | 保留。保留已核状态与采样时间。报告不能作为继续写入的授权。 |
| [dev-status-video](../../../../../../../skills/dev/dev-status-video/SKILL.md) | 1 | 0 | 0 | [26](tasks/26-host-discovery.md) | 保留。已有素材与成片核对保持独立。模型能读视频不能代替产物和字幕检查。 |
| [dev-tdd](../../../../../../../skills/dev/dev-tdd/SKILL.md) | 4 | 1 | 0 | [12](tasks/12-test-fidelity.md) | 调整。按实际边界校准返回、错误和写入，保留独立预期。 |
| [dev-ui-design](../../../../../../../skills/dev/dev-ui-design/SKILL.md) | 5 | 0 | 0 | [15](tasks/15-web.md)、[16](tasks/16-dashboard.md) | 保留。通用焦点与布局方法沿用现有实现。Web 指南和仪表盘动效分别归独立包。 |
| [dev-verify](../../../../../../../skills/dev/dev-verify/SKILL.md) | 6 | 0 | 0 | [12](tasks/12-test-fidelity.md)、[18](tasks/18-archify-evidence.md) | 补充。复核日期稳定性及同任务多文件混用。沿用原始失败与复验的可比判据。 |
| [dev-why](../../../../../../../skills/dev/dev-why/SKILL.md) | 1 | 0 | 0 | [25](tasks/25-knowledge.md) | 保留。通过历史追问理由，和现状教学、归档整理分开。 |
| [dev-workflow](../../../../../../../skills/dev/dev-workflow/SKILL.md) | 10 | 1 | 0 | [06](tasks/06-ticket-contract.md) | 调整。三条工作接入路径保留已有工单与规格，不移植上游专用入口或派遣要求。 |
| [dev-worktree](../../../../../../../skills/dev/dev-worktree/SKILL.md) | 2 | 0 | 0 | [03](tasks/03-review-scope.md) | 保留。审查核实当前树和基线，工作树的创建、回收不并入审查。 |
| [dev-writing](../../../../../../../skills/dev/dev-writing/SKILL.md) | 11 | 0 | 0 | [25](tasks/25-knowledge.md) | 保留。负责指导文件写法。公开内容的事实与披露判据归 dev-review。 |

## Home（11）

| 入口 | 采用 | 本轮 | 此前待核 | 票 | 取舍与理由 |
| --- | ---: | ---: | ---: | --- | --- |
| [home-doctor](../../../../../../../skills/home/home-doctor/SKILL.md) | 0 | 0 | 0 | — | 保留。只读检查 Home 的入口和索引。宿主按名发现另做测量。 |
| [home-history](../../../../../../../skills/home/home-history/SKILL.md) | 3 | 1 | 1 | [08](tasks/08-handoff.md) | 复核保留。已有发生、整理、核验时间。交接与历史更正分别核实，保留事件身份。 |
| [home-integrate](../../../../../../../skills/home/home-integrate/SKILL.md) | 0 | 0 | 0 | [08](tasks/08-handoff.md) | 保留。共同验收要回到多项目的真实产物，单个项目回执不足。 |
| [home-knowledge](../../../../../../../skills/home/home-knowledge/SKILL.md) | 2 | 0 | 1 | [08](tasks/08-handoff.md) | 复核保留。按需维护已确认现行事实，不接入轮询或外部记忆运行时。 |
| [home-map](../../../../../../../skills/home/home-map/SKILL.md) | 0 | 0 | 0 | — | 保留。维护跨项目依赖方向。DDD 概念划分不自动写项目关系。 |
| [home-project-changelog](../../../../../../../skills/home/home-project-changelog/SKILL.md) | 0 | 0 | 0 | [08](tasks/08-handoff.md) | 保留。Git 区间与事实时间分离，沿用原有时间标识与可回读版本。 |
| [home-route](../../../../../../../skills/home/home-route/SKILL.md) | 0 | 0 | 0 | [08](tasks/08-handoff.md) | 保留。历史指针须重新识别项目，不按同名字符串自动派发。 |
| [home-setup](../../../../../../../skills/home/home-setup/SKILL.md) | 0 | 0 | 0 | [26](tasks/26-host-discovery.md) | 保留。现有 Home 初始配置不因宿主列表差异增加目录或模型。 |
| [home-tasks](../../../../../../../skills/home/home-tasks/SKILL.md) | 0 | 0 | 0 | [08](tasks/08-handoff.md) | 联验。同一任务回执未核实时防重复派发，保留 Home 自己的验收状态。 |
| [home-website](../../../../../../../skills/home/home-website/SKILL.md) | 0 | 0 | 0 | — | 保留。当前未引入仪表盘改版，独立包新增动效不直接改变现有网站。 |
| [home-workflow](../../../../../../../skills/home/home-workflow/SKILL.md) | 1 | 0 | 1 | [08](tasks/08-handoff.md) | 复核保留。沿用已确认的负责人和接续方式，不照搬常驻会话、日程和固定汇报频率。 |

## 运维（10）

| 入口 | 采用 | 本轮 | 此前待核 | 票 | 取舍与理由 |
| --- | ---: | ---: | ---: | --- | --- |
| [ops-deploy](../../../../../../../skills/ops/ops-deploy/SKILL.md) | 3 | 0 | 3 | [24](tasks/24-deploy.md) | 调整。三个历史来源只采用主机模板和部署方法，补迁移超时与真实业务核实。 |
| [ops-diagnose](../../../../../../../skills/ops/ops-diagnose/SKILL.md) | 1 | 0 | 0 | — | 保留。Oncall 调查根未变，假设、证据和复核责任不并入部署。 |
| [ops-execute](../../../../../../../skills/ops/ops-execute/SKILL.md) | 0 | 0 | 0 | [24](tasks/24-deploy.md) | 联验。复用逐目标 run 恢复记录，避免网络中断后重放已生效动作。 |
| [ops-history](../../../../../../../skills/ops/ops-history/SKILL.md) | 0 | 0 | 0 | [24](tasks/24-deploy.md) | 保留。按目标和时间取已有运行结果，历史成功不证明当前实例版本。 |
| [ops-inspect](../../../../../../../skills/ops/ops-inspect/SKILL.md) | 1 | 0 | 0 | [24](tasks/24-deploy.md) | 联验。复用只读观测和脱敏。Sentry 选定目录未变，部署票不写新采集器。 |
| [ops-inventory](../../../../../../../skills/ops/ops-inventory/SKILL.md) | 0 | 0 | 0 | [24](tasks/24-deploy.md) | 保留。主机身份与当前运行状态分开，别名易主时重核对象。 |
| [ops-maintain](../../../../../../../skills/ops/ops-maintain/SKILL.md) | 0 | 0 | 0 | [24](tasks/24-deploy.md) | 保留。主机维护继续独立授权，不能因可读取主机模板就扩大部署范围。 |
| [ops-recover](../../../../../../../skills/ops/ops-recover/SKILL.md) | 0 | 0 | 0 | [24](tasks/24-deploy.md) | 联验。已有制品与恢复判据核实后再恢复，不把超时当成自动回退依据。 |
| [ops-runbook](../../../../../../../skills/ops/ops-runbook/SKILL.md) | 2 | 0 | 0 | — | 保留。Oncall 模板和回放均无差异，继续分开经验提炼和现场执行。 |
| [ops-workflow](../../../../../../../skills/ops/ops-workflow/SKILL.md) | 0 | 0 | 0 | [24](tasks/24-deploy.md) | 保留。按现有目标选择执行、诊断或恢复，维持一个 run 的交接。 |

## 系统（5）

| 入口 | 采用 | 本轮 | 此前待核 | 票 | 取舍与理由 |
| --- | ---: | ---: | ---: | --- | --- |
| [system-clash-proxy-config](../../../../../../../skills/system/system-clash-proxy-config/SKILL.md) | 11 | 0 | 11 | [23](tasks/23-locale.md) | 保留合并。保留订阅、DNS 与地区设置的独立条件分支，补只读、无差异与回滚冲突。 |
| [system-cleanup](../../../../../../../skills/system/system-cleanup/SKILL.md) | 4 | 0 | 4 | [22](tasks/22-volumes.md) | 修正冲突。Linux 专项改用实际挂载点与全部容器引用。Windows 沿用精确对象和不越界约束。 |
| [system-herdr](../../../../../../../skills/system/system-herdr/SKILL.md) | 1 | 0 | 0 | — | 保留。跟踪提交前移，技能 blob 未变。主控制方法仍与 Core 手册入口分开。 |
| [system-herdr-core](../../../../../../../skills/system/system-herdr-core/SKILL.md) | 1 | 0 | 0 | — | 保留。技能 blob 未变，按用户明确的 Core 工具与版本选择手册。 |
| [system-inspect](../../../../../../../skills/system/system-inspect/SKILL.md) | 2 | 0 | 2 | [22](tasks/22-volumes.md) | 更新导航。补平台判据直达链接，只读核查目标卷，清理动作交还对应负责人。 |

## 独立中文包（4）

| 入口 | 采用 | 本轮 | 此前待核 | 票 | 取舍与理由 |
| --- | ---: | ---: | ---: | --- | --- |
| [zh-archify](../../../../../../../upstream-skills/zh-archify/SKILL.md) | 605 | 143 | 0 | [17](tasks/17-archify-delivery.md)、[18](tasks/18-archify-evidence.md)、[19](tasks/19-archify-render.md)、[20](tasks/20-archify-viewer.md)、[21](tasks/21-archify-package.md) | 包内重构。内部拆分按四组核对，一套版本和安装名交付。旧工具保持运行到联验通过。 |
| [zh-chrome-extensions](../../../../../../../upstream-skills/zh-chrome-extensions/SKILL.md) | 24 | 0 | 0 | [15](tasks/15-web.md) | 保留。24 份来源对象一致，核对跨包指引和单装缺少同伴时的行为。 |
| [zh-dashboard-design](../../../../../../../upstream-skills/zh-dashboard-design/SKILL.md) | 14 | 8 | 0 | [16](tasks/16-dashboard.md) | 整包升级。增补 motion，联动组件、数字、截屏验证和署名，维持单独安装。 |
| [zh-modern-web-guidance](../../../../../../../upstream-skills/zh-modern-web-guidance/SKILL.md) | 215 | 21 | 0 | [15](tasks/15-web.md) | 整包升级。同步检索版本、改名指南、引用和加载占位。HTML、CSS、JS 各自仍是包内主题。 |

## 复算方式

从仓库根使用 `node install.mjs list` 核实入口，在两个运行根枚举含 `SKILL.md` 的实际包。按[清单读取方法](../../../../../../../materials/README.md)获取每行的 `runtime_paths`，用分号拆开后对包名去重。旧行从 `git show 30533da:materials/<project>/manifest.tsv` 读取，使用 `parseTsvTable` 与 `CHILD_COLUMNS` 解析。先按路径比较，再在退出范围的文件中找唯一同 blob 对象。此前待核只筛选有路径且 `source_git_blob !== runtime_reviewed_blob` 的行。
