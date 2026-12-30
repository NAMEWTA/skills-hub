# 安装契约

在需要使用技能的项目根目录运行安装命令。安装器把完整本体安装到 `.agents/skills/`，并尝试为每个所选技能在同仓 `.claude/skills/` 建立目录符号链接。除切换已有 Herdr 链接外，Windows 创建链接遇到 `EPERM` 时，安装器继续部署本体和项目初始化文件，并报告缺失的链接。安装范围仅限当前项目，Agent 的全局配置保持原样。

## npm 与源码入口

需要 Node.js 22.14+。`@latest` 指 npm 最新公开版本。在目标项目根目录打开交互选择。

```sh
npx @namewta/skills-hub@latest
```

也可先全局安装 `npm install -g @namewta/skills-hub`，再在目标项目运行 `skills-hub`。用 `npx @namewta/skills-hub@latest list` 核对公开包的技能清单，用 `node /path/to/skills-hub/install.mjs list` 核对源码清单。需要复现某个公开版本时，将 `@latest` 换成该版本。包的下载、全局安装和项目写入分属不同步骤，执行 `install` 或确认交互选择才会写入项目技能。

源码入口使用相同参数。显式参数安装可直接运行，交互模式需先在源码仓库安装 npm 依赖：

```sh
node /path/to/skills-hub/install.mjs list
node /path/to/skills-hub/install.mjs install --domain dev --dry-run
node /path/to/skills-hub/install.mjs install --domain dev
```

首次获取 npm 包通常需要网络；已有源码的显式参数安装只操作本地文件。npm 不分发 `materials/`、开发测试和维护底稿。

### 交互选择

标准输入和输出都是终端时，运行 `skills-hub` 或 `skills-hub install` 打开选择器。用 `skills-hub install --dry-run` 可以交互预览。生成计划和安装时，终端自动显示当前步骤和耗时。有明确总量时显示本阶段已处理的数量，宽屏还会显示进度条。进入下一阶段后重新计数。连续 5 秒没有新进展时显示等待时间，30 秒后提示该操作仍未返回。等待提示不会强行终止写入。结束时核对结果摘要、跳过的链接和备份位置。

