# 第二批 · 技能分流与按需读取

[返回实施计划](../plan.md) · [查看理由和行为依据](../audit.md) · [验收样本](../validation.md)

以[第一批](01-corrections.md)完成后的候选文本为起点。B02 与 A04、B03 与 A03 各涉及同一文件的不同段落。若分开采用，按原意重建差异，保留已通过的修正。以下为零上下文的评审草案，行号对应本次快照。实施前按实际文件重核，不能直接覆盖本地改动。

8 个文件，按 UTF-8 候选全文统计共 49487 → 50118 字节。差异只表示文字变化，不度量运行速度或上下文开销。

## B01

[`AGENTS.md`](../../../../../../../../AGENTS.md) · 6803 → 6953 字节

在项目入口明示当前指令、只读要求与技能默认行为的优先关系，保留安全和授权边界。

~~~diff
--- a/AGENTS.md
+++ b/AGENTS.md
@@ -20,1 +20,1 @@
-- 继续执行已经授权的工作，复用已有决定和记录。根据任务需要选择工程与验证方法，不新增流程 JSON、固定模型或重复审批。
+- 在安全与权限边界内，用户当前的明确指令优先于技能的默认流程。只要求查看时只读，明确要求确认时，只暂停依赖该确认的操作。复用已有授权、决定和记录。根据任务需要选择工程与验证方法，不新增流程 JSON、固定模型或重复审批。
~~~

## B02

[`skills/dev/dev-intake/references/scope-boundaries.md`](../../../../../../../../skills/dev/dev-intake/references/scope-boundaries.md) · 4952 → 5020 字节

先按概念与别名找关联决定，漏检风险高时扩展到全读。保留既有决定和冲突处理。

~~~diff
--- a/skills/dev/dev-intake/references/scope-boundaries.md
+++ b/skills/dev/dev-intake/references/scope-boundaries.md
@@ -79,1 +79,1 @@
-分诊第 1 步收集上下文时，阅读 `.agents/dev/notes/context/scope-decisions/` 的全部文件。评估新事项时：
+分诊第 1 步收集上下文时，按概念和别名检索 `.agents/dev/notes/context/scope-decisions/`，读相关决定。覆盖不足时扩大检索，必要时全读。评估新事项时：
~~~

## B03

[`skills/dev/dev-review/references/two-axis-review.md`](../../../../../../../../skills/dev/dev-review/references/two-axis-review.md) · 9885 → 9917 字节

给可访问的审查者同一份基线位置，隔离环境仍提供完整所需正文，减少无条件复制。

~~~diff
--- a/skills/dev/dev-review/references/two-axis-review.md
+++ b/skills/dev/dev-review/references/two-axis-review.md
@@ -73,1 +73,1 @@
-- 第 3 步找到的规范来源文件列表，以及**完整粘贴的第 3 步代码异味基线**，因为子代理无法通过其他方式访问它。
+- 第 3 步找到的规范来源文件列表，以及同一版代码异味基线的可读位置。审查者无法访问时，直接提供完成本次审查所需的完整基线正文。
~~~

## B04

[`skills/home/home-workflow/SKILL.md`](../../../../../../../../skills/home/home-workflow/SKILL.md) · 4677 → 4506 字节

让描述聚焦协作意图，入口复用仅限同根同版本。项目身份和实际 checkout 仍须核对。

~~~diff
--- a/skills/home/home-workflow/SKILL.md
+++ b/skills/home/home-workflow/SKILL.md
@@ -3,1 +3,1 @@
-description: 从 Home 向已登记项目派发工作、查询项目内部资料、接续任务或验收交付。用于「去项目 A 查一下」「让项目 A 修改」「继续上次派给 A 的任务」和跨项目协作。每次激活必须先读实际 Home 的 .agents/home/AGENTS.md 和已安装的 home-route 入口。涉及项目调查、修改、派发或续办时，必须先用 home-route 核对目标。查询已派任务进度用 home-tasks，专项联合验收用 home-integrate。
+description: 从 Home 向已登记项目派发工作、查询项目内部资料、接续任务或验收交付，协调跨项目依赖。查询已派任务进度用 home-tasks，专项联合验收用 home-integrate。
@@ -14,1 +14,1 @@
-每次激活先确定实际 Home 根，读取该根下的 `.agents/home/AGENTS.md`，再读取该 Home 已安装的 `home-route` 入口。这两项读取完成后再按意图分流。入口缺失或不可读时，指出具体路径或缺少的技能。可用时调用 `home-doctor` 诊断，也可先做最小只读检查。继续处理不依赖该入口的工作。
+分流前核对实际 Home 根的 `.agents/home/AGENTS.md` 和该 Home 已安装的 `home-route` 入口。同一会话、同根且能确认内容未变时可复用，换根、更新或版本不明时重读。涉及项目调查、修改、派发或续办时仍用 `home-route` 核对目标。入口缺失或不可读时，指出具体路径或缺少的技能。可用时调用 `home-doctor` 诊断，也可先做最小只读检查。继续处理不依赖该入口的工作。
~~~

