# 按需复查会话

已有材料足够时跳过。需要历史证据时，可先用[索引工具](../scripts/session-index.mjs)按主题或会话 ID 找线索。只有原话或工具事件能说明问题时，才用 `dev-session-history` 核对本项目的相关片段。查到依据即停，不因复盘或归档遍历全部会话。

在项目根使用 Node.js 22.14+。以下命令中，`snapshot` 是会话列举工具 `--json` 输出的本次相关清单，每次只传同一工作区和宿主的候选。

```sh
tool=.agents/skills/dev-reflect/scripts/session-index.mjs
node "$tool" show --query 导入 --limit 5
printf '%s' "$snapshot" | node "$tool" next
printf '%s' "$snapshot" | node "$tool" record --id SESSION_ID --event LAST_EVENT --summary "导入失败整批拒绝"
```

- `show` 查已有摘要，`next` 只列清单中新出现或版本变化的会话。两者默认返回 10 条，可用 `--limit` 调整，或用 `--id` 定位单条。摘要只作线索。
- 若任务需要总结整个会话，先核实上次位置、原内容前缀和分支。截断、改写或无法确认连续时重新核对。完成后才用 `record` 记最后事件或行号和单行脱敏摘要。仅查片段或中途停止时不标完成。重做同一版本加 `--revisit`，遇到旧版本或写锁冲突先重新核实。
- 首次保存前确认 `temp/skills-hub/dev/dev-reflect/sessions.tsv` 已被 Git 忽略且未受跟踪。每个宿主的每个会话只保留最新记录，编号递增，保存不设行数上限。只在本机本工作区使用，不复制原文或秘密。索引损坏或归属不符时保留原件并报告。
