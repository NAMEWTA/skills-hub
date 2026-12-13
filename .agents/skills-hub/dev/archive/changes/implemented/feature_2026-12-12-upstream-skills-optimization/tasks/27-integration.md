# 27 联验安装、调用和来源采用关系

在最终组合上确认来源、方法、实际安装包及采用证据一致。

[规格 R1–R6](../spec.md) · [逐文件影响](../source/upstream-delta.md) · [计划](../plan.md) · 收尾 · [已实施](../evidences/27-integration.md)

直接依赖为 [03](03-review-scope.md)、[05](05-pr-ready.md)、[06](06-ticket-contract.md)、[07](07-domain.md)、[08](08-handoff.md)、[09](09-prototype.md)、[12](12-test-fidelity.md)、[13](13-errors.md)、[14](14-preset-parity.md)、[15](15-web.md)、[16](16-dashboard.md)、[21](21-archify-package.md)、[22](22-volumes.md)、[23](23-locale.md)、[24](24-deploy.md)、[25](25-knowledge.md)、[26](26-host-discovery.md)。使用各分支末项的实际交付、待核记录与验证结果。

## 范围与做法

读取所有前置票的实际成果与同名报告。按 26 的矩阵重跑最终安装版。核对来源、中文对照、运行资源与声明，分别解释每条未采用、新增、迁移和原有未知关系。按实际采用逐条维护 adaptation 与 reviewed blob。拒绝采用的对象不得假记已同步，保留合理差异。

由集成负责人统一写共享清单、声明和跨包导航。安装用户看到的变化入 CHANGELOG。核实当前软链能力和平台特有的失败。

## 验收

- 从仓库根跑 `npm run check`、`npm run check:full`、`npm run check:package`、`npm run check:upstream`。在可建相对链接的平台和 Windows 各记录安装、升级、复装、单包与整域，检查不引入新业务域。
- 以真实路径和证据核对 272 个事件、28 行历史待核项及新发现的偏差。检查旧 Tooltip 引用清零、三份新独立包完整、Chrome 入口有效。不得靠清空映射或全表改 SHA 消除差异。
- 全部实施票有同名报告且达到约定范围后，才写根 evidence.md。不自动发布。

## 核对入口

[materials/manifest.tsv](../../../../../../../../materials/manifest.tsv) · [scripts/validate-materials.mjs](../../../../../../../../scripts/validate-materials.mjs) · [scripts/check-package.mjs](../../../../../../../../scripts/check-package.mjs) · [scripts/check-upstream-runtime.mjs](../../../../../../../../scripts/check-upstream-runtime.mjs) · [docs/maintenance/validation.md](../../../../../../../../docs/maintenance/validation.md) · [docs/usage/upstream-skills.md](../../../../../../../../docs/usage/upstream-skills.md) · [THIRD_PARTY_NOTICES.md](../../../../../../../../THIRD_PARTY_NOTICES.md)
