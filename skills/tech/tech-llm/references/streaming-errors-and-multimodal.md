# 流式解析、错误归因与多模态处理

## 流式协议畸形、错误掩盖与用量记账

- **中转代理无视 `stream: false` 返回 SSE**：许多中转站强制上游流式，对 `generateText` 仍返回 `Content-Type: text/event-stream`（或正文以 `data:`/`event:`/`: ` 开头），导致 SDK JSON 解析抛 `APICallError`，标题/记忆/工具选择等后台任务全挂。在模型工厂统一包 `withStreamingFallback`：仅当捕获的 `APICallError` 确为 SSE 响应时经 `doStream()` 回放折叠成生成结果，其余 401/429/非 SSE 错原样重抛；且后台分析函数须返回结构化 `{ error }`，不得把传输错塌缩成「模型未选中工具」。
- **Responses API 缺失 `output_item.added` 崩溃**：部分兼容端点会直接发 `response.output_item.done`（`type: 'reasoning'`）而跳过前置 `output_item.added`，令解析器读 `summaryParts` 报 `TypeError`。在 SSE `TransformStream` 中维护 `seenReasoningItems` 集合，对**所有**下游事件（含 `delta` 和 `done`）执行状态机不变量守卫，缺前置 `added` 时先合成注入。
- **空流哨兵掩盖真实提供商错误**：当流内已捕获到真实业务/鉴权错误且产出 0 文本块时，若无条件 `if (empty) throw EMPTY_STREAM` 会丢弃原错误并触发对不可重试 400/401 的无效重试。先检查 `if (capturedProviderError) throw capturedProviderError`；对于明确已知的瞬时服务端浮点溢出 400（如 FP NaN overflow），可精准匹配文本重试，绝不泛重试所有 HTTP 400。
- **多层嵌套 SSE 错误与 `rawFinishReason` 丢失**：
  - 网关常把真实错误序列化成 JSON 字符串藏在 `error.metadata.raw`（或直接发 `{ error, type, code, metadata }` SSE 对象），解析器应做有界递归 `JSON.parse`（深度 <2）并保留结构化 `statusCode`/`type`/`code`/`retryable`，勿在边界过早压成纯字符串。
  - 大上下文（如 1.5M token）下在流结束后 `await withTimeout(result.steps, 5000)` 常超时并吞掉 `rawFinishReason`，留下「正文完整但结束原因空白」盲区。改在流内回调 **`onStepFinish`** 实时记录 `rawFinishReason` 与每步用量，开局写 `unrecorded` 占位，幂等 `finalize()` 覆盖 `onFinish`/`onAbort`/`catch`。
- **「上下文占用」与「累计花费」是两本账**：一次 40 步工具调用的回复发起了 41 次模型请求。最后一步的 usage 只代表**当前上下文大小**（供上下文仪表盘与压缩判断），拿它当账单会少算十倍且漏记中止/报错/重试步；必须区分：每步在 `onStepFinish` 累加计入花费，最后一步单独作为上下文大小（反之，像某些 CLI 的 `result.usage` 返回的是多步累计值，拿它当当前上下文会提前 3 倍误触发压缩，须取最后一次 `assistant` 事件的单次用量！）。
- **推理文本、结构化 JSON 与 Prompt 缓存**：
  - 部分网关按单 token 拆分 `reasoning` part，无条件用 `\n\n` 拼接会让每个词独占一段；短无换行分片（≤32 字符且非标题/加粗开头）直接粘合，长段落才用 `\n\n`。
  - 推理模型的一步结构化 JSON 调用需放宽超时（120s/150s）、从包裹说明文字中提取首个 JSON 对象，并在正文为空但 `reasoningText` 非空时明确报出「仅产出了思考」及 `finishReason`。
  - **Prompt 缓存失效**：系统提示词禁止掺入进程内惰性状态（如 `!!runtimeStore` 是否刚好已初始化），否则跨轮前缀抖动直接打废整个会话的 Prompt 缓存。

## 工具目录泄漏、托管工具与空助手行

- **`activeTools == null` 静默泄漏全量工具目录**：AI SDK 中仅在 `activeTools != null` 时过滤 `tools`。若把 145 个工具全塞进 `tools` 供动态搜索，却在自动选工具返回空数组时让 `activeTools` 为 `undefined`，就会把 145 个工具全发上网线（既烧 token 又撞提供商工具数上限）。把 `{ tools, activeTools }` 绑定在同一构造函数中，并在发送前加运行期不变量守卫（目录 >40 且 `activeTools == null` 时报错并降级至最小安全集）。
- **服务端托管工具（Hosted Tools）触发 `AI_NoSuchToolError`**：OpenAI Responses API 服务端执行的 `image_generation`、`web_search` 等工具会返回客户端未声明的 `tool-call` 与数 MB Base64 `tool-result`。在统一模型工厂挂 `LanguageModelV3Middleware`：对未声明的 `providerExecuted` `tool-call` 同时补齐 `providerExecuted: true` 与 `dynamic: true`；渐进预览块标 `preliminary: true`；对大二进制 `tool-result`（注意该流块自身无 `providerExecuted` 字段，按工具名集识别并用魔数嗅探）外置落盘替换为轻量 URL 引用。
- **空心助手消息（Hollow Assistant）永久锁死会话**：中止、纯推理失败或压缩切分若留下仅含 `step-start`/`reasoning`/空白文本的助手行，严格 OpenAI 兼容端后续每轮都会报 `400 Invalid assistant message: content or tool_calls must be set`。压缩切分须校验保留尾部含真实内容，且在所有出站清洗器最后一道防线自动过滤空心助手行。

## 多模态图片与二进制载荷保真

- **文本模型回放中毒与协议适配**：
  - 仅在工具 `execute()` 检查视觉能力不够——用户切回纯文本模型后，历史里的图片工具结果仍会在下轮经 `toModelOutput` 重放，撑爆 10× 文本上下文并引发 502 锁死。必须在 **`toModelOutput`** 严格门控 `modelCanSeeImages() === true`（未知模型 fail-closed）。
  - 许多 Chat Completions 适配器会把结构化 `tool-result` 图片压平为 JSON 文本或丢弃，导致模型根本「看不见图」；需要工具看图的视觉模型须路由至支持 `function_call_output` 内嵌 `input_image` 的协议（如 Responses `store: false`）。
- **跨平台体积帽、清洗器与出站防毒**：
  - 仅依赖 macOS `sips` 缩放会导致 Linux/Windows 探测失败后宽高成 0、直接放行原始 5K/10MB 大图；所有平台在缩放后须强制平台无关字节上限（如 1.5MB）及双层载荷（发模型缩略图 + 磁盘原图路径）。
  - OpenAI `/images/edits` 的 `multipart/form-data` 传 ≥2 张参考图时必须用 `image[]` 字段（重复裸 `image` 报 `400 duplicate_parameter`），单张保留 `image` 兼顾代理兼容。
  - 工具结果截断/存储清洗器**绝不可仅靠字段名白名单**保护 Base64，也不可对结构化图片对象直接 `JSON.stringify` 切片——按**结构 `type` 鉴别器**同时豁免现行 `'file'` 与历史遗留 `'image-data'`/`'file-data'`/`'image'`/`'audio'`；`toModelOutput` 防御旧库里的字符串形态避免产生 `{ type: 'text', value: undefined }` 触发 `AI_InvalidPromptError`；在 `convertToModelMessages()` 出口加集中 Base64 ASCII 校验器，遇到损坏块降级文本占位并记录精确路径坐标。
