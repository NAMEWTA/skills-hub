# 提供商协议、JSON Schema 与 SDK 迁移陷阱

## 工具 JSON Schema 与命名校验

- **Gemini `functionDeclarations` 拒绝 30+ 标准关键字**：Gemini 仅接受 JSON Schema 极小子集（`type`、`properties`、`required`、`enum`、`description`、`items`），遇到 `$schema`、`$id`、`$ref`、`definitions`、`$defs`、`propertyNames`、`additionalProperties`、`minimum`/`maximum`/`exclusive*`/`multipleOf`、`minLength`/`maxLength`/`pattern`、`minItems`/`maxItems`/`uniqueItems`/`additionalItems`、`minProperties`/`maxProperties`、`if`/`then`/`else`/`not`/`contains`/`const`、`contentMediaType`/`contentEncoding`、`examples`/`default`/`deprecated`/`readOnly`/`writeOnly` 均会报错；且模型名在 URL 路径中，JSON 体里放 `"model"` 会报 `invalid argument`；`@ai-sdk/google` 在调用 `customFetch` 前已拼死 URL，非标代理须重写 URL 或用原生 `fetch`。递归清洗所有嵌套 `properties`/`items` 并在提供商边界做转换。
- **OpenAI 严格对象要求与只读 Getter**：对全可选参数调用 `zodSchema(z.object({ a: z.string().optional() }))` 会省略 `required` 数组，严格模型/Responses API 要求每个 `type: 'object'` 节点（含嵌套 `properties`、`items`、`anyOf`/`oneOf`/`allOf`）必含 `properties: {}` 与 `required: []`。且 `zodSchema().jsonSchema` 是**只读 getter**，直接赋值静默失败或报错，修改须用 `Object.defineProperty(..., 'jsonSchema', { value, writable: true, configurable: true })`。
- **工具名字符集与 Schema 鸭子类型**：OpenAI/Anthropic/Gemini 均强制工具名满足 `^[a-zA-Z0-9_-]+$`（拒 `.`、`/`、空格）。集中由单一函数对**服务前缀和工具名两边**同时清洗并维护双向原名映射；插件若传普通 JSON Schema 而非 Zod 对象，直接喂 `zodSchema()` 会崩 `typeName`，先鸭子类型判断 `'_zod' in s || typeof s._def?.typeName === 'string'` 再分流 `jsonSchema()`。

## OpenAI 兼容网关、Responses API 与认证头

- **「OpenAI 兼容」绝非零差异**：
  - 无状态代理或中转站上使用 OpenAI Responses API 须显式设 `store: false` 与 `include: ['reasoning.encrypted_content']`（否则默认 `store: true` 会发 `item_reference` `msg_xxx`，且 `store: false` 不带 `include` 会丢多轮推理链）。
  - 若历史数据已带失效的 `msg_xxx` `item_reference` 报错，**切勿删整个对话历史**，也不要拿整段含请求体的格式化日志做子串匹配（任何含 `msg_` 字样的 404 都会误杀）；只匹配首行错误文本，剥离消息 `providerMetadata.*.itemId` 后单次重试（配 60s 冷却）。
  - 严格 OpenAI 兼容网关会以 `400 Extra inputs are not permitted` 拒绝透传的 Anthropic `cache_control` 字段；Chat Completions 网关也会拒收 Responses 专有字段。
  - `@ai-sdk/openai-compatible` 仅读取挂在**自身提供商名称前缀**下的 `providerOptions`，挂在 `"openai"` 下会被静默忽略；务必抓取真实出站 HTTP 体核对。
  - 同一代理下不同模型族可能分走 `/responses` 与 `/chat/completions`，且数据库中旧缓存的 `apiFormat: 'openai-chat'` 升级后需按模型族自动纠偏；切忌对 `type === 'openai'` 但 `baseURL` 非官方域名的配置硬编码自动选择 `gpt-4o-mini`，须限定在 `OFFICIAL_HOSTS` 外仅取服务声明的模型交集。
