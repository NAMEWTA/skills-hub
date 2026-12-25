---
name: skills-hub-ui-motion
description: 仅在 skills-hub 源仓维护 dev-ui-motion。收到“把这段录屏收进动效库”“按图新增组件”“改进像素开关”“整理分类、重建索引、检查画廊或升级收录方法”时使用。在其他项目检索、适配和复刻已有交互由 dev-ui-motion 负责。
---

# 维护 UI 微动效组件库

以仓库根为工作目录，确认存在 `skills/dev/dev-ui-motion/SKILL.md` 和本仓安装器。只在这棵源目录编辑分发内容，安装副本由安装器刷新。改变收录流程才维护本技能；仅要求评估、规划或检查时只读执行相应部分。

一个可独立使用的交互占一个目录。先逐项列出触发动作、状态与结果。去掉同屏的其他示例后仍能单独操作、解释和迁移，就单独建目录，按用途分类。共用主题、时间轴、筛选器或演示工具栏不足以合并示例。比如 36 个日常交互、24 个半秒动效和仪表盘里的各张指标卡都要逐项拆开。

同一动作驱动多个图层时保留一个组件，用 `@part` 标明整件、可单取的局部与依赖，例如拖动时间光点时同步变化的弧线、读数和背景。拆分前保留可回放的原版，拆分后按同一输入和时间点比对，再分别处理布局、视觉与可访问性问题。

1. 确认用户挑选的具体效果，按[参考解析](references/reference-analysis.md)记录观察、补足项与拆解清单。读源包现有索引并按[分类与查重](references/classification.md)决定拆分粒度、语义目录及原地改进或新增。
2. 按[组件契约](references/component-standard.md)从[条目模板](assets/component-template/guide.md)和[页面骨架](assets/component-template/index.html)建立独立目录。按[还原与调校](references/reconstruction.md)实现独立示例。优先合成层动画，空闲时停帧，移除无关选择器、注册表和未用的辅助函数。
3. 用[生成器](scripts/build-catalog.mjs)更新索引。按[验收方法](references/quality-review.md)运行[只读检查](scripts/check-catalog.mjs)，在画廊、独立页和空白宿主页验证操作与提取结果。检查结果和用户确认分别记录。
4. 同步受影响的开发入口、用法、来源记录和本仓安装副本。交付可点击的本地预览、可搜索的组件/片段名、修改位置、已验证行为和未解决差异。提交或发布遵循本次授权。
