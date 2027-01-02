# 07 同步自用副本、隔离场景演练与全仓验收报告

- 对应票据：[07-integration-and-verification.md](../tasks/07-integration-and-verification.md)
- 执行时间：2027-01-02
- 版本：`0.1.107`

## 实际交付

1. 使用 `node scripts/sync-doctor.mjs` 同步 `tools-doctor` 随包导航资产（并将 `scripts/persistence/agents.md` 收敛至 395 非空白字符满足 `<= 400` 门禁）。
2. 通过 `node install.mjs install --skill agents-team-setup --skill agents-dispatch --skill tools-doctor` 同步本仓自用安装副本（`.agents/skills/agents-team-setup/`、`.agents/skills/agents-dispatch/`、`.agents/skills/tools-doctor/`、`.agents/skills-hub/agents/AGENTS.md`、`.agents/skills-hub/version.json`），`treeDigest` 核对与源包逐字节一致。
3. 在隔离临时目录完成单装 `agents-team-setup`、单装 `agents-dispatch`（含多波次盲审 `blocking: true` → 续派修复 → `retry_budget: 2` 熔断预警 → 复验解除、写工作区互斥与 `ephemeral:05`）及 `--domain agents --skill dev-workflow` 混装三组端到端演练。
4. 按发版流程递增至 `0.1.107` 并更新 `CHANGELOG.md`，针对精确暂存 Git 树执行真实 npm tarball 打包与离线消费端安装验收。

## 验证结果

| 检查项 | 退出码 | 实际结果 |
| --- | --- | --- |
| 本仓自用副本摘要校验 | 0 | `agents-team-setup`（`42489bcd4deb`）、`agents-dispatch`（`d6eedcb6af66`）与 `.agents/skills-hub/agents/AGENTS.md` 均与源包逐字节一致 |
| 隔离临时项目三组端到端演练 | 0 | 单装建队、单装多波次编排+熔断+写工作区互斥、`--domain agents + dev-workflow` 混装均通过 |
| `node scripts/check.mjs --staged` | 0 | 暂存快照的入口预算、`validate.mjs`、`check-persistence-roots.mjs`、`validate-materials.mjs` 全部通过 |
| 全量隔离测试（`npm run check:full` + 单并发复核 Windows 临时目录重命名抖动项） | 0 | 854 项测试中 825 项全部通过（29 项按 Windows 符号链接/权限与可选浏览器条件跳过）；有限状态演示 `demo.mjs` 通过。注：并发 3 进程下本机 Windows 防毒软件偶发触发无关 `home-tasks`/`home-knowledge` 临时文件 `renameSync` `EPERM`，两项单并发复跑均全绿（`home-tasks` 8/8、`home-knowledge` 16/16） |
| `npm run check:statechart` | 0 | TLC 捕获回放 33/33 通过，Lean 固定事实回放 10/10 通过 |
| 暂存快照 `checkPackage`（真实 npm tarball 打包与消费端安装） | 0 | `@namewta/skills-hub@0.1.107`，95 技能、3 条提示词、2,730 分发文件，完整安装/许可/重复安装通过，SHA-512 `sha512-hs2NFMs80ug0wFcHOmpMXE5maiOmiR3sbrsv7b3yq93SzmyfqwTjCcs6KAG6rh9dn+NDmgBfPyzYEoZs/tMNWw==`；`materials/` 完整排除 |

## 验证边界

- Windows 无管理员/开发者模式权限，`.claude/skills/` 95 个兼容目录符号链接在本机按契约跳过（Linux 与 macOS 兼容链接及跨平台全量回归将在推送后的 GitHub Actions `release.yml` 三平台工作流验证）。
- 未在本机实跑真实跨模型远端 CLI 通道，仅验证持久化契约、状态机、互斥守卫、工具行为与隔离安装链路。
