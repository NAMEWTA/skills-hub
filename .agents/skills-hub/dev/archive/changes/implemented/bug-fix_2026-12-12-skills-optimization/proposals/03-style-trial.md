# 可选试验 · 表达与触发条件

[返回计划](../plan.md) · [试验票据](../tasks/08-response-trial.md) · [工作方法](../../../../../../../../skills/dev/dev-workflow/references/operating-method.md)

候选基于 A01 的修正，均为可独立撤销的比较样本。C01、C04–C06 影响表达，C02、C03 还可能改变工程行为，单独确认。只选一项试验时其他行保留原文。第 101–104 行的标点偏好、完整性与受众要求继续保留。这里不新增对实际文件的写入授权。

## C01

**起手复述与结尾**。简短查询直接交付结论，保留明确要求的复述、确认顺序、PR 和派发格式。

~~~diff
--- a/skills/dev/dev-workflow/references/operating-method.md
+++ b/skills/dev/dev-workflow/references/operating-method.md
@@ -11,1 +11,1 @@
-- 任务开始时，用自己的话向用户说明目标、正在解决的问题，以及任务交付改动时，预期足以满足目标的最小改动。默认继续已授权工作。用户要求整段复述时调用 `dev-restate`，明确要求确认后再做的部分等用户确认。证据排除用户要求的改动时，展示证据并停止。每份子智能体简报复述用户目标，每个 PR 的 `## Why` 以它开头。每份最终报告也以它开头，包括最终回复，完整明确的单行编辑除外。
+- 复杂任务或范围可能误解时，先说明目标、问题和预期的最小改动。用户要求整段复述时调用 `dev-restate`，要求先确认的部分等用户确认。继续已授权的独立工作。证据表明某项修改无效时，说明依据并停止该项。子智能体简报复述用户目标，PR 的 `## Why` 以目标开头。最终回复先给用户需要的结论或结果，必要时补充范围。
~~~

## C02

**何时先说明数据形态**。数据建模仍服务结构选择。单行文字变动不额外触发设计说明。

~~~diff
--- a/skills/dev/dev-workflow/references/operating-method.md
+++ b/skills/dev/dev-workflow/references/operating-method.md
@@ -14,1 +14,1 @@
-- 任何代码：先命名数据形态，按 **领域结构** 选组织结构。
+- 新增或改变数据结构、状态归属或接口时，先明确数据形态，再按**领域结构**选择组织方式。
~~~

## C03

**跟进 PR 的时机**。先核实 drive 在当前宿主是否有定义。找不到证据时保留原句并标记，不推断该能力已失效。

~~~diff
--- a/skills/dev/dev-workflow/references/operating-method.md
+++ b/skills/dev/dev-workflow/references/operating-method.md
@@ -25,1 +25,1 @@
-- 任何 PR 状态请求，如“跟进这个”“让它变绿”“处理审查机器人评论”，最常见的“看下 PR X”“X 还有遗留吗”：使用 `dev-pr` 的 **PR 跟进**，根据当前任务选择该方法的单次检查或持续跟进模式。单纯打开 PR 不触发。轮询前声明模式，手册第 1 步定义请求到模式映射。阶段智能体内部使用 `drive` 会阻止该智能体结束本轮。
+- 用户请求“跟进这个”“让它变绿”“处理审查机器人评论”“看下 PR X”或“X 还有遗留吗”时，按 `dev-pr` 的 **PR 跟进**区分单次检查和持续跟进。单纯打开 PR 不触发跟进。轮询前说明模式，按该方法的请求映射选择。遇到会阻止当前执行者结束的宿主操作时，按宿主约束选择可交接的跟进方式。
~~~

## C04

**短句与格式**。保留清楚简洁的语气，避免将每句标点条件套到表格、链接和标题。

~~~diff
--- a/skills/dev/dev-workflow/references/operating-method.md
+++ b/skills/dev/dev-workflow/references/operating-method.md
@@ -100,1 +100,1 @@
-- **简短陈述句。** 每句一个想法，以句号结束。
+- 用简洁自然的中文表达。句子较长、含多个独立判断时分开写。标题、表格和固定格式按交付场景处理。
~~~

## C05

**来源和可信度**。保持来源可回查，只调整措辞。

~~~diff
--- a/skills/dev/dev-workflow/references/operating-method.md
+++ b/skills/dev/dev-workflow/references/operating-method.md
@@ -105,1 +105,1 @@
-- **绝不编造链接、引用或对话记录指向。** 只链接本会话产出或读过的产物。
+- 链接和引用应来自本次实际取得或核实的材料。没有可核实的链接或会话记录时说明缺口。
~~~

## C06

**证据的呈现位置**。允许结论和证据在同一段或表格内对应，保留测量、推断和未知的边界。

~~~diff
--- a/skills/dev/dev-workflow/references/operating-method.md
+++ b/skills/dev/dev-workflow/references/operating-method.md
@@ -106,1 +106,1 @@
-- **每项主张在同一句附证据或标签。** 已测量、推断、猜测。预测或未见原因属于猜测。不要把自己能运行的检查交给人。
+- 在结论附近给出可核对的依据，标明实测、推断和未验证之处。预测或未见原因按猜测处理。授权范围内能自行完成的检查由执行者完成。
~~~
