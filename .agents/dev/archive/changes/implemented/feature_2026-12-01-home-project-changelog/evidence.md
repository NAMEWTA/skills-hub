# Home 项目变更日志验收

已按 [Issue #26 的归档规格](source/github-issue-26.md) 交付 `home-project-changelog`。发布版本为 `0.1.46`，使用提交 `7a2166705bf4b0b3c02f1ca061e1056b03c8d6b3`。 [实施计划](plan.md)、[发布记录](../../../../deploy/npm/releases/0.1.46.md)

| 验收 | 实际结果 |
| --- | --- |
| [连续生成和重跑](evidences/01-continuous-log.md) | 基线和两次增量逐段接续。相同节点重跑时统计为零增量，正式文件字节相同 |
| [跟踪与冻结来源](evidences/02-tracked-sources.md) | 验证登记主远端、worktree、离线缓存、浅边界、重写历史、合并、回退和端点统计 |
| [事务与恢复](evidences/03-recovery.md) | 实测四个中断点。验证人工编辑、跨项目合并、陈旧候选、路径冲突及待恢复状态 |
| [Home 集成](evidences/04-home-delivery.md) | 单包工具和导航、doctor、Git 跟踪、真实安装、克隆后续写和发行检查通过 |

本机目标测试通过。本地 `check:full` 的 23 项 Windows 符号链接相关失败，与同机从 `d7d804d` 复跑的基线名单一致。Ubuntu、Windows、macOS 的发布 CI 通过。团队派遣验证到任务、候选和单写入者契约，真实团队执行由使用宿主核验。 [发布 CI](https://github.com/NAMEWTA/skills-hub/actions/runs/46648545878)

GitHub Release 与 npm 下载的 tarball 摘要一致。npm 的 `latest` 指向 `0.1.46`。 [GitHub Release](https://github.com/NAMEWTA/skills-hub/releases/tag/v0.1.46)、[npm 包](https://www.npmjs.com/package/@namewta/skills-hub/v/0.1.46)

## 2026-12-02 归档记录

可续写的每仓变更日志和恢复游标已交付并发布。 最近一笔修改原 Change 的提交为 `74063f9`。原目录为 `.agents/dev/changes/2026-12-01-home-project-changelog/`，归档至 `.agents/dev/archive/changes/implemented/feature_2026-12-01-home-project-changelog/`。
