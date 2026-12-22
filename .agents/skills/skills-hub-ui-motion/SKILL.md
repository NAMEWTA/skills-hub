---
name: skills-hub-ui-motion
description: 仅在 skills-hub 源仓维护 dev-ui-motion。收到“把这段录屏收进动效库”“按图新增组件”“改进像素开关”“整理分类、重建索引、检查画廊或升级收录方法”时使用。在其他项目检索、适配和复刻已有交互由 dev-ui-motion 负责。
---

# 维护 UI 微动效组件库

以仓库根为工作目录，确认存在 `skills/dev/dev-ui-motion/SKILL.md` 和本仓安装器。只在这棵源目录编辑分发内容。安装副本由安装器刷新。改变收录流程才维护本技能。仅要求评估、规划或检查时只读执行相应部分。

1. 确认用户挑选的具体效果，按[参考解析](references/reference-analysis.md)记录观察与补足项。读源包现有索引并按[分类与查重](references/classification.md)选定原地改进或新增。
2. 按[组件契约](references/component-standard.md)从[条目模板](assets/component-template/guide.md)和[页面骨架](assets/component-template/index.html)建立独立目录。按[还原与调校](references/reconstruction.md)写可运行代码。调整既有项时沿用有效标识和用法。
3. 用[生成器](scripts/build-catalog.mjs)更新索引。按[验收方法](references/quality-review.md)运行[只读检查](scripts/check-catalog.mjs)、实际操作和独立提取试验。检查结果和用户确认分别记录。
4. 同步受影响的开发入口、用法、来源记录和本仓安装副本。交付可点击的本地预览、可搜索的片段名、修改位置、已验证行为和未解决差异。提交或发布遵循本次授权。
