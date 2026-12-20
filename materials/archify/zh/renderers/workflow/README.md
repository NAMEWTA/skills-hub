<a id="workflow-renderer"></a>

# 工作流渲染器

将 `diagram_type: "workflow"` 的 JSON 文件渲染到标准 Archify HTML 模板中。

```bash
node archify/renderers/workflow/render-workflow.mjs input.workflow.json output.html
```

渲染器使用随包独立校验器，按照 `archify/schemas/workflow.schema.json` 校验输入，不需要安装依赖。

如果省略 `output.html`，渲染器使用 JSON 文件中必填的 `meta.output` 值。

若要根据语义自动布局，请使用 schema 版本 2 并设置 `"layout": {"mode": "auto"}`。指定泳道、节点所属泳道、有序的 `mainPath` 和边的角色，还可为边提供 `condition` 文字。按顺序列出各阶段，每个阶段在 `nodeIds` 中只列出每个节点一次。未分配的节点排在各阶段之后。引擎会在路由前推导列并按测量结果为卡片文字换行。它忽略旧版边的几何信息，重新计算已生成的节点列。不要固定画布、节点尺寸或偏移，也不要指定列范围和分组。未启用此模式时，原有列数限制与固定路由仍然生效。Workflow schema 覆盖两种模式。按列布局时，必须给出取值从 0 到 5 的 `nodes[].col`，自动布局时该字段可选。

Showcase 在保持泳道顺序、路径方向和标签净空的前提下，比较已完成路由的布局。加宽卡片阻碍路由时，会重新尝试紧凑卡片。常规路由耗尽预算后，可改用独立的有序轨道，将卡片沿各自泳道向下排列，并分设侧面轨道。布局报告用 `mode: "ordered-rail-rescue"` 和 `rung: 3` 记录这项后备方案。所有方案都要通过相同的交叉与净空检查。

渲染后运行产物检查器：

```bash
node archify/scripts/check-render-output.mjs output.html
```

它捕获在浏览器中最容易看出的最终 SVG 问题：非有限 SVG 值、意外的两点对角箭头，以及穿过图例的箭头。

<a id="input"></a>

## 输入

工作流 JSON 文件必须设置：

```json
{
  "schema_version": 2,
  "diagram_type": "workflow",
  "meta": {
    "title": "Agent Tool Call Workflow",
    "output": "agent-tool-call.html"
  },
  "lanes": [],
  "phases": [],
  "groups": [],
  "mainPath": [],
  "nodes": [],
  "edges": [],
  "cards": []
}
```

新工作流使用 `schema_version: 2`。其可读布局编译器把每个 `col` 视为 `0..5` 内的逻辑 rank，并从实测文档推导几何。`schema_version: 1` 保留为现有来源的旧固定契约；合法 v1 输出逐字节保留，绝不静默重新解释成 v2。

常见 v2 情况省略 `meta.viewBox`，让编译器使用实测固有边界。v1 中，省略的宽度仍固定为 720，高度由泳道数推导。完整示例位于 `archify/examples/agent-tool-call.workflow.json`；其 `schema_version` 决定适用契约。

schema 位于：

```text
archify/schemas/workflow.schema.json
```

<a id="migration-and-layout-receipt"></a>

## 迁移与布局回执

将现有 v1 来源迁移到独立 v2 文件：

```bash
node archify/bin/archify.mjs migrate workflow old.json new.json --to-schema 2 --json
```

再次运行命令，并以其 schema-v2 输出作为新来源，是一次幂等验证：目标字节与几何保持不变。

旧 v1 来源如果仅因 `meta.output` 缺失或已不可移植而受阻，可为独立 v2 目标提供替代值：

```bash
node archify/bin/archify.mjs migrate workflow old.json new.json --to-schema 2 --output reports/workflow.html --json
```

`--output` 本身必须是可移植的 POSIX 相对 `.html` 路径。它只更新已经验证的目标候选文件；源字节保持不变，所有非输出相关的 schema 和编译器诊断仍会阻止迁移。

该命令默认绝不覆盖来源。它将绝对 `via[*][0]`、`labelAt[0]` 和 `channelX` 值从旧坐标映射到已解出的 rank 空间；除非报告的纵向约束需要作者输入，否则保留 y 坐标；只有无歧义的容纳性修复才扩展显式 viewBox；仅在 v2 编译和产物检查通过后写入目标。含糊的显式固定值会失败，不产生目标文件。

