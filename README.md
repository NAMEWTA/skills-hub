# skills-hub

为 Codex、Claude Code 等支持 Agent Skills 的工具提供中文技能。你可以给项目安装一项技能，也可以按领域组合使用，在项目里保留规格、剧本、交接和验收记录，供后续会话接续。

技能覆盖个人 Home、个人学习、软件开发、办公文档、系统维护、服务器运维和专门工具。每个技能包含使用入口、完整方法及所需模板、示例和脚本，可以单独安装，也可以按任务组合使用。

## 安装

需要 Node.js 22.14+。在要使用技能的项目根目录运行：

```sh
# 打开交互选择界面
npx @namewta/skills-hub

# 查看当前技能
npx @namewta/skills-hub list

# 预览迁移计划，再安装整个开发分组
npx @namewta/skills-hub install --domain dev --dry-run
npx @namewta/skills-hub install --domain dev

# 构建、运营和管理个人 Home Repo
npx @namewta/skills-hub install --domain home

# 从项目 Git 日志生成可离线浏览的静态站，自动安装日志和路由技能
npx @namewta/skills-hub install --skill home-website

# 单独安装 Issue 撰写与维护技能
npx @namewta/skills-hub install --skill dev-issue

# 混选开发技能和独立中文技能
npx @namewta/skills-hub install --skill dev-prototype zh-archify

# 从 npm 发布版本安装仪表盘设计中文技能
npx @namewta/skills-hub@0.1.16 install --skill zh-dashboard-design

# 从源码安装 Herdr Core 技能，替换安装器路径
node /path/to/skills-hub/install.mjs install --skill tools-herdr-core

# 从源码安装 Gitea 仓库和平台操作技能
node /path/to/skills-hub/install.mjs install --skill tools-gitea

# 单独安装中文报告和文章写作技能
npx @namewta/skills-hub install --skill offices-human
npx @namewta/skills-hub install --skill offices-status-video

# 从源码安装整个 offices 分组，按所需文件格式另备依赖
node /path/to/skills-hub/install.mjs install --domain offices

# 安装每日认知拓展和目标学习
npx @namewta/skills-hub install --domain learning

# 安装全部通用提示词（落盘至 .agents/skills-hub/prompts/）
npx @namewta/skills-hub install --domain prompts

# 安装前预览
npx @namewta/skills-hub install --domain upstream-skills --dry-run
```

交互界面默认勾选当前项目已安装的技能与提示词。在列表中直接输入英文字母，或按 `/` 搜索名称、分组或中文用途。按 ↓ 进入第一条匹配结果，再按空格勾选。在第一条结果按 ↑ 可回到搜索框继续编辑。Tab 展开或收拢领域，←/→ 翻页，Enter 查看安装确认。非交互环境使用带 `--domain`、`--skill`、`--prompt` 或 `--all` 的安装命令。

技能的完整本体安装到当前项目的 `.agents/skills/<技能名>/`，并尝试建立 `.claude/skills/<技能名>` 到该本体的目录符号链接。两个入口读取同一份资源。Windows 创建链接遇到 `EPERM` 时，安装器继续安装技能，并提示如何补建链接。通用提示词（`prompts`）以纯 `.md` 文件落盘到 `.agents/skills-hub/prompts/`，不建软链接或快捷指令，由你直接 `@文件名` 或传路径调用。重复安装会保留相同的本体和提示词并尝试补齐缺失链接，有差异的同名内容先备份再替换。入口位置有用户文件、目录或错向链接时会报告冲突。技能由实际宿主发现，也可显式读取 `SKILL.md`。安装过程中技能工具不会运行。

