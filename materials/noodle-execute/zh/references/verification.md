# 验证

每项改动提交前都必须通过验证。遇到失败先修复并复验。绝不提交失败的代码。

## 完整测试套件

每次改动后运行完整套件：
- `pnpm build` — 编译 UI 与 Go 二进制文件；同时捕获两侧类型错误
- `go test ./...`（或限定到发生变动的包）
- `go vet ./...`
- `pnpm --filter noodle-ui test` — UI 单元测试（vitest）
- `sh scripts/lint-arch.sh` — 如存在则运行

或等价命令：`pnpm check`（运行构建、Go 测试、vet、架构 lint 与夹具测试）。

## 端到端冒烟测试

集成改动后、合入 `main` 前运行：
- `pnpm test:smoke` — 带 `-tags e2e` 的 Go 端到端测试
- 在工作树中：`noodle worktree exec <name> pnpm test:smoke`
- UI 改动时：编写覆盖变化界面的新测试用例

## 夹具测试

当改动影响主循环行为或运行时状态时：
- `pnpm fixtures:loop` / `pnpm fixtures:hash`
- 更新夹具：`pnpm fixtures:loop:record`，然后 `pnpm fixtures:hash:sync`

## 视觉验证

当改动影响 UI 时：
- 使用 Chrome 工具在浏览器中打开界面，点击走通受影响流程

## 范围核查

- `git diff --stat` — 与预期范围吻合
- 清单所有条目均已落实（计划阶段、待办标准或临时要求）