迁移保留 `semanticChecks`，并按完整的作者定义拓扑验证这些要求。临时布局规划可能省略已路由的边，但作者不必为了迁移删除或放宽契约。完整迁移文档仍必须满足每项作者定义要求。

通过以下命令检查稳定、面向作者的 v2 计划：

```bash
node archify/bin/archify.mjs validate workflow input.workflow.json --layout-json
```

回执报告选定契约、实测 `viewBox` 和 `requiredViewBox`、已解出的列、节点、边、标签和因果诊断；刻意省略求解器迭代与候选评分。完整计划若被后期布局、画布或文字检查拒绝，也包含这些几何，并标记 `ok: false`；校验仍非零退出，不写 HTML。其 `viewBox` 是拒绝时尝试的框架，`requiredViewBox` 则是同一被拒计划的实测占地。标签使用锚点坐标，不是遮罩左上角。早期或不完整失败仅保留契约和因果诊断。失败几何是修复证据，不是验收；迁移失败报告也可能增加实测画布证据，但不代表接受被拒计划。

<a id="legend"></a>

## 图例

默认图例从 `nodes[].type` 推导组件种类。支持的 `meta.legend.entries` 键按稳定顺序为 `frontend`、`backend`、`security`、`messagebus`、`database`、`cloud`、`external`。标签与可见性可通过共享图例契约覆盖；只有已渲染节点支持的种类才获得 Semantic Legend 控件。

<a id="layout-contracts"></a>

## 布局契约

<a id="fixed-v1"></a>

### 固定 v1

| 常量 | 值 |
|----------|-------|
| viewBox | 默认 `[720, auto]` — 自动高度 = 52 + lanes×104 + (lanes−1)×20 + 124 |
| 泳道框 | x 40、宽 640、高 104、间隙 20；第一泳道顶部 y 52 |
| 泳道标题带 | 每条泳道顶部 30px；节点盒子必须位于其下方 |
| 列中心（`col` 0–5） | x = 88、220、300、430、500、625 |
| 阶段标题 | 可选的 `phases[]` 位于第一条泳道上方，覆盖范围包含 `fromCol` 和 `toCol` 两端。每列最多属于一个阶段。只占一列时让两端相等。 |
| 泳道分组 | 可选 `groups[]` 在单条泳道内框出并行或分支工作 |
| 异常泳道 | 重试、拒绝、回退或失败路径设置 `lane.variant: "exception"` |
| 主路径 lint | 可选 `mainPath[]` 检查正常路径步骤有匹配的边，且不后退 |
| 默认节点 | 92×52（设置 `tag` 时高 68） |
| 节点间距 | 同一泳道内节点间 ≥8px |
| 边长 | 直线段跨度必须 ≥28px |
| 图例行 | y = 泳道底部 + 44；viewBox 高度必须 ≥ 图例 y + 18 |

列中心间距为 132／80／130／70／125px：列 1↔2（80px）和 3↔4（70px）不能在同一泳道里同时容纳默认宽 92px 的节点。此类非法 v1 来源得到一条因果性的 `workflow/column-capacity` 诊断，以及经过验证的迁移到 v2 修复；v1 绝不自动落入自适应布局。

<a id="readable-v2"></a>

### 可读 v2

| 不变量 | 契约 |
|----------|----------|
| 逻辑列 | `col` 为 `0..5` 中的整数；像素中心是测量输出 |
| 相邻层级基线 | 应用文档特定约束前，中心距离为 120px |
| 同泳道节点净空 | 节点纵向区间重叠时 ≥8px |
| 相向直连边 | 净空 ≥`max(28px, measured label mask width + 8px)` |
| 自动路由节奏 | 直线段 ≥28px；端点短段 ≥8px；内部转弯段 ≥16px |
| 隐式 viewBox | 固有内容边界加契约内边距 |
| 显式 viewBox | 作为容纳容量；输入过小时报告精确的 `requiredViewBox` 及贡献项 |
| 泳道测量 | 自动纵向链或 `yOffset` 值各不相同的同列堆叠会启用逐泳道测量。显式 `meta.viewBox`、`via`、`labelAt`、`channelX` 或 `channelY`，以及没有堆叠的工作流，为兼容而保留共享高度的 v2 几何。 |
| 自动纵向链 | 同一泳道、同一列中的单一有向链可以通向其他泳道中的终态。省略所有 `yOffset` 可自动测量阶段间的间隙。 |

