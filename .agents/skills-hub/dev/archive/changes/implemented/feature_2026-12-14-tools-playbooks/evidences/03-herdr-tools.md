# 03 Herdr 领域调整

[原票](../tasks/03-herdr-tools.md) · [验收设计](../validation.md) · 2026-12-14

基于 `72edcd08` 的本地工作树，Windows、Node.js 24.21.0。下述现场样本相对项目根 `temp/skills-hub/dev/2026-12-14-tools-playbooks/`，仅本机可查。

两包和资产分别迁到 `skills/tools/tools-herdr/`、`skills/tools/tools-herdr-core/`，保留 TUI 和 Core 控制前提。更新两份材料清单中的运行映射、说明和来源声明。未改原始上游快照。

## 实际核对

`node --test tests/herdr.test.mjs tests/persistence-roots.test.mjs`。从回执目录回读真实附件，核对终端编码、空格、同号回执和不存在的附件。隔离单装两包逐文件比对，十份文件都与源码一致，未创建 system 业务根。

## 证据边界

本次无明确终端控制请求，没有在真实 TUI 或远端 Core 中派发任务。跨机器挂载仍待实测。
