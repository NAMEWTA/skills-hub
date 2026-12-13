# 14 检查每一组承诺一致的宿主配置

承诺一致的所有预设都经过端到端比较，次要配置不会漏检。

[规格 R3](../spec.md) · [逐文件影响](../source/upstream-delta.md) · [计划](../plan.md) · P1 · [已实施](../evidences/14-preset-parity.md)

直接依赖为 [02](02-assessment.md)。使用 02 的来源分析与本地取舍。

## 范围与做法

沿用固定版本、同一输入和差异例外表。先识别项目承诺覆盖的宿主与预设集合。存在生成配置时从同版输入重新生成，再逐组比较最终提示、工具、schema、权限及影响模型的次序。针对缺失、额外项和过期例外分别留证。

## 验收

- 默认预设相同、第二预设缺字段时报告具体路径。例外已失效时要求删除或收窄。
- 只有一端可用时保留单端证据，标明另一端缺口。用途本就不同的宿主不强求一致。

## 核对入口

[materials/deepseek-harness/zh/dsh-pre-push-checks/SKILL.md](../../../../../../../../materials/deepseek-harness/zh/dsh-pre-push-checks/SKILL.md) · [skills/dev/dev-review/references/host-parity.md](../../../../../../../../skills/dev/dev-review/references/host-parity.md) · [skills/dev/dev-review/references/review-baseline.md](../../../../../../../../skills/dev/dev-review/references/review-baseline.md)