未固定的 v2 草稿，在重叠的同泳道节点间为路由预留 32px；省略节点宽度时，可从 92px 增长到 200px 以容纳文字。文档存在显式 `meta.viewBox` 或绝对 `via`、`labelAt`、`channelX`、`channelY` 固定值时，在编译与迁移规划中都保留现有宽度默认值和 8px rank 净空约束。作者指定宽度保持权威。

自动 showcase 画布按照桌面阅读下限检查 sublabel，不把文字扩大到既有 8px 槽位之外。如果画布无法让该槽位保持可读，`workflow/sublabel-readability` 会报告所需字体和画布宽度。standard 质量与显式画布保留先前文字适配行为，以及现有构图／浏览器质量检查。

对于自动布局的 showcase 卡片，编译器会测量图标和所有可见控件旁的标题、副标签及标签，并在路由前为六个层级分配空间。如果较宽松的卡片挡住了所需通道，编译器可以在不改动源文件的情况下重试紧凑间距。移除装饰性图标会释放该卡片内部空间，不会移动相邻卡片。

编译器只对真实相关或同泳道重叠节点应用约束，因此无关泳道里的宽节点不会扩展所有 rank。满足正确性约束后，旧中心位置只是软偏好，不是几何保证。phase 和 group 框从求解后的 rank 带推导。自动路由只规范化一次，同一个最终场景驱动校验和 SVG 序列化。长自动标签会比较直连间隙扩展与合法通道，而不是扩宽所有下游 rank。实测多行图例参与固有高度和显式 viewBox 容量计算。

对于含多个泳道、末尾列未使用的隐式横向工作流，编译器可在路由后让泳道框和画布适配实测场景。节点、路由、标签和图例位置不变。outside-right 路由或较宽泳道标题可能使完整宽度保留。

<a id="vertical-workflows"></a>

### 纵向工作流

对于从上到下的链，将所有步骤放在同一泳道、同一列中，并用有向边连接连续步骤。省略全部 `yOffset` 值、画布尺寸和路由控制。编译器沿边顺序处理，测量每个节点的高度，并为箭杆、箭头和边标签留空间。步骤在共享容器内运行时，可用一个分组包围整条链。

如果分支在其他泳道结束，在这些泳道中每列放一个结果节点。多个阶段可通往同一结果。包括结果节点在内，所有节点都不设 `yOffset`。链内存在分叉或环，或结果节点有出边时，必须显式指定位置。

没有分支时，使用 `col: 0` 获得默认居中堆叠。如果没有阶段标题且分组局限于该列，泳道会适配节点和标签宽度，并允许图例换行。如果围绕较长标题或图例居中反而会让画布更宽，编译器保留既定宽度。较大的 `col` 保留作者指定的层级。作者指定的短间隙如果需要带标签绕行，仍保留完整路由宽度。

```json
{
  "schema_version": 2,
  "diagram_type": "workflow",
  "meta": { "title": "stack", "output": "stack.html" },
  "lanes": [{ "id": "cage", "label": "one cage" }],
  "groups": [{ "id": "g", "label": "cage", "lane": "cage", "fromCol": 0, "toCol": 0 }],
  "nodes": [
    { "id": "a", "lane": "cage", "col": 0, "type": "security", "label": "Stage A" },
    { "id": "b", "lane": "cage", "col": 0, "type": "security", "label": "Stage B", "tag": "check" },
    { "id": "c", "lane": "cage", "col": 0, "type": "security", "label": "Stage C" }
  ],
  "edges": [
    { "from": "a", "to": "b" },
    { "from": "b", "to": "c" }
  ]
}
```

如果链已使用递增的 `yOffset`，编译器会使泳道适配堆叠，同时保留步骤间距离。对于 `workflow/vertical-stack-clearance`，报告的边框间隙过短，容不下直线箭头。省略全部 `yOffset`，让编译器测量间距；或者调整偏移，在考虑各节点高度后，使节点边框之间留出每条连接所报告的 `requiredGapPx`。带标签的连接可能要为箭头留出更多空间。显式画布、绝对位置固定值或阶段间的路由控制会保留已有位置。出口上的端口或路由预设仍控制该出口。如果优先安排较短出口的路由后，自动出口仍然交叉或重叠，编译器可以分开转弯处、按距离排列端口并重新测量副标签。只有整张图通过校验后，才保留重试结果。

