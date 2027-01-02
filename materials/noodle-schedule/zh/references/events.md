# 事件类型

## 内部事件

由主循环自动发出。V2 后端使用规范化的事件类型：

| 事件类型 | 含义 |
|------------|---------|
| `stage_completed` | 某个阶段成功完成（包含订单 ID、阶段索引） |
| `stage_failed` | 某个阶段失败（包含原因） |
| `order_completed` | 订单中的所有阶段均已完成——该订单结束 |
| `order_failed` | 订单终态失败 |
| `merge_failed` | 合并失败（包含错误原因） |
| `order.dropped` | 因对应任务类型不再注册，订单已被移除 |
| `order.requeued` | 失败订单已重置并重新入队以待再次尝试 |
| `registry.rebuilt` | 技能注册表已重建（技能有新增或移除） |

## 外部事件

用户可通过 `noodle event emit <type> [payload]` 注入自定义事件。这些事件可以是任意类型，如 `ci.failed`、`deploy.completed`、`test.flaky` 等。你不可能预先知道每一种类型——请结合上下文与摘要字符串来理解它们。
