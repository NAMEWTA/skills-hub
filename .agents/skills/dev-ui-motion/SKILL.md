---
name: dev-ui-motion
description: 为具体 UI 组件和微交互检索、提取并适配离线 HTML、CSS、JS 或 Motion Primitives 的 React 源码和示例。遇到按钮反馈、点赞和计数联动、提交变形、开关质感、价格逐位滚动、逐字入场、共享元素弹窗、磁吸、图片对比、按图或录屏复刻局部效果、查找或试玩动效时主动使用。整页设计审计由 dev-ui-design 负责，完整确认原型由 dev-prototype 负责。
---

# UI 微动效组件库

先识别用户要改变的控件、动作、状态和允许修改的范围。看设计或写代码前先查库。只要求查找、比较或试玩时给出匹配原因、路径与操作方式。需要落地时读取实际实现，按[复用与适配](references/integration.md)移入当前项目。

| 当前线索 | 从哪里读 |
| --- | --- |
| 有具体组件名或用途 | 查[组件分类](references/catalog.md)，从分类页进入对应指南 |
| 只喜欢一段效果或特定材质 | 查[局部动效](references/effects.md)，按片段名读取所需代码和依赖 |
| 想用 Motion Primitives、React 组件或对比原生接法 | 从[组件选择与接入](references/primitives.md)找行为和状态匹配的示例。原生版用 `extract`，React 版用 `react` |
| 需要进度或达标反馈 | 看[点阵上传](assets/components/progress/matrix-upload/guide.md)如何等待请求确认，或看[饮水记录](assets/components/visualization/pixel-water-tracker/guide.md)如何处理加杯和撤销 |
| 希望图形在悬停时重新排列 | 从[404 图形换位](assets/components/feedback/shape-hop-404/guide.md)提取四个图形，保留键盘和触摸入口 |
| 标签栏切换时高亮像水滴一样拉开 | 看[流体胶囊标签栏](assets/components/navigation/fluid-tab-bar/guide.md)的相邻切换和跨格分离，按选中项联动页面 |
| 逐时切换天气或让点阵数字换单位 | 从[抖色点阵天气卡](assets/components/visualization/dither-weather/guide.md)选取天气画布、点阵温度或整张卡 |
| 从多格录屏里取一个动作 | 先定位对象与前后状态。点赞、复制、提交、分页或线条动画可按[日常微交互](assets/components/feedback/everyday-actions/guide.md)中的格号查找 |
| 想直接体验 | 用浏览器打开[离线画廊](assets/gallery/index.html)，可直接操作、按原片节奏回放、放大试玩 |
| 需要精确查询或提取代码 | 以本技能为工作目录，用 Node.js 22.14+ 运行[检索工具](scripts/motion.mjs) |

```sh
node scripts/motion.mjs search "玻璃 开关"
node scripts/motion.mjs search "数字滚动"
node scripts/motion.mjs search "第11格"
node scripts/motion.mjs search "motion-primitives 文字"
node scripts/motion.mjs extract text-morph text-morph
node scripts/motion.mjs react text-effect text-effect-per-word
node scripts/motion.mjs extract sunrise-time-picker rolling-digits
node scripts/motion.mjs extract scene-lighting-panel light-fader
node scripts/motion.mjs extract everyday-actions submit-ring
node scripts/motion.mjs extract matrix-upload dot-progress
node scripts/motion.mjs extract shape-hop-404 shape-hop
node scripts/motion.mjs extract pixel-water-tracker fish-jump
node scripts/motion.mjs extract fluid-tab-bar liquid-pill
node scripts/motion.mjs extract dither-weather weather-scene
```

多个空格分隔的关键词须同时命中。搜索返回组件、指南路径与候选片段；提取输出接法及按文件分组的真实代码。命令只写标准输出，未知组件、片段或参数错误时返回非零。没有 Node 时按索引阅读对应指南和同目录源码，沿 `@part 名称` 至匹配的 `@end` 查找，可嵌套。

先选行为相符的实现，再比较外观。比如“让价格丝滑变化”可复用数字滚动，保留项目自己的货币格式和业务状态。查无相符实现时缩短关键词、换同义词、查局部效果；仍无匹配时说明差异，按现有项目与用户参考实现。避免把无关动画强加给高频操作。

组件库在使用者项目中只读，当前项目仅接收需要的实现。只有在 skills-hub 源仓明确要求收录、改库或维护索引时由 `skills-hub-ui-motion` 处理。交付说明用了哪个组件或片段、接入位置、参数变化、已验行为和剩余差异。