如果在 `showcase` 质量下分支仍然交叉或共用通道，逐条固定路由前，先检查 `evidence.verifiedRepair`。对于带终止分支的纵向链，编译器可提出以下两种修改中的一种。

- `optional-stack-spacing` 一次移除所有手动设置的 `yOffset`，包括结果节点的偏移。随后编译器自动测量间隙。
- `optional-node-placement` 可以交换同一泳道内两个冲突结果节点所在的列。有分组或阶段时，无法使用此交换。

只有当副本保留全部分支，并通过编译和渲染产物检查后，渲染器才会提供这些修改。输入保持不变。如果允许调整位置，请一次应用列出的全部修改，重新运行 `finalize` 并检查结果。

隐式 readable-v2 的纵向堆叠，若测得泳道高度超过 104px 基线，会声明 `data-reader-fit="width-first"`。在 1440×900 的桌面页面上，若全宽显示会溢出，多数自动画布也会使用页面宽度和垂直滚动，保留 1.5× 放大上限。

对于宽度不小于桌面阅读区域且没有堆叠的横向画布，如果全宽显示会溢出，自动布局的 showcase 卡片会使用 `intrinsic-height`。如果能让主要文字保持 10px、较小文字保持 7.5px，查看器就会让最后一条泳道也完整显示。否则页面可滚动。这只改变显示尺寸。规范 SVG 几何、显式 `meta.viewBox` 工作流、Embed、Present 和打印均保留现有契约。`visual-check` 仍检查可读性、横向容纳性和裁切，该声明不弱化节点或路由校验。

作者指定的 `via`、`labelAt`、`channelX`、`channelY` 在 v2 中都是绝对硬固定值；不可行时返回 `workflow/explicit-pin-conflict`，而不是静默移动。`fromSide` 和 `toSide` 仍是方向约束。路由预设限制自动候选族，本身不是绝对坐标固定值。任一端点侧省略时，v2 编译器选择可行端口侧；作者指定端口侧时，该端点仅可使用所命名的端口。不可行预设返回 `workflow/route-preset-conflict`，包含实际被拒的 `evidence.invariant`。对于节点净空，它还指出节点、线段、端点角色及所需净空。依据该障碍调整相连布局或路由约束，再重新校验；只有最小线段长度，不能证明路径畅通。`workflow/route-preset-conflict` 的具体替代方案，会在当前质量配置下重新规划完整工作流来检查。

<a id="design-rules"></a>

## 设计规则

