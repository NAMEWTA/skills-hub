# #28 执行方案审查

本文保留实施前的审查基线。后续授权、实际实施和复验见[实施计划](plan.md)及其同名报告。

**按用户更正收窄原方案，保留知识同步、回归和归档可靠性。** 原先按 Change 切分反思、支持单独安装和多位置选址的方案已退出本地计划。有效取舍见[范围决定](decisions.md)。[原始 Issue](source/github-com-namewta-skills-hub-28.md)保留原文以便追溯。

本次新增的版本识别与迁移只涉及本地方案，原 Issue 没有这两项要求。初审在 [ae29961 基线](brief.md)上由两个独立上下文分别核对规格与仓库规范。用户更正后，主审重新检查入口维护、经验归属和验收依赖，撤下已经无关的建议。以下是源码静态审查与方案判断，尚无实施结果。

## 安装方案补审

[最新追加需求](source/user-installation.md)改变了原有“只初始化所选域、不移动资料”的约定。现有根文件、模板和业务资料的维护边界继续保留。下列为静态检查所得，实施与实测归 [08](tasks/08-installer.md) 和 [09](tasks/09-domain-roots.md)。

| 现状 | 直接影响与修订 |
| --- | --- |
| [交互入口](../../../../../../../cli.mjs)读取运行包版本和远端 latest。[installedNames](../../../../../../../install.mjs)检查目录和 SKILL.md，缺少历史版本依据。 | 项目版本单独标识，旧项目无可靠记录时报告未知。已有技能未变也可能需要首次写版本或迁移，避免过早返回。 |
| [初始化脚本](../../../../../../../scripts/init-persistence.mjs)按当前磁盘上的目标路径识别新建与保留。 | 先看四对源目标，再按移动后的状态计划初始化。否则会先建出同名目录，或者把旧 Home 用户入口当作不存在。回滚顺序要先撤销目标内本次修改，再移回原处。 |
| [Home 登记](../../../../../../../skills/home/home-setup/scripts/registry.mjs)既验证目录也生成相对链接，[站点输入](../../../../../../../skills/home/home-website/assets/website/scripts/inputs.mjs)含来源字符串，[运维记录](../../../../../../../skills/ops/ops-execute/scripts/ops-record.mjs)用多段路径拼接。 | 同时核对直接路径、路径片段、反斜线和按目录深度定位根的逻辑。项目根相对的登记值保持原意。重新验证生成链接，不替换所有业务文本。 |
| [工作树](../../../../../../../skills/dev/dev-worktree/SKILL.md)涉及 Git 登记，[系统主题](../../../../../../../skills/system/system-herdr-core/SKILL.md)含跨任务指针。 | 保留已登记检出的有效性。核对工作树忽略、Home 本机映射、历史证据和当前入口。根移动会让本 Change 指向源码的相对路径多一层。 |
| [持久化检查](../../../../../../../scripts/check-persistence-roots.mjs)和[包检查](../../../../../../../scripts/check-package.mjs)仍按原路径判断。 | 更新检查及隔离用例，保留迁移源与历史快照中的旧路径。真实 tarball 验证首装、旧版升级和重装。 |

## 规格轴

