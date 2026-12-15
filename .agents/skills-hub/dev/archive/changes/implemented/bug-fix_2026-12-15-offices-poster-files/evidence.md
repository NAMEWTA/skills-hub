# 海报成品与系列一起保存

2026-12-15 完成[规格](spec.md)与[计划](plan.md)。见[系列内交付验收](evidences/01-series-files.md)。本次调整默认交付位置，使用相邻的版本记录与同名目录，便于归档整期成果。中间稿与复验文件继续使用项目临时目录。

Home 的 cde-rd 系列原样迁入 2026-H2 的 v01 目录，三份成品摘要未变，无需增加版本。复核 13 个相对链接、22 个安装文件与 1,932 项任务。其他项目未搬迁。

`npm run check`、`npm run check:full` 和 `npm run check:package` 通过。全量测试 664 项通过、28 项跳过、0 项失败。Windows 因 EPERM 跳过 Claude 兼容链接，已验证 .agents 正式入口。未提交或发布。

本次为 bug-fix，原目录 dev/changes/2026-12-15-offices-poster-files，归档至 dev/archive/changes/implemented/bug-fix_2026-12-15-offices-poster-files，日期 2026-12-15。
