# Change 收尾与归档链接

按 2026-12-20 本地实现核对。这里记录 skills-hub 的协作关系。完整步骤由 [dev-archive 的收尾方法](../../../../../skills/dev/dev-archive/references/change-closure.md)维护。

## 回看历史规划

查全仓升级时，在项目根执行 `node .agents/skills/skills-hub-upstream/scripts/review.mjs history`。它同时列出正式评审的活动和归档轮次。`list` 只列未结束的评审。技能开发、隔离演练和其他命名的旧计划从[归档索引](../../archive/index.md)找。

先读原计划中要解决的问题，再按意见号查同名票据报告与总验收，最后对照当前清单和实际调用方。计划里承诺的工作、仅在副本通过的检查、已在正式树采用的版本和公开制品分别取证。只接续同一未完成事项。新任务可沿用仍成立的判断，执行权限由当前授权决定。

## 从交付到归档

[dev-build](../../../../../skills/dev/dev-build/SKILL.md) 将实际结果交回原票。[dev-review](../../../../../skills/dev/dev-review/SKILL.md) 和 [dev-verify](../../../../../skills/dev/dev-verify/SKILL.md) 分别检查最终对象、影响到的直接调用方和真实行为。根验收只在整个 Change 达到约定终点时建立。只需维护知识时回原任务。

[dev-archive](../../../../../skills/dev/dev-archive/SKILL.md) 逐项复核终点，复用已有项目复盘或调用 [dev-reflect](../../../../../skills/dev/dev-reflect/SKILL.md)。同一事故的重跑只计一次，不跨项目、不借用其他 Change 的验收。共享经验归现有主题。知识或路径变化时同步分类和上级索引，只有共通规则或入口改变才改项目根。

已交付的记录按原日期与主类型进入 `archive/changes/implemented/`。明确放弃的进入 `rejected/`。暂缓、待决或缺必要证据的仍在 `changes/`。改了行为、契约或断言要重新审查和验证，再考虑移动。

## 为什么链接能打开却指错了

从原文档所在目录解析旧链接，记录真实目标。按移动关系计算该目标的新位置，再从新文档位置重算相对引用。即使同名文件能打开，也要比较实际对象。外部入链、原型与证据一同回读，源快照与固定提交引用保留。

[check-closure.mjs](../../../../../skills/dev/dev-archive/scripts/check-closure.mjs) 的 `--ref` 依次接文档、相对链接和预期对象。文档及预期对象相对项目根。移动前后各查一次。两端都有或均无须停下核对。仅有目标时，先对照身份与内容，再补未完成的修链，不重复搬移、加前缀或计入反思。写前重读他人更新。

## 核实边界

执行 `node --test tests/change-closure.test.mjs tests/evidence-storage.test.mjs`。路径检查只验证显式输入的本地目标，不查锚点或验收语义。[check-evidence.mjs](../../../../../skills/dev/dev-verify/scripts/check-evidence.mjs) 检查获选票的同名报告。两者都不能证明上线。
