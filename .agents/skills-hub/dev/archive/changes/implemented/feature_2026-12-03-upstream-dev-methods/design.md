# 在 dev-statechart 中接入 Lean 4 证明审计

建议直接扩展 `skills/dev/dev-statechart/`。使用者只安装 `dev-statechart`，仍从 `scripts/statechart.mjs` 启动。第一个位置参数的扩展名选定检查器。TLA+ 给出系统的可达状态与规则反例，Lean 给出目标定理使用的引理、公理和未完成的证明分支。pstack 的命令已经采用这种分派，本仓也已具备可共用的输出发布和中断处理。[维护者的补充要求](source/statechart-request.md) · [pstack 固定版本的使用说明](https://github.com/cursor/plugins/blob/2c2c4f1991c216e7e861971c072ce52c1fb5a8e0/harness/pstack/claude-code/skills/statechart/SKILL.md) · [现有启动器](../../../../../../../skills/dev/dev-statechart/scripts/statechart.mjs)

## 使用入口

| 用户交给技能的任务 | 所需输入 | 预计得到的结果 |
| --- | --- | --- |
| “画出额度为什么会超卖” | `Reservation.tla`、对应 `.cfg`，可加中文状态视图 | `report.md`、`tlc.out` 和适用的 `chart.mmd`，报告指出 `NoOversell` 的违规路径。时序性质保留 TLC 的前缀与循环或停顿 |
| “解释 `Clean.main` 依赖什么，证明在哪一步分支” | 可信的 `Clean.lean`、定理完整名或文件内唯一的点分后缀 | `facts.json`、中文 `report.md`、引理图 `lemmas.mmd`。有可归属的 tactic 步骤时额外生成 `proof.mmd` |
| “哪个工具适合验证重试协议”，或只有 JS 有限状态模型 | 要检查的属性、假设、实现或已有模型 | 由 `dev-formal-verify` 选择工具或调用现有 JS 检查器。普通流程讲解由原任务直接绘图 |

下例使用项目根目录和已安装的技能。第一条是现有调用方式，第二条是两张 Lean 实施票完成后的调用方式。输入为示例项目自己的文件，`--out` 指向本轮新建或已有的空目录。[现有额度模型与配置](../../../../../../../skills/dev/dev-statechart/assets/Reservation.tla) · [Clean 的定理原文](../../../../../../../materials/pstack/upstream/claude-code/skills/statechart/scripts/test/lean-corpus/Clean/Clean.lean)

```sh
node .agents/skills/dev-statechart/scripts/statechart.mjs models/Reservation.tla --config models/Reservation.cfg --out temp/dev/reservation/tlc-01
node .agents/skills/dev-statechart/scripts/statechart.mjs proofs/Clean.lean Clean.main --out temp/dev/clean/lean-01
```

两个分支都接受 `--view FILE` 和 `--out DIR`。`--config FILE` 属于 TLC，省略时查找同名 `.cfg`。`--tactics` 属于 Lean，用于在证明图中显示原始 tactics。默认图显示目标、新增假设、引理和各分支的结论。`--help` 无需检查器就能显示两组语法及各自前提。缺定理名、多余位置参数、参数与模式不匹配、未知扩展名和缺 `--out` 均返回 2，诊断指出应采用的格式。两种 `--view` 各自校验导出。传入 `--view view.mjs` 时加载对应投影，把 `.mjs` 模型放在第一个位置时则指出应使用原 JS 检查器。

父进程只在退出 0 或 1 且 worker 已写完本轮文件时发布结果。0 表示所选模式在其检查范围内通过。1 表示检查完成且有规则违规或证明发现，两者都要交付报告。2 表示无法完成有效检查。130 和 143 分别表示收到 `SIGINT`、`SIGTERM`。这三种情况下不给本轮发布结果，命令写明原因。复跑选新目录。

## 运行与数据边界

| 位置 | 复用或增加的行为 | 归属依据 |
| --- | --- | --- |
| 现有 `scripts/statechart.mjs`、`scripts/worker.mjs` | 父进程解析参数、选择模式、检查输出并管理子进程。worker 按模式调用对应管线，将文件写入本轮暂存目录。已有 `draft → done → 目标目录` 只发布一次 | [启动器](../../../../../../../skills/dev/dev-statechart/scripts/statechart.mjs) · [worker](../../../../../../../skills/dev/dev-statechart/scripts/worker.mjs) · [pstack 的分派](../../../../../../../materials/pstack/upstream/claude-code/skills/statechart/scripts/worker.ts) |
| 现有 `scripts/pipeline.mjs`、`frontends/`、`passes/`、`backends/` | 继续解释 TLC 协议、状态、迁移、规则和时序反例。Lean 调用无需 Java 或 TLC，TLC 调用无需 Lean | [TLC 管线](../../../../../../../skills/dev/dev-statechart/scripts/pipeline.mjs) · [TLC 条件与命令](../../../../../../../skills/dev/dev-statechart/references/runtime.md) |
| 拟增 `scripts/lean/` | `run.mjs` 负责工具定位和提取，`frontends/facts.mjs` 解析版本化事实，`pipeline.mjs` 组织依赖图、证明树与结论。按固定来源移植有对应职责的 `passes/` 和 `backends/`。中文报告和两种 Mermaid 图消费同一批事实 | [提取到事实](../../../../../../../materials/pstack/upstream/claude-code/skills/statechart/scripts/lean/run.ts) · [处理顺序](../../../../../../../materials/pstack/upstream/claude-code/skills/statechart/scripts/lean/pipeline.ts) |
| 现有 `scripts/render.mjs`、`assets/theme.css` | TLC 状态图与 Lean `flowchart TD` 共用已安装的 Pele 1.9.0。补上证明节点的形状、状态标签和浅深主题。SVG 渲染失败时仍可读报告与 Mermaid 原文 | [渲染入口](../../../../../../../skills/dev/dev-statechart/scripts/render.mjs) · [pstack 的证明图样式](../../../../../../../materials/pstack/upstream/claude-code/skills/statechart/references/render.md) |
| 入口和包内文档 | `SKILL.md` 首屏按输入选方法。保留 `references/statechart-method.md` 的完整 TLC 方法，新增 `references/lean-proof.md` 解释定理审计。`runtime.md` 按模式列工具，`render.md` 示范两类图，`agents/openai.yaml` 更新中文名称、简介和示例 | [现有入口](../../../../../../../skills/dev/dev-statechart/SKILL.md) · [现有宿主元数据](../../../../../../../skills/dev/dev-statechart/agents/openai.yaml) |

TLC 分支继续从 `TLA2TOOLS` 定位本地 `tla2tools.jar`，兼容性基线为 TLC 1.7.4。Java 以现有运行指南的 11+ 为基线，允许通过 `JAVA` 指定可执行文件。两类图的 Mermaid 文本都可独立交付，只有导出 SVG 时才需要 Pele。

**Lean 工具的准备。** 自有协调、检查、绘图和测试采用 Node.js 22.14+ 的 `.mjs`。按 `lean-toolchain` 和实际的 `lean --version` 核对本轮支持的 `v4.34.1`，优先读取 `LEAN_SYSROOT`，再查项目可用的 PATH，并记录配套 Lake 的实际版本。上游会尝试 `mise install`，本仓启动器只查已准备的本地工具。Lean 的提取器含有 `main`，需要 Lean 自身执行才能读取编译器的证明信息。建议把未修改的 pstack `Extract.lean` 作为固定的外部工具组件，由拟定的 `STATECHART_LEAN_EXTRACTOR` 指向准备好的本地文件，使用前校验 SHA-256 `61facbc8670af16694ce8ebdf46d1952f2cc17ccb21fcbdda7bb913f638a973e`。这使消费项目只需一个技能安装名，使用 Lean 的宿主一次性多准备一个文件。安装说明应给出固定下载地址、摘要和配置示例，普通 TLC 使用者无需准备它。[提取器固定下载](https://raw.githubusercontent.com/cursor/plugins/2c2c4f1991c216e7e861971c072ce52c1fb5a8e0/harness/pstack/claude-code/skills/statechart/scripts/lean/Extract.lean) · [本仓来源清单](../../../../../../../materials/pstack/manifest.tsv) · [开发工具约定](../../../../../../../docs/maintenance/development-constraints.md)

**运行可信项目。** 对独立文件建立与上游相同的最小 setup。对 Lake 项目在源目录之外创建临时副本，保留导入与本地依赖的相对关系，再在副本执行 `lake setup-file`。缺依赖时给出出错的包或路径。对照源项目运行前后的 `.lake/` 和 `lake-manifest.json`，报告中的源码位置应可定位回原文件。向 Lean 传入固定提取器、setup、目标文件及声明，本轮只对目标文件做一次 elaboration，再用所得事实生成全部输出。项目代码、Lake 配置和可选视图都可能执行代码。Lean 固定事实回放只读材料。安装后的命令在没有本仓 `materials/` 的项目中也须可用。[上游工具调用](../../../../../../../materials/pstack/upstream/claude-code/skills/statechart/scripts/lean/run.ts) · [当前材料运行边界](../../../../../../../docs/maintenance/validation.md)

**两种数据模型各自解释结论。** TLC 的核心对象是状态、迁移、规则和反例。Lean 的 `facts.json` 保留上游 `format: 1`，包括 `lean`、`file`、`target`、`targetSpan`、`axioms`、`decls`、`outside`、可选 `script` 和 `messages`。只在目标声明的源码范围内归属诊断。先还原可达引理，检查依赖图的公理集合与 `Lean.collectAxioms` 相等。有 tactic 轨迹时再核对每个可达目标的父节点、闭合步骤及开放状态。跨模式共用输出目录、进程生命周期和渲染器，分别保留各自的判定、图例及术语。[事实定义](../../../../../../../materials/pstack/upstream/claude-code/skills/statechart/scripts/lean/ir.ts) · [两项一致性检查](../../../../../../../materials/pstack/upstream/claude-code/skills/statechart/scripts/lean/passes/check.ts)

## 图与报告

1. 首先展示引理依赖图。箭头从使用方指向所用引理，实线可穿过编译器产生的辅助声明，虚线标明经用户定义的依赖，粗线标出到未证依赖的最短路径。报告列出完整公理、未截断的目标、假设、tactic 文本和与目标相关的诊断，保留 Lean 标识符、源码位置和原始错误。
2. 有 tactic 轨迹时附证明树，区分已证、`sorry`、步骤失败、开放目标及依赖未证结论。纯项证明可以只有引理图。`--tactics` 改变框中文字，审计结论与报告中的完整步骤相同。沿用上游图框的显示规则，原始 tactic 摘要最多 8 行，新增假设最多展示 3 条，单行默认按 64 字符裁剪。中文复述可翻译分支标签，`root.0` 等稳定标识保留。
3. 使用 `title`、`lemma`、`group`、`branch`、`caseLabel` 编写 Lean 视图。只允许隐藏干净的辅助引理。隐藏后连接前后依赖，再核对完整公理集合，并在图例和报告记录隐藏数。尝试隐藏目标、未证节点、自定义公理、未经内核核验的原生计算或依赖这些问题的引理时，退出 2。颜色、徽记和结论由事实决定。
4. 沿用 60 个引理节点、40 个证明块的展示预算。先保留目标、疑点路径和有标记的分支，再压缩干净子树。必要证据本身已超出预算时允许超出。核对图例和报告中的折叠数。TLC 的 500 状态规则仍按原配置计数，超限时只绘违规路径，全部规则成立时可只交报告。

例如，固定样本 `WithSorry.main` 的两个分支各有一条未证路径。一个分支在本定理直接用了 `sorry`，另一个经 `WithSorry.bad_helper` 引入缺口。中文图必须能区分这两条路径，报告要列出 `sorryAx` 并定位到两处源码。把辅助引理改成容易理解的中文名以后，退出值仍为 1。[样本的原始报告](../../../../../../../materials/pstack/upstream/claude-code/skills/statechart/scripts/test/lean-corpus/WithSorry/report.md) · [绘图后端](../../../../../../../materials/pstack/upstream/claude-code/skills/statechart/scripts/lean/backends) · [预算算法](../../../../../../../materials/pstack/upstream/claude-code/skills/statechart/scripts/lean/passes/budget.ts) · [Lean 视图](../../../../../../../materials/pstack/upstream/claude-code/skills/statechart/scripts/lean/passes/view-lemmas.ts)

## 验收矩阵

| 编号 | 条件和操作 | 可观察结果 |
| --- | --- | --- |
| A1 旧入口 | 无 Lean 环境运行 `--help` 和已有 TLC 回放。在有 Java/TLC 的宿主运行额度模型的失败与修复配置 | 帮助不探测外部工具。33 个捕获案例通过。真实运行分别得到退出 1 的 `NoOversell` 与退出 0 的修复结果。`PROPERTY` 案例保留循环或停顿 |
| A2 真实定理 | 用固定版本分别跑可信独立文件和含跨文件导入的 Lake 项目。被审查对象分别用完整名和唯一点分后缀选取 | 只使用 `propext`、`Classical.choice`、`Quot.sound` 中部分或全部的闭合证明退出 0。回执给出实际版本、声明、完整公理和命令。输入项目文件与运行前一致 |
| A3 有发现 | 运行 `WithSorry`、`ErrorTactic`、`CustomAxiom`、`NativeDecide`，另构造开放目标。给另一声明添加无关诊断 | 目标范围内的发现分别退出 1，报告能区分 `sorry`、失败步骤、开放目标、自定义公理及原生计算，并定位所涉依赖。无关诊断不单独改变目标结论 |
| A4 无效输入 | 缺少工具或定理、工具版本或提取器摘要不符、名称歧义、`unsafe` 或非定理、`module` 头。交叉使用 `--config` 和 `--tactics`。在夹具中分别破坏公理集合与证明树 | 返回 2 并给出具体原因。两项数据损坏分别由 `checkAxioms`、`checkTree` 检出。目标目录没有半份报告 |
| A5 捕获回放 | 在临时目录只读取固定的十组 `facts.json` 及预期结果，校对来源、文件、完整定理名、事实格式和版本，再调用本仓 Lean 管线 | `Clean`、`TermMode`、`BranchFold`、`EquationArms`、`InlineSubproof`、`Mutual` 为 0，另四组为 1。九组有证明树，`TermMode` 只有引理图。逐组核对边、疑点、标记、公理、退出码，允许中文措辞不同。回放记录注明来源 |
| A6 视图与 SVG | 隐藏干净辅助引理和应保留的疑点各一次。构造超过预算的图。用本地 Pele 渲染一份引理图与一份证明树 | 干净节点正确桥接，公理集合和结论一致。遮蔽疑点被拒绝。浅深主题下仍可从文字及形状辨认疑点。SVG 失败不损坏 Mermaid 或报告 |
| A7 输出与中断 | 使用非空目标、同一目录并发发布、成功后重跑，以及运行中发送 `SIGINT` 或 `SIGTERM` | 含既有文件的目标拒绝覆盖。并发运行仅完整的一份获准发布。中断按宿主可传递的信号给出 130/143，本轮子进程被回收，原有目标文件摘要一致 |
| A8 安装与路由 | 在空消费者项目用实际打出的 npm 包单装 `dev-statechart`，再测整域安装。分别提出画 TLC 反例、审计 Lean 定理、选证明器、看 JS 模型和普通流程图的请求 | 两种任务共用同一个安装名 `dev-statechart`。前两项到同一技能的不同方法，后三项回到其实际负责者。缺少 Lean 的消费者仍可用 TLC。缺少 Java 的消费者仍可用 Lean |

规划时先核对了十组 Lean 捕获的目标名、文件集合和预期退出值，现有 TLC 回放通过 33/33，主机尚未配置 Lean。实施时准备了独立的 Lean 4.34.1 和配套 Lake，完成 A1–A4 的真实编译与模型检查、A5–A7 的回放、渲染与中断，以及 A8 的双平台制品安装。每一类结论对应的运行条件见[真实定理与模型](evidences/08-lean-audit.md)、[图与固定捕获](evidences/09-lean-charts.md)及[制品、路由和信号](evidences/11-routing.md)。

## 实施顺序与选择理由

| 票据 | 这一步单独能交给使用者什么 | 完成依据 |
| --- | --- | --- |
| [08 在现有入口审计定理](tasks/08-lean-audit.md) | 从同一个 CLI 得到实跑的 `facts.json`、`report.md` 与退出结论。此阶段的帮助只公布已可用参数 | A1–A4，另测输出和中断。保留工具版本及 Lake 副本对照 |
| [09 给同一份事实出图](tasks/09-lean-charts.md) | 单次实跑即可读引理图、适用的证明树和中文视图，也可在维护环境回放固定事实 | A5–A7，复用 08 的真实定理再跑一次，复核 A1 |
| [11 整合发现、分发和来源](tasks/11-routing.md) | 已安装的用户能从帮助与工作流自然进入对应方法 | A8。用实际 tarball 确认资源，按实测结果更新来源采用依据 |

独立的 Lean 技能便于只安装证明方法，但会给同一上游入口增加一次选包，并重复工具诊断、输出发布与信号验收。把全部逻辑并入现有 TLC 管线会把“状态违规”与“证明未闭合”混在一份数据模型中。推荐只共用已有命令和运行设施，按输入选择方法，每次调用只启动对应的检查器。证明器选型、属性设计和模型与代码的长期映射仍由 `dev-formal-verify` 负责。[上游分派](../../../../../../../materials/pstack/upstream/claude-code/skills/statechart/scripts/statechart.ts) · [本仓形式化验证入口](../../../../../../../skills/dev/dev-formal-verify/SKILL.md)
