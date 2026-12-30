# 技能入口预算与检查

本页定义仓库可执行的质量规则。具体运行命令的前提、结果解释和专项选择见[验证指南](validation.md)；编写方法见[技能编写指南](skill-authoring.md)。

## 规范依据

技能元数据、按需加载和简短入口遵循通用 Agent Skills 格式；本项目在此基础上约定自有 frontmatter、物理行数与非空白字符预算。方法参考见[材料区](../../materials/methods.md)。本页的阈值是实际校验契约，不将编写建议等同于整个技能包的知识总量限制。

字符数不是模型 token 数。本项目不固定 tokenizer，也不通过字符统计声称满足某个模型的精确 token 预算。

## 本仓库的可执行上限

检查范围为 `skills/<domain>/<domain>-xxx/SKILL.md`。阈值集中在 [入口检查脚本](../../scripts/check-skill-quality.mjs)，由现有 [包装验证器](../../scripts/validate.mjs) 和统一检查入口复用。

| 项目 | 本仓库门禁 |
| --- | --- |
| 名称 | 不超过 64 字符，遵守领域前缀和目录一致性 |
| 描述 | 非空，不超过 1024 字符，只描述可识别的任务和必要边界 |
| 正文物理行数 | 不超过 500 行 |
| 正文非空白 Unicode 字符 | 不超过 12000 个 |

正文从 YAML frontmatter 的结束分隔行之后开始。行数包含空行、代码块、表格和链接；LF 与 CRLF 都可计数。字符预算按非空白 Unicode 码点计算，中文逐字计入，代码、标点和链接同样计入，不是 UTF-8 字节数或按空格切出的单词数。

12000 字符是本项目为避免把长正文压成少数长行而采用的独立上限，不是官方规定，也不是 token 换算。预算只约束入口，不累计 `references/`、`assets/`、脚本或 `materials/`。完整方法不因超限而被删掉或换成摘要。

脚本报告实际行数、字符数及用量最高的入口；`--report` 列出全部入口。任一超限返回非零，指出文件、实际值、上限以及拆分建议。预算之内仍需审查入口是否聚焦，不能把接近上限当成写作目标。

自有技能的每个包只有根目录使用 `SKILL.md`。宿主可能递归识别同名文件，示例和模板使用 `SKILL.example.md` 等其他名字。整包结构测试覆盖 dev、tech、Home、ops、system、tools、offices 和 learning。开发与技术专项共用重复资源检查，正文去掉链接目标并规范空白后达到 300 字符的相同方法须保留唯一归属。技术专项不建独立持久化根。

## 独立上游包的检查范围

`upstream-skills/zh-<原技能名>/` 保持上游完整包的目录、工具、必要 metadata 和法律文件，不套用自有技能的入口预算、去来源、禁外部文档链接或脚本语言迁移规则。名称仍须不超过 64 字符、使用 `zh-` 前缀并与目录一致；描述必须是非空中文且不超过 1024 字符。两个运行根共用安装名空间，重复名称会失败。

本地相对链接仍检查文件存在与单包边界。上游按 CLI、guide ID 或自身索引动态读取资源时，不要求全部 Markdown 都从 `SKILL.md` 的链接图可达；保留资源和按需读取方式，不能为机械通过自有门禁删减原包。法律原文与必要工具文件随包保留，译文、字节对照和材料映射分别核查；来源与改造声明统一见[第三方声明](../../THIRD_PARTY_NOTICES.md)。

两个根都安装到 `.agents/skills/<技能名>/`。`upstream-skills` 仅是安装分组，不创建 `.agents/upstream-skills/` 或套用 dev、ops 等领域记录模板。完整约定见[上游独立技能](../usage/upstream-skills.md)。

## 通用提示词（prompts/）的检查范围

根目录 `prompts/` 存放与 `skills/` 平级的单文件独立提示词，由 [install.mjs](../../install.mjs) 与 [validate.mjs](../../scripts/validate.mjs) 执行下列门禁：

