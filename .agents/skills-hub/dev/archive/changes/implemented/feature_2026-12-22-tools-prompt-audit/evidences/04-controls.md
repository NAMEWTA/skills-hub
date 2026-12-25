# 04 执行位置验证

[控制方法](../../../../../../../../skills/tools/tools-prompt-audit/references/controls.md)内的隔离规则已由本机 Codex CLI 0.179.0 匹配。`example-publisher publish sample` 返回 `forbidden`，`preview` 返回空匹配。独立 CODEX_HOME，未执行目标命令。这项结果仅证明匹配器行为。

## 操作和交付边界

- 在[同一隔离项目](03-maintain.md)用 `npm run check` 走包内引用检查。把合法的列约定链接指向包外 README 后退出 1，错误指出技能文件、目标和修复方向。恢复引用后退出 0。重复使用已有检查，没有添加重复规则。
- 用 Node.js 24.21.0 的 `--permission` 只给一个无害临时文件写权限。合法入口写入标记成功，相邻受限路径退出 1，收到 ERR_ACCESS_DENIED 且文件不存在。去掉限制后在同一临时位置可写，已清理测试标记。独立钩子样例验证缺少脚本和超时时分别获得 MODULE_NOT_FOUND、ETIMEDOUT。没有由此推断某个 Agent 在故障时必定拒绝。
- 核对样例工作流仅对 `packages/web/**` 的 PR 触发，格式作业有 `if: false`。仅确认有定义，无法证明检查实际运行。没有远端必需检查或阻止合并的回执，保留原格式约束。

未使用真实发布命令，未改变全局、远端或生产权限。没有实测 Codex 沙箱外命令的端到端拒绝、各宿主的钩子回退或远端合并阻断。对应范围只交验证办法并保留原保护。
