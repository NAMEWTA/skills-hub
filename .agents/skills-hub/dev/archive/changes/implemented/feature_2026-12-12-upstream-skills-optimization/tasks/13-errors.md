# 13 保留错误协议，审查未覆盖分支

诊断错误时保留调用方依赖的分类、原因链和取消行为。

[规格 R3](../spec.md) · [逐文件影响](../source/upstream-delta.md) · [计划](../plan.md) · P2 · [已实施](../evidences/13-errors.md)

直接依赖为 [02](02-assessment.md)。使用 02 的来源分析与本地取舍。

## 范围与做法

在已有类型化错误规则的项目，沿构造器、别名、包装函数和消费者核实协议。直接构造扫描仅覆盖一部分。例外写明调用契约、可证明不变量和有效范围。拒绝通过扩大遗留清单掩盖新问题。

## 验收

- 直接抛出、别名抛出、取消、确有不变量四例逐一检查。复验能区分协议允许与漏检，原错误链可回读。
- 没有项目专用工具时用最小复现判断，不要求安装 DeepSeek 的工具或统一本地注释。

## 核对入口

[materials/deepseek-harness/zh/dsh-error-handling/SKILL.md](../../../../../../../../materials/deepseek-harness/zh/dsh-error-handling/SKILL.md) · [skills/dev/dev-debug/references/diagnostic-loop.md](../../../../../../../../skills/dev/dev-debug/references/diagnostic-loop.md)
