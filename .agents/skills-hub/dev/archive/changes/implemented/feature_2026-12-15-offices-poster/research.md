# 海报方法调查

2026-12-15 核查。现有 PDF 的 poster 是封面样式，独立 Dashboard Design 面向分析界面，均未承担静态长图与系列知识。设计方法采用 [Arnav Puri 的海报](https://github.com/ArnavPuri/designskills/tree/a2196abf00ec9a2ef149b745fb74025ddd64fc6e/skills/poster-design)与[信息图](https://github.com/ArnavPuri/designskills/tree/a2196abf00ec9a2ef149b745fb74025ddd64fc6e/skills/infographic)。两棵各一份 Markdown，共用根 MIT。前者覆盖视觉层级与输出，后者明确真实数据适合代码绘制。依用户选择改为本地排版优先。

下列为调研对照，不导入其资产与程序。

- [Claude Canvas Design](https://github.com/anthropics/skills/tree/main/skills/canvas-design) 的极少文字方向适合宣传画，难独自承载密集中文。研究视觉重心与二次精修。[OpenAI 图像提示](https://developers.openai.com/api/docs/guides/image-prompting) 用于区分修改项和保持项，核验生成内容。主视觉输入限经授权的素材。
- [Baoyu Infographic](https://github.com/JimLiu/baoyu-skills/tree/main/skills/baoyu-infographic) 分离布局与风格，[AntV](https://github.com/antvis/Infographic) 按数据关系选图形。避免依赖位图文字或外部 CDN。
- [Google DESIGN.md](https://github.com/google-labs-code/design.md) 以参数和理由描述视觉系统。[Anthropic 上下文工程](https://www.anthropic.com/research/effective-context-engineering-for-ai-agents) 讨论跨轮笔记。沿用本仓的领域导航，区分有效约定与候选稿。
- [中文排版需求](https://www.w3.org/TR/clreq/)、[对比度](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html)、[统计图指南](https://analysisfunction.civilservice.gov.uk/policy-store/data-visualisation-charts/) 支持换行、可读性和统计口径检查。[Playwright 截图](https://playwright.dev/docs/screenshots) 支持截取指定元素。[技能评测](https://developers.openai.com/blog/eval-skills) 建议用真实请求检查行为。
