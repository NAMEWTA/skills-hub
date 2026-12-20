<a id="authoring-defaults"></a>

# 编写默认规则

新建草稿时，阅读下方检查项、从[构图与含义](#composition-and-meaning)到[呈现与模式](#presentation-and-modes)的共用规则，以及所选图表类型的章节。冻结输入只有在获准编辑时才需要这些内容。

<a id="first-draft-checks"></a>

## 首稿检查

**构图与内容。** 在画布上展示完整行为，区分角色，画出关键判断条件或失败路径以及结果。支持时，使用语义类型和简短的角色 `sublabel`。如果经核实的例外、约束、计时注意事项或解读有助于理解，尝试添加 1–3 张 `cards`。

如果请求范围很窄，按该范围处理。其他情况下继续追踪相邻职责，直到读者无需打开 Focus 就能解释结果。澄清含糊的节点，包括 Sequence 参与者和 Tree 文件或模块。按职责选择类型，避免把所有类型都默认为 `backend`。将辅助 `detail` 和引用保留在相关元素上。仅在用户要求时添加 `meta.subtitle`。

- 系统概览中，若能澄清谁发起连接、重试从哪里恢复或哪些内容会持久化，可使用 1–2 张简短的 `cards`。
- CJK 文字和 ASCII 标识符之间宜留空格（`MCP 服务`、`SQLite 落库`、`POST 请求`）。

精简图结构接受原生 `cards`、`activations` 和显式消息时间。清单补丁省略呈现字段。需要内容丰富的卡片、精确计时、密集 ERD，或提取结果未覆盖预期范围而需要有代表性的 Tree 分支和 Class 契约时，使用完整原生 JSON 和 `finalize`。

编写完整 JSON，使用全新 ID 和读者语言的标签。显式设置 `meta.locale`。中文选择 `zh-CN` 或 `zh-TW`，单独的 `zh` 没有译文。用 `meta.output` 指定可移植的相对 `.html` 路径，并使用请求的 `meta.quality_profile`（默认为 `showcase`）。保留提供的几何参数。其余情况下，即使示例中有可选的位置、尺寸、端口、路由、标签偏移和画布尺寸，也全部省略。自动布局的 Workflow v2 使用 `layout.mode: "auto"`，可以省略 `col`。在原生 JSON 中提供 Sequence 的 `y`。精简图结构可按顺序推断消息时间。除非用户要求或表达含义所必需，否则省略动效、视觉预设和图例覆盖。

关闭可选功能后追踪默认行为。每个动作从它实际读取的输入处分支。把必需连接、请求和响应方向及判断条件画在画布上。检验一个例外情形，卡片中的表述也要核实。是任一输入即可触发，还是需要所有输入？限制是否按每次调用计算？对照绕过标志和其他调用方检查“仅”“始终”等说法。对于流，区分立即发送、缓冲和最终存储的内容。沿错误处理程序追踪到调用方得到的结果。省略未经验证的附加内容。

完整原生仓库图应带有 `meta.repository`，包含不含凭据的 origin URL 和 40 字符 revision。每个主要元素附一至三条已检查的 `sources`。用仓库相对 `path` 和 `line` 引用每个动作的实际执行者。从固定版本的文件中复制行号，例如运行 `git show <revision>:<path> | nl -ba`。只有亲自看到范围末行时才添加 `end_line`。向工具请求的终止行可能超过文件末尾。关系使用相同格式的 `citations`。卡片不放来源。向 `finalize` 传入 `--repo-root`。

`guide --draft <type>` 包含类型 schema 和选定的共用定义。在 `schemas/common.schema.json` 中补读用到的其他引用定义。相对于 `references/authoring-defaults.md` 解析参考链接。写好完整候选后直接运行 `finalize`。[批量交付](delivery-contract.md#batch-delivery)时并行调查、编写 JSON，再按 HTML 输出物理目录串行执行 `finalize` 和 `deliver`。

`guide --draft` 和 `inspect` 中的文本预算以文本单位估算。标签保持简短，CJK 字符按两个单位计算。保留动作或判断条件，完整条件放在同一元素的 `detail` 中。为两者一并提供引用。

<a id="architecture"></a>

## Architecture

新建 Architecture 时，在顶层设置 `"layout": {"mode": "auto"}`。用 `variant: "emphasis"` 标明主要请求或写入路径。每个物理数据库使用一个 `database` 节点（把表组列在 `sublabel` 或 `detail` 中，避免把同一存储拆成多张卡片）。参照对应的 showcase 示例填写组件和关系字段。写出组件、关系和真实边界成员。

- 对尚未定位的组件省略 `pos`、`row`、`col` 和 `size`，让渲染器适配普通文本并排列组件。省略 `meta.viewBox` 以使用固有高度，省略边界的 `pad` 以使用自动间距。若用户已提供 `meta.viewBox` 或 `pad`，则按原样保留。
- 将给定位置保留在 `pos` 中，给定行列分配时使用 `mode: "grid"`。手动定位或处理实测冲突时，参阅[布局与路由](#layout-and-routing)。
- 如果没有必需的端口侧约束阻止平行直线，相邻请求和回复方向保持自动。保留已给定的端口侧固定值。
- 在完整系统概览中，从头到尾追踪经过验证的路径（仓库具有足够多的独立角色时，通常有 10–14 个组件）。包含 CLI 或缩略图扩展等配套入口。画出关键的来源发现、返回和回读边。
- 仅当存在 App Sandbox 等真实隔离时，才用边界包围单个组件。用区分各个分支的动作或条件标注分支。
- RPC/MCP 服务器使用 `backend` 或 `external`。`messagebus` 和 `queue` 图标只用于消息传递。保持不同的次要写入路径、静态资产交付、运行时或 PTY 进程以及进程边界清晰可见。将辅助组件归入其所属对象。
- `variant: "security"` 只用于身份验证、授权、对外写入和信任边界处的隔离。对于普通内部数据库读写（例如 Service → D1）和 RPC 调用，主路径使用 `variant: "emphasis"`，其他位置省略 `variant`。画出返回和中继箭头（例如云网关 → 隧道），并显示执行隔离的子进程。

<a id="deployment-ownership"></a>

### 部署归属

普通系统概览省略 `meta.engineering_profile`。仅当已有明确事实，且用户明确请求生产部署拓扑、归属交接或失败时默认拒绝的部署审查时，才启用[工程配置](authoring-contract.md#engineering-profile-default)。

- 使用 `meta.engineering_profile: "deployment-ownership"` 时，在每个非外部组件的 `tag` 中写明所属方，并将它的 ID 列入恰好一个 `region` 的 `wraps`。
- 至少定义一个私有 `security-group`，每个组限于同一个区域。每个 `database` 都要列在某个组的 `wraps` 中。每次跨越任意一种边界时，都在 `label` 中指明机制。

<a id="readme-diagrams"></a>

### README 图表

为 README 的 Architecture 图设计布局时，应适配文档栏宽。比较两个均通过校验的布局时，用相同栏宽打开两份 SVG，并沿用户要求的路径阅读。较宽候选即使减少了一个弯折，也可能使箭头标签变小。保留读者能够顺畅跟随的候选。让相连组件足够接近，以便一起阅读标签。两组件间过长的协议说明可能迫使整张图缩小。把动作或载荷留在箭头上，将辅助详情移到相邻图注，或把分支放到所属对象下方。按文档通常的宽度限制检查导出图片。如果读者必须放大才能跟随主要交接，就调整布局。

<a id="composition-and-meaning"></a>

## 构图与含义

对于 Architecture，除非用户要求更窄的机制、模块地图或部署拓扑，否则默认采用由主要用户旅程引导的系统概览。只有子系统的名称和连接能保留控制归属、信任和持久化边界、生命周期行为及请求中的区别时，才把协作角色归为一组。对于没有引入独立路径或边界的可选功能，使用带来源的简短说明。刻意缩窄范围时，在标题中说明。

画布上的动作和判断条件应可辨认。用节点或显式关系上的纯文本 `detail` 写出完整主张。读者可以搜索它，在 Focus 中打开它，并在 Viewer 导出的图片下方读到这段说明。

保留用户要求的每项职责、关系方向、协议和会改变行为的条件。在受影响的节点或关系上显示审批、授权和状态转换门禁。再详细的卡片也无法单独限定一条看起来无条件的箭头。每项论断都保留来源证据。

边界表达真实的隔离、归属、运行时或持久化事实。一个视图同时覆盖某组件的本地与远端配置时，省略机器轮廓。在每个相关节点上写明位置，包括可配置的节点。机器轮廓适合单个命名部署，或分别绘制的部署替代方案。两种情况下，框与标签对各组件运行位置的描述都必须一致。

卡片回答读者的额外问题。必需拓扑在图中保持可见。节点、边、来源、卡片或边界均无配额。视图数量由请求范围决定。如果编写的概览在失败后需要重新分组，使用[构图修复](authoring-contract.md#composition-repair)。用户提供或已同意的拓扑保持固定。

关系标签承载含义。为它们留出清晰空间，保留动作、协议、方向、异步行为或跨边界含义。在模式 schema 允许缺少标签时，只有两个端点已经完整蕴含该含义才省略。碰撞需要通过间距或路由修复。实测证据报告碰撞时，参见[标签修复](authoring-contract.md#label-repair)。

从自动路由和自动端口侧开始。只有必要分支、返回或给定几何才固定某一侧。`via`、`channelX`、`channelY` 和标签坐标只用于实测缺陷。不要为了减少交叉牺牲可读性或含义。

<a id="evidence-and-schema"></a>

## 证据与 schema

对于真实仓库，检查源码时遵循[基于仓库证据的创作](repository-authoring.md)。将不含凭据的 origin 和四十字符 commit 固定在 `meta.repository` 中，为每个关键语义节点附上已检查的仓库相对 `sources`，为重要箭头附上 `citations`，并在第一次 `finalize` 时传入 `--repo-root`。每条引用只证明该位置可见的事实。追踪重要关系和条件到真实来源。不要把启动引用复用于协议或持久化证据。

用示例了解字段结构。除非用户已提供，否则选用新的 ID、措辞和布局。遵循此处的默认规则，不照抄 showcase 可选字段（`meta.subtitle`、`meta.viewBox`、`meta.column_fit`、`via`、`labelAt`）或示例中的事实。

对于 Architecture，先看 [architecture.schema.json](../schemas/architecture.schema.json) 中的顶层规则、`components` 和 `connections`。要画边界时，检查 `boundaries[].kind` 和 `wraps`。沿相关 `$ref` 链接查阅 [common.schema.json](../schemas/common.schema.json)。两个 schema 中无关的章节都可跳过。

每种模式中，每个新字段、枚举和受约束文本都要对照其 [schema 定义](authoring-contract.md#schema-lookup)检查，即使示例中已经出现。保留事实，把较长的证据放入卡片。

直接编写候选。跳过预先运行 help、doctor、起始示例校验、临时图和输出路径列表。

<a id="presentation-and-modes"></a>

## 呈现与模式

省略 `meta.animation`。读者没有保存偏好时，Viewer 从 Still 开始。使用 Live/Still 按钮控制播放。

根据用户选择或请求/对话确定一种主要编写语言。设置 `meta.locale`。`en`、`zh-CN`、`zh-TW`、`es`、`ko`、`ar`、`ru`、`th`、`ja` 和 `pt-BR` 无需额外设置即可选择随附 Viewer 语言目录。其他语言应提供包含可复用 UI 翻译的 `meta.translations`，或明确说明 Viewer UI 与 `<html lang>` 会固定回退到英语。在本地化周围解释时，保留产品、代码、协议、命令、API 和环境名称的精确写法。双语情况参见[语言一致性](authoring-contract.md#language-consistency)。

省略 `meta.visual_preset` 以使用 classic，省略 `meta.subtitle` 以仅显示标题，省略 `meta.legend` 以使用符合实际的自动[图例](authoring-contract.md#legend-contract)。显式样式和副标题都需要用户请求。

在 Architecture 和 Workflow 中，选择最贴近的受支持类型，对照相应颜色的所有节点检查每条图例标签。默认名称容易误导时，将 `meta.legend.entries.<kind>.label` 设为通用名称，例如用“存储”同时指代数据库和临时日志。如果标签和泳道已经表达了区别，可用 `meta.legend.mode: "hidden"` 省略冗余图例。

仅当用户明确要求真实产品的品牌标识时，才查询品牌。若用户提供了未知标识的 URL，遵循[品牌标识](brand-marks.md)指引。绝不让徽标替代语义类型、标签或关系事实。

将必填 `meta.output` 设为工作目录内可移植的 POSIX 相对 `.html` 路径。原生路径例外见[输出路径契约](delivery-contract.md#output-path-contracts)。

`finalize` 执行浏览器门禁。让完整绘图在桌面端保持舒适可读，横向溢出为零。必要时使用有意义的纵向行与固有高度页面滚动。6px 的投影文字检查是失败底线。在 1440px 视口下，普通上下文文字应以约 7.5px 或更大为目标。视口证据失败时，参见[自动化浏览器证据](delivery-contract.md#automated-browser-evidence)。

只使用对应图表类型的默认规则。[Architecture](#architecture) 见上文。其他模式可跳转至 [ERD](#erd)、[Workflow](#workflow)、[Sequence](#sequence)、[Dataflow](#dataflow)、[Lifecycle](#lifecycle)、[Class](#class)、[Tree](#tree)、[Timeline](#timeline) 或 [Waterfall](#waterfall)。模式特有的摆放或视口问题需要更多细节时，阅读[模式摆放](authoring-contract.md#mode-placement)。

<a id="erd"></a>

## ERD

围绕核心记录追踪已核实的相邻关系。范围允许时，通常涉及 3–5 张相关核心表。在标签中区分已声明的外键和逻辑引用。`fk` 仅用于声明过的约束。

以 schema 为先的 ERD 超过 8 张表或 50 个字段时，先用 `standard` 完整展示字段。只有整体布局仍清晰可读时，才升级到 `showcase`。

- **列。** 在 `entities[].attributes` 中显示每一物理列、SQL 类型和来源注释。绝不使用卡片替代数据表列。
- **键。** 在 `key` 中以单个角色或列表形式列出所有角色。关联表的列可同时承担 `["pk", "fk"]`。每个 `fk` 列还需要 `references`，例如 `"orders.id"`。
- **域。** 摆放前按功能为表分组。为每个域提供简短 `tag`，为每个带标签的表提供 `row` 和 `col`。每个域填满一个实心的矩形网格区域（单行、单列或填满的矩形块）。可尝试每列放一个域。绝对坐标、L 形和对角线都会阻止渲染器绘制域带，并触发 `erd/domain-not-drawn`。
- **尺寸。** 对自动画布、自动摆放和自动路由的网格 ERD，省略 `layout.entityW` 和实体的 `width`，让宽度适应字段。使用固定视框、固定的表或手工路由时，为宽表显式指定尺寸。使用自动画布的高 ERD 可以纵向滚动，让字段保持清晰。

<a id="workflow"></a>

## Workflow

新建 Workflow 时使用 schema v2 和 `layout.mode: "auto"`。证据表明有清晰的主路径时，提供 `mainPath`。每个独立异常都从触发它的步骤分支。用简短的 `label` 为每条转换边标明动作或条件。

让编译器摆放步骤。省略 `col` 和 `meta.viewBox`，使编译器可以测量实际占用空间。不要仅为满足视口比例添加空白画布。保留用户提供的固定几何和 v1 来源。

按职责或有意义的阶段选择泳道。尽量将局部出口与其所属阶段放在一起。避免每个步骤占用一条泳道。区分拒绝、取消、回滚和恢复路径。

- 为 `mainPath` 中连续步骤之间的每条边标记 `variant: "emphasis"`。每条失败边都要设置 `role: "error"` 和 `variant: "security"`。
- 拒绝和失败泳道放在最后（`EX`），位于所有主路径泳道下方，设置 `variant: "exception"`。拒绝、4xx/5xx 及其他失败使用 `type: "security"`。
- 将每个回退、重试或恢复步骤连接到它要恢复或为之提供输入的步骤。只有标明了终态结果的节点才可以没有出边。
- 让 `type` 匹配实际角色。内部解析器和解码器使用 `backend`，SQLite 索引使用 `database`，系统外参与者使用 `external`。
- 默认图例名称不适合这些步骤时，设置 `meta.legend.entries.<kind>.label`（例如用“智能体逻辑”指代规划器和路由器）。边标签说明动作或条件，避免重复目标卡片的标题。

对于按列布局的[自上而下链路](../renderers/workflow/README.md#vertical-workflows)，在同一泳道同一列内依次连接主要步骤。终态结果放入其他泳道，每条泳道的每列只放一个。省略所有 `yOffset`，包括结果上的偏移量，并保持自动路由，让编译器安排步骤和箭头间距。

边发生冲突时，先检查 `evidence.verifiedRepair`，再添加路由控制。只有受影响的位置允许变化时，才一起应用建议的编辑。

在未固定的草稿中，省略节点 `width`。节点从 92px 起步，根据标签、副标签和 tag 扩展，最多 200px。显式画布以及绝对路由或标签固定点保留原有几何契约。泳道和分组的几何规则见[布局契约](../renderers/workflow/README.md#layout-contracts)。

<a id="sequence"></a>

## Sequence

草稿较长时，如果标签放得下，尝试 28–30 个单位的间距。为注释和阶段边界加宽消息间距。保留给定的时间。回复使用 `variant: "return"`，异步使用 `dashed`，同步工作使用 `activations`。较短的草稿可采用 28–36px。

在原生 JSON 中，为每条消息提供一个至少为 `160` 的数值 `y`。首稿可尝试 `180, 210, 240`。避免统一使用 60–70px 的步长。在精简图结构中，省略所有消息时间供推断，或给出全部时间。需要精确表示阶段和激活区间时，使用显式时间。仅靠名称难以说明参与者角色时，添加简短的角色 `sublabel`。

核实回复和同步工作，包括嵌套等待。如果 API 从 180 到 270 处理一次调用，其中从 210 到 240 等待存储，则使用 `"activations":[{"participant":"api","from":180,"to":270},{"participant":"store","from":210,"to":240}]`。绝不跨越异步交接推断生命周期。让 `segments` 和激活区间边界与覆盖的消息相协调。为阶段标题留出空间，边框与箭头至少相隔 4px。

注释从所属消息下方开始。下一条共用这块空间的消息之前，若渲染一行文字至少留 44px，两行留 55px，三行留 66px。按最终泳道宽度检查换行，阶段收尾前要避开整段注释。对于 `sequence/note-overlap`，一起调整可编辑的时间和边界，保留顺序与含义。

新建 Sequence 时省略 `meta.viewBox` 和 `meta.column_fit`。自动高度适配时间线（没有 760px 下限）。标签能放下时，2–3 个短标签参与者可紧凑排列在不足 920px 的宽度内。标签拥挤时，画布仍会扩展到可读宽度上限。保留作者指定的 `meta.viewBox`。需要历史固定坐标时，显式设置 `meta.column_fit: "fixed"`。宽 viewBox 留有未使用的横向空间，或有意义的标签需要更宽空间时，使用 `spread`。

用相邻的真实跨参与者消息上的注释描述参与者内部动作，保留其含义与顺序。Sequence 不支持自消息循环。

<a id="dataflow"></a>

## Dataflow

首稿省略可选的 `row`。始终用 `variant: "emphasis"` 标明主要数据路径。每个已核实的汇入方都应有自己带标签的输入。检查旁路流在各阶段之间是否发生交叉。

将每个节点分配到 2 至 5 个阶段中的一个。只有要求特定顺序时才固定行号（0–4）。画出经过验证的回退，例如写入失败时将数据重定向到其他目的地。

- 按处理数据的服务、操作、存储或视图为节点命名。在流上写明载荷名称。将每个节点放在其运行、存储数据或渲染输出的阶段。
- CJK 文字与 ASCII 标识符间距保持一致（`MCP 服务`、`Codex 输出`）。
- 调用方、身份与权限检查、拒绝操作均放在 Storage 之外。显示调用方身份到每次受保护写入之间、存储的数据到其读取方之间已核实的流。

遵循 [Dataflow 画布与展示默认值](authoring-contract.md#dataflow)。相邻阶段中心相距 215px，默认节点宽 112px，两者间约有 100px。将流标签控制在约 17 个文本单位以内，CJK 字符算两个单位，更多细节移入卡片。给定几何或实测约束需要时才添加尺寸或路由控制。

让单行节点副标签保持简短，第一阶段尤其如此。该阶段 Showcase 自动计算的宽度含内边距最多为 152px。优先使用自动行或不同的 `(stage, row)` 位置。修复标签时，先解除可选的坐标约束，检查读者是否仍能把它和自己的箭头联系起来。

对于 Dataflow 血缘，从每个请求的输出向后追踪到其生产者实际消费的值。某个转换如果组合原始载荷和派生配置，就要分别接收带标签的输入。每个上游节点只能传递它实际输出的值。对有证据支持的存储端点使用 `database`，并标明文件或存储名称。计算得到的内存结果，通过生成它的 `backend` 操作来表达，并在 label 或 sublabel 中注明结果字段。

- 每个独立存储使用一个 `database` 节点，同时表示读写。每条流都需要非空 `label`。普通依赖、返回、回退以及条件分支或空分支使用 `default`（或省略 `variant`）。主要数据用 `emphasis`，已验证的授权、配额、PII 处理等策略检查用 `security`。`variant: "dashed"` 仅用于异步、事件或批处理流。用户要求特定约定时，按照[图例契约](authoring-contract.md#legend-contract)，确保 `meta.legend.entries.<variant>.label` 描述所有使用该样式的流。

<a id="lifecycle"></a>

## Lifecycle

选择一个有状态的实体，要求其转换条件得到验证，终态结果有明确含义。检查恢复操作是继续同一次尝试，还是启动新尝试。绝不编造重试。

使用 Lifecycle schema v3。在 `mainPath` 中列出正常路径，编写包括主路径在内的每个转换。将改变行为的判断条件保留在简短的转换标签中。

渲染器负责摆放其他状态和路由。保留每个出口的标签、注释和样式。[符合条件的等价出口](../renderers/lifecycle/README.md#layout)会自动共享路由。注释可能会扩展同一标签框的宽度，在默认 Read 视图中隐藏。

绘制重试循环前，核实哪个标识符会延续。如果继续同一次尝试，可恢复的失败需要真实的转换回到活动状态。只有一张“重试”卡片时，失败仍是终态。

如果重试产生新的尝试 ID，旧尝试的 `failed` 状态不应有出转换。画出 `failed` → `queued` 会重新打开旧尝试。可在 `failed` 之前分支到“已安排重试”等交接终态，或使用带有不同尝试泳道的 Workflow 完整展示两次尝试。

<a id="class"></a>

## Class

首稿中所有类型都省略 `row`、`col` 和 `pos`。包含经过验证的方法参数和返回类型。添加行之前，检查成员的实测换行情况。

展示有代表性的契约范围，通常是 4–6 个核心类型及能说明它们如何协作的成员。保留请求中的所有类型和成员。若图过密而难以阅读，在范围允许时拆为各有侧重的视图。

省略 `meta.viewBox`，不固定路由、侧边和标签。遇到较长成员时，类型会先从 180px 扩展到接近 `layout.typeMaxW`（通常为 300px），然后再换行。提高上限时，检查桌面端文字尺寸。用 `layout.gapX` 设置水平间距。保留给定几何。要复现[报告的单元格](authoring-contract.md#class)，复制完整的 `layout`，包括 `typeMaxW` 和 `gapY`。每次运行都将 `ARCHIFY_CLASS_REPLAY` 设为报告的 `replay` 值，以恢复标签和标记间距。

<a id="tree"></a>

## Tree

根据分支宽度和实测高度选择 `layout.direction`。分支众多的纲要在 `"right"` 下高达数屏时，比较默认 `"down"` 布局并检查标签可读性。

从相关目录中选取有代表性的分支。给含义不清的文件和模块添加简短、有来源支持的角色 `sublabel`。用户要求单个目录的完整列表时，保留所有条目。

<a id="timeline"></a>

## Timeline

只有需要表达有意义的区别时，才为单个事件单设轨道。不同时间戳较少时，检查压缩的时间轴，并比较较窄 `layout.width` 的效果。保留时间戳精度和偏移量。

每个事件的 ISO 8601 `at` 都要带显式偏移量或 `Z`。时区说明应与 `meta.timezone` 的显示时区一致（默认为 UTC）。在 `title` 中写入可见的事件文本。使用泳道时，每个事件都要归入一条泳道。记录的时间标为 `meta.evidence: "observed"`，解释性的时间线标为 `"illustrative"`。对于仓库历史，从固定版本的历史记录追查日期，并引用记录该事件的文件。见 [Timeline](authoring-contract.md#timeline)。

<a id="waterfall"></a>

## Waterfall

优先选择有嵌套工作或瓶颈证据的端到端时间窗口。解释子跨度未覆盖的明显空档。保留实测跨度，绝不从空档推断空闲时间或隐藏工作。

使用相同的 `meta.unit` 提供各跨度的 `start` 和 `end` 或 `duration`。解析父跨度 ID 并保留重叠。只有记录了计时才使用 `meta.evidence: "measured"`。明确标注示意时长。仅凭源代码结构无法确定经过的时间。见 [Waterfall](authoring-contract.md#waterfall)。

<a id="layout-and-routing"></a>

## 布局与路由

<a id="manual-architecture-placement-and-measured-repairs"></a>

### 手工摆放 Architecture 与实测修复

仅在手工摆放组件或修复实测布局缺陷时阅读本节。以给定的固定几何为准。根据实际关系选择位置。

- **主路径**按读者的主要旅程排列，相邻节点按阅读顺序靠在一起。中等长度的路径可以分为有意义的多行，避免形成扁平的横条。
- **分支或存储**放在拥有、读取或写入它的节点正上方或正下方，并与该节点居中对齐，使边只需一条直线。同一行的所有存储和分支放在这一行的同一侧。
- **返回**较早主路径节点时，将来源放在主路径没有分支或存储的一侧，使它经过空通道，避开这些节点。
- **第二入口**适用于目标节点已有入边的情况。摆放新来源，使其从另一侧抵达该节点，通常在正下方或正上方。
- **扇出**一侧有 k 条关系时，至少需要 `32 + 14 × (k − 1)`px（四条需要 74px）。将枢纽的对端分散在两到三侧，或放大枢纽。让父节点在子节点之间居中。子节点只有一个父节点时，与父节点对齐。

手动放置时，追踪每条非主路径关系。其直线或单次弯折通道不能穿过其他节点，也不能与其他关系交叉。如有这种情况，移动不在主路径上的那个端点。把主要参与者及与其相连的第一步一起放在画布原点附近（约 `[40, 40]`，避免使用 `[200, 200]`），用内容行形成纵向节奏。起点过远造成的顶部和左侧空白会浪费画布、降低填充率，却不改善可读性。

写坐标前，对每条横向并排盒子之间的带标签边，无论是否位于主路径，都按 `6.5px × ASCII units + 21px` 预留净空，CJK 字符按两个单位计算。按各自标签长度计算，不使用整行固定间隔。

边界框是所有成员周围带内边距的盒子。将成员摆成紧凑、轴对齐的一组，不留能让非成员落入带内边距边框的空位。让所有非成员，尤其是外部参与者，处于该盒子之外。

Architecture 画布宽度保持在 1240px 以内，若宽至少是高的 1.55 倍，则可到 1790px。超过后，8px 的关系标签会低于桌面文字下限。Architecture 副标签按偏好的 9px 字体，以 `5.4px × text units + 8px` 设置尺寸，CJK 计两倍。辅助文案保持简洁，同时保留必需事实。

已诊断布局问题的实测间距、端口、画布和路由规则见[几何参考](authoring-contract.md#executable-geometry-rules)。
