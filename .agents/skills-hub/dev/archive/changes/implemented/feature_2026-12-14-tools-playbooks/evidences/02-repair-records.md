# 02 资料修复与清理

[原票](../tasks/02-repair-records.md) · [验收设计](../validation.md) · 2026-12-14

基于 `72edcd08` 的本地工作树，Windows、Node.js 24.21.0。下述现场样本相对项目根 `temp/skills-hub/dev/2026-12-14-tools-playbooks/`，仅本机可查。

补齐随包诊断与修复、出处核实、交接和清理方法。检查工具仅作只读盘点，实际修复由 Agent 按业务含义执行。

## 实际核对

`node --test tests/tools-doctor.test.mjs` 通过四项。另在 `doctor/project/` 单装，用已装 `scripts/inspect.mjs` 和方法核对双根 dev。诊断前后逐文件身份、mtime、摘要一致。补九份缺失导航，合并 A-17 两端正文与独有日志，保留相同 glossary，修复当前指针并迁入临时记录。中途加入 `.rescue` 后重新核对并保全。复查为 11 项 present、1 项 Home user，旧项 0。

## 证据边界

本机 `doctor/diagnosis.json`、`doctor/interrupted.json`、`doctor/final.json`、`doctor/repeat.json` 记录过程。只有隔离样本接受了修复，未对用户其他项目做清理。未穷举异名冲突、断电和所有外仓状态。
