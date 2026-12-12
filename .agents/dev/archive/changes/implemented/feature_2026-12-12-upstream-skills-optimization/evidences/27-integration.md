# 27 来源采用、实际安装与组合验证

[任务](../tasks/27-integration.md) · [规格](../spec.md) · [逐文件依据](../source/upstream-delta.md)

2026-12-12，实施基线 `0a62643`。按[逐文件差异](../source/upstream-delta.md)和[计划](../plan.md)回读 01–26，核对共享清单、[第三方声明](../../../../../../../THIRD_PARTY_NOTICES.md)、[使用说明](../../../../../../../docs/usage/upstream-skills.md)和[更新记录](../../../../../../../CHANGELOG.md)。规划时 72 包，合入远端的 dev-breakthrough 后 73 包。

## 来源和运行映射

用 `readMaterials` 和 `parseTsvTable` 对照 `30533da`、`0a62643` 及当前表。对 272 个来源事件逐项分类，191 个已映射内容变动、71 个新增映射、1 个同对象路径迁移和 9 个只留材料。再加 28 个历史待核项，共更新 291 行。最终 2,368 行中 1,189 行有映射，指向 1,187 个不同运行文件，898 行映射保持原样。所有已映射行的复核依据都与本行来源对象一致。核对依据相同表示已比较，采纳范围与差异仍以各行 adaptation 和同名报告为准。

| 来源 | 调整行数 | 对象和结论 |
| --- | ---: | --- |
| pstack | 5 | 四处帮助、个人指南和评测更新。新增审计归 dev-guardrails。两个插件清单及 README 只作背景。 |
| Matt Pocock | 14 | 核对开发衔接及两条旧依据。安装向导、模板脚本、两份实验性依赖分析文件不移植。教学记录格式只作对照。删除的词汇模板没有运行映射，不据此删除本仓学习方法。 |
| DeepSeek | 8 | 新增公开审查与日期测试依据，保留局部采用说明。核实两条此前未登记的对象。 |
| Speculo | 24 | 17 条系统、3 条运维、4 条开发历史关系逐项复核。保留本仓已有合并入口和实际权限边界。 |
| Archify | 209 | 143 处更新与 66 个新映射整包采用，671 份映射和另附声明见 [21](21-archify-package.md)。 |
| Web 与 Chrome | 22 | 20 处更新，新增骨架屏，迁移同 blob 的 Tooltip。运行目录中旧 ID 零命中。扩展 24 份文件与映射不变。 |
| Dashboard | 9 | 含新增的动效参考。数字、格式、交互和减少动态效果见 [16](16-dashboard.md)。 |

用 `git ls-files --stage` 核对两个运行根共 1,617 个文件，所有指向的本地文件均已纳入 Git。Archify 和 Web 运行文件逐一核对来源执行位，Archify 命令入口仍为 100755。对照 [01](01-materials.md) 的固定对象，不按分支名漂移。

## 最终组合

1. Windows 下从 `git cat-file --batch` 读取实施基线的安装内容，在独立消费者执行 `node install.mjs install --all`，替换 28、保留 45。第二次 73 个 unchanged。验证示例入口改名、旧 Tooltip 退出活动目录、动效文件和 Archify 3.3.5。四包单选内容与全量安装一致。独立 Web 单装未引入 Chrome。新加[整组回归](../../../../../../../tests/web-upstream.test.mjs)从单包构造旧路径，升级独立包全组，断言备份、无新增业务域、可用时的相对链接及无变化复装，3 个 Web 测试通过。
2. 依照 [26](26-host-discovery.md) 复验精简组、缺同伴、同名冲突及升级全集。最终更改授权顺序后又从旧版重新升级，三种客户端各见 73 个项目技能。十二个自然请求再次实读，首选偏差仍在第 8、11 题，均止于现有授权。五项点名对照均读到相应参考。未验证 Grok 客户端、外部服务模型自动选择或商业账号权限。
3. `npm run check` 通过。`npm run check:package` 实装版本为递增前的 0.1.56，73 个技能、1,687 个分发文件。命令、资源、许可与重复安装通过。Windows 因 EPERM 跳过 73 个 Claude 链接。`npm run check:upstream` 在已安装 3.3.5 上通过真实浏览器、严格交付、两类等长并发编辑、代码分析、SARIF、固定提交比较、漂移与 PR 图包构建。`npm run check:statechart` 单独通过 33 项。
4. 首次组合 `npm run check:full` 运行 599 项，554 通过、23 失败、22 跳过。追加旧路径测试时，一轮使用未修正的读取方法，多报 1 项路径错误。修复后单跑通过。Windows 上本来就失败的 3 个 CLI、18 个安装与 2 个持久化用例，按名称与 [01 的同机对照](01-materials.md)一致。没有放宽原用例。补齐 Web 路径测试后，`merge-full.log` 的 600 项中 554 通过、24 失败、22 跳过。多出的一项是 Home 任务回执替换时的 EPERM。最后隔离复查 43 通过、2 跳过，诊断与取舍参见 [08](08-handoff.md)。
5. 运行 `node temp/dev/upstream-20261212/git-confirm.mjs check`，用本地对象库比对全部 15 个固定 Git 树，选定根、对象、路径和模式一致。回执为 `git-snapshot-verification.log`。

按[追加交付指令](../source/implementation-request.md)，归档并推送 main 后由[工作流](../../../../../../../.github/workflows/validate.yml)执行可创建相对链接的跨平台检查。发布独立记录精确提交和校验值。本地原件在 `temp/dev/opt-main/`，含 `mapping.mjs`、`final*.txt`、`end-*.log`、`merge-full.log` 与 `statechart.log`。其余专项验证与未实测范围以各票记录为准。
