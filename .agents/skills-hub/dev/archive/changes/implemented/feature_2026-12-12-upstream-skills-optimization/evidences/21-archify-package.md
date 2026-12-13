# 21 交付一个完整的 Archify 3.3.5 中文包

[验收票](../tasks/21-archify-package.md) · [规格 R4](../spec.md) · [Archify 逐文件清单](../../../../../../../../materials/archify/manifest.tsv)

2026-12-12，Windows，Node.js 24.21.0。在 `0a62643` 工作树上，使用固定来源 `0533457447cf40c351ac2a1744ab642053b88a01` 的完整 3.3.5 中文候选包。使用本仓安装器将候选包安装到隔离项目，以下命令中的 `bin/archify.mjs` 指该项目 `.agents/skills/zh-archify/` 内的入口。过程文件在本机 `temp/dev/opt-arch/`。

## 交付结果

[17 交付事务](17-archify-delivery.md)、[18 分析快照](18-archify-evidence.md)、[19 渲染导出](19-archify-render.md)、[20 查看器](20-archify-viewer.md)均使用同一 3.3.5 运行内容。独立安装名仍为 zh-archify。完成集成与包验证后，登记 66 个新映射及 143 个变更依据。所有 671 行均指向包内对应文件，并以各自来源 blob 为核对依据。

票中 605 和 671 指来源映射数。旧安装还包含一份 [OASIS Errata 01 Notices](../../../../../../../../upstream-skills/zh-archify/modules/code-analysis/import/vendor/OASIS-SARIF-2.1.0-Errata01-NOTICES.html)。临时组包首次清点时发现该差异，补回后重新安装验证，原包和最终包实际分别为 606 和 672 份。该声明与 [licenses 副本](../../../../../../../../licenses/archify/modules/code-analysis/import/vendor/OASIS-SARIF-2.1.0-Errata01-NOTICES.html)的 SHA-256 均为 8437fe5f749e0645081abb55a3e13ac2fe2c2f439b560c88b6f1c6a76855c6bb。16 份来源法律原件逐一按摘要核实。

[运行入口](../../../../../../../../upstream-skills/zh-archify/SKILL.md)保留来源元数据精度 3.3。[package.json](../../../../../../../../upstream-skills/zh-archify/package.json)、锁文件根版本与 skill-release.json 均为 3.3.5，开发依赖声明与锁文件一致，validateLocalRelease 通过。程序的 skillId 仍为 archify。保留两处 npm 打包用 .gitignore 适配、三处包内 TS 文档链接，以及 17 号报告所述并发写入保护。按 Git 模式比对旧文件，新增均为 100644，唯一 100755 是原有 bin/archify.mjs，未在 POSIX 主机实际执行。

## 验收

1. `upgrade.mjs` 对干净临时项目和 0a62643 的 3.3.4 旧安装分别调用本仓 createInstaller。首次结果为 install 和 replace，升级产生备份，第二次均为 unchanged。每次按排序后的相对路径及每个文件的 SHA-256 与本地运行包比对，672 份全部一致。没有创建业务持久化域。`install-release.log` 记录整体指纹 e0d0ca050d203fc9f92ddea04b15922d4a38f168e5963bc48a1704d50764670d。
2. `npm run check:upstream` 通过 doctor、中文图表交付、严格校验、实际浏览器门禁、两种并发写入拒绝、代码分析、固定提交、SARIF、架构漂移和本地 PR 构建。另设 ARCHIFY_CHROME 指向不存在的文件，browser-check 退出 2，返回 skipped、ok=false。未把跳过当作浏览器成功。见 `upstream.log` 和 `finalize/nobrowser.log`。
3. 离线执行 `npm run check:package` 通过，当前工作区 0.1.56 包含 73 个技能、1687 个分发文件，安装、命令、资源、许可与重复安装通过。Windows EPERM 跳过 73 个 Claude 链接，未验证链接可用性。此处记录本轮局部验收时的包，最终发行物由整批集成另验。见 `package.log`。
4. 更新映射后执行 `node scripts/validate-materials.mjs` 和 `npm run check`，本地清单、资源、安装包、链接及领域路径检查通过。见 `materials.log` 与 `check.log`。本票未重新获取远端 Git 树，未上传包或附件。全仓 check:full 由集成票执行。
