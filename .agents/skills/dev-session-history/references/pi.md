# Pi 会话

默认 `~/.pi/agent/sessions/--<encoded-cwd>--/<timestamp>_<session-id>.jsonl`。例如 Windows 路径 `D:\Document\code\example` 可编码成 `--D--Document-code-example--`；按实际 `--session-dir`、`PI_CODING_AGENT_SESSION_DIR` 或设置中的 `sessionDir` 确定覆盖后的路径。

已有 SDK 时用 `SessionManager.list(cwd, sessionDir)` 按项目获取候选。若接口会打开消息或枚举共享目录，列文件改用已有的项目映射。读取文件时先核对 `type: "session"` 文件头的 `id`、`cwd`、`timestamp` 与 `version`。后续条目由 `id`/`parentId` 组织为树；确认使用中的叶节点后按祖先链读取。仅找到旧分支，或无法证实当前叶节点时，明确标出可能分支或读取范围。
