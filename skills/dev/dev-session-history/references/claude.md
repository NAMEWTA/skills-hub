# Claude Code 会话

默认 `~/.claude/projects/<encoded-cwd>/<session-id>.jsonl`。设置 `CLAUDE_CONFIG_DIR` 时使用其 `projects/`；支持的版本可通过 `CLAUDE_CODE_PROJECT_DIR_NAME` 指定目录名。例如 `/Users/you/proj` 编成 `-Users-you-proj`，非字母数字字符转换成 `-`；长路径可能截断并附散列。子代理候选在对应 `<session-id>/subagents/`，只在明确需要时查询。编码相同也可能是不同项目。先取得当前工作区的可信映射，列文件时只取元数据。

已有 Agent SDK 时优先 `listSessions({dir, includeWorktrees})`，给 `dir`，按范围显式设置 `includeWorktrees`。如果列表能力会打开消息，列举时只用已限定项目的文件映射。核实事件时使用 `getSessionMessages(sessionId, {dir, limit, offset})` 读取相应版本公开的消息范围；需要具体工具轨迹时按实际可得记录核验。文件方式核对有效记录的 `sessionId`、`cwd` 和 `type`，不能把辅助元数据或不同项目的记录当成对话。
