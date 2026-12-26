---
name: tech-llm
description: 接入和迁移大模型提供商、OpenAI 兼容网关、Responses/Chat 协议、本地推理服务（Ollama/llama.cpp/vLLM）、MCP 客户端与模型 SDK。处理工具 JSON Schema 被拒、SDK 升级后辅助调用静默失效、流式解析报错、多模态图片丢失或损坏、本地模型静默截断、推理档位不兼容、用量失真及 MCP OAuth 连接故障。执行器上下文压缩、子任务与审批另按 Agent 运行时处理。
---

# 大模型适配、协议回放与 MCP 接入

从一次真实调用追到最终发出网络的 HTTP 请求体与响应流解析器，严格区分配置意图、解析出的提供商与模型 ID、实际发送端点与响应声明的模型。保留脱敏后的 SDK/适配器版本、调用用途（主对话、摘要、标题、嵌入、工具选择、生图）及字段结构，勿记录 API Key、令牌或用户消息正文。

## 按症状读取专项参考

| 遇到的现象 | 读取参考 | 优先取得的证据 |
| --- | --- | --- |
| Gemini/OpenAI 拒绝工具 Schema 或工具名、AI SDK 升级后后台任务全挂、OpenAI Responses `item_reference` 报错、网关忽略额外参数或拒绝 `cache_control`、本地 Ollama 返回 200 却静默截断 | [提供商协议、Schema 与 SDK 迁移](references/providers-schemas-and-sdk.md) | 真实发出的 HTTP 报文体、头信息、端点路径与 `prompt_tokens` |
| 代理无视 `stream: false` 返回 SSE、Responses 缺 `output_item.added` 崩解析、空流掩盖真实错、多模态图片模型看不见或损坏 Base64 毒死会话、用量少算十倍、推理词逐行折断、Prompt 缓存频失效 | [流式解析、错误归因与多模态](references/streaming-errors-and-multimodal.md) | 原始 SSE 帧、`onStepFinish` 轨迹、多模态出站块与缓存命中率 |
| MCP HTTP 降级 SSE 永不触发、本地 OAuth 回调报 `EADDRINUSE` 或 `invalid_scope`/`invalid_redirect_uri`、重启令牌过期、MCP 图片被压平、LLM 传 `0`/`null` 或错单位被 Zod 拒掉 | [MCP 传输、OAuth 与工具契约](references/mcp-and-oauth.md) | 传输握手序、OAuth 发现/注册往返与工具输入/输出契约样本 |

## 排查与改动原则

1. **看发上网线的真实报文，不信「已合并参数」日志与 HTTP 200**：SDK 字段前缀错误、代理悄悄改流式、本地模型静默砍掉 90% 上下文都不会体现在编译期或状态码 200 上。
2. **协议转换严守提供商边界**：把 Gemini 禁词清洗、OpenAI 严格对象规范、Anthropic 头部合并和 Responses 无状态配置隔离在各自提供商适配器，不把一家严格约束强套给全部模型。
3. **升级 SDK 须盘点全部辅助调用点**：主对话流式通过绝不代表包裹在 `try/catch` 里的标题、摘要、记忆提取与 Git 命名没有因运行期校验静默失败。

## 验收与交接

先用本地模拟服务重放固定协议样本（含中文跨片、交错并行工具、断流、畸形 SSE、超窗截断与多模态回放），再按授权在目标模型跑最小实测，两者分别报告。交回调用点覆盖表、协议差异、确切失败阶段与未实测的提供商能力。本技能不新建独立技术资料目录。
