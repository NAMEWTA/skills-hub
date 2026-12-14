# 实施计划

执行结果见各票同名报告。先按[故障报告](source/report.md)建立回归夹具，再按[规格](spec.md)实现。各票的通过条件见[验证矩阵](validation.md)。

| 顺序 | 任务 | 依赖 | 验收 |
| --- | --- | --- | --- |
| 01 | [区分迁移冲突并处理孤立链接](tasks/01-migration.md) | 无 | V1–V3 |
| 02 | [重试 Windows 目录移动](tasks/02-rename.md) | 与 01 协调安装事务边界 | V4–V6 |
| 03 | [移除 Herdr TUI 包](tasks/03-remove-tui.md) | 保留 01 的 Core 保护 | V7–V8 |
| 05 | [迁移工作树与安装备份](tasks/05-worktree-backups.md) | 与 01、02 共用备份和恢复逻辑 | V9–V12 |
| 04 | [验证升级和分发](tasks/04-validation.md) | 01–03、05 | 全部 |

每张票首次取得执行结果时写入 evidences/ 下同名报告。整个 Change 通过验收后再汇总 evidence.md。未执行的环境单列，避免将预览或模拟结果写成真实升级通过。
