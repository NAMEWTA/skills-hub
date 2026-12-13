# 18 绑定代码分析快照和复验依据

不同运行产生的发现与原始事实混在一起时，分析和复验均可识别。

[规格 R4](../spec.md) · [逐文件影响](../source/upstream-delta.md) · [计划](../plan.md) · P0 · [已实施](../evidences/18-archify-evidence.md)

直接依赖为 [02](02-assessment.md)。使用 02 的来源分析与本地取舍。

## 范围与做法

负责 `modules/code-analysis/` 54 改、4 新增。核实 snapshotId 与事实摘要、所属仓库及任务的对应，审查各命令何时强制要求 ID。覆盖适配器清单、源码行范围、工作台和历史复验。C/C++ 入口要说明编译数据库、Python clang 与匹配的 libclang。C6 重复检测仍按原有五类语言限定。

dev-verify 已有基线归属与条件对比，只在缺失时补同次多产物绑定例子。dev-pr 引用结论。独立包的完整对应与通用方法的出处分别维护，不覆盖既有声明。

## 验收

- 在安全的已安装候选包上验证同源成功、不同任务混入、改写原始事实、必需 ID 缺失与历史无从比对。各分支遵照实际命令的失败协议。
- 回归固定提交、工作树、导入诊断、调用图及来源范围。不可用的外部工具逐项列出，不把缺失归为零发现。交 21 对接入口。

## 核对入口

[materials/archify/upstream/modules/code-analysis/lib/snapshot.mjs](../../../../../../../../materials/archify/upstream/modules/code-analysis/lib/snapshot.mjs) · [materials/archify/upstream/modules/code-analysis/test/artifact-binding.test.mjs](../../../../../../../../materials/archify/upstream/modules/code-analysis/test/artifact-binding.test.mjs) · [materials/archify/zh/modules/code-analysis/docs/USAGE.md](../../../../../../../../materials/archify/zh/modules/code-analysis/docs/USAGE.md) · [skills/dev/dev-verify/references/evidence-storage.md](../../../../../../../../skills/dev/dev-verify/references/evidence-storage.md) · [THIRD_PARTY_NOTICES.md](../../../../../../../../THIRD_PARTY_NOTICES.md)
