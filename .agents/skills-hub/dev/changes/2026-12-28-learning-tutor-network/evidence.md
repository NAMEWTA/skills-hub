# Change 整体验收报告：`learning-tutor` 纵横渐进学习网与演进跟进

- Change 目录：`.agents/skills-hub/dev/changes/2026-12-28-learning-tutor-network/`
- 基线版本：`v0.1.91`（`a78e4cedc689da0925d0357a9267697cfbc33ad5`）
- 交付日期：2026-12-28
- 最终结论：5 项任务全部交付，经过独立对抗审查与逐项复修，仓库快速检查、全量测试与真实打包消费端检查全部通过。

## 任务验收汇总

| 票据 | 验收报告 | 状态 |
| --- | --- | --- |
| [01-scripts-core.md](tasks/01-scripts-core.md) | [evidences/01-scripts-core.md](evidences/01-scripts-core.md) | 通过 |
| [02-skill-docs-assets.md](tasks/02-skill-docs-assets.md) | [evidences/02-skill-docs-assets.md](evidences/02-skill-docs-assets.md) | 通过 |
| [03-repo-docs-materials.md](tasks/03-repo-docs-materials.md) | [evidences/03-repo-docs-materials.md](evidences/03-repo-docs-materials.md) | 通过 |
| [04-tests-and-dogfood.md](tasks/04-tests-and-dogfood.md) | [evidences/04-tests-and-dogfood.md](evidences/04-tests-and-dogfood.md) | 通过 |
| [05-review-and-gate.md](tasks/05-review-and-gate.md) | [evidences/05-review-and-gate.md](evidences/05-review-and-gate.md) | 通过 |

## 核心交付摘要

1. **架构决定**：统一重构 `skills/learning/learning-tutor`，保留轻量随问随学体验，按需开启“顶层全景 + 纵横渐进学习网 + 版本演进跟进”，避免同一主题的上下文与掌握度证据跨技能割裂。
2. **数据模型与确定性引擎**：六位序号原件作为唯一事实源并封装发布时的节点快照；系统学习自动投影互链活页 `nodes/<节点ID>.md`（含上下父子链接、横向出链与自动反链、不转义代码跨度的有效基线与锚点、演进记录及关联能力）与双层 `AGENTS.md`；提供 `status`、`map [--check]`、`drift`（只读不改源仓 `.git/index`）、`start`、`save`、`rebuild`。
3. **三轴分离与防虚增**：文档覆盖深度、版本适用性与学习者掌握度独立回放；补齐题号防重、待答继承题号、跨会话 `- 引用` 结业与受 `改义` 触发的不计失误 `重测`。
4. **文档、导航与材料同步**：更新学习域托管导航（316 非空白字符）并同步 `tools-doctor` 资产及历史版本摘要，更新使用/持久化/知识/验证文档与 `materials/` 映射。

## 最终验证与未覆盖边界

- `npm run check:full`：通过（804 项测试中 775 通过、0 失败、29 跳过；入口预算、包链接、持久化路径、材料清单、有限状态故障注入全绿）。
- `npm run check:package`：通过（96 技能、2681 分发文件实装验证通过；Windows EPERM 跳过 96 个 Claude 兼容软链）。
- 隔离演练 `dogfood.mjs`：代码项目（L0→L2 + 插问 + 练习 + Git 漂移 + 演进复核 + 重测 + 二次漂移 + `map --check`）与非代码学科（L0→L1 + 非 Git 退出码 2 + 跨日回忆 4 级）全部通过。
- 未覆盖范围：未在 Linux/macOS、Node.js `22.14` 最低版本或无 Git 环境中实跑；Windows 普通文件符号链接因系统 `EPERM` 未实测，目录联接与多硬链接均已实测拦截；本仓本地 `.agents/skills/learning-tutor/` 安装副本如后续需同步或提交发布，另按仓库发布流程处理。
