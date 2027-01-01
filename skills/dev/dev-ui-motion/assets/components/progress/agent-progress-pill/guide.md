# 多 Agent 进度胶囊

分类｜加载与进度
用途｜点开四个头像组成的胶囊，查看三路子任务、耗时、费用和活动点阵。点一行查看协作消息，收起再打开时保留选中行。
检索｜多 Agent 进度胶囊 多Agent 四个 AI Agent 多智能体 智能体协作 任务进度 并行任务 分支交接 消息展开 折叠面板 重叠头像 数字滚动 活动点阵 Claude GPT Gemini 深度求索 multi-agent progress pill task tracker agent activity
画幅｜3/2
窄屏高度｜300
适配｜用 ui.set(value) 推送完整快照。三组进度格和总数共用同一份进度，展开状态独立保留。演示计时和主题按钮留在示例页。

[试玩](index.html) · [样式](style.css) · [交互](script.js)

| 片段 | 局部效果与别名 | 依赖 | 最小接法 |
| --- | --- | --- | --- |
| agent-progress-pill | 多 Agent 进度胶囊 头像展收 分支消息 活动点阵 multi-agent progress pill | - | 调用 `const ui = mountAgentProgressPill(node, { value, onChange })`，更新用 `ui.set(value)`，卸载用 `ui.destroy()`。 |

## 接入任务快照

将提取的 `.agent-pill` 放进有明确宽度的宿主。一个主任务下依次是 GPT、Gemini 和 深度求索，分别占 4、3、4 格。换成员时同时替换模板里的名称和内联头像。每次推送完整快照，按相同顺序传入三个成员。

```js
const ui = mountAgentProgressPill(node, { value: {
  title: '核对账单',
  seconds: 58,
  cost: 0.19,
  agents: [
    { progress: 2.4, task: '检查重试逻辑', from: 'Claude', message: '失败重试两次。' },
    { progress: 1, task: '核对税额', tool: 'design' },
    { progress: 0, waiting: true, task: '等待 GPT' }
  ],
  history: [[0, 0], [0, 0, 1], [1]]
} })
```

- `progress` 表示该成员做完的步骤数。小数只填充下一格，合计取各自的整数部分。上例为 3/11。主任务是否成功由宿主判断。折叠时继续传入快照，重新展开读最新值。
- `seconds` 按分和秒显示，`cost` 是可省略的美元金额。`lead` 默认为 Claude。`from` 缺省时使用主任务发起人。`tool` 可取 `code`、`design`、`database`、`preview`、`wait` 或 `done`。成员由等待转为工作时，色点沿分支下行。填满最后一格时，色点上行。
- `history` 从左到右保留最近 60 列采样。每列从下到上最多五格，0、1、2 对应三位成员。历史独立于进度，不从耗时反推工作量。面板给消息预留一行，宽度不足 316 像素时留两行。长消息应在宿主提供全文。
- `expanded` 与 `selected` 设置初始展开状态和行号。调用 `ui.expand(true)` 和 `ui.select(0)` 展示首行，`ui.select(null)` 收起消息。只有用户操作触发 `onChange({ expanded, selected })`。按 Escape 先关消息，再收起面板并把焦点还给胶囊。

## 核对动画与接管

点击重播，观察头像从横排分到三行，进度格靠右对齐。消息从 Gemini 切到 GPT 后，面板收起，切换暗色再展开，GPT 的结果仍在原行。点 深度求索 接管，后续回放不再改写选择。

展收用 360 毫秒，文字淡入用 130 毫秒，交接用 510 毫秒。`ui.setTempo(true)` 将时长放大至 1.6 倍。减少动效时直接显示终态。强制颜色下保留边界、数值和焦点。根节点设置 `data-theme="dark"` 切换暗色，通过 `--ap-width`、`--ap-surface`、`--ap-text`、`--ap-blue`、`--ap-purple`、`--ap-orange` 对接主题。
