# 下单与重试链路演进复核

- 类型：演进复核
- 核对：request-flow | app | 0123456789abcdef0123456789abcdef01234567 | fedcba9876543210fedcba9876543210fedcba98 | 迁址
- 迁址：request-flow | app | src/http/orders.mjs | src/api/orders-handler.mjs | handleCreateOrder
- 核对：retry-policy | app | 0123456789abcdef0123456789abcdef01234567 | fedcba9876543210fedcba9876543210fedcba98 | 待查

## 正文

> 组合前提：提交本样例前，`request-flow` 与 `retry-policy` 须均已以 `app` 的旧基线 `0123456789abcdef0123456789abcdef01234567` 发布过节点稿。

### 变更核实

运行 `drift` 对比旧基线与新提交，共命中两个节点：

1. `request-flow`：`src/http/orders.mjs` 已重命名为 `src/api/orders-handler.mjs`。核对 `handleCreateOrder` 签名、参数校验、幂等键检查与事务提交顺序，均未改变行为契约，因此仅更新锚点路径并推进基线，保留原有掌握度（注：`request-flow.md` 正文沿用初版路径描述，最新有效路径以该页顶部的「事实基线与锚点」表为准）。
2. `retry-policy`：重试退避策略文件存在多处改动，本轮暂未完成边界与失败恢复测试核对，先标记为 `待查` 并保留原基线，下一轮从原基线继续核实。
