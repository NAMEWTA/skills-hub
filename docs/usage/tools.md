# 工具、项目指令审计、剧本与诊断

在要工作的项目根[选择安装](installation.md#安装工具与修复旧项目)。`tools` 接入通用工具并组合已有方法。指定终端协作时，按[Herdr 使用说明](herdr-coordination.md)使用 Core，旧 TUI 任务按原地址交接。检查主机、清理和网络配置仍使用 system。

## 主动维护项目指令

在目标项目根运行 `node /path/to/skills-hub/install.mjs install --skill tools-prompt-audit`。只装[这个技能](../../skills/tools/tools-prompt-audit/SKILL.md)即可。用户选中它、发送 `$tools-prompt-audit` 或 `/tools-prompt-audit`，或点名要求执行时才开始。日常纠错、其他技能推荐、安装和模型升级通知都不会启动审计。定期维护由用户发起。

| 发给 Agent 的请求 | 会发生什么 |
| --- | --- |
| `$tools-prompt-audit 只检查 packages/web` | 只看限定范围，返回定位、拟议差异与缺口，不写报告、不执行项目代码。根指令需要一起看时明确加上文件名。 |
| `$tools-prompt-audit` | 保留背景、验证命令和理由，更新有证据的自有文档与技能。清理重复目录树、通用步骤及已失效的补丁。保留技能必要步骤、人用导航、机器契约和未获替代的保护。 |
| `$tools-prompt-audit 同时落实项目内 CI 与拒绝规则` | 按授权复用或补齐检查。验证合法输入和违规输入，分开报告规则匹配、操作阻断、本地测试、CI 运行与远端保护。验证接管后再删重复提醒。 |
| `$tools-prompt-audit 模型升级了，复查旧补丁，先看差异` | [复核原失败场景](../../skills/tools/tools-prompt-audit/references/recheck.md)、实际加载、技能选择及旧证据。没有旧报告也能开始。不自行启动计费试验。 |

只需要静态清单时可直接运行下列命令。脚本仅列候选和线索，编辑由技能按[证据和范围](../../skills/tools/tools-prompt-audit/references/maintenance.md)处理。退出码 2 时先看未完成项。作用域、排除项与宿主差异见[盘点说明](../../skills/tools/tools-prompt-audit/references/discovery.md)。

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
2. 打开返回的文件。剧本存放在 `.agents/skills-hub/tools/playbooks/`，文件名给出 ID，一级标题给出名称。同目录 `AGENTS.md` 记录场景、位置和状态。随包示例依次为[从 Issue 到交付](../../skills/tools/tools-playbook/assets/examples/issue-to-delivery.md)和[定位并验证缺陷](../../skills/tools/tools-playbook/assets/examples/debug.md)，以已安装 dev 和 ops 技能为前提。
3. 需要执行时说“按这个剧本处理需求”，附上任务和名称、ID 或明确路径。执行到某一步时再打开它点名的技能和规则。停在确认点后，新会话提供原任务位置和答复即可接续。Agent 会核对当时的步骤原句、规则版本和实际结果。

## 在多个场景复用规则

例如项目已有账单核对技能，月报和季报都要核对差额及接收人。可以让 Agent 把发送要求提取为 `common/delivery.md`，并在两个剧本的相关步骤这样引用。

```markdown
1. 使用技能 `invoice-check` 核对订单与实付金额，列出差额。
2. 按[发送要求](common/delivery.md)核对收件人和报告版本。缺少授权时只交回草稿。
```

`invoice-check` 是这个示例项目的技能。按[编写方法](../../skills/tools/tools-playbook/references/authoring.md)只在创建首条规则时建立 `common/AGENTS.md` 及对应文件。已有项目文档直接链接。安装和升级均保留业务内容。

## 只读核对

在已安装 dev 和 ops 技能的项目根，用 Node.js 22.14 或以上版本检查这两份示例。只装剧本技能时会列出具体缺口，不会自动安装其他技能。

```sh
node .agents/skills/tools-playbook/scripts/check-playbook.mjs --project . --file .agents/skills/tools-playbook/assets/examples/issue-to-delivery.md
node .agents/skills/tools-playbook/scripts/check-playbook.mjs --project . --file .agents/skills/tools-playbook/assets/examples/debug.md
```

已登记时可将 `--file` 及其参数换成 `--select` 和稳定 ID。先查整份，再按实际请求缩小范围。例如“只调查这三个问题”可以只查调试示例的调查节。

```sh
node .agents/skills/tools-playbook/scripts/check-playbook.mjs --project . --file .agents/skills/tools-playbook/assets/examples/debug.md --section 调查
```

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
