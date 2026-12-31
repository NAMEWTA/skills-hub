# skills-hub 开发约定

本仓库维护中文 Agent Skills 与独立通用提示词。`skills/` 保存按领域整合的运行包，`upstream-skills/` 保存独立上游技能的一对一中文运行包，两类都以使用者项目的 `.agents/skills/<技能名>/` 为完整本体，并由同仓 `.claude/skills/<技能名>` 目录符号链接提供兼容入口。`prompts/` 保存与 `skills/` 同层级的独立通用提示词，每条提示词是一个独立 `.md` 文件，选中后以纯文件安装到 `.agents/skills-hub/prompts/`，不建软链或快捷指令。

## 开发与维护宗旨

本仓库持续学习成熟项目的工程方法。先查现有技能怎样解决同一问题，再用相同失败场景与合法对照比较实际效果、适用前提和维护成本。主动寻找反例，独立判断保留、拒绝、暂缓、优化、融合或重构。外部项目也可能做得更差。明确收录或翻译时才按独立上游规则完整核对。

自有技能只写能改变工程判断的可复用经验，尤其是具体错误、触发条件、排查与验证、反例和知识失效边界。去掉通用语法和入门讲解。遵守[领域与单装边界](docs/maintenance/skill-authoring.md#通用方法与领域边界)。持久化与临时路径只在同域内引用，跨域用任务输入、结果和回执交接。`agents`、`offices`、`system`、`tech`、`tools` 域内也逐包独立，不能预设同伴已安装或已初始化。只有用户点名的范围可直接写其他领域的技能名，例如四份剧本示例可按需调用 `dev-*`。点名不开放外域路径或操作权限。学习来源与版本只在 [materials/](materials/README.md) 维护，运行技能不写出处。分发许可和必要署名另按第三方声明保留。

仓库迭代以当前最合适的设计为准，无需向后兼容。技能、模板或配置约定变化时，同步更新生成与使用它们的入口；已有项目由使用者重新激活相应技能，按现行约定初始化。

## 共通约束

- 保留完整方法的步骤、判断、表格、数值、例子和反例。入口按任务指向完整参考；方法各有唯一归属，调用者沿用同一任务和证据。
- `skills/` 使用 `<domain>-xxx` 名称，frontmatter 只包含 `name` 和 `description`，内容为中文，本地资源引用留在本技能内。`upstream-skills/` 使用 `zh-` 名称，保留原结构、完整资源、执行命令及必要 metadata。两类名称都与目录一致，使用小写连字符、不超过 64 字符，安装名全局唯一。
- `prompts/` 顶层只放在用的 UTF-8 小写 `.md` 文件。退役时将原文件移到唯一允许的子目录 `prompts/retired/`，不再发现、安装或打包，留给用户清理。文件名用唯一两位起序号加小写连字符（`<NN>-<slug>.md`，不含 `.md` 不超过 64 字符，禁止 `AGENTS`/`README`/`SKILL` 保留名）。frontmatter 仅含 `name`（与去后缀文件名一致）和中文 `description`（严格 ≤ 20 字）。正文单文件自包含，禁止本地相对文件链接，不受 `SKILL.md` 入口预算限制。
- 每条提示词正文都要用实际 `name` 写明调用记录目录 `.agents/skills-hub/prompts/<prompt_name>/yyyy-mm-dd-<topic>/` 和运行原件目录 `temp/skills-hub/prompts/<prompt_name>/yyyy-mm-dd-<topic>/`。调用后保存必要文件或 Markdown 报告，给出路径。安装只复制所选提示词到 `.agents/skills-hub/prompts/` 并维护共享入口、版本和临时目录忽略项，不预建报告、软链、快捷指令或子 `AGENTS.md`。
- 独立中文技能按原文逐项翻译，保留代码与技术标识，安装名和必要交叉引用使用本仓名称。额外的来源归属、翻译声明和适配说明集中维护于[第三方声明](THIRD_PARTY_NOTICES.md)，法律原文保留在 `licenses/` 和上游本来包含的 LICENSE、NOTICE 等文件中。
- `materials/` 不参与技能发现和安装，也不作为任务指令加载。原件保留选定 Git 快照的路径、字节和执行位，中文对照按同路径维护。普通维护不执行来源脚本、CI、hook 或依赖安装；已有状态图回放仅在隔离临时目录使用固定 corpus，包括其 `view.mjs` 投影配置，边界见[验证指南](docs/maintenance/validation.md)。显式同步按固定提交更新所选来源，只有实际核对后才更新运行采用依据。
- 本项目维护代码、测试和自编技能执行工具使用 JavaScript 与 Node.js 22.14+。独立上游包保留来源工具及实际运行前提，材料保留原扩展名。`offices` 随包导入的原生工具按[质量门禁](docs/maintenance/skill-quality.md#javascript-运行约定)逐文件核对路径与摘要。
- 在安全与权限边界内，用户当前的明确指令优先于技能的默认流程。只要求查看时只读，明确要求确认时，只暂停依赖该确认的操作。复用已有授权、决定和记录。根据任务需要选择工程与验证方法，不新增流程 JSON、固定模型或重复审批。
- 项目资料从[统一入口](.agents/skills-hub/AGENTS.md)进入，按 agents、home、dev、system、ops、tools、offices、learning 分域保存。`tech` 为独立选装的技术专项，不设持久化或运行根。学习方法按完整安装名在 `.agents/skills-hub/learning/` 下各自维护资料。海报系列知识归使用者项目的 `.agents/skills-hub/offices/posters/`。各域运行原件放项目根 `temp/skills-hub/<领域>/`。安装器只自动迁移选中领域内可安全移动的旧目录，冲突交 `tools-doctor` 核对，安装时保护 `/temp/skills-hub/`、Home 本机映射和 ops 环境文件。清理日志时保留工作树与安装备份。独立上游技能不新建业务域。

## 文档职责

README 说明用途、安装和导航，AGENTS 保存共通开发约束与阅读指针，CHANGELOG 记录用户可见的版本变化。`docs/` 维护可重复使用的指南与规范，第三方许可和归属归[第三方声明](THIRD_PARTY_NOTICES.md)。

改功能、查取舍或排错时，从[开发导航](.agents/skills-hub/dev/AGENTS.md)按需读[项目知识](.agents/skills-hub/dev/notes/AGENTS.md)及命中分类，核对当前实现和直接调用方。追溯已结束任务的规格与验收读 [Change 归档索引](.agents/skills-hub/dev/archive/index.md)。收尾时同步受影响的指针，通用约束变化才改根入口。

远端 Issue 或其他需求报告先关联已有 Change，没有合适归属时建立最小 Change；完整来源正文、可取得的讨论和必要方案附件保存到其 `source/` 并纳入 Git。规格、架构取舍、方案讨论、实施计划、确认原型与正式结论随 Change 跟踪，来源更新保留版本。完整方法由 `dev-issue-setup` 维护，资料分类见[持久化规范](docs/reference/persistence-roots.md)。

讨论具体开发需求、Plan Mode 和只读规划都将当轮成果写回同一 Change。非执行阶段保持业务实现、数据与外部状态不变。规划不建占位报告。执行 task 首次有实际结果时，在 `evidences/` 写与票据完全同名的普通 `.md`，复验更新原报告。验收时核对本次范围的报告和结果；整个 Change 完成后才写根 `evidence.md`。日志、调试截图和测量等运行过程原件留 `temp/skills-hub/<领域>/`，按资料用途区分，不凭文件扩展名或生成工具判断。长期项目知识写入 `.agents/skills-hub/dev/notes/`；记录实际完成范围和未验证事项。

## 按任务阅读

| 当前任务 | 读取内容 |
| --- | --- |
| 编写或修改文档、PR 说明 | [dev-writing](skills/dev/dev-writing/SKILL.md)，按其中指针读取对应写作方法 |
| 编写或整合技能 | [技能编写指南](docs/maintenance/skill-authoring.md)、[开发约束](docs/maintenance/development-constraints.md) |
| 维护或收录通用提示词（`prompts/`） | 本仓专用 [skills-hub-prompts](.agents/skills/skills-hub-prompts/SKILL.md)、[通用提示词说明](docs/usage/prompts.md) |
| 维护技术专项和跨端行为 | [技术专项选装与复核](docs/usage/tech.md)、[开发方法归属](docs/development/method-ownership.md) |
| 持续跟踪实战项目、比较与提炼工程方法 | 仅在本仓由维护者发起，按 [skills-hub-upstream 的实战学习方法](.agents/skills/skills-hub-upstream/references/practice.md)核对范围、证据与适用条件，不同步外部项目的资料 |
| 全量同步上游、评审技能体系、查历次升级结果或接续已审核的计划 | 本仓专用 [skills-hub-upstream](.agents/skills/skills-hub-upstream/SKILL.md)。单独点名运行一轮，审核后说“开始实施”接续同一 Change。查历史用 `review.mjs history` 回读对应验收 |
| 调整方法归属或开发阶段衔接 | [开发方法归属](docs/development/method-ownership.md)、[开发流程](docs/development/workflow.md) |
| 维护团队配置、派遣或多级协作 | [团队与派遣](docs/usage/agents.md)、[领域持久化](docs/reference/persistence-roots.md) |
| 维护 Home 技能、用户配置或跨项目协作 | [Home 说明](docs/home/overview.md)、[Home 方法归属](docs/home/method-ownership.md)、[Home 验证](docs/home/validation.md) |
| 维护运维技能 | [运维说明](docs/operations/overview.md)、[运维方法归属](docs/operations/method-ownership.md) |
| 维护文档处理技能 | [offices 用法](docs/usage/offices.md)、[办公文档来源](materials/README.md#办公文档来源) |
| 维护学习技能 | [学习方法](docs/usage/learning.md)、[领域持久化](docs/reference/persistence-roots.md) |
| 翻译、更新来源或核对运行映射 | [资源组织](docs/reference/resources.md)、[上游独立技能](docs/usage/upstream-skills.md)、[资料维护](materials/README.md) |
| 维护剧本、终端协作与升级修复 | [工具与剧本](docs/usage/tools.md)、[Herdr 协作](docs/usage/herdr-coordination.md) |
| 修改安装、备份或持久化 | [安装契约](docs/usage/installation.md)、[领域持久化](docs/reference/persistence-roots.md) |
| 修改学习、知识或归档方法 | [知识与记忆](docs/reference/knowledge.md) |
| 修改校验、入口预算或 Git hooks | [质量门禁](docs/maintenance/skill-quality.md) |
| 修改 npm 分发或发布流程 | [版本发布](docs/maintenance/release.md) |

## 验证改动

文档修改核对链接、命令与实际行为。技能和材料改动运行 `npm run check`；影响安装、执行或校验行为时运行 `npm run check:full`；影响分发时运行 `npm run check:package`。其余检查按任务风险选择，使用隔离项目验证写入行为。

结构检查不能代替全文翻译核对或真实行为验证。对可逆文字修改不增加重复测试，缺少实际运行条件时明确验证边界。
