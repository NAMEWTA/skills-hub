# 20 验证讲解页、语言和动效偏好

讲解页与查看器遵循用户选择的语言、动效和生成偏好。

[规格 R4](../spec.md) · [逐文件影响](../source/upstream-delta.md) · [计划](../plan.md) · P1 · [已实施](../evidences/20-archify-viewer.md)

直接依赖为 [02](02-assessment.md)。使用 02 的来源分析与本地取舍。

## 范围与做法

负责入口、模板、explainer 12 项、locales 3 项和讲解页创作约定。与 18 协调已支持语言的入口说明。保留中文安装名、中文更新指引、真实工具名和包内链接。功能模式使用上游真实枚举，未获要求不改全局偏好。

检查泰语目录 542 个键及占位符。语言资源保留原文，代码本地化不改显示协议。

## 验收

- 在受控浏览器验证无偏好时 Still、已有 Live、减少动态效果和切换语言。对照无障碍设置和实际渲染。未做母语审校须明示。
- 普通问答、只要文字、明确要一页、关闭提议四例检查实际产物和设置写入。静态审查应拒绝手写声明式 Shadow DOM，外部资源不自动抓取。交 21。

## 核对入口

[materials/archify/zh/SKILL.md](../../../../../../../../materials/archify/zh/SKILL.md) · [materials/archify/zh/references/explainer-authoring.md](../../../../../../../../materials/archify/zh/references/explainer-authoring.md) · [materials/archify/zh/locales/README.md](../../../../../../../../materials/archify/zh/locales/README.md) · [materials/archify/upstream/locales/th.json](../../../../../../../../materials/archify/upstream/locales/th.json) · [upstream-skills/zh-archify/SKILL.md](../../../../../../../../upstream-skills/zh-archify/SKILL.md)
