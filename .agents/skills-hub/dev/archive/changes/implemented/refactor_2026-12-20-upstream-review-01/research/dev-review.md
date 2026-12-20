# 开发技能逐包核对

以开轮版本、准备树和实际运行包为准。逐包读入口、核对包内引用文件与开发域主要调用方，按来源路径、Git 对象和执行位比较新旧映射。深读规划、规格、回忆、反思、归档及验收方法，追查历史任务和本轮可复用的证据。表中例子用于区分动作和边界，未执行来源程序或逐包实跑产品场景。

44 个开发运行包中，38 个有直接来源，共 235 份原件、253 条运行关系。其余 6 个按本地入口与调用方核对。pstack 的 167 份、speculo 的 11 份和 ai-design-skills 的 2 份映射原件均无内容或执行位变化。mattpocock-skills 有 6 份映射原件变化，deepseek-harness 有 4 份。单凭提交前移不能推导出运行方法需要修改。

| 安装名 | 核对结论 |
| --- | --- |
| dev-architecture | 对照模块设计来源和 dev-intake。保留按业务概念命名的设计，用“订单接收模块”解释边界，避免从处理器类名推断业务职责。 |
| dev-archive | 深读收尾、历史索引和归档来源。建议分项对照原计划、实际使用者和证据。保留隔离演练的有效结果，防止将其写成正式仓库已更新。 |
| dev-benchmark | 核对 dev-debug 分流。保留固定负载下的前后延迟比较。单次崩溃交诊断，不能用一次耗时判断回退。 |
| dev-breakthrough | 核对 dev-workflow 调用。保留固定资源下探索能力上限的入口。常规调慢查询无须重做系统路线。 |
| dev-build | 对照实现来源和 dev-plan。保留获选票范围，收尾审查覆盖本次相关改动，避免只看最后一个文件或顺带提交用户改动。 |
| dev-debug | 对照错误处理来源和 dev-build。保留原因链与副作用核验。依赖返回错误先定位转换处，不给所有项目增加专用错误基线清理命令。 |
| dev-formal-verify | 核对 dev-statechart。保留属性、假设及代码映射。重试不变量的模型结果不能证明应用重试已实测。 |
| dev-grill | 核对 dev-plan 探路。保留冲突目标访谈。可从仓库查实的接口上限先查代码，避免让用户重复查证。 |
| dev-guardrails | 核对 dev-reflect 调用。保留根据真实违规加检查的判断。重复漏测可查门禁，单次措辞偏好不升级为全仓规则。 |
| dev-handoff | 核对 dev-recall 和 dev-plan。保留未完任务的现场恢复。汇报进度不等于主动暂停或另建一份计划。 |
| dev-help | 核对 dev-setup 和 dev-learn。保留按目标说明入口的能力。用户只问“怎么查上次决定”时给查找路径，避免启动实施。 |
| dev-intake | 核对 dev-issue 和 dev-restate。保留多来源简报。截图与报告冲突时标出来源，不把单方猜测写成已确认规则。 |
| dev-issue | 对照远端跟踪来源和 dev-plan。保留已决答案的摘要与回链。写草稿时不推断已有关闭远端问题的授权。 |
| dev-issue-fix | 核对 dev-issue-triage 和 dev-debug。保留可信分诊与双次 UI 证据。缺适配器时不能把命令行输出当作两次界面验证。 |
| dev-issue-setup | 核对 dev-intake 和 dev-issue-triage。保留持续来源的配置入口。单份手工报告可直接处理，无须开监控。 |
| dev-issue-triage | 核对 dev-issue 和 dev-issue-fix。保留查重、分流和依据。同一症状需核对版本与复现条件，避免仅凭标题合并。 |
| dev-learn | 核对 dev-why 和 dev-architecture。保留按实际业务路径讲解。当前调用链能说明如何工作，历史取舍另查原决定。 |
| dev-merge-conflict | 核对 dev-worktree 和 dev-pr。保留指定检出中的双边核对。重命名冲突需检查引用，避免整侧覆盖或擅自续跑其他操作。 |
| dev-parallel | 核对 dev-workflow。保留分工和独立候选两种方式。可分包审查并由一人合并共享索引，避免多个执行者同写清单。 |
| dev-personalize | 核对 dev-reflect 和 dev-recall。保留有来源的稳定偏好。单个项目的归档目录约定不能外推为个人通则。 |
| dev-plan | 深读接续旧计划、探路来源和 dev-spec。建议把同一未完任务的接续与相似历史方案的借鉴分开。复用旧切片的依赖理由，重新按本轮目标定票。 |
| dev-pr | 对照 PR 说明来源和 dev-verify。建议在正文交代已发布输入失效的范围。旧值仅影响一条记录时，若整批失败须说明原因。 |
| dev-program | 核对 dev-workflow 和 dev-handoff。保留跨 Change 依赖判断。同一规格内的两张票继续由 dev-plan 组织。 |
| dev-prototype | 核对 dev-spec 和 dev-build。保留确认版本与设计章节。候选演示可验证交互意图，不能据此宣称业务写入已生效。 |
| dev-recall | 深读历史检索及 dev-handoff 调用。建议按原任务、交付物和别名追到实际归档位置，返回计划与最终结果的差异，避免只摘最近会话的拟议结论。 |
| dev-reflect | 深读 dev-archive 调用及经验去向。建议复用归档时核出的成功、放弃和返工原因。重复经验更新原条，防止批量归档按目录重复计数。 |
| dev-restate | 核对 dev-intake 和 dev-sharpen。保留按最新更正复述目标。用户要求先核对理解时，不把推测写成已批准范围。 |
| dev-review | 对照双轴审查来源和 dev-build。保留规格缺漏、范围外行为、实现错误及规范争议的区分。风格偏好不能作为硬性违规。 |
| dev-session-history | 核对 dev-recall 和 dev-reflect。保留会话与工作区归属检查。只读定位相关消息，避免把同名目录的其他会话带入结论。 |
| dev-setup | 核对入口与开发环境评估说明。保留按主机实测可用容量。上次远端并发值不能直接用作本机上限。 |
| dev-sharpen | 核对 dev-restate 和 dev-workflow。保留提示词改写边界。可补可复查的验收方法，不擅自运行提示词中的发布动作。 |
| dev-skill-authoring | 深读入口和 dev-workflow 衔接。保留用真实正反请求验证触发。仅目录和名称匹配不足以证明能正确处理旧计划。 |
| dev-spec | 深读入口及 dev-plan 调用。建议区分已采纳约束与旧提案。保留当前调用方仍依赖的兼容条件，已弃方案只作为取舍依据。 |
| dev-statechart | 核对 dev-formal-verify 和 dev-verify。保留模型实跑及反例说明。固定样本回放只能证明投影路径，不能替代当前模型实跑。 |
| dev-status | 核对 dev-handoff 和 dev-status-video。保留书面证据范围。已生成候选与已应用至正式目录分开报告。 |
| dev-status-video | 核对 dev-status。保留真实素材、字幕与时长核对。只有脚本或分镜时不报告成片已交付。 |
| dev-tdd | 核对 dev-debug 和 dev-build。保留可复现回归先失败再修复。已有正确行为补测时不人为破坏实现。 |
| dev-ui-design | 深读入口和 dev-ui-motion 衔接。保留同一操作的紧凑布局。随机码字段与生成按钮同排，空间不足时按实际可用宽度换行，避免为装饰分区拆散动作。 |
| dev-ui-motion | 核对 dev-ui-design 和 dev-prototype。保留局部交互动效提取。只调整提交按钮反馈时避免重做整页。 |
| dev-verify | 深读入口和 dev-build 调用。保留真实应用入口、副作用和证据。隔离副本演练可证明回滚机制，正式目标是否改变需另核实。 |
| dev-why | 核对 dev-learn 和 dev-recall。保留按原始记录追查理由。当前默认值能说明取值，不能单独说明当初选择的原因。 |
| dev-workflow | 核对 dev-build、dev-plan 和 dev-program。保留按目标与授权推进。明确要求执行的批次复用现有决定，历史授权不带入新任务。 |
| dev-worktree | 核对 dev-parallel 和 dev-archive。保留向直接父分支整合及清理前核验。归档任务时不能据目录名判定工作树可回收。 |
| dev-writing | 深读入口与 dev-skill-authoring。保留按证据校准措辞。精简时删去重复导航，保留影响下一次决定的失败条件。 |