| 影响 | 现状与反例 | 方案处理 |
| --- | --- | --- |
| 高 · 反思和交付混淆 | [reflect 方法](../../../../../../../skills/dev/dev-reflect/references/reflection-method.md)从当前或指定会话入手，将项目事实交给 archive。[既有项目复盘](../../../../notes/reflection-2026-12-02.md)能综合多项交付。若再加仅限本票的过滤，可能丢失跨次纠正。 | 经验按项目聚合，交付逐项核对。复用已有方法，归档接收发现，不递归触发。缺会话说明覆盖范围，不能推断已看过项目全部历史。 |
| 高 · 自动加载存在盲区 | [Codex](https://learn.chatgpt.com/docs/agent-configuration/agents-md) 的启动路径可不经过知识目录。[Claude Code](https://code.claude.com/docs/en/memory#agentsmd) 的 `AGENTS.md` 发现规则排除 `.agents/`。只新建文件不能让根目录会话发现嵌套经验。 | 根指令与调用技能给出显式读取条件。分别核对宿主实际注入和按需打开的文件，验证从任务到正文。 |
| 高 · 缺少分类索引 | 本仓已有 [dev](../../../../AGENTS.md) 和 [notes](../../../../notes/AGENTS.md) 入口，但现有[汇总索引](../../../../notes/index.md)直接指向错误与背景正文，`notes/errors/` 和 `notes/context/` 尚无本层 `AGENTS.md`。 | 先给已有知识目录补主题入口，汇总索引只维护跨类指引。测试读者只说症状及同义词时能否到达准确小节。 |
| 高 · 入口过时 | [知识方法](../../../../../../../skills/dev/dev-archive/references/knowledge.md)已有根指令要简短的原则，未把改变执行方向、复查和下沉写成一组可操作判断。即使正文正确，根入口仍可能把人引向已退役路径。 | 采用[入口检查与替换方法](agent-guidance.md)。从项目根用自然任务检验能否找到实际消费者，并让无关任务保持轻量。 |
| 高 · 收尾后改断言 | [build](../../../../../../../skills/dev/dev-build/SKILL.md) 与 [verify](../../../../../../../skills/dev/dev-verify/SKILL.md) 已有整体验收。如果补漏后继续用原版本通过记录，会掩盖回归。 | 标明旧证据范围，返回受影响票，补查消费者和公共不变量。用独立结束的真实事项验证归档，避免提前移动 #28。 |
| 高 · 局部维护误报全量 | [验证维护](../../../../../../../skills/dev/dev-verify/references/verification-maintenance.md) 的结果定义、索引、逐功能读源码、协调及操作均以整个功能图为单位。 | 让同一范围贯穿各步，用 A、直接消费者 B、无关 C 和共享约束作对照。产品回归交还原任务。 |
| 高 · 报告范围 | [checkEvidence](../../../../../../../skills/dev/dev-verify/scripts/check-evidence.mjs) 默认检查已有报告，未指定票时不要求全部报告，`--all` 会要求全部。[四域计划](../../../../archive/changes/implemented/bug-fix_2026-12-12-skills-optimization/plan.md) 中 08–10 未选。 | 显式传获选票的完整文件名，只有全选才用 `--all`。逐票读结论，无票的合法案例不造票。 |

## 规范轴

| 影响 | 现状与反例 | 方案处理 |
| --- | --- | --- |
| 高 · 多份当前事实 | [context 模板](../../../../../../../skills/dev/dev-archive/assets/context.md)、[历史知识指南](../../../../../../../skills/dev/dev-archive/references/notes-guide.md)、[保留标准](../../../../../../../skills/dev/dev-archive/references/retention-criteria.md)和[学习地图](../../../../../../../skills/dev/dev-learn/assets/module-map.md)都涉及职责和状态。 | 当前行为统一归 `.agents/skills-hub/dev/notes/subsystems/`。旧模板和索引改为按目的读取。背景保留原因，导读保留例子，归档保留当时事实。 |
| 高 · 归档错链 | [现行收尾](../../../../../../../skills/dev/dev-archive/references/change-closure.md)要求先解析再移动。归档比原目录深两层，旧相对路径仍可能命中同名文件。 | 比对移动前、预期和实际对象，检查父级重定向。目标独存先核身份与未完修链。 |
| 高 · 入口被重装覆盖 | [初始化器](../../../../../../../scripts/init-persistence.mjs)全文托管九份 dev 导航。把项目专用指针放在受管文件里会被覆盖。 | 开发方法的通用导航按需维护模板，项目维护根文件、各知识分类 `AGENTS.md` 与跨类指引。完整 dev 在隔离项目重装，检查业务记录、根指令与目录结构。 |
| 中 · 协作路径过度扩张 | [现行安装器](../../../../../../../install.mjs)的显式补齐服务于 Home。本项目完整 dev 已含 archive 和 reflect。 | 现有整域路径足够。保留正常打包检查，不新增依赖处理和专项单装消费者。 |
| 中 · 把频率当成结论 | [现有防错方法](../../../../../../../skills/dev/dev-guardrails/references/recurring-corrections.md)已有两次识别信号。将三次写成门槛会推迟高风险治理。 | 一次严重且可复现即可评估，低风险三次独立事件可复查，重复日志不计次。 |

## 来源复核与适配

核对 [Issue 第十五节](source/github-com-namewta-skills-hub-28.md#十五magpie-的具体参考与适配)列出的十个固定引用。以下记录判断依据，未运行上游脚本或导入材料。

- [子系统约定](https://github.com/yetone/magpie/blob/484d33eb2ed690e1d07bbdbb968ea07b31168c66/docs/subsystems/README.md)与[短入口](https://github.com/yetone/magpie/blob/484d33eb2ed690e1d07bbdbb968ea07b31168c66/AGENTS.md)要求从相关文档追到实现再审查前后差异。本地子系统正文固定在 `.agents/skills-hub/dev/notes/subsystems/`，不沿用上游选址。
- [经验记录](https://github.com/yetone/magpie/blob/484d33eb2ed690e1d07bbdbb968ea07b31168c66/LESSONS.md)按不同复盘日计数，[时钟案例](https://github.com/yetone/magpie/commit/80728fafec8f6fa67e5efe6a8ef078d53f38bd07)展示第三日转入规范。Issue 采用独立事件计数并保留判断权，这一点属于本地适配。
- [代码标准](https://github.com/yetone/magpie/blob/484d33eb2ed690e1d07bbdbb968ea07b31168c66/docs/code-standards.md)强调修复能被原测试检出。[浏览器案例](https://github.com/yetone/magpie/commit/f97fcd234c36a28300c406b10a68da397dde2d3a)实际改了渲染代码以容忍缺字段，提交说明报告了撤回改动后的失败，真实服务始终提供该字段。该例能说明测试输入边界，不能据此宣称真实应用已复现，亦不能推导所有重构都必须先失败。
- [插件导入检查](https://github.com/yetone/magpie/blob/484d33eb2ed690e1d07bbdbb968ea07b31168c66/internal/pluginrt/pluginrt_test.go)按导入语法检查，[进程调用检查](https://github.com/yetone/magpie/blob/484d33eb2ed690e1d07bbdbb968ea07b31168c66/internal/proc/proc_test.go)有明确的路径排除和模式匹配。二者启发限定检查对象及合法例外。沿用 Node.js 和现有组成检查，不照抄 Go 工具。
- [文档校验](https://github.com/yetone/magpie/blob/484d33eb2ed690e1d07bbdbb968ea07b31168c66/internal/testenv/docsindex.go)和[索引生成](https://github.com/yetone/magpie/blob/484d33eb2ed690e1d07bbdbb968ea07b31168c66/site/docs-index.mjs)以输入摘要核对生成物。此处仅采用可重复核对的思路，保留轻量 Markdown 导航，不新增索引生成系统。

[固定版本许可](https://github.com/yetone/magpie/blob/484d33eb2ed690e1d07bbdbb968ea07b31168c66/LICENSE)标明 MIT、Copyright (c) 2026 yetone。实施时按[开发约束](../../../../../../../docs/maintenance/development-constraints.md)和[资源组织](../../../../../../../docs/reference/resources.md)核明实际采用片段，在[第三方声明](../../../../../../../THIRD_PARTY_NOTICES.md)记录出处、适配、许可及必要映射，按采用内容保留相应法律原文。既有 [Speculo](../../../../../../../materials/speculo/manifest.tsv) 的知识方法及 [Matt Pocock](../../../../../../../materials/mattpocock-skills/manifest.tsv)、[pstack](../../../../../../../materials/pstack/manifest.tsv) 的反思映射需随改动核对。未更换上游快照时不批量刷新版本依据。