## B05

[`skills/dev/dev-workflow/SKILL.md`](../../../../../../../../skills/dev/dev-workflow/SKILL.md) · 13593 → 13853 字节

区分规则体检、变体比较、能力上限探索和已有性能指标测量，补齐方法发现入口。

~~~diff
--- a/skills/dev/dev-workflow/SKILL.md
+++ b/skills/dev/dev-workflow/SKILL.md
@@ -57,2 +57,3 @@
-| 同类错误反复出现或关键约束容易被绕过 | 优先改善类型、接口与状态所有权；有真实价值时增加可执行规则 | `dev-guardrails` |
-| 需要审查实现，包括明确承诺一致的两个宿主 | 对照所审版本和契约检查行为与工程质量；双宿主从相同输入取证 | `dev-review` |
+| 体检项目规则和技能指令 | 对照实际行为和触发条件，只要求建议时只读 | `dev-guardrails` |
+| 同类错误反复出现或关键约束容易被绕过 | 优先改善类型、接口与状态所有权；有真实价值时增加可执行规则 | `dev-guardrails` |
+| 审查实现、核对宿主一致性或比较指令变体 | 对照所审版本和契约检查行为与工程质量；双宿主或指令变体从相同输入取证 | `dev-review` |
@@ -60,1 +61,2 @@
-| 目标是改善延迟、吞吐、资源或其他测量指标 | 固定工作负载和口径，完成取证、优化或公平比较，复用同一份基线 | `dev-benchmark` |
+| 在固定资源下寻找系统能力上限 | 调查瓶颈与可选路线，交付方案和验证依据 | `dev-breakthrough` |
+| 目标是改善延迟、吞吐、资源或其他测量指标 | 固定工作负载和口径，完成取证、优化或公平比较，复用同一份基线 | `dev-benchmark` |
~~~

## B06

[`skills/dev/dev-workflow/references/method-handoffs.md`](../../../../../../../../skills/dev/dev-workflow/references/method-handoffs.md) · 8953 → 9236 字节

让二级交接表能找到体检、变体比较和能力上限探索的责任技能及交付内容。

~~~diff
--- a/skills/dev/dev-workflow/references/method-handoffs.md
+++ b/skills/dev/dev-workflow/references/method-handoffs.md
@@ -26,1 +26,2 @@
-| 测量与优化性能 | `dev-benchmark` 的性能问题 | 同负载基线、修复与测量 |
+| 研究系统级能力上限 | `dev-breakthrough` | 假设、收益上限与验证路线 |
+| 测量与优化性能 | `dev-benchmark` 的性能问题 | 同负载基线、修复与测量 |
@@ -59,1 +60,3 @@
-| 防止已纠正的错误再发生 | `dev-guardrails` | 错误样例及合法场景验证 |
+| 审计规则与技能 | `dev-guardrails` | 逐项依据、保留理由与拟议差异 |
+| 比较指令或技能的实际效果 | `dev-review` | 同一输入、客观判据和配对结果 |
+| 防止已纠正的错误再发生 | `dev-guardrails` | 错误样例及合法场景验证 |
~~~

## B07

[`skills/dev/dev-guardrails/agents/openai.yaml`](../../../../../../../../skills/dev/dev-guardrails/agents/openai.yaml) · 332 → 350 字节

让界面入口能发现只读体检场景，只有收到实施授权才进入工程防错。

~~~diff
--- a/skills/dev/dev-guardrails/agents/openai.yaml
+++ b/skills/dev/dev-guardrails/agents/openai.yaml
@@ -3,2 +3,2 @@
-  short_description: "将重复工程错误与关键约束落实到类型、接口或检查，并验证真实防错效果"
-  default_prompt: "使用 $dev-guardrails 将这个已识别的重复错误落实为成本相称的结构约束，并证明它能捕获对应问题。"
+  short_description: "审计项目规则与技能指令，或为反复发生的工程问题建立可验证的约束"
+  default_prompt: "使用 $dev-guardrails 按请求核查规则和执行证据。只要建议时给出保留依据与拟议差异，获准实施防错时验证实际效果。"
~~~

## B08

[`skills/dev/dev-review/agents/openai.yaml`](../../../../../../../../skills/dev/dev-review/agents/openai.yaml) · 292 → 283 字节

区分审查交付与比较指令效果，提示把直接证据、推断和未核实结论分开。

~~~diff
--- a/skills/dev/dev-review/agents/openai.yaml
+++ b/skills/dev/dev-review/agents/openai.yaml
@@ -3,2 +3,2 @@
-  short_description: "分别检查规格符合性和项目规范，复核行为证据与实际影响范围"
-  default_prompt: "请使用 $dev-review 分别审查这次改动的规格符合性与项目规范，并核对行为证据和影响范围。"
+  short_description: "按规格与项目规范审查交付，或比较指令和技能的实际效果"
+  default_prompt: "请使用 $dev-review 按本次范围审查交付或比较指令效果，区分直接证据、推断与未验证项。"
~~~
