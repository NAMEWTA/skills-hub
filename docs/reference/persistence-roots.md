# 领域持久化目录与迁移

技能包保存可复用的方法，领域目录保存目标项目的事实与过程。安装后的技能统一在 `.agents/skills/`，实际记录按 agents、home、dev、system、ops、tools、offices、learning 分开维护。安装器管理导航模板、项目根 `temp/` 和开发工作树的忽略规则。

## 约定

以下路径相对实际项目或运维工作根：

| 目录 | 职责 |
| --- | --- |
| `.agents/skills-hub/AGENTS.md` | 统一导航，按任务进入现有领域 |
| `.agents/skills-hub/version.json` | 上次成功安装的包版本，部分更新不推断未选技能版本 |
| `.agents/skills/<技能名>/` | 安装的完整技能，不存业务记录 |
| `.claude/skills/<技能名>` | 同仓本体的目录符号链接，不保存独立知识或配置 |
| `.agents/skills-hub/home/` | Home 的项目登记、用户配置、关系、管理知识、历史、Git 变更日志和协调摘要。细分 owner 见 [Home 说明](../home/overview.md) |
| `.agents/skills-hub/dev/changes/<日期-主题>/` | 当前需求、规格、架构与方案讨论、计划、进度、确认原型和正式验收 |
| `.agents/skills-hub/dev/changes/<日期-主题>/source/` | 远端 Issue 等来源的完整正文、可取得的讨论、来源元数据与必要方案附件 |
| `.agents/skills-hub/dev/notes/` | 术语、架构取舍、背景、错误经验与学习导读 |
| `.agents/skills-hub/dev/notes/subsystems/` | 项目现行子系统契约。分类的 `AGENTS.md` 按功能和别名引导到主题与直接调用方 |
| `.agents/skills-hub/dev/deploy/` | 既有项目部署档案和项目专用发布记录，按实际路径引用 |
| `.agents/skills-hub/dev/archive/changes/implemented/` | 已完成交付的历史 change |
| `.agents/skills-hub/dev/archive/changes/rejected/` | 有明确依据决定不实施的历史 change |
| `.agents/skills-hub/dev/archive/notes/` | 退役知识，按原分类保留 |
| `.agents/skills-hub/dev/project/` | 项目专用非秘密配置 |
| `.agents/skills-hub/agents/team/<team_name>.md` | 每队一份，含极简 YAML frontmatter（总上限、自治档位、熔断阈值）、四列角色与隔离表、派遣与交流拓扑、环境要求和通用规则。按本批选择使用，执行时核对实际资源 |
| `.agents/skills-hub/agents/dispatch/<主题>/` | [正式派遣记录](../usage/agents.md#正式派遣目录粒度与-dispatchmjs)。按独立协调批次建立，负责人维护极简 YAML 格式的 `topic.md`、`taskNN.md`、`reportNN.md` 与 7 列 6 态 `manifest.tsv`，支持 `dispatch.mjs` 只读态势核对与跨 `active` 主题去重 |
| `temp/skills-hub/worktree/<任务名>/` | 主检出下按需创建的 Git 工作树，根 `.gitignore` 排除 |
| `.agents/skills-hub/system/<host>/` | 主机配置、操作知识及 `changes/<change-id>/` 下的系统 Change |
| `.agents/skills-hub/tools/playbooks/` | 每个场景一份 Markdown，文件名给出 ID，同目录 `AGENTS.md` 按需建索引，升级保留 |
| `.agents/skills-hub/tools/playbooks/common/` | 可复用的项目规则，首条规则才建目录和 `AGENTS.md`，步骤用相对链接引用，重装保留 |
| `.agents/skills-hub/tools/runs/` | 确需恢复且无领域负责人时的单次摘要，正式结果归原业务位置 |
| `.agents/skills-hub/tools/prompt-audit/` | [项目指令审计](../usage/tools.md#主动维护项目指令)每轮或修订方案单独保存一份 Markdown，以 UTC 时间和方案摘要命名。确认后在原文件追加实施与验证记录，重装保留 |
| `.agents/skills-hub/tools/herdr/`、`.agents/skills-hub/tools/herdr-core/` | 仅供历史主题在原位置完成交接，保留原始身份及回执 |
| `.agents/skills-hub/offices/posters/<系列>/` | [海报系列知识](../../skills/offices/offices-poster/references/knowledge.md)保存已确认风格、口径、纠错经验及各期记录。上级 `posters/AGENTS.md` 按需建立。默认在系列内 `editions/<期次>/<版本>/` 保存正式海报、HTML 与附录，旁边的同名 Markdown 记录链接成品。中间稿放 `temp/skills-hub/offices/<系列>/<运行批次>/` |
| `.agents/skills-hub/learning/<完整技能名>/` | [学习方法](../usage/learning.md)各自维护专属目录。`learning-daily-insight/AGENTS.md` 记录学习线索和索引，每篇有 `YYYY-MM-DD-中文主题/article.md`，追问内容按序持久化为同目录的 `qa-01-追问主题.md`，有读后反馈或实际作答时追加到原文同目录的 `feedback.md`。草稿和日志归 `temp/skills-hub/learning/<完整技能名>/` |
| `.agents/skills-hub/learning/learning-tutor/<目标ID>/` | 六位序号、日期、类型命名的 Markdown 原件为唯一事实源，封装发布时的节点稿快照；系统学习启用后自动投影活页知识网 `nodes/<节点ID>.md` 与可重建的双层 `AGENTS.md`，支持随问随学、纵横织网与版本演进复核，详见[记录与投影](../../skills/learning/learning-tutor/references/persistence.md) |
| `temp/skills-hub/backups/<批次>/` | 保留的安装恢复副本，清理日志时跳过备份与工作树 |
| `temp/skills-hub/<领域>/` | 各域运行原件，位于目标项目根，由 `/temp/skills-hub/` 忽略 |
| `.agents/skills-hub/ops/registry/` | `INDEX.md` 提供索引，各主机档案记录身份、连接、单机运行事实及证据 |
| `.agents/skills-hub/ops/projects/` | 项目运维知识、`<项目>/<环境>/runbook.md` 和既有权威资料引用 |
| `.agents/skills-hub/ops/runs/` | 运维和部署的原始事实、步骤、摘要与可重建 `INDEX.md` |
| `.agents/skills-hub/prompts/<NN>-<slug>.md` | 安装后的独立通用提示词纯 `.md` 文件，供用户 `@文件名` 或传路径调用；不设子 `AGENTS.md`，重装保留未选条目与用户自建文件，详见[通用提示词](../usage/prompts.md) |
| `.agents/skills-hub/prompts/<prompt_name>/yyyy-mm-dd-<topic>/` | 每条提示词调用完成后保存的 `report.md` 和必要附件。`<prompt_name>` 为含编号、不含 `.md` 的完整名称。按任务开始日期和主题区分，续做时更新原报告 |
| `temp/skills-hub/prompts/<prompt_name>/yyyy-mm-dd-<topic>/<run-id>/` | 按次保存提示词的草稿、原始测量与日志，重跑另开批次。见[调用记录示例](../usage/prompts.md#调用记录) |

需要长期记录的其他领域按 `.agents/skills-hub/<domain>/` 扩展。`tech` 专项本身不持有记录。项目事故复用 `dev/notes/errors/` 或项目已有位置，过程证据沿用原任务所在领域。`upstream-skills` 只表示安装分组，不建立对应业务目录，也不强制独立上游技能改用 dev 的记录方式。

已有终端主题的位置和身份按[Herdr 历史交接](../usage/herdr-coordination.md#验收记录与附件)核对。新派遣由协调方在 agents 领域记录，工具只负责操作和返回结果。

只有同领域的技能可相互引用本域持久化与运行路径。`offices`、`system`、`tech`、`tools` 逐项选装，同域路径可见也不保证同伴技能、记录或脚本存在。跨域只传递用户授权的输入、结果和回执。用户指定组合可点名，仍禁止直接引用外域路径。详见[编写与验证边界](../maintenance/skill-authoring.md#通用方法与领域边界)。

[团队与派遣](../usage/agents.md)只在实际选队时读取团队文件。独立容量采样原件留 `temp/skills-hub/agents/`，已有开发验证原件仍留 `temp/skills-hub/dev/`，已有协调器维护预留时只记录引用。开发任务有适用记录就复用，缺失或过期时按当前执行环境核对，不以创建文件为前置。团队配置仅按用户明确请求创建，未指定名称时按主题生成，不预建默认团队或改写根项目指令。其他开发技能沿用本次任务上下文。

## Change 的来源与正式资料

实际获取并处理远端 Issue 或其他需求报告时，先按当前任务与稳定来源身份关联已有 Change；没有合适归属时建立最小 Change。来源身份包含平台实例、项目或仓库及原生 ID，不限 GitHub。多个来源可以属于同一 Change，重复获取复用已有归属。

`source/` 保存完整正文、可取得的全部讨论、来源更新时间、实际获取时点和必要方案附件。未取得的分页、附件和受权限限制的内容明确标注；源文与我们的分析分开。同源更新先保留旧版本，不能覆盖未保存内容。完整导入、更新和旧 `temp/skills-hub/dev/` 来源迁移方法归 [dev-issue-setup](../../skills/dev/dev-issue-setup/SKILL.md)。

从讨论具体需求起，逐轮把成果写回同一 Change，Plan Mode 和只读规划也照常保存。非执行阶段保持业务实现、数据与外部状态不变。规格、架构取舍、方案讨论、实施计划、确认原型和正式测试结论随 Change 纳入版本管理。独立决策访谈用 `decisions.md`，探路写 `map.md` 和 `questions/`；`brief.md` 承载需求背景与来源，`spec.md` 承载正式行为契约。正式规划依据规格保存 `plan.md` 和 `tasks/`。归档资料及旧 Change 的只读引用按真实位置查阅。源附件保存在 `source/`，原型资源跟随 `prototype/`。

已有 Change 中的 `breakthrough.md` 保留原位。后续用[架构降熵提示词](../usage/prompts.md#架构降熵示例)实施时，可提供原报告作为输入。新的基线、验证结果和决策保存在本次提示词的调用记录中。

现行正文按需建立并持续更新，单项事实沿用唯一归属。旧决定、否决原因和失效范围放到所属 Change 的 `history/<原相对目录>/<原名>_history.md`，同一原因只存一次。追溯时按题号和条目读取，归档时与正文一起移动。详见[当前文档与历史格式](../../skills/dev/dev-plan/references/document-history.md)。

文件是否保留由用途决定。源 Issue 的 JSON 导出、方案中的示意图或工具生成后经核实的正式结论，均不能仅因格式或生成方式归为临时文件。日志、重复截图、临时抓包和原始测量属于执行过程，按下节处理。

## 运行原件与验收

[本机反思索引](../../skills/dev/dev-reflect/references/session-index.md)在首次完成会话总结时写入 `temp/skills-hub/dev/dev-reflect/sessions.tsv`。同一会话仅保留最新摘要，保存不设行数上限，查询按需返回。索引仅限本机当前工作区。主机、绝对路径和检索摘要不随仓库或安装包分发。普通接续不读取它。

执行日志、调试截图录像、原始测量、临时响应、状态库和未经整理的工具输出不进 Git。开发 task 用目标项目根 `temp/skills-hub/dev/<change-id>/tasks/<task-stem>/<run-id>/`，其中 `task-stem` 是票据去掉 `.md` 的名称；组合验证用 `temp/skills-hub/dev/<change-id>/integration/<run-id>/`。主机诊断用 `temp/skills-hub/system/hosts/<host>/<change-id-or-topic>/<run-id>/`，派遣附件按需存放在 `temp/skills-hub/agents/<主题>/taskNN/<运行名>/`，终端诊断原件由工具方维护。重跑和并发用新目录，只有确需保留才创建。来源和正式结论按上节跟踪；源码、可复用测试、模型、确认原型、发布制品和恢复备份沿用各自位置。

执行 task 首次有实际结果时，在 `evidences/` 写与票据完全同名的普通 `.md`。该目录只存这些报告，复验更新原文件。验收时核对所验票据的报告和实际结果。整体验收通过且达到指定交付点后才写 Change 根的 `evidence.md`。纯查询不为附件建任务。

Git 忽略不是权限隔离，也不取消跟踪。保存运行过程原件前核对目标确实被忽略且未跟踪；来源和正式资料则核对目标未被忽略并纳入版本管理。安装器只移动旧领域目录，不按内容重新分类。本次发现误放的来源或正式资料时，先核对归属、迁入并修复引用，验证可读和 Git 跟踪后再按授权处理旧副本。详细报告和只读目录检查见 [dev-verify 取证方法](../../skills/dev/dev-verify/references/evidence-storage.md)。

## 安装时初始化

[初始化模块](../../scripts/init-persistence.mjs)维护统一入口和项目版本。选择任一业务域、通用提示词或迁移旧域都会保护 `/temp/skills-hub/`。各域另按选择管理固定导航。

| 选择包含 | 创建或更新的导航 |
| --- | --- |
| 任意 dev 技能 | dev 领域的九份 `AGENTS.md`；根 `.gitignore` 的 `/temp/skills-hub/` |
| 任意 tools 技能 | `.agents/skills-hub/tools/AGENTS.md` 与根 `/temp/skills-hub/` 忽略项，不预建剧本、审计报告或运行记录 |
| 任意 system 技能 | `.agents/skills-hub/system/AGENTS.md`；根 `.gitignore` 的 `/temp/skills-hub/` |
| 任意 ops 技能 | `.agents/skills-hub/ops/AGENTS.md` 与根 `/.agents/skills-hub/ops/**/env.md` 忽略项 |
| 任意 home 技能 | `.agents/skills-hub/home/AGENTS.md`；根 `.gitignore` 的 `/.agents/skills-hub/home/local.json` |
| `offices-poster`，含 `--domain offices` 和 `--all` | `.agents/skills-hub/offices/AGENTS.md` 与根 `/temp/skills-hub/` 忽略项。安装不预建系列目录和记录，重装保留全部系列资料 |
| 任意 learning 技能 | `.agents/skills-hub/learning/AGENTS.md` 与根 `/temp/skills-hub/` 忽略项，安装和重装不写专属目录 |
| [技术专项](../usage/tech.md)，含 `--domain tech` | 只共用项目入口和版本。新项目单装不建业务域、运行目录或忽略项，混装按其他所选领域处理 |
| [通用提示词](../usage/prompts.md)，含 `--domain prompts` 与 `--prompt` | 维护共享入口、版本和 `/temp/skills-hub/` 忽略项，复制选中的 `.md` 文件。单装不建子 `AGENTS.md`、技能目录或 Claude 链接，不预建调用记录或临时目录。重装保留报告与附件 |
| 仅其他文档技能或独立上游技能 | 保留项目入口和版本记录，无领域导航。文档交付到任务指定位置 |

安装器导航模板归 `scripts/persistence/`。dev、system、ops、tools、offices、learning 的固定导航沿用全文托管。Home 导航在文件缺失时创建，已有普通文件保留原字节及修改时间。Home 的方法随技能包更新，入口内容由 `home-knowledge` 按用户授权维护。根 `AGENTS.md` 由项目维护。已有业务记录随旧目录整体移动，不改正文。

安装器只初始化最终选中的业务领域。正文引用、建议调用和历史目录都不会扩大范围。交互确认时显示最终选择，未选领域的内容与修改时间保持不变。已选 dev、ops、home、system 的安全旧目录从 `.agents/<领域>/`、`temp/<领域>/` 分别移入两处 `skills-hub/`，遇冲突不合并。见[版本与迁移](../usage/installation.md#项目版本与目录迁移)。

`list`、`--help`、`--version`、确认安装前取消、非法选择和 `install --dry-run` 不初始化。执行中取消时，按[交互安装说明](../usage/installation.md#交互选择)核对实际结果。失败回滚及路径检查见[安装契约](../usage/installation.md#更新与冲突)。

选择任一 agents 技能只补本域 `.agents/skills-hub/agents/AGENTS.md` 和共享安装项。其余子目录在真实内容出现时建立。选择 ops 不预建 registry、projects 或 runs，选择 system 不预建主机目录，选择 home 不预建 registry、profile、SOUL、默认团队、知识、历史或任务目录。

目录说明提供职责与导航，不保证宿主递归加载。使用相关技能时显式读取所需导航，已有 docs、ADR 和部署手册继续引用真实位置。普通 Markdown 只保存凭据用途和安全引用。项目明确指定的本地凭据文件（例如项目选用的 `env.md`）可由原部署流程保存实际值，不随技能、操作记录或发布制品分发。

## 开发任务的收尾

活跃 change 使用 `<YYYY-MM-DD-slug>/`。只有交付完成或明确决定不实施时，`dev-archive` 才按结果移动到 implemented 或 rejected，并加 architecture、feature、bug-fix、refactor、process 之一的主类型前缀；沿用创建日期。

暂缓、阻塞、未决定和必要交付未完成的任务仍留 changes。implemented 不自动表示上线，rejected 需要真实的不实施依据。移动后修复路径和入链，旧历史不自动批量迁移，完整方法见[change 收尾](../../skills/dev/dev-archive/references/change-closure.md)及[知识与归档](knowledge.md)。

## ops 运行事实

registry、projects、runs、incidents、lessons 和可重建 index 按真实内容建立，没有源码仓库也可使用独立运维根。项目发布记录按实际位置只读引用，不复制竞争的 releases 历史。

`ops-execute` 创建或接续主 run，内部协作留下步骤；按服务器、服务和项目查询都引用同一记录集。run 请求、不可覆盖步骤及真实后端 execution 是事实依据，摘要和索引可重建。writer 与本地锁约束协作写入，不代表远端授权或跨控制端互斥，详见[运行记录](../operations/overview.md#一次操作怎样留记录)。

项目专属运维技能源码放在实际项目或指定私有仓库，再按宿主机制加载。通用包不保存项目秘密、IP 清单和事故历史。

## Home 的知识与协调资料

Home 安装只建立导航和本机路径忽略规则。setup 按需写 `repos.json`、`local.json` 与 `context/`。初始化不创建或选择团队，不维护派遣默认。项目登记地图默认只读生成，显式导出时才写派生 `repos.md`。map 写 `relations.md`，knowledge 写 `notes/` 等现行知识，history 写 `history/` 等历史。`home-tasks` 在 `coordination/<主题>/` 保存 Home 直接任务、回执和验收状态，用主题 `status.tsv` 和全局 `all.status.tsv` 展示状态。

完整 Home 初始化由 setup 合并或复用根短指针，使其指向 `.agents/skills-hub/home/AGENTS.md`。knowledge 按授权维护 Home 主入口的渐进式披露和资料指针。可选 `.agents/skills-hub/home/SOUL.md` 保存尚无现成 owner 的长期合作原则，profile/preferences 继续由 setup 维护。AGENTS/SOUL 采用读基线、最小编辑、写前复核和回读，独立于知识 CLI 的主题写锁。

显式建立 Home Git 时，各领域正式资料和 `.agents/skills/` 本体可随 Home 提交。运行原件放执行仓库根的 `temp/`，Home 可用 `temp/skills-hub/home/`。正式正文保存使用结论、明白理由和接续工作需要的事实，换机时可脱离旧机原件阅读。项目 checkout 与本机配置继续按各自边界维护。换机恢复使用同仓 `home-setup` 入口。 [Home Git 方法](../home/overview.md#从已提交的-home-换机)

`home-project-changelog` 在 `.agents/skills-hub/home/website/changelogs/<repo-id>.json` 保存每仓的成功区间、任务、Git 依据、提交月份和游标。数据可以脱离网页独立使用并随 Home 提交。候选与取证原件用 `temp/skills-hub/home/` 或系统临时目录，分仓锁和同目录临时文件按 Home Git 规则排除。升级已有 Home 时用日志技能的迁移命令一次性读取旧 Markdown 和 `state.json`。[分仓 JSON](../../skills/home/home-project-changelog/references/schema.md)

`home-website` 在用户选用后生成 `.agents/skills-hub/home/website/`。包锁、展示配置、`contributors.json` 身份映射、`assets/projects/` 和 `assets/contributors/` 中的选定图片、模板与脚本可随私有 Home 版本管理。身份表可含作者邮箱，需核对仓库可见范围。日志技能从成功节点重建 `contributions/<repo-id>.json`。该目录和网站的 `node_modules/`、`.cache/`、`dist/` 与刷新锁是本机状态，静态主机只取得通过构建检查的 `dist/`。

项目内部知识由当地 Agent 读取维护。派遣技能的任务、回执、日志与当前执行状态留在相应协调仓库；它们不因上层是 Home 而改写原有目录或方法。跨 owner 的忘记请求明确范围、分别处理源资料和派生入口，不宣称 Git 历史、备份或宿主私有存储已一并删除。完整规则见 [Home 方法归属](../home/method-ownership.md)。

## 从早期 `.agents/wtadev/` 迁移

运行 [tools-doctor](../usage/installation.md#自动升级已有项目) 可迁移已核实的旧资料。普通 install 不处理这一代目录。逐项核对方法如下。

1. 清点旧目录和目标目录，核对所属项目，保存文件、链接、权限及备份位置，避免输出凭据。
2. 将 `system/<host>/` 对应到 `.agents/skills-hub/system/<host>/`；将 changes、notes、deploy、archive、project、context 对应到 `.agents/skills-hub/dev/` 的同名子目录。
3. 目标不存在时复制并核对字节；相同内容保留一份；不同内容逐项按语义和证据合并，不能用整目录覆盖丢弃历史决定。
4. 修复根规则、主题索引、规格、手册和文档链接。按当前代码及环境核对现行事实，有历史价值的旧记录注明历史范围。
5. 验证读取、引用和资料完整性，保留备份。按用户明确要求和验证结果决定是否清理旧路径。

后续记录直接写入对应领域，避免维护两份现行知识。

## 执行与验证

技能入口、模板和参考使用所属领域的当前路径。安装导航之外的业务目录按需建立，不为小任务创建空记录。维护检查核对自有运行技能中弃用的 `wtadev` 路径及误挂开发根的系统记录；来源原件和历史发布保持当时语境。

文档保存的是当前目录契约。某次初始化、迁移、验收或发布的实际结果写入所属 change 或 deploy 记录。
