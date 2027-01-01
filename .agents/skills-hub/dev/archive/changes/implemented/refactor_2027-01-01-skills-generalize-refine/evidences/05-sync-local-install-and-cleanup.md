# 05 本仓自装同步、退役残留清理与整体验收

2027-01-01，完成 12 个技能的本仓同步安装、历史退役幽灵目录清理及全量门禁复核。

## 实际变更

- 使用 `node install.mjs install --skill ...` 将受影响的 11 个技能（`dev-architecture`、`dev-build`、`dev-guardrails`、`dev-plan`、`dev-review`、`dev-spec`、`dev-tdd`、`dev-ui-motion`、`dev-verify`、`dev-workflow`、`tools-playbook`）及改名后的 `dev-goal` 安装同步至本仓 `.agents/skills/`（Windows 因 `EPERM` 跳过 12 个 `.claude/skills/` 目录符号链接，按本仓惯例保留本体）。
- 清理 `.agents/skills/` 中历史残留的已退役/改名幽灵目录 `dev-help/` 与 `dev-program/`。
- 顺带盘点备注：本仓 `.agents/skills/` 中仍有 15 个非本轮改动的旧版副本及历史退役目录 `dev-status-video/`，不在本次票据边界内，未擅自越界改动。

## 验证结果

- 逐字节核验：`diff -rq` 确认上述 12 个技能在 `.agents/skills/` 与 `skills/` 间零差异，`dev-help` 与 `dev-program` 不再存在。
- 全局残留扫描（业务示例词、复读细则、无条件新功能画图、特化词）：均 **0 命中**。
- `npm run check`：通过（95 个技能、3 条提示词、1,201 份 Markdown、3,631 个本地链接）。
- `npm run check:package`：通过（`@namewta/skills-hub@0.1.104`，95 个技能、3 条提示词、2,729 个分发文件；Windows EPERM 跳过 95 个 Claude 链接）。
- `npm run check:statechart`：通过（33 组 TLC + 10 组 Lean 捕获回放全部通过）。
- `npm run check:upstream`：通过（已安装 `zh-archify` 的 doctor、finalize、browser-check、并发编辑保护及 code-analysis/pr 验证通过）。
- `UI_BROWSER_PREFIX="$TEMP/skills-hub-ui-browser" CHROME_PATH="$LOCALAPPDATA/Google/Chrome/Application/chrome.exe" node tests/browser/ui-motion.mjs`：57 组浏览器端到端全部通过，零网络与控制台错误。
- `npm run check:full`（854 项，29 项因平台前提跳过）：本轮改动相关的全部 `dev-*`、`ops-*`、`tools-*`、`ui-motion`、`playbook`、`package`、`skill-quality`、`persistence` 等测试全部通过；Windows 本机在高并发下于未改动的 `home-knowledge` / `home-portability` / `home-tasks` 随机出现临时文件 `renameSync EPERM`（与 `v0.1.103` 发布核验记录一致），单独复跑时各用例均分别通过，发版前将连同最终变更在跨平台 CI（Ubuntu / macOS / Windows）复验。
