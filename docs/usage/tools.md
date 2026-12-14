# 工具、剧本与项目资料诊断

在要工作的项目根[选择安装](installation.md#安装工具与修复旧项目)。`tools` 接入通用工具并组合已有方法。指定终端协作时，按[Herdr 使用说明](herdr-coordination.md)使用 Core，旧 TUI 任务按原地址交接。检查主机、清理和网络配置仍使用 system。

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

已登记时可将 `--file` 及其参数换成 `--select` 和稳定 ID。退出码 0 表示标题、正文和已识别的引用通过检查，1 表示结构、路径或参数错误，2 表示需要核对依赖、停用或绑定变化。缺失引用按来源文件和行号定位。检查器只核对明确点名的技能、相对文件链接和引用到的规则。条件依赖、分支是否正确、确认能否复用都需结合实际情况判断。仍要验证确认内容、实际结果及授权。

## 旧项目怎么升级

若旧 dev 和新 dev 都有资料，先单装 [tools-doctor](../../skills/tools/tools-doctor/SKILL.md)，要求“只检查这个项目的持久化结构”。它会按已装技能、使用事实和当前规则区分必需入口与尚无资料的业务目录。若需要修复，可明确要求“按现行规则迁移旧 dev 资料，修复引用，核实后清理已迁副本”。

以正文、来源身份、附件和真实链接核对结果。遇到在途派发、登记工作树、未知归属或并发变化时保留原件，列出未处理位置。中断后先核对已到位的内容再接续。诊断工具不会自动更新安装包、提交或发布。Home 内部地图与登记问题由 `home-doctor` 分诊。