| 检查项 | 门禁要求 |
| --- | --- |
| 目录形态 | 在用提示词限顶层常规 UTF-8 小写 `.md` 文件。仅允许 `retired/` 一个普通子目录，跳过其内容。拒绝符号链接、脚本与其他文件类型 |
| 命名与序号 | 匹配 `^(?:0[1-9]\|[1-9]\d+)-[a-z0-9]+(?:-[a-z0-9]+)*\.md$`，不含 `.md` 不超过 64 字符；前缀序号全目录唯一；禁止 `agents.md`、`readme.md`、`skill.md` |
| 极简 Frontmatter | 仅允许 `name` 和 `description` 两个标量字段；`name` 与去后缀文件名一致；`description` 非空、含中文、不含 `<`/`>` 且**不超过 20 个 Unicode 字符** |
| 正文与自包含 | 正文非空，禁止指向本仓或外部本地文件的相对 Markdown 链接（允许文内 `#锚点`），不受 `SKILL.md` 的 500 行 / 12,000 字入口预算限制 |
| 调用记录 | 正文同时包含 `.agents/skills-hub/prompts/<name>/yyyy-mm-dd-<topic>/` 与 `temp/skills-hub/prompts/<name>/yyyy-mm-dd-<topic>/`。`<name>` 必须写成该文件的完整名称，不含扩展名 |

[打包检查](../../scripts/check-package.mjs)按在用提示词清单逐项核对，拒绝多出的退役文件与缺件。在隔离项目验证 `list --domain prompts`、整组安装、单装、`--all`、临时目录忽略规则和重装。完整使用与维护约定见[通用提示词](../usage/prompts.md)。

## 领域与单包检查

