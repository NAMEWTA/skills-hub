# dev-memory 验收

[开发记忆](../tasks/dev-memory.md)已接入需求、规格、计划、实施、诊断、审查与验证。规格完整仍查相关历史，已有适用依据直接复用。项目事故由 dev-postmortem 复核，dev-archive 维护错误主题和索引。项目记录与通用技能源仓分开。

`node --test tests/knowledge-links.test.mjs tests/change-closure.test.mjs` 通过 13 项。包括旧别名、同症不同原因、改名断链、行号、失效标题、目录联接、退役提示和重装后保留原索引。本仓 `node skills/dev/dev-archive/scripts/check-knowledge.mjs --root .` 核对 14 份文档与 165 条本地链接，0 错误、0 提示。检查范围限受支持的链接格式，代码语义与实际触发需另查。
