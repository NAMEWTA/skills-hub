# 05 验证 Herdr 与 Home 的真实交接边界

交付 [S5 的通道与跨项目分工](../spec.md#s5-业务与通道边界)。直接依赖 [03](03-dispatch.md) 的真实尝试身份和回执消费方式。使用[同一任务换通道](../examples.md#同一任务换成-herdr)的输入，在整合前独立验证通道与派遣侧。

沿用 [Core 入口及资源](../../../../../../../../skills/tools/tools-herdr-core/SKILL.md)、[协议说明](../../../../../../../../docs/usage/herdr-coordination.md)、[Home 的直接任务规则](../../../../../../../../skills/home/home-workflow/references/delegation.md)与[方法归属](../../../../../../../../docs/home/method-ownership.md)。将组合用法写入项目指南。只修正实测不一致处，不新增 `agent-herdr-core`、第二套命令、终端身份或跨域链接。按[实施要求](../source/implementation.md)取消 Home 独立团队、派遣默认和按仓库绑定。跨项目团队、角色和派遣统一交给 agents，允许当地自创方式。

## 验收

- [x] 单装 Core 时仍可询问终端和普通后台任务的用法。泛称“并行”或存在环境变量都不自动选 Core。只装派遣包时，明确缺少所选工具就报告该项，未授权不自动安装、换机或改通道。
- [x] 混装后分别输入“只换派遣途径”和“同时选用文件协议”。直接消息不默认创建文件。需留档且选用协议时从第一次投递起使用同一套 task/report。完整地址 `build/t7` 与 `t7` 分开。编号、原共享根、附件 URI 和前序关系可回查，业务回执不含工具资料路径。
- [x] 模拟投递已生效但回告丢失、附件不可读、收到旧终稿及编号冲突。前者核实已有动作，后三者不提前通过。明确新尝试且旧写入已停才换号。无需复用且完成验收的终端按原规则回收。真实受限会话要求无法证明时不启动。
- [x] Home 交任务给项目 A，A 需要再派时先检查上层授权和剩余预算。禁止转派就由 A 独做或交回缺口。允许时按 A 的当地选择。Home 保留主题验收，A 保留自己的结果。一个项目无 Agent 域不应阻塞其他已授权项目。

在隔离项目运行 `node --test tests/herdr.test.mjs tests/herdr-upgrade.test.mjs tests/home-tasks.test.mjs tests/home-route.test.mjs`。若已有明确许可和可用 Core，再按本机手册做无副作用的实际收发核对。夹具与手册不能代替真机证据。
