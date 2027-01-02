---
name: dev-ui-design
description: 设计、审计或精修产品页面与组件，从现有 UI 提取设计规范。适用于去 AI 味、重排首屏、改版仪表盘和看板、核对指标卡与图表读数、统一间距、配色、图标和字体。也用于按图或录屏校准像素、调整密度与对齐、补齐缺位和交互状态、排查布局跳动、焦点与中文输入误提交，以及界面微文案、UX writing、中英术语、按钮和链接命名、报错、空状态、Toast、删除确认及 Agent 工具审批。完整可交互确认原型交给 dev-prototype。
---

# 项目 UI 设计与优化

## 选定任务

确认用户要判断什么、操作哪个对象、怎样知道完成。沿用项目规范，已确认的原型只约束对应版本与场景。改版前[核对原内容和行为](references/visual-refinement.md#改版前后按对象核对)。只审计时保留文件、依赖和运行状态。

| 请求 | 做到哪里 |
| --- | --- |
| 提取规范 | 按[设计系统](references/design-system.md)从组件追到[变量与主题](references/design-tokens.md)，交付实际值、调用方、推断和缺口。 |
| 写或审查界面文案、术语表、国际化词条 | 按[界面文案](references/ux-writing.md)核实后果，按角色给出改稿和例外。复查运行页、可访问名称与长译文。 |
| 设计 AI 助手的等待、工具调用和人工审批 | 按[工具调用与审批](references/product-ui.md#工具调用与审批)区分提议、授权与执行。逐项核对用户可见的进度、决定与结果。 |
| 审计或精修 | 按[精修方法](references/visual-refinement.md)定位症状，交付[问题与建议](assets/ui-audit.md)。获准修复时改对应调用方或共享组件并复验。 |
| 仪表盘、数据看板、指标卡或小图表 | 按[数据界面](references/dashboard.md)组织读数和操作。涉及趋势、峰值、占比时[按问题选图](references/dashboard.md#按问题选图)，对照原值、周期与缺报。 |
| 按图精修、图表模糊或图标偏移 | 先[校准像素](references/layout-review.md#像素校准)，分开量布局、轮廓、命中和采样。录屏先核实帧与裁切。 |
| 设计页面、组件或局部预览 | 按[产品任务](references/product-ui.md)选容器和状态，营销页改读[落地页](references/landing-page-guide.md)。用[设计记录](assets/design.md)说明关键取舍与验收条件。 |

## 产品界面的设计与复验

1. 新设计先[按内容定构图](references/workspace-review.md#按内容定构图)。去 AI 味时固定数据、主题和窗口，按[整屏判断](references/workspace-review.md#分开试三次)分别看布局、主次和用词。按[删减条件](references/visual-refinement.md#删减产品文案与装饰)保留判断依据和恢复入口。
2. 按[操作关系](references/layout-review.md#操作关联与布局紧凑性)排列控件。字段或结果与直接操作优先同行相邻。查[分组间距](references/layout-review.md#先识别分组再选择间隙)、缺位、混排和跳动。
3. 沿用项目品牌、图标和[主题变量](references/design-tokens.md)。无基线的新产品控件或用户选定的范围采用[极简预设](references/minimal-style.md)。明确要求迁移时才[按用途替换图标](references/design-system.md#按用途替换图标)。
4. 列出[可达状态和恢复路径](references/product-ui.md#状态与可达性)。有运行入口时[复验](references/product-ui.md#渐进实现与验收)原任务与受影响的同组控件。交付结果、变化理由、证据和未验项。

菜单、浮层、键盘和输入法读[交互审查](references/interaction-review.md)，过渡与中断读[动效](references/motion.md)，有视频读[录屏取证](references/recording-review.md)。先定[同屏反馈的主次](references/motion.md#同屏动效的取舍)。需要局部实现时，带用途、输入、前后状态、主题与限制查已安装的 `dev-ui-motion`。核对源码，带着片段名、已验行为和差异回到原任务。未安装或无匹配时沿用本包与宿主现有组件。离线练习可选[整屏批注](assets/visual-refinement/workspace.html)或[局部对照](assets/visual-refinement/index.html)。

沿用当前任务的记录和授权范围。已有 Change 时，决定写入设计记录，验收更新同名 `evidences/` 报告，过程截图和轨迹放 `temp/skills-hub/dev/` 下对应目录。
