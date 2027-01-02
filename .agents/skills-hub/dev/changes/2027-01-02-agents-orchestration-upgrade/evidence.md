# Agents 领域编排体系重构、YAML 元数据与 Noodle 上游跟踪总验收

对照 [spec.md](spec.md)（S1–S6）、[design.md](design.md) 与 [plan.md](plan.md)，全部 7 张票据均已完成实施并取得实证报告：

| 票据 | 验收报告 | 结论 |
| --- | --- | --- |
| 01 收录并翻译 `poteto/noodle` 材料 | [evidences/01-materials-noodle.md](evidences/01-materials-noodle.md) | 6 个纯 MIT 单元（36 文件）原件与忠实中文对照、`licenses/noodle-MIT.txt`、`THIRD_PARTY_NOTICES.md`、`materials/README.md` 全部通过本地及离线 Git 树逐字节校验 |
| 02 升级 `agents-team-setup` | [evidences/02-team-setup-upgrade.md](evidences/02-team-setup-upgrade.md) | 极简 4 字段 YAML frontmatter、四列权限隔离角色表、自治档位与熔断阈值及 `team.mjs` 下限冲突检查全部通过 `tests/persistence-initialization.test.mjs`（61/61） |
| 03 重构 `agents-dispatch` 契约与 `dispatch.mjs` | [evidences/03-dispatch-schema-and-cli.md](evidences/03-dispatch-schema-and-cli.md) | 极简 YAML 模板（零 `: null`）、7 列 6 态 `manifest.tsv`、可选 `blocking` 门禁、单写者 `workspace` 互斥、跨 `active` 主题去重与熔断预警全部通过 `tests/agents-dispatch.test.mjs`（4/4），旧 `check-dispatch.mjs` 退出分发 |
| 04 升级 `agents-dispatch` 编排方法与入口 | [evidences/04-dispatch-orchestration-methods.md](evidences/04-dispatch-orchestration-methods.md) | 委派成本矩阵、通道能力核对矩阵、分级复验、外部工作区漂移核验与批次目录边界落地；`SKILL.md` 24/500 行、1763/12000 字符 |
| 05 回填 Noodle 运行映射与 `materials/methods.md` | [evidences/05-materials-runtime-mapping.md](evidences/05-materials-runtime-mapping.md) | 21 份采纳文件准确回填 `runtime_paths` 与 `runtime_reviewed_blob`，15 份未采纳文件留空映射；反向查询与 `validate-materials.mjs` 全绿 |
| 06 同步导航、文档、子系统知识与迁移回归 | [evidences/06-docs-persistence-and-doctor.md](evidences/06-docs-persistence-and-doctor.md) | `scripts/persistence/agents.md`（同步至 `tools-doctor`）、`docs/` 与 `notes/subsystems/AGENTS.md` 全部同步；活跃旧引用零残留；`doctor`/`persistence-roots`/`skill-composition`（34/34）与 `tools-doctor`（5/5）全绿 |
| 07 自用副本、隔离演练与全仓验收 | [evidences/07-integration-and-verification.md](evidences/07-integration-and-verification.md) | 自用副本摘要一致；隔离三组端到端演练通过；暂存快照 `check.mjs --staged`、`check:statechart`（33 TLC + 10 Lean）、全量回归（825 通过 / 29 按平台跳过）与 `checkPackage`（`0.1.107`，2,730 文件）全部通过 |

## 验收边界说明

- 本机 Windows 无符号链接创建权限，`.claude/skills/` 兼容链由推送后 GitHub Actions `release.yml` 在 Linux / macOS 平台复验。
- 未在本机实跑真实跨模型远端 CLI 通道，仅验证契约、确定性脚本与隔离安装行为。
- 工作区内存在另一独立会话遗留的未提交改动（`dev-ui-design` 与 `2027-01-02-dashboard-design`），本轮提交与 `v0.1.107` 发布严格限定于本 Change 授权范围，原样保留工作区内其他未暂存改动。
