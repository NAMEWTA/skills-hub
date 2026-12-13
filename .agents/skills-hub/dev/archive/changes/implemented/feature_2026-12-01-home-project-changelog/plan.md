# 实施 Home 项目变更日志

按 [规格](spec.md) 为 Home 登记项目提供可恢复的 Git 增量记录。实施采用 [GitHub Issue #26](source/github-issue-26.md) 的 2026-12-01 修订，基线为 `main@d7d804d`。交付到 `main`，由仓库工作流发布补丁版 `0.1.46`。

| 实施票据 | 交付 | 直接前置 |
| --- | --- | --- |
| [01 生成可续写的项目日志](tasks/01-continuous-log.md) | 完成首条记录、增量、无变化重跑与证据校验 | 无 |
| [02 从实际跟踪引用采集冻结证据](tasks/02-tracked-sources.md) | 支持登记主远端、冻结引用、复杂 Git 图与区间差异 | 01 的冻结输入与证据契约 |
| [03 验证并发与两文件恢复](tasks/03-recovery.md) | 用短锁、修订与字节摘要恢复或报告冲突 | 01 的记录与写入契约 |
| [04 接入 Home 与验证安装交付](tasks/04-home-delivery.md) | 单包和完整 Home 导航、可移植记录、打包与发布 | 最终联验采用 02 和 03 的实现 |

## 接口与实施顺序

1. 读取现有 Home 登记和路由结果。用单包脚本的 `freeze` 再核对真实 checkout、Git common directory 和主远端，固定跟踪引用和 H。选择反映在状态里，首次默认完整历史。
2. 从上次成功记录和冻结节点构造 `snapshot`。输出项目修订、Markdown 字节摘要、完整 OID 清单和四项 Git 统计。`evidence` 分批返回固定提交、父节点、消息及各父节点的文件差异，必要时提取补丁。
3. 校验按项目返回的分类候选和覆盖范围。`apply` 锁外核验数据，锁内执行 pending、Markdown、成功状态三次保存。`recover` 按原始字节恢复。在两条正式文件以外保留的资料仅供临时分析和恢复。
4. 补齐 Home 导航、doctor、Git 基线和部署证据。直接使用项目当前 Node 测试入口，跨平台分发走已有 Release 工作流。

## 联验

隔离 Home 登记多个测试项目，在至少一个项目执行首次初始化、连续两次增量和无变化重跑。比较冻结节点、四项统计、Markdown 展示与最终 JSON。验证 pending 三种字节判断、单项目冲突隔离和 clone 后接续。按 [验证指南](../../../../../../../docs/maintenance/validation.md) 运行仓库检查，按 [发布契约](../../../../../../../docs/maintenance/release.md) 核对 npm 和 GitHub 附件。

当前执行使用 Windows 上的 Node.js 和 Git。本次开发由当前会话串行完成，功能内的可选项目派遣沿用用户的 Home 配置。