## 历史规划与归档

优先改动现有入口和已有证据，不新增台账。查相似任务从项目实际归档索引进入，按原标识、交付物或替代关系找原计划，核对最终决定、验收范围、当前调用方。仅在命中可复用取舍时，记录它还能解决的问题、失效条件和本轮如何验证。

1. dev-recall 返回来源、原计划与实际结果的差异。dev-spec 从中提取仍成立的约束，保留已放弃方案的理由与重启条件。
2. dev-plan 的 local-work-records.md 在“接续旧计划”区分同一活动任务和类似历史。只有前者沿用原票、依赖及已验证范围。后者根据当前规格重新判断，历史完成状态、批准和优先级留在原任务。
3. dev-archive 的 change-closure.md 逐项核实交付、放弃和仍缺的证据，沿用 dev-reflect 判断可复用经验并更新唯一归属。活跃指令指向仍在维护的正文，历史快照只解释当时取舍。

历史样本可按 refactor_2026-11-11-dev-plan-upstream-alignment 查 verification.md。近期样本为 2026-12-20-skills-hub-upgrade 的 evidence.md。两处都应按记录的项目与验证对象判断结果。若目标是交付升级工具，隔离项目通过能支持这项交付。若下一轮目标是同步正式材料，则仍要检查目标仓库的新旧清单、翻译与运行关系。不能从上轮归档状态推导本轮已经应用。

