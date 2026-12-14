# skills-hub

为 Codex、Claude Code 等支持 Agent Skills 的工具提供中文技能。你可以给项目安装一项技能，也可以按领域组合使用，在项目里保留规格、剧本、交接和验收记录，供后续会话接续。

适合用来开发和交付软件、管理个人 Home Repo、维护主机或服务，以及把重复工作写成可复用的 Markdown 剧本。

## 安装

需要 Node.js 22.14 或以上版本。在要使用技能的项目根目录运行：

```sh
npx @namewta/skills-hub@latest
```

在交互界面按 `/` 搜索名称或用途，按方向键定位、空格勾选、Enter 查看确认。已安装且仍在清单中的技能会预选。不使用交互界面时，可以直接列出、预览或安装所需技能：

```sh
# 查看公开包包含哪些技能
npx @namewta/skills-hub@latest list

# 先预览 dev 的安装和迁移计划，再执行安装
npx @namewta/skills-hub@latest install --domain dev --dry-run
npx @namewta/skills-hub@latest install --domain dev

# 单装一个技能，或跨组选多个技能
npx @namewta/skills-hub@latest install --skill tools-playbook
npx @namewta/skills-hub@latest install --skill dev-prototype zh-archify
```

安装器把技能本体放在当前项目的 `.agents/skills/<技能名>/`，并尝试在 `.claude/skills/` 建立指向同一份本体的相对目录链接。安装不会执行技能，也不会修改 Agent 的全局配置。安装后，用宿主的技能入口调用，或让 Agent 读取对应的 `SKILL.md`。Windows 若报告 Claude 链接未建成，请按安装提示处理，不要把本体复制成第二份。

### 升级已有项目

先对本次要更新的领域运行 `--dry-run`。安装器只处理选中的领域，不会合并同名的新旧资料目录。发现冲突时保留原件，先用 `tools-doctor` 只读诊断。更新 dev 时，留意计划中的 Git 工作树和安装备份迁移，尤其是在 Windows 或有关联检出的项目里。

