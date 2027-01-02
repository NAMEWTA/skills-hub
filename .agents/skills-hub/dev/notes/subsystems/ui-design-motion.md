# UI 设计与动效的维护边界

改产品界面、调整片段检索、维护离线画廊或复核视觉证据时读本页。[使用方法](../../../../../docs/development/ui-design.md)面向使用者，本页说明源仓的取舍与验证位置。

## 已归档的拆分与取舍

[拆分复验](../../archive/changes/implemented/refactor_2026-12-25-motion-review/evidence.md)与[精简记录](../../archive/changes/implemented/refactor_2026-12-25-motion-curation/evidence.md)对应不同阶段。v0.1.89 发布时为 16 类、105 个组件和 136 个片段，当前数量以生成器和检查结果为准。[离线回顾](../../archive/changes/implemented/refactor_2026-12-25-motion-curation/review.html)从当前源码加载，复现旧版要检出对应版本。移动文件时同时核对脚本里的动态资源基址。保留原验收中的未确认项，版本与制品见[发布核验](../../deploy/npm/releases/2026-12-25-0.1.89.md)。

## 先找负责这次决定的入口

| 需要决定什么 | 维护位置 | 怎样避免影响相邻任务 |
| --- | --- | --- |
| 首屏为什么这样排，哪些元素可以删 | [整屏判断](../../../../../skills/dev/dev-ui-design/references/workspace-review.md) | 同一条记录用查阅、比较两种任务试排，再换一个无关领域。保留业务标签、风险和恢复入口。校样对照、海岸原型是例子。 |
| 仪表盘该画什么、改版后读数是否可信 | [数据界面](../../../../../skills/dev/dev-ui-design/references/dashboard.md)与[逐项核对](../../../../../skills/dev/dev-ui-design/references/visual-refinement.md#改版前后按对象核对) | 分开验主读数、图的周期和明细对象。先用零值、缺报和超额看图义，再查是否需要动效实现。仅安装设计包也可完成判断。 |
| 字体、颜色、图标哪些是项目基线 | [极简预设](../../../../../skills/dev/dev-ui-design/references/minimal-style.md)与[图标迁移](../../../../../skills/dev/dev-ui-design/references/design-system.md#按用途替换图标) | 2026-12-20 选定的三档字号和常规字重仍用于无基线的产品控件。品牌、图录和封面题字有各自范围。审计不触发换库。 |
| 按图测偏差、同屏多处反馈抢注意 | [布局审查](../../../../../skills/dev/dev-ui-design/references/layout-review.md#像素校准)与[反馈取舍](../../../../../skills/dev/dev-ui-design/references/motion.md#同屏动效的取舍) | 先确定截图裁切、坐标系、可见轮廓和热区，再决定要移动哪一层。给连续输入和离散选择分别设反馈，允许零动效。 |
| 查一格、取一个零件，接进真实状态 | [检索与提取](../../../../../skills/dev/dev-ui-motion/scripts/motion.mjs)、[接入](../../../../../skills/dev/dev-ui-motion/references/integration.md)和[绘制](../../../../../skills/dev/dev-ui-motion/references/motion-techniques.md) | 只传用途、输入、状态、主题与限制。可见结果回到宿主任务。演示事件和固定值留在组件页。单装时本包方法仍能执行。 |

## 从源包追到安装结果

1. 改 `skills/dev/dev-ui-*`。文案、布局和反馈按入口分工。一个组件的素材、生命周期和接法归该目录的四个文件。别名写 `guide.md` 对应片段的名称和用途，核对标识、依赖、许可和实际能力。旧版 TSX 清单只作历史依据，新收录按[当前组件约定](../../../../skills/skills-hub-ui-motion/references/component-standard.md)。
2. 用 `node .agents/skills/skills-hub-ui-motion/scripts/build-catalog.mjs` 同步派生文件，再用 `check-catalog.mjs` 核对。画廊须能从本地文件直接打开，且复制 assets 后仍能运行。检索由[一份实现](../../../../../skills/dev/dev-ui-motion/assets/gallery/search.js)服务画廊和 Node，依赖提取仍归 CLI。改变其一时见[误选与离线排查](../errors/ui-validation.md)。
3. [命令行回归](../../../../../tests/ui-motion.test.mjs)覆盖整件、同一片段、多词冲突、提取顺序与单装。[画廊专项](../../../../../tests/browser/ui-motion.mjs)含改写组件的专项，由隔离安装取出源码放入宿主，测操作、重入、取消和销毁。回顶切换分类与关闭阶段的失败按[请求中止记录](../errors/ui-validation.md#浏览器断言通过后仍有请求中止)核对。[设计专项](../../../../../tests/browser/visual-refinement.mjs)验证同一数据的不同布局和恢复路径。按[验证指南](../../../../../docs/maintenance/validation.md)选择全量、分发和实际浏览器验证。用户认可绑定确认的版本和范围。
4. 在本仓运行 `node install.mjs install --skill dev-ui-design --skill dev-ui-motion --dry-run` 看选中范围，再按实际改动刷新副本并比对。安装版由安装器生成，版本标记反映安装器。Windows 链接权限见[已有排错](../errors/verification-and-build.md#windows-符号链接权限有两种验证边界)。

[构图、检索与像素复验](../../archive/changes/implemented/feature_2026-12-25-ui-craft/evidence.md)保留本次决定、原型和结果。[历史索引](../../archive/index.md)按原标识追查校样批注、流体标签、天气、文案、液滴、粒子、时间控件和 Motion Primitives。组件数与画面指纹以各自版本为准。
