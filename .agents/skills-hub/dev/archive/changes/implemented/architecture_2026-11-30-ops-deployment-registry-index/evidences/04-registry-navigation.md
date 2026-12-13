# 资产索引与单机详情归位

- 本地 `.agents/ops/registry/INDEX.md` 已链接六份独立档案，逐项核对了资源 ID。
- 政华开发环境的 25 行原详情整体迁入 `host-thillers.md`，覆盖九个 Compose 服务、配置定位、Rootless Docker、开发入口与有日期的观测。原 `runtime.md` 只保留资产索引跳转和政华旧锚点，供已存在的历史链接使用。
- 源码的建档约定、索引模板、关系归属及 ops 导航已更新。 [登记方法](../../../../../../../../skills/ops/ops-inventory/references/host-alias.md) · [资产索引模板](../../../../../../../../skills/ops/ops-inventory/assets/registry-index.md)
- 实际工作根已重新安装 `ops-inventory`，原有 Claude 入口继续指向更新后的技能。盘点汇总现直接链接政华档案。自动核对 32 处本地链接并确认 6 个 run 的索引仍通过校验。结构检查及 16 项 ops 回归通过。
- npm 打包验证通过，包含 71 个技能和 1530 个分发文件。隔离安装的 71 个 Claude 符号链接因 Windows `EPERM` 跳过。
