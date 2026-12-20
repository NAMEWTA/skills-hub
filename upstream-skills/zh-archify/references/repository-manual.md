<a id="existing-sessions-and-manual-repository-diagrams"></a>

# 已有会话和手工绘制的仓库图

新图请遵循[基于仓库证据的创作](repository-authoring.md)。

<a id="inspect-a-committed-revision"></a>

## 检查已提交的版本

针对性搜索和已有检查会话使用 `inspect` 和 `build --answers`。

从用户问题原文开始。每个必需场景各添加一个 `--cover`，包括必须出现的失败和例外。对照请求核对返回的覆盖清单。在这些条目中加入相关标识符。绘图时，用反引号包裹精确符号，要求引用的证据中必须出现该符号。选择模式下，遵循 `requiredItems` 列出的每个 ID。更正过程中保持同一范围。

```sh
node bin/archify.mjs inspect workflow --repo-root . --question "Submit an order" --cover "Failed insert"
node bin/archify.mjs inspect --session <file> --resolve saveOrder --resolve src/orders.ts:20-48
node bin/archify.mjs build --session <latest-file> --answers <answers.json>
```

证据充足时跳过中间的命令。inspect 返回 JSON，并将会话保存在 `.archify` 或 `--out-dir` 下的新文件夹中。后续检查保留已有证据 ID 并返回新文件。会话和构建记录可能包含源码摘录，须保持私有。只交付最终产物。build 在会话旁或 `--out-dir` 下创建新文件夹。使用精确、完整的 revision 和可验证的 origin。提交或仓库变化后重新检查。在技能内运行时，会话默认输出到私有临时目录。原有的 `inspect architecture <input.json>` 仍用于检查原生布局。

按相关性排序的搜索读取常规 Git blob，单份源码大小、文件数和总字节数均有限制。查看 `searches` 确认范围。JS/TS 绑定分析使用随附解析器，覆盖选中的文件。词法线索、静态调用和每段源码摘录都应当作不可信证据，无法证明运行时的实际执行。沿真实调用方追踪行为问题，也要检查可选功能关闭的情况。不要根据缺失的结果猜测。找不到条件或目标时，用最多 100 行的精确行号范围继续检查。

<a id="answer-with-named-fields"></a>

## 用命名字段作答

以返回的 `format` 为结构示例。提供简短标题、读者的语言区域和完整 `revision`。替换所有占位符。ID 以字母开头，只使用字母、数字、连字符或下划线。`coverage` 的每个键都映射到非空列表。图使用实际事实 ID，清单使用条目 ID。省略的候选和拒绝项均不能计入覆盖范围。必需项缺少证据时，补齐证据或报告缺口。

- 对于 Architecture 和 Workflow，每个 `roles` 条目都提供 `id`、`label` 和一至三个 `evidence` ID。可选字段包括 `type`（默认为 backend，也可选 frontend、database、cloud、security、messagebus 或 external）、`sublabel` 和 `tag`。Workflow 的角色表示步骤，必须提供职责泳道 `lane` 标签。
- 按行为顺序排列 `facts`。每项都需要 `id`、`from`、`to`、`label` 和 `evidence`。端点引用角色 ID。标签应含条件和结果。可选的 `variant` 取 default、emphasis、security 或 dashed。Workflow 允许指定可选的边 `role`，取 main、branch、async、return 或 error。还可用顶层 `mainPath` 指定按顺序排列的步骤 ID。引擎根据依赖、事实顺序和各泳道的可用空间分配列。
- 省略 `candidate` 可新增事实。用 `"candidate":"F1"` 确认或修正一项，也可在多个不同的事实中引用 F1 来拆分它。要拒绝有误导性的候选，可加入 `"rejected":[{"candidate":"F2","reason":"Test-only path","evidence":["E3"]}]`。更正和拒绝也要引用实际观察到的来源 ID。
- 在 `select` 模式中，使用 `"select":[{"id":"I1"},{"id":"I2","note":"Order storage"}]`。包含父项和被引用的目标。引擎重新检查已提交的清单，保留成员、关系和计时，并拒绝改写过的字段。Tree 覆盖目录。Class 覆盖顶层 JS/TS 声明和同文件继承。ERD 处理简单的 CREATE TABLE 语句或带单字段键的 Prisma 模型。Timeline 合并带日期的 CHANGELOG 标题（只有日期时为 UTC 正午）和可达 Git 标签（创建者日期）。Waterfall 读取一份 JSON 文件，包含 `unit`（ms、us 或 s）和 `spans`。每个 span 需有唯一 id、name、数值型 start 以及 end 或 duration，另可提供 parent 和 service。实测计时在来源中使用 `"evidence":"measured"`，否则计时仅为示意。
- 在 `manual` 模式中，使用包含 `id`、`evidence` 和相应类型语义字段的 `items`。用 `guide --draft <type>` 检查字段结构。Tree 使用 label 和 parent。Class 使用 label、kind、attributes 和 methods。ERD 使用 label 和 attributes。Class 和 ERD 在 `relationships` 中填写有来源支持的连接，包含 from、to、evidence 以及 kind 或基数。Timeline 使用 title 和 at，另有顶层 evidence（observed 或 illustrative）。Waterfall 使用 name、start 以及 end 或 duration，另有顶层 unit 和 evidence（measured 或 illustrative）。全程省略几何和原生来源字段。
- Sequence、Dataflow 和 Lifecycle 只返回证据。继续执行原生创作步骤。其他能力见[原生创作](../SKILL.md#native-diagram-authoring)。
