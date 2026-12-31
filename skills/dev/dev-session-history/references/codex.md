# Codex 会话

默认 `~/.codex/sessions/YYYY/MM/DD/rollout-*.jsonl`，归档在 `~/.codex/archived_sessions/`；设置 `CODEX_HOME` 时两者相对该根。原生保存可能有压缩或不同存储模式，日期目录用于缩小搜索起点。

已有 App Server 时用 `thread/list` 指定实际 `cwd` 并处理分页；仅在范围需要时查归档。支持时传 `useStateDbOnly: true` 避免扫描修补索引。接口须在返回前按项目筛选。缺索引时，只能使用已证实归属的具体文件，不能列举日期目录、归档根或批读文件头筛选项目。核对线程身份后再用 `thread/read` 读取所需历史。核实事件时先读 `session_meta` 的 `payload.id` 与 `payload.cwd`；按实际接口区别 thread ID 和 session ID，不能由文件名或预览文字推定。
