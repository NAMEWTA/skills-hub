# 开发循环的规划范围

[实施票 03](../tasks/03-planning-section.md)。Windows、Node.js v24.21.0，原始基线 `9923e853`。

## 改动前

在隔离夹具使用新增的选节用例，运行 `node --test --test-reporter=spec --test-name-pattern="开发循环可单独预检规划" tests/playbook.test.mjs`。原版按“从需求到可实施的 Change”选择时退出 1，报告找不到标题。原“规划与实施”同时识别规划和实施。失败输出存于 `temp/skills-hub/dev/2026-12-31-requirement-to-change/tasks/03-planning-section/initial/red.log`。

## 改动后

同一用例已通过。最终从仓库根按[票据命令](../tasks/03-planning-section.md#验收)运行两组测试和源包预检。26 项测试全过，无跳过。每次调用前后比较隔离项目的相对路径和文件字节，包括索引和已安装技能。检查器始终返回 `executed=false`，未登记示例或创建开发记录。

| 范围 | 检查结果 |
| --- | --- |
| 单装、仅选装整理与规格及计划、装齐规划所用方法 | 规划节分别解析 0、3、8 个不同的入口，按需缺口分别为 8、5、0。必需缺口始终为 0 |
| 源包及本仓已启用副本 | 均为 10 处引用、8 个不同入口、9 处需结合输入判断的条件。无实施及外部交付引用 |
| 完整循环及后续章节 | 整份解析 14 个不同入口。实施只有 `dev-build`，审查与验证有审查、验证和诊断，交付有 PR 和归档 |
| 同一位置更换版本 | 保存基线预检结果。改为新正文后以旧摘要和 `--compare` 核对，退出 2 并要求复核。直接用旧标题选新正文退出 1。恢复原文后比较为 `match`，退出 0 |

在 `temp/skills-hub/dev/2026-12-31-requirement-to-change/tasks/03-planning-section/final/` 保留测试日志、两处入口输出及 `resume-rzI2kb/` 的版本对比。通过旧标题失败的对照，确认接续时须保留旧正文。未对用户现有剧本做迁移。

预览只检查文件与条件。这项无写入检查针对检查器，实际规划另查 Change 中的记录。实际以规划节交回材料、改答与按明确授权接续的走查见[交接报告](02-ready-change.md)。检查器不负责执行、审批或恢复业务进度。真实外部交付、定时执行未触发。

## 只读预检与实际规划

在 `temp/skills-hub/dev/2026-12-31-requirement-to-change/integration/persistence/west/ledger` 安装九个相关包后，用 `--file` 和 `--section` 预检。解析 8 个不同的入口，文件树与内容摘要未变。随后实际指定同一节，已明确月结入账与失败规则，只要求只读规划。试用者没有追加提问，开发方在 `2026-12-31-month-apply` 中保存简报、剧本原文、规格、一张票及计划。原文与所选版本相符，21 处链接均有效。

对比预检、规划前和交付后的路径及文件内容。Change 外无改动，没有工具域重复记录、占位报告或业务实施。专项回归 26 项全过，记录在 `temp/skills-hub/dev/2026-12-31-requirement-to-change/tasks/03-planning-section/persistence/suite.log`。
