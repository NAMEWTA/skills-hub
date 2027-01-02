# agents 配置态与运行态职责边界收口总验收

对照 [spec.md](spec.md) 与 [01 验收报告](evidences/01-boundary-cleanup.md)，已完成 `agents-team-setup` 与 `agents-dispatch` 职责边界收口、文档更新、自用副本同步以及 `0.1.108` 打包前全套本地验收。

- 静态与材料门禁（`npm run check`）、入口预算、受影响专项测试（86 通过 / 4 跳过）、状态图回放（33 TLC + 10 Lean）与真包检查（`npm run check:package`，`0.1.108`，95 技能、3 条提示词、2,731 分发文件）全部退出 `0`。
- Windows 本机无符号链接创建权限，`.claude/skills/` 兼容链接将随 `v0.1.108` 推送由三平台 CI 工作流复验。
