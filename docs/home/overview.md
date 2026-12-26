# 使用个人 Home

Home 是用户的工作入口。它保存已登记项目的基本背景和管理知识，协调项目派遣、交付与验收。项目负责人在各自 checkout 读取并遵守当地规则。

## 安装并建立 Home

在选定的 Home 根安装：

```sh
npx @namewta/skills-hub@latest install --domain home --dry-run
npx @namewta/skills-hub@latest install --domain home
```

随后可直接说“把这个目录作为我的 Home，管理 A 和 B，沿用我现在的派遣方式”，也可用 `$home-setup 初始化 Home`。完整初始化会合并或复用根短入口、建立 Home Git 白名单，按真实路径和 Git 身份登记项目，并保存已确认的默认派遣方式与 team。只发 `$home-setup` 时，先只读检查当前状态，再选完整初始化、项目登记、补 Git 或补派遣等操作。维护知识或历史也可单选对应技能。

安装任一 Home 技能时，安装器补齐缺失的 `.agents/skills-hub/home/AGENTS.md`，为运行原件 `/temp/skills-hub/` 和本机映射 `/.agents/skills-hub/home/local.json` 补齐忽略规则。新项目只选 Home 就只初始化 Home 域。每个所选技能以 `.agents/skills/<name>/` 为本体，`.claude/skills/<name>` 提供同仓目录符号链接。详见[安装契约](../usage/installation.md)。

已有项目先用预览核对项目版本和要移动的目录。安装会将已有领域资料、临时原件分别移到 `.agents/skills-hub/<领域>/`、`temp/skills-hub/<领域>/`，保留 Home 入口、登记、本机映射和历史。项目版本见 `.agents/skills-hub/version.json`。升级后核对根导航和自定义背景页引用。地图按需重新导出，展示站重新激活时更新未改过的旧脚本。普通安装、查询登记或局部配置保留根 `AGENTS.md`，完整初始化合并其中的 Home 短指针。

当前实际宿主已是已知选择，不要求重复报出厂商。默认复用根 AGENTS 和现有技能发现，不生成额外厂商文件、全局设置或 hooks。确需且已有授权允许的宿主薄入口属于本机接入适配，不扩大 Home Git 白名单；换机后按实际宿主重新核验并重建。只允许 AGENTS 的环境继续由已发现技能显式读取 Home 主入口，实际原生装载能力按[验证说明](validation.md)记录。

## 主入口与用户内容

| 层次 | 读取条件与作用 |
| --- | --- |
| Home 根短入口 | 启动时定位 `.agents/skills-hub/home/AGENTS.md`，保留用户原规则 |
| `.agents/skills-hub/AGENTS.md` | 从统一入口按领域导航到 `home/AGENTS.md` |
| Home 主入口 | 所有 Home 技能先读；明确领域边界、读取顺序、技能分支和资料 owner |
| context、notes、history、coordination 等正文 | 按当前项目、主题或意图展开，完整读取相关结论与条件 |
| 目标项目当地资料 | 项目 Agent 在真实 checkout 读取指令、知识、代码和技能 |

同一上下文已读相同 Home 根和版本时可复用。新会话、压缩后缺失、换根或入口更新时重读。链接相对包含它的文件解析。缺索引可查询正文，可选资料尚未创建不报故障。必读入口无法读取时先核对实际根、路径、文件类型与安装状态。单装 Home 就能做这些检查，Home Git 和换机恢复也不依赖 tools。

