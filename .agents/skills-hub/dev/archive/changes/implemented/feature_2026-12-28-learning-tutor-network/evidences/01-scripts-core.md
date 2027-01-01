# Evidence：Task 01 核心脚本实现

- 票据：[01-scripts-core.md](../tasks/01-scripts-core.md)
- 基线与环境：Windows / Node.js 22.14+（实测 `v24.21.0`），基线提交 `a78e4cedc689da0925d0357a9267697cfbc33ad5`
- 状态：已完成实施与对抗审查复修，全部单测通过

## 实际交付
- [network.mjs](../../../../../../../../skills/learning/learning-tutor/scripts/network.mjs)：节点封装/剥离与 SHA-256 校验、节点稿解析（Git 来源强制 40/64 位完整提交 SHA）、范围树唯一根与无环校验、`先修` 环检测（放行合法业务 `依赖` 回路与双向 `对照`）、多来源按别名合并保留未结案 `待复核`、按变更前快照原子应用多条迁址并核对同次新稿、新节点禁关联已移出节点、`codeSpan` 保持可复制源码路径不转义、`map` 输出完整出入链与有效锚点。
- [progress.mjs](../../../../../../../../skills/learning/learning-tutor/scripts/progress.mjs)：新增 `研读` 与 `演进复核` 及纵横学习网/复核/跨会话引用字段（`- 引用：<能力名> | <六位序号>`）；同题号防重（同标准失误保留已用题号）、待答结束自动校验/继承题号、重测须依附命中关联节点的 `改义` 并同时重置 `lastDay` 与 `due`（待重测与到期复习分列并保留原证据链接）、旧档无作答豁免收窄至不含新版字段的早期计划归档。
- [drift.mjs](../../../../../../../../skills/learning/learning-tutor/scripts/drift.mjs)：安全只读 Git 漂移检测（`--no-optional-locks` + `GIT_OPTIONAL_LOCKS=0` 实测不改动源仓 `.git/index`；禁用外部 diff/textconv、禁用联网；`status -uall` 并在裸仓明确报告工作区状态不可用）、拒绝错别名与重复 `--repo`/`--to` 参数、目录未认领新增仅看新端落在目录内的路径、反向 `依赖`/`先修`/父节点传播且去重防环、非 Git 或缺仓库优雅退出码 `2`。
- [journal.mjs](../../../../../../../../skills/learning/learning-tutor/scripts/journal.mjs)：提供 `status`、`map [--check]`、`drift`、`start`、`save`、`rebuild`；保护 `nodes/` 下未登记托管页绝不静默删除；单目标写入前在不读无关目标原件的前提下核对总览与顶层目录一致；原件落盘后若派生页中断则明确报告已保存原件并指引 `rebuild`；支持前导 `./` 项目内相对路径并逐段拒绝符号链接、目录联接与多硬链接。

## 验证证据
- `node --test tests/learning-tutor.test.mjs`：19/19 通过（退出码 0）。
- `node scripts/check-persistence-roots.mjs`：通过（退出码 0）。
