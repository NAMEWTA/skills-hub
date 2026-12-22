# 01 单装工具并限制为用户主动调用

依据[用户修订](../source/request-02.md)、[调用边界](../spec.md#主动调用与编辑范围)与[宿主机制](../research/doctor-and-invocation.md)。无前置票。执行见[本票报告](../evidences/01-ownership.md)。

新建 `skills/tools/tools-prompt-audit/`。用户明确调用时能检查一份指定指令，获取定位、证据、建议和未核实项。普通对话、安装或自动发现不会开始审计。同名能力可以与其他域并存。

## 交付范围

- 新编中文入口、包内方法、案例和 UI 元数据，不移动或修改任何 `dev-*` 资源、触发、分工和采用依据。按[实现调研](../research/openai-and-implementations.md)记录本工具实际采用的来源与适配，无运行时外部依赖。
- Codex 设置 `policy.allow_implicit_invocation: false`。文档说明 Claude Code 的 `skillOverrides` 配置与限制。保持自有 frontmatter 规范。入口先核对用户本次主动执行意图，不以已经加载正文作为许可。
- 按[本仓接入点](../research/repository.md)更新 tools 用法、README、安装器帮助、选择与打包检查。工具导航仅说明主动用法，不增加自动分流。与 doctor 改动协调 `scripts/persistence/` 和 `node scripts/sync-doctor.mjs` 的写入。

## 验收

- [x] 在隔离项目运行 `node <源码根>/install.mjs install --skill tools-prompt-audit`。再测整域与全量。单装无需其他技能。安装时不启动扫描、不创建任务、不写个人宿主配置。
- [x] 主动调用并指定只检查时得到只读结果。仅提及名称、讨论示例、模型升级通知、相似审计请求、纠错和其他技能转交时，不启动扫描、脚本或写入。按实际宿主区分列表可见、正文加载和执行记录。
- [x] 运行 `npm run check`、`node --test tests/cli.test.mjs tests/persistence-initialization.test.mjs tests/tools-doctor.test.mjs` 和 `npm run check:package`。验证工具菜单、导航预算、链接、来源和真实单装范围。检查本次差异不触碰开发域。
