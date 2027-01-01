# 工具、项目指令审计、剧本与诊断

在要工作的项目根[选择安装](installation.md#安装工具与修复旧项目)。`tools` 接入通用工具并组合已有方法。指定终端协作时，按[Herdr 使用说明](herdr-coordination.md)使用 Core，旧 TUI 任务按原地址交接。检查主机、清理和网络配置仍使用 system。

## 主动维护项目指令

在目标项目根运行 `node /path/to/skills-hub/install.mjs install --skill tools-prompt-audit`。只装[这个技能](../../skills/tools/tools-prompt-audit/SKILL.md)即可。安装、日常纠错、其他技能推荐和模型升级通知都不会启动审计。

1. **运行一次。** 选中技能、发送 `$tools-prompt-audit` 或 `/tools-prompt-audit`，或点名要求执行。默认检查整个项目的指令、文档、技能、命令与调用方，每轮都[复查历史补丁和模型变化](../../skills/tools/tools-prompt-audit/references/recheck.md)，并核对 [CI、钩子与拒绝规则](../../skills/tools/tools-prompt-audit/references/controls.md)。无需逐项点名。
2. **先看报告。** Agent 把[完整方案](../../skills/tools/tools-prompt-audit/assets/report.md)保存到 `.agents/skills-hub/tools/prompt-audit/`，返回 Markdown 文件链接。查看具体差异、保留理由、风险、验证与恢复办法。此时只写报告，不改项目文件或运行项目代码。没有旧模型或 CI 记录时会注明证据缺口。没有可改项也会保存报告。
3. **确认后实施。** 回复“确认，开始实施”，或指定“只实施 A1 和 A2”。Agent [接续原报告](../../skills/tools/tools-prompt-audit/references/report.md#确认后接续)，直接修改并验证确认范围内的指令、文档、自有技能和项目防护，在同一文件追加结果。无需逐项确认。换会话时可附原报告路径。全局设置、远端保护、计费试验、提交与发布不随本轮启用。

例如只想覆盖前端和根指令，可发 `$tools-prompt-audit 范围限 packages/web 和 AGENTS.md`。范围内仍会逐项检查并保存报告。明确要求只读、不写文件时，完整结果只在对话中返回。

单独运行下列静态脚本只列出候选和线索，不启动技能或生成报告。退出码 2 时先看未完成项。作用域、排除项与宿主差异见[盘点说明](../../skills/tools/tools-prompt-audit/references/discovery.md)。

```sh
node .agents/skills/tools-prompt-audit/scripts/inspect.mjs --project . --scope AGENTS.md
```

Codex 的包内策略关闭隐式调用。讨论时直接写技能名即可，带 `$` 的引用仍可能使宿主加载正文。只讨论示例时不执行。支持 `skillOverrides` 的 Claude Code 可在个人设置中把 `tools-prompt-audit` 设为 `user-invocable-only`，合并已有设置后用 `/skills` 核对。安装器不改个人配置。其他宿主可能仍显示名称或加载正文，技能在访问目标前会再次核对本次用户意图。

## 只检查 Home

发送 `$tools-doctor 只检查 Home`，或在本机使用 `skills-hub doctor --home "<Home 根>" --require-skill home-route`。只需检查结构时省略 `--require-skill home-route`。这条路径在本地检查登记、地图、引用和所需技能，不查询 npm、不安装、不迁移或修链。详见[诊断范围和结果](../../skills/tools/tools-doctor/references/home.md)。Home 技能保留自身所需的基本检查，不要求安装 tools。

## 操作 Gitea

在当前项目单装 [tools-gitea](../../skills/tools/tools-gitea/SKILL.md)。随包提供 Node.js 22.14+ 工具，识别远端时还需要 Git，无需另装 Gitea CLI。

```sh
node /path/to/skills-hub/install.mjs install --skill tools-gitea
node .agents/skills/tools-gitea/scripts/gitea.mjs --help
```

将 `GITEA_HOST` 设为包含协议、端口和子路径的实例根地址，由宿主安全注入 `GITEA_TOKEN`，或按[连接与权限](../../skills/tools/tools-gitea/references/authentication.md)指定凭据库中的专用账号。重启未继承环境的 Agent。安装器不创建令牌或配置。可先用 `node .agents/skills/tools-gitea/scripts/gitea.mjs repo view` 核实所选仓库。

例如“只读检查当前 Gitea 仓库所有未关闭的 Issue”“查看 PR #32 的审查和工作流状态”“为已有标签创建 Release 草稿并上传指定文件”。多个远端时明确目标名称或贴出对象链接。其他操作按[实例接口](../../skills/tools/tools-gitea/references/api.md)查询，实际范围由服务端版本、权限和已启用的功能决定。

## 把工作方式保存下来

1. 单装 `tools-playbook`，告诉 Agent “把先确认规格再开发的流程保存为剧本，交付只到本地验证”。它先查项目约定、已有技能、文档、代码和测试。没有专用技能也可以用项目已有的方法。保存时不实施、不发送，也不自动设定时任务。
2. 打开返回的文件。剧本存放在 `.agents/skills-hub/tools/playbooks/`，文件名给出 ID，一级标题给出名称。同目录 `AGENTS.md` 记录场景、位置和状态。随包示例和项目定义分开存放，不自动登记、启用或覆盖用户的剧本。
3. 需要执行时说“按这个剧本处理需求”，附上任务和名称、ID 或明确路径。执行到某一步时再打开它点名的技能和规则。停在确认点后，新会话提供原任务位置和答复即可接续。Agent 会核对当时的步骤原句、规则版本和实际结果。

## 四种循环

单装即可查看和预检全部四份。由使用者决定选哪份、何时用、采用哪些步骤和允许做什么。这四份示例按用户指定的开发场景直接写出可选 `dev-*` 名称。只有 `tools-playbook` 时，预检会列出尚缺的能力。选装对应技能后按步骤解析，仍以项目授权为准。只交接输入、结果与回执，不读取 Dev 持久化目录。项目里已有的剧本和在途记录不随示例更新而删除。

| 示例 | 适用输入 | 本轮结束时应能核对 |
| --- | --- | --- |
| [开发循环](../../skills/tools/tools-playbook/assets/examples/development.md) | 一句需求、故障或补丁 | 规划到规格、票据和计划。要求继续实施时再核对实际版本、正常与异常行为、未验证范围和交付状态 |
| [经验循环](../../skills/tools/tools-playbook/assets/examples/experience.md) | 具体事故或险情 | 根因证据、能拦截复发又不误伤合法行为的保护、换个说法也能找到的记录 |
| [维护循环](../../skills/tools/tools-playbook/assets/examples/maintenance.md) | 待复核主题、变化或失效引用 | 现行结论、版本例外、替代关系和下次复核条件 |
| [自动化循环](../../skills/tools/tools-playbook/assets/examples/automation.md) | 一次手动、定时或事件唤醒 | 原任务、执行范围、在途结果、剩余事项与恢复第一步 |

例如开发中由 `dev-recall` 查旧问题、`dev-verify` 验收，经验中由 `dev-postmortem` 复盘，维护中由 `dev-reflect` 复盘开发过程，自动化中由 `dev-goal` 接续批次、`dev-issue-triage` 选题。每一步是否采用由使用者决定。没有对应能力时先核对项目内的等效方法，缺少必需前提就保留待决点。

用明确文件路径选择随包示例。需要组合时，把选中的动作和返回条件写到项目定义中，不在剧本内部启动另一份剧本。旧任务按当时保存的原文和已有回执接续，无法还原时先说明缺口，不按文件名猜替代项。

### 只把需求整理到能开工

单选[从需求到可实施的 Change](../../skills/tools/tools-playbook/assets/examples/development.md#从需求到可实施的-change)时，可以直接给一句需求。

> 用 `tools-playbook`，只走 `.agents/skills/tools-playbook/assets/examples/development.md` 的“从需求到可实施的 Change”一节。批量操作出错时要看到失败项，改完能重试。只读规划，先别实施。

开发负责人先查现状，问清影响结果的取舍，再交回规格、实施票据、计划和首个动作。若尚未决定是否允许部分成功，标明受影响的工作和待答问题。高风险计划按需核对同版独立意见。单装缺件时说明复核缺口，不提前执行后面的实施节。讨论与只读规划的产物都由开发负责人写入同一 Change，并返回实际路径。仅预检剧本文件不创建业务记录。已有计划且要求实施时，可以从“实施”接续。

## 用外部定时器唤醒一次开发

仅在用户选择外部触发时，由调用方提供工作目录、触发、串行或原子认领、超时与资源限额。安装、预检和执行一次均不会建立调度。可先在隔离环境做[唤醒演练](../../skills/tools/tools-playbook/references/authoring.md#设计可重复唤醒的剧本)。

自动化示例优先接续获准的任务。允许自动取单且无可推进的旧任务时，才从指定来源选一个可开发的 Issue。仅允许接续时跳过取单。重复投递和未知结果按[执行与恢复](../../skills/tools/tools-playbook/references/execution.md#核对本次唤醒)查证。调度结束只代表调用退出，交付要查实际产物和回执。

## 在多个场景复用规则

例如项目已有账单核对技能，月报和季报都要核对差额及接收人。可以让 Agent 把发送要求提取为 `common/delivery.md`，并在两个剧本的相关步骤这样引用。

```markdown
1. 使用技能 `invoice-check` 核对订单与实付金额，列出差额。
2. 按[发送要求](common/delivery.md)核对收件人和报告版本。缺少授权时只交回草稿。
```

`invoice-check` 是这个示例项目的技能。按[编写方法](../../skills/tools/tools-playbook/references/authoring.md)只在创建首条规则时建立 `common/AGENTS.md` 及对应文件。已有项目文档直接链接。安装和升级均保留业务内容。

## 只读核对

在项目根用 Node.js 22.14 或以上版本运行。整份检查用 `--file`，只查某个阶段可追加 `--section` 和准确标题。命令仅核对所选范围的引用，不执行步骤或保存 Change。

```sh
node .agents/skills/tools-playbook/scripts/check-playbook.mjs --project . --file .agents/skills/tools-playbook/assets/examples/development.md
node .agents/skills/tools-playbook/scripts/check-playbook.mjs --project . --file .agents/skills/tools-playbook/assets/examples/development.md --section "从需求到可实施的 Change"
node .agents/skills/tools-playbook/scripts/check-playbook.mjs --project . --file .agents/skills/tools-playbook/assets/examples/experience.md
node .agents/skills/tools-playbook/scripts/check-playbook.mjs --project . --file .agents/skills/tools-playbook/assets/examples/maintenance.md
node .agents/skills/tools-playbook/scripts/check-playbook.mjs --project . --file .agents/skills/tools-playbook/assets/examples/automation.md
node .agents/skills/tools-playbook/scripts/check-playbook.mjs --project . --file .agents/skills/tools-playbook/assets/examples/automation.md --section 选择任务
```

已登记的项目剧本可用 `--select` 和项目 ID。自然语言分支在 `pending` 提示结合本次输入核对，和缺失的技能引用分开显示。

把共用前提放在首节前。明确链接 `common/verify.md#调查` 只检查相关规则，链接整份文件会检查所有阶段。命令写“使用 `git-lfs`”，技能写“使用技能 `invoice-check`”。按[只读检查](../../skills/tools/tools-playbook/references/authoring.md#只读检查)看引用数、不同入口、缺口、条件和来源行。退出 0 表示已检查项通过，1 表示结构、路径、定位或参数错误，2 表示需核对必需依赖、停用或版本变化。

接续时可用 `--compare` 读取调用方保留的旧检查结果。更换工作树前后都用 `--repository` 指明已核实的同一仓库。按[接续示例](../../skills/tools/tools-playbook/references/execution.md#对照两次检查)取回原文、查差异和真实回执。通过预检无法证明步骤已执行。

| 对 Agent 说 | 应当交回 |
| --- | --- |
| 帮我设计并检查自动交付剧本 | 定义、索引和检查结果。未建任务分支、实施或推送 |
| 只调查这三个问题 | 分项证据和未复现范围。未修复或关单 |
| 先给我看规格 | 具体版本和待答内容。确认规格后仍需核实涉及的新版原型 |
| 按完整流程开发，验收后提交、推送、合并并清理 | 沿用已给授权，检查合并后的权限、版本和分支占用。保留其他人仍在使用的检出 |
| 只生成月报草稿 | 交回草稿。不发送，不创建开发 Change、工作树、PR 或定时任务 |

## 旧项目怎么升级

直接运行 [tools-doctor](../../skills/tools/tools-doctor/SKILL.md) 或单独发送其入口路径，按 npm 最新版升级当前项目。明确说“只检查这个项目的持久化结构”可只读诊断。详见[安装与复验](installation.md#自动升级已有项目)。

以正文、来源身份、附件和真实链接核对结果。遇到在途派发、登记工作树、未知归属或并发变化时保留原件，列出未处理位置。中断后先核对已到位的内容再接续。升级不会自动提交或发布。原 Home 诊断包的退役条件见[安装与修复](installation.md#安装工具与修复旧项目)。
