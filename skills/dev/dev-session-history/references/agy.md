# Antigravity CLI（agy）会话

默认 `~/.gemini/antigravity-cli/brain/<conversation-id>/.system_generated/logs/transcript.jsonl`，核实事件时检查同目录的 `transcript_full.jsonl`（如存在）。优先使用已有 Hook 的 `transcriptPath`、`conversationId`、`workspacePaths` 或状态栏的 `transcript_path`、`conversation_id`、`cwd`、`workspace`。按实际数据根定位。只有在来源已限定到本项目时才可核对 `history.jsonl` 中的 `conversationId` 与 `workspace`，参考 `cache/last_conversations.json` 的工作区映射，禁止在共享根使用 `agy conversations list --limit 0` 列出所有项目。

核对完整会话 ID、实际工作区及记录所属主机；列表、缓存和目录名仅作候选线索，不独立证明归属。按实际版本的 `step_index`、`type`、`source`、`created_at`、`content`、`tool_calls` 区分消息、调用和结果；用户消息可能包在 `<USER_REQUEST>` 中。对照两份 transcript 的有效事件范围，注意 checkpoint 可能截断或重写文件，两者均不保证完整，缺失或无法核验时注明。只读，不启动或恢复会话，不执行清理、压缩，不解析未公开结构的会话数据库。同一会话按本次覆盖的原件记一条，两个文件都参与时核对覆盖范围和各自的最终事件。
