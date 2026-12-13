# 迁移部署技能与调用方

- 包清单仅保留 `ops-deploy` 作为环境部署入口。核对了 dev 调用方、ops 路由、部署参考、模板和源材料映射。PR 与源码留在 dev，同制品及有效配置的恢复由 `ops-recover` 接续。 [部署入口](../../../../../../../../skills/ops/ops-deploy/SKILL.md) · [职责表](../../../../../../../../docs/operations/method-ownership.md)
- 隔离安装测试覆盖单装 `ops-deploy`、显式选择 `ops-deploy ops-execute`、完整 ops 域及保留已有 dev 发布档案。完整域包含 10 个技能。 [安装测试](../../../../../../../../tests/ops-installation.test.mjs)
- `D:/Document/code` 与 `D:/Document/code/cde-agent` 各经 CLI 安装并核对 10 个 Codex 技能。工作根的两处 ops 参考定制已恢复，cde-agent 的 UI 自定义路由经核对保留。
- cde-agent 的旧本体已移至 `.agents/.skills-hub-backups/20261130-ops-deploy-migration/dev-deploy`。活动调用方已指向 `ops-deploy`，项目 v.0.0.1 部署资料沿原 Change 查阅。
- Windows 返回 `EPERM`，工作根保留原有 9 个 Claude 入口、缺少新入口，cde-agent 缺 10 个 Claude 入口。真实环境部署与 Claude 自动发现未在本次验证。
