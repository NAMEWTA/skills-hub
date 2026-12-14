# GitHub · NAMEWTA/skills-hub #29

- [feat(tools): 拆分跨领域工具技能，新增统一 Markdown 剧本与 tools-doctor](https://github.com/NAMEWTA/skills-hub/issues/29)
- 实例 `github.com`，项目 `NAMEWTA/skills-hub`，编号 `29`，原生 ID `6982513520`，节点 `I_kwDOVlzaL88AAAABoDCzcA`。
- 作者 NAMEWTA。状态 `open`，无标签。
- 创建于 `2026-12-13T15:28:14Z`，最后更新 `2026-12-13T23:11:54Z`。通过 GitHub REST API 取得，正文复读时间为 2026-12-14 00:32:34 UTC。
- [评论](https://api.github.com/repos/NAMEWTA/skills-hub/issues/29/comments)与[时间线](https://api.github.com/repos/NAMEWTA/skills-hub/issues/29/timeline)已分别遍历分页。评论共 0 条。时间线仅有 1 条改名事件。正文含嵌入式 Markdown 示例、Mermaid 图与参考文献，未发现独立上传附件。
- 2026-12-13T23:11:54Z，NAMEWTA 将标题从「feat(tools): 拆分跨领域工具技能，新增用户 Markdown 剧本的创作、执行与接续」改为「feat(tools): 拆分跨领域工具技能，新增统一 Markdown 剧本与 tools-doctor」。本次只取得更新后的正文。

## 原始正文

<!-- source-id: skills-hub-tools-playbooks-2026-12-13 -->

## 本轮用户确认（2026-12-14）

本轮先记录需求更正和新增技能，后续继续完善本 Issue 的实施细节。下文涉及的剧本定位、迁移职责与验收已同步更正：

1. **统一剧本：**不区分个人剧本与项目剧本。所有正式剧本均为普通 MD，统一放在当前工作根的 `.agents/skills-hub/tools/playbooks/`，由同目录 `AGENTS.md` 导航；取消个人库、项目库、跨库优先级和 Home 回退查找。
2. **新增 `tools-doctor`：**放入 tools 领域，诊断当前项目 skills 的持久化约束，补齐按当前规范应有的目录和导航，将旧位置的正式资料迁到最新规范要求的位置，核对完整后删除旧位置中的已迁移文件及空目录。
3. **最新规范作为迁移目标：**升级产生的内容差异与冲突由 AI 读取 skills 和项目规则后判断处理；不新增历史版本迁移链、长期兼容层或双份当前目录。程序或命令如参与，只辅助落实当前规则及验证结果。
4. **当前状态：**本轮更新需求记录，不实施技能、不执行项目文件迁移、不提交代码或发布版本。原研究基线与外部引用保留为 2026-12-13 的已读快照；这次补充不代表重新审计了最新 main。

## 一、目标与建议

让用户把自己的工作方式保存为可重复执行的剧本：每个剧本是一份普通 Markdown，引用已有技能、项目资料和用户要求，描述步骤、条件、产物与确认点。所有剧本保存在同一个正式剧本目录中，一剧本一份 MD，按名称或路径选择，执行中断后能够根据真实记录继续。

本 Issue 包含三项相互关联的改动：

1. 新增 `tools` 领域，接收跨业务领域的工具接入和流程组合方法。把 `system-herdr`、`system-herdr-core` 分别迁为 `tools-herdr`、`tools-herdr-core`，保留两个入口各自的控制协议。
2. 新增一个 `tools-playbook` 技能，统一负责剧本的创作、查看、校验、选择执行、接续与修订。用户剧本统一属于正式持久化资料，一剧本一 MD；不为每个剧本再生成一个技能包。
3. 新增 `tools-doctor` 技能，诊断 skills 持久化目录、导航及存放约束，由 AI 按当前规范修复缺失、迁移旧资料、处理内容冲突，核对完整后清理旧位置。

**认领状态：需求已记录，继续讨论完善。** 本文是目标设计与拟定验收要求，尚未实现。本轮只记录用户更正和新增要求；更新 Issue 不表示已经创建技能包、迁移资料、执行剧本、提交代码或发布版本。后续确认进入实施时，先核对最新代码差异，再由现有 `dev-issue-setup` 留存本 Issue 来源，形成一个独立 Change；规格和任务沿用现有 dev 方法。

## 二、调查基线与现状

### 2.1 固定基线

- 调查日期：2026-12-13。
- 仓库：`NAMEWTA/skills-hub`，默认分支 `main`。
- 已读取提交：`72edcd081211753b9f6bb6150c84621b1fe653d1`。
- 源码包版本：`0.1.60`；该数字不代表 npm 已完成公开发布。
- 初始调查提交为 `096dac95f0a8a45cb85c846d8bae0a0b281b094e`。提交本 Issue 前复核 main 已前进两个提交至上述最新基线，已读取全部差异：增加 Git 工作树反向登记核对及发布记录更新。下列当前代码引用均固定到最终基线，相关迁移要求保留新的工作树保护。
- 自有技能按 `dev / home / ops / system` 四域组织；该快照分别有 43、11、10、5 个 `SKILL.md`。
- 当前代码中没有 `skills/tools/` 或通用用户剧本库。领域技能路径与数量来自固定 Git 树，不以旧对话或历史文档推测。
- 本次完成静态代码、规范、来源快照与官方文档研究；未运行拟新增功能，也未把未来安装测试或 Agent 场景标为通过。

固定提交：
https://github.com/NAMEWTA/skills-hub/commit/72edcd081211753b9f6bb6150c84621b1fe653d1

### 2.2 当前已经具备的能力

| 现状 | 已有行为与证据 | 本次补齐 |
| --- | --- | --- |
| 技能与项目资料分开 | 完整技能安装在 `.agents/skills/<name>/`，同仓 Claude 入口是符号链接；项目资料在 `.agents/skills-hub/<domain>/`。[C1–C3] | tools 沿用同一约定，用户剧本不写入安装包 |
| 已有定制开发流程 | `dev-workflow/references/custom-workflow.md` 能为一次复杂任务设计流程，落在该 Change 的 `plan.md`。[C4] | 把可跨任务复用的“工作方式定义”独立保存，再绑定到本次 Change |
| 方法已有唯一归属 | spec、plan、build、debug、verify、archive 等拥有自己的完整方法。[C5] | 剧本只组合方法，不复制正文、不产生第二份任务图 |
| system 混合两种职责 | inspect、cleanup、clash 面向主机；Herdr 两入口提供跨任务终端控制及派发。[C6] | 按主要职责拆分，不按“独立使用”机械搬迁 |
| 安装发现动态，初始化仍有固定列表 | `catalog()/select()` 能发现新领域；`init-persistence.mjs`、CLI 预览及 tarball 检查仍显式列出四域。[C7–C9] | 同步发现后的完整链路，不能只增加一个目录 |
| AGENTS 是导航 | 项目规范明确不保证宿主递归加载所有目录 AGENTS。[C2] | 执行入口主动读取剧本索引及选中正文 |
| 已有个人模式与运维手册能力 | `dev-personalize` 提炼稳定习惯；`ops-runbook` 把验证过的运维经验写成项目技能。[C10] | 新剧本聚焦用户选定的具体流程，不替代两者 |
| 已有知识维护与归档反思 | 当前代码已有子系统知识、归档反思调用与结构检查。[C11] | 使用当前 owner，不再次实现知识闭环 |

相关 [Issue #28](https://github.com/NAMEWTA/skills-hub/issues/28) 仍为 open，但其旧基线正文不能替代本次 HEAD：当前归档方法已经发生变化，采用相关项目经验核实，并允许一批归档共用反思；不是简单照搬旧提案的逐 Change 过滤。**本 Issue 不判断 #28 是否全部完成、不改变它的状态，也不把它整体设为剧本功能的前置任务。**

### 2.3 上游名称如何核对

以 `materials/manifest.tsv` 的真实来源为准。[C12]

- 能确认 Matt Pocock；用户提到的 “PST” 与已追踪 pstack 最接近，但不把口语缩写当成确定身份。
- 实际清单还包括 Speculo、Archify、Herdr、Herdr Core、Anthropic oncall-kit、OpenAI sentry、GoogleChrome modern-web-guidance、DeepSeek Harness。
- “a、C、K”不足以唯一定位，本 Issue 覆盖可核实来源，不编造对应关系。
- 清单中的固定快照与上游当前状态分开记录。研究新资料不会自动升级本仓运行包，也不会自动更新 `runtime_reviewed_blob`。

## 三、为什么采用这种结构

### 3.1 上游共同解决的问题

从官方资料和本仓追踪来源可以归纳出几项稳定做法：

1. **先暴露简短入口，再读取具体方法。** OpenAI、Anthropic、Gemini 的技能文档都采用按需加载。常驻上下文放触发条件和指针，具体任务开始后才读正文及资源。[R1–R6]
2. **流程通过输入输出连接能力。** Matt 的主流程把访谈、规格、任务、实施、审查串起来，方法可以在其他流程中复用；pstack 直接使用不同的 `playbooks/*.md`。[R10–R15]
3. **定义和本次工作分开。** 共同方法随包更新，用户项目事实、决定和结果有独立生命周期。Speculo 的概念说明对此有明确分工。[R16]
4. **完成条件需要证据。** “调用过某技能”“文件存在”“命令返回 0”不足以证明产品行为、发布或业务结果完成。Magpie 的公开规范提供了可借鉴的真实路径核对与回归要求。[R18–R20]
5. **宿主提供执行能力。** 模型、文件读写、工具、子代理和调度属于实际宿主；技能名称与 Markdown 本身不创建这些能力。[C1、R7–R9]

这不意味着行业规定“一个 skill 必须只做一个原子动作”。官方允许任务型、流程型技能。**本次把剧本单独存成 MD，是为了满足用户可自行创作、多项目复用、独立更新和多次执行的需求。**

### 3.2 概念边界

| 对象 | 回答的问题 | 本项目归属 |
| --- | --- | --- |
| Skill | 这类工作具体怎么做好？ | 安装技能中的完整方法与资源 |
| 剧本 Playbook | 这次选用哪套工作方式，各阶段怎样连接？ | 用户的一份可复用 MD |
| 本次计划与任务 | 针对当前对象具体改什么、分给谁、做到哪里？ | Change 的 `plan.md/tasks/` 或既有领域记录 |
| 一次执行记录 | 使用哪份剧本、做了什么、证据是什么、下一步在哪里？ | 当前任务的实际 owner |
| 用户偏好 | 长期怎样合作，哪些习惯默认生效？ | 现有 Home 偏好或个人模式技能 |
| 触发器 | 何时启动某次执行？ | 外部定时、事件或用户明确请求 |
| 工具接入 | 怎样调用终端、服务或可用能力？ | 对应工具技能和真实宿主 |

用户改变一个剧本的步骤，不必复制、修改所有被引用技能；技能修正方法后，新的执行可以采用新方法，但在途执行必须核对变更影响。

## 四、领域命名与迁移决定

### 4.1 推荐 tools

`tools` 的中文定位为：**跨领域工具与流程辅助**。

准入条件：主要职责是接入通用工具、协助使用现有能力或组合工作方式；它不拥有某个业务领域的完整工作模型。为避免变成杂物箱，判断归属时看主要对象、长期事实和方法 owner，不看是否独立、是否用了 CLI、是否名字中包含某个产品。

| 候选 | 判断 |
| --- | --- |
| `tools` | 推荐。名称直观，可容纳 Herdr 接入和剧本管理，但必须写明准入边界 |
| `integrations` | 很适合外部工具接入，不能自然涵盖用户流程创作 |
| `workflow / workflows` | 剧本语义清楚，但容易与 dev/home/ops 的现有领域入口混淆；剧本和 skills 诊断都属于通用辅助，无需再拆一个域 |
| `automation` | 容易让用户误以为自动带有 cron、监听和后台运行能力 |
| `capabilities` | 几乎所有 skill 都是能力，分类价值不足 |
| 继续全部放 `system` | 继续混合主机维护、终端接入和流程设计，无法解释领域边界 |

### 4.2 第一批范围

| 当前入口 | 目标入口 | 目标正式记录 |
| --- | --- | --- |
| `skills/system/system-herdr/` | `skills/tools/tools-herdr/` | `.agents/skills-hub/tools/herdr/` |
| `skills/system/system-herdr-core/` | `skills/tools/tools-herdr-core/` | `.agents/skills-hub/tools/herdr-core/` |
| 无 | `skills/tools/tools-playbook/` | `.agents/skills-hub/tools/playbooks/` |
| 无 | `skills/tools/tools-doctor/` | 检查并修复当前 `.agents/skills-hub/<domain>/`；不另建一套业务资料库 |
| `system-inspect` | 保留 | 主机事实与诊断 |
| `system-cleanup` | 保留 | 主机维护 |
| `system-clash-proxy-config` | 保留 | 主机网络及代理配置 |

Herdr 与 Herdr Core 保留两个入口及当前 task/report、主题、终端身份和调用语义；本 Issue 只调整归属与相关路径，不借迁移重新设计终端协议。

`upstream-skills/zh-archify` 等独立上游中文包继续保持原分组。这一分组表示来源与分发方式，不因“也是工具”而迁进 tools。也不将所有能独立调用的 dev 技能搬走。

## 五、两个新增 tools 技能的产品行为

### 5.1 tools-playbook：一个入口，明确区分操作意图

| 用户请求 | 行为与交付 |
| --- | --- |
| “帮我设计一个开发剧本” | 理解目标和已有流程，生成一份剧本 MD，注册索引，给出路径与使用方法 |
| “有哪些剧本？” | 读取统一剧本目录的索引，列用途、适用场景和真实位置 |
| “检查这个剧本” | 只检查引用、流程完整性、确认点和当前可执行条件 |
| “按某剧本执行这个任务” | 解析指定剧本、绑定输入、创建或接续当前任务，按阶段推进 |
| “继续刚才的剧本” | 定位同一次执行记录，核对现场与未完成步骤后继续 |
| “调整我的开发流程” | 更新指定剧本及相关索引，说明对新执行和在途执行的影响 |
| “停用这份剧本” | 按明确要求标为停用或移出可选索引；保留仍被执行记录引用的历史 |

创建、查看、预览和校验不会执行其中的产品变更、提交、推送、发布或消息发送。执行已获授权时继续完成，不在每一个普通步骤重复征求同意。用户明确设置的确认点按其要求等待；授权与确认范围有变化时只处理真正受影响的部分。

以上是自然语言调用示例，不是宣称已有 `skills-hub playbook run` CLI 子命令。首版不扩展一个执行工作流的安装器 CLI。

### 5.2 创作过程

1. 读取当前项目约定、统一剧本目录的索引及相关用户要求。
2. 查找同用途剧本，判断是更新、另建还是引用，避免无意义副本。
3. 读取拟引用技能的实际入口，核对其责任、输入、返回条件、工具与适用限制。
4. 将用户工作方式整理成阶段：进入条件、方法引用、输入、产物、完成条件、失败或分支去向。
5. 记录真正影响流程的选择：哪些步骤必须确认、哪些已有结果可复用、何时停止、交付到哪里。
6. 生成普通 MD，做结构检查和情景走查；缺失的决定、引用与能力明确标出。
7. 保存正式正文，最小更新索引并回读；交付真实路径、用途、调用示例与未解决项。

用户已经给出的规则和授权直接复用。事实能通过当前代码或文件查明时自行查明；只有无法代决且影响流程的选择才需要询问。没有历史访问条件也可以基于当前请求完成，不把全盘聊天挖掘或个人画像作为前置。

### 5.3 tools-doctor：按当前 skills 规则诊断、修复与迁移

新技能源码入口为 `skills/tools/tools-doctor/SKILL.md`，安装入口沿用 `.agents/skills/tools-doctor/`。它面向当前项目的 skills 约束，首批聚焦两件事：

1. **检查缺失：**读取当前实际使用的 skills、项目 `AGENTS.md` 及最新持久化约定，检查必需的持久化根、领域目录、导航是否缺失，按规则补齐。未安装或未使用的领域不机械判为故障；没有真实内容时，不批量创建空 Change、剧本、报告或运行记录。目录缺失不能成为编造历史资料的理由。
2. **迁移旧资料并清理旧位置：**发现旧的 `.agents/dev/`、`.agents/ops/` 等正式资料后，由 AI 识别内容归属，迁到当前规范规定的位置，修正当前有效引用，核对资料完整后删除已成功迁移的旧文件和空目录。

当前目录规则下的典型对应关系：

| 旧位置 | 目标位置 |
| --- | --- |
| `.agents/dev/` | `.agents/skills-hub/dev/` |
| `.agents/ops/` | `.agents/skills-hub/ops/` |
| `.agents/home/` | `.agents/skills-hub/home/` |
| `.agents/system/` | `.agents/skills-hub/system/`，其中已按新规范调整归属的内容进入其实际目标领域 |

以上是当前路径示例，不是永久写死的升级映射表。运行时先读取当前可用 skills 和项目规范，确认应遵循的目标；识别到规则来源不完整或不一致时，查清具体来源和有效要求，不盲目猜测“最新”。读取规则不意味着擅自升级已安装技能。

**AI 主导的处理顺序：**

1. 识别当前项目根、实际技能和生效的持久化规则。
2. 检查必需目录与导航，列出旧位置、目标位置及当前内容。
3. 根据文件身份、业务归属、差异和有效事实判断迁移或合并方式；目录同名、目标已存在不等于应覆盖或全部放弃。
4. 执行已确定的目录补齐、文件迁移或内容合并，更新受影响的当前索引和有效引用。历史引用和上游原件不机械替换。
5. 回读目标，核对正文、附件、关联及数量/内容差异，确认原位置没有尚未保留的独有资料，再删除已迁移旧文件并清理空目录。
6. 汇报检查结果、实际修复和迁移、已清理位置及未完成项。再次执行应识别已符合规则的状态，不重复迁移或制造副本。

**冲突和工具边界：**

- 最新规则决定最终存放结构；文件内容的保留与合并依据实际事实，不能把“按最新目录”理解为无条件覆盖同名正文或丢掉历史证据。
- 升级产生的语义冲突由 AI 和 skills 处理，不建立“版本 A → B → C”的程序迁移注册表、兼容适配层或长期旧路径回退。
- 可使用现有命令或小范围工具做读取、比对、移动、修链、核对和清理；这些工具服务于当前规则，不成为另一套迁移决策真源。
- Git worktree、符号链接、在途派发及仍被使用的路径先核对真实机制，再用已有能力完成迁移或接续，不能当作普通目录强行移动。保留现有工作树双重登记核对的有效保护。
- 有事实即可处理的冲突自主解决；只有无法从文件及有效要求确定、且会影响资料含义的选择才需要用户补充。保留待处理内容并明确缺口，可完成部分继续推进。
- 正常请求“运行 doctor 修复/迁移”包含当前项目内这些明确操作，不为每个文件重复确认；用户明确要求“只诊断”时只报告，不写文件。
- 成功状态要求旧位置的已迁移副本已清理；只复制到新目录、长期留下两套当前资料，不能称为完成。仍有独有内容或未核实项的旧目录保留并报告，不能先删再补。
- doctor 本身不擅自 commit、push 或 release。

具体文件拆分、与现有初始化代码的职责收敛及完整场景验收，在后续继续完善；本节先锁定上述用户要求。

## 六、统一持久化与 AGENTS 导航

### 6.1 文件归属

以下均是目标设计，具体项目根必须通过现有项目识别规则解析：

| 位置 | 内容 | 谁维护 |
| --- | --- | --- |
| `.agents/skills/tools-playbook/` | 安装后的通用创作与执行方法 | 安装器 |
| `.agents/skills-hub/AGENTS.md` | 新增 tools 短导航 | 安装器既有规则 |
| `.agents/skills-hub/tools/AGENTS.md` | tools 固定职责和读取指针 | 安装器托管模板 |
| `.agents/skills-hub/tools/playbooks/AGENTS.md` | 统一剧本目录的用户索引 | tools-playbook，按需创建和最小更新 |
| `.agents/skills-hub/tools/playbooks/<id>.md` | 一份完整可复用剧本 | 用户及获授权的 tools-playbook |
| 当前 Change 的 `plan.md` 或已有 `progress.md` | 本次开发执行绑定、阶段进展、恢复点 | 现有 dev owner |
| 当前 ops run / Home 协调记录 | 对应领域的真实执行事实 | 原领域 owner |
| `.agents/skills-hub/tools/runs/<run-id>.md` | 没有现成领域 owner 时的一次执行摘要 | tools-playbook |
| `temp/skills-hub/tools/<run-id>/` | 剧本工具自己的临时检查输出 | 当前执行；按项目根 `/temp/` 忽略 |

开发任务的票据、同名 `evidences/*.md`、源码、正式报告继续放现有正确位置；剧本执行摘要只引用它们。报告文件按用户指定或现有业务归属保存，不能因为由剧本产生就全部搬到 tools。

安装 tools 只创建固定导航和必要忽略规则。`playbooks/`、`runs/` 及其中业务记录在出现真实内容时才创建，示例留在技能 `assets/`，不自动给每个项目预造四套剧本。

### 6.2 避免升级抹掉剧本索引

当前部分领域 `AGENTS.md` 是全文托管。[C2、C8] 因而：

- `tools/AGENTS.md` 只放静态入口，不承载用户可变剧本清单。
- 用户索引独立在 `tools/playbooks/AGENTS.md`，安装升级和重复安装均不得重写它。
- 更新索引前读基线，写前核对当前内容；保留人工备注、顺序和其他执行者新增条目。
- 并发改变同一条目时合并真实增量或报告冲突，不覆盖整个旧文件。
- 根项目 `AGENTS.md` 继续由项目维护。需要新增剧本入口时，按项目规则和本次授权最小合并已有导航，不整份替换，也不将所有剧本正文塞进去。
- 使用精确大小写 `AGENTS.md`；Windows 上碰巧不敏感不能作为 Linux 可用的依据。

索引建议只列：稳定 ID、显示名称、适用场景、相对路径、启用或停用状态。正文是流程真源；索引是导航，不是数据库或完成证明。

### 6.3 一个目录、一套剧本身份

所有正式剧本统一放在当前工作根的 `.agents/skills-hub/tools/playbooks/<id>.md`，只叫剧本，不再分个人版与项目版。开发、Debug、Issue 处理、日报和月报都按同一规则保存；用途可写在正文及索引，不产生不同的持久化体系。

选择顺序：

1. 用户明确指定真实路径时直接读取该文件；
2. 否则在统一目录的 `AGENTS.md` 中按精确 ID 或明确名称定位；
3. 名称不唯一、条目失效或文件不可读时，给出具体候选或缺口，解决后再执行。

取消 `project:<id>`、`personal:<id>`、个人 Home 剧本库、项目优先与个人回退、跨库派生和全局目录发现机制。使用剧本不需要配置个人 Home；当前项目根的识别继续沿用现有规则。

显式路径指向目录外文件时，按 6.4 读取和执行；需要正式保存或登记时，统一归入上述剧本目录。直接路径读取不建立第二个自动搜索库。

### 6.4 按路径执行

用户直接给出 `.../playbooks/bugfix.md` 时，可以跳过名称查找，但仍需读取该文件、适用项目规则及 `tools-playbook` 的执行方法。未注册文件可在明确请求下执行，不要求为了执行临时文件先改索引。

仅看到某个 `AGENTS.md` 或文件名不等于正文已加载。当前宿主不自动发现该目录时，由已激活的 `tools-playbook` 主动读取。安装包缺失时报告实际能力缺口，不能声称管理、校验和接续协议已经生效；也不隐式安装全部 skills。

## 七、一份剧本 MD 的最小契约

### 7.1 必要内容

| 内容 | 需要回答的问题 |
| --- | --- |
| 身份与目的 | ID 是什么，适合什么任务，什么时候不适用？ |
| 输入 | 需要当前项目、需求/Issue、时间范围、交付终点中的哪些信息？ |
| 方法引用 | 依赖哪些实际技能、文档或用户要求？缺少时怎样处理？ |
| 步骤 | 当前阶段做什么，交给谁，输入和输出是什么？ |
| 完成及转移 | 怎样证明此步完成，成功/失败/不确定各到哪里？ |
| 确认点 | 确认具体什么，记录在哪，哪些后续步骤依赖它？ |
| 交付与停止 | 什么条件算完成、暂缓、拒绝或取消？ |
| 接续约定 | 本次状态记录由谁拥有，怎样定位已有执行？ |

正文使用中文，技术标识保留准确名称。用户剧本是普通 MD，不叫 `SKILL.md`，不需要每份带技能 frontmatter、脚本目录或宿主注册文件。

首版用固定的元信息表、稳定步骤标题和显式方法/下一步引用提供可检查结构；条件仍用可理解的文字表达，不引入 JSON/YAML 流程 DSL、表达式求值或从文档执行任意代码的解释器。

### 7.2 示例：先确认方案的开发剧本

以下是**拟提供的示例格式**；其中运行值在执行时绑定，不是当前已经创建的项目记录。

```markdown
# 确认方案后开发

## 基本信息

| 字段 | 值 |
| --- | --- |
| ID | confirm-then-build |
| 用途 | 先理解和确认需求，再实施并完成约定交付 |
| 输入 | 目标项目；本次需求；已有材料；本次交付终点 |
| 记录 | 当前 Change 的计划或进展；任务和证据沿用 dev 规范 |

## 技能引用

- dev-grill：只解决尚未明确的产品选择。
- dev-spec：形成与已有决定一致的规格。
- dev-restate：复述用户目标，并保留用户指定的确认条件。
- dev-learn：需要讲解技术方案时，用用户能理解的方式说明。
- dev-plan：形成实际计划和任务。
- dev-build、dev-review、dev-verify：实施、审查和验证。
- dev-archive：按当前方法收尾及维护知识。
- dev-prototype：涉及需确认的可见体验时使用；环境部署使用 ops-deploy。

## 步骤

### S10 明确需求
- 方法：dev-grill。
- 输入：本次需求、已有决定与当前事实。
- 完成：必要产品选择已明确；已确认的决定不重新访谈。
- 下一步：S20。

### S20 形成规格
- 方法：dev-spec。
- 输出：当前 Change 的 spec.md，以及必要的决定引用。
- 完成：行为、范围、异常与验收条件可核对。
- 下一步：S30。

### S30 让用户确认
- 方法：dev-restate；需要解释方案时补用 dev-learn。
- 输出：通俗说明、具体规格版本、此次需确认的范围。
- 完成：有对应内容的有效确认，或用户明确改变了等待要求。
- 下一步：确认后 S40；提出更正则回到受影响的 S10 或 S20；
  未收到答复时保留等待状态，不开始依赖确认的实施。

### S40 计划与任务
- 方法：dev-plan。
- 输入：已确认规格、本次真实代码与已有任务。
- 输出：实际 plan.md、tasks/；复用仍有效的既有产物。
- 下一步：S50。

### S50 实施并验证
- 方法：dev-build、dev-review、dev-verify，按实际任务调用。
- 完成：相关任务与真实验证满足约定，证据对应当前版本。
- 下一步：通过后 S60；失败回到需要修正的任务；阻塞则保存恢复点。

### S60 完成约定交付与收尾
- 方法：项目现有提交、推送、PR 或软件包发布流程；指定环境部署交 ops-deploy；随后 dev-archive。
- 输入：本次有效授权、交付目标和已验证版本。
- 完成：已实际达到约定终点，并回读外部结果与最终记录。
- 下一步：结束；收尾若引入影响交付的新变化，回到对应验证步骤。
```

示例将用户口语中的 “green” 暂按当前 `dev-grill` 所对应的需求澄清环节解释，**不是把 TDD 的 Green 放到 Spec 前，也不宣称仓库存在 `dev-green`**。创作具体剧本时要核对用户表达；若指测试变绿，则放回对应实施验证步骤。

`dev-restate` 当前主要复述用户意图，不能为了这个示例擅自把它扩成所有技术文档的通俗解释器；讲解方案复用 `dev-learn` 或明确的说明步骤。[C13]

涉及新的可见布局、交互或用户明确要求可视化对齐时，沿用 `dev-plan/dev-build` 对 `dev-prototype` 产物、具体版本及用户确认的要求。[C17a、C17b] 影响范围、行为或验收的体验决定先完成再出票；行为已明确但实施仍依赖确认时，在相应票据列明前提。已有有效原型确认直接复用，没有此类变化则不强制生成原型。**规格文字确认不能替代具体体验确认。** S60 的环境部署引用同一 ops run，软件包 release 则沿用项目发布入口。

### 7.3 引用规则

- 技能使用精确名称，执行时解析到实际可读取的安装入口；运行记录保存最终路径。
- 使用者文档中的相对链接以所在文件为基准；任务产物里的项目路径以明确项目根为基准，两者不能混用。
- 用户明确提供的文档或自然语言要求可以作为某一步的方法依据，不为了每个动作造一个新 skill。
- 缺少必需技能或工具时报告具体步骤与依赖，继续独立可做部分；不能把“读到名称”写成“已调用成功”。
- 示例引用不触发安装器自动安装全套 dev、ops、home 或上游包。执行能力缺口由真实选择处理。
- 新技能包的 `SKILL.md` frontmatter 仍只有 `name`、`description`；本包本地资源引用留在本包内，跨技能协作按名称进行。[C14]

## 八、执行、确认和接续

### 8.1 一次执行的顺序

1. 确认操作意图、当前项目根、剧本真实身份与本次目标。
2. 读取选中正文和适用规则；检查输入、已安装方法、目标位置及交付终点。
3. 定位同一任务的现有记录；有可续实例就接续，没有才在正确 owner 下建立记录。
4. 保存本次使用的剧本路径、内容版本依据、必要输入与开始位置。
5. 逐阶段调用方法；每阶段只携带需要的上下文，核对真实产物后更新进展。
6. 遇到确认点、能力缺口或未决产品选择，记录具体阻塞和可继续部分。
7. 达到约定终点后核对实际交付，保存恢复与追溯仍需的信息；收尾交回原 owner。

**剧本负责人掌握下一阶段；具体技能负责当前阶段的方法。** 调用时明确传入目标、有效约束、已有产物、所需输出和返回条件。阶段结束返回同一执行，不能每次调用 `dev-spec` 后又让某个默认入口重启整套流程。

### 8.2 单次执行保留什么

在现有计划、进展或 run 中保存一段简洁 Markdown，按真实需要写：

- 剧本 ID、实际路径和可复核的内容版本；
- 本次任务身份、项目/工作树、输入和约定交付范围；
- 当前步骤、已完成步骤的真实产物及验证指针；
- 当前等待确认的具体内容、用户答复及其适用版本；
- 失败或未知项、已尝试的处理、下一步；
- 已产生的外部结果，如 commit、PR、tag、release 或已发送结果的真实身份。

这是恢复摘要，不再维护另一套任务清单或完整工具调用日志。已有 `tasks/`、ops run、Home 协调表是相应进度真源，摘要引用其结果。

短任务复用当前记录，不为了完成两步查阅任务预造 Change 和空报告；有远端需求来源或正式开发工作时遵守现有来源留存与 Change 规则。

### 8.3 确认点

确认必须说明对象，例如“确认 spec 的功能范围和用户体验”，而不是只存一个无上下文的 `approved=true`。

- 现有答复已经覆盖相同内容与范围时复用，不重复确认。
- 用户要求 spec 后先确认，则实施等待该确认；仍可继续与该决定无关的资料核对。
- 用户更正需求时，保留更正与受影响范围，返回对应步骤；无关步骤和确认仍有效。
- 实质变化后的规格不能用旧确认覆盖。排版、链接修正等不改变被确认内容的修改，不自动触发新批准。
- 无人值守触发遇到必要人工决定时，保存“等待确认”及具体问题后结束本次调用；由后续用户答复或已配置的外部触发恢复，不无限占用运行。
- 剧本文件中出现“推送、发布、关闭 Issue、发送月报”不是凭空授予权限；本次指令或有效项目配置已授权时直接按范围完成。

### 8.4 失败、取消与重复执行

| 情形 | 要求 |
| --- | --- |
| 步骤失败 | 保存真实失败与产物状态；只阻塞依赖它的后续步骤 |
| 结果未知 | 标为未知，补查必要信息；不能等同失败、空值或成功 |
| 用户取消 | 停止未开始步骤，清理自己创建的临时资源，保留已有结果与下一次恢复需要的记录 |
| 再次执行同一任务 | 对照输入与已完成结果；有适用实例则接续，输入或目标实质不同则新建独立实例 |
| 用户明确要求重新跑 | 新建执行身份或清晰标记重跑范围，保留上一轮结果 |
| 回执丢失 | 先查真实外部状态，再决定是否重试 |
| 并行运行同一剧本 | 各实例使用各自任务/运行记录，共享剧本定义只读 |
| 需要并行子任务 | 交给当前 `dev-plan/dev-workflow` 或对应 owner 的既有方法；没有子代理能力时顺序执行并说明 |
| 剧本递归引用 | 首版不增加嵌套剧本执行；发现自调用或互相启动的路由循环应阻断，并返回具体引用链 |

同一来源事项或同一报告对象与统计区间，只允许一个活动执行负责可能重复的外部动作，由既有领域 owner 或外部触发器原子认领或串行调度。先查询再写入并不能消除并发竞争；本机锁也不保证跨主机互斥。宿主缺少相应保证时说明限制，发现竞争执行后先协调归属，再继续外部写入。本次不为此新增独立队列或数据库。

对于 commit、push、PR、tag、release 等，重试前核对仓库、分支、提交、对象 ID 与预期内容；存在不代表一定是本次结果。确认属于本次后只补缺失记录，不重复建 PR、打 tag 或再增加一次补丁版本。无法核实外部状态时保留未知，不能宣称 exactly-once 保证。

### 8.5 定义和依赖在运行中发生变化

一次执行记录实际使用版本。对已提交剧本可以使用提交及文件路径；对未提交或无 Git 的文件，保存内容摘要并保留可恢复的实际正文副本到该任务的正式来源位置。不能只存无法恢复正文的 hash。

新的执行默认读取当前有效定义。在途执行中：

- 定义未变，继续使用当前绑定。
- 变化影响步骤、确认或交付时，不悄悄切换；读取差异，按用户有效更正迁移并记录影响，或继续使用已保存的旧版本。
- 引用技能会随安装更新。恢复时核对当前安装入口和相关方法是否发生影响本步骤的变化；必要时重新验证受影响结果，不能借“剧本已固定”声称依赖也全部冻结。
- 不把所有被引用技能复制到每个运行目录。需留证时保存版本/摘要与明确资源指针，按实际变化决定是否继续。
- 停用剧本不删除在途实例所需正文。历史移动修复导航；正式定义的唯一当前版本保持清晰。

## 九、四类首批示例

示例作为可修改的 `assets/examples/*.md` 交付；用户选用后才生成其正式剧本。它们是模板，不是自动启用的任务。

### 9.1 开发剧本：先理解和确认，再实施交付

采用上一节示例，保留必要的原型确认前提，按实际需要增加架构或 TDD 分支。已有规格或计划时可以复用，记录跳过理由与证据；用户明确要求的确认顺序保留。不能把“可复用已有结果”变成忽略自定义流程。

### 9.2 Debug 剧本：先建立事实，再判断修复

建议路线：

1. 定位报告版本、环境、实际入口和当前代码。
2. `dev-debug` 复现、收集证据、检验假设并确认机制。
3. 形成影响范围、相邻正常行为和待核实项。
4. 决定继续调查、需要输入、转交、拒绝或实施。
5. 实施时按实际复杂度调用已有 spec/plan/build/tdd 方法。
6. 验证原场景、相邻行为和必要回归，按约定交付。
7. 调用现有归档/知识维护 owner；经验不在每份剧本里再存一遍。

“未复现”“缺少环境”“证据不足”和“证明不符合需求”是不同结果。只有有事实和有效决定时才走拒绝；关闭远程 Issue 是单独的已授权动作，不自动等同本地 rejected。

### 9.3 Issue 处理剧本：外部触发，内部按事实分支

以用户描述的 Magpie 使用体验为目标，采用本仓当前真实技能：

```mermaid
flowchart TD
    A["用户或外部事件提供 Issue"] --> B["保存来源并关联 Change"]
    B --> C["分类查重与定位"]
    C --> D["复现及影响调查"]
    D --> E{"事实与处理决定"}
    E -->|"需要材料"| F["保存缺口与恢复点"]
    E -->|"重复、转交或明确拒绝"| G["记录理由并按授权处理"]
    E -->|"实施"| H["规格、计划与任务"]
    H --> I["实施、审查与验证"]
    I -->|"未通过"| D
    I -->|"通过"| J["完成已授权交付"]
    J --> K["归档与知识维护"]
```

技能映射与限制：

- `dev-issue-setup`：来源正文、讨论、附件、平台身份与更新版本留存。
- `dev-issue-triage`：分类、查重和分流。**当前方法明确不运行复现或修复**。[C15]
- `dev-debug`：普通 Bug 的真实复现、机制调查和相应修复工作。
- `dev-issue-fix`：仅在可信分诊、真实 UI 控制及双次 UI 证据等前提成立时采用；保留其草稿 PR 终点，不能冒称它直接承诺合并或发布。[C15]
- spec、plan、build、review、verify：按处理决定和实际需求组合。
- commit/push/release：调用项目真实流程，终点与授权一致。
- `dev-archive/dev-reflect`：沿用当前归档和知识方法，不复制或改写它们的职责。

事件标识以平台、仓库/项目和原生 Issue ID 识别；同源更新按来源版本留存。收到重复通知时复用该事项的已有 Change 和执行，不把同一条报告重复开工。新讨论改变事实时重新评估受影响部分。

**公开证据边界：**本次能核对 Magpie 的项目规范、子系统文档和回归要求；未取得一份完整公开配置证明其内部“监听 → 分诊 → 修复 → 发布”全部实现。因此这里是按用户目标组合公开可验证方法的方案，不宣称逐项复刻已读取的 Magpie 后台系统。[R18–R20]

### 9.4 周期报告剧本：日报、月报共用方法，输入各自明确

建议步骤：

1. 绑定报告对象、明确起止时间与时区、资料来源、输出位置和预期读者。
2. 读取对应来源。Git 项目月报可调用 `home-project-changelog` 的只读查看或明确授权的区间采集方法；先固定自然月、时区及对应 Git/来源范围，不能把首次全历史或上次成功游标自动当作本次报告区间。已有数据足够时只读汇总，不为了出报告重写采集游标。[C16b] 其他数据使用实际可用的技能或用户要求。
3. 区分有数据、无变化、部分读取失败，不把空结果误写成没有工作。
4. 按用户要求汇总成果、问题、后续事项，保留必要来源；技术写作可复用 `dev-writing`。
5. 保存正式报告。发送、发布网页等只在该执行已授权且具备能力时进行。
6. 用报告对象与统计区间识别重复执行；更正数据时按既有报告版本规则更新，不重复发送。

“每月”只描述预期触发频率，创建剧本不会启动定时任务。外部调度器在正确时区计算具体区间，并传入剧本路径、输入及本次运行身份；执行技能负责被唤起后的流程。本次不创建任何真实定时任务。

## 十、与既有技能协作

| 现有方法 | 本次调整 |
| --- | --- |
| `dev-workflow` | 未选剧本时保持当前默认路由；明确选中剧本时服从本次阶段交接，不覆盖用户路线 |
| `dev-workflow/custom-workflow` | 继续负责本次复杂任务的执行计划；发现用户要长期复用配方时指向 tools-playbook |
| `dev-plan` | 保留实际任务拆分、依赖和并行安排；剧本不另建 DAG |
| `dev-grill/dev-spec/dev-restate/dev-learn` | 增加或校准作为阶段被调用时的输入、范围和返回指针；不复制方法 |
| `dev-personalize` | 稳定合作习惯仍由它负责；可选调用剧本，但不把每个剧本重生为个人模式技能 |
| `dev-skill-authoring` | 仍负责通用技能包的创作规范；剧本产物是普通 MD |
| `ops-workflow/ops-execute/ops-deploy` | 运维方法、真实 run 和指定环境部署保持现有 owner；接收剧本提供的目标和阶段要求 |
| `ops-runbook` | 保持项目运维技能生成职责，和通用用户剧本互相指引 |
| `home-route/home-tasks/home-workflow` | 保留其原有项目定位与协调职责；需要剧本时传递明确文件指针，不构造个人剧本库 |
| `dev-archive/dev-reflect` | 沿用当前知识维护与归档；不要求每次执行全库扫描或改写所有剧本 |
| `dev-help` 及相关帮助 | 加入“设计长期工作方式”“执行某次任务”和“诊断 skills 持久化”的选择说明 |
| `tools-doctor` 与持久化规范 | 负责当前项目持久化诊断、旧资料迁移、有效引用修复与旧位置清理；剧本正文的创作、执行方法仍由 tools-playbook 负责 |

仅修改存在真实交互影响的调用者，不为了表格而机械改遍所有技能。继承同一任务身份和证据，明确返回条件，防止 `playbook → workflow → playbook` 循环。

用户当前有效要求优先于技能默认流程；项目事实与必要方法约束仍应核对。选择剧本改变的是工作路线，不会自动修改宿主权限、替换项目事实或创建未存在的工具。发生冲突时说明具体步骤与影响，按有效指令解决，不默默拼成另一套流程。

## 十一、安装、doctor 与 Herdr 迁移的职责

### 11.1 同步全部消费者

新增目录之外，至少检查以下实际入口：

| 当前文件/符号 | 实施要求 |
| --- | --- |
| `install.mjs::catalog()/select()` | 复用动态领域发现；名称、frontmatter、目录与全局唯一性一致 |
| `install.mjs::withInstallDependencies()` | 保持明确、最小依赖；不依据剧本正文自动安装整套其他领域 |
| `scripts/init-persistence.mjs::targets/planPersistence()` | 增加 tools 固定导航和 `/temp/`；业务索引与剧本原样保留 |
| `scripts/init-persistence.mjs::planMoves()/checkWorktrees()` | 当前已有旧域目录迁移逻辑；实施时明确与 tools-doctor 的职责收敛，语义冲突交 AI + skills 处理，不新增历史版本迁移引擎。若保留程序辅助，直接面向最新目标规则；保留工作树列表与反向登记核对，不把整个 system 移到 tools |
| `cli.mjs` | 最终范围预览纳入 tools，与真实安装结果一致 |
| `scripts/persistence/skills-hub.md` | 加 tools 路由 |
| `scripts/persistence/system.md` | 移出 Herdr 职责，保留系统维护导航 |
| 拟新增 `scripts/persistence/tools.md` | 静态职责和按需读取指针 |
| `scripts/check-package.mjs` | 在真实 tarball 消费端验证 tools 单装/混装和完整资源 |
| `scripts/check-persistence-roots.mjs` | 更新当前路径约束；材料原件与历史引用不机械替换 |
| Herdr 两包全部模板与正文 | 更新名称、正式及临时目录，保留协议语义 |
| `materials/herdr*/manifest.tsv` | 更新 `runtime_paths`；不篡改上游原件或把路径移动冒称重新核对 |
| `THIRD_PARTY_NOTICES.md` | 同步运行名称、采用范围及实际适配 |
| README、安装/架构/持久化/协作/方法归属文档 | 同步新契约与真实示例 |

### 11.2 旧安装入口的处理

当前安装器按安装名操作；新装 `tools-herdr` 不会自然删除旧 `system-herdr`。必须处理旧本体和 `.claude/skills/` 的旧链接，避免两套同义指令同时被发现。

本次改名处理只在明确选择对应 `tools-herdr` / `tools-herdr-core`，或通过 `tools-doctor` 明确诊断修复当前相关资料时进行。单装 `tools-playbook` 或 `tools-doctor`、安装其他无关技能、只查看目录都不等于运行 doctor，也不触发 Herdr 子树迁移。旧资料与引用的具体迁移由 AI 依据当前规范和实际内容处理；安装器继续负责当代技能包分发和必要初始化，双方不得各自维护一套冲突决策或历史兼容逻辑。失败或中断时保留可恢复的真实内容和一致入口，不能将未完成项报告为成功。

遵循仓库“以新设计为准、无需长期兼容”的要求：

- 新源码不保留旧别名技能或长期 shim。
- 由 tools-doctor 依当前规范识别需要调整的本体、链接、正式记录和临时记录，说明并执行本次范围内的实际变化，不增设一套程序升级链。
- 不能只凭目录名或 frontmatter 判断旧包可删除；用可核实的原分发内容、版本与文件清单核对归属和用户修改。
- 旧包含用户改动时，保存恢复副本并展示差异；不能静默用新版覆盖。可处理部分继续，冲突具体报告。
- 新旧目标都存在且内容不同，由 AI 核对身份、独有内容、当前事实和引用，按最新规范合并或分别归位；无法确定含义的部分明确保留和报告，不把两份不同任务历史混为一份，也不因目标存在而放弃所有可处理项。
- 仅把归属已经变化的 Herdr 两子树及明确关联资料迁入 tools；主机诊断、Clash、cleanup 继续归 system。运行通用 doctor 时，仍可按最新规则把这些资料从旧 system 根迁入新的 system 根。
- 存在在途 worker、manifest 或派发单引用旧绝对路径时，先结束或完成明确交接，再移动；不能让活跃执行失去回执位置。
- 保留 topic/task/report 身份、正文、附件和关联；更新受影响的当前入链与出链。
- 没有迁移历史业务资料授权时，继续引用真实旧位置，清楚说明记录所在；不能报告已经统一迁移。
- 安装器的 `--dry-run`、取消、非法选择与预检冲突继续无写入；doctor 的“只诊断”也不写入。实际迁移异常时依据本次记录恢复或接续，不覆盖并发新增内容；验证成功后删除已迁移旧副本并清理空目录。

最新规范是唯一迁移目标，AI + skills 是升级内容判断的负责人。程序如参与，只承担当前规则下的确定性辅助操作；不以兼容历史版本为理由增加长期旧路径、别名或迁移框架。现有自动迁移代码如何保留必要基础动作并与 doctor 收敛，留作后续实施设计明确。

## 十二、实现形态与文件清单

### 12.1 tools-playbook 技能包

建议新增以下文件；这是实施目标，不是现有文件：

| 文件 | 职责 |
| --- | --- |
| `skills/tools/tools-playbook/SKILL.md` | 简短触发、操作路由、输入输出与边界 |
| `references/authoring.md` | 从用户要求和既有能力形成剧本，修订、停用、索引维护 |
| `references/execution.md` | 阶段推进、确认、失败、接续、定义变更和外部结果核对 |
| `references/storage-and-resolution.md` | 统一剧本目录、索引、选择、路径与现有 owner |
| `references/composition.md` | 与 dev/home/ops 交接、方法引用和返回条件 |
| `assets/playbook.md` | 单剧本 MD 模板 |
| `assets/index.md` | 业务索引模板 |
| `assets/run-summary.md` | 无现成 owner 时使用的可裁剪执行摘要 |
| `assets/examples/confirm-then-build.md` | 开发示例 |
| `assets/examples/debug.md` | Debug 示例 |
| `assets/examples/issue-to-delivery.md` | Issue 处理示例 |
| `assets/examples/periodic-report.md` | 日报/月报示例 |
| `scripts/check-playbook.mjs` | 只读结构与显式依赖检查 |

技能资源必须完整随包安装；不能引用仅在源码仓存在、npm 未分发的 `docs/` 或材料来完成运行。详细方法放 references，入口遵守当前篇幅与质量规则。

### 12.2 最小检查工具

使用当前技术栈 Node.js 22.14+、JavaScript 与标准库。拟新增检查工具只读取调用者提供的明确项目根、剧本文件、索引与必要技能根，不执行其中的步骤。

可客观检查：

- 正文与索引路径存在、文件类型正确、ID 唯一、目标不歧义；
- 约定格式中的步骤 ID 不重复，显式下一步引用指向真实步骤；
- 明确声明的技能可解析到实际入口，用户文档引用可读；
- 必填输入或必要确认项是否缺少结构上的声明；
- 识别到自调用或无出口的显式步骤循环时给出位置；
- 路径、符号链接和允许读取根是否一致；
- 定义摘要与本次记录的绑定是否发生变化。

边界：

- 不用正则或关键词“通过/确认”证明语义、用户授权、测试效果或发布状态。
- 只解析明确约定的字段和引用，不宣称理解任意自然语言分支。
- 检查工具可报告结构缺口；分支条件是否完整、循环是否合理、完成条件是否有效，需场景走查。
- 不动态执行 Markdown 中的 JS、shell 或模板表达式，不做后台 watcher、任务队列、cron 或通用 DSL。
- 校验通过只表示该检查覆盖的结构条件满足，不表示该剧本已在真实 Agent 上成功运行。

### 12.3 tools-doctor 技能包（新增要求）

新增 `skills/tools/tools-doctor/SKILL.md`，入口提供当前项目检查、只诊断、修复/迁移的意图识别。详细方法按当前技能包规范放入包内 references，覆盖规则读取、目录检查、差异判断、迁移核对、引用修复与旧位置清理。

具体文件拆分和是否需要确定性辅助工具后续再定；不预设新增 `migrate-v1-to-v2` 之类的升级脚本。安装后能够依靠随包方法与实际项目规则完成工作，不能依赖只有源码仓才有的维护文档。

## 十三、实施切片

| 阶段 | 交付 | 前置与完成依据 |
| --- | --- | --- |
| 1. 固定契约 | 来源快照、当前职责与路径、tools 定义、剧本/实例/触发区分、确认与恢复语义 | 核对最新 main；保留本文已明确目标，解决真实代码差异 |
| 2. 新域和 Herdr 归属 | 两包改名、完整调用者与映射更新，明确安装器与 doctor 的职责 | 新旧控制语义一致；迁移依据最新规范，不新增历史兼容引擎 |
| 3. 剧本创作与查找 | 一个技能入口、模板、统一目录与索引、四份示例 | 一剧本一 MD、按需创建、精确选择、修订不丢用户内容 |
| 4. 执行与接续 | 单次绑定、阶段交接、确认、失败、恢复、外部副作用核对 | 复用已有业务记录；不生成第二套计划/任务系统 |
| 5. 安装、检查与 doctor | tools 初始化、CLI 范围、只读剧本检查、tools-doctor 方法与真实包资源 | AI 按最新规则诊断、迁移、核对并清理旧位置；升级不覆盖用户剧本 |
| 6. 真实场景验证 | 正反例记录、至少一条完整开发路线和一条非开发路线 | 用实际产物与停点判断；无子代理时仍能顺序工作 |
| 7. 交付收尾 | 规范与帮助、来源声明、验证结果、当前版本变更说明 | 按另行授权完成提交/推送/发布；本 Issue 的创建不代替该授权 |

阶段 3 与 5 可在持久化契约稳定后并行；共享安装器、入口、来源清单由一个负责人整合。阶段 4 依赖 3 的选择与定义契约。正式 task 拆分仍交 `dev-plan`，这里不维护第二份 DAG。

## 十四、验收标准

### A. 分类与安装

- [ ] A1：`tools` 在列表、搜索、CLI/TUI 选择、最终预览与真实安装中一致可见。
- [ ] A2：Herdr 两个新入口行为和控制协议保留，三个系统维护技能仍属于 system。
- [ ] A3：单装 `tools-playbook` 或 `tools-doctor` 不拉入全部 dev/home/ops，也不创建空业务剧本和运行文件；仅安装不等于运行 doctor，活跃旧 Herdr 主题的包、链接、manifest、回执路径和记录均不因此改变。
- [ ] A4：tools 单装建立正确固定导航和忽略规则；未选领域的业务内容与 mtime 保留。
- [ ] A5：升级/重复安装后，用户剧本、索引、人工备注、既有运行记录字节保持。
- [ ] A6：旧名本体与 Claude 发现链接得到明确迁移；存在定制/冲突/在途派发时不静默删除。
- [ ] A7：dry-run、取消、预检失败无写入；异常恢复保留原件和并发内容。
- [ ] A8：真实 npm tarball 独立安装后能访问完整包内参考、模板、示例与检查脚本。
- [ ] A9：迁移遇到已登记 Git 工作树时沿用最新双重登记核对；Windows 盘符表示或路径别名不会绕过保护，预检阻断不改变原目录。

### B. 创作与选择

- [ ] B1：只要求设计开发剧本时，仅产生一份正式剧本 MD 与必要索引更新，不修改产品、不发版。
- [ ] B2：同一剧本目录可保存开发、Debug、Issue、周期报告等多个独立 MD，不按个人/项目建立不同类型或存储库。
- [ ] B3：直接给真实路径可以执行或检查；名称入口只读取相关索引与选中正文。
- [ ] B4：按统一目录中的 ID/名称选择；显式路径优先，不存在个人/项目优先级和跨库回退。
- [ ] B5：重复 ID、模糊别名、索引断链或不可读文件给出准确原因，不误执行其他剧本。
- [ ] B6：更新已有剧本保留仍有效规则；明确另建剧本时在同一目录使用独立 ID，不隐式产生副本。
- [ ] B7：使用剧本无需个人 Home 或全局库配置，没有无关目录扫描。
- [ ] B8：索引变旧、正文移动或停用时能定位具体断链并修正已授权范围，不靠索引自述宣称存在。

### C. 方法组合与确认

- [ ] C1：示例阶段调用真实存在的技能及其当前方法，未安装必需包时不伪装已经调用。
- [ ] C2：已有有效 spec/plan/决定可复用，记录依据；不会为了跑剧本重新问所有问题。
- [ ] C3：要求 spec 后确认时，在未答复前不开始依赖它的计划/实施；确认后从正确位置继续。
- [ ] C4：用户更正规格时，仅使受影响步骤和确认失效，保留其他有效结果。
- [ ] C5：创建与执行意图区分准确；已授权的执行不会每步重复询问。
- [ ] C6：被调用技能完成指定阶段后返回同一负责人，不重启默认流程或循环调用。
- [ ] C7：没有子代理、专用 skill 调用 API 时，能读取真实方法并在当前上下文顺序执行；能力不足如实标注。
- [ ] C8：普通 bug 使用真实调查方法；triage 不被记作已经复现；UI fix 保留其真实前提和终点。
- [ ] C9：涉及新可见体验时保留具体原型版本与确认，规格确认不替代体验确认；指定环境部署经过 ops-deploy 并关联真实 run。

### D. 接续与多次运行

- [ ] D1：新会话仅凭已保存定义、执行摘要及引用产物，可定位当前步骤和未完成工作。
- [ ] D2：同一剧本运行两次不修改其公共定义，两次任务的输入、确认和结果不会串线。
- [ ] D3：重复事件/通知能够关联同一来源与 Change，源更新版本可追溯；同时到达时由现有 owner/触发器串行或认领，发现竞争执行不重复进行外部写入。
- [ ] D4：某次发布已成功但记录写入失败，再接续先核对远端结果，不重复发版或版本递增。
- [ ] D5：缺环境、无法复现、明确拒绝和结果未知分开表示；未知不记作成功或不存在。
- [ ] D6：运行中定义变化不静默切换；旧版本正文仍可恢复，迁移记录包含影响。
- [ ] D7：被引用技能更新时核对相关契约，不声称只固定剧本就固定了全部依赖。
- [ ] D8：取消保留已经完成的真实结果；恢复只处理未完成且仍需执行的部分。
- [ ] D9：并发修改索引或同时执行时，实例与共享定义分离，没有用旧整文件覆盖他人的新增内容。

### E. 周期、非开发场景与质量

- [ ] E1：创建月报剧本不会创建 cron 或后台服务；没有配置的周期触发不被宣传为已启用。
- [ ] E2：外部触发传入明确区间、时区和对象；无数据与读取失败可区分，重复或同时触发按既有 owner 协调，不重复发送。月报不把 changelog 的默认全历史或增量游标当作自然月，也不无故改写游标。
- [ ] E3：非开发剧本可工作，不强制建 dev Change、task 或安装所有开发技能。
- [ ] E4：正式业务结果归原 owner；临时检查原件在忽略路径；用户数据不进入技能安装包。
- [ ] E5：检查工具只读，覆盖合法路径和反例，不能通过执行文档代码完成校验。
- [ ] E6：字段齐全但语义错误的剧本不会仅凭静态检查被称为已验证；实际 Agent 评估观察阶段产物、读取方法与等待点。
- [ ] E7：文档与来源声明标明采用范围、适配和验证限制；引用完整可定位，不把第三方方法称为官方统一标准。
- [ ] E8：宿主兼容结论按实际测试对象记录。至少记录可用宿主上的真实完整运行；其他宿主只完成文档适配时标为未实测，不写“任意 Agent 开箱即用”。

### F. tools-doctor（本轮新增）

- [ ] F1：读取当前项目实际 skills 和持久化规范，准确区分必需目录/导航缺失与尚无真实业务内容。
- [ ] F2：修复模式补齐应有结构；只诊断模式不修改文件；不创建无内容的 Change、剧本或报告。
- [ ] F3：将旧 `.agents/dev/`、`.agents/ops/` 等资料按当前归属迁入 `.agents/skills-hub/<domain>/`，保持正文、附件、身份与有效关联。
- [ ] F4：新旧位置都有内容时，由 AI 比对并保留有效资料，处理可判定冲突；不整目录覆盖、不因同名而无条件跳过所有迁移。
- [ ] F5：目标核对完成且独有内容已保留后，删除已迁移旧文件及空目录；复制后长期残留两套当前资料不算成功。
- [ ] F6：修复当前索引和有效路径引用，重复运行无重复副本；无法完成的部分如实标出，不先删原件。
- [ ] F7：Git worktree、符号链接、在途派发或正在使用的路径按真实机制处理，迁移不中断已有资料与执行关联。
- [ ] F8：升级冲突解决由 AI + skills 负责；辅助程序只按最新目标规范执行，不新增历史版本迁移链、长期兼容层或隐式旧路径回退。

### 测试落点

优先扩展现有：

- `tests/install.test.mjs`、`tests/cli.test.mjs`；
- `tests/persistence-initialization.test.mjs`、`tests/project-migration.test.mjs`、`tests/persistence-roots.test.mjs`；
- `tests/package.test.mjs`、`scripts/check-package.mjs`；
- `tests/skill-composition.test.mjs`、`tests/skill-quality.test.mjs`、`tests/materials.test.mjs`。

拟新增 `tests/playbook.test.mjs`，测试确定性的选择、路径、结构、摘要变化、只读行为和必要迁移反例。自然语言执行方法使用受控场景实际运行，覆盖确认后续跑、缺失技能、重复外部结果、统一目录内重名、定义变化和非开发报告；不能只检查正文里出现“确认”“恢复”等字样。

tools-doctor 增加实际目录场景：必需结构缺失、纯旧目录、新旧内容冲突、独有附件、引用修复、迁移后清理、重复运行及在途记录。按真实资料与引用是否完整判断，不能只验证发生了复制或出现“迁移完成”文字。具体测试实现后续随方法定稿。

本仓真实验证入口，实施后按影响范围运行：

```sh
npm run check
npm run check:full
npm run check:package
```

本次研究未运行上述实现验收。测试输出、安装实测、Agent 场景与远端发布是不同证据，分别记录真实范围。

## 十五、一手资料与完整引用

下列 GitHub 代码引用固定到已经读取的快照；官方站点及作者文章按调查日内容研究。表内列出采用点和限制，不能仅据网页存在推断本仓已经实现。

### 15.1 skills-hub 当前代码

| 编号 | 完整 URL | 用途 |
| --- | --- | --- |
| C1 | https://github.com/NAMEWTA/skills-hub/blob/72edcd081211753b9f6bb6150c84621b1fe653d1/docs/reference/architecture.md | 安装仓库、运行包与宿主的边界 |
| C2 | https://github.com/NAMEWTA/skills-hub/blob/72edcd081211753b9f6bb6150c84621b1fe653d1/docs/reference/persistence-roots.md | 当前持久化根、导航托管、业务 owner、临时原件 |
| C3 | https://github.com/NAMEWTA/skills-hub/blob/72edcd081211753b9f6bb6150c84621b1fe653d1/AGENTS.md | 中文、自有技能命名、唯一方法归属、无长期兼容要求 |
| C4 | https://github.com/NAMEWTA/skills-hub/blob/72edcd081211753b9f6bb6150c84621b1fe653d1/skills/dev/dev-workflow/references/custom-workflow.md | 已有一次任务的定制流程，避免重复实现 |
| C5 | https://github.com/NAMEWTA/skills-hub/blob/72edcd081211753b9f6bb6150c84621b1fe653d1/docs/development/method-ownership.md | dev 方法 owner 与协作边界 |
| C6a | https://github.com/NAMEWTA/skills-hub/blob/72edcd081211753b9f6bb6150c84621b1fe653d1/skills/system/system-herdr/SKILL.md | Herdr 迁移的实际协议 |
| C6b | https://github.com/NAMEWTA/skills-hub/blob/72edcd081211753b9f6bb6150c84621b1fe653d1/skills/system/system-herdr-core/SKILL.md | Core 迁移的实际协议 |
| C7 | https://github.com/NAMEWTA/skills-hub/blob/72edcd081211753b9f6bb6150c84621b1fe653d1/install.mjs | catalog、select、安装依赖与事务边界 |
| C8 | https://github.com/NAMEWTA/skills-hub/blob/72edcd081211753b9f6bb6150c84621b1fe653d1/scripts/init-persistence.mjs | 固定领域导航及已有迁移 |
| C9a | https://github.com/NAMEWTA/skills-hub/blob/72edcd081211753b9f6bb6150c84621b1fe653d1/cli.mjs | 最终领域预览的四域列表 |
| C9b | https://github.com/NAMEWTA/skills-hub/blob/72edcd081211753b9f6bb6150c84621b1fe653d1/scripts/check-package.mjs | 真实 tarball 消费端验证 |
| C10a | https://github.com/NAMEWTA/skills-hub/blob/72edcd081211753b9f6bb6150c84621b1fe653d1/skills/dev/dev-personalize/SKILL.md | 个人模式与剧本的职责区别 |
| C10b | https://github.com/NAMEWTA/skills-hub/blob/72edcd081211753b9f6bb6150c84621b1fe653d1/skills/ops/ops-runbook/SKILL.md | 项目运维技能生成与通用剧本的区别 |
| C11 | https://github.com/NAMEWTA/skills-hub/blob/72edcd081211753b9f6bb6150c84621b1fe653d1/skills/dev/dev-archive/references/change-closure.md | 当前归档、项目反思和恢复事实 |
| C12 | https://github.com/NAMEWTA/skills-hub/blob/72edcd081211753b9f6bb6150c84621b1fe653d1/materials/manifest.tsv | 已追踪来源身份及固定版本 |
| C13a | https://github.com/NAMEWTA/skills-hub/blob/72edcd081211753b9f6bb6150c84621b1fe653d1/skills/dev/dev-grill/SKILL.md | 澄清产品选择，与 TDD Green 区分 |
| C13b | https://github.com/NAMEWTA/skills-hub/blob/72edcd081211753b9f6bb6150c84621b1fe653d1/skills/dev/dev-restate/SKILL.md | 意图复述、确认内容与授权范围 |
| C14 | https://github.com/NAMEWTA/skills-hub/blob/72edcd081211753b9f6bb6150c84621b1fe653d1/docs/maintenance/skill-authoring.md | 新技能完整包与渐进读取要求 |
| C15a | https://github.com/NAMEWTA/skills-hub/blob/72edcd081211753b9f6bb6150c84621b1fe653d1/skills/dev/dev-issue-triage/SKILL.md | 分诊不承担真实复现 |
| C15b | https://github.com/NAMEWTA/skills-hub/blob/72edcd081211753b9f6bb6150c84621b1fe653d1/skills/dev/dev-issue-fix/SKILL.md | UI 修复的前提、证据和草稿 PR 终点 |
| C16a | https://github.com/NAMEWTA/skills-hub/blob/72edcd081211753b9f6bb6150c84621b1fe653d1/skills/home/home-route/SKILL.md | 已知 Home 下的项目定位，不能反向猜个人根 |
| C16b | https://github.com/NAMEWTA/skills-hub/blob/72edcd081211753b9f6bb6150c84621b1fe653d1/skills/home/home-project-changelog/SKILL.md | 首次历史、成功游标与指定区间的区别 |
| C17a | https://github.com/NAMEWTA/skills-hub/blob/72edcd081211753b9f6bb6150c84621b1fe653d1/skills/dev/dev-plan/SKILL.md | 体验决定与原型确认对计划的前提 |
| C17b | https://github.com/NAMEWTA/skills-hub/blob/72edcd081211753b9f6bb6150c84621b1fe653d1/skills/dev/dev-build/SKILL.md | 原型确认、证据与环境部署 owner |

### 15.2 官方与已追踪上游

| 编号 | 来源及完整 URL | 具体采用与适配 |
| --- | --- | --- |
| R1 | OpenAI Skills：https://learn.chatgpt.com/docs/build-skills （原入口 https://developers.openai.com/codex/skills/ 重定向） | 名称/描述先发现，正文按需加载；本次一个管理技能消费多份普通 MD |
| R2 | OpenAI AGENTS：https://learn.chatgpt.com/docs/agent-configuration/agents-md （原入口 https://developers.openai.com/codex/guides/agents-md/） | 指令发现有实际路径规则；不能假设任意嵌套 AGENTS 自动加载 |
| R3 | OpenAI Harness Engineering：https://openai.com/index/harness-engineering/ | 短入口指向正式知识；剧本索引不堆全文 |
| R4 | OpenAI SDK 维护实践：https://developers.openai.com/blog/skills-agents-sdk | repository policy、skills 与 CI 触发各司其职；有明确触发和输出 |
| R5 | Anthropic Skills：https://www.anthropic.com/research/equipping-agents-for-the-real-world-with-agent-skills | 组合知识与按需加载，避免每份剧本内联方法 |
| R6 | Agent Skills 标准：https://agentskills.io/specification | 新技能使用开放包格式；playbook 与步骤约定是本项目设计 |
| R7 | Claude Code Skills：https://code.claude.com/docs/en/skills | 技能可以包含知识或多步任务；宿主调用控制不能冒充跨平台统一协议 |
| R8 | Gemini CLI Skills：https://geminicli.com/docs/cli/skills/ | 个人/工作区作用域、.agents/skills 别名与加载；自定义剧本目录仍需显式读取 |
| R9 | Gemini 自定义命令：https://geminicli.com/docs/cli/custom-commands/ | TOML 命令可作未来薄入口；不要复制成第二份流程真源 |
| R10 | pstack 路由：https://github.com/cursor/plugins/blob/04a5bf5f4f06732e9802b35828ba074a2c94676c/harness/pstack/claude-code/skills/poteto-mode/SKILL.md | 按场景选 MD playbook；不搬其固定模型、专有工具名和个人权限习惯 |
| R11 | pstack 功能剧本：https://github.com/cursor/plugins/blob/04a5bf5f4f06732e9802b35828ba074a2c94676c/harness/pstack/claude-code/skills/poteto-mode/playbooks/feature.md | 不同阶段引用既有方法及真实验证，适配本仓 dev owner |
| R12 | pstack 缺陷剧本：https://github.com/cursor/plugins/blob/04a5bf5f4f06732e9802b35828ba074a2c94676c/harness/pstack/claude-code/skills/poteto-mode/playbooks/bug-fix.md | 先复现和排除假设，再修复验证；不照搬固定 PR 终点 |
| R13 | pstack automate-me：https://github.com/cursor/plugins/blob/04a5bf5f4f06732e9802b35828ba074a2c94676c/harness/pstack/claude-code/skills/automate-me/SKILL.md | 编排已有方法而非替代；其产物是个人模式技能，本次改为普通剧本 MD |
| R14 | pstack 接续：https://github.com/cursor/plugins/blob/04a5bf5f4f06732e9802b35828ba074a2c94676c/harness/pstack/claude-code/skills/poteto-mode/playbooks/session-pickup.md | 根据已有记录、分支与真实产物确定剩余工作 |
| R15 | Matt 路由：https://github.com/mattpocock/skills/blob/26fa27ad68141638ee4bc87a99b37dbca79a13da/skills/engineering/ask-matt/SKILL.md | 主流程与支路，复用技能原语；不强制所有小任务全流程 |
| R16 | Speculo 概念：https://github.com/NAMEWTA/Speculo/blob/994a64427a6784053dd092a86713870062cfde2f/docs/concepts.md | 领域导航、独立方法、分发包与项目资料分开；不新增流程框架 |
| R17 | Archify：https://github.com/tt-a1i/archify/blob/0533457447cf40c351ac2a1744ab642053b88a01/archify/SKILL.md | 可选流程图示能力，图是派生说明；不是 MD 剧本执行器，保留 zh 独立包 |
| R18 | Magpie 入口：https://github.com/yetone/magpie/blob/10bcccb5c8d3b32847dee2028d139cf680fba757/AGENTS.md | 先定位规范和真实子系统，不据此推断内部自动化架构 |
| R19 | Magpie 子系统：https://github.com/yetone/magpie/blob/10bcccb5c8d3b32847dee2028d139cf680fba757/docs/subsystems/README.md | 当前职责、接口与失败行为随变更核对；复用现有知识 owner |
| R20 | Magpie 代码标准：https://github.com/yetone/magpie/blob/10bcccb5c8d3b32847dee2028d139cf680fba757/docs/code-standards.md | 真实用户路径、相关消费者与回归证据；具体实现由 dev 方法承担 |
| R21 | xAI Grok Build：https://github.com/xai-org/grok-build/blob/2bdd1d6a6369de0e8c68132ea4539e9abd9e14a8/crates/codegen/xai-grok-pager/docs/user-guide/08-skills.md | 官方已经支持 Skill、作用域与创建入口；不宣称原生识别本项目 playbooks |
| R22 | DeepSeek 文件 Skill Provider：https://github.com/deepseek-ai/deepseek-harness/blob/bb6cdc38265d7e445b9ae6e18ff025cc918a9b87/packages/skill/skill-filesystem/README.md | 元数据目录与正文加载分离，发现层数受限；运行中的版本绑定另行处理 |
| R23 | DeepSeek Skills 子系统：https://github.com/deepseek-ai/deepseek-harness/blob/bb6cdc38265d7e445b9ae6e18ff025cc918a9b87/docs/subsystems/skills.md | 发现、提供正文与消费分工；区分读取不完整与确认不存在，不搬整套 registry |
| R24 | Claude Dynamic Workflows：https://code.claude.com/docs/en/workflows | 当前可保存 JS 编排脚本；运行中普通用户输入受限，阶段签字需拆分。不能冒充本次 MD+人工确认方案 |
| R25 | OpenAI ExecPlans：https://developers.openai.com/cookbook/articles/codex_exec_plans | 历史方法参考：可恢复的活文档与可观察完成条件；页面已标 archived，不当作最新 API 契约，也不复制其全部强制栏目 |
| R26 | Anthropic 工作流方法：https://www.anthropic.com/research/building-effective-agents | 串联、路由、并行与检查点；原文是历史方法论，页面也提示工具生态已变化，不是 MD 执行标准 |
| R27 | Matt 本人当前技能说明：https://www.aihero.dev/skills | 工作流由技能输入输出连接，区分主流程、支路和复用层 |
| R28 | Matt 访谈原语：https://www.aihero.dev/skills-grilling | 事实查证与用户决定分开；实际读取方法及确认点需验证，不能只提名称 |

DeepSeek 本仓已追踪快照是 `741a7ae1a55f760398cf93ae3fd9dbd97cb07e90`，R22/R23 则是本次额外研究的上游快照；两者不可混写成同一已采用版本。

采用或改编上述方法时，在 `THIRD_PARTY_NOTICES.md` 按实际范围登记完整来源、版本、改编理由及必要许可。不要因为本 Issue 引用了某个网页，就把上游整仓导入 materials。需要新增材料追踪时，使用现有 manifest 和同步机制，仅纳入实际采用范围。

## 十六、完成后的可观察结果

使用者能够说：

> 帮我把“先澄清、写规格、用我听得懂的话确认，再计划实施并完成约定发布”保存成一个开发剧本。

系统将真实 MD 保存在统一剧本目录并更新索引。随后用户按名称或明确路径选择剧本：

> 按这个剧本处理本次需求。

系统能读取正确正文，引用已安装方法，沿用现有决定和任务记录，在用户要求的位置等待，取得确认后接续；失败有具体依据，发布根据真实结果核对，多次执行不会污染剧本定义。日报、月报和 Bug 路线使用同一管理方法，保留各自领域的数据与执行规则。

升级后，用户还能够说：

> 运行 tools-doctor，检查这个项目的 skills 持久化目录，把旧位置的资料按当前规则整理迁过去，并清理迁移后的旧文件。

系统读取当前规范，补齐缺失结构，由 AI 判断和处理新旧差异，完成迁移与引用核对后删除已迁移旧副本，准确列出结果和仍需处理的项目。

实现成功的标准是上述流程实际可用、可定位、可恢复、可审查；技能数量、模板字数和勾选框本身不作为完成证明。
