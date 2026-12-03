---
name: statechart
description: "使用 TLC 检查 TLA+ 模型，或检查 Lean 4 证明，并将其画成 Mermaid 图。TLA+ 报告给出最短缺陷路径。Lean 4 用易懂的英文展示引理图、证明树、缺口、失败的步骤、原生代码与自定义公理。用于 /statechart。"
disable-model-invocation: true
---

# 状态图

用读者的语言画出 TLA+ 系统如何在状态之间迁移，或 Lean 4 证明如何成立。

## 运行

`scripts/statechart` 使用 Node 22.18 至 22.x、Node 23.6 或更新版本、Bun 1.1.5 或更新版本、或 Deno 2.0 或更新版本来运行 `scripts/statechart.ts`。原生 Windows 上，使用 Node 22.18 至 22.x 或 Node 23.6 或更新版本运行 `node --disable-warning=ExperimentalWarning <skill dir>/scripts/statechart.ts`。第一个位置参数决定使用 TLA+ 或 Lean 4 模式。两种模式都要求 `--out DIR` 为新建目录或空目录。

### TLA+ 模型

在仓库外的临时目录工作，编写 TLA+ 规格和配置，再运行以下命令。

```sh
<skill dir>/scripts/statechart SPEC.tla [--config FILE] [--view FILE] [--out DIR]
```

首次运行 TLA+ 时会通过 mise 安装 TLC 和 Java，需要联网。`--tactics` 仅适用于 `.lean` 文件，在 `.tla` 输入上以 2 退出。

### Lean 4 证明

指定固定为 Lean `v4.34.1` 的 `.lean` 文件，或没有 `lean-toolchain` 的独立 `.lean` 文件。

```sh
<skill dir>/scripts/statechart FILE.lean THEOREM [--view FILE] [--tactics] [--out DIR]
```

- `THEOREM` 接收 `FILE.lean` 中的完整声明名或唯一的点分隔后缀。遇到不安全的声明及非定理定义时以 2 退出。
- 将 `--out` 指到仓库外的临时目录，把图留在工作树外。省略时，写到 `FILE.lean` 旁的 `<short-theorem>-proof`。
- `--view FILE` 为 `lemmas.mmd` 和 `proof.mmd` 应用易懂的英文视图模块。
- `--tactics` 在 `proof.mmd` 的方框内显示原始 Lean tactic 行。
- `--config` 仅适用于 TLA+ 规格，在 `.lean` 输入上以 2 退出。
- 查找工具链时先检查 `LEAN_SYSROOT`，再从包根目录查找 `PATH` 上的 `lean` 和 `lake`，最后通过 `mise` 的 `http:lean` 安装固定的 `v4.34.1`。找到的每个二进制都必须报告 `v4.34.1`。其他固定版本或实际版本均以 2 退出。
- 在 Lake 包中运行会就地调用 `lake setup-file`，写入已被 Git 忽略的 `.lake/` 目录。若包内尚无 `lake-manifest.json`，也可能创建它。先将 Lake 包复制到临时目录，把 `.lake/` 留在工作树外。

## TLA+ 工作流

### 编写规格

- 把读者认可的每条规则写成 `INVARIANT`。规则可以检查画面、结果、存储值或消息。添加规则所需的任何变量，绝不为了让规则成立而削弱规则。
- 把 `Next` 写成各动作的析取，例如 `YouPressPlay \/ YouPressStop`。否则 TLC 会把每一步都命名为 `Next`。
- 没有出边的状态违反 `NoDeadlock`，即使它是正确的结束状态也一样。如果已有同名 `INVARIANT` 或 `PROPERTY`，这条规则就叫 `CHECK_DEADLOCK`。向 `Next` 添加只在结束状态为真且不改变任何值的动作，例如 `Done == phase \in {"paid", "failed"} /\ UNCHANGED vars`，并在 `step()` 中为它提供标签。

### 选择 TLA+ 图表

把读者视角的状态标签、箭头标签、阶段、颜色和标题写进 `--view FILE` 模块。`state()` 的返回值决定图表形式：

- 字符串生成平面图：`export const state = (v) => (v.paid ? "Paid" : "Paying");`
- 数组生成父状态：`export const state = (v) => v.main.split(".");`
- 对象为每个键生成一个并行区域：`export const state = (v) => ({ Playback: v.playback, Volume: v.volume });`

用读者能看到或关心的情况标记每个状态，例如“支付中”或“已持有租约，等待写入”。标签中不要出现变量名。在 `vars` 中，TLA+ 序列是从 1 开始编号的对象，因此 `v.pc[1]` 就是 `pc[1]`。集合则是数组。

视图还可以导出 `step(action, from, to)`。它接收 TLC 动作名，以及迁移前后的值，返回箭头标签。用用户看见事情发生的方式写标签，例如“你按下播放”或“连接失败”。不要写代码名或 TLA+ 动作名。在图中产生相同结果的两个动作使用相同标签，这样它们可以共用一条箭头。

