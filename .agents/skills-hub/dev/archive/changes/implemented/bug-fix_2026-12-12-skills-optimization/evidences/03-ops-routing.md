# 03 Ops 的部署与恢复入口

2026-12-12 · [任务票](../tasks/03-ops-routing.md) · [场景 V08](../validation.md#场景) · [联合验收](../evidence.md)

在 `b522880d` 基线上核对 A07。本票在所述范围内通过。

对照部署与恢复描述、部署选择器及当前制品恢复分支。当前制品与有效配置下恢复 worker 走 ops-recover。回退制品、回滚部署配置及迁移走 ops-deploy。只问故障原因时保留 ops-diagnose。

隔离安装后核对 YAML 与源码字节相同。现有 ops-execute 和 ops-installation 测试通过，未更改记录、失败恢复和审计约定。

分流结论来自文案对照。测试验证隔离记录与安装，不涉及线上主机。

组合检查原件位于本地 `temp/dev/2026-12-12-skills-optimization/integration/local/`。
