# 项目架构

skills-hub 是技能源码、来源对照和安装工具的仓库。安装器把选中的完整运行包复制到目标项目；Agent 在自己的宿主中读取技能，按当前任务使用方法与工具。仓库没有独立的 Agent runtime、任务调度服务或自动执行技能的安装阶段。

## 目录与职责

| 位置 | 职责 | 是否进入目标项目 |
| --- | --- | --- |
| `skills/<domain>/<domain>-xxx/` | 按 home、dev、tech、ops、system、tools、offices、learning 等领域整合的中文方法 | 选中后完整安装 |
| `upstream-skills/zh-<原名>/` | 保留独立结构与工具语义的上游中文运行包 | 选中后完整安装 |
| `prompts/<NN>-<slug>.md` | 顶层在用提示词，单文件自包含、20 字以内中文描述 | 纯 `.md` 安装到 `.agents/skills-hub/prompts/`，调用后在同名目录按日期和主题保存报告 |
| `prompts/retired/` | 退役提示词原件 | 只留源仓，等待手动清理 |
| `materials/<source>/upstream/`、`zh/` | 固定来源快照与同路径中文对照 | 不安装；维护检查按明确入口使用 |
| `materials/manifest.tsv` 与各来源 `manifest.tsv` | 来源身份、逐文件映射和运行核对依据 | 不安装 |
| `install.mjs`、`cli.mjs`、`tree-select.mjs` | 发现、选择、预览、安装与交互 | 作为 npm 工具运行，不复制进技能 |
| `scripts/init-persistence.mjs`、`scripts/persistence/` | 所选领域的托管导航模板 | 按领域维护导航与忽略项，已有 Home 入口原样保留 |
| `scripts/`、`tests/` | 维护检查、隔离测试、同步与发布 | 除安装所需初始化资源外不分发 |
| `docs/` | 长期架构、用法、接口与开发规范 | 不安装 |
| `.agents/skills-hub/dev/` | 本仓库开发过程、项目知识和发布记录 | 不安装 |
| `licenses/`、`THIRD_PARTY_NOTICES.md` | 第三方声明与法律原文 | 随源码及 npm 分发；包内原生法律文件随对应技能保留 |

原件、译文和运行包的差别见[资源组织](resources.md)。法律范围和具体来源以[统一第三方声明](../../THIRD_PARTY_NOTICES.md)为准。

## 两类运行包共用安装接口

领域表示长期协作的方法体系。例如 dev 的规格、计划、实施和验证之间有明确交接，ops 的资产、调查、恢复和历史共享运行记录。每份完整方法有一个负责技能，其他技能按名称调用它。

[tech](../usage/tech.md) 提供按技术栈选装的方法。平台和运行时验证结果随使用者当前开发任务保存。技术专项不持有项目记录、运行根或安装依赖，单装只初始化共享入口和版本。

[offices](../usage/offices.md) 按任务分工。跨格式操作传递文件和页码映射，文档输出位置由任务指定。选中 `offices-poster` 时安装器初始化 offices 导航，海报系列知识和正式成品按期次保存在该系列下，试稿留在项目临时目录。

[learning](../usage/learning.md) 包含每日认知拓展和目标学习。各技能按完整安装名在领域内单独存放资料，安装器只维护领域入口。每日认知拓展按请求结合历史记录跨领域选题。助手核实来源、设计三道理解题并核对作答，文章工具检查新稿格式，管理正文、追问、反馈和索引。目标学习按背景接续实际问答。知识点索引保留提问和未完练习，按需加入计划、能力证据与跨日复习。原件可重建两层索引。

独立上游技能可以只解决一个任务，也可以由一个来源仓库提供多个入口。它们使用 `zh-<原名>` 安装名，在 CLI/TUI 中归入 `upstream-skills`。这个分组没有自己的工作流或持久化根；技术主题和 GitHub 语言统计不决定 domain。

两类包的完整本体都位于 `.agents/skills/<技能名>/`，安装名全局唯一；同仓 `.claude/skills/<技能名>` 是指向本体的目录符号链接，不保存另一份内容。安装器通常只安装选中项。选择 `home-website` 时额外补选 `home-project-changelog` 和 `home-route`。调用者需要某方法时读取实际安装的入口；缺少所需包时报告具体缺口。需要整套协作能力时按领域安装，独立任务可以只选所需入口。

## 从来源到运行包

```mermaid
flowchart TD
    S["指定来源与固定提交"] --> U["materials 原件"]
    U --> Z["同路径中文对照"]
    Z --> D["skills 领域整合"]
    Z --> I["upstream-skills 独立适配"]
    D --> C["安装器动态发现"]
    I --> C
    C --> P["目标项目 .agents/skills"]
```