当一步只能在某些条件下发生时，在标签末尾用读者的语言加上方括号条件，例如 `你按下播放 [文件仍在加载时]`。在区域图中，命令会用其他区域标签的措辞把条件写在箭头上，例如 `[处于离线状态时]`。你自己写的方括号会替换这个条件，使同一状态发出的两条箭头看起来相同。因此，在区域图中，不要为其他区域上的条件自行写方括号。如果某个未出现在任何标签中的值决定迁移方向，就在标签中写出结果，例如“读取成员列表失败”。

视图还可以导出以下内容：

- `group(vars)` 返回阶段名。如果图中状态对应的模型状态属于不同分组，该状态不着色。
- `colors` 把各分组名映射到 `blue`、`orange`、`purple`、`yellow`、`teal`、`tan` 或 `pink`。
- `title` 是在图表顶部显示的字符串。

命令对每个模型状态最多调用一次 `state()` 和 `group()`，对每一步最多调用一次 `step()`。图表和报告共同使用这些返回值。因此每个函数只能依赖其参数。

图表不会绘制停留在同一标签内的迁移。如果读者必须看见这一步，就拆分标签。

尽量把箭头控制在约 20 条以内，因为更繁忙的图很难读。先让 `state()` 返回更粗的标签。给行为相同的值使用同一个标签，省略读者不需要的细节，例如返回结果不会改变任何内容的在途调用。保留缺陷路径上的每个状态，也保留每个标记。合并把 `breaks` 状态变成 `mayBreak` 时，会隐藏规则具体在哪个状态被违反。不要合并违反不同规则的两个状态，否则读者看不出哪条规则在哪里被违反。如果图仍过于繁忙，让 `step()` 对读者不需要的步骤返回 `null`，例如每个状态都有的重置，或箭头内容与其他箭头重复的步骤。隐藏步骤时遵守以下规则：

- 保持每个图中状态都能沿箭头从起始状态到达。
- 对模型中存在出边的每个图中状态，至少保留一条出边。
- 一条箭头所代表的全部步骤要么全部隐藏，要么全部保留。只隐藏其中一部分会使它的条件变窄。
- 交付时说明图表隐藏了哪些步骤。

### 阅读 TLA+ 报告

- 图中违反规则的状态带有 `breaks` 类。如果它对应的模型状态中只有一部分违反规则，则带有 `mayBreak` 类。图例列出每个标记的规则。两条规则被违反时，会在同一个标记上列出两条，因此交付时要说明哪个状态违反哪条规则。在区域图中，如果包含某个区域状态的每种区域状态组合都可能违反规则，该区域状态就会带有标记。如果某种组合可能违反规则，但它包含的状态都没有标记，则给该组合中的每个状态添加标记。
- TLC 会继续探索违规之后的状态。图中因此包含缺陷之后的状态，无边界模型可能持续运行。保持常量较小，或添加 `CONSTRAINT`。
- 使用 `VIEW` 或 `SYMMETRY` 时，TLC 将等价状态合并为一个代表状态。箭头可能指向代表状态，`report.md` 会说明何时如此。
- TLC 会检查越过 CONSTRAINT 或 ACTION_CONSTRAINT 的各个状态中的规则，但不会探索该状态，也不检查它是否死锁。当 TLC 为某条规则给出的最短路径结束在这样的状态时，图表会画出该状态，报告会给出该路径。图表不会绘制越过边界的其他状态。此类状态中的死锁不会显示。TLC 还会检查 ACTION_CONSTRAINT 排除的每一步之后的规则，即使它会通过另一条路径到达后继状态。如果 TLC 给出的某条规则的最短路径以这样的步骤结束，图表会画出该步骤。
- 命令使用一个工作线程，按原样配置用 TLC 检查规则。一条规则被违反时，命令移除这条规则后再次运行 TLC，直到没有规则被违反。在第一次违规之后，每轮运行到达 100,000 个不同状态时停止，以免大模型无限运行。若运行达到该边界或因错误停止，报告会在“未检查的规则”下列出未完成检查的规则，图表不会标记它们。未检查的规则既可能成立，也可能被违反。要检查它，从配置中移除已被违反的规则，或缩小模型。这个边界会加入一个改变 TLC 变量排序的模块，所以对于时序属性，TLC 可能找到与未设边界时不同的反例。
- `tlc.out` 保存 TLC 按原样配置运行的输出。如果图中没有展示某条违规规则的缺陷路径，`tlc-RULE.out` 保存找到该路径的那次输出。当 Java 使用 `-XX:+UseParallelGC` 且 TLC 重复首条警告时，`tlc.out` 只记录一次，因为 TLC 会在 `-tool` 输出中省略重复项。

## Lean 4 工作流

每次运行只详解（elaborate）一次 `FILE.lean`，在 `--out` 中写入最多四个文件：