## Matt Pocock

对照 26fa27ad 与 6634aff3。两份跟踪约定及 wayfinder 强调问题解决后将摘要和链接带回地图。本地 local-work-records.md 已有该动作，保留唯一负责人和本地授权语义。code-review 继续区分规范及规格，implement 的审查覆盖本次实现。improve-codebase-architecture 结合领域术语与架构词汇，无需硬性要求目标项目存在同名词汇表。新增 in-progress/ea 是探索中的独立助理，不能由新增路径直接推导出开发包应常驻委派。

## deepseek

对照 `741a7ae1a55f760398cf93ae3fd9dbd97cb07e90` 和 `9e7a0955611d0ce6ad198b8b750cbb90ee1d120b` 的 `.agents/skills`。51 份原件中 11 份内容变化，无新增、删除或执行位变化。以下仅记录准备树核对结果，正式应用及运行采纳以本轮对应证据为准。

- `dsh-archive-agent-notes/SKILL.md` 要求逐项对照提案的实际使用者。当前行为已有测试，仍可能缺少当初排除备选方案的理由。建议在 dev-archive 说明某项理由具体限制了未来哪个选择，现役引用改指维护中的规则。来源双语三文件组的状态行处理只留在对照。
- `dsh-pr-description/SKILL.md` 新增[旧输入影响分级](https://github.com/deepseek-ai/deepseek-harness/blob/9e7a0955611d0ce6ad198b8b750cbb90ee1d120b/docs/core-guidelines/general.md#g9)。建议 dev-pr 在相关变更段披露旧值的实际影响、处理机制及扩大失败范围的必要性。曾接受但无效果的值和确有用户依赖的值应分别判断。
- `dsh-error-handling/SKILL.md` 将已废弃的基线项改为按需清理。`dsh-prose-standard/SKILL.md` 增补长注释扫描命令，按非空正文行数排序。两项均依赖来源工具，dev-debug 与 dev-archive 继续核对错误边界与文字语义，不引入这些命令。
- `dsh-client-ui-ux/SKILL.md` 的文案归属改指现行客户端规则。`dsh-find-simplifications/references/historical-patterns.md` 的 Loader 与 Schedule 理由移到归档。`dsh-speed-up-perf/SKILL.md` 区分现行基准规范和历史背景。三处都说明旧方案可解释来历，现行约束应核对维护中的文件。
- `dsh-doc-writing/SKILL.md` 与 `templates/package-reference.md` 统一为给出能启动的最小配置并链接生成目录，去掉重复字段表。此模板的目录占位符随示例保留。
- `dsh-cua-macos-signing/SKILL.md` 和 `scripts/signing_e2e.py` 迁至 `packages/computer-use/cua-macos` 引用。对照保留代码和业务字符串，静态核对除模块说明及说明性注释外的源文本一致。以上七个文件无直接运行映射。

[固定版 MIT 原文](https://github.com/deepseek-ai/deepseek-harness/blob/9e7a0955611d0ce6ad198b8b750cbb90ee1d120b/LICENSE)与 `licenses/deepseek-harness-MIT.txt` 的 1065 字节相同。11 份改动对照中，正文内 63 个相对链接含 25 个锚点已检查。固定提交下的 54 份仓库链接目标（含许可）已读取并检查所用锚点，未验证示例中的占位链接或其他站点。用仓库清单读写方法复核 51 对原件与中文 SHA-256、映射目标和原复核对象，保留四处变动原件对应的旧运行依据。未执行来源脚本。
