# #28 实施计划

**已获本地完整实施授权。** [最新要求](source/user-installation.md#补充临时根并授权实施)同步切换持久与临时根。按依赖完成本地实施。建档时核对 #28 的最新讨论、项目基线与在途修改，用户调整后的范围以[本地决定](decisions.md)为准。

## 实施进展

2026-12-13 已完成四域根切换、版本检测、知识与归档方法、工具和本仓迁移。九票均有同名报告。[07](evidences/07-integration.md) 记录实际分发包、全量测试和补验边界。四项真实相对链接测试在 Windows 权限受限环境下失败，按后续明确授权归档本地实施成果，保留权限限制。见[归档结论](evidence.md)。

## 目标与依据

安装时显示项目上次安装版本，自动把四域持久化资料与临时原件分别移到 `.agents/skills-hub/` 和 `temp/skills-hub/`。使用时让 AI 从自然请求出发，经统一入口、领域和分类的 `AGENTS.md` 只读取相关知识，能找到 `.agents/skills-hub/dev/notes/subsystems/` 的当前契约，在改动时维护知识和回归，在归档时综合项目经验、校正入口并验证移动后的结果。

- [项目版本与四域迁移](spec.md#7-项目版本与自动迁移) · [追加需求](source/user-installation.md) · [M1–M11](validation.md#m-版本与迁移)
- [需求与基线](brief.md) · [原 Issue](source/github-com-namewta-skills-hub-28.md) · [用户更正](source/user-scope.md)
- [审查发现](review.md) · [规格及唯一影响关系](spec.md#1-影响关系) · [AGENTS.md 维护设计](agent-guidance.md)
- [验收逐项对照](validation.md)保留原编号。E1、E2 已撤出，按更正后的 E3 验证完整 dev。新增 G1–G9，覆盖逐级检索、入口维护和重装后的可达性。

## 任务与依赖

沿用已有票号。新增的 08、09 放在开头，先稳定目录再落知识索引。两票在同一版本切换，避免安装器移动了资料而运行技能仍在找旧路径。

| 票据 | 可交付结果 | 直接前置与所需产物 | 主验收 |
| --- | --- | --- | --- |
| [08 安装版本与自动迁移](tasks/08-installer.md) · [结果](evidences/08-installer.md) | 识别项目版本，沿用正常安装移动旧域，成功后记录版本 | 无 | M1–M7、M9、M10 |
| [09 四域读写与导航](tasks/09-domain-roots.md) · [结果](evidences/09-domain-roots.md) | 已升级技能与包内资源统一使用新根，旧资料可用 | 08 的升级路径与统一入口 | M7–M11 |
| [01 知识归属与逐目录索引](tasks/01-knowledge.md) · [结果](evidences/01-knowledge.md) | 每类长期知识有目录入口，按功能、领域或症状定位正文 | 09 的四域路径与导航 | A1、A2、A5、A6、E4、G6、G7、G9 |
| [02 项目反思与入口](tasks/02-reflection.md) · [结果](evidences/02-reflection.md) | 收尾复用全项目经验，同步各级索引，维护分支可单独返回 | 01 的归属与去重规则 | A5、B1–B7、C5、D1–D3、D5、G1–G4、G8 |
| [03 实施中同步](tasks/03-delivery.md) · [结果](evidences/03-delivery.md) | 从规格到审查能查到同一份影响关系 | 02 的知识维护分支 | A3、A4、B6、C3 |
| [04 回归与验证](tasks/04-verification.md) · [结果](evidences/04-verification.md) | 用有效版本判断补验范围，保留全量验证 | 02 的失效与返回条件 | C1–C6、D5、E7 |
| [05 只读归档检查](tasks/05-paths.md) · [结果](evidences/05-paths.md) | 显式检查移动前后的路径、引用和冲突 | 02 的移动与恢复约定 | C2、D2、D4、E5–E7、G8 |
| [06 真实应用](tasks/06-application.md) · [结果](evidences/06-application.md) | 用本项目现行知识及独立交付案例走查完整流程 | 03 的同步方法、04 的验证判据、05 的检查工具 | A1、A3、A6、B1、B7、C5、D1、D3、D4、G1、G2、G5–G9 |
| [07 整体验收](tasks/07-integration.md) · [结果](evidences/07-integration.md) | 核对真实分发包、整域重装、执行轨迹与交付证据 | 06 的实际应用记录与候选版本 | C6、E3、E4、E7、G4、G5、G9、M1–M3、M7、M9、M10、M11 及全部有效条款 |

原 Issue 的第一阶段由本次规划承担，后续按交付行为拆分。02 的返回条件明确后，03、04、05 无相互产物依赖。03 负责实施与审查方法，04 负责验证和测试方法，05 负责只读工具和使用说明。相同文件由一名整合者串行合并。实际派发前核对可用主机和测试资源，不能把共享目录当成独立环境。

## 执行与交付边界

- 初始记录在 `.agents/dev/changes/2026-12-13-dev-knowledge-closure/`。本仓已整体迁入 `.agents/skills-hub/dev/changes/`，从新位置接续同一 Change，核对指向仓库根的相对链接。原始 Issue 与会话快照保持原文。
- 每票在改变行为时同步方法、说明和验证，实际进展写回原票。首次有结果才在 `evidences/` 建完全同名的普通 Markdown。重验保留原失败和适用范围。过程原件放 `temp/skills-hub/dev/`，不建占位报告。
- 06 的项目维护和隔离归档分别记录。不能以提前归档 #28 证明 #28 已完成。07 由整合负责人核对最终对象、逐票报告和[实际检查入口](validation.md#实施后验证入口)。证据失效回到原票，未验事项清楚列出。
- 本轮交付本地实现与可复核结果。仅在获准实施且整个 Change 达到约定终点后写根 `evidence.md`。不代为认领、发布、推送、改远端或关闭 Issue。