- `lemmas.mmd` 用 `flowchart TD` 绘制定理依赖图，最多 60 个节点。每个引理先显示按词或分句边界截断的文档字符串摘要，下方显示短名称，图例注明 `Arrows mean uses`。实线边只跨过编译器辅助项。标有 `via def` 的虚线边跨过用户定义、不透明定义或归纳类型。粗线表示到未证明处的最短路径。
- 当定理有 tactic 步骤时，`proof.mmd` 用 `flowchart TD` 绘制证明树，最多 40 个块。方框不显示类型和绑定变量的前导，也移除嵌套分支重复的父级前缀（如 `mp.`）。标准 Lean 分支标签 `mp`、`mpr`、`inl`、`inr`、`zero`、`succ`、`nil`、`cons`、`true`、`false` 会转为易懂的英文。没有 `--tactics` 时，方框不显示原始 tactic 脚本，显示命题、新增的局部假设、调用的引理以及结果，即已证明、未证明的缺口（`sorry`）、失败的步骤、尚未解决的目标，或依赖未证明的缺口。
- `report.md` 列出审计结论、到未证明处的最短路径、完整公理列表、每个块完整的假设、目标和 tactic 脚本、引理陈述，以及限定于目标定理的 Lean 诊断。
- `facts.json` 保存由 `scripts/lean/Extract.lean` 生成的 `format: 1` JSON。

### 编写 Lean 4 视图

在 `--view FILE` 模块写入易懂的英文标题、命题摘要、分组名称和分支说明：

- `title` 是字符串或 `{ lemmas?: string, proof?: string }`。
- `lemma(info)` 返回易懂的英文字符串、`{ label, group?, hide? }`、用于隐藏无问题辅助引理的 `null`，或 `undefined`。
- `group(info)` 返回用于替换原始模块名称的易懂英文子图标题、`null` 或 `undefined`。
- `branch(info)` 为证明树节点返回易懂的英文字符串或 `{ label, detail? }`。`info` 包含稳定的 `id`（例如 `"root"`、`"root.0"`），以及 `goal`、`newHyps`、`tactics`、`lemmas`、`status`、`caseTag`、`rawCaseTag`、`depth`、`isRoot`、`isLeaf` 和 `times`。`times > 1` 折叠目标不同的分支时，`info.goal` 为 `""`，`info.newHyps` 为空。
- `caseLabel(tag, info)` 为分支边返回易懂的英文标签或 `undefined`。

编译器强制遵守三条可靠性规则：

- 视图不得隐藏目标定理、包含 `sorry` 或失败步骤的节点、任何自定义公理、任何原生计算节点，或依赖未证明缺口或公理的引理。尝试隐藏时，命令以 2 退出。
- 视图不得改变信任类别，也不得把未证明的分支改为绿色。状态类别、红色或琥珀色图形、粗线和信任徽标始终源于 Lean 事实。
- 当视图隐藏无问题的辅助引理时，编译器跨过该引理连接传递依赖边，保留全部公理，确保 `checkAxioms` 仍与 `Lean.collectAxioms` 一致，并在图例和 `report.md` 记录隐藏数。

### 退出码与信任边界

- 退出码 `0` 表示证明已闭合，最多使用 `propext`、`Classical.choice` 和 `Quot.sound`。
- 退出码 `1` 表示审计有发现，包括 `sorry`、目标定理内失败的步骤、尚未解决的目标、未经检查的原生代码（例如 `native_decide` 或 `Lean.ofReduceBool`），或自定义公理。
- 退出码 `2` 表示参数无效、`--view` 导出错误或违反可靠性要求、Lean 固定版本不受支持、文件以 `module` 开头、定理不存在或名称有歧义，或 `checkAxioms` 或 `checkTree` 的不变量检查失败。
- 退出码 `130` 或 `143` 表示因 `SIGINT` 或 `SIGTERM` 停止运行，工作进程组终止，没有写入任何文件。

提取 tactic 会详解包代码。Lean 图用于解释证明。独立构建或公理验证仍须单独执行。

## 展示图表

用 `mermaid` 代码块展示 TLA+ 的 `chart.mmd`；对于 Lean 4，先展示 `lemmas.mmd`，可附 `proof.mmd` 供深入查看。

TLA+ 图表预算为 500 个状态，由 TLC 按原样配置计数。超过 500 个状态时，命令只画缺陷路径；没有规则被违反就不写 `chart.mmd`。仍会检查各条规则，`report.md` 会给出状态数及各缺陷路径。要绘制全图，缩小模型。

读者要求图片，或图表太大而难以阅读文本时，遵循 `references/render.md` 用 Pele 渲染。只有读者另有要求才使用其他渲染器。

## 交付

将每张图、其 Mermaid 文本及在新 `--out` 目录重生成文件的命令交给读者。

- TLA+ 对每个缺陷添加一行，包含规则、读者表达该规则的原句及 `report.md` 中编号的路径。指出模型省略的内容及 `--view` 隐藏的步骤。
- Lean 4 先交付易懂英文的引理图 `lemmas.mmd`，可附 `proof.mmd` 供深入查看。列出每条未证明路径和 `report.md` 中的退出结论，并注明 `--view` 隐藏的辅助引理。

TLA+ 模型描述代码时，用测试或实际复现逐动作在真实代码上重放每条缺陷路径。若缺陷没有发生，在证明模型正确之前先按模型有误处理。