- **自定义 OAuth/Bearer `fetch` 头部陷阱**：
  - `@ai-sdk/anthropic` 等 SDK 会自动注入 `x-api-key`（即使 `apiKey: ''`），与 `Authorization: Bearer` 冲突——每次请求内须先 `headers.delete('x-api-key')` 再设 `Authorization`。
  - 不要在建客户端闭包外读一次 `accessToken`（刷新后永远发旧令牌），在每次 `fetch` 内实时获取最新令牌。
  - 追加 `anthropic-beta` 时不可直接 `headers.set` 覆盖 SDK 已有标志（如流式工具 `fine-grained-tool-streaming`、交错思考），须拆分逗号、去重合并再回写。
- **推理档位与 `/models` 能力提示**：保留网关 `/models` 返回的能力字段（`supported_reasoning_levels`、`context_window`、`max_output_tokens`）叠加到静态目录之上（缺省/`false` 不得反向剥夺已知能力）；对严格枚举模型（如仅受 `['low', 'high', 'max']` 拒 `'medium'` 返回 400），自动向上贴合至最近支持档位。

## 本地推理服务（Ollama / llama.cpp / vLLM / LM Studio）

- **HTTP 200 静默砍掉上下文**：显存 <24GB 时 Ollama 默认仅以 **4,096 token** 加载模型。通过 `/v1/chat/completions` 发送 17k token 请求时，Ollama 返回 **HTTP 200** 却静默截断到只剩最后几十 token（`/v1/responses` 则明确拒收），答案看似通顺实则完全没读提示词！
- **正确做法**：
  - 探测本地服务身份；对 Ollama 核对当前加载窗口，放不下时改走原生 `/api/chat` 显式传足够 `num_ctx`（不超过模型上限与本机内存）并设 **`truncate: false`**，把静默截断变成显式可捕获的超窗错误。
  - 保持已加载模型的 `num_ctx` 不被后续短请求（如标题生成）回退成小窗口触发反复重载。
  - 对比响应 `prompt_tokens` 与实发估算，不把 HTTP 200 当作「完整已读」证明。
  - 本地模型整段 prefill 完成前毫无输出，远端服务的 60s 首字节/空闲超时会反复掐断，须为本地推理显著放宽首响与静默上限（尊重用户自定义超时）。

## Vercel AI SDK 跨大版本升级检查清单（v4 → v5 / v6 / v7）

升级主版本时编译通过**不代表**运行正确，逐项核查所有调用点（含 `try/catch` 里的辅助调用）：
1. **工具分片类型**：v5+ 由 `'tool-invocation'` 变为 `'tool-<Name>'` 与 `'dynamic-tool'`，检测逻辑与 token 估算不能再写 `part.type === 'tool-invocation'` 或 `type.includes('result')`。
2. **步骤结果字段**：`StepResult.toolResults[i]` 的载荷字段是 `.output` 不是 `.result`（严禁 `(r: any)` 掩盖）。
3. **多模态工具输出钩子**：v6 静默忽略旧 `experimental_toToolResultContent`（零报错！），必须迁到 `toModelOutput`。
4. **自定义提供商契约**：v6+ 需要 `LanguageModelV3`（`specificationVersion: 'v3'`、嵌套 `finishReason: { unified, raw }` 与嵌套 `usage`）。
5. **v7 运行期强制校验与重命名**：`messages` 数组含 `{ role: 'system' }` 会抛运行期 `InvalidPromptError`（TS 编译不拦！静态提示词移入 `instructions`，动态上下文并入最后 `user` 消息，仅透传代理开 `allowSystemInMessages: true`）；`result.response` 在 v7 仅含**最后一步**消息，多步续写必须读 `result.responseMessages`；`usage` 迁至 `inputTokenDetails.cacheReadTokens` / `outputTokenDetails.reasoningTokens`；同步清理已过期的 `patches/*.patch` 防 CI 安装硬失败。
