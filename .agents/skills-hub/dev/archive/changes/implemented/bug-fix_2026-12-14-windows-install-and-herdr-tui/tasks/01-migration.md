# 01 迁移诊断和孤立链接

[执行报告](../evidences/01-migration.md) · [S1、S2](../spec.md) · [V1–V3](../validation.md)

1. 在 tests/project-migration.test.mjs 和 tests/install.test.mjs 分别构造旧主题、未知包、准确断链、错链和并发替换。保留已知原包正常切换用例。
2. 核对 scripts/init-persistence.mjs 的旧 system 检查与 install.mjs 的 checkHerdrTopics、previousHerdr、planLink。区分缺失与不可读，保留原链接文本，并让预览和执行共用分类。
3. 将获准退出的链接登记到备份及回滚日志。验证安装失败时能还原原链接，并确保其他入口未动。
4. 同步 cli.mjs 的用户提示、docs/usage/installation.md 及 tools-doctor 的交接指引。对照 V1–V3 验收。