- 用泳道表示归属或运行时边界。
- 用阶段标题表示 Intake、Plan、Execute、Report 等高层故事节拍。
- 用分组表示泳道内的并行检查、分支处理或有限范围工作；每个分组至少包含一个节点。
- 同一容器内纵向堆叠的顺序阶段，使用[纵向工作流配方](#vertical-workflows)。其他布局中，`yOffset` 相对于泳道内容区中心。
- 对等待人工、拒绝、重试、回退和失败泳道使用 `lane.variant: "exception"`，不要把这些路径混入正常路径。
- 可选的 `mainPath` 中，每对相邻节点都需要一条直连边。即使跨泳道，列索引也可以保持不变或增加。向左移动会报告 `workflow/main-path-backward-step`，列出两个节点各自在数组中的位置及所在列。流程向左折返时，保留这条边，将 `mainPath` 限定为连续向前的一段。编译器仍会针对独立的路由冲突重试。
- 用泳道 ID 和 `0..5` 内的 `col` 索引放置节点，不用原始 SVG 坐标。
- 保留语义边标签。Readable v2 会分配实测标签净空；标签放不下时，应修复报告的容量或路由约束，不要删除含义。
- 对决策、审批、协议、异步 trace、返回路径，以及端点未完全隐含的任何其他关系含义使用标签。
- 使用原始 `via` 点之前，优先采用路由预设：`drop`（泳道间弯折；`bias` 0–1 选择位置）、`outside-right`、`return-left`、`bottom-channel` 和 `up-channel`。其他情况由 `straight` 和默认 `auto` 覆盖。
- 工作流示例应保持紧凑，以便在较窄的聊天/浏览器预览中良好渲染。

<a id="optional-semantic-checks"></a>

### 可选语义检查

布局校验无法从标签或卡片推断领域事实。源代码证据建立了根、终点、必需直接关系或必需有向可达性时，将这些事实编码进 `semanticChecks`：

```json
"semanticChecks": {
  "allowedRoots": ["request", "resource_catalog"],
  "allowedTerminals": ["reply", "audit_log"],
  "requiredEdges": [
    { "from": "dispatch", "to": "dispatch_ledger" }
  ],
  "requiredPaths": [
    { "from": "event_ledger", "to": "runtime_host" }
  ]
}
```

存在 `allowedRoots` 或 `allowedTerminals` 时，它分别是零入边或零出边节点的完整允许列表。`requiredEdges` 要求一条确切作者定义方向；`requiredPaths` 允许中间节点，但遵循作者定义边方向。这些检查在布局前运行，不改变 SVG 或回执字节；不能仅为了消除路由或构图诊断而弱化。领域事实未知的字段应省略。

schema 违规以非零状态退出，消息带路径前缀，并标注元素 ID 或 label。渲染器还能在检测到布局问题时失败，包括节点重叠、节点在泳道之外、非法 phase／group 列范围、空 group、断裂的 `mainPath` 步骤、未知边目标、标签与节点或其他标签碰撞、标签宽于节点、图例超出 viewBox，或直箭头短到无法清晰阅读。共享 Clean Flow 门禁还拒绝以 2px 净空穿过无关节点的边；lane、phase 和 group 仍是允许有意穿过的容器。文字宽度估计考虑 CJK：全角字形算两个单位。

诊断遵循因果关系：rank 容量失败会抑制派生的短边、端点方向与标签重叠发现。`workflow/node-{label,sublabel,tag}-overflow` 代码表示节点自身的文字容量不足。`supportedFixes[]` 可包含由编译器修复搜索检查过的具体编辑，或来自共享构图检查的一般修复指导。一般指导不等于经过验证的编辑。任何编辑之后，都重新运行完整 `finalize` 命令。如果标签存在并未导致失败的不变量，诊断绝不会建议删除语义标签。

精致交付时，将 `meta.quality_profile` 设为 `showcase`。无关关系的真实 X 交叉会以 `composition/proper-crossing` 失败；默认 `standard` 将其保留为产物回执警告。共线泳道通道不受真实 X 规则约束，但另一道门禁会在无关边重叠至少 8px 时，于 `standard` 警告、于 `showcase` 失败。v1 保留作者定义的共享端点契约。v2 也检查共享端点，包括显式控制的路由：长或混合样式的主干、逆流、真实内部 X 交叉，以及重叠的独立箭头都不豁免。固定值保留，不静默修复；未解决的 v2 通道／箭头碰撞在 `standard` 警告，在 `showcase` 失败。

在自动 v2 画布上，盖住箭头的标签可在路由结束后移到自身路径旁边。直线边会先尝试让标签留在原来的一侧。作者指定的标签位置保持固定。两种质量配置都会在产物检查时标出残留的遮挡，供视觉复核。

v2 仅在两条关系共享实际来源或目标端口、有效 variant、描边宽度和角色时，才允许最多 24 SVG 单位、同方向的共享末端短段。非末端重叠绝不算这种短段；前向共线途经点不能把长主干拆成允许的小段。兼容的短合流可以共享末端箭头。自动路由考虑独立端口，在争用节点预留绝对路由，优先清晰路径，而不是更短却含糊的路径。拥挤自动通道可以做有界局部调整，不移动节点，不改变显式坐标。

SVG 携带 `data-layout-contract="readable-v2"` 和每条边的角色，让产物检查对实际可见路径几何应用相同分类，而不是依赖过时的 composition-point 元数据。这些内部输出属性不会增加创作 schema 字段。其他图表类型保留现有规则。v2 的真实交叉诊断，在编译器／layout-JSON 回执和最终 HTML 检查中，都保留关系 ID、交点和支持的修复；`standard` 报告警告，`showcase` 拒绝交叉。两种分析都会合并前向共线途经点，而不改写作者路径；真实弯折和反向仍视为端点接触，不会被合并成 X。

较旧的逐边 `data-composition-routing="workflow-v2-auto"` 标记仍保留，用于兼容没有根布局契约的第一轮导出 HTML，以及较旧产物检查器。仅有标记的产物保留更窄的自动节点对交叉／逆流策略；根 `readable-v2` 契约存在时具有权威性，也检查显式路由。未退役该导出格式之前，不要把仅标记路径当作死代码移除。showcase 还拒绝任何短于 8px 的路由线段，以及短于 16px 的内部转弯段；普通 8–15px 端点短段仍可用于固定泳道间隙。
