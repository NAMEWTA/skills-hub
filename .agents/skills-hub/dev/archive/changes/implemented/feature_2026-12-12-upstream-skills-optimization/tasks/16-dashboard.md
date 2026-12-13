# 16 同步仪表盘动效、格式和可访问性检查

用户能使用新动效规则与准确数字，减少动态效果时仍能读出完整信息。

[规格 R4](../spec.md) · [逐文件影响](../source/upstream-delta.md) · [计划](../plan.md) · P1 · [已实施](../evidences/16-dashboard.md)

直接依赖为 [02](02-assessment.md)。使用 02 的来源分析与本地取舍。

## 范围与做法

一起更新入口、components、inspiration、playbooks、qa、snippets、sources、swiftui，新增 motion。保留原布局、场景、技术标识、真实链接、Otabek 署名与用户可取消条件。保留首帧最终值、实时值、悬停联动、下钻、批量操作与减少动态效果要求。

本票将 01 暂时保护的旧运行快照切换为新版本。恢复 15 份同路径检查，所有参考与审定译文逐份相等，入口只接受规定的身份和自引用适配。同步说明与映射，不能只改测试的数字或摘要。

## 验收

- 用英文数字格式验证 999,999 截断为 999.9K。百分数值 0、0.09、0.1、0.94、0.95 依次显示 0%、<0.1%、0.1%、0.9%、1%。悬停或等价入口可见精确值。
- 用固定数据核查共同时间轴、等待与错误、空步骤和零时长。Web 在 3440、1440、375 三种宽度截图，对比减少动效与正常状态。SwiftUI 在支持平台另测，缺模拟器单列缺口。
- `node --test tests/dashboard-upstream.test.mjs` 验证标题、代码、署名、链接、单装和复装。将旧 8 行依据及新增 1 行与实际成果对齐。

## 核对入口

[materials/dashboard-design-skill/zh/SKILL.md](../../../../../../../../materials/dashboard-design-skill/zh/SKILL.md) · [materials/dashboard-design-skill/zh/references/motion.md](../../../../../../../../materials/dashboard-design-skill/zh/references/motion.md) · [upstream-skills/zh-dashboard-design/SKILL.md](../../../../../../../../upstream-skills/zh-dashboard-design/SKILL.md) · [tests/dashboard-upstream.test.mjs](../../../../../../../../tests/dashboard-upstream.test.mjs) · [docs/usage/upstream-skills.md](../../../../../../../../docs/usage/upstream-skills.md)
