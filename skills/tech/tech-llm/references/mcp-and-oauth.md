# MCP 传输、OAuth 认证与工具参数契约

## MCP 传输降级与连接生命周期

- **`StreamableHTTPClientTransport` 构造不发网络请求**：`new StreamableHTTPClientTransport(url, opts)` 是纯同步构造函数，绝不会抛出网络异常。真正握手发生在 `await client.connect(transport)`。把 `try/catch` 只包在构造函数外会让 SSE 降级永远成为死代码。
  - **正确做法**：把 `await httpClient.connect(httpTransport)` 包入 `try/catch`；失败先 `await httpClient.close().catch(() => {})` 清理，再用**全新 `Client` 实例**连接 `SSEClientTransport`。
- **MCP 多模态内容不要压平为纯文本**：`result.content.filter(c => c.type === 'text').map(c => c.text).join('\n')` 会静默丢掉 Playwright、截屏、音频等 MCP 工具返回的 `image`、`audio` 与 `resource` blob 分块。`execute()` 须返回完整结构化结果，在 `toModelOutput()` 将 `text`、`image`、`audio`/`resource.blob` 完整映射到模型多模态块，并保证外层清洗器与存储截断不切坏 `.data`/`.blob`。
- **异构 MCP 搜索结果容错**：部分 MCP 搜索工具只返回纯文本摘要而非结构化链接列表，不要硬造 `{ url: "" }` 空链接占位符流入前端，须按格式解析并在无有效 `http(s)` URL 时省略来源链接。

## MCP OAuth 认证与令牌管理

- **`invalid_scope` 陷阱**：不少 MCP OAuth 服务端拒绝 `offline_access`，甚至拒绝自己在 `.well-known/oauth-authorization-server` 里宣告的 scope（若不传 `scope`，MCP SDK 会自动请求元数据里的全部 scope）。调用 `auth(provider, { serverUrl, scope: '' })` 显式传空 `scope` 并避免盲加 `offline_access`。
- **动态客户端注册（DCR）+ 随机本地端口触发 `invalid_redirect_uri`**：DCR 会把初次认证用的 `http://127.0.0.1:<port>/callback` 绑死到客户端 ID；重连/重新授权若换了临时端口，服务端即拒 `invalid_redirect_uri`。捕获该错误时调用 `await provider.invalidateCredentials('client')` 清掉旧客户端注册信息并自动重试一次。
- **本地 OAuth 回调服务器端口释放与幂等结算**：浏览器完成 OAuth 跳转后会保持 HTTP/1.1 `keep-alive` 连接，单调 `http.Server.close()` 不会释放端口，导致紧接下次授权报 `EADDRINUSE`。须追踪全部 `net.Socket` 在清理时显式 `socket.destroy()`；请求、超时、错误、拉起浏览器失败多路竞争统一经单次幂等 `safeResolve` 结算。
- **启动主动续期与统一存储键**：不能等到发请求撞 HTTP 401 才刷新令牌（离线过期后应用重启显示断连）；启动时对 `expiresAt - now <= 300s` 且有 `refreshToken` 的连接主动刷新；全链路使用单一规范键存取令牌（避免 `pending:URL` / `url:URL` / `serverName` 多键失配），并直接消费 `await startAuth()` 返回值而不单靠异步旁路事件。

## 面向大模型的工具参数契约设计

- **把单位写进参数名，并在入口统一归一化**：大模型经常忽略描述文案里的「单位为毫秒」而给 `timeout` 传秒数（如 `30` 或 `700`）；单靠启发式猜大小在边界值（如 `700`）必错，且外层超时包装器仍可能读未归一化的原始输入。参数名直接编码单位（如 `timeout_ms`），在唯一入口归一化后再供外层守卫与执行体共用。
- **宽松接纳 LLM 的「空值哨兵」**：大模型对可选数字/字符串字段常输出 `0`、`null` 或 `""` 表示「不传」，若在 Zod Schema 上写 `.positive()` 或 `.min(1)` 会在进入处理函数前就被拦下并返回 `isError: true`（界面常显示为已完成的工具调用）。对可选参数去掉 Zod 严格下界，在处理器入口统一将 `<= 0` / `""` 归一化为 `undefined` 或默认值。
- **外部协议演进向前兼容**：校验持续演进的外部 API/MCP 负载时，封闭的 `z.union([...])` 一遇上游新增条目类型即整包失败；保留兜底分支 `z.object({ type: z.string() }).passthrough()` 防止向前破坏。
- **说明代价而不留危险逃生舱**：工具描述应明确点出高昂的持续上下文代价（如把大图读进上下文 vs 零上下文展示通道）；对确实禁止模型触发的高危动作（如抢焦点抬窗），直接从 `tools/list` 移除，不要只靠提示词写「尽量少用」。
