# 04 旧入口与派发交接

[原票](../tasks/04-herdr-handoff.md) · [验收设计](../validation.md) · 2026-12-14

基于 `72edcd08` 的本地工作树，Windows、Node.js 24.21.0。下述现场样本相对项目根 `temp/skills-hub/dev/2026-12-14-tools-playbooks/`，仅本机可查。

安装器以 v0.1.60 原包相对文件名、清单及字节摘要识别旧入口。旧主题非空时保守停止，先由 doctor 核对并归位。原仓自用 Core 五文件与原包一致，没有在途主题或本地 Claude 链接，已按原安装范围同步。

## 实际核对

`node --test tests/herdr-upgrade.test.mjs` 复现定制、在途和并发回滚，修复后通过。另从 Git 标签提取两个原包。只选 Core 后另一个旧入口保留。对两种入口以真实目录联接注入 EPERM，核对原本体摘要和原链接恢复，再模拟相对路径回读完成切换，旧包备份一致，重装 unchanged。

## 证据边界

本机演练脚本 `switch.mjs`。联接夹具只用于核对切换和失败恢复。没有改系统权限或验证跨挂载 worker。非空旧目录即便清单显示 done 也需核实。
