# 目录移动与恢复 · V4–V6

tests/install-moves.test.mjs 在隔离项目替换 ops-history，同时迁移两批旧备份。每次移动注入 EBUSY、EPERM，等待 50、100 毫秒后第三次放行。另在暂存发布失败后逆向恢复，仍报告原失败，项目快照一致。成功后重装无新增备份。

持续 EPERM 共尝试六次，等待总计 1250 毫秒。非 Windows、EACCES 仅尝试一次。等待期间替换源或占据目标均停止，保留并发内容。tests/install.test.mjs 覆盖恢复失败与残留路径。Windows 实机出现新建 Claude 链接 EPERM，28 个本体均完成安装。未定位原现场占用进程，重试次数来自故障注入。
