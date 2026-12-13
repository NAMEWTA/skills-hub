# 24 按主机核实超时后的迁移状态

发布动作超时后，用户能确认哪些主机、版本和数据已经生效。

[规格 R5](../spec.md) · [逐文件影响](../source/upstream-delta.md) · [计划](../plan.md) · P0 · [已实施](../evidences/24-deploy.md)

直接依赖为 [02](02-assessment.md)。使用 02 的来源分析与本地取舍。

## 范围与做法

复核 Speculo 部署、主机与运维参考三行。保留唯一迁移执行者、源与目标、复制追平、逐目标状态和现有凭据边界。补数据量、可停机时长、兼容窗口、持续写入来源及恢复可行性。无数据变化时跳过迁移。

超时先核实已部署版本、实际读写和追平进度。回执不清时按同一 run 接续。主机模板补消费者、影响范围、恢复入口，不从模板推导整机操作授权。

## 验收

- 用隔离替身覆盖成功但回执丢失、源仍有写入、备份无法恢复、主机别名易主、部分失败、业务失败但健康接口正常。
- 已生效的迁移不重复执行，部分成功不报全部完成，手册未同步列缺口。运行两份 ops 专项。没有授权不连接生产环境。

## 核对入口

[skills/ops/ops-deploy/references/project-deployment.md](../../../../../../../../skills/ops/ops-deploy/references/project-deployment.md) · [skills/ops/ops-deploy/assets/host.md](../../../../../../../../skills/ops/ops-deploy/assets/host.md) · [skills/ops/ops-execute/SKILL.md](../../../../../../../../skills/ops/ops-execute/SKILL.md) · [skills/ops/ops-inspect/SKILL.md](../../../../../../../../skills/ops/ops-inspect/SKILL.md) · [tests/ops-execute.test.mjs](../../../../../../../../tests/ops-execute.test.mjs) · [tests/ops-installation.test.mjs](../../../../../../../../tests/ops-installation.test.mjs)
