# 一次请求如何穿过入口、业务处理与落盘

- 节点：request-flow
- 深度：L1
- 关联：先修 | overview | 先理解服务边界与核心抽象，再追踪端到端链路
- 关联：依赖 | storage-engine | 状态持久化与事务边界由存储层承担
- 关联：对照 | retry-policy | 失败路径的重试语义与正常写入路径相互制约
- 来源：app | git | 0123456789abcdef0123456789abcdef01234567
- 锚点：app | file | src/http/orders.mjs | handleCreateOrder
- 锚点：app | file | src/domain/order-service.mjs | createOrder、validateQuota
- 锚点：app | dir | src/domain | 关注新增领域规则与状态流转
- 边界：仅基于上述提交静态核对同步下单路径，不包含批量导入与对账任务

## 正文

> 组合前提：提交本样例前，目标范围须已声明根 `overview` 及 `request-flow`、`storage-engine`、`retry-policy`。

### 解决什么问题与设计取舍（Why）

下单入口把参数校验、额度检查和持久化拆成两段，避免把协议解析耦合进核心业务规则。代价是错误码需要在入口层统一映射一次；如果系统只有一个内部调用方且规则极少，直接单层处理会更简单，但在多入口场景下拆层能保证同一套业务不变量不被绕过。

### 端到端业务流与数据流（How）

1. **入口解析**（`src/http/orders.mjs` 的 `handleCreateOrder`）：读取请求体与幂等键，构造标准化命令对象；缺少幂等键直接返回 400，不进入领域层。
2. **领域校验与状态计算**（`src/domain/order-service.mjs` 的 `createOrder`）：调用 `validateQuota` 核对可用额度与状态前置条件，生成待写入的订单记录与领域事件。
3. **落盘提交**：在同一事务内写入订单与事件记录；只有事务提交成功后才向调用方返回 201。

### 边界与最小反例

如果调用方在请求超时后使用**新的**幂等键重试，入口层会将其视为新请求，可能产生重复订单。幂等保护依赖调用方在重试期间保持幂等键稳定，而非依靠短时间内的请求体去重。

### 待探索边（Frontier）

- **纵向深挖**：`storage-engine` 如何在并发扣减下避免超卖？
- **横向拓展**：事务提交成功但下游通知超时时，`retry-policy` 如何接管补偿？
