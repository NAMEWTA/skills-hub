# 项目指令审计与统一诊断验收

2026-12-22 在 Windows、Node.js 24.21.0、npm 12.0.2 上完成[修订计划](plan.md)。基线为 `d3330f7`，工作区另有并行改动。仅交付本地实现、分发验证及工具安装副本。未调整开发域职责或改写其技能，未审计实际业务项目、启动真实升级、发布或创建定时任务。

## 交付

| 结果 | 验收位置 |
| --- | --- |
| 用户主动调用 [tools-prompt-audit](../../../../../../../skills/tools/tools-prompt-audit/SKILL.md)，支持只读、维护及获准的项目级规则调整。单装可用。 | [安装和调用](evidences/01-ownership.md) · [只读盘点](evidences/02-inventory.md) |
| 验证命令、保留背景和契约、清理失效内容，分别处理操作前拒绝与 CI 检查。模型升级后由用户点名复查。 | [维护样例](evidences/03-maintain.md) · [执行位置](evidences/04-controls.md) · [升级复查](evidences/05-recheck.md) |
| 自编技能只剩 [tools-doctor](../../../../../../../skills/tools/tools-doctor/SKILL.md) 一个诊断入口。裸调用保留原升级语义。指定 `--home` 仅在本地诊断，Home 单装无需 tools。 | [Home 迁入](evidences/06-doctor.md) · [旧版退役](evidences/07-retire.md) |

[使用入口](../../../../../../../docs/usage/tools.md)和[安装约定](../../../../../../../docs/usage/installation.md)已更新。旧 Home 诊断包从新安装中删除。旧项目只有在完整升级、发布原件和新入口均核实后才退役旧包。定制、异常、无法确认的路径及缺少替代链接的旧入口保留并报告。

## 验证结果与边界

- `npm run check`、`npm run check:full`、`npm run check:package` 通过。全量 775 项中 746 通过、29 跳过、0 失败。首轮 Home 索引恢复失败，单独复跑和全量重跑均通过，原因未确定。另在稳定副本重跑 CLI、初始化和 doctor 专项 70 项全过。旧包迁移相关联合回归 42 项全过。
- 对照 54 个历史发布版，识别 10 组旧原件。隔离实测只读命令、命令迁移、备份、并发保护及中断重试。安装后的两个工具与源包一致。检查了 89 份相关说明中的 488 个本地链接，包括 62 个锚点。
- Windows 目录符号链接返回 EPERM。验证了真实目录联接和 Git 占位，未提权。隔离安装官方 Claude Agent SDK 0.3.332 时连接重置，缓存中也未找到，未运行 `npm run check:claude`。真实 Claude 发现及其他客户端加载仍需相应环境。
- 本机 Codex 客户端配合本地响应替身完成 8 次触发检查和 5 次上下文对照。带美元符号的示例可能使宿主加载正文。没有对线上模型、计费效果或跨宿主遵循率下结论。规则匹配和 Node 文件权限正反例均有实测，未声称真实宿主钩子、远端 CI 或合并保护已阻断操作。
- 运行原件位于被忽略的 `temp/skills-hub/dev/2026-12-22-tools-prompt-audit/`。七份同名报告记录了各项证据和复验边界。

## 归档

2026-12-25 按上述交付归为 `feature`，结果为 `implemented`。原路径 `.agents/skills-hub/dev/changes/2026-12-22-tools-prompt-audit`，归档路径 `.agents/skills-hub/dev/archive/changes/implemented/feature_2026-12-22-tools-prompt-audit`。
