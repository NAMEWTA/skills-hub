# 02 盘点项目规则和实际使用范围

[对应任务](../tasks/02-inventory.md) · 2026-12-22 · Windows，Node.js 24.21.0

`node skills/tools/tools-prompt-audit/scripts/inspect.mjs --help` 返回 0。脚本只用 Node.js 内置模块，参数与示例见[识别作用范围](../../../../../../../../skills/tools/tools-prompt-audit/references/discovery.md)。

`node --test tests/tools-prompt-audit.test.mjs` 的 5 项测试全部通过。每次调用在临时项目中核对盘点前后目录项、文件字节和链接目标。安装器只用于建立单装样例。

- 从根和包目录分别启动，核对同层覆盖、Claude 导入、Copilot 条件位置、Gemini 自定义文件名、Antigravity 触发字段、Grok 兼容规则及 CI 命令位置。输出标记为静态候选。
- 自编、安装与独立同文文件分别计数，同目标的兼容目录链接保留访问路径。越界、循环、损坏、硬链接和嵌套仓库均报告缺口。排除来源材料、独立上游包和历史目录，保留普通 `team-skills/`。测试监测脚本打开文件的操作，敏感样例、会话内容及钩子正文没有被打开，恶意示例没有生成文件。
- 限定目录和重复范围时不扩大读取，缺少引用目标只记未解。拒绝越界参数和链接祖先，退出 1。遇到损坏清单、异常配置、超大文件或超过 10000 条文本线索时保留已盘点候选，退出 2。完整结果退出 0。
- 真实执行 `node install.mjs install --skill tools-prompt-audit` 后，独立安装的脚本与源文件字节相同并可执行。Windows 因 EPERM 跳过安装器创建的符号链接，已核对警告和本体。另用真实目录联接验证别名。

未扫描实际工作区，未启动模型客户端、工作流或项目钩子。只核对受支持的静态线索，无法由此断言宿主加载结果、配置生效或命令执行成功。未在 Node.js 22.14 和其他平台复跑。
