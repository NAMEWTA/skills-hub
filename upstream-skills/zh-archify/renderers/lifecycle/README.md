<a id="lifecycle-renderer"></a>

# 生命周期渲染器

将 `diagram_type: "lifecycle"` 的 JSON 文件渲染到标准 Archify HTML 模板中。

```bash
node archify/renderers/lifecycle/render-lifecycle.mjs input.lifecycle.json output.html
```

渲染器使用随包独立校验器，按照 `archify/schemas/lifecycle.schema.json` 校验输入，不需要安装依赖。如果省略 `output.html`，则使用 JSON 文件中必填的 `meta.output` 值。

<a id="input"></a>

## 输入

```json
{
  "schema_version": 3,
  "diagram_type": "lifecycle",
  "meta": { "title": "Deployment Release Lifecycle", "output": "deployment-release.html" },
  "mainPath": ["queued", "building", "verifying", "ready", "live"],
  "states": [],
  "transitions": [],
  "cards": []
}
```

完整示例位于 `archify/examples/deployment-release.lifecycle.json`。

- `mainPath` 是从初始状态开始的正常路径。每对相邻状态都需要一条 transition；其中第一条 transition 被绘制为主行。
- `states[]` 只承载含义：`id`、`type`、`label`，以及可选的 `sublabel`、`tag`、`step`、`icon`、`brand`、`group` 和 `sources`。
- `transitions[]` 包含 `from`、`to`，以及可选的 `id`、`label`、`note`、`variant`。没有路由或标签位置控制。
- `groups[]` 可选，每项包含 `id` 和 `label`。当状态的 `group` 指向已声明的 id 时，阅读器会在该状态的上下文行显示相应标签，取代通用的生命周期说明，让读者看出状态所属的组。若 `group` 没有对应的声明，就会报结构错误。

<a id="layout"></a>

## 布局

几何完全由结构推导：

| 元素 | 放置方式 |
|---------|-----------|
| 主路径 | 从左到右的一行。每个间隙容纳其转换标签。第一个状态接收 UML 初始标记。 |
| 循环与跳过 | 两个不连续主路径状态之间的转换（或返回更早状态、自转换）绘制为行上方的弧。短弧嵌在长弧内；端口排序保证外侧上升线不穿过内弧。 |
| 其他状态 | 按距主路径的距离，每一层一行。状态从其在上一行所连接状态的下方开始；重叠状态并排排布。 |
| 行间 | 通过共享间隙的正交路由。水平段使用独立轨道，以尽量减少交叉；近乎垂直的路由吸附为直线，或扩展为可读折线。从末行返回初始状态的拥挤路径，在路由和标签能放下时可使用外侧边距。 |
| 共享出口 | 一个目标若恰有一组来自至少两个主路径阶段、标签、注释和 variant 完全相同的转换，则共享出口：连续阶段获得 UML 超状态式虚线复合框；不连续阶段共享带连接点的总线。其他出口保留独立连线和各自标签。如果同一目标有多组合格，全部出口仍保持独立。 |
| 同一下层行 | 相邻状态从侧面连接，并行转换围绕共享边展开（每对状态最多五条）。密集的平行标签和注释会增加通道间距及该下层行高度，以保持净空；其他状态对从行下方绕行。 |
| 标签 | 位于主路径箭头上方、弧和循环的延伸段上；其他情况位于靠近较低状态的线段旁。每个标签都与其他路由、状态和标签保持净空；如无法做到，则增加下层行及路由间距，并重复布局，最多五轮。主路径间隙会在最小行宽超过文本可读性预算之前停止增长；间隙仍容纳各自的转换文字。 |

每条路由都带交叉光晕，因此不可避免的交叉（例如两个重叠循环）仍可辨读。线条为带圆角的正交线。将不同的 note 保留在原 transition 上；不要删除或复制 note，以使不同出口满足共享条件。布局重试之后，最终宽度和标签净空检查仍然适用。

如果图表超出桌面文字预算或某个标签放不下，渲染器可以在词边界对触发条件和注释换行，并让它们各自留在原来的转换上。备选布局按每个标签的实测高度预留空间，还可以将带标签的相邻状态间的连线绕到行下方。Read 模式隐藏注释时，触发条件仍紧邻箭头。完整细节视图、聚焦和导出都保留全部文字。

当端点顺序相反、必然出现多处交叉时，每行最多可以有两条连线穿过空隙，从下方接入各自的状态。这些路径必须与已有循环相互嵌套，并避开其他描边、标记和标签。布局尝试失败时，原有诊断保持不变。

<a id="legend-and-state-marks"></a>

## 图例与状态标记

状态颜色依据 `states[].type`：active 和 start 为青色，waiting 为琥珀色，decision 为紫色，success 为绿色，failure 为玫瑰色，neutral 和 external 为石板色。主路径第一个状态带初始标记；没有出边 transition 的状态以双边框表示终态。默认图例从已渲染状态推导种类，始终列出初始标记；存在终态时，添加不可交互的 `final` 条目。支持的 `meta.legend.entries` 键按稳定顺序为 `start`、`active`、`waiting`、`decision`、`success`、`failure`、`neutral`、`external`。

图标和可选的 `step` 位于文字左侧。品牌标识仍在右上角。`waiting`、`decision`、`success`、`failure` 和 `external` 类型带有默认图标。`start`、`active` 和 `neutral` 类型只在作为终态时显示停止图标。用 `icon` 覆盖默认图标，或用 `icon: "none"` 隐藏图标。状态卡片的标题为 12px，详情为 10px。渲染器先测量文字，再放置端口。三行卡片的长详情可以在词边界换行。v3 输入限制仍以 220px 为参考宽度。

<a id="validation"></a>

## 校验

schema 违规以非零状态退出，并给出带路径前缀的消息。渲染器还拒绝重复状态 ID、未知或重复的 `mainPath` 状态、没有 transition 的 `mainPath` 步骤、未知的 transition 端点、无法放入最宽状态的文字、超过桌面最小文字可读宽度的画布（`lifecycle/too-wide`）、多轮间距调整后仍无法摆放的标签（`lifecycle/label-unplaced`），以及两个相邻状态之间超过五条平行 transition（`lifecycle/crowded-side-transitions`）。每个失败都是带受支持修复方式的类型化诊断。

最终产物检查应用共享构图门禁（正交线段、交叉、通道、标签净空和路由节奏）。同一共享出口总线的路由声明 `data-composition-junction`；它们只能共享该水平总线、同一来源端口的相同第一小段，以及终止于同一状态时汇合进入状态的下落段。内部垂直段仍受通道检查约束。

<a id="design-rules"></a>

## 设计规则

- 将主路径视为叙事：最多大约六个阶段。
- 将中断、等待和出口放在主路径之外；渲染器负责摆放。
- 多个阶段共享的出口使用一个标签，例如“cancel”。
- 如果恢复的是同一次尝试，请画一条返回活动状态的转换。单独一张“retry”卡片仍会让失败成为终态。
- 如果重试会创建新的尝试 ID，旧尝试的 `failed` 状态就不能有出边。即使是 `failed` → `queued` 也会使其失去终态边框。在 `failed` 之前分出一条支路，以单独的交接结果作为终态。也可以使用 Workflow，将两次尝试放进独立泳道，完整展示各自的过程。
- 完成使用 `success`，失败出口使用 `failure`，暂停使用 `waiting`，质量门禁使用 `decision`。
