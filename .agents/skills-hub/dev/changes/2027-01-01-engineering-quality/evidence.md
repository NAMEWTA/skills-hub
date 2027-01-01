# 工程质量优化验收

2027-01-01，按[实施授权](source/implementation.md)完成[第三版计划](plan.md)的六项目标。基线为 `2e9ec9fd`，验证对象为本次 `0.1.104` 发布工作区。产品遥测和本地 CI 沿用原状。

## 审核结论

- [目标与规格](evidences/01-spec-first.md)可直接引用已充分的验收。开工时再核实实现位置。直接实施、测试先行和开发剧本均覆盖首次改动前的核对。
- [架构与流程](evidences/02-design-views.md)能说明读写权限、回退和迟到响应。两位审查者发现查询期间撤权与关缓存可能被混为一谈，已将授权失败单独引向拒绝分支。
- [计划复核](evidences/05-plan-review.md)中两人各自识别三个问题并放行正确方案。普通修复沿用原契约，不增加审批。
- [真实测试](evidences/03-integration-first.md)优先穿过模块与存储，关键旅程验证等待和最终可用性。[架构规则](evidences/04-architecture-lint.md)能拦住直接越层调用，另有三条未覆盖路径需要其他检查。
- [发布回执](evidences/08-release-feedback.md)按版本、目标和业务路径判断。旧版成功、只有末帧和只有恢复动作都不足以证明当前业务通过。

## 本机实测

在 Windows 和 Node.js 24.21.0 上使用独立临时目录。按[发布契约](../../../../../docs/maintenance/release.md#发布下一版)执行检查。

| 验证 | 结果 |
| --- | --- |
| `npm ci --ignore-scripts --no-audit --no-fund` 和 `npm run check` | 通过。95 个技能、3 条提示词、1,201 份 Markdown、3,631 个本地链接 |
| 定向集成与 `npm run check:full` | 定向 53 项通过。全量 854 项中 825 项通过、29 项因平台或环境前提跳过、0 项失败。有限状态示例及故障注入通过 |
| `npm run check:statechart` | 回放 33 组 TLC 和 10 组 Lean 捕获，未重新求解或证明 |
| `npm run check:package` | 2,729 个分发文件，95 个技能、3 条提示词的真实安装、重装和资源核验通过。Windows 因 `EPERM` 跳过 95 个 Claude 符号链接 |
| `npm run check:upstream` | 已安装包的 Archify 实际浏览器交付、并发编辑保护及分析示例通过 |

首轮全量检查中，Home 知识排除用例返回 `partial`，同组单跑及完整复跑通过，未确认偶发原因。开发剧本实施节新增可选审查后，原预检预期少一项，已扩充不同选装组合的集成检查。首次打包期间并行开发的动效脚本有更新，安装后对照拦住了内容差异，按稳定输入重新打包核验通过。

本仓 11 个相关技能副本的 620 个文件与源包逐字节一致，含[并行收录的进度胶囊](../2027-01-01-agent-pill/evidences/01-component.md)。订单及混版回执是方法演练，没有运行真实订单产品或采集生产数据。公开制品和平台结论以[发布记录](../../deploy/npm/runbook.md)对应版本为准。