材料同步只更新所选来源的原件、对照及映射，报告受影响的运行路径。运行包需要另行阅读、合并和验证，安装时也不会从材料临时拼接文件。`runtime_paths` 表示采用关系，`runtime_reviewed_blob` 表示最后实际核对的来源对象；同步新快照不自动把运行版标为已升级。

材料不参与技能发现或安装，也不自动加载其中的指令、CI、hook 或依赖。维护回放有一个明确用途：从固定材料 corpus 复制捕获夹具到临时目录，由本项目状态图工具加载其中的 `view.mjs` 投影配置并回放保存的输出。该过程不运行新 TLC，也不授权执行任意来源脚本，详见[验证指南](../maintenance/validation.md#行为与工具检查)。

## 安装器的组件边界

| 组件 | 接收与返回 | 负责的行为 |
| --- | --- | --- |
| `install.mjs` 的 `catalog()` / `promptCatalog()` | 从两个技能根读取目录和 `SKILL.md`，从 `prompts/` 读取顶层 `.md` 提示词，跳过 `retired/` | 动态发现、命名、序号唯一性、20 字描述和记录路径检查 |
| `select()` / `selectItems()` | 目录、领域名（含 `prompts`）、技能名、提示词名及全选选项 | 选择取并集、去重，拒绝未知名称并区分技能与提示词 |
| `createInstaller().plan()` / `prepare()` | 已选技能、提示词与真实项目根 | 检查本体、逐技能别名、提示词目标及冲突，分别计算动作 |
| `createInstaller().apply()` | 同一选择和项目根 | 加锁、重算、暂存、备份、切换技能与提示词、同仓补链、导航更新及普通异常恢复 |
| `cli.mjs` 与 `tree-select.mjs` | 终端输入与目录数据 | 搜索、分页、跨组选择及确认，再调用同一安装核心 |
| `scripts/init-persistence.mjs` | 最终选择的技能 | 与交互确认共用 `persistenceDomains()`，按领域规划导航与忽略项，保留已有 Home 入口和业务记录 |

这些模块接口用于仓库实现和测试；面向使用者的命令契约见[安装说明](../usage/installation.md)。显式 CLI 使用 Node 标准库完成文件操作，交互模块按需加载 npm 的终端 UI 依赖。

安装目标由当前工作目录决定。安装器先检查全部所选包及导航路径，取得新旧兼容锁，再在同一文件系统暂存和切换。不同内容先备份再替换；普通异常按日志恢复本次切换和导航。断电、强制结束或外部并发修改不属于完整事务保证，恢复方式见[更新与冲突](../usage/installation.md#更新与冲突)。

## 技能、项目资料与宿主能力

技能保存可复用的方法。目标项目的 `.agents/skills-hub/` 按 home、dev、system、ops、tools、offices、learning 保存该项目的事实与过程。安装器维护领域导航、工作树和根 `/temp/skills-hub/` 忽略规则。任务按需建立运行目录，把持久验收写在 Change 的 Markdown 报告中。完整职责见[持久化目录](persistence-roots.md)。

宿主负责发现技能、提供模型、文件访问、子代理和外部工具。技能中的调用名称不等于每个宿主都存在同名 API；自动发现、并行或后台执行都需要实际能力支持。独立包保留原有工具前提，外部工具的最新响应也不因本地翻译而自动变成中文。

## 工具的职责

[tools](../usage/tools.md) 接入通用工具与组合已有方法。安装器管理固定导航，剧本方法维护用户索引和定义，现有领域保留每次执行的业务事实。doctor 按当前规则核对、修链并清理已迁移旧资料。调整 `scripts/persistence/` 的固定模板后运行 `node scripts/sync-doctor.mjs`，随包导航由测试比对。

## Home 的协调边界

Home 以 `repos.json` 保存项目登记，以 Markdown 保存用户背景、管理知识、历史和有范围的协调摘要。派生地图与索引可重建；本机 `local.json` 仅覆盖位置。setup、route、map、knowledge、history、integrate、doctor 与 workflow 各维护自己的完整方法，具体职责见 [Home 方法归属](../home/method-ownership.md)。

Home 不建立统一 Agent CLI adapter、任务数据库或后台服务。每层执行者在实际项目读取当地指令与技能，按当地有效规则调用用户选择的派遣方法。Home 只验收直接交付和有关项目证据；配置保存、能力观察、实际运行及联合验证是不同事实。

## 验证和分发边界

自有技能检查中文元数据、入口预算、包内资源可达性和方法唯一归属。独立上游包保留必要结构和 metadata，检查安装名、本地引用、中文入口和完整分发。两者都核对来源映射，但使用不同的适配规则。

统一结构检查、隔离行为测试、捕获输出回放、真实 npm 包安装和专项运行检查分别回答不同问题。它们的入口及结论范围见[验证指南](../maintenance/validation.md)。发布使用通过验证的同一提交和同一个 tarball，并核对 npm 与 GitHub 附件完整性；流程见[发布指南](../maintenance/release.md)。