[路径检查](../../scripts/check-persistence-roots.mjs)扫描自有技能的入口、参考、资源和脚本中的字面路径，含 Windows 分隔符、常见分段拼接和相对路径。导航模板按落盘领域检查。忽略规则、旧路径迁移和专用诊断仅处理自身契约。[制品检查](../../scripts/check-package.mjs)在空项目中逐个实装四个独立领域的包，核对选中范围、资源和初始化落点。动态构造、隐式依赖和缺件时的行为仍按[单装与混装规则](skill-authoring.md#通用方法与领域边界)复核。用 [路径用例](../../tests/persistence-roots.test.mjs) 与 [剧本用例](../../tests/playbook.test.mjs) 分别验证路径隔离及点名调用。

## 本地检查与构建

Windows 上统一全量检查将测试文件并行度限制为 3，降低多进程同时调用 Git 时的超时风险。保留原有断言、等待上限和平台跳过条件，结果分别列出通过、失败与跳过。

Clash 订阅模板可以包含它实际使用的两个服务端点，即数字地址 DoH 与 HTTPS 连通性探测。校验器只在这份 JS 资产内接受登记的精确地址，外部资料链接仍归第三方声明。

项目指令盘点器需要排除独立中文技能。仅在 [inspect.mjs](../../skills/tools/tools-prompt-audit/scripts/inspect.mjs) 的排除表达式中允许一次独立包目录名 `upstream-skills`。其他路径和来源说明仍按原规则检查。

随技能分发的 npm 工程模板可用 `package-lock.json` 固定依赖制品。运行包校验只允许 v3 锁内与包名、精确版本对应且带 SHA-512 完整性值的官方 npm tarball 地址。其他链接仍按运行包规则检查。

`dev-statechart` 的工具运行说明包含 Lean 编译器组件的固定下载命令。校验只放行这份说明中的精确提交和文件地址，启动器另行核对 SHA-256。来源和许可记录在第三方声明。

常规维护使用[验证命令表](validation.md#复现入口)选择检查，并按改动核对依赖与平台前提。只统计入口预算时，在源码根目录运行：

```sh
node scripts/check-skill-quality.mjs --report
```

包结构或材料清单需要单独排查时，可分别运行 `node scripts/validate.mjs` 和 `node scripts/validate-materials.mjs`。

## 提交和推送前检查

本地 hooks 需要开发者显式启用一次：

```sh
node scripts/install-hooks.mjs
```

安装器只设置当前仓库的 `core.hooksPath=.githooks`。如果已经有其他 hooks 路径或默认 hooks 目录中的自定义内容，它会保留原配置并给出接入命令，不覆盖、不删除、不悄悄禁用现有 hooks。已经启用本项目 hooks 时可重复执行。

hooks 由 Node.js 执行。Git 要求入口文件名为 `pre-commit`、`pre-push`，这两个固定名称是无扩展名的 JavaScript 薄入口，实际逻辑在 `run-check.mjs` 和维护脚本中；不包含 Shell 或 Python 启动器。

| 入口 | 实际检查对象 |
| --- | --- |
| `node scripts/check.mjs` | 当前工作区，包括尚未提交的文件 |
| `node scripts/check.mjs --staged` | 完整 Git index 快照；用于 pre-commit |
| `node scripts/check.mjs --revision HEAD` | 指定提交的文件树，忽略未提交的工作区改动 |
| `node scripts/check.mjs --pre-push` | Git 从标准输入提供的每个非删除更新的目标提交；用于 pre-push |

pre-commit 检查暂存内容，不能由工作区里尚未暂存的修正掩盖错误。pre-push 检查实际推送的分支或标签目标，不用当前 HEAD 代替；带注释的标签先解析到提交，同一提交只检查一次。范围是各更新引用的目标文件树，不逐个重跑全部中间历史提交；仅删除引用没有文件树需要检查。

快照直接读取 Git 对象，不使用会受 `export-ignore` 或 `export-subst` 影响的导出内容。检查在临时目录运行，不切换分支、不改动工作区和暂存内容；未解决的 index 冲突、非提交标签、符号链接或子模块等无法按本仓库契约检查的对象会明确失败。

已有 hooks 管理工具时，在它的对应阶段接入上述 `--staged` 和 `--pre-push` 命令。pre-push 的四字段标准输入需要继续传入本脚本。

## CI

[验证工作流](../../.github/workflows/validate.yml)响应推送、拉取请求和发布流程的调用。Linux、Windows、macOS 都执行 `npm run check:full`、状态图回放和实际 npm 压缩包的消费端安装检查。任一适用的预算、包装、资料或行为检查失败都会使对应任务失败。

Linux 还在浏览器中验证 UI 精修与微动效示例，用 Claude Code 核对技能发现与读取，并运行 `npm run check:upstream`。最后一项通过安装器将独立包复制到临时项目，运行 Archify doctor，并从其原始示例生成中文 locale 图表。finalize 的校验、交付、严格检查与浏览器检查都要通过。生成 HTML 不能证明浏览器检查通过，截图仍需人工审阅。各项前提和证据范围见[验证指南](validation.md#复现入口)。

本地 hooks 由开发者启用，Git 允许调用者跳过它们；CI 是独立的检查。CI 在推送后运行，是否阻止分支合并由仓库的 required checks 等分支规则决定，本脚本不会自行改动仓库权限。

## JavaScript 运行约定

维护脚本、测试及本仓自编的执行工具和示例使用 `.mjs` 或 `.js`。门禁拒绝自编 Python、Shell 与 TypeScript 脚本。独立 `upstream-skills/` 保留原包必要脚本及原扩展名。

[offices](../../materials/README.md#办公文档来源) 保留导入包的原生工具。结构与打包检查只放行与[已核对清单](../../scripts/offices-tools.sha256)路径和 SHA-256 均相符的 Python 与 Bash 文件。修改工具时先核对实现和调用方，再更新运行文件摘要。上游 Git blob 单独记录在材料清单中。运行包禁止包含 `licenses/` 和 `UPSTREAM.json`。入口和参考文档仍受元数据、预算、链接和可达性检查，GLM 固定服务端点和两条 OOXML 命名空间只允许出现在对应参考中。

`materials/<project>/upstream/` 和 `zh/` 保留原扩展名与执行位，不成为已安装技能的隐含依赖。材料内嵌 `.agents/skills`、AGENTS.md、SKILL.md、CI 和 hook 不参与本项目技能发现或当前指令加载，不初始化其依赖或触发来源工作流；npm 白名单排除整个 materials。

维护回放显式复制固定 statechart corpus 到临时目录，调用本项目工具并加载其中的 `view.mjs` 投影配置。这是已定义的夹具验证入口，不是任意来源脚本执行，也不启动新 TLC。安装器仍只从两个运行根发现和复制技能，回放说明见[验证指南](validation.md#行为与工具检查)。

发布检查实际打包后安装 tarball，逐一核对技能资源与许可，防止源码可用但 npm 漏文件。发布流程见[版本发布](release.md)。

## 资料检查的职责边界

项目根 `temp/` 保存同步准备树和运行原件。全仓脚本格式与 Markdown 链接检查跳过该目录。技能包中的同名子目录仍受完整检查。

实战方法跟踪只维护在 [methods.md](../../materials/methods.md)，它是维护用的普通文件，不是同步单元。登记材料身份由[父清单](../../materials/manifest.tsv)导航到项目子清单，当前版本只以父清单的固定 SHA 为准。各来源、范围、稀疏 zh 和显式同步用法见[资料导航](../../materials/README.md)。普通校验与 CI 不联网追分支；显式同步每次解析最新分支并固定同一 SHA。

资料门禁核实父子唯一性、路径穿越/symlink、upstream/zh 实际集合、SHA-256、Git blob、平台可用的执行位、法律/机器/无语言字节对照，以及 runtime_paths 在 `skills/` 或 `upstream-skills/` 中的真实文件与自有开发方法单一归属。中文原文的 zh_path/zh_sha256 为空，不能将稀疏误判成缺译；非中文适用对照必须齐全。独立包为保持工具行为而原字节保留的程序、schema、夹具与代码注释，按实际语言和类别记录，不能冒称译文。显式提供本地 Git 对象库时可进一步对照固定提交的完整来源树，默认本地一致性检查不冒称远端树验收。

哈希、出现中文和报告完成标记都不证明分类或全文翻译忠实。runtime_paths 只说明实际采用关系，runtime_reviewed_blob 是最后真实核对依据，不能随新材料自动前移。来源更新与运行适配分别验收，删除来源不自动删运行技能。原样来源自带法律文件保留在树内，实际分发所需法律文本集中于 licenses；独立 `upstream-skills/` 包保留适用的上游原生法律文件并随包安装，统一来源及修改说明见[第三方声明](../../THIRD_PARTY_NOTICES.md)。

隔离回归覆盖临时两级清单、缺失/额外文件、稀疏中文、字节对照、原扩展名与内嵌技能不参与运行约束及安装。本地临时 Git 仓库检验同步和冲突失败，不依赖公网或正在迁移的真实材料。完整测试递归发现 tests 下的 Node 测试，不另维护材料测试注册表。状态图检查读取 pstack upstream 捕获夹具，是 captured-output replay，不是新 TLC 求解。

## 自有技能超限时怎样调整

先保留任务选择、交付目标和关键约束，把条件较少触发的流程、参数表、完整示例与反例移入本包参考；入口直接说明何时读取哪份材料。一个完整模式可以用短入口链接其方法，不要求每次读完整个包。

完整材料较多时保留有明确主题的导航，避免层层跳转却无法判断哪份文件才是执行方法。较长参考提供目录和清楚标题。本门禁不为满足机械的一层深度，把所有参考文件名重新堆进入口；资源可达性和独立安装由包装验证器检查，实际选择与读取顺序仍须用任务审查。

减少重复表述时保留成熟方法的判断条件、关键步骤、例子、反例和数值。更新引用、同包副本及资料映射后重新检查。入口变短不能证明能力更好，静态校验也不能代替调用场景和执行结果验证。

隔离回归见 [门禁测试](../../tests/skill-quality.test.mjs)：覆盖中文长行、阈值边界、参考不计入入口、暂存与工作区不一致、推送非 HEAD 分支和标签、已有 hooks 保留，以及真实 Git 提交/本地远端推送被阻止的情形。
