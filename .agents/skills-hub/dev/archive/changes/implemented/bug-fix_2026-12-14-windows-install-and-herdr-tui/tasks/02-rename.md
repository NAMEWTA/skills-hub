# 02 Windows 目录重命名

[执行报告](../evidences/02-rename.md) · [S3](../spec.md) · [V4–V6](../validation.md)

1. 盘点 install.mjs 和 scripts/init-persistence.mjs 的正向与恢复路径。区分目录移动、文件改名及链接创建，限制重试适用范围。
2. 通过 fsOps 和可控等待实现[退避方案](../decisions.md)。每次移动成功后只更新一次日志。发生错误时保留首次失败上下文和最终恢复结果。
3. 在 tests/install.test.mjs 与 tests/persistence-initialization.test.mjs 注入短暂和持续错误、目标抢占及源替换。断言调用次数、累计等待、原始文件内容和退出码。
4. 更新安装排错说明，区分预检、目录切换和新建链接。验收包含 Windows 实机，记录未能复现的条件。