复现指定版本时把 `@latest` 换成对应的版本号。查阅 [GitHub Releases](https://github.com/NAMEWTA/skills-hub/releases) 确认公开版本。源码安装、工作树迁移条件与备份恢复见[安装说明](docs/usage/installation.md)。

## 选择技能

下表前五项可用 `install --domain <领域>` 按组安装；只需要一个入口时用 `install --skill <技能名>`。`upstream-skills` 是独立技能的安装分组。

| 分组 | 适合做什么 | 从这里开始 |
| --- | --- | --- |
| `dev` | 从需求澄清、原型到实现、验证和交接 | [dev-help](skills/dev/dev-help/SKILL.md)、[dev-workflow](skills/dev/dev-workflow/SKILL.md) |
| `home` | 登记已有项目、安排负责人、跟踪任务与生成项目网站 | [home-setup](skills/home/home-setup/SKILL.md)、[home-workflow](skills/home/home-workflow/SKILL.md) |
| `tools` | 编写 Markdown 剧本、诊断旧资料、通过 Herdr Core 协作 | [tools-playbook](skills/tools/tools-playbook/SKILL.md)、[tools-doctor](skills/tools/tools-doctor/SKILL.md)、[tools-herdr-core](skills/tools/tools-herdr-core/SKILL.md) |
| `system` | 检查主机、清理磁盘、配置 Clash 与查询地区设置 | [system-inspect](skills/system/system-inspect/SKILL.md)、[system-clash-proxy-config](skills/system/system-clash-proxy-config/SKILL.md) |
| `ops` | 巡检、维护和恢复服务器及多个项目的共享服务 | [ops-workflow](skills/ops/ops-workflow/SKILL.md) |
| `upstream-skills` | 按用途选择独立的上游中文技能 | [上游独立中文技能](docs/usage/upstream-skills.md) |

开发任务可以直接点名所需的结果。想先核对理解，用 `dev-restate`；想合并多处反馈，用 `dev-intake`；想把问题写成可认领的 Issue，用 `dev-issue`；想体验完整用户旅程，用 `dev-prototype`。多个已有 Change 要协调推进时，用 [dev-program](skills/dev/dev-program/SKILL.md) 梳理依赖和批次。其他入口见[开发流程](docs/development/workflow.md)和[开发方法归属](docs/development/method-ownership.md)。

```text
使用 dev-restate，复述刚才的目标、限制和交付结果。有两种理解的地方举例说明，等我确认再改。
```

## 保存和复用剧本

用 `tools-playbook` 把确认过的工作方式保存为一个 Markdown 文件。例如：

```text
把先确认规格再开发的流程保存成剧本，交付只做到本地验证，不提交、不发布。
```

剧本及其导航在 `.agents/skills-hub/tools/playbooks/`。下次给 Agent 任务和剧本名称、ID 或路径。若上次停在确认点，新会话需要原任务位置和确认答复才能接续。编写剧本不会执行步骤或创建定时任务。包内附有[从 Issue 到交付](skills/tools/tools-playbook/assets/examples/issue-to-delivery.md)和[定位并验证缺陷](skills/tools/tools-playbook/assets/examples/debug.md)两个示例，运行前核对所需的 dev 和 ops 技能。见[工具与剧本指南](docs/usage/tools.md)。

`tools-doctor` 可以先只读核对资料和导航，明确修复范围后再迁移或修复引用。需要启动终端或派发任务时，使用 [Herdr Core](docs/usage/herdr-coordination.md)，目标环境须有 `hc`。当前版本不再分发独立的 Herdr TUI 技能，已有安装与历史派发记录保留。

## 个人 Home Repo

在 Home 仓库运行 `npx @namewta/skills-hub@latest install --domain home`，再让 Agent 执行 `home-setup` 并登记已有项目。Home 记录项目关系、任务状态与回执；涉及代码或项目内部规则时，由负责该项目的 Agent 在当地处理。

```text
把这里初始化成我的 Home，登记这些已有项目，沿用当前派遣方式。
```

只想从 Git 日志生成可离线浏览的项目网站，可以选择 `--skill home-website`，安装器会同时选中 `home-project-changelog` 和 `home-route`。见 [Home 说明](docs/home/overview.md)。

## 上游独立中文技能

| 技能 | 用途 |
| --- | --- |
| [zh-archify](upstream-skills/zh-archify/SKILL.md) | 交互架构图、流程图、时序图和单页解释 |
| [zh-modern-web-guidance](upstream-skills/zh-modern-web-guidance/SKILL.md) | HTML、CSS 和客户端 JavaScript 指南与检索 |
| [zh-chrome-extensions](upstream-skills/zh-chrome-extensions/SKILL.md) | Chrome 扩展、Manifest V3 和发布检查 |
| [zh-dashboard-design](upstream-skills/zh-dashboard-design/SKILL.md) | 仪表盘布局、图表、SwiftUI 和截图检查 |

用 `install --domain upstream-skills` 可安装整组，也可以与领域技能混选。中文包保留原命令和必要依赖，安装技能不配置浏览器或其他运行环境。见[运行前提和中文覆盖范围](docs/usage/upstream-skills.md)。

## 项目结构

| 位置 | 内容 |
| --- | --- |
| `skills/<领域>/` | `home`、`dev`、`tools`、`system`、`ops` 五个领域的运行包 |
| `upstream-skills/` | 与原技能一一对应的独立中文运行包 |
| `materials/` | 固定版本的来源原件和中文对照，不参与安装 |
| `docs/` | 使用指南、架构和维护约定 |

在使用技能的项目里，正式资料从 `.agents/skills-hub/AGENTS.md` 导航，按领域存放。运行日志、截图等原始文件按需留在 `temp/skills-hub/<领域>/`；迁移后的工作树和安装备份也归 `temp/skills-hub/`。记录与迁移规则见[领域持久化](docs/reference/persistence-roots.md)。

## 文档导航

| 要完成的事 | 阅读入口 |
| --- | --- |
| 查找完整指南，了解仓库设计 | [文档导航](docs/README.md)、[架构设计](docs/reference/architecture.md) |
| 安装、升级或恢复备份 | [安装说明](docs/usage/installation.md) |
| 编写 Issue、体验原型、交接开发 | [Issue 维护](docs/development/issues.md)、[可交互原型](docs/development/prototype.md)、[开发交接](docs/development/handoff.md) |
| 查找开发会话、维护项目知识 | [开发方法归属](docs/development/method-ownership.md)、[知识与记忆](docs/reference/knowledge.md) |
| 管理 Home、运行运维 | [Home 说明](docs/home/overview.md)、[运维说明](docs/operations/overview.md) |
| 维护剧本、迁移资料或用 Herdr 派发任务 | [工具与剧本](docs/usage/tools.md)、[Herdr 协作](docs/usage/herdr-coordination.md) |
| 修改仓库、编写技能或发布版本 | [开发约定](AGENTS.md)、[技能编写指南](docs/maintenance/skill-authoring.md)、[版本发布](docs/maintenance/release.md) |
| 查看版本变化 | [更新记录](CHANGELOG.md) |

## 致谢与许可

项目采用 [MIT 许可](LICENSE)。第三方来源、贡献者归属与适用许可见[第三方声明](THIRD_PARTY_NOTICES.md)。
