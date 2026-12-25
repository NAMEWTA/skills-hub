# Google 与 Grok 的项目指令在哪里生效

2026-12-22 核对官方文档与 Gemini CLI 发布源码。问题是哪些文字可以离开常驻上下文，哪些控制能在工具调用之前阻止操作。本次未安装或启动这些客户端。下列检查入口供后续隔离验证使用。

## 先区分产品和指令用途

Google 于 2026-06-18 将个人免费、Google AI Pro 和 Ultra 用户的终端体验转向 Antigravity CLI。旧项目仍可能使用 Gemini CLI。审计应区分 `gemini`、`agy` 和实际版本，不能由模型名称推断宿主。[Google 停用范围](https://developers.google.com/gemini-code-assist/docs/deprecations/code-assist-individuals) · [两种 CLI 的迁移差异](https://antigravity.google/docs/cli/gcli-migration/)

Google 把常驻约定、按任务加载的技能和本次请求分开。Grok Build 的 Agents Window 指南建议由 linter 负责通用风格，规则里留下项目特有的命令。由此建议删去常驻入口的通用解题脚本，把确有复用价值的步骤留在技能中。技能本身的必要顺序、判断与失败处理仍需保留。[Google 指令分层](https://antigravity.google/docs/learn/prompting/) · [Grok Build 定制指南](https://docs.grok.com/build/agents-window/learn/customizing-agents)

## Gemini CLI

- 默认上下文文件为 `GEMINI.md`。`context.fileName` 可配置其他名称。工具访问目录时还可能触发补充加载。项目技能同名时，`.agents/skills/` 优先于 `.gemini/skills/`。可在访问目标目录前后对照 `/memory show` 和 `/skills list`。[上下文](https://geminicli.com/docs/cli/gemini-md/) · [技能发现](https://geminicli.com/docs/cli/skills/)
- **工作区策略文件可能完全无效。** `v0.74.1` 将 `disableWorkspacePolicies` 设为 `true`，即使项目受信，默认也不自动加载项目的 `.gemini/policies/*.toml`。用户、管理员及显式传入的策略需另查。用 `/policies list` 检查当前模式的有效规则。项目 `.gemini/settings.json` 的 `BeforeTool` 可拒绝调用，`AfterTool` 隐藏返回值不能撤回操作。[发布版源码](https://github.com/google-gemini/gemini-cli/blob/v0.74.1/packages/cli/src/config/policy.ts#L38-L108) · [策略引擎](https://geminicli.com/docs/reference/policy-engine/) · [命令](https://geminicli.com/docs/reference/commands/) · [钩子配置](https://geminicli.com/docs/hooks/) · [钩子时机](https://geminicli.com/docs/hooks/reference/)

## Antigravity CLI

- 默认从启动目录及添加的工作区向上读到仓库根，合并 `AGENTS.md`、`GEMINI.md` 及适用规则。只在仓库根启动时，读取子目录的代码不会自动加载该子目录的 `AGENTS.md`。模块化 `.agents/rules/*.md` 缺少有效 `trigger` 会被忽略。用 `/skills` 和 `/hooks` 对照发现结果。[发现范围](https://antigravity.google/docs/customization-discovery/) · [规则触发与上下文限制](https://antigravity.google/docs/rules/)
- 权限按 `deny > ask > allow` 判定。Windows 命令在 `v1.5.8+` 默认匹配整行，不能照搬 POSIX 前缀假设。项目 `.agents/hooks.json` 的普通 `PreToolUse` 需退出码 0 并返回有效的拒绝决定。执行失败或超时默认放行，企业强制钩子例外。[权限与平台差异](https://antigravity.google/docs/permissions/?tab=cli) · [钩子失败语义](https://antigravity.google/docs/hooks/)

## Grok Build Terminal UI

- `grok --version` 可区分新 CLI 2.x 与旧版。终端按仓库根到当前目录的顺序加载项目规则，兼读 `AGENTS.md`、`CLAUDE.md` 和 `.grok/rules/`。直接放在 `.claude/rules/` 或 `.cursor/rules/` 的普通 `.md` 会剥离 frontmatter 后常驻，原来的路径条件可能丢失。项目技能先查 `.grok/skills/` 和兼容来源，用 `grok inspect --json` 核对实际发现项。[版本识别](https://docs.grok.com/build/whats-new) · [终端规则，2026-12-18](https://docs.grok.com/build/features/project-rules) · [检查命令](https://docs.grok.com/build/cli/reference)
- 技能的 `allowed-tools` 不授予也不限制权限。项目 `.grok/config.toml` 支持权限规则，`deny` 优先于 `allow`。项目钩子需要信任，普通 `PreToolUse` 超时或崩溃默认放行，可用 `failClosed` 改变这一点。[技能字段](https://docs.grok.com/build/features/skills-plugins-marketplaces) · [配置范围](https://docs.grok.com/build/settings) · [权限](https://docs.grok.com/build/features/permissions) · [钩子，2026-12-08](https://docs.grok.com/build/features/hooks)

## 对审计设计的影响

建议分别记录文件存在、被当前宿主加载、在目标场景实际阻断的证据。用隔离项目的无害操作验证允许、拒绝和钩子异常三种结果，并检查拒绝时没有产生副作用。缺少运行条件时保留原限制和理由，标明未验证项。审计不应为验证而信任陌生项目、执行仓库自带钩子或改写用户全局配置。
