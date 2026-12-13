# 05 让安装和维护指南符合安装器行为

已完成获选范围的本地验收，见[结果与限制](../evidences/05-installation-docs.md)。承担[规格 R2](../spec.md#r2-修正决定行动的冲突) 的安装与维护部分。直接依赖为无。

交付后，使用者能从确认页预测最终安装内容和持久化影响，维护者能找到环境操作与项目版本发布各自的记录。

## 实施范围

按[共同约定](../plan.md#备份与恢复)备份并仅修改[A12–A15](../proposals/01-corrections.md#a12) 所列的架构、安装、技能编写和文档索引。检查 [install.mjs](../../../../../../../../install.mjs) 的 `withInstallDependencies`、[cli.mjs](../../../../../../../../cli.mjs) 的最终清单及[初始化计划](../../../../../../../../scripts/init-persistence.mjs)的 `createOnly` 和 `ignoreRules`。

- 只在仍选中 home-website 时补齐 home-route 与 home-project-changelog，说明取消勾选的例外和最终清单。不要把例外描述成全局递归依赖解析。
- 列明四域资料归属、Home 已有入口的保护、其他托管导航和忽略项。保留安装包与业务资料分离。
- 环境部署结果进入 ops run，本仓 npm 与 GitHub Release 核验按[发布指南](../../../../../../../../docs/maintenance/release.md)记录。README 的固定版本与 CLI 帮助见 [E1](../decisions.md#e1) 和 [E2](../decisions.md#e2)，均不在本票的修改范围内。

## 验收

- [x] 按 [V11–V12](../validation.md#场景) 对照普通选择、网站补选、重复勾选、已有 Home 与新目录。检查预览为零写入。
- [x] 核对文档中每个改动后的路径、符号、命令和记录位置。实际示例用隔离项目，禁止在管理工作区执行安装。
- [x] 说明现有检查能够证明的范围。若代码自身需要调整，独立提出并保留本票文档边界。
