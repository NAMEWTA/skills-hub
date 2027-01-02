# 阶段消息 Schema（Stage Message Schema）

代理通过 `noodle event emit --session $NOODLE_SESSION_ID stage_message --payload '<json>'` 发出。

```json
{
  "message": "string — 给调度器的自然语言内容",
  "blocking": "boolean — 为 true 时调度器必须先决策，阶段才可继续推进。省略或为 null 等同于 true"
}
```

## 阻断行为

- **`blocking: true`（或省略）**——主循环将消息转发给调度器，**不会**自动推进阶段。调度器必须发出控制命令（推进、加阶段等），流水线才会继续。
- **`blocking: false`**——主循环自动推进阶段，同时将消息转发给调度器供参考。调度器能看到它，但无需采取动作。

## 示例

质量接受：
```json
{ "message": "All checks pass. Tests green, scope clean.", "blocking": false }
```

质量拒收：
```json
{ "message": "Rejected: 3 high issues. [1] Missing test for edge case in handleCompletion. [2] Scope violation: modified cook_merge.go outside plan phase scope. [3] Error message uses expectation form.", "blocking": true }
```

执行完成：
```json
{ "message": "Implementation complete. 3 files changed, 2 new tests added. Ready for review.", "blocking": true }
```
