# 05 同步本仓自装技能、清理退役残留并完成整体验收

规格：承接 [spec.md](../spec.md) 的 R5 及整体验收。
共享上下文：[plan.md](../plan.md) 的完成边界与整合验证要求。
影响关系：将票据 01~04 在 `skills/` 落地的最终结果同步安装到本仓 `.agents/skills/`，同时清理历史退役/改名残留目录（`dev-help`、`dev-program`）并补齐 `dev-goal`，确保本仓自身工作环境与源码完全一致，最后执行全量门禁和真实打包验证。
交付：本仓 `.agents/skills/` 与对应 `skills/` 源码逐字节一致，无已退役幽灵目录；全部结构检查、全量测试、打包核验与动效浏览器验证通过，产出本 Change 的最终 `evidence.md`。
直接依赖：
- [01 重写核心方法正文](01-generalize-methods.md) 完成的五份方法归属正文与运维文档；
- [02 收口跨技能入口复读](02-dedup-skill-entries.md) 完成的 10 个技能入口精简；
- [03 同步开发文档与子系统索引](03-align-docs-and-notes.md) 完成的文档口径对齐；
- [04 泛化 agent-progress-pill](04-generalize-agent-progress-pill.md) 完成的组件参数化与测试。
边界：只负责本仓 `.agents/skills/` 与 `.claude/skills/` 同步、旧目录清理和全量整合验收；不回退或重新定义 01~04 的行为契约，不执行 npm/GitHub 发布。
可选导航（观察于 `78e771dc`，实施前复核）：
- 本仓 `.agents/skills/`、`.claude/skills/`、`.agents/skills-hub/version.json`
- 安装入口 `install.mjs`（确认本仓实际安装域与技能清单后再同步）

## 实施要点

1. **同步本仓已安装技能**：
   - 使用本仓安装器将 01~04 修改的所有已安装技能（`dev-architecture`、`dev-build`、`dev-guardrails`、`dev-plan`、`dev-review`、`dev-spec`、`dev-tdd`、`dev-ui-motion`、`dev-verify`、`dev-workflow`、`tools-playbook`）同步到 `.agents/skills/`。
   - 若本仓未安装 `ops` 域，不要擅自扩大安装域，只核对 `skills/ops/` 源包与 `check:package` 隔离安装结果。
2. **清理退役残留并补齐改名技能**：
   - 移除 `.agents/skills/dev-help` 与 `.agents/skills/dev-program`（以及 `.claude/skills/` 下若存在的对应旧符号链接），安装当前有效技能 `dev-goal` 到 `.agents/skills/dev-goal`。
   - Windows 上若创建 `.claude/skills/` 目录符号链接触发 `EPERM`，按仓库现行约定如实记录跳过数，不强行伪造成功。
3. **跨票全局一致性与门禁验收**：
   - 使用 `diff -rq` 核验所有同步到 `.agents/skills/` 的技能与 `skills/` 源目录逐字节一致。
   - 在隔离临时目录条件下运行完整门禁：`npm run check`、`npm run check:full`、`npm run check:package`、`node tests/browser/ui-motion.mjs`。
   - 核对 01~04 全部验收通过且无未解缺口后，写出本 Change 根 `evidence.md`。

## 验收

- [x] `.agents/skills/dev-help` 与 `.agents/skills/dev-program` 不再存在；`.agents/skills/dev-goal` 存在且与 `skills/dev/dev-goal` 逐字节一致。
- [x] 所有受影响技能（含 `dev-ui-motion`、`tools-playbook` 与全部修改的 `dev-*`）在 `.agents/skills/` 与 `skills/` 间 `diff -rq` 零差异。
- [x] 全局回归扫描：本轮改造涉及的 `skills/` 与 `docs/` 文件无遗留订单/缓存/A1/B2/切换组织等业务示例词，且跨技能复读规则仅在唯一归属文件完整出现。
- [x] `npm run check`、`npm run check:package`、`npm run check:statechart`、`npm run check:upstream`、`node tests/browser/ui-motion.mjs` 及 `npm run check:full`（本轮相关全部用例绿灯，Windows 本机 `home-*` 偶发 `renameSync EPERM` 记实待跨平台 CI 复验）记入 `evidences/05-sync-local-install-and-cleanup.md` 及根 `evidence.md`。

## 验证入口

在仓库根执行：
- `diff -rq skills/dev/<name> .agents/skills/<name>`（遍历所有受影响技能与 `dev-goal`，以及 `tools-playbook`）
- `npm run check`
- `npm run check:full`
- `npm run check:package`
- `node tests/browser/ui-motion.mjs`
