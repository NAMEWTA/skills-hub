# 03 Ops 区分部署和原版本恢复

已完成获选范围的本地验收，见[结果与限制](../evidences/03-ops-routing.md)。承担[规格 R2](../spec.md#r2-修正决定行动的冲突) 的 Ops 部分。直接依赖为无。

交付后，选择器的描述与 [ops-deploy](../../../../../../../../skills/ops/ops-deploy/SKILL.md)、[ops-recover](../../../../../../../../skills/ops/ops-recover/SKILL.md) 的责任边界一致。用户请求恢复时不会被误导去切版。

## 实施范围

按[共同约定](../plan.md#备份与恢复)备份后，仅调整 [A07](../proposals/01-corrections.md#a07) 中 `ops-deploy/agents/openai.yaml` 的短描述。保留技能名称、默认提示及关联执行、回读和主 run 约定。查询记账争议由 [D2](../decisions.md#d2) 单独处理。

## 验收

- [x] 按 [V08](../validation.md#场景) 分别检查现有制品重启、回到旧制品、回滚部署配置与执行应用迁移。说明为什么选中相应入口。
- [x] “帮我看看服务为何离线”只要求诊断时不直接执行部署或恢复。目标或制品未知时不假设已获得环境操作授权。
- [x] 界面配置能解析，主入口与提示没有相反语义。只用离线样例或[隔离记录检查](../validation.md#检查入口)，没有真实主机变更。