选择和确认期间按 Ctrl+C 可直接取消。执行期间按 Ctrl+C 会请求在下一个安全位置停止。正在进行的文件操作可能需要时间返回，提交版本前会尝试恢复本轮改动，已提交的安装继续清理。请等到终端报告结果再关闭。若安装线程异常退出且结果无法确认，先核对安装锁与备份，见[更新与冲突](#更新与冲突)。

交互安装启动时先显示当前版本号。通过 npm 运行时，安装器最多等待 3 秒查询 npm 的最新稳定版本。查到后会显示最新版本号，只有它比当前版本更新时才询问 **是否现在更新？**。离线、查询失败或 3 秒内未查到时，会显示「未检测到最新版本号」并进入技能选择。

选择 **是，立即更新** 会安装并启动新版本。全局安装会更新全局包，`npx` 或项目本地安装会通过 npm 缓存启动新版本。选择 **否，直接进入** 会使用当前版本进入技能选择，下次启动仍会检查。源码和 `--dry-run` 的交互启动只跳过 npm 版本查询，仍在预览中显示项目版本。带明确技能选择的安装命令和 `list` 等非交互命令不检查更新。

树的根节点控制全部技能与提示词，领域、`upstream-skills` 和 `prompts` 节点控制整组。可以整组与跨组单项混选，也可以全选后取消个别技能或提示词。`■` 表示全选，`◩` 表示部分选中，`□` 表示未选；部分选中的分组再次勾选会补齐全选，全选分组再次勾选会清空该组。

默认收拢所有领域。要浏览 `system`，用方向键定位 `system/`，再按 Tab。展开一个领域会自动收拢上一个。终端足够高时每页显示最多 20 个技能，窗口较矮时会减少技能行。

| 操作 | 作用 |
| --- | --- |
| a–z | 从树中切换到搜索框，并把键入的首个字母追加到关键词 |
| `/` | 从树中进入搜索，按分组、技能名或中文用途过滤 |
| ↑ / ↓ | 从搜索框按 ↓ 进入第一条匹配结果，随后用方向键浏览。在第一条按 ↑ 返回搜索框，继续编辑原关键词 |
| ← / → | 在展开的领域内翻页 |
| Tab | 展开或收拢焦点所在领域 |
| 空格 | 在树中勾选或取消当前项，在搜索框中分隔关键词 |
| Ctrl+U | 清空搜索并收拢领域 |
| Enter | 编辑搜索时返回树，在树中查看安装确认 |
| Ctrl+C | 选择或确认时取消，项目不写入。执行中的取消按上文核对恢复结果 |

例如，要选择单个 UI 设计技能，直接输入 `dev-ui-design`，按 ↓ 聚焦该技能，按空格勾选，再按 Enter 查看安装确认。可以在确认前继续搜索和勾选其他技能。

搜索支持非连续缩写和多个关键词，各词都须匹配。搜索会展开第一个匹配的分组。分组名称匹配时，可浏览其全部子项。分组勾选作用于整组，包括被搜索隐藏的技能。收拢、搜索和翻页都会保留勾选。

交互界面会预选 `.agents/skills/` 中包含常规 `SKILL.md` 文件且名称出现在当前目录清单中的技能，以及 `.agents/skills-hub/prompts/` 中名称出现在当前提示词目录清单中的 `.md` 文件。取消勾选通常会跳过本轮安装或更新。若仍选中 `home-website`，安装器会补选 `home-project-changelog` 和 `home-route`，以确认页清单为准。确认前显示最终选中的技能、提示词及实际涉及的业务领域；只新点选 Home 但仍保留其他预选项时，那些领域仍属于本次范围。已勾选的内容按下文的更新规则处理。非 TTY 环境使用明确的命令参数，不启动交互。

## 选择

以下子命令可接在 `npx @namewta/skills-hub@latest`、`skills-hub` 或源码入口后：

| 子命令与选项 | 行为 |
| --- | --- |
| `list` | 列出当前包内的全部分组和技能 |
| `list --domain dev` | 列出指定领域 |
| `list --domain upstream-skills` | 列出独立上游中文技能 |
| `list --domain prompts` | 按序号列出全部独立通用提示词 |
| `install --domain agents` | 安装[团队设置与派遣](agents.md)。也可只选 `--skill agents-team-setup` 或 `--skill agents-dispatch`，不附装开发、Home 或工具包 |
| `install --domain dev system` | 安装所列领域的全部技能 |
| `install --domain prompts` | 安装全部独立通用提示词到 `.agents/skills-hub/prompts/`，纯 `.md` 文件、不建软链或快捷指令，见[通用提示词](prompts.md) |
| `install --prompt 01-architecture-entropy-reduction` | 按完整提示词名称单选安装，可与 `--domain`、`--skill` 混选并去重 |
| `install --domain tools` | 安装 Gitea、Herdr Core、剧本、项目指令审计与统一诊断，保留已有剧本和通用规则，按需[使用工具](tools.md) |
| `install --domain home` | 安装完整 Home 技能域，建立同仓入口与 Home 最小导航 |
| `install --domain upstream-skills` | 安装全部独立上游中文技能 |
| `install --domain offices` | 安装[八个办公技能](offices.md)。可用 `--skill offices-human` 单装中文写作，无需额外依赖。选中 `offices-poster` 时初始化 offices 导航。其他依赖按需准备 |
| `install --domain learning` | 安装[学习技能](learning.md)。可用 `--skill learning-daily-insight` 单装每日认知拓展，或用 `--skill learning-tutor` 单装目标学习 |
| `install --skill dev-spec system-clash-proxy-config zh-archify` | 按完整安装名选择，允许跨组混选 |
| `install --domain system --skill dev-learn` | 领域与技能选择取并集并去重 |
| `install --all` | 安装全部技能与全部通用提示词 |
| `install … --dry-run` | 检查选择、目标及冲突，显示计划，零写入 |
| `install … --replace` | 兼容选项；不同内容默认已先备份再替换 |
| `--help` / `--version` | 查看命令帮助或当前工具版本 |

非交互环境中，`skills-hub install` 和 `skills-hub install --dry-run` 都需要 `--domain`、`--skill`、`--prompt` 或 `--all`。例如，`skills-hub install --domain dev --dry-run` 只预览开发分组，`skills-hub install --domain prompts --dry-run` 只预览通用提示词。

成功返回 0。缺少安装选择、名称未知或非法、安装失败或目录错误返回 1。参数语法错误返回 2，例如 `install --skill` 缺少技能名，或在非交互环境中省略子命令。可选技能以实际取得的包为准，旧 npm 包不会自动包含源码中新增加的技能。

## 源码和安装结构

| 源码位置 | 目标位置 | 组织方式 |
| --- | --- | --- |
| `skills/<domain>/<domain>-xxx/` | `.agents/skills/<domain>-xxx/` | 具有协作关系的领域技能 |
| `upstream-skills/zh-<原名>/` | `.agents/skills/zh-<原名>/` | 保持独立的上游中文运行包 |
| `prompts/<NN>-<slug>.md` | `.agents/skills-hub/prompts/<NN>-<slug>.md` | 独立通用提示词纯 `.md` 文件，不建 `.claude/` 软链或快捷指令 |

安装器自动发现 `SKILL.md`，完整复制包内 references、assets、scripts、agents 及其他运行资源。目录名与 frontmatter 的 `name` 必须相同，两处源码的安装名全局唯一。安装后没有领域或来源中间目录；`materials/` 不参与安装器的发现和复制，安装器也不执行材料内容。

安装器为每个本次选中的技能规划 Claude 入口 `.claude/skills/<name>`。新链接使用相对路径 `../../.agents/skills/<name>`，指向同仓的完整技能目录，移动整个项目后仍然有效。两个入口共享同一份本体。`.claude/skills/` 本身是普通目录。未选中的技能和用户自有入口保持原样。Home 与各项目分别安装、分别更新。

## 自动升级已有项目

`dev-setup` 已改名为 [dev-team-setup](../development/environment.md)。升级前用当前源码的 `node install.mjs doctor --dry-run` 从目标项目预览（将 `install.mjs` 换成源码入口的实际路径）。确认是已发布的旧包后，doctor 安装新入口并核实兼容链接，成功后备份旧包。定制旧包、链接冲突和未完成事项按诊断结果处理。已有团队和旧环境文件保留，按需要重新初始化指定团队。

直接运行新版 `$tools-doctor`。仍使用旧版技能的项目可在主检出根直接调用含 doctor 的新版 npm 包。仅安装技能不会自动运行升级。

```sh
npx --yes --ignore-scripts @namewta/skills-hub@latest doctor --dry-run
npx --yes --ignore-scripts @namewta/skills-hub@latest doctor
node /path/to/skills-hub/install.mjs doctor
```

显式源码命令使用该检出的版本。doctor 按已有安装补齐改名、历史拆分和依赖，保留项目自建技能，合并已确认的旧领域资料，核验后清理旧副本。请先核对项目归属、独有定制、工作树及同名旧目录。按[自动升级方法](../../skills/tools/tools-doctor/references/upgrade.md)完成内容判断、引用与索引复核。

选项 `--herdr-stopped` 声明已核实全部旧派发停止或已交接。`--repair-links` 允许 Windows 建链失败后集中请求一次本项目 UAC 提权，并在链接齐全后修正本仓库的 core.symlinks。外仓检出需显式 `--worktree-owner PATH`。预览不写项目。退出码 0 表示自动步骤通过，3 表示有待处理项，1 表示出错，2 表示参数有误。重试时核对已复制的目标和备份，保留未确认原件。普通 install 的事务仅覆盖安装步骤。

## 安装工具与修复旧项目

在目标项目根使用包含 tools 的安装器，按实际需要选择一条命令。

```sh
node /path/to/skills-hub/install.mjs install --domain tools --dry-run
node /path/to/skills-hub/install.mjs install --domain tools
node /path/to/skills-hub/install.mjs install --skill tools-doctor
node /path/to/skills-hub/install.mjs install --skill tools-prompt-audit
node /path/to/skills-hub/install.mjs install --skill tools-gitea
node /path/to/skills-hub/install.mjs install --skill tools-playbook
```

[项目指令审计](tools.md#主动维护项目指令)单装即可使用，安装时不扫描项目。仅检查 Home 时用 `skills-hub doctor --home "<Home 根>"`，也可直接调用 `node .agents/skills/tools-doctor/scripts/home.mjs --home "<Home 根>"`。需要核实特定技能时追加 `--require-skill home-route`，可重复。此分支只读，检查通过退出 0，有错误退出 1，参数无效退出 2。缺少路径或混入升级选项会中止。单装 Home 不附带 tools。

原 `home-doctor` 已并入 `tools-doctor`。普通安装保留未选旧包。用新版 doctor 完整升级时，先核实旧包、新只读入口及同仓链接，再备份并退役确认无定制的旧本体与对应链接。新链接不可用时保留旧入口。冲突或无法确认的内容保留并报告。旧只读命令应改用 `scripts/home.mjs`，不要把它指向升级执行器。

其他域新旧目录并存时可先单装 doctor，再主动运行完整升级或明确要求只检查。安装不会运行 doctor，单装管理工具不切换原终端。当前项目的公共路径、版本或所选包本身异常时仍须保全原件并先排除阻断项。见[使用方法](tools.md)。

选中 `tools-herdr-core`时核对已知原分发的文件清单和内容、旧链接及派发状态。可识别的原包与旧链接退出发现并备份。切换只涉及所选入口，保留历史主题位置。旧主题目录非空时，安装器无法证明现有 worker 已停止，即使清单显示 done 也会停下并列出位置。未获资料迁移授权时保留原入口和回执地点，仍可单装 doctor。遇到定制、活动记录、未知来源或错链时请先按[交接方法](herdr-coordination.md)核对。若原 Claude 入口可用而新链接创建失败，安装器尝试恢复原入口。恢复备份时，旧链接须放回原路径才能解析相对目标。

## 项目版本与目录迁移

安装预览会对照项目状态和本次包版本。只有本项目中有可识别的已安装技能或提示词，才把 `.agents/skills-hub/version.json` 中的 `{"version":"0.1.59"}` 视为安装记录。两者都没有时显示未安装，旧项目缺记录显示版本未知。无法确认归属的损坏文件保留并报出位置。版本字段格式无效时显示未知。版本只表示上次成功安装所用的包，部分更新不会让所有技能变成同一版本。`--version` 仍指安装器自身。

首次升级时，先查看 `install --domain dev --dry-run`。对 dev、home、ops、system，安装器将现有 `.agents/<领域>/` 和 `temp/<领域>/` 整目录移到 `.agents/skills-hub/<领域>/` 和 `temp/skills-hub/<领域>/`。仅处理本次已选领域，未选旧目录与相应忽略规则保留。旧 system 含 Herdr 时须先核对交接。已迁移的域直接复用。发现同域新旧并存、目录被文件或链接占用、未核实的工作树等冲突时保留原件，按提示处理后再运行。中断后先核实路径与安装锁。

安装器维护 `.agents/skills-hub/AGENTS.md` 作为统一导航，在成功核对后才更新项目版本。其余初始化由本轮选择决定。选择任意 dev 技能会生成或更新开发根及 changes、notes、deploy、archive、project、context、两类 change 归档目录的托管 `AGENTS.md`。tools、ops 和 Home 技能分别触发本领域根导航。Home 入口只在缺失时创建，已有文件原样保留。目录职责与自定义规则位置见[持久化规范](../reference/persistence-roots.md)。

选择 `--skill offices-poster`、`--domain offices` 或 `--all` 时，安装器写入 `.agents/skills-hub/offices/AGENTS.md` 并保护 `/temp/skills-hub/`。首次保存海报系列时才建立 `posters/` 下的资料，重装保留全部系列和历史版本。仅选择其他文档技能时不初始化 offices 导航，也不迁移旧目录。

选中任意 `learning` 技能时，安装器维护 `.agents/skills-hub/learning/AGENTS.md` 并保护 `/temp/skills-hub/`。专属目录由各技能按完整安装名创建。每日认知拓展在首次保存时才建立文章索引。重装保留正文、追问文档、反馈和手写线索、目标计划及课次。旧领域的资料保持原位，接续方法见[旧档升级](learning.md#从-personal-升级)。

只选 Home 不创建其他领域。仅装上游独立技能不创建业务域。混选建立对应集合，`--all` 明确选择所有业务域。技能文档提到其他 domain 不构成安装依赖。未选域保持原位，原有导航和资料按原字节保留。用相同版本更新仍引用旧根的已装技能，并按移动清单核对项目自有指针、生成物与跨目录引用。全局 npm 安装或升级只更新工具，项目领域仍需实际安装选择。

选择任一提示词时，只从 `prompts/` 顶层复制选中的 `.md` 文件。运行提示词时才按名称、日期和主题建立[调用记录](prompts.md#调用记录)。同名报告目录保留原位。`prompts/retired/` 下的退役文件不参与发现、预选、更新或全选安装。

选择任一业务域、通用提示词或迁移已有领域时，在项目根 `.gitignore` 补齐 `/temp/skills-hub/`。system 同时补系统根导航。home 补 `/.agents/skills-hub/home/local.json`。旧安装默认规则和 Home 托管规则随之更新。混装只加一条 `/temp/skills-hub/`，空项目仅选独立上游不加忽略项。缺少 `.gitignore` 时创建，已有等效条目不重复写。新增 `/temp/skills-hub/` 和 Home 本机映射默认规则放在既有项目规则之前，保留 `!/temp/`、`!/.agents/skills-hub/home/local.json` 等明确例外。实际忽略结果以 Git 判定为准。任务按需建立工作树和附件目录。

交互和显式命令使用同一规则。`list`、`--help`、`--version`、`install --dry-run` 和[确认安装前取消](#交互选择)均不写入项目，也不创建链接探测或安装锁。

忽略规则不取消跟踪。安装器只移动领域目录，不重写业务记录、根指令、原始来源和历史正文。实际取证和报告路径见[运行原件与验收](../reference/persistence-roots.md#运行原件与验收)。

根 `licenses/` 和 [THIRD_PARTY_NOTICES.md](../../THIRD_PARTY_NOTICES.md)随源码及 npm 包分发，独立技能内的原生法律文件随包保留。安装器不创建、维护或删除项目的 `.agents/skills-hub-licenses/`。

## 上游独立技能

```sh
npx @namewta/skills-hub@latest install --skill zh-archify --dry-run
npx @namewta/skills-hub@latest install --skill zh-archify zh-modern-web-guidance
npx @namewta/skills-hub@latest install --domain upstream-skills
```

`--domain upstream-skills` 复用安装分组选项，不表示这些技能组成业务领域，不生成 `.agents/upstream-skills/` 或 `.agents/zh/`。安装器读取现成中文运行包，不在线翻译、不临时拼接译文，也不执行来源的安装或同步脚本。

CLI 的 `--skill` 使用完整 `zh-` 安装名；交互搜索可输入原名。原版技能可与中文名并存，安装器不会自动删除原版。每个技能的用途、工具前提与中文覆盖边界见[上游独立技能](upstream-skills.md)。

### 工作树和备份迁移

从关联检出启动时，先核对安装计划显示的主检出。选中 dev 后，安装器检查两代 dev 根下的 worktree 子目录，通过所属仓的 Git 登记和反向指针确认身份，逐个执行 `git worktree move`，再迁移其他资料。若有外仓，在确认允许改动该仓登记后，为每个外仓追加一次 `--worktree-owner "<外仓主检出>"`。先加 `--dry-run` 核对计划。锁定、子模块、混入其他检出或重名会阻止迁移。请原负责人核对，保留 .git 文件。

任意安装都检查旧的 `.agents/.skills-hub-backups/`，按批次迁移。清理日志时保留 `temp/skills-hub/worktree/` 和 `temp/skills-hub/backups/`。既有宽泛规则可能保护用户文件，安装器保留并提示核对。用 `git check-ignore -v --no-index` 和 `git ls-files` 检查实际范围，安装器不会更改索引。

仅当旧 Core 链接精确指向已缺失的同仓本体时，切换才会单独备份失效链接。遇到旧主题或未知包，先运行 `skills-hub install --skill tools-doctor`，核对派发、回执及定制差异。Windows 目录移动遇 EPERM 或 EBUSY 时依次等待 50、100、200、400、500 毫秒，每次复查路径和身份。持续失败时按错误中的路径检查占用及恢复结果。

## 更新与冲突

更新 npm 包或源码后，重新安装所选技能。第一次安装直接复制；路径、文件内容及适用执行位相同时返回 `unchanged`；内容不同则先备份再完整替换。未选中的技能保持原样，替换会移除新包已经不含的旧资源。

备份位于 `temp/skills-hub/backups/<UTC时间-随机后缀>/<技能名>/`（提示词位于同一批次目录的 `prompts/<文件名>`），处于技能扫描目录之外。安装前的自行修改保存在备份中，不会自动合并回新版。需要长期项目特化时，在项目自己的技能源码、提示词或规则文件维护，再按宿主机制使用。

安装器先检查技能本体、逐技能 Claude 入口、领域导航及适用的 `.gitignore` 路径。需要写入时取得 `.agents/.skills-wta-install.lock/` 与 `.agents/.skills-hub-install.lock/` 两把锁。旧锁名用于与早期安装器互斥。取得锁后重新检查计划，把需要更新的本体复制到同一文件系统的临时目录。随后处理旧目录移动、导航和忽略规则，备份并切换技能，再尝试补齐链接。安装器核对本体、初始化文件和已创建或保留的链接，最后更新版本并报告缺失且跳过的链接。

除 Windows 新装且无需接替原有 Herdr 链接时创建 Claude 目录符号链接返回 `EPERM` 外，复制、切换、初始化或创建链接出错时，安装器尝试恢复本次替换前的技能、导航和 `.gitignore` 原字节，撤销本轮创建的链接，恢复本轮移动的目录和原版本，并清理本轮创建且仍为空的目录。已有正确链接和业务资料保持原样。回滚会拒绝被替换成链接的父目录。恢复失败会报告需要人工处理的路径与可用备份。安装已核对成功后，若仅清理临时目录或锁失败，保留结果与版本，按告警核实残留路径。断电、强制结束及外部程序并发修改超出事务保证范围。

异常终止留下锁时，先确认没有新旧安装进程，再移除遗留锁并检查备份。运行中的锁必须保留。即使技能全部 `unchanged`，补齐缺失链接、补齐或更新导航也会取得相同锁。输出分别列出本体的 `install`、`replace` 或 `unchanged`，以及链接的 `link`、`preserved` 或 `skipped`。重复安装会保留正确的入口。

### Claude 入口冲突

| 安装前状态 | 处理 |
| --- | --- |
| 对应入口缺失 | 建立指向同仓本体的相对目录 symlink |
| 目录 symlink 已正确指向同一本体 | 保留，包括经真实路径核对正确的绝对链接；绝对链接不保证搬迁后仍有效 |
| 断链的目标恰为预期本体 | 保留入口，本次安装本体后恢复可达性 |
| 同名普通文件、普通目录或指向其他目标的链接 | 写入前报告冲突；`--replace` 不授权覆盖这些入口 |
| 错向断链 | 仍报冲突，不当成空路径替换 |
| `.claude` 或 `.claude/skills` 是链接或非目录 | 报告冲突，不跟随它写入 |

预检使用 `lstat` 和 `readlink`，已有本体时核对真实路径。需要处理自己的同名入口时，先明确其来源并另行保留或移动，再重试。普通安装不迁移旧 Claude 技能，不创建 `CLAUDE.md`、`GEMINI.md`、settings 或 hooks，也不改变项目已存在的这些文件。

## 技术专项按项目选装

在目标项目根使用当前源码的安装器。例如同时安装 iOS 与 Go 专项，或者给已有技术栈补上开发剧本。

```sh
node /path/to/skills-hub/install.mjs list --domain tech
node /path/to/skills-hub/install.mjs install --skill tech-ios tech-go --dry-run
node /path/to/skills-hub/install.mjs install --skill tech-ios tech-go
node /path/to/skills-hub/install.mjs install --domain dev --skill tools-playbook
```

整组用 `install --domain tech`。参见[选择技术专项](tech.md)与[自动开发示例](tools.md#用外部定时器唤醒一次开发)。单选技术专项不会连带安装其他包，也不初始化项目知识或单独的运行目录。普通安装仍维护共享入口和版本，已有备份与项目资料仍按原规则保护。

## 独立 agents 领域

单装任一包即补 `.agents/skills-hub/agents/AGENTS.md`。不预建 `team/` 或运行目录。原有团队和用户配置保持原位。项目与跨项目工作沿用一套分工规则，具体途径由当地选择。[使用与升级](agents.md)

## 独立 home 领域

选择 `home-website` 同时安装 `home-project-changelog` 和 `home-route`，供站点激活时补采所选仓库的 Git 数据。单独选择 `home-project-changelog` 可以只维护分仓 JSON。首次网站名称默认 HomeRepo，也可直接指定。更新技能后在目标 Home 重新激活网站，检查定制模板、已保存日志和贡献覆盖。[配置项目卡片与账号归并](../../skills/home/home-website/references/contributors.md) · [网站操作](../../skills/home/home-website/references/website.md)

```sh
npx @namewta/skills-hub@latest install --domain home --dry-run
npx @namewta/skills-hub@latest install --domain home
```

安装只处理选中技能本体、同仓 Claude 入口、`.agents/skills-hub/home/AGENTS.md` 与本机映射默认忽略项。不创建 repos.json、用户背景与偏好、团队配置、知识、候选、历史、协调记录、clone 或 worktree，也不遍历子项目安装其他领域。

安装后可以自然表达“把这个目录作为我的 Home，管理这些项目”，也可用 `$home-setup 初始化 Home`。完整初始化会合并或复用根 `AGENTS.md` 的 Home 短指针，保留原有规则；普通安装、只查登记或局部配置不修改根。只发 `$home-setup` 会先检查状态并询问操作范围。Home 资料以 `./.agents/skills-hub/home/AGENTS.md` 为主要必读入口，业务资料按需建立。已保存完整技能本体的 Home 克隆可直接调用同仓恢复工具。 [Home 说明](../home/overview.md)

### Home 入口更新与迁移

Home 安装器在缺少 `.agents/skills-hub/home/AGENTS.md` 时使用 `scripts/persistence/home.md` 创建初始入口。各技能的当前执行方法随已安装的 `SKILL.md` 和包内参考更新。入口记录用户约定和实际资料指针，由 `home-knowledge` 按授权维护。

| 安装前状态 | 结果 |
| --- | --- |
| 主入口不存在 | 创建初始入口。profile、SOUL 和知识正文按任务建立 |
| 已有普通文件，包括历史模板与自定义文件 | 原样保留，继续更新技能。安装器跳过正文读取 |
| 路径类型异常 | 报告文件、目录或链接冲突，保留现场 |

入口为空、指针失效或内容过期时，按需用 `$tools-doctor 只检查 Home` 核查，由 `home-knowledge` 在编辑授权范围内直接修正文档。旧安装标记可作为原有注释保留。安装事务继续检查目标文件类型、并发写入与恢复条件。

## 独立 ops 领域

```sh
npx @namewta/skills-hub@latest install --domain ops --dry-run
npx @namewta/skills-hub@latest install --domain ops
```

任意 ops 选择只触发 `.agents/skills-hub/ops/AGENTS.md`，不生成服务器清单、项目、run 或其他业务事实，也不连接服务器。完整领域方法和独立工作根用法见[ops 说明](../operations/overview.md)。

除上述 Home 网站的既有依赖外，各领域不自动补装兄弟技能。需要完整领域协作时选择整组；只选择专门技能时，缺少的方法需要另行安装或由实际能力完成。

环境部署已迁至 `ops-deploy`。按需使用源码安装器时，在实际工作根执行 `node /path/to/skills-hub/install.mjs install --skill ops-deploy ops-execute`。同时更新使用部署入口的已安装调用方。验证新入口后，按[卸载方法](#恢复与卸载)移出旧 `dev-deploy` 入口和本体。旧环境手册和发布记录沿原路径引用。

## 从 skills-wta 迁移

在原目标项目根目录，改用 `@namewta/skills-hub` 并选择原来需要的技能。新旧工具都安装到 `.agents/skills/<技能名>/`，不会因包名变化生成第二套目录。

已有 `.agents/skills-wta-licenses/`、`.agents/skills-hub-licenses/` 与 `.agents/.skills-wta-backups/` 保留原样；新工具只管理自己的技能备份。恢复旧备份时按其真实原路径选择。npm 的旧包名不会自动变成新包名，后续安装使用 scoped 包或当前源码入口。

## 领域持久化根目录迁移

安装器不会自动处理更早的 wtadev 目录。旧 `.agents/wtadev/` 中的开发资料对应到 `.agents/skills-hub/dev/` 同职责子目录，`system/<host>/` 对应到 `.agents/skills-hub/system/<host>/`。先清点和备份，再逐文件核对冲突、合并内容并修复链接，详见[迁移顺序](../reference/persistence-roots.md#从早期-agentswtadev-迁移)。

## 从需求整理迁出意图复述

只想让 AI 复述整段对话中的目标和问题，可以单独安装 `dev-restate`。以前用 `dev-intake` 复述的项目，可在项目根目录用当前源码更新相关入口。将示例路径换成实际安装器路径。

```sh
node /path/to/skills-hub/install.mjs install --skill dev-restate dev-intake dev-sharpen dev-workflow dev-learn dev-review
```

按需保留已使用的技能名。更新后的 `dev-intake` 交付需求简报，`dev-sharpen` 交付改写的提示词。三个入口的用法见[相似请求怎样区分](../development/workflow.md#相似请求怎样区分)。

## 开发指南、目标与演示视频迁移

从 0.1.96 开始，安装或编写调用说明时选右侧入口。已有项目先运行 `npx @namewta/skills-hub@latest doctor --dry-run` 核对替换范围，再按[升级说明](#自动升级已有项目)执行。定制包、未知版本和冲突链接先保留核对。

| 原名称 | 当前入口 | 项目资料 |
| --- | --- | --- |
| `dev-help` | `dev-workflow` | 完整指南在新包的 `references/help/` |
| `dev-program` | `dev-goal` | 继续使用已有 `program.md`，一份规格内的拆票用 `dev-plan` |
| `dev-status-video` | `offices-status-video` | 传入允许使用的证据，旧进展记录保留原处。仅安装 `dev-status` 不会自动加装视频包 |

## 多 Change 编排与原有队列方法

在目标项目根目录使用包含 `dev-goal` 的版本。整组安装使用 `--domain dev`。从当前源码按名更新调用者和方法所属包时，将下方路径换成源码安装器的位置。

```sh
node /path/to/skills-hub/install.mjs install --skill dev-workflow dev-goal dev-parallel dev-pr ops-deploy ops-execute
```

单独编排可只安装 `dev-goal`。原有批次与子 Change 记录沿用真实位置，按任务使用的其他开发阶段技能仍可单独选取。

## 视频回顾、PR 和技能编写入口迁移

制作视频、交付 PR、编写通用技能可分别选装。需要同时更新下列入口时，在目标项目根运行对应命令。

```sh
node /path/to/skills-hub/install.mjs install --skill dev-status offices-status-video dev-pr dev-personalize dev-skill-authoring
```

`--domain dev` 会更新开发阶段和帮助入口。视频包属于办公域，需要时另选。已有状态简报、发布记录与偏好证据保留原路径。已直接调用旧 `watch-pr` 路径的本地命令更新为 `.agents/skills/dev-pr/scripts/local-tools/watch-pr/watch-pr.mjs`。

已安装 `dev-statechart` 的项目用原安装名重新激活，如 `npx @namewta/skills-hub@latest install --skill dev-statechart`。同一个入口接收 TLA+ 模型及配置，或可信 Lean 文件及目标定理。按已安装技能的运行时说明准备对应工具链。

## 开发交接入口迁移

使用旧版 `dev-workflow` 的项目，一起更新调用者并安装负责交接的技能：

```sh
npx @namewta/skills-hub@latest install --skill dev-workflow dev-handoff
```

完整开发套件可直接更新整个 dev。部分安装还应更新实际使用的 help、learn、plan 等调用者。整包替换会移除 workflow 内的旧交接方法；只新增 handoff 而保留旧 workflow 会留下两份方法。项目已经生成的 `handoff.md`、规格和计划继续保留原位置，使用方式见[开发交接](../development/handoff.md)。

## 开发原型入口迁移

确认原型和探索原型的方法统一由 `dev-prototype` 维护。旧版 `dev-build` 的项目至少一起更新两个包：

```sh
npx @namewta/skills-hub@latest install --skill dev-build dev-prototype
```

完整流程建议更新整个 dev，使规格、UI、计划、实施、审查、验证、交接和帮助入口同时使用当前引用。安装器不自动补齐这些调用者。

整包替换会移除 build 内的旧原型资源，已有 change、原型资源和用户确认记录保持原位置。实际使用见[可视化意图确认](../development/prototype.md)。

## 合并后的 UI 入口

只需提取设计规范、审计或修复界面时，安装 `dev-ui-design` 即可。它随包提供全部方法，示例见 [UI 设计与优化](../development/ui-design.md)。

使用过 `dev-figma-design` 的项目，改用 `dev-ui-design`。先核对旧目录中的自行修改，把需要保留的偏好与当前资源对照处理；再将旧目录移到技能扫描范围外的备份位置，安装或更新 `dev-ui-design`。

只在 `.agents/skills/` 内改名仍可能让宿主发现旧入口。安装器不自动删除退役或未选中的技能，项目设计记录也不因入口合并而移动。

## Clash 订阅与整机出口入口迁移

`system-proxy`、`system-clash-tun-egress` 和 `system-config` 已合并。从包含新入口的源码树，在要使用技能的项目目录运行：

```sh
node /path/to/skills-hub/install.mjs install --skill system-clash-proxy-config
```

核对新包内的订阅脚本、平台方法及会话工具，按需将旧包内自行添加的白名单或节点条件迁入新覆写。按下节流程将三个旧技能移出宿主扫描目录。安装只写入项目技能和安装入口；实际订阅、主机网络和地区设置在要求激活时配置。 [新技能入口](../../skills/system/system-clash-proxy-config/SKILL.md)

## 恢复与卸载

恢复前停止正在读写对应技能的工具，核对备份，另行保留现有目录，再把选定备份移回 `.agents/skills/<技能名>/`。已有正确 Claude 链接继续指向该位置，回读核对即可；不要将备份目录直接作为新的技能入口。按包恢复，不用整个 `.agents` 覆盖项目资料。

卸载时先核对 `.claude/skills/<技能名>` 确实是对应本体的链接，移除这个链接入口，再移走 `.agents/skills/<技能名>/`。保留其他入口与业务资料；同名用户目录或外来链接应单独核查。安装器没有递归清空项目的命令，也不删除 home、dev、system、ops 的业务记录。旧许可目录由使用者自行管理；再次分发仍须保留适用法律文件，范围见[统一第三方声明](../../THIRD_PARTY_NOTICES.md)。

## 平台与工具

Windows、macOS、Linux 使用同一组 Node 命令。路径含空格时按所用 shell 加引号。显式参数安装使用 Node 标准库，交互模块使用 npm 声明的终端 UI 依赖。Claude 入口使用真实目录符号链接。

接替可用的旧 Herdr 链接失败时会回滚。其他情况下 Windows 创建 Claude 链接遇到 `EPERM` 时，结果将失败的链接标为 `skipped`。技能本体与项目初始化仍完成，命令返回 `0`。要补齐链接，以管理员身份打开终端，或在 Windows 设置启用「开发人员模式」，再到同一项目重跑原安装命令。其他链接创建错误仍会触发回滚。

源码、canonical 本体和受保护持久化路径中的符号链接、设备与管道继续被拒绝；允许的新增链接仅是经过核对的逐技能 Claude 入口。源码和 npm tarball 仍分发完整普通文件，不把目标项目的链接打进包。文件相等判断比较路径和内容，POSIX 还比较执行位；不把空目录、修改时间或其余权限当作包内容。在仓库的 `skills/`、`upstream-skills/`、`prompts/`、`licenses/` 及其子目录中安装会被拒绝，避免递归写入自身。

安装器不执行技能脚本、不下载技能运行工具、不连接外部账号。支持 `.agents/skills/` 的 Agent 按自身发现规则读取；Claude 可通过项目 `.claude/skills/` 的技能链接读取相同本体，具体版本的发现与调用需要真实宿主验证。文件系统链接验证和 tarball 消费验证不等于已经完成宿主调用。执行某技能还需具备该任务声明的工具、环境与授权。

## 核对宿主实际发现的技能

在目标项目中核对实际版本与入口。先用安装器 `list` 看可选目录，再查宿主列出的名称及来源。Codex 可查看技能列表，Copilot CLI 可用 `copilot skill list`，Gemini CLI 可用 `gemini skills list --all`。区分当前项目、父目录、个人和内置条目。项目未受信任、技能被停用或兼容链接无法建立时，记录真实缺口。不要为排查擅改用户全局设置。

从旧版升级 `ops-runbook` 后，检查项目的 `.agents/skills/ops-runbook/assets/ops-example-shared-health/SKILL.example.md` 可读，旧的嵌套 `SKILL.md` 已移出安装目录。若仍看到示例，先检查缓存和来源路径，再重载。点名可用、自然请求能选中、实际读取正确资源、效果符合预期分别验证。不同客户端与远程窗口各查一次，不能凭一个客户端的列表推断另一端。
