# 仪表盘与数据可视化微动效组件扩充（Change Brief）

## 背景与目标

基于用户提供的 6 条 X 仪表盘设计/交互帖（涵盖 Yasir 的 Fulcrum/Fintrack/Insights/Tessera 明暗视觉与去 AI 味重构、Divan Raj 的单容器三端响应式报表重排、MD FARHAD HOSSEN 的 4 页编辑风数据可视化动效、Jubayer 的财务概览多粒度曲线与双向现金流），将其中的视觉层级思想、布局响应策略与微动效交互提炼并迁移为 `skills/dev/dev-ui-motion/` 中的零依赖离线组件库与方法参考。

## 交付范围

1. 新增 7 个独立组件（共 26 个可单独按 `@part` 提取的片段）：
   - `skills/dev/dev-ui-motion/assets/components/visualization/dot-matrix-chart/`
   - `skills/dev/dev-ui-motion/assets/components/visualization/hatched-threshold-chart/`
   - `skills/dev/dev-ui-motion/assets/components/visualization/comparison-area-loss/`
   - `skills/dev/dev-ui-motion/assets/components/visualization/bubble-quadrant-rings/`
   - `skills/dev/dev-ui-motion/assets/components/visualization/rival-overlap-sparktable/`
   - `skills/dev/dev-ui-motion/assets/components/visualization/financial-pulse-overview/`
   - `skills/dev/dev-ui-motion/assets/components/cards/responsive-report-shell/`
2. 新增仪表盘微动效与布局方法文档 `skills/dev/dev-ui-motion/references/dashboard-motion.md`，从 `SKILL.md` 直达。
3. 运行 `build-catalog.mjs` 重建索引与画廊目录，更新 `SKILL.md`、`docs/development/ui-design.md`、`THIRD_PARTY_NOTICES.md`、`tests/ui-motion.test.mjs`、`tests/browser/ui-motion.mjs`，并刷新本仓 `.agents/skills/dev-ui-motion` 安装副本。
4. 通过 `check-catalog.mjs`、`npm run check`、`npm run check:full`、`npm run check:package` 以及真实浏览器实测验收截图。