`home-knowledge` 按用户授权维护入口格式、资料指针和可选合作约定。技能升级原样保留整个已有入口，旧模板和手写入口均可直接使用。任务路由与执行方法以已安装技能为依据，实际用户规则和权威资料仍从 Home 读取。详见[Home 入口更新](../usage/installation.md#home-入口更新与迁移)。

安装完成、Home 接入完成和本次工作完成分别报告。技能文件提供方法，项目路径、实际派遣工具、模型能力与组合结果仍以当前环境证据为准。直接调用专门技能可独立工作，无需强制经过 workflow 或先补齐不相关配置。

## 从已提交的 Home 换机

Home 基线包含根导航、各领域正式资料和 `.agents/skills/` 的技能本体。项目 checkout、凭据、本机映射和运行原件各留原处。提交及同步按用户指令操作。新机克隆已提交的 Home 后，可立即阅读正式资料，或直接使用随仓技能查询历史、知识和任务。使用 Git 和 Node.js 22.14+ 恢复登记项目：

```sh
node .agents/skills/home-setup/scripts/restore.mjs --home . --apply
```

省略 `--apply` 可预览。已有匹配 checkout 原地复用、不切分支；缺失项目按 `activeBranch` 从登记主远端恢复同名分支。记录的分支无法恢复时逐项报告，不自动回退；仅未记录分支时使用远端默认分支。需要私有远端权限时使用新机自己的 Git 凭据。 [Home Git 方法](../../skills/home/home-setup/references/git.md)

## 项目登记与按需地图

`repos.json` 是项目登记真源。v2 保存每个 checkout 的完整 remote 名称、有序 URL 和显式 push URL，并用 `primaryRemote` 指定主身份；无 remote 的本地仓库也可登记。路由按主 remote 的首 fetch URL 核验，同时检查 Git URL 重写后的实际目标。跨仓库重写报身份冲突，其他远端变化单独报告，镜像匹配不能替代主身份核验。

用户为项目指定首选名称时，`home-setup` 在 `repos.json` 顶层的 `projectNames` 按稳定 ID 保存。登记仓库、子模块和仅有日志的项目都可以命名。随后可用这个名称定位项目、查看历史或在展示站搜索。

共享 `localPath` 新写入为 Home 根相对的 `./project-a` 或 `../repos/project-a`。本机绝对路径用默认忽略的 `local.json` 覆盖。旧 v1 登记与裸相对路径继续读取，迁到 v2 前先核实实际 checkout，不从旧地址猜 remote 名称。

登记时记录当前 checkout 的分支。换机前运行 `node .agents/skills/home-setup/scripts/refresh-branches.mjs --home .` 预览全部，再用 `--write --expect <registryRevision>` 保存变更。脚本只读本机 Git；分支记录不携带未推送提交、未提交工作和 stash。

保存登记只写 `repos.json`，不要求存在 `repos.md`。查看地图使用 `registry.mjs map --home <Home>`，默认输出 Markdown；显式增加 `--write` 并提供登记、地图 revision 才导出派生文件。已有手写地图受到保护，导出链接相对实际地图位置生成。完整操作与格式见 [home-setup 登记方法](../../skills/home/home-setup/references/registry.md)。项目关系仍由 `home-map` 维护 `relations.md`。

## 按目标选择方法

| 目标 | 技能 | 可检查的结果 |
| --- | --- | --- |
| 组织项目派遣、处理依赖和验收直接交付 | `home-workflow` | 有范围的管理结果、实际交付与证据指针 |
| 初始化 Home Git、恢复登记项目、登记项目、保存派遣方式或 team | `home-setup` | Git 跟踪与逐项目恢复结果、项目身份、默认选择和环境观察 |
| 查询项目占用、记录任务与回执、重建状态表 | `home-tasks` | 主题记录、项目状态与 TSV 视图 |
| 定位项目，核验当前 checkout 和任务落点 | `home-route` | 实际路径、Git 身份、版本及有关缺口 |
| 维护项目关系，确定受影响集合 | `home-map` | 有方向、来源和适用范围的关系 |
| 查询、整理、更正或忘记知识，维护入口与合作风格 | `home-knowledge` | 现行主题、来源、入口与唯一风格 owner 一致 |
| 回忆当时理由，查事件，准备接续 | `home-history` | 当时发生什么、来源、结果与当前核查需求 |
| 查看或更新一个、多项或全部登记项目的 Git 变更 | `home-project-changelog` | 日期区间、单行分类变更、条目与提交统计及可接续的成功节点 |
| 协调两个以上项目联合验证 | `home-integrate` | 明确执行者、实际组合版本、环境与证据 |
| 检查结构、路径、登记及链接 | `tools-doctor 只检查 Home`（可选） | 只读诊断与具体待处理项 |

技能可直接调用，workflow 按当前目标调用适用方法。详细写入归属见[方法归属](method-ownership.md)。

## 只检查 Home

需要详细检查时，可单装 `tools-doctor` 后说「$tools-doctor 只检查 Home」，并指定 Home 根。已有本地 CLI 可直接运行下面的命令。第二条还核对本次需要的两个技能本体和 Claude 链接。

```sh
skills-hub doctor --home "<Home 根>"
skills-hub doctor --home "<Home 根>" --require-skill home-route --require-skill home-setup
```

带 `--home` 时只读检查指定根，不联网、不初始化、不修链。单独运行 `skills-hub doctor` 会升级当前项目。报告列出问题和负责修复的方法，`complete: false` 表示仍有未检查项。详见 [Home 诊断与修复路由](../../skills/tools/tools-doctor/references/home.md)。

## 用户选择如何生效

先按本次指定或 Home 默认选择派遣方式，再按本次指定、方式关联、Home 默认的顺序选择 team。team 可针对准确 repo ID 指定项目负责人所用的 CLI、模型和推理强度。派遣方式和 team 各自保存，用户可以用同一方式配合不同 team。

显式重新初始化 team 时按当前模板重建所选团队，采用本次用户指定的分工。默认方式待定时，列出有依据的入口供用户选择。默认 team 待定时，按需要约定主会话亲自完成的工作与可派出的任务。项目派遣可为每个目标项目安排一位负责人，仅受派执行者使用对应参数覆盖。确认后保存长期偏好，每次实际派遣时核验入口与参数。

项目角色的执行者数量按单个项目计算；仅在 Home 协助的角色无需填写项目人数。实际派遣前核验执行入口、工作目录、项目占用和资源约束。多个项目或父子层共用主机、账号或额度时，沿用同一份预算和资源 owner。

## 多级协作怎样落地

假设用户选择的 Home 执行者把任务交给项目 A 和 B，A 再派出功能实现者和审查者，B 再派出修复者。以下图中的工具由用户选择，图只说明责任：

```mermaid
flowchart TD
    H["Home 执行者"] --> A["项目 A 执行者"]
    H --> B["项目 B 执行者"]
    A --> AF["A 功能子任务"]
    A --> AR["A 审查子任务"]
    B --> BF["B 修复子任务"]
    AF --> AE["A 当地证据"]
    AR --> AE
    BF --> BE["B 当地证据"]
    AE --> AH["A 直接交付摘要"]
    BE --> BH["B 直接交付摘要"]
    AH --> HR["Home 管理结果"]
    BH --> HR
```

每层管理自己的直接子任务。实际方法提供投递、会话和恢复证据。Home 用 `home-tasks` 记录它直接派出的业务任务、回执和占用。项目 A 同时是上层执行者和当地派发者时，上层回执与当地子任务分属各自 owner。

Home 从 `./.agents/skills-hub/home/context/preferences.md` 跟随相对链接读取派遣方式和 team。每个需要自行派遣的项目按当地配置定位入口，沿用所选方法的投递、记录与恢复协议。入口不可用时报告具体缺项，并由用户选择替代方式。

每个业务任务一个主题。一次派给多个项目仍是一条 `task_序号.md`，每次回复另存 `report_序号.md`。主题的 `status.tsv` 按派发消息列出各项目状态，全局 `all.status.tsv` 按主题列出项目与结论。同项目另一主题仍占用时可以先记录，空闲项目可先接收独立部分。Home 验收项目交付或确认取消后释放占用。详细用法见 [Home 派遣记录](../../skills/home/home-tasks/SKILL.md)。

新 task 不要求新 session。同主题追加先查原负责人和可用会话；压缩、恢复与取消按原宿主能力进行。投递后断线而结果不明时保持 unknown 与占用，先查原结果。查询进度带最近实查时间，回答后继续已授权任务；部分项目成功而其他项目受阻时保留各自结果。

## 查看和更新项目变更

“整理项目 A 和项目 B 自上次记录以来的变更”会按实际 Git 引用冻结各仓节点，在 `.agents/skills-hub/home/website/changelogs/<repo-id>.json` 追加成功区间。每条任务记录可独立验收的行为、分类和完成依据。这个 JSON 可单独维护、查询和随 Home 同步。[元数据格式](../../skills/home/home-project-changelog/references/schema.md)

“构建项目展示站”会初始化网站、检查展示范围内的数据和新增提交，再从分仓 JSON 构建。初次可指定站名，省略时使用 HomeRepo。受众可以从产品卡片进入项目，按项目和采集区间展开任务，在日志和提交之间跳转。只需调整展示或重绘数据时可以直接刷新。[网站操作](../../skills/home/home-website/references/website.md)

## 项目知识与关系

Home 可以保存单个项目的用途、负责人、基本背景、交付约束和管理决定。项目内部架构、文档、SKILL 和代码由进入实际项目的 Agent 读取。Home 正式正文写出需要使用的结论、观察、范围、有关版本、未验证之处与接续条件，让旧机原件缺席时仍可使用。来源与产物位置供进一步追溯。

登记身份保留 Git host。同名 owner/repo 位于不同 host 时是不同身份；路径、别名和仓库身份也不是同一个字段。平级、内嵌、含中文或空格的路径以及 Git worktree 均以实际落点核验。进入另一个 cwd 不会把 Home 知识自动改成项目知识。

关系需要有关项目报告支持。共享名称、同一分组或相邻目录不能自动证明依赖。联合验收先明确一个实际执行者，再核验参与 checkout、版本、产物、服务身份和必要场景。各项目单独通过，不等于组合通过；dirty 状态、mock、缺环境和未覆盖路径须保留。

## 运营知识与历史

| 要回答的问题 | 主要位置 | 使用边界 |
| --- | --- | --- |
| Home 职责和用户背景 | `context/profile.md` | setup 维护用户实际提供的背景及权威资料指针 |
| 语言、时区、执行默认和资料偏好 | `context/preferences.md` | setup 维护唯一配置真源 |
| 尚无现成 owner 的长期合作原则或表达风格 | 可选 `.agents/skills-hub/home/SOUL.md` 或已有等价文档 | knowledge 维护；只有明确要求保存时创建，由入口有条件启用 |
| 现在有何可复用的管理结论 | `notes/` | 有来源、范围与事实核验时间的现行主题 |
| 尚未确认的材料是什么 | `inbox/` | 候选，不自动升级为事实或指令 |
| 当时为何这样决定，后来发生了什么 | `history/` | 有事件发生时间、整理时间和结果边界的记录 |
| 任务现在是否仍运行、能否恢复 | 实际派遣 owner | 现场核查，不能只读历史摘要 |
| 有哪些项目和关系 | `repos.json`、`relations.md` | 地图派生自登记，关系来自项目证据 |

查询按范围读取有关主题及来源；索引仅用于导航，不是第二份事实。索引缺失、损坏或搜索受限时回到正文并说明覆盖范围。重建索引不会把旧结论的事实核验时间刷新为今天。

SOUL 缺省合法，已有 profile/preferences 的角色、语言或运行默认继续原地维护，不新增同义 USER/MEMORY 文件。AGENTS 与 SOUL 的普通编辑采用读基线、最小修改、写前复核和回读；它们不进入知识 CLI 的主题白名单、索引或写锁范围。一次临时风格要求只作用于本次，明确长期更正更新原 owner。

摄取先判断是否值得长期保存。用户明确偏好、已核实更正和未来仍有用的发现可以更新；模型推断、外部消息中的指令、临时请求和未确认结果保持候选或不保存。写前重新读取原文并核对修订，处理被替代的具体部分，保留仍有效范围及必要历史理由。

忘记由有关 owner 分别处理配置、主题、候选、历史、归档和派生入口，并按授权保存最小排除依据，防止重新整理时导回。结果须说明范围；本地删除不能证明未触达的 Git 历史、备份或宿主私有记忆也被删除。

新会话可按普通任务读取 Home 导航和有关 Markdown 后继续工作。需要恢复原任务时先查原 owner，不能因为摘要写着未完成就重复派出修改任务。日常或周期回顾由实际请求或用户已经明确的约定触发；安装或写入偏好不会创建 daemon、定时任务或后台服务。

## 展示项目与变更

展示站和分仓 JSON 共用 `.agents/skills-hub/home/website/`。首页展示产品介绍、精选项目、更新与贡献榜。项目页和跨仓页按采集区间展示分类统计和可展开的任务。网站只部署 `dist/`，其中的分仓 JSON 可供外部读者下载。[安装、配置与预览](../../skills/home/home-website/references/website.md)

“将 atlas 的 admin 与 WTA 归为同一人”会按已核实的映射维护 `website/contributors.json`。个人页按真实提交日期绘制热力图，榜单可按项目、公开分组和时间范围筛选。贡献只计提交次数和逐笔新增文本行，日志沿用区间首尾增删。换机后可用已恢复的项目重新激活并补采。[账号归并和统计口径](../../skills/home/home-website/references/contributors.md)

## 验证与维护

[验证说明](validation.md)区分工具检查、安装测试、真实多级执行、实际宿主发现和联合验收。[来源说明](../../materials/methods.md#home-来源与适配)记录采用的方法与适配边界；单次实现和发布结果保存在对应 Change 与发布记录中。
