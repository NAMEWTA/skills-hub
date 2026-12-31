# Change 收尾与归档链接

2026-12-26 核对本地实现与归档结果。这里记录 skills-hub 的协作关系。完整步骤由 [dev-archive 的收尾方法](../../../../../skills/dev/dev-archive/references/change-closure.md)维护。

## 回看历史规划

查全仓升级时，在项目根执行 `node .agents/skills/skills-hub-upstream/scripts/review.mjs history`。它同时列出正式评审的活动和归档轮次。`list` 只列未结束的评审。技能开发、隔离演练和其他命名的旧计划从[归档索引](../../archive/index.md)找。

先读原计划中要解决的问题，再按意见号查同名票据报告与总验收，最后对照当前清单和实际调用方。计划里承诺的工作、仅在副本通过的检查、已在正式树采用的版本和公开制品分别取证。只接续同一未完成事项。新任务可沿用仍成立的判断，执行权限由当前授权决定。

对照外部实践时读[实战学习与独立判断](../../../../skills/skills-hub-upstream/references/practice.md)。比较相同条件下本仓和候选做法的结果，允许维持原状。跟踪记录归[材料区](../../../../../materials/methods.md)，与登记材料同步分开。

## 从交付到归档

改动既有行为时，用 [dev-recall](../../../../../skills/dev/dev-recall/references/regressions.md) 把相关旧错误和实际保护带回同一票。事故因果归 [dev-postmortem](../../../../../skills/dev/dev-postmortem/SKILL.md)，工作方法归 dev-reflect。分类入口和长期正文由 dev-archive 原位维护。核对[现役知识链接](../../../../../skills/dev/dev-archive/references/knowledge-links.md)与[隔离用例](../../../../../tests/knowledge-links.test.mjs)，另查链接对象是否仍是当前负责实现。

[dev-build](../../../../../skills/dev/dev-build/SKILL.md) 将实际结果交回原票。[dev-review](../../../../../skills/dev/dev-review/SKILL.md) 和 [dev-verify](../../../../../skills/dev/dev-verify/SKILL.md) 分别检查最终对象、影响到的直接调用方和真实行为。根验收只在整个 Change 达到约定终点时建立。只需维护知识时回原任务。

[dev-archive](../../../../../skills/dev/dev-archive/SKILL.md) 逐项复核终点，复用已有项目复盘或调用 [dev-reflect](../../../../../skills/dev/dev-reflect/SKILL.md)。复盘优先使用现有证据，确需核实旧事件时才查[本机反思索引](../../../../../skills/dev/dev-reflect/references/session-index.md)和相关会话。日常接续先用现行资料，追溯改判按[对应条目](../../../../../skills/dev/dev-plan/references/document-history.md)查证。同一事故的重跑只计一次，不跨项目、不借用其他 Change 的验收。共享经验归现有主题。知识或路径变化时同步分类和上级索引，只有共通规则或入口改变才改项目根。

已交付的记录按原日期与主类型进入 `archive/changes/implemented/`。明确放弃的进入 `rejected/`。暂缓、待决或缺必要证据的仍在 `changes/`。改了行为、契约或断言要重新审查和验证，再考虑移动。

## 只有来源时怎样追查交付

先核对原始请求、派发身份和实际产物。同一个回执可能同时有执行者的交回和后续负责人验收。找出最后的决定与范围，再用对应提交、当时测试和当前入口交叉核对。原件留在工具域，业务 Change 补链接、日期和未验项。缺少决定时保留未知，不能仅凭文件存在、发布或执行者写了 done 判定通过。[文案和两个控件的收尾](../../archive/changes/implemented/feature_2026-12-22-ui-design-motion-upgrade/evidence.md)保留了这一例。

首次纠错的处理沿用[防错前移](../../../../../skills/dev/dev-guardrails/references/recurring-corrections.md)。复盘时先问现有约束是否执行、是否及时拦下，能用共享实现或反例验证的就放到维护入口。用户后来扩展授权时更新后续范围，保留原决定成立的时间与证据。

## 为什么链接能打开却指错了

从原文档所在目录解析旧链接，记录真实目标。按移动关系计算该目标的新位置，再从新文档位置重算相对引用。即使同名文件能打开，也要比较实际对象。外部入链、原型与证据一同回读，源快照与固定提交引用保留。

[check-closure.mjs](../../../../../skills/dev/dev-archive/scripts/check-closure.mjs) 的 `--ref` 依次接文档、相对链接和预期对象。文档及预期对象相对项目根。移动前后各查一次。两端都有或均无须停下核对。仅有目标时，先对照身份与内容，再补未完成的修链，不重复搬移、加前缀或计入反思。写前重读他人更新。

批量归档时按原目录解析相对引用，先记录来源位置和预期目标，再计算新地址。核对材料区的反向引用、离线 HTML 和脚本拼接的资源基址。正文里的历史时间、未确认项和当时的交付状态保留原意。新版本的公开状态另查发布台账。收尾后活动区保留导航，不能移走整个目录。

## 核实边界

执行 `node --test tests/change-closure.test.mjs tests/evidence-storage.test.mjs`。路径检查只验证显式输入的本地目标，不查锚点或验收语义。[check-evidence.mjs](../../../../../skills/dev/dev-verify/scripts/check-evidence.mjs) 检查获选票的同名报告。两者都不能证明上线。
