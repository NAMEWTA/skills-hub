# 升级、安装与回归

[对应任务](../tasks/03-verify.md) 于 2026-12-12 完成本地验收。基于 main 的 `fbd452f`，版本 0.1.57。

1. 从 `git archive` 取同步节点的原始模板。在临时 Home 通过 `install --skill home-website` 安装网站与日志、路由依赖。初始化新增 6 个文件并升级 11 个原版文件，模板冲突为空。保留定制设置、身份和日志。首次激活补齐 6 个已记录项目的 1,279 次提交，再运行得到 `unchanged`，各仓重采数量均为零。
2. 在 Node.js 22.14.0 下运行网站、项目日志、贡献、诊断与 Home Git 迁移测试，63 项全部通过。完成带用户图片的实际 VitePress 构建，独立生成的样站贡献汇总与首次构建相同。
3. Node.js 26.11.1 下，`npm run check`、`npm run check:full`、`npm run check:package` 均通过。完整回归 613 项，609 通过，0 失败，按环境跳过 3 个 Mihomo 集成用例和 1 个 Windows EPERM 用例。实际 npm 包核对 73 个技能、73 个同仓链接和 1,695 个分发文件，含重复安装。
4. 初次回归使用的系统临时目录已有异常的 `.git`，6 个 Home Git 测试按设计拒绝该祖先。指定独立 `TMPDIR` 后复验通过，保留原目录和边界判定。`git diff --check` 通过。

本机过程记录在 `temp/dev/home-portal/`，包括 `check-final.log`、`full-final.log`、`package-final.log`、`node22-final.log`、`final-upgrade.log` 和 `repro.log`。本次仅在隔离 Home 完成安装和激活，未发布 npm 包、推送代码或修改使用者的实际 Home 站点。
