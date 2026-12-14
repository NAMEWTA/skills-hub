# Windows 安装修复与 Herdr TUI 退役

2026-12-14 按 bug-fix 归档。原目录 `.agents/skills-hub/dev/changes/2026-12-14-windows-install-and-herdr-tui`，归档目录 `.agents/skills-hub/dev/archive/changes/implemented/bug-fix_2026-12-14-windows-install-and-herdr-tui`。按用户要求先验收开发并归档，0.1.63 在 Windows CI 发现路径别名问题，未发布。修复后以 0.1.64 接续，见[复验结果](evidences/04-validation.md)。

| 规格 | 实际交付与验证 |
| --- | --- |
| S1、S2 | [诊断与断链](evidences/01-migration.md)核实主题与定制冲突、入口保护、可恢复备份和接替失败。 |
| S3 | [Windows 移动](evidences/02-rename.md)验证有界重试、并发保护及恢复。 |
| S4 | [分发范围](evidences/03-remove-tui.md)仅保留三个 tools 包，历史 TUI 资料可继续按原地址核对。 |
| S5 | [工作树和备份](evidences/05-worktree-backups.md)验证主仓、外仓、旧批次与 Git 索引保护。 |
| 集成 | [28 项升级与分发](evidences/04-validation.md)验证预览、安装、再次预览和 npm 实包。 |

本机 Windows 不能创建相对目录符号链接。真实联接恢复、模拟相对链接与 EPERM 跳过分别记录，未将模拟结果计作实机建链。未修改报告中的用户项目或全局安装。

## 复盘

结合[原报告](source/report.md)、此前工具分域的交接约定和本轮回归，将 Git 登记与目录移动分开处理，保留临时拒绝、资料冲突与链接创建三种错误的独立证据。拒绝对所有 rename 或 Git 命令做全局重试，也不据 done 清单自动清理旧主题。后续在有相对链接权限的 Windows 环境复核实际建链。可复用结论见[工具与迁移](../../../../notes/subsystems/tools.md)。
