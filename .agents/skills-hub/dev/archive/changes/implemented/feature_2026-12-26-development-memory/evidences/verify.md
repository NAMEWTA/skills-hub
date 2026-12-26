# verify 验收

[集成验收](../tasks/verify.md)在 Windows、Node.js 24.21.0、npm 12.0.2 运行。首次全量发现旧版学习导航用例按新版模板换词模拟旧版，触发人工内容保护。改用 v0.1.78 的真实发布字节，保留了带人工内容的反例，未放宽程序的保护条件。已把该经验和单独安装的版本缺失写入本仓现有错误知识。

- `npm run check:full` 复验 794 项，765 通过、29 跳过、0 失败。有限状态示例的故障注入和恢复通过。跳过项涉及平台、符号链接、可执行位和可选工具。
- `npm run check:package` 实际压缩包安装、资源比对和重装通过。103 个技能、2640 个分发文件。Windows EPERM 跳过全部 103 个 Claude 兼容符号链接。技能本体已核对，当前环境未证明通过这些链接发现或运行技能。
- `git diff --check` 和知识检查通过。日志在本机 `temp/skills-hub/dev/2026-12-26-development-memory/integration/`，不随 Git 发布。
