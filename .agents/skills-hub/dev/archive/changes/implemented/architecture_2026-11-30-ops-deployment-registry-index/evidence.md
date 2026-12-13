# 实施与验收

2026-11-30 完成源码调整和两个本地工作根的 Codex 技能切换。现行部署手册使用 `.agents/ops/projects/<项目>/<环境>/runbook.md`，每次部署沿用一个运维 run，收尾显式重建 `INDEX.md`。资料整理使用已有记录和隔离测试，未连接服务器或发布软件包。

| 验收项 | 结果 | 证据 |
| --- | --- | --- |
| 部署职责与切换 | `ops-deploy` 已安装到两个工作根，cde-agent 的旧入口已移到本地备份 | [部署迁移](evidences/01-deploy.md) |
| 主机独立档案 | 总表链接六份独立档案，四份按核验身份补建 | [主机登记](evidences/02-registry.md) |
| 运维索引 | 六个 run，十一份原始步骤完整保留，两份旧汇总修复，索引检查通过 | [运行索引](evidences/03-run-index.md) |
| 资产导航补充 | 现行导航改为 `registry/INDEX.md`，政华运行详情归单机档案，历史链接由旧路径转到新档案 | [资产导航](evidences/04-registry-navigation.md) |

`npm run check`、16 项 ops 安装与记录回归及 npm 打包验证通过。打包检查核对了 71 个技能和 1529 个分发文件，并单列因 Windows `EPERM` 跳过的 71 个 Claude 链接。有限状态示例单独运行成功，故障注入得到预期反例。

`npm run check:full` 有 478 项通过、23 项失败、22 项跳过。失败集中在真实符号链接安装断言及依赖符号链接的回滚故障夹具。新环境部署、Linux SSH 场景和 Claude 自动发现未在本次执行。

## 2026-12-02 归档记录

环境手册、运维 run 和派生索引的归属已落地。 最近一笔修改原 Change 的提交为 `f216503`。原目录为 `.agents/dev/changes/2026-11-30-ops-deployment-registry-index/`，归档至 `.agents/dev/archive/changes/implemented/architecture_2026-11-30-ops-deployment-registry-index/`。
