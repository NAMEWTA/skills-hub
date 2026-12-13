# 24 发布回执丢失后的逐机核查

[原票](../tasks/24-deploy.md) · 以 main 的 `0a62643` 为起点，在当前工作树核对。Windows、Node.js v24.21.0。运行原件位于本机 `temp/dev/opt-domain/`。

[部署流程](../../../../../../../../skills/ops/ops-deploy/references/project-deployment.md)在数据变更时核对容量、停机、兼容、持续写入和可恢复性，保留源与目标、执行者和追平进度。无数据变化的发布跳过迁移。中断接续复用 `ops-execute`，业务与健康分别验证。[主机入口](../../../../../../../../skills/ops/ops-deploy/assets/host.md)列消费者、管理连接风险和恢复位置，未扩大部署授权。

## 验收

`node --test --test-concurrency=1 tests/ops-execute.test.mjs tests/ops-installation.test.mjs` 16 项通过，无跳过。见 `ops.log`。

`node temp/dev/opt-domain/cases.mjs 24` 使用独立 SQLite 数据库与隔离副本的 `ops-record.mjs`，按实际 CLI 执行 init、append、show、summarize。模拟迁移已提交后回执丢失，关闭数据库并从同一 `release-01` 重开。观察结果见 `24.log` 和该次临时目录的主 run。

| 场景 | 观察与按方法作出的决定 |
| --- | --- |
| A 已生效，源仍有写入 | A 运行 v2，迁移表只有第 1 次提交。源比目标多键 2，继续核实追平条件，不重发迁移或切入口。 |
| B 失败 | B 仍在 v1，替身的健康标志为真、业务读取标志为假。汇总保留部分失败及手册未同步。 |
| 恢复和身份 | 对残缺备份的完整性检查失败。原别名从 A 转向 C，停止原目标动作，不将 C 视为获准主机。最终迁移记录仍为 1 条。 |

工具负责真实记录，主机和网络回执是替身，分支由人工按流程判定。未接入生产、真实 SSH 或目标数据库。复核 Speculo 三行时只采用主机与部署所需事实，保留本仓主 run、两侧手册和现有凭据边界。

补充核对[只读入口](../../../../../../../../skills/ops/ops-inspect/SKILL.md)。单独点名该技能只查部署版本，缺业务写证据时按主机标未测，不触发写请求。独立读取结果见[宿主试验](26-host-discovery.md)。
