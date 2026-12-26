# 验收证据：仪表盘与数据可视化微动效组件扩充

本页保留收录时的目录和验收结果。后续拆分见[仪表盘组件对照](../refactor_2026-12-25-motion-review/components.md#仪表盘)。

## 执行环境

- 操作系统：Windows
- Node.js：22.14+（仓库基线）
- 仓库版本：`@namewta/skills-hub@0.1.87`
- 浏览器实测：`ego-browser`（Chromium 离线直开 `file://` 组件页与离线画廊）
- 过程原件目录（本机留存，不入 Git）：`temp/skills-hub/dev/2026-12-25-dashboard-ui-motion/`

## 检查命令与结果

| 检查项 | 命令 | 退出码 | 结果摘要 |
| --- | --- | --- | --- |
| 目录与片段索引生成及核对 | `node .agents/skills/skills-hub-ui-motion/scripts/build-catalog.mjs` 与 `check-catalog.mjs` | `0` | 47 个组件、`references/catalog.md`、`references/effects.md`、`references/categories/*.md` 与 `assets/gallery/catalog.js` 全部匹配 |
| 微动效单测与提取核对 | `node --test tests/ui-motion.test.mjs` | `0` | 4/4 通过，验证 47 个组件、全部 27 个新增 `@part` 独立提取与 JS 语法可编译 |
| 快速结构与链接检查 | `npm run check` | `0` | 85 技能、1062 Markdown 文件、2903 本地链接、入口预算、持久化路径、27 项材料全部通过 |
| 完整回归与故障注入检查 | `npm run check:full` | `0` | 776 测试（747 通过、0 失败、29 按平台跳过），有限状态示例与故障注入全部通过 |
| npm 打包与隔离消费验证 | `npm run check:package` | `0` | `@namewta/skills-hub@0.1.87` 共 85 技能、2382 分发文件，隔离安装与重复安装通过；维护技能与素材未随包分发 |
| 本仓安装副本刷新 | `node install.mjs install --skill dev-ui-motion` | `0` | `.agents/skills/dev-ui-motion/` 已同步最新源包；Windows 非管理员环境跳过 `.claude/skills/dev-ui-motion` 目录软链接并输出预期 EPERM 警告 |
| 真实 Chromium 交互与视觉实测 | `ego-browser` 脚本 `verify-components.mjs` | `0` | 7 个新增独立页 + 移动端重排态 + 离线画廊「图表与数据」分类页（8 项，47 总项）均零控制台/脚本错误、零横向溢出，交互与截图核验通过 |

## 实测已验证行为

1. `dot-matrix-chart`：切换 `Total` / `Impact` 与 `Daily` / `Weekly`、切换深浅色主题、键盘擦洗展示读数浮层、DPR 自适应 Canvas 点阵重绘。
2. `hatched-threshold-chart`：键盘/指针调节橙色阈值线从 `76%` 降至 `60%`，达标柱体由 1 根实时翻转为 3 根并切换斜纹/荧光绿渐变；点击径向花瓣锁定右侧转化读数。
3. `comparison-area-loss`：面积图横向擦洗对比双期与涨跌幅；打开图示归因筛选器选中 `Lost ranking`，同步淡退 3 条非匹配列表行并弹出 `43%` 占比进度卡。
4. `bubble-quadrant-rings`：3D 球体象限矩阵键盘步进定位虚线光环并平滑插值数值，同心弧环切换标签更新中心百分比，胶囊周柱聚焦近四周深色柱与涨跌胶囊。
5. `rival-overlap-sparktable`：擦洗越过超越周次后右上角 `You passed Bridge Street` 徽章实心点亮并按排名重排浮层；点击韦恩 `only them` 区域锁定 `31 of 203` 提示；行内迷你折线擦洗实时回放同行的 `Ranking` 与 `Named by AI` 十格分段条。
6. `financial-pulse-overview`：粒度菜单切至 `Weekly` 重绘珊瑚曲线、构成菜单切至 `Payment method` 滚动金额与条长、双向现金流擦洗成对柱体、`Export → CSV` 弹出底部暗色胶囊 Toast。
7. `responsive-report-shell`：单容器从 `Desktop · 760px`（侧栏 + 6 列表格）连续切至 `Mobile · 340px`（无侧栏 + 堆叠卡片 + 底部四项导航栏），期间筛选 `Paid` 保持 3 条匹配记录连续状态。

## 未覆盖边界与人工确认项

- 本机未配置 `UI_BROWSER_PREFIX`（Playwright 1.57.0 专项目录），因此 `tests/browser/ui-motion.mjs`（含新增 `tests/browser/dashboard-motion.mjs`）尚未经本机 Playwright 运行器执行，需在已配置 Playwright 的环境或 Linux CI 中复跑；替代实测已通过本机 `ego-browser` Chromium 完成交互与截图核对。
- Windows 当前终端无符号链接权限，`.claude/skills/dev-ui-motion` 软链接被安装器安全跳过，按提示开启开发人员模式或管理员终端重跑 `node install.mjs install --skill dev-ui-motion` 即可补齐。
- 新增组件的最终视觉与交互细节待用户本人离线打开画廊或独立页走查认可。
