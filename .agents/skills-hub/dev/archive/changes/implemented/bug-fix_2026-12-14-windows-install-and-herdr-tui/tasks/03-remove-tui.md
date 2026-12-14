# 03 退役 tools-herdr

[执行报告](../evidences/03-remove-tui.md) · [S4](../spec.md) · [V7、V8](../validation.md)

1. 精确删除 skills/tools/tools-herdr/。保留相邻的 tools-herdr-core/。清理 install.mjs 中 TUI 的 herdrIdentity 条目和当前安装提示，保留旧资料检测。
2. 核对 docs/usage/tools.md、docs/usage/herdr-coordination.md、Core 的 SKILL.md、scripts/persistence/tools.md 与 doctor 交接说明。用 node scripts/sync-doctor.mjs 同步模板并检查差异。保留历史 TUI 路径解析与必要许可。
3. 更新 scripts/check-package.mjs、tests/cli.test.mjs、tests/persistence-initialization.test.mjs、tests/persistence-roots.test.mjs。将依赖现行 TUI 的通用用例迁到保留的技能包，保留专门的历史资料保护用例。
4. 检查 CLI、交互、安装依赖和打包文件清单，确认用户项目中已有的 TUI 文件未被清理。核对可见变更说明与现行入口。
