# 01 通用方法与案例边界

[任务](../tasks/01-neutral-methods.md) · [核查口径](../analysis.md#怎样复算文字基线)

## 处理结果

对照 `v0.1.105`，从原 29 份正文及入口直达的功能图教学页检查默认阅读路径。通用指令中不再指定交易对象、支付 SDK、用户表、固定批次行号、财务决定、项目服务栈、假想命令或端口。保留真实依赖参数、公开协议、拒绝与恢复条件、授权沙箱以及禁止真实扣款或通知等安全限制。涉及用户给出的真实领域条件时沿用原契约。

完整旧案例可在 [v0.1.105 原文](https://github.com/NAMEWTA/skills-hub/tree/v0.1.105/skills)回查，包括[行为测试](https://github.com/NAMEWTA/skills-hub/blob/v0.1.105/skills/dev/dev-tdd/references/behavior-tests.md)、[任务交接](https://github.com/NAMEWTA/skills-hub/blob/v0.1.105/skills/dev/dev-plan/references/task-examples.md)、[简报](https://github.com/NAMEWTA/skills-hub/blob/v0.1.105/skills/dev/dev-spec/references/implementation-brief.md)及[功能图索引](https://github.com/NAMEWTA/skills-hub/blob/v0.1.105/skills/dev/dev-verify/references/feature-map-index.md)。运行包不依赖该历史版本。

## 行为对照

- 公开调用成功但效果漏做、重复或错值时，检查必须能从真实读回区分。两个新上下文均选取独立读回，允许内部方法改名。进一步限定同内容操作是否应再次生效，按实际去重契约判断。
- 单装 `dev-tdd` 先试无领域的公开提交请求，能区分“最多一次”与“恰好一次”。明确给出购物车、付款编号和隔离沙箱后，返回保留空输入不发送支付请求、同编号重试和合法新编号的差异。仅作试读，未发出支付请求。
- 同一输入含有效项和错误项。整批拒绝检查新增效果为零，部分成功检查保留范围和重试。已清除模板中的固定数字和预设业务决定。技术示例只保留改变判据的前提。组合安装试读时，未指定策略会标记待决。用户明确给出总行数、错行和两个入口的处理规则时，保留原数字，能分别推出两边写入量与修正重传的差异。
- 部署记录来自旧版本时，两次试读均将当前健康状态留为未知。未连接运维目标。仅变更验证包生成指引，实际项目仍需填入其真实入口和运行过的精确命令。
- 逐段核对范围内的案例和反例，现有安全约束、工具语法、项目自身的真实演示资产未做词表删除。隔离单装、试读和入口对照见 [02](02-entry-consistency.md)。未对整库所有领域作泛化承诺。
