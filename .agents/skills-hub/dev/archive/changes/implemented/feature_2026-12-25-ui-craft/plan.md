# 前端设计与动效实施计划

2026-12-25 据[追加请求](source/implementation-request.md)完成四票。见[布局](evidences/01-layout.md)、[检索](evidences/02-search.md)、[像素](evidences/03-pixels.md)、[宿主](evidences/04-interaction.md)。前期按[原始范围](source/request.md)只交付评审稿。基线为 `f6ec922da084c396eb26df88f2c56abb0f989e4b`。接续前核对[规格](spec.md)、[当前差距](audit.md)、[候选方法](method.md)和[原型版本](prototype-review.md)。已做的浏览器走查属于本轮原型，不能当成以后改包的验收报告。

## 实施顺序

| 票据与规格 | 完成时能观察到什么 | 直接依赖 |
| --- | --- | --- |
| [01 按内容选布局](tasks/01-layout.md) · D1 | 同一份材料在观潮与查记录两个任务中有不同的首屏。现有品牌和只读边界不被覆盖。 | 无 |
| [02 片段检索](tasks/02-search.md) · M1、M3 | 按格号和意图选片段时，终端、预览和复制命令一致。冲突能被识别。 | 无 |
| [03 像素诊断](tasks/03-pixels.md) · D2 | 可复查 CSS 坐标、可见轮廓、命中区和位图，能解释混排、非整数缩放与最差背景。 | 无 |
| [04 整屏与局部联验](tasks/04-interaction.md) · D3、M2、M3 | 从“保存 重试”走到真实宿主的等待、取消与结果。减弱动效后依旧能完成同一操作。 | 02 的准确检索与提取入口 |

建议先做 01 和 02。03 可独立推进。04 使用 02 的产物。两技能对接时只传对象、动作、状态、项目限制、选中的片段和复验结论。保留 design 对整体取舍的责任、motion 对源码的责任、prototype 对完整体验的责任。不要再建一个“去 AI 味”技能。

## 检查与交付

按[仓库约束](../../../../../../../docs/maintenance/development-constraints.md)、[技能指南](../../../../../../../docs/maintenance/skill-authoring.md)和[验证指南](../../../../../../../docs/maintenance/validation.md)执行。命令以下一轮实施时的仓库实际入口为准。

1. 每票在实际入口跑自然语言请求与反例。只修改方法正文时核对包内链接、引用、阅读条件和 `npm run check`。若引入外部材料，按[取材记录](source/github.md)核对来源、完整翻译和许可，只有实际采用后才同步现行说明。
2. 涉及检索、执行或校验时，执行 `node .agents/skills/skills-hub-ui-motion/scripts/check-catalog.mjs`、`node --test tests/ui-motion.test.mjs`、`node tests/browser/ui-motion.mjs` 和 `npm run check:full`。UI 实例回归按影响选 `node tests/browser/visual-refinement.mjs` 或 `node tests/browser/motion-primitives.mjs`。影响分发时执行 `npm run check:package`。使用隔离安装，不从材料目录执行外部工具。
3. 最后按[规格](spec.md)复查局部与整屏。换一份高密度数据和另一种视觉方向，确认提取的是方法。测试单装两包与同时安装。核对前端实际行为、用户确认的可见范围、仍未验证的环境和真实副作用。
4. 执行票首次产生实际结果才在 `evidences/` 写与票据完全同名的普通 Markdown。复验更新同一份报告。整项完成后才写根 `evidence.md`。如后续授权改变，只调整涉及的票据和确认范围。
