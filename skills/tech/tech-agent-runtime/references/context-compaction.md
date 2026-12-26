# 上下文压缩、硬事实保留与线协议不变量

## 切分预算、固定开销与防压缩震荡

- **放弃固定保留 N 轮，改用预算感知 + 回合内 `step-start` 切分**：工具密集 Agent 单一回合即可占满 90%+ 上下文。保留最后 N 轮甚至「永不切最后 1 轮」都会让手动/自动压缩失效（上下文反涨至 500%+）。按 token 预算推进切点，支持在巨型单回合内的 `step-start` / `assistant` 边界切分（绝不从孤立 `tool-result` 开头，且保留尾部必须含非空心助手内容），以累加偏移量 `compactedPartsBefore` 持久化。
- **压缩目标必须扣除固定开销**：只按 `contextWindow * 0.6` 算消息目标而忽略 ~20k 系统提示词+工具定义，在小窗口（32k）上压缩完立刻再次超 80% 触发 2 步死循环。目标公式：`max(floor(window * 0.15), floor(window * 0.6) - fixedOverheadTokens)`，并把 `fixedOverheadTokens` 持久化跨重启一致使用。
- **精准 token 估算与抗震荡熔断**：
  - 勿对含数 MB Base64 图片的对象做 `JSON.stringify(obj).length / 4`（会把 1.6k 真实图片费估成 125 万幽灵 token，引发每轮无限空压）；使用二进制占位替换器区分真实计费估算与 inline 线协议安全上限，同时计入 AI SDK v5+ `tool-*`/`dynamic-tool` 的 `input`+`output` 以及 **`output-error` 的 `rawInput` 和 `errorText`**（漏算可致 1k 估算 vs 420k 实发）。
  - 预检与 `prepareStep` 锚定「上次提供商实测用量 + 仅估算新增增量」，消除纯字符估算 ~30% 漂移；并配两阶段防震荡熔断器（压后实测仍超阈值则暂停自动压缩，直到用量回落 `threshold - 10pp` 滞回线再恢复）。
- **续写（AutoContinue）与子代理压缩**：
  - 跨越单次 `streamText` 步数上限续写时，必须从 `latestStepInputMessages + lastResponseMessages` 接续而非重建未压缩旧历史，并**重置步数冷却计数器**（新 `streamText` 步号归 `0`，旧 `lastCompactStep = 100` 会让 `0 - 100` 永久禁用压缩！）。
  - 子代理拥有独立 `streamText` 循环，同样须接入 `prepareStep` 压缩。

## 线协议时序、摘要调用与全出口落盘

- **追加式压缩指示行导致线协议时间倒置**：数据库把压缩标记行追加在表尾，回放构建若在遍历到指示行时才发射摘要，模型会先看到「最近保留消息」、后看到「更早对话摘要」！必须在遍历遇到**第一条已压缩/部分吞并记录**时记录 `summarySlot`，把摘要 `splice` 插回该逻辑位置，确保线协议严格为 `[summary, ...keptTail]`。
- **摘要调用防超时与空回退**：
  - 长上下文摘要切忌用非流式 `generateText` 撞 30s 响应头超时 + 3× 自动重试（重发 7 次 100k token 仍超时）。改用 `streamText` + `consumeStream()` 让响应头秒返；经内部提示头透传单次网络覆盖（5 分钟超时、**0 重试**，发出网线前剥离）；摘要输入按摘要模型自身窗口（如 60% 减旧摘要）裁剪，按 `step-start` 拆条防止单条 80 万字撑爆小窗模型；首次失败或空白时以**半预算**降级重试一次；仍失败走确定性截断兜底并校验 `compactedTokens < originalTokens`，绝不返回 `null` 放行超窗请求；落盘前剥离模型内部 `<analysis>...</analysis>` 草稿。
- **所有终止出口都须落盘中途压缩**：在停止、看门狗中止、报错不重试、插话换气泡（steer）时，同样把本回合已生效的实时压缩写入数据库（配 `OnlyIfLast` 守卫防止用户已发新消息时倒插），否则打断一次下轮上下文暴涨 4 倍。

## 交接骨架与硬事实 100% 留存机制

纯靠「请总结对话」会把待办挤到末尾最先截断、三轮丢失 50%–70% 硬事实与用户规则：
1. **第一屏固定交接骨架**：`## Active work` 置顶（固定 8 字段：Original request / Done / In progress / Not done / Promised not yet delivered / Waiting on / First next action / Hard facts (verbatim)）→ `## Constraints`（用户原话约束）→ `## Decisions`（含 `✗ 失败尝试 — don't retry`）→ `## Context`（按主题 `###`，不按时间流水账）。模型自造的多余 `##` 由代码收进 `Context`。
2. **任务状态落盘 + 非持久化恢复提示**：将待办与 `active-work` 落盘跨进程读回；压缩后首次生成在发给模型的上下文注入 `<system-reminder>` 显式指示续做，**永不写成消息行**（避免被各客户端渲染成用户气泡）。
3. **代码兜底 + 二次补漏（Gap Pass）+ 反噪声**：
   - 把对话中的标识符（路径、分支、commit、构建号、端口、URL）列清单并由代码给摘要裸写标识符补反引号，防下轮合并丢失；摘要完成后用**完整未截断源对话**做一次短 gap pass 复核遗漏项，并由代码验证每条 `drop` 理由（引用句柄真实存在、晚于该项末次出现且与该项同形/共现、未标「仍在运行/待验证」、未自相矛盾、长期规则未被当一次性请求删掉）。
   - **避免反例**：切忌做整句逐字补回（模型每改写一句就叠加一行致指数膨胀），改按**标识符原子**判覆盖；「同标签更新」仅认单行标签且新行替换全部旧值；Prompt 示例**绝不加外层反引号**（模型照抄会嵌套成 ```` ``...`` ```` 越滚越脏）；兜底不无脑把历史 30 个作废构建号全灌进 Hard facts，去重时按性质把规则留 `Constraints`、需求留 `Original request`。
   - 用真实多轮对话 + 注入硬事实跨**不同厂商模型**跑三轮评测。
