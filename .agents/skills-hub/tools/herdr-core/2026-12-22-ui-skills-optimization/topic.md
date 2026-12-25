# 2026-12-22-ui-skills-optimization

由 Lead 填写。

## 目标与验收

- 目标 — 完整学习、融合并选取三份参考资料（`batuhankarasakal/Skills` 的 `ux-writing` 技能、`@aymenpursue` X 帖 `2134967199630852445` 的 14 个动效仓库与 6.5s 液滴跃迁玻璃导航栏视频、本机录屏 `D:\Document\huhucapture\20261222-093019.mp4` 的像素粒子昼夜主题开关），严格按照 `skills-hub` 技能编写与维护规范全面优化 `skills/dev/dev-ui-design` 与 `skills/dev/dev-ui-motion`，同步画廊/索引、测试、文档、第三方声明及 Change 来源记录。
- 验收 — 1) `dev-ui-design` 与 `dev-ui-motion` 忠实吸收三份资料的高价值方法与微动效复刻且完全符合项目规范；2) `node .agents/skills/skills-hub-ui-motion/scripts/check-catalog.mjs`、`node scripts/check-skill-quality.mjs --report`、`npm run check`、`npm run check:full` 全部通过；3) Lead 对优化结果开展独立全面审查（含视觉渲染对照与 motion 复刻核查）后再做最终验收。
- 约束 — 遵循仓库 `AGENTS.md`、`docs/maintenance/skill-authoring.md`、`docs/maintenance/development-constraints.md`、`docs/maintenance/skill-quality.md` 及 `.agents/skills/skills-hub-ui-motion/SKILL.md`；不执行 `git commit` / `git push` / `npm publish`；不在 `skills/` 运行包内放入外部 URL、来源归属名或非 Node.js 脚本；不把 `temp/` 原件纳入 Git。

## 共享位置与负责人

- Lead — Antigravity 外部协调会话（外部 Lead，无 `HC_TERMINAL_ID`；通过 `hc wait` / `hc get` / `hc read` 观测并在 worker 写入回执文件后读取核验）
- Core 连接 — 本机默认 Herdr Core（`hc 0.1.23`，工作目录 `D:\Document\code\skills-hub`）
- 共享根 — `D:\Document\code\skills-hub\.agents\skills-hub\tools\herdr-core\2026-12-22-ui-skills-optimization`
- 目录规则 — `encodeURIComponent(terminal_address)`
- 协调项目根 — `D:\Document\code\skills-hub`（对应 Change 目录 `D:\Document\code\skills-hub\.agents\skills-hub\dev\changes\2026-12-22-ui-design-motion-upgrade`）
- 路径及身份核对 — worker 目标为本机默认 Core 终端 `t1gh`（名称 `codex-ui-optimize`，`codex --no-daemon --dangerously-bypass-approvals-and-sandbox -m gpt-6.3-astra -c model_reasoning_effort=max`），派发单 `t1gh\task01.md`，回执 `t1gh\report01.md`，暂存参考资料与取证目录 `D:\Document\code\skills-hub\temp\skills-hub\dev\2026-12-22-ui-skills-optimization\`。

## 决定与交接

- 2026-12-22：Lead 已抓取三份参考资料原件并通过本机 Chrome 解码导出两段参考视频的关键帧与联系表到 `D:\Document\code\skills-hub\temp\skills-hub\dev\2026-12-22-ui-skills-optimization\`，现派发 `t1gh/task01.md` 由 `codex-6.3-astra-max` 执行首轮全面优化。
- 2026-12-22：`t1gh` 交付 `report01.md` 后，Lead 完成全量文档与渲染帧独立复审，针对两个微动效组件实施 7 项复刻精度优化并补充 `ux-writing.md` 双语排查编号示例；全量浏览器专项（36/36）与仓库检查通过后将 `manifest.tsv` 标为 `done` 并回收临时终端 `t1gh`。

2026-12-25 归档补记。文内旧目录保留派发时的位置，后续查阅[业务验收与来源](../../../dev/archive/changes/implemented/feature_2026-12-22-ui-design-motion-upgrade/evidence.md)。
