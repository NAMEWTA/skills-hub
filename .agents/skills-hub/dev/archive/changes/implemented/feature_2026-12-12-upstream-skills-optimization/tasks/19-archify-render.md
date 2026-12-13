# 19 核对图形布局、校验器与导出

十类图和导出产物遵循同一套约束，图形修复不会改变原始语义。

[规格 R4](../spec.md) · [逐文件影响](../source/upstream-delta.md) · [计划](../plan.md) · P1 · [已实施](../evidences/19-archify-render.md)

直接依赖为 [02](02-assessment.md)。使用 02 的来源分析与本地取舍。

## 范围与做法

负责 renderers 84 项、schemas 2 项、examples 3 项、story 4 项、delta 1 项、两份创作参考及 `scripts/check-render-output.mjs`。成组核对布局、路径、投影、验证器和示例。保留源码与生成资源的配套版本。先核对数据约束，再检验几何回执和实际图像。

## 验收

- 在隔离安装副本覆盖十种原生图。验证 Dataflow 自动排位和 0–4 固定行、高 ERD 纵向滚动、Sequence 的 payload 需要 id、Class 关系 id 可选。用缺字段和越界值确认拒绝。
- 同组 verifiedRepair 按适用条件和顺序应用，重跑完整交付。检查 SVG、Story 与差异导出中标签、节点、关系和证据仍对应。交 21 集成。

## 核对入口

[materials/archify/zh/references/authoring-contract.md](../../../../../../../../materials/archify/zh/references/authoring-contract.md) · [materials/archify/zh/references/authoring-defaults.md](../../../../../../../../materials/archify/zh/references/authoring-defaults.md) · [materials/archify/upstream/schemas/dataflow.schema.json](../../../../../../../../materials/archify/upstream/schemas/dataflow.schema.json) · [materials/archify/upstream/renderers/shared/generated-validators.mjs](../../../../../../../../materials/archify/upstream/renderers/shared/generated-validators.mjs) · [upstream-skills/zh-archify/renderers](../../../../../../../../upstream-skills/zh-archify/renderers)