每条提示词在调用完成后，把报告和必要附件保存在 `.agents/skills-hub/prompts/<提示词名>/yyyy-mm-dd-<topic>/`，日志和测量原件放在 `temp/skills-hub/prompts/` 对应目录。重装保留已有记录。详见[调用记录](docs/usage/prompts.md#调用记录)。

### 升级已有项目

安装确认会显示项目已记录的版本和本次包版本。升级时，安装器只把所选领域可安全移动的旧资料和运行原件分别移入 `.agents/skills-hub/` 和 `temp/skills-hub/`，不合并同名新旧目录。可先用 `install --domain dev --dry-run` 查看移动清单。

要复现指定版本，请在 [GitHub Releases](https://github.com/NAMEWTA/skills-hub/releases) 核对版本号，再将命令中的 `@namewta/skills-hub` 换成 `@namewta/skills-hub@版本号`。全局命令、源码离线安装、备份恢复和旧版本迁移见[安装说明](docs/usage/installation.md)。

## 选择技能

| 分组 | 用途 | 常用入口 |
| --- | --- | --- |
| `agents` | 通用团队、分工推演、执行者派遣与会话恢复 | [agents-team-setup](skills/agents/agents-team-setup/SKILL.md)、[agents-dispatch](skills/agents/agents-dispatch/SKILL.md) |
| `home` | Home 初始化、项目登记、跨项目协调、任务跟踪、知识、历史、项目 Git 变更、产品卡片、贡献榜与个人热力图 | [home-workflow](skills/home/home-workflow/SKILL.md)、[home-setup](skills/home/home-setup/SKILL.md)、[home-tasks](skills/home/home-tasks/SKILL.md)、[home-project-changelog](skills/home/home-project-changelog/SKILL.md)、[home-website](skills/home/home-website/SKILL.md) |
| `dev` | 需求澄清、设计、原型、计划、实现、验证、交付和项目知识 | [dev-workflow](skills/dev/dev-workflow/SKILL.md) |
| `tech` | 按项目选装移动端、桌面端、Web、语言、数据库、实时通信和智能体技术专项 | [选装地图](docs/usage/tech.md#选装地图)、[安装示例](docs/usage/installation.md#技术专项按项目选装) |
| `tools` | 项目指令审计、统一诊断、Gitea、终端协作与剧本 | [tools-prompt-audit](docs/usage/tools.md#主动维护项目指令)、[tools-gitea](docs/usage/tools.md#操作-gitea)、[tools-playbook](skills/tools/tools-playbook/SKILL.md)、[tools-doctor](skills/tools/tools-doctor/SKILL.md)、[Herdr 协作](docs/usage/herdr-coordination.md) |
| `offices` | 演示视频、中文报告与文章写作、去 AI 味、海报、Word、PDF、PPT、Excel 和扫描件识别 | [offices-status-video](skills/offices/offices-status-video/SKILL.md)、[offices-human](skills/offices/offices-human/SKILL.md)、[选择技能与准备环境](docs/usage/offices.md) |
| `learning` | 从已有知识出发探索陌生领域，用文末三题自测；或围绕主题随问随学、从 0 到 1 纵横织成可演进的 Markdown 学习网 | [每日认知拓展](skills/learning/learning-daily-insight/SKILL.md)、[主题学习与学习网](skills/learning/learning-tutor/SKILL.md)、[用法与旧档升级](docs/usage/learning.md) |
| `system` | 主机检查、磁盘清理、Clash 订阅与整机出口、地区设置 | [system-inspect](skills/system/system-inspect/SKILL.md)、[system-clash-proxy-config](skills/system/system-clash-proxy-config/SKILL.md) |
| `ops` | 多项目、多服务器与共享服务的巡检、维护、恢复和操作历史 | [ops-workflow](skills/ops/ops-workflow/SKILL.md) |
| `upstream-skills` | 保持独立结构的一对一中文技能 | 下表中的 `zh-*` 技能 |
| `prompts` | [独立通用提示词](docs/usage/prompts.md)，安装后用 `@` 或文件路径手动引用 | [01 架构降熵与性能、稳定性提升](prompts/01-architecture-entropy-reduction.md)、[03 垃圾代码审计](prompts/03-slop-audit.md)、[04 算力优化与 PR](prompts/04-compute-wins.md) |

想学点陌生的东西，可以说“$learning-daily-insight 今天换个领域，来一篇认知拓展”。文章附可核实的来源链接，文末三题想答几道都可以。有学习方向时，试试“$learning-tutor 我在准备国考，基期是什么？”接着问“为什么这里除以上月？”只保存实际发生的问答。要练时再说“换道题让我试试”。

### 保存和复用剧本

运行 [`$tools-prompt-audit`](docs/usage/tools.md#主动维护项目指令) 即可全量审计项目指令、技能、历史补丁和工程约束。先查看保存的完整报告，回复“确认，开始实施”后直接修改并验证。只诊断 Home 用 `$tools-doctor 只检查 Home`。

要反复使用一套工作方式，可[安装 tools](docs/usage/installation.md#安装工具与修复旧项目)，让 `tools-playbook` 根据项目已有的技能、文档和代码[编写场景剧本](docs/usage/tools.md)，在步骤中引用共用规则。比如先说“把先确认规格再开发保存成剧本”，下次再说“按这个剧本处理需求”。运行 `$tools-doctor` 可[一键升级已有项目](docs/usage/installation.md#自动升级已有项目)，迁移资料并清理旧位置。仅诊断时明确说“只检查”。

项目剧本保存在 `.agents/skills-hub/tools/playbooks/`。随包仅提供[开发、经验、维护和自动化四种循环](docs/usage/tools.md#四种循环)，均可单独选用。四份示例按需点名 `dev-*`，单装即可预检。由你决定组合、交付终点和唤醒方式。安装和编写不会执行步骤或创建定时任务。

### 制作演示视频

单装 [offices-status-video](docs/usage/offices.md#制作演示与汇报视频)，给一句主题或指定课本、代码、项目资料。例如“把这段查找代码讲给初学者，做两分钟横屏视频，先让观众猜下一步，再演示答案”。可单独交付分镜，也可生成 MP4 和字幕，并从成片检查画面、时长与字幕。

## 开发任务

技能只在同域内互引持久化路径。`agents`、`offices`、`system`、`tech`、`tools` 的每个包都可独立选装。跨域任务通过输入和回执交接，见[领域边界](docs/maintenance/skill-authoring.md#通用方法与领域边界)。

动手前按[动作、别名和症状](skills/dev/dev-recall/references/regressions.md)找项目旧故障。发生回归时，[dev-postmortem](skills/dev/dev-postmortem/SKILL.md) 核对原因和反例，[dev-archive](skills/dev/dev-archive/SKILL.md) 维护现行主题与检索入口。技术专项可以单装，例如只选 `tech-ios` 和 `tech-go`。所用证据留在项目里，详见[从事故到下一次改动](docs/reference/knowledge.md#从一次事故到下一次改动)。

[团队与派遣](docs/usage/agents.md)可单独安装。用 `agents-team-setup` 保存角色、人数与职责，用 `agents-dispatch` 推演或执行多人任务。单项目和跨项目使用同一套分工规则，各自选择原生或自定义派遣方式。

只想选技能或找提示词时，向 `dev-workflow` 提问即可，也可以翻阅[十章指南](skills/dev/dev-workflow/references/help/guide-index.md)。阶段明确时直接选择对应方法。多个已有 Change 要统一推进时，用 [dev-goal](skills/dev/dev-goal/SKILL.md) 整理依赖和可直接交给 Goal 的批次计划。例如，[dev-ui-design](docs/development/ui-design.md) 可单独提取现有规范、审计界面或修复布局，`dev-prototype` 把已收敛的需求变成可操作 HTML，`dev-build` 实现真实功能，`dev-handoff` 保存现场或接续工作。各技能沿用同一任务和证据，完整方法各维护一份。

容易混淆的开发入口按希望获得的结果选择：

| 需要的结果 | 技能 |
| --- | --- |
| 把想法、Bug 或优化写成可认领 Issue，更新正文或追加评论 | `dev-issue`：Issue 撰写与维护 |
| 听 AI 用自己的话复述我想要什么，方便我纠正 | [dev-restate](skills/dev/dev-restate/SKILL.md) 意图复述 |
| 把多处反馈合并成有来源、现状、范围和缺口的需求简报 | [dev-intake](skills/dev/dev-intake/SKILL.md) 需求整理 |
| 把请求写成可直接发送的提示词，补上方法和验证依据 | [dev-sharpen](skills/dev/dev-sharpen/SKILL.md) 请求改写 |
| 逐层解决尚未确定的产品取舍 | `dev-grill`：决策访谈 |
| 补齐可独立实施、审查与验收的行为约定 | `dev-spec`：行为规格 |
| 对报告分类、查重和分流 | `dev-issue-triage` |
| 创建、跟进或合并 PR，推进独立或堆叠队列 | `dev-pr` |
| 发布指定版本到某个环境，核对服务或回滚 | `ops-deploy` |
| 编写或修改项目技能 | `dev-skill-authoring` |
| 查找、试玩和移植 UI 组件或局部微动效 | [dev-ui-motion](docs/development/ui-design.md#复用具体组件) · [离线画廊](skills/dev/dev-ui-motion/assets/gallery/index.html) |
| 从授权记录提炼稳定工作偏好 | `dev-personalize` |
| 书面汇报进展 / 明确要求制作进展视频 | `dev-status` / `offices-status-video` |

这些入口按需调用。当前负责人沿用同一份权威行为契约、决定记录和有效证据，已有充分结果直接继续；可视化原型仍独立作为体验依据。完整边界见[开发流程](docs/development/workflow.md)。

```text
$dev-restate 我说完了。把刚才几段合起来，讲讲你理解的目标和边界。
有两种理解的地方，举个例子让我判断。等我确认再改。

使用 dev-issue：研究目标仓库，把这个想法写成可直接认领的完整 Issue 并发布。
给出现状证据、需求、实施任务、验收标准和完整参考地址。

使用 dev-prototype：读取这个需求的规格和设计，沿用项目风格，
把完整用户旅程做成可操作的 HTML，让我体验并确认。

使用 ops-workflow：检查两个项目共用服务的健康和容量，
先只读核对实际部署关系，再给出需要处理的事项。
```

## 上游独立中文技能

独立中文技能可逐项安装，也可用 `install --domain upstream-skills` 安装整组：

| 技能 | 用途 |
| --- | --- |
| [zh-archify](upstream-skills/zh-archify/SKILL.md) | 架构、流程、时序、状态、ERD 等交互图和单页解释 |
| [zh-modern-web-guidance](upstream-skills/zh-modern-web-guidance/SKILL.md) | HTML、CSS、客户端 JavaScript 的现代 Web 实践与指南检索 |
| [zh-chrome-extensions](upstream-skills/zh-chrome-extensions/SKILL.md) | Chrome 扩展、Manifest V3、权限、存储、消息和发布检查 |
| [zh-dashboard-design](upstream-skills/zh-dashboard-design/SKILL.md) | 数据仪表盘的 KPI、图表、热力图、响应式布局、SwiftUI 与截图 QA |

`upstream-skills` 只是安装分组，各技能按自身用途工作。中文说明与原版保持对应，代码、API、文件名和可执行命令保留。Archify 的完整交付检查需要 Chrome/Chromium；Modern Web Guidance 仍通过原 CLI 检索最新资料，返回内容可能是英文。运行前提与中文范围见[上游独立技能说明](docs/usage/upstream-skills.md)。

## 个人 Home Repo

在自己的 Home 仓库安装 `home` 后，可以直接要求“把这里作为我的 Home，管理这些项目”，也可用 `$home-setup 初始化 Home`。完整初始化建立 Git 白名单、合并根短入口、登记已有 clone，不要求团队或默认工具。只发 `$home-setup` 会先检查状态，由用户选择操作。`home-workflow` 交接就绪项目并验收结果，`home-tasks` 保存直接任务、回执和项目状态。

Home 技能从 `.agents/skills-hub/home/AGENTS.md` 按需读取资料，执行方法随已安装的技能更新。安装器仅在入口缺失时创建文件，已有入口原样保留。`home-knowledge` 按授权维护入口和可选 `SOUL.md`，profile/preferences 保持各自职责。初始化按本次选中的 domain 进行。

Home 了解各项目基本背景和管理关系。涉及项目内部知识、代码、技能或验证时，由当地 Agent 进入实际项目读取和完成；项目可继续依当地规则派遣子 Agent。各层负责人按本批要求保存直接派遣记录，Home 保留管理摘要与证据指针。Home 的现行知识、历史事件和当前执行状态各有明确位置，可由新会话读取普通 Markdown 接续。

```text
初始化我的 Home，登记这些已有项目。本次只登记，不派人。
向项目 A 查询接口约定，让项目 B 验证兼容性，回报各自版本和证据。
查看项目 A 当前有哪些 Home 任务、哪些还在等派发。
按上次成功节点更新项目 A 和 B 的 Git 变更日志。
查明当时为什么选择这个方案，再指出当前知识是否已经更正。
记住这个已经确认的管理约定，下次按它处理。这次的临时简短回复不用改默认。
```

完整用法、方法归属和验证边界见 [Home 说明](docs/home/overview.md)。

## 项目结构

| 位置 | 内容 |
| --- | --- |
| `skills/<domain>/<domain>-xxx/` | 按职责整合的 Home、开发、工具、办公文档、学习、系统和运维技能 |
| `upstream-skills/zh-<原名>/` | 与原技能一一对应的独立中文运行包 |
| `materials/` | 固定版本的来源原件、中文对照和逐文件运行映射 |
| `docs/` | 使用说明、架构解释和维护规范 |
| `scripts/`、`tests/` | 安装支持、维护工具和验证代码 |

安装器直接扫描两个运行根，完整复制所选技能的 `SKILL.md`、`references/`、`assets/`、`scripts/` 和其他配套资源。安装后所有技能位于 `.agents/skills/` 同一层级。`materials/` 供维护时对照，不参与技能发现或安装。

项目资料按领域保存。Home 在 `.agents/skills-hub/home/`，开发在 `.agents/skills-hub/dev/`，系统维护在 `.agents/skills-hub/system/`，运维在 `.agents/skills-hub/ops/`，剧本和终端协作在 `.agents/skills-hub/tools/`，海报系列在 `.agents/skills-hub/offices/posters/`，学习方法在 `.agents/skills-hub/learning/<完整技能名>/`。远端 Issue 的完整正文、讨论和必要方案附件归所属 Change 的 `source/`，设计、计划、确认原型及正式结论随 Change 跟踪。安装任一业务域时补齐根 `.gitignore` 的 `/temp/skills-hub/`，日志、截图和测量按需写入 `temp/skills-hub/<领域>/`。执行有结果时才写 `evidences/` 下的同名报告，完整交付 Change 后才写根 `evidence.md`。独立上游分组不创建 `.agents/upstream-skills/`。详见[领域持久化与迁移](docs/reference/persistence-roots.md)。

## 文档导航

| 要完成的事 | 阅读入口 |
| --- | --- |
| 浏览完整文档、理解项目结构 | [文档导航](docs/README.md)、[架构设计](docs/reference/architecture.md) |
| 安装、升级、恢复备份或迁移旧包 | [安装说明](docs/usage/installation.md) |
| 找回近期工作、核对旧计划、复盘对话或查项目会话文件 | `dev-recall`、`dev-reflect` 和按宿主只读核验会话的 `dev-session-history`，见[开发方法归属](docs/development/method-ownership.md) |
| 组合开发技能，处理原型与交接 | [开发流程](docs/development/workflow.md)、[可交互原型](docs/development/prototype.md)、[开发交接](docs/development/handoff.md) |
| 新建完整 Issue、更新正文或追加评论 | [Issue 撰写与维护](docs/development/issues.md) |
| 构建、运营和管理个人 Home | [Home 说明](docs/home/overview.md)、[方法归属](docs/home/method-ownership.md) |
| 维护服务器和项目运行关系 | [运维说明](docs/operations/overview.md) |
| 用 Herdr Core 启动 agent、投递消息和读取输出 | [Herdr 协作](docs/usage/herdr-coordination.md) |
| 维护者跟踪实战项目、比较方法与判断取舍 | [实战项目学习与更新](.agents/skills/skills-hub-upstream/references/practice.md) |
| 使用和更新独立中文技能 | [上游独立技能](docs/usage/upstream-skills.md) |
| 理解技能归属和资源组织 | [开发方法归属](docs/development/method-ownership.md)、[资源组织](docs/reference/resources.md) |
| 维护项目知识和记录位置 | [领域持久化](docs/reference/persistence-roots.md)、[知识与记忆](docs/reference/knowledge.md) |
| 修改仓库、编写技能或文档 | [开发约定](AGENTS.md)、[技能编写指南](docs/maintenance/skill-authoring.md) |
| 检查质量和发布版本 | [质量门禁](docs/maintenance/skill-quality.md)、[版本发布](docs/maintenance/release.md) |
| 查看版本变化 | [更新记录](CHANGELOG.md) |

## 致谢与许可

项目采用 [MIT 许可](LICENSE)。第三方来源、贡献者归属与适用法律文本见[第三方声明](THIRD_PARTY_NOTICES.md)。
