# 10 让技能评测有基线、反例和可解释结果

评测能解释变体是否有收益、是否误触发、数据是否足以决定采用。

[规格 R3](../spec.md) · [逐文件影响](../source/upstream-delta.md) · [计划](../plan.md) · P1 · [已实施](../evidences/10-eval.md)

直接依赖为 [02](02-assessment.md)。使用 02 的来源分析与本地取舍。

## 范围与做法

保留隔离、匿名和实际读取证据。先试跑一次基线，再冻结任务、变体、检查、剔除规则和门槛。相同任务与模型配对，加入相近但不该触发的输入。多项编辑做最小子集或逐项剔除。机械修复只运行能改变决定的检查。

先按可执行判据评分。可能受随机性影响时每格独立运行至少两次，报告离散程度或全部成功比例。主观维度限定 3–6 条，匿名双向展示，换序翻转计平，并查长度偏差。可获得独立裁判时注明独立性。只查本工作区获准的读取记录，先列全体分配结果，再列合规子集。

## 验收

- 用误触发、退出、未读变体、越组读取和换序翻转各一个反例，检查没有筛除失败后才汇报总体。缺记录时明确未知。
- 结果可由确定性检查裁定时不要求裁判。差距在噪声内标无定论，公开脱敏配对、成本与采用或精简的理由。

## 核对入口

[materials/pstack/zh/claude-code/skills/poteto-mode/playbooks/eval.md](../../../../../../../../materials/pstack/zh/claude-code/skills/poteto-mode/playbooks/eval.md) · [skills/dev/dev-review/references/eval.md](../../../../../../../../skills/dev/dev-review/references/eval.md) · [skills/dev/dev-review/references/method-index.md](../../../../../../../../skills/dev/dev-review/references/method-index.md) · [skills/dev/dev-skill-authoring/SKILL.md](../../../../../../../../skills/dev/dev-skill-authoring/SKILL.md)
