# Motion Primitives 取材范围

用户指定 [ibelick/motion-primitives](https://github.com/ibelick/motion-primitives)，要求把 MIT 组件和可复用方法按本仓当前 dev-ui-motion 形式收录。2026-12-21 读取默认分支提交 [120f64f6ca60348e251f929e9c81f11ccbe45eda](https://github.com/ibelick/motion-primitives/tree/120f64f6ca60348e251f929e9c81f11ccbe45eda)，提交日期 2026-09-28。用 Git 对象读取目录、注册表、源码与文档。未运行上游脚本、依赖安装、开发服务器或 hook。

`public/c/registry.json` 的 33 个名称与 `components/core/*.tsx` 一一对应。树中没有独立的 `SKILL.md`。组件文档和示例是调用方法的依据。以相同标识接入现有[技能入口](../../../../../../../../skills/dev/dev-ui-motion/SKILL.md)、[分类](../../../../../../../../skills/dev/dev-ui-motion/references/catalog.md)和[复用说明（v0.1.82）](https://github.com/NAMEWTA/skills-hub/blob/v0.1.82/skills/dev/dev-ui-motion/references/primitives.md)，保留原有组件。

## 对应关系

第二列对应 `components/core/<标识>.tsx`、本地目录和原生片段。第三列对应 `app/docs/<标识>/<示例名>.tsx`。例如 `node scripts/motion.mjs react sliding-number clock` 同时取时钟示例及其滚轮。各条指南包含原生接法、触发条件和适配差异。

| 离线组件 | 标识 | React 调用示例 |
| --- | --- | --- |
| [手风琴问答](../../../../../../../../skills/dev/dev-ui-motion/assets/components/lists/accordion/guide.md) | `accordion` | `accordion-basic`、`accordion-icons`、`accordion-variant` |
| [共享滑动底色](../../../../../../../../skills/dev/dev-ui-motion/assets/components/navigation/animated-background/guide.md) | `animated-background` | `animated-card-background-hover`、`animated-tabs-hover`、`animated-tabs`、`segmented-control` |
| [分组错峰入场](../../../../../../../../skills/dev/dev-ui-motion/assets/components/lists/animated-group/guide.md) | `animated-group` | `animated-group-custom-variants-2`、`animated-group-custom-variants`、`animated-group-preset` |
| [弹簧数值](../../../../../../../../skills/dev/dev-ui-motion/assets/components/typography/animated-number/guide.md) | `animated-number` | `animated-number-basic`、`animated-number-counter`、`animated-number-in-view` |
| [环绕描边流光](../../../../../../../../skills/dev/dev-ui-motion/assets/components/buttons/border-trail/guide.md) | `border-trail` | `border-trail-card-1`、`border-trail-card-2`、`border-trail-textarea` |
| [拖拽轮播](../../../../../../../../skills/dev/dev-ui-motion/assets/components/navigation/carousel/guide.md) | `carousel` | `carousel-basic`、`carousel-custom-indicator`、`carousel-custom-sizes`、`carousel-spacing` |
| [局部自定义光标](https://github.com/NAMEWTA/skills-hub/blob/7c126f1a16eadea0225d58610e3324b35e874b5d/skills/dev/dev-ui-motion/assets/components/gestures/cursor/guide.md) | `cursor` | `cursor-1`、`cursor-2`、`cursor-3` |
| [淡入缩放弹窗](../../../../../../../../skills/dev/dev-ui-motion/assets/components/overlays/dialog/guide.md) | `dialog` | `dialog-basic`、`dialog-controlled`、`dialog-custom-backdrop`、`dialog-custom-exit`、`dialog-custom-variants-transtion` |
| [详情展收卡](../../../../../../../../skills/dev/dev-ui-motion/assets/components/cards/disclosure/guide.md) | `disclosure` | `disclosure-basic`、`disclosure-card` |
| [悬停放大程序坞](../../../../../../../../skills/dev/dev-ui-motion/assets/components/navigation/dock/guide.md) | `dock` | `apple-style-dock` |
| [多色光晕](../../../../../../../../skills/dev/dev-ui-motion/assets/components/buttons/glow-effect/guide.md) | `glow-effect` | `glow-effect-button`、`glow-effect-card-background`、`glow-effect-card-mode` |
| [拖动对比图](../../../../../../../../skills/dev/dev-ui-motion/assets/components/gestures/image-comparison/guide.md) | `image-comparison` | `image-comparison-basic`、`image-comparison-custom-slider`、`image-comparison-hover`、`image-comparison-spring` |
| [滚入视口显现](../../../../../../../../skills/dev/dev-ui-motion/assets/components/transitions/in-view/guide.md) | `in-view` | `in-view-basic-multiple`、`in-view-basic`、`in-view-images-grid` |
| [无缝连续滚动](../../../../../../../../skills/dev/dev-ui-motion/assets/components/lists/infinite-slider/guide.md) | `infinite-slider` | `infinite-slider-basic`、`infinite-slider-hover-speed`、`infinite-slider-vertical` |
| [磁吸按钮](../../../../../../../../skills/dev/dev-ui-motion/assets/components/buttons/magnetic/guide.md) | `magnetic` | `magnetic-basic`、`magnetic-nested` |
| [共享元素详情弹窗](../../../../../../../../skills/dev/dev-ui-motion/assets/components/overlays/morphing-dialog/guide.md) | `morphing-dialog` | `morphing-dialog-basic-1`、`morphing-dialog-basic-2`、`morphing-dialog-image` |
| [按钮展开编辑浮层](../../../../../../../../skills/dev/dev-ui-motion/assets/components/overlays/morphing-popover/guide.md) | `morphing-popover` | `morphing-popover-basic`、`morphing-popover-custom-transition-variants`、`morphing-popover-textarea` |
| [分层渐进模糊](../../../../../../../../skills/dev/dev-ui-motion/assets/components/cards/progressive-blur/guide.md) | `progressive-blur` | `progressive-blur-basic`、`progressive-blur-hover`、`progressive-blur-slider` |
| [阅读进度线](../../../../../../../../skills/dev/dev-ui-motion/assets/components/progress/scroll-progress/guide.md) | `scroll-progress` | `scroll-progress-basic-1`、`scroll-progress-basic-2`、`scroll-progress-basic-3` |
| [逐位数字滚轮](../../../../../../../../skills/dev/dev-ui-motion/assets/components/typography/sliding-number/guide.md) | `sliding-number` | `clock`、`sliding-basic`、`sliding-slider` |
| [环形旋转字](../../../../../../../../skills/dev/dev-ui-motion/assets/components/typography/spinning-text/guide.md) | `spinning-text` | `spinning-text-basic`、`spinning-text-custom-transition`、`spinning-text-custom-variants` |
| [指针聚光](../../../../../../../../skills/dev/dev-ui-motion/assets/components/cards/spotlight/guide.md) | `spotlight` | `spotlight-basic`、`spotlight-border`、`spotlight-custom-color` |
| [分段显现](../../../../../../../../skills/dev/dev-ui-motion/assets/components/typography/text-effect/guide.md) | `text-effect` | `text-effect-custom-delay`、`text-effect-exit`、`text-effect-line`、`text-effect-per-char`、`text-effect-per-word`、`text-effect-preset`、`text-effect-speed`、`text-effect-variants` |
| [短语轮换](https://github.com/NAMEWTA/skills-hub/blob/7c126f1a16eadea0225d58610e3324b35e874b5d/skills/dev/dev-ui-motion/assets/components/typography/text-loop/guide.md) | `text-loop` | `text-loop-basic`、`text-loop-custom-variants-transition`、`text-loop-on-index` |
| [同字换位](https://github.com/NAMEWTA/skills-hub/blob/7c126f1a16eadea0225d58610e3324b35e874b5d/skills/dev/dev-ui-motion/assets/components/typography/text-morph/guide.md) | `text-morph` | `text-morph-button`、`text-morph-input` |
| [逐字立体翻转](../../../../../../../../skills/dev/dev-ui-motion/assets/components/typography/text-roll/guide.md) | `text-roll` | `text-roll-basic`、`text-roll-custom-transition-delay`、`text-roll-custom-variants` |
| [字符解码](../../../../../../../../skills/dev/dev-ui-motion/assets/components/typography/text-scramble/guide.md) | `text-scramble` | `text-scramble-basic`、`text-scramble-custom-char-duration`、`text-scramble-custom-trigger` |
| [逐字波光](https://github.com/NAMEWTA/skills-hub/blob/7c126f1a16eadea0225d58610e3324b35e874b5d/skills/dev/dev-ui-motion/assets/components/typography/text-shimmer-wave/guide.md) | `text-shimmer-wave` | `text-shimmer-wave-basic`、`text-shimmer-wave-color` |
| [文字流光](https://github.com/NAMEWTA/skills-hub/blob/7c126f1a16eadea0225d58610e3324b35e874b5d/skills/dev/dev-ui-motion/assets/components/typography/text-shimmer/guide.md) | `text-shimmer` | `text-shimmer-basic`、`text-shimmer-color` |
| [透视倾斜卡片](../../../../../../../../skills/dev/dev-ui-motion/assets/components/cards/tilt/guide.md) | `tilt` | `tilt-card-1`、`tilt-spotlight` |
| [搜索工具栏变形](../../../../../../../../skills/dev/dev-ui-motion/assets/components/inputs/toolbar-dynamic/guide.md) | `toolbar-dynamic` | 核心文件内置 |
| [工具栏展开面板](../../../../../../../../skills/dev/dev-ui-motion/assets/components/navigation/toolbar-expandable/guide.md) | `toolbar-expandable` | 核心文件内置 |
| [内容面板换场](../../../../../../../../skills/dev/dev-ui-motion/assets/components/transitions/transition-panel/guide.md) | `transition-panel` | `transition-panel-card`、`transition-panel-tabs` |

## 取舍与许可

- [核心文件（v0.1.82）](https://github.com/NAMEWTA/skills-hub/blob/v0.1.82/skills/dev/dev-ui-motion/assets/sources/motion-primitives/sources.json)含 33 份 TSX、`lib/utils.ts`、`hooks/useClickOutside.tsx` 与许可。[示例文件（v0.1.82）](https://github.com/NAMEWTA/skills-hub/blob/v0.1.82/skills/dev/dev-ui-motion/assets/sources/motion-primitives/examples.json)含 94 份 TSX。以静态文本收录，读命令解析本地引用，画廊不执行这些代码。第三方媒体和网站控件未带入。68 个示例保留原文。另 26 个按离线约束调整图片、替代文字、外链占位或移除 JSX 内联矢量图的冗余命名空间。其中 22 个示例复用[本仓绘制的 11 张共享图片（v0.1.82）](https://github.com/NAMEWTA/skills-hub/tree/v0.1.82/skills/dev/dev-ui-motion/assets/shared/images)。原件可按表中路径从固定提交读取。
- 普通弹窗的 `hooks/usePreventScroll` 有单独的 Adobe 来源注释。保持核心 import 不变，命令另给出 `@react-aria/overlays` 的转导出。其他依赖按实际 import 列出。上游开发环境使用 React 18、Motion 11、Tailwind CSS 4，分发包未增加框架依赖。
- 原生版每项维护 HTML、CSS、JS、指南。用内联矢量图、中文文案、局部焦点管理和控制器适配无构建安装、同页多实例和缩略展示。离线版保留主要交互，非逐示例重制。弹簧、颜色和共享布局按各指南近似。滚动与弹窗限制在演示区域。React 原接口与原始示例用于需要完整参数的项目。
- [MIT 许可](../../../../../../../../licenses/motion-primitives-MIT.txt)照录 `LICENCE.md`，包含文件末尾额外的 `app/page.tsx` 行。原生脚本和提取片段包含其许可正文。来源与许可已列入[第三方声明](../../../../../../../../THIRD_PARTY_NOTICES.md)。
