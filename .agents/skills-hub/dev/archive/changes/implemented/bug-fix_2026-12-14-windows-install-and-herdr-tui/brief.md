# 修复 Windows 安装、移除 Herdr TUI 并统一工作树与备份路径

追加的 [任务 05](tasks/05-worktree-backups.md) 处理 cde-agent 升级时的 Git 工作树冲突。工作树与安装备份统一放入 `temp/skills-hub/`，技能和项目资料默认可跟踪。

2026-12-14 · 已实施并归档 · 基线 `0.1.62`（`06f1d40`）

用户在 Windows 项目根升级 28 个技能时，先后遇到三种 Herdr 迁移冲突。清理失效入口后，预览通过，正式安装又在替换 `ops-history` 时因 `rename` 返回 `EPERM` 而回滚。用户需要知道应保留哪些资料、哪个入口需要处理，并希望安装器能自行度过短暂的文件占用。

同一 Change 还要从仓库删除 `skills/tools/tools-herdr/`。原报告选择的是 Core，删除 TUI 无法消除 Core 迁移冲突。两项工作分别验收。

最初请求只编写文档，后续授权实施、归档和发布。实现不卸载用户项目中已有的包，不操作真实终端或历史任务，不修改全局 npm 安装。

- [现场记录与原始请求](source/report.md)
- [行为规格](spec.md) · [方案取舍](decisions.md)
- [实施计划](plan.md) · [验证矩阵](validation.md)
