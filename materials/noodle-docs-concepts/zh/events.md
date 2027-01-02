# 事件（Events）

事件是 Noodle 主循环追踪发生过什么、以及外部系统向 Noodle 注入信息的机制。调度器结合近期事件与待办状态决定如何响应。

Noodle 自动发出内部事件（阶段完成、订单失败、合并冲突）。你也可以从 CI 流水线、部署脚本、监控工具或任何系统注入自定义事件。

## 发出事件

用 CLI 向 Noodle 主循环发送事件：

```bash
noodle event emit <type> [--payload <json>]
```

类型可以是任意字符串；payload 是携带相关上下文的可选 JSON。

```bash
# CI 流水线失败
noodle event emit ci.failed --payload '{"build_url": "https://ci.example.com/123", "reason": "tests failed"}'

# 部署完成
noodle event emit deploy.completed --payload '{"env": "prod", "version": "v1.2.3"}'

# 检测到不稳定测试
noodle event emit test.flaky --payload '{"test": "test_login_timeout", "failures": 3}'
```

事件会追加写入 `.noodle/loop-events.ndjson`。下次 Noodle 构建 mise 时，近期事件会出现在 `recent_events` 数组中供调度器读取。

## 内部事件

主循环自动发出以下事件：

| 事件类型 | 触发时机 |
| --- | --- |
| `stage.completed` | 某个阶段成功完成 |
| `stage.failed` | 某个阶段失败 |
| `order.completed` | 订单所有阶段均已完成 |
| `order.failed` | 订单终态失败 |
| `merge.conflict` | 工作树合并遇到冲突 |
| `order.dropped` | 订单被移除（任务类型不再注册） |
| `order.requeued` | 失败订单被重置并重新入队尝试 |
| `registry.rebuilt` | 技能注册表发生变化（技能增删） |

## 调度器如何使用事件

事件作为上下文进入 mise，而不是死板的命令。调度器阅读事件后自行判断：

- `stage.failed` 之后：是需要派调试订单，还是换思路重试？
- `order.completed` 之后：是否有后续工作或刚解除阻塞的相关项？
- `merge.conflict` 之后：避免立即重排，可能需要人工介入。
- 收到自定义 `ci.failed` 之后：是否应安排调查订单？

这里没有机械触发匹配。调度器本身就是一个代理：它读事件、读你的 `schedule` 技能指导，然后做决定。你可以在 `schedule` 技能里补充说明，引导它如何应对特定事件类型。

## 会话事件

事件也可以定向发给某个具体的代理会话：

```bash
noodle event emit stage_message --session <session_id> --payload '{"message": "Implementation complete"}'
```

会话事件写入 `.noodle/sessions/<session_id>/events.ndjson` 而非主循环事件日志，用于运行中代理与主循环之间的通信。

## 保留策略

主循环事件日志保留最近 200 条记录。mise 简报包含自上次调度以来最多 50 条事件，更早的事件会被自动裁剪。
