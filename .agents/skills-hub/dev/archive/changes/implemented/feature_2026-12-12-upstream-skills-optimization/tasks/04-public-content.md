# 04 检查对外披露并核对 PR 声明

用户能看出发布内容是否准确、是否披露不宜公开的内容，以及最终行为是否改变。

[规格 R1](../spec.md) · [逐文件影响](../source/upstream-delta.md) · [计划](../plan.md) · P0 · [已实施](../evidences/04-public-content.md)

直接依赖为 [02](02-assessment.md)。使用 02 的来源分析与本地取舍。

## 范围与做法

拟新增 `dev-review/references/public-content.md`。逐项问读者会推断什么、哪些信息可以公开。覆盖用户数据流及默认与关闭、非公开信息、承诺与名称、第三方列表、样例记录。检查可见历史、分支名、PR 元数据、包、源码映射及注释。链接证据，隐去私密片段。许可、品牌、漏洞披露与法律判断交相应负责人。

审查基线按发布范围触发，host-parity 只核对跨宿主声明。复用现有写作完整命题规则。PR 根据目标模板说明实质变化、测试结果和缺口。使用上游模板时将 `Public-facing impact` 留在可见区域，无影响时明确写 None。折叠设计细节，命令放在 Proof 块外。

## 验收

- 用合成材料覆盖默认新增发送、第三方列表变更、历史残留的已删样本与只改措辞。能检出前三项，纯措辞未被扩大成行为变化。
- 遇到真实行为与说明冲突、PR 缺少声明时记录独立发现。正文不复制秘密，不擅自改写历史或发评论。

## 核对入口

[materials/deepseek-harness/zh/dsh-public-content-check/SKILL.md](../../../../../../../../materials/deepseek-harness/zh/dsh-public-content-check/SKILL.md) · [materials/deepseek-harness/zh/dsh-code-review/SKILL.md](../../../../../../../../materials/deepseek-harness/zh/dsh-code-review/SKILL.md) · [materials/deepseek-harness/zh/dsh-pr-description/SKILL.md](../../../../../../../../materials/deepseek-harness/zh/dsh-pr-description/SKILL.md) · [skills/dev/dev-review/references/review-baseline.md](../../../../../../../../skills/dev/dev-review/references/review-baseline.md) · [skills/dev/dev-pr/references/pull-request-procedure.md](../../../../../../../../skills/dev/dev-pr/references/pull-request-procedure.md)
