# 更新记录

## 0.1.109 — 2027-01-02

- 移除 `agents` 领域（[agents-team-setup](https://github.com/NAMEWTA/skills-hub/blob/v0.1.109/skills/agents/agents-team-setup/SKILL.md) 与 [agents-dispatch](https://github.com/NAMEWTA/skills-hub/blob/v0.1.109/skills/agents/agents-dispatch/SKILL.md)）中的 `autonomy`（`manual`/`supervised`/`auto`）三档人工确认关口及“合并或对外交付前停下由用户确认”限制，改为在当前任务授权范围内全权推进开派、整合与交付，依靠合入前独立复核门禁与失败熔断保障质量。
- 精简 `team.md` YAML frontmatter 至 3 字段（`team`、`max_agents`、可选 `retry_budget`）并将章节收拢为 `## 派遣方式`；`topic.md` 移除 `autonomy` 字段；同步更新 `team.mjs`、`dispatch.mjs`、领域导航、`tools-doctor` 随包模板、使用指南、材料映射与回归测试。

## 0.1.108 — 2027-01-02

- 收口 [agents-team-setup](https://github.com/NAMEWTA/skills-hub/blob/v0.1.108/skills/agents/agents-team-setup/SKILL.md) 与 [agents-dispatch](https://github.com/NAMEWTA/skills-hub/blob/v0.1.108/skills/agents/agents-dispatch/SKILL.md) 的配置态/运行态边界：将 1 Lead + N Worker、只读观察、跨项目协调与项目自定义等组织形态选型，以及与用户交互敲定派遣工具和交流拓扑的初始化流程收归 `agents-team-setup`；`agents-dispatch` 聚焦按点名读取已选团队、沿用其角色与工具并做运行时能力验真、容量准入与波次编排。
- `dev-ui-design` 新增[数据界面与仪表盘精修方法](https://github.com/NAMEWTA/skills-hub/blob/v0.1.108/skills/dev/dev-ui-design/references/dashboard.md)，按数据条件选择点阵、细柱与比例条，保留原值、时间范围与操作，补齐零值、缺报、超额和窄屏可读性核验，并同步[设计示例](https://github.com/NAMEWTA/skills-hub/blob/v0.1.108/docs/development/ui-design.md)。
- `system-clash-proxy-config` 补充[单站直连白名单命中但页面仍打不开的分层排障指引](https://github.com/NAMEWTA/skills-hub/blob/v0.1.108/skills/system/system-clash-proxy-config/references/diagnosis.md)与验证模板，区分网络层证据与页面内容恢复，按原页面实际出站选择最小规则改动并保留相邻业务策略。

## 0.1.107 — 2027-01-02

- [团队与派遣](https://github.com/NAMEWTA/skills-hub/blob/v0.1.107/docs/usage/agents.md)全套持久化记录（`team.md`、`topic.md`、`taskNN.md`、`reportNN.md`）改用极简硬消费 YAML frontmatter（可选字段无值即省略，不写 `null`），淘汰 `- key = value` 列表头。
- `agents-team-setup` 升级为四列角色表（新增`权限与隔离`列），引入自治档位三道门（`manual`/`supervised`/`auto`）、消息拓扑与失败熔断阈值（`retry_budget`）；`team.mjs` 新增 YAML 校验、同时必需角色下限之和冲突拦截与通用规则漂移提示。
- `agents-dispatch` 将 `manifest.tsv` 重构为 7 列 6 态总账（`session_ref` 演进为 `session_id`、一次性通道记 `ephemeral:<编号>`、去掉冗余 `worker_id`、补齐 `result` 与 `predecessor`，状态收敛为 `prepared`/`running`/`reported`/`accepted`/`rejected`/`cancelled`），拆分报告结论与门禁阻断（`blocking`），明确按独立协调批次创建或复用 `dispatch/<日期-主题>/` 的边界。
- 以零依赖 `dispatch.mjs` 取代 `check-dispatch.mjs`，提供严格只读的 `check`/`status`/`next-id`（含写工作区互斥、跨同项目 `active` 主题去重汇总与 `retry_budget` 熔断预警）及原子写的 `init`/`prepare`/`transition`；补充委派成本矩阵、通道能力核对矩阵、分级复验与外部工作区漂移核验。
- 按材料规范在源仓 `materials/` 正式收录并翻译跟踪 `poteto/noodle` 六个纯 MIT 编排子目录（36 文件，不随 npm 分发），随包补齐 MIT 许可原文与第三方声明。已有项目重新激活 `agents-team-setup` 或 `agents-dispatch` 即可使用新版约定，历史记录留在原位。

## 0.1.106 — 2027-01-01

- 开发、运维和开发剧本用项目实际输入核对验收。移除通用方法中预设的业务场景、测试框架及虚构路径，保留部分成功、重复写入、真实读回与安全沙箱等判断。
- 区分[设计图](https://github.com/NAMEWTA/skills-hub/blob/v0.1.106/skills/dev/dev-architecture/references/reviewable-design.md)和[开工前独立复核](https://github.com/NAMEWTA/skills-hub/blob/v0.1.106/skills/dev/dev-review/references/plan-cross-review.md)。同一模块内移交写入职责也要核对两图，难回退操作也要复核。局部可逆迁移不因名称触发双人审核。
- 画廊浏览器验证在滚动回顶后等首屏预览真正就绪再切换分类。按帧和请求保留诊断，关闭浏览器后核对最终错误。离线画廊与组件的交互方式不变。

## 0.1.105 — 2027-01-01

- 精简并泛化开发与运维核心方法正文：[设计图审核](https://github.com/NAMEWTA/skills-hub/blob/v0.1.105/skills/dev/dev-architecture/references/reviewable-design.md)、[架构 Lint](https://github.com/NAMEWTA/skills-hub/blob/v0.1.105/skills/dev/dev-guardrails/references/architecture-lint.md)、[行为验证](https://github.com/NAMEWTA/skills-hub/blob/v0.1.105/skills/dev/dev-guardrails/references/behavior-tests.md)、[计划交叉复核](https://github.com/NAMEWTA/skills-hub/blob/v0.1.105/skills/dev/dev-review/references/plan-cross-review.md)和[发布回执核验](https://github.com/NAMEWTA/skills-hub/blob/v0.1.105/skills/ops/ops-inspect/references/inspection-method.md#只凭已有材料核验发布)彻底去除具体业务示例，改为适用于任意技术栈和业务形态的纯通用规范。
- 收口跨技能重复细则并恢复唯一归属：将 `dev-workflow`、`dev-spec`、`dev-plan`、`dev-build`、`dev-tdd`、`dev-verify` 与随包开发剧本中的重复规则压缩为条件跳转，拆解入口长段，并将强制画图门槛收窄为涉及跨边界、权限、并发或失败恢复的新行为。
- `dev-ui-motion` 的[多 Agent 进度胶囊](https://github.com/NAMEWTA/skills-hub/blob/v0.1.105/skills/dev/dev-ui-motion/assets/components/progress/agent-progress-pill/guide.md)核心可提取片段支持自定义每路 `steps`、动态计算总分母并使用通用缺省发起人，不再写死 `/11` 或特定厂商名称。
- 同步开发与运维指南及本仓自装副本，清理退役残留技能并归档全部已完成 Change。

## 0.1.104 — 2027-01-01

- [新功能开工前的审核](https://github.com/NAMEWTA/skills-hub/blob/v0.1.104/docs/development/workflow.md#新功能开工前看什么)优先沿用能判定成败的目标或规格。架构图和流程图说明读写权限、缓存失效、失败恢复和迟到响应。计划不预列改动文件，实施时再核对当前代码。直接实施、测试先行和随包开发剧本沿用同一约定。
- 大任务由两位审查者各自核对同版目标、设计和验收，再用反例处理分歧。普通修复直接复现和回归。
- 测试优先覆盖真实集成与关键端到端旅程，单测只补独有风险。架构 Lint 增加越层访问与合法调用的对照，说明别名和动态路径的检查限制。
- [核验已有发布回执](https://github.com/NAMEWTA/skills-hub/blob/v0.1.104/skills/ops/ops-inspect/references/inspection-method.md#只凭已有材料核验发布)时分清实际版本、健康与业务结果。恢复后只确认同一目标上已复验的失败路径。
- `dev-ui-motion` 新增[多 Agent 进度胶囊](https://github.com/NAMEWTA/skills-hub/blob/v0.1.104/skills/dev/dev-ui-motion/assets/components/progress/agent-progress-pill/guide.md)，可展开查看分支消息，折叠后继续接收任务进度并保留所选行。支持离线演示和提取到项目中。
- 已有项目重新激活使用中的开发、运维和剧本技能即可采用这些约定。已有目标与有效证据可以继续使用。

## 0.1.103 — 2026-12-31

- [正式派遣](https://github.com/NAMEWTA/skills-hub/blob/v0.1.103/docs/usage/agents.md#正式派遣与日常消息)由 `agents-dispatch` 按主题保存清单、任务单和执行报告。相关任务可以依次交给同一会话，并发人数按实际占用的会话计算。普通问答和预览无需建档。
- 新增只读检查工具 `check-dispatch.mjs`，可发现重复派遣、任务与报告的身份或版本不符、缺少回执等问题。[Herdr Core](https://github.com/NAMEWTA/skills-hub/blob/v0.1.103/docs/usage/herdr-coordination.md) 负责终端操作和消息传递，旧任务仍在原位置交回。
- 从公开版 `0.1.101` 升级时，也会获得 [0.1.102 的开发接续与决策追溯改动](https://github.com/NAMEWTA/skills-hub/blob/v0.1.103/CHANGELOG.md#01102--2026-12-31)。`0.1.102` 未单独发布到 npm。

## 0.1.102 — 2026-12-31

- [开发接续与决策追溯](https://github.com/NAMEWTA/skills-hub/blob/v0.1.102/docs/development/workflow.md#新会话从哪里开始)优先使用现行规格、票据和证据。重要改答、否决理由和失效的验收结果按原文档归入同一 Change 的 `history/`，仅在追溯时读取。
- 任何任务都可按需查找本项目会话。列文件只返回文件属性，现有证据无法回答关键问题时才读取相关原话或工具事件。复盘和归档也按需查询。
- [本机反思索引](https://github.com/NAMEWTA/skills-hub/blob/v0.1.102/docs/reference/persistence-roots.md)按会话保存最新摘要，保存不设行数上限，查询默认返回 10 条。旧试用版索引格式不匹配时保留原件并提示，不自动迁移。

## 0.1.101 — 2026-12-31

- [从一句需求到可实施的 Change](docs/development/workflow.md#从一句需求到可实施的-change)会把每轮讨论和只读规划的成果写回同一 Change，实施从明确要求执行时开始。访谈只追问会改变结果的选择，规格核对不同实现的实际后果，计划标出可开工项与等待条件。
- [开发循环](docs/usage/tools.md#只把需求整理到能开工)可以单独选择规划节，交回规格、票据与计划后停止。原有项目剧本保持不变。

## 0.1.100 — 2026-12-31

- 新增 [agents 领域](docs/usage/agents.md)。`agents-team-setup` 保存团队与通用角色，`agents-dispatch` 负责容量、分工、派遣、复用和恢复。两包均可单装，各项目自行选择原生或自定义方式。
- Home 初始化不再要求配置团队、默认通道或按仓库指定执行者。开发技能保留工程判断与验收。旧 `dev-team-setup` 退出分发，主动升级核对旧包与链接，原有团队配置保留，按需重新初始化。

## 0.1.99 — 2026-12-30

- 移除 `dev-breakthrough` 技能。[01 架构降熵](prompts/01-architecture-entropy-reduction.md)加入性能与稳定性的百倍提升探索，按同等资源下的端到端表现和失败率核对实际收益。已有项目的旧技能和研究报告保留原位。
- 新增 [03-slop-audit](prompts/03-slop-audit.md) 和 [04-compute-wins](prompts/04-compute-wins.md)。前者逐文件审计并独立复核，不改代码。后者分析 Agent 使用记录，按收益和风险排序，每项优化单独提交 PR。
- 所有提示词按名称、日期和主题保存[调用报告与必要附件](docs/usage/prompts.md#调用记录)。单装提示词也会补齐 `/temp/skills-hub/` 忽略项。重装和升级保留历史记录。退役文件移入 `prompts/retired/`，退出列表、安装和 npm 分发。
- `dev-setup` 改名为 [dev-team-setup](docs/development/environment.md)。每队一份配置，含全队并行上限、角色人数与职责、项目环境、用户分别选择的派遣与交流方式。支持会话接续、独立审查和只读观察。新增可选的单文件预览、新建与检查工具。
- 容量评估改为按需答复。执行前按实际主机核对资源，安装和升级保留已有团队与旧环境文件。doctor 可预览识别旧版官方包，保留定制和冲突入口。

## 0.1.98 — 2026-12-29

- 新增与 `skills/` 同层级的独立通用提示词模块 [prompts/](docs/usage/prompts.md)，收录首条提示词 [01-architecture-entropy-reduction.md](prompts/01-architecture-entropy-reduction.md)（系统性架构降熵与模块复杂度治理）。每条提示词为单层独立 `.md` 文件，采用两位起唯一序号、极简两字段头部（≤20 字中文描述）与单文件自包含校验。
- 安装器与交互选择器支持将 `prompts` 作为独立分组选装（`list --domain prompts`、`install --domain prompts`、`install --prompt <name>`、`install --all` 及树形交互勾选与预选），纯 `.md` 落盘至目标项目的 `.agents/skills-hub/prompts/`，不建 `.claude/` 软链接、快捷指令或子 `AGENTS.md`，覆盖差异文件前自动备份并保留用户自建提示词。
- 同步根导航模板与 `tools-doctor`（识别 `v0.1.97` 官方根导航并在引用修复时原样保留 `.agents/skills-hub/prompts/`），新增源仓维护技能 `skills-hub-prompts` 并补齐仓库文档与打包分发门禁。

## 0.1.97 — 2026-12-29

- `dev-ui-motion` 新增[扫码开启双重验证](skills/dev/dev-ui-motion/assets/components/inputs/two-factor-setup/guide.md)。扫码框收进六位输入格，输错后逐位清退，验证通过后合拢成盾牌状态条。离线页使用演示码，接入时由宿主验证。
- 新增[滚轮时长选择器](skills/dev/dev-ui-motion/assets/components/date-time/duration-wheel/guide.md)。上下拖动小时或分钟时展开滚列，支持跨小时加减、直接输入、快捷预设和取消回退。

## 0.1.96 — 2026-12-29

- 新增 [offices-status-video](docs/usage/offices.md#制作演示与汇报视频)。从主题、项目、代码、课本或演示材料制作宣讲、宣传、教学和汇报视频，支持横竖屏、字幕、可选旁白、MP4 渲染和成片复验。原 `dev-status-video` 的进展短片保留在此包。渲染需准备本地浏览器、Playwright、FFmpeg 与 ffprobe。
- `dev-program` 更名为 `dev-goal`，保留 `program.md`，单份规格仍用 `dev-plan`。`dev-help` 的十章指南、能力地图与示例并入 `dev-workflow`。旧项目按[迁移指南](docs/usage/installation.md#开发指南目标与演示视频迁移)核对三个入口。
- 区分历史汇报与接手取证、个人偏好与通用编写、需求简报与工单操作。收集报告不再要求同时配置分诊和 UI 修复。集中维护委派简报、行为测试判据和性能实验规则。
- 修复 `home-website` 切换区间后顶部仍显示累计任务数和五类统计的问题。跨项目页与项目详情同步更新汇总和明细，保留独立站点已关闭的贡献采集设置。

## 0.1.95 — 2026-12-29

- `dev-ui-motion` 新增[双月日期范围选择器](skills/dev/dev-ui-motion/assets/components/date-time/date-range-picker/guide.md)。支持单日与跨月选择、手输、快捷范围、禁选日和键盘导航。选取时预览天数和区间色带，窄屏自动切换单月。
- `tools-prompt-audit` 每轮都检查项目指令、文档、技能、历史补丁、模型变化、CI、钩子和拒绝规则。先把完整方案保存到 `.agents/skills-hub/tools/prompt-audit/`，用户确认后直接实施，在原报告追加验证结果。

## 0.1.94 — 2026-12-29

- 修正 `dev-help` 的 PR 示例，区分单次查询、持续跟进和授权合并。指定环境的发布由项目指定的发布方接续。
- 校正 `dev-help` 与 `dev-workflow` 的工程原则指引，区分用法示例和完整规则。补齐技术专项、工具、安装预览与跨平台验证的文档导航。

## 0.1.93 — 2026-12-29

- `dev-ui-motion` 新增 [Agent 工具加载圈](skills/dev/dev-ui-motion/assets/components/progress/agent-activity-ring/guide.md)。任务等待时小圈旋转，调用终端或 Python 时扩圈显示工具，切换图标不重启外圈。支持离线试玩、特写回放和单独提取。
- 修复 macOS 上经临时目录别名传入项目内草稿时，`learning-tutor` 误报越界的问题。仍逐段拒绝项目内链接和项目外草稿。此版包含未单独发布到 npm 的 0.1.92 学习网功能。

## 0.1.92 — 2026-12-28

- `learning-tutor` 新增纵横学习网，支持按知识节点跟踪学习进度、安排复习并检查资料变化。`tools-doctor` 同步更新学习资料导航。

## 0.1.91 — 2026-12-26

- 技术专项精简为 10 个独立选装包，补充包内参考资料和 Agent 配置。移除 bots、Linux、macOS、MyGO、终端、Web 和 Windows 的独立技能入口。

## 0.1.90 — 2026-12-26

- 持久化和运行路径仅限同域互引，补充脚本与导航检查。`offices`、`system`、`tech`、`tools` 按单包交付，缺少同伴时提示可用方法或缺口。Windows 全量检查限制并行度，减少 Git 子进程争用。
- 开发前可按行为查找历史故障与回归入口。新增 `dev-postmortem` 复盘项目事故，`dev-archive` 可只读核对现役知识的链接和索引。交接保留未决项、原票和可重放的验证条件。
- 新增可单装的 `tech` 技术专项，覆盖移动端、桌面端、Web、语言运行时、数据与智能体。项目记录沿用原有位置。
- `tools-playbook` 仅随包提供开发、经验、维护、自动化四份独立示例。项目自有剧本照常使用，四份示例按步骤点名可选 `dev-*`，单装可预检并识别缺失能力。
- 源仓维护者可用 `skills-hub-upstream` 跟踪实战项目的工程实践，按相同场景与现有技能比较，自主判断保留、改进、重构或融合。学习记录归材料区。

## 0.1.89 — 2026-12-25

- `dev-ui-motion` 现在提供 105 个独立组件和 136 个可提取片段。按用途拆开日常交互、半秒动效与仪表盘合集，融合七组重复实现并移出七个装饰项。展开搜索统一使用 `toolbar-dynamic`，保留搜索草稿和输入回调。方框与星形追光统一由 `path-trace` 提供。画廊与命令行可按动作或组件名直达源码，单片段组件支持 `extract 组件名`。
- 修正点阵金额、零值占比、自定义坐标轴及超越标记。日期区间支持禁选，通知和购物车可接入实际数量。
- 调整窄屏预览（`workload-rings` 窄屏高度调整至 420 像素以兼容 Linux 字体高度）、区分 `hint-bubble` 与 `skeleton-swap` 的 `@keyframes` 名称、优化拖动中断、异步失败提示和减少动效时的反馈。补充 React、Vue、Svelte 和原生项目的接入与清理示例。
- 源仓维护技能 `skills-hub-ui-motion` 补充合集拆分、逐项动效比对、同页隔离与窄屏验收方法。

## 0.1.88 — 2026-12-25

- 保留源码标签。Ubuntu 浏览器验证中 `workload-rings` 在 320 像素窄屏详情预览溢出，发布验证失败，未分发到 npm。以上微动效更新由 0.1.89 交付。

## 0.1.87 — 2026-12-25

- `dev-ui-design` 按用户要查阅、比较或修改的内容组织首屏。按图精修时区分截图裁切、显示尺寸、图标轮廓和可点击范围。保留已有品牌和图标库，明确要求迁移时再替换。
- `dev-ui-motion` 统一离线画廊和命令行检索。格号与动作冲突时提示具体差异，支持用“保存 重试”和“拖动 时间”定位片段。补充画布采样、宿主表单接入、取消与减少动效的复验方法。

## 0.1.86 — 2026-12-23

- `dev-ui-motion` 的 `sunrise-time-picker` 改为全天提醒时间选择器。支持拖动日月光点、切换 1 / 5 分钟吸附、输入精确时间和预览快捷调整。整件提取 `shell`，不再使用早晨设备联动的 `resting-transition`。

- `learning-daily-insight` 根据学习记录跨领域选题并查重，给关键知识和观点附来源链接。新文章以三道可判定的理解题收尾，可选答或跳过。真实作答记入原文反馈，用于调整后续难度。旧文无需补题。

## 0.1.85 — 2026-12-22

- `dev-ui-motion` 的离线画廊从 44 个组件精简到 38 个，同步更新分类和效果索引。移除了 `cursor`、`eclipse-theme-switch`、`text-loop`、`text-morph`、`text-shimmer` 和 `text-shimmer-wave`。仍需提取这些组件源码时，请使用 0.1.84 版。

## 0.1.84 — 2026-12-22

- 新增 `tools-prompt-audit`，可先用“只检查”查看项目指令差异。Home 诊断统一由 `tools-doctor` 提供，单独检查时可用 `$tools-doctor 只检查 Home`。
- `dev-guardrails` 在首次纠错时就评估根因和预防成本，帮助开发者选择能最早发现问题的检查位置，并在复盘时核对效果。
- `dev-ui-design` 补充界面文案、多语言布局和 AI 工具审批的设计与验收方法。`dev-ui-motion` 新增像素粒子主题开关和液滴跃迁玻璃导航栏，可离线预览并提取源码。

## 0.1.83 — 2026-12-21

- 全面精简并重构 `dev-ui-motion`：移除 `assets/sources/`、`assets/shared/`、`references/primitives.md` 与 `react` 子命令，全库 42 个组件统一为零外部依赖的纯 HTML、CSS、JS 独立参考实现，可直接复刻并迁入 React、Vue 或原生项目。
- 重构离线画廊：取消 `Motion Primitives` 独立筛选标签与冗余下拉框，统一由“全部”与分类浏览；删除全部 42 个自动生成的 `preview-*.js` 副本，改由 `<iframe>` 直接引用各组件独立 `index.html`，通过轻量 `postMessage` 桥接支持原地重播、切节奏保状态、跨帧收起非模态浮层与两级 `Escape`，并保留始终可见可聚焦的独立页链接与一键复制命令。
- 精简 `dev-ui-motion` 的 `SKILL.md`、`scripts/motion.mjs` 与维护脚本，修复格号搜索（如第 12、28 格）误命中及天气卡窄视口溢出问题。

## 0.1.82 — 2026-12-21

- `dev-ui-motion` 新增 Motion Primitives 系列 33 个离线交互组件。可按效果、组件名或示例名检索，在画廊中操作、回放和放大，按需提取原生 HTML、CSS 与 JavaScript。
- 新增 `node scripts/motion.mjs react <组件名> [示例名]`，可取用对应 React 源码、依赖及 94 个调用示例。源码按来源库归档，公共图片集中在 `assets/shared/images/`，命令会列出当前示例所需的图片。

## 0.1.81 — 2026-12-21

- `dev-ui-design` 新增整屏精修方法和可离线操作的校样批注示例。用同一组数据分步比较布局、视觉主次和业务用词，检查中文选词、长内容、发送失败与撤销。原型、实施、审查、验证和帮助入口同步更新。
- `dev-ui-motion` 新增流体胶囊标签栏与抖色点阵天气卡。可在画廊中操作和回放，按需提取五个局部效果。
- README 更新安装示例与技能导航。

## 0.1.80 — 2026-12-21

- `learning-tutor` 可以只保存学习背景，先回答当前疑问，再按知识点串联真实问答。练习、诊断和规划按需开启。插问可保留待答题，单纯听讲不产生等级和复习日期。原来的计划档案可以接着使用。

## 0.1.79 — 2026-12-21

- 学习领域从 `personal` 更名为 [learning](https://github.com/NAMEWTA/skills-hub/blob/v0.1.79/docs/usage/learning.md)。用 `npx @namewta/skills-hub@0.1.79 install --domain learning` 安装，也能按完整名称单装。旧资料保留原位，新目录为空时可按指南复制旧档并重建索引。
- `learning-daily-insight` 保留跨领域随机选题、同日复用、追问文档与反馈，移除其他领域的技能引用。
- `learning-tutor` 支持按目标诊断、示范、独立练习、跨日复习与综合评估。每个目标单独保留计划、讲义、作答依据、错题和下一步，能从 Markdown 原件恢复进度。提供考公、Java、大语言模型和开源项目四种学习示例。

## 0.1.78 — 2026-12-20

- [dev-ui-motion](https://github.com/NAMEWTA/skills-hub/blob/v0.1.78/docs/development/ui-design.md#复用具体组件) 新增点阵上传进度、404 图形换位和像素饮水记录卡。可以离线回放三段交互，也可以单独提取粒子进度条、悬停方阵、水线分色和鱼跃。
- [dev-ui-design](https://github.com/NAMEWTA/skills-hub/blob/v0.1.78/docs/development/ui-design.md#去掉产品界面的-ai-味) 精简为按任务选读的设计与复验步骤，涵盖文案删减、图标替换、缺位和布局稳定。极简预设采用一套无衬线字体、三档字号和常规字重。新增复核队列与[随机码同行布局](https://github.com/NAMEWTA/skills-hub/blob/v0.1.78/docs/development/ui-design.md#字段与直接操作同行)两组离线对照。
- [历史规划](https://github.com/NAMEWTA/skills-hub/blob/v0.1.78/docs/reference/knowledge.md#借鉴历史规划)按旧计划、最终证据与现状逐项复核。区分演练和真实交付，接续时保留研究依赖、未明确问题和否决理由。
- 实施交接覆盖本次任务的相关提交，审查不再按固定字数截断依据。Home 明确由用户决定。运维历史支持只查既有记录且不落盘，个人文章的追问按已定位的文章处理。
- 调整 PDF 的任务描述，补齐 Docling 新旧版字段提取、校验和服务授权条件。技能写作按实际宿主核实发现与触发方式。
- [独立中文包](https://github.com/NAMEWTA/skills-hub/blob/v0.1.78/docs/usage/upstream-skills.md)更新 Archify 3.4.0 及现代 Web 指南，补充评分与元素形状指南，保留原地交付保护和独立检索入口。

## 0.1.77 — 2026-12-20

- 优化[每日认知拓展](https://github.com/NAMEWTA/skills-hub/blob/v0.1.77/docs/usage/personal.md)，精简入口与参考文档，突出每日跨领域随机拓展新知识的核心目标，同时保留维果茨基最近发展区视角、学习线索与 `feedback.md` 反馈机制。
- `personal-daily-insight` 的 `articles.mjs` 新增 `qa <目录名> <追问草稿.md>` 命令。针对今日或往期文章内容的追问整理为文档后，自动按序持久化为同目录下的 `qa-01-<追问主题>.md`、`qa-02-...md`，并在 `AGENTS.md` 索引表“追问记录”列直接链接每篇追问；`today` 与 `rebuild` 同步检测并恢复追问链接。

## 0.1.76 — 2026-12-20

- [剧本检查](https://github.com/NAMEWTA/skills-hub/blob/v0.1.76/docs/usage/tools.md#只读核对)不再把普通命令和引用块、列表围栏中的例子当成技能。每处引用保留来源行、条件与规则链。
- `tools-playbook` 新增 `--section` 阶段预检和 `--compare` 只读比对，能定位规则、资料和技能入口的变化。开发和调试示例补充只调查、等待确认、合并清理和推送后接续的处理方式。

## 0.1.75 — 2026-12-19

- 新增 [dev-ui-motion](https://github.com/NAMEWTA/skills-hub/blob/v0.1.75/docs/development/ui-design.md#复用具体组件)，可离线试玩日食玻璃开关、日出时间选择器、光感场景调灯面板和 36 个日常微交互。按动作或格号定位示例，单独提取 HTML、CSS 和 JS。
- `dev-ui-design` 新增[录屏审查方法](https://github.com/NAMEWTA/skills-hub/blob/v0.1.75/docs/development/ui-design.md#设计与审查)，区分演示节奏、用户输入和业务结果，检查失败、取消和减少动效时的反馈。
- 新增 [personal 个人技能](https://github.com/NAMEWTA/skills-hub/blob/v0.1.75/docs/usage/personal.md)。`personal-daily-insight` 按需自动选题，结合往期反馈调整文章难度，按日期和主题保存全文、学习索引及读后反馈。

## 0.1.74 — 2026-12-19

- 运行 `skills-hub` 选择并确认后，终端自动显示[安装进度](docs/usage/installation.md#交互选择)、当前技能和耗时。长时间等待、文件占用重试、取消和恢复都有提示，无需额外参数。
- 合并重复的安装计划检查，保留取得锁后的复查和写入后的内容校验。安装过程中按 Ctrl+C 会请求在安全位置停止，已提交的安装继续收尾。
- 仓库检查复用文件清单，材料同步批量读取 Git 对象，检查和发布脚本会标明耗时或等待位置。
- 修正 Windows 权限回归测试，在实际创建链接的安装线程内模拟权限不足。

## 0.1.73 — 2026-12-19

- 保留源码标签。Windows 权限模拟未覆盖安装线程，发布验证失败，未分发到 npm。以上安装改进由 0.1.74 交付。

## 0.1.72 — 2026-12-19

- 新增 [offices-human](docs/usage/offices.md#中文写作与编辑)，可根据材料起草中文报告、文章和业务消息，也可轻改原稿或只提审校意见。附常见错误、保留例外和完整改稿示例，帮助核对数字、引文、进度与承诺。
- 使用 `npx @namewta/skills-hub@0.1.72 install --skill offices-human` 单装，或用 `--domain offices` 安装整个分组。纯文字编辑无需额外依赖。

## 0.1.71 — 2026-12-18

- 新增 [Windows DNS 泄露排查剧本](skills/system/system-clash-proxy-config/playbook/windows-dns-leak.md)。切换节点后仍显示运营商 DNS 时，可分别验证系统解析、TUN、代理端和加密上游，定位 Fake-IP 返回后仍有查询外泄的情况。
- 补充 Clash Verge Rev 的严格路由与 UDP/TCP 53 持久化检查。要求保持 VPN 在线时，先评估保存是否重建虚拟网卡，分别报告保存、重开后保留、实际加载及泄露复测结果。

## 0.1.70 — 2026-12-15

- 新增 [offices-poster](docs/usage/offices.md#制作和复用海报)，可根据资料制作活动海报、数据长图和周期汇报，导出高清 PNG 与可编辑的离线 HTML。使用前需准备 Playwright、浏览器和本地字体。
- 周报、月报和半年报可按系列复用已确认的风格、统计口径和纠错经验。成品与附录按期次和版本保存在系列目录，草稿与试渲染文件放在项目的 `temp/skills-hub/offices/` 下。重装技能会保留系列记录和成品。

## 0.1.69 — 2026-12-15

- 新增 [tools-gitea](docs/usage/tools.md#操作-gitea)，可单装到项目，按 Git 远端或链接管理 Issue、PR、Release 和附件，并按当前实例接口操作 Actions、组织及其他资源。

## 0.1.68 — 2026-12-15

- 新增[应用 IP 分流剧本](skills/system/system-clash-proxy-config/playbook/app-ip-routing.md)，用于排查微信等应用的图片、文件发送超时。Verge 生成器可通过 `cnTcpApps` 显式限定 Windows 程序路径、国内 IP 和 TCP 端口。默认不增加例外，重新生成前需将已确认的本机例外写入策略。
- 生成摘要计入复合直连规则，并提示未原样保留的输入进程规则数量。

## 0.1.67 — 2026-12-14

- [Clash 白名单剧本](skills/system/system-clash-proxy-config/playbook/clash-routing.md)支持从识别订阅到验证分流和恢复。Verge 内联订阅可离线生成扩展脚本与编辑规则，分别选择手动固定或同地区自动切换。通用覆写移除预设网站，仍可继承原订阅具体直连项。

## 0.1.66 — 2026-12-14

- 新增 [offices 文档处理领域](docs/usage/offices.md)。可整组安装，也可按需选择 `offices-docx`、`offices-ocr`、`offices-pdf`、`offices-pptx` 和 `offices-xlsx`。随包提供脚本和模板，来源与许可由项目集中维护，运行依赖需另行准备。

## 0.1.65 — 2026-12-14

- 主动运行 `tools-doctor` 默认升级已有技能、迁移项目资料、修复引用并核对旧路径清理结果。新增 `skills-hub doctor` 和只读 `doctor --dry-run`。
- 旧项目可在主检出运行 `npx --yes @namewta/skills-hub@0.1.65 doctor`。保留自定义技能，按需处理旧 Herdr 入口、Git 工作树和 Windows 链接占位文件。未解决的冲突或缺失链接以退出码 3 报告。

## 0.1.64 — 2026-12-14

- 修复 Windows 短路径与 Git 长路径指向同一工作树时的误判。包含下列 0.1.63 的安装、目录迁移和工具调整。

## 0.1.63 — 2026-12-14（未发布）

- Windows 安装遇到短暂的目录占用会限次重试。旧 Core 断链可备份和恢复，迁移冲突会指出具体路径。
- 工作树与安装备份集中到 `temp/skills-hub/`。新项目只默认忽略这个运行根，保留本机配置保护。
- 停止分发 Herdr TUI。保留 Core、既有 TUI 安装及历史交接资料。

## 0.1.62 — 2026-12-14

- 修复 macOS 临时目录别名导致的剧本和分发验证失败。包含下列 0.1.61 的全部工具改动。

## 0.1.61 — 2026-12-14（未发布）

- 新增 tools 领域。`tools-playbook` 可按项目能力编写、检查和接续 Markdown 场景剧本，跨场景的项目规则可在 `playbooks/common/` 复用，附基于 dev 和 ops 的 Issue 交付与缺陷排查两个示例。
- `tools-doctor` 只读诊断项目资料，按授权补缺、迁移、修复引用和清理旧副本。自动移动仅限已选领域的安全旧目录。
- 两个 Herdr 入口改为 `tools-herdr` 和 `tools-herdr-core`。旧包有定制或主题仍在派发时，先核对差异与交接。

## 0.1.60 — 2026-12-13

- 安装时显示项目上次安装版本，已有四域资料和运行原件分别自动移入 `.agents/skills-hub/` 和 `temp/skills-hub/`。可先用 `--dry-run` 核对清单。同域新旧目录并存时停止，不覆盖资料。建议一起更新已安装的领域。
- Dev 按功能和错误信号逐级导航到项目知识，归档复用项目反思，核对移动后的链接、直接调用方和相关回归。
- Home、运维与系统技能同步使用新根。保留用户入口和本机忽略规则。

## 0.1.59 — 2026-12-12

- Dev 区分规则体检、指令效果对比、能力上限探索和性能测量。只要求查看时保持只读。分诊先找相关范围决定，必要时扩大检索。审查结果在规范和规格两组内分别合并同根因问题并按影响排序。
- Home 查榜和查看热力图优先使用公开数据。核实账号归属并获准归并后才改身份表。展示文字和图片可离线刷新，采集策略变化或贡献明细与日志节点不符时重新激活。切换 Home 或入口更新时重新核对资料。
- 合并 PR、部署和按当前制品恢复服务分别由 `dev-pr`、`ops-deploy`、`ops-recover` 处理。查询时区无需提供订阅，跨平台清理按实际主机选择方法。
- 安装说明补充了 `home-website` 自动选中 `home-project-changelog` 和 `home-route` 的规则，以及保留已有 Home 入口的行为。已有项目按需更新用到的技能并重载宿主。此次更新不改变贡献统计方式或安装器行为。

## 0.1.58 — 2026-12-12

- HomeRepo 首页加入项目介绍、精选卡片、最近更新和贡献者排行，支持本地封面、标志、截图和头像。项目详情保留按采集区间折叠的变更日志，可在任务与对应提交之间跳转。
- 新增全站和单项目贡献榜，按提交次数或新增行数排序。`contributors.json` 可把多个已确认的账号归为一人。个人页按实际提交日显示热力图，可按项目、年份和日期查看记录。
- 已启用网站的用户更新 `home-website` 后，在 Home 根运行 `node .agents/skills/home-website/scripts/activate.mjs --home .` 补采已有日志的贡献明细。首次切换前核对自定义模板。原始身份和私有记录留在 Home。

## 0.1.57 — 2026-12-12

- 新增 `dev-restate`（意图复述）。讲完想法后，可以让 AI 结合整段讨论和最新更正复述目标、结果与限制。明确说“等我确认再做”时，AI 会等你确认。原来用 `dev-intake` 复述的项目可安装这个新入口。`dev-intake` 负责需求简报，`dev-sharpen` 负责改写提示词。
- `dev-review` 对照最终工作区和未跟踪文件，增加公开声明、多预设及技能效果评测。`dev-guardrails` 可以只读审计智能体规则。`dev-pr` 在草稿转为可审前核对正文、授权与审查版本。
- 工单接手带上有效规格和最新更正。领域建模、原型取舍、交接时间和决定替代都有更明确的依据。补充测试替身、日期边界、间接错误和取消协议的检查。
- `zh-archify` 升级到 3.3.5，更新图形布局、代码分析、交付回执及查看器，增加原地并发编辑保护。`zh-modern-web-guidance` 更新检索版本，迁移 Tooltip 并加入骨架屏指南。`zh-dashboard-design` 新增动效和减少动态效果规则。
- 系统检查按实际卷核对空间及可用 inode，清理时保护停用容器的引用。地区设置查询保持只读。部署超时后按主机核对已生效版本与迁移结果。
- `ops-runbook` 内的健康检查示例改用 `SKILL.example.md`，避免被宿主误当作独立技能。已有项目重新安装受影响的技能，再重载宿主目录。

## 0.1.56 — 2026-12-08

- 新增可独立安装的 `dev-breakthrough`。用户点名或提出系统级能力跃升时，Agent 主动调查代码、运行证据和外部先例，在指定或新建的 Change 中交付收益上限、候选路线与验证方案。研究阶段只写文档。

## 0.1.55 — 2026-12-05

- `dev-session-history` 新增 Antigravity CLI（agy）原生会话历史定位和只读读取规则，补齐工作区归属核验、双 transcript 及 checkpoint 截断边界；Claude Code、Codex、Pi 的规则保持不变。

## 0.1.54 — 2026-12-04

- 修复交互安装器搜索后方向键无法选择领域或技能的问题。现在可直接输入英文字母搜索，按 ↓ 进入第一条匹配结果并用空格勾选，或从第一条按 ↑ 返回搜索框继续编辑。往返时保留关键词和已选技能。

## 0.1.53 — 2026-12-04

- `dev-ui-design` 新增细节精修入口，将去模板感、保持结构精修和参考图审美请求落实到具体症状、最小修改与同条件复验。现有品牌、组件与极简预设的适用优先级保持一致。
- 补充中文与混排换行、数字单位、文字层级、操作主次、分组留白、嵌套圆角和表面边界的判断方法，说明适用条件及反例。
- 随技能分发八组原创离线对照案例，包含双向同步状态、长短内容、窄屏、暗色、文字放大、键盘、错误恢复与加载反馈。
- 增加安装后案例的真实浏览器回归检查，并保留独立新旧技能试用、审阅及修正依据；可见操作名称与异步焦点处理纳入细节复验。

## 0.1.52 — 2026-12-03

- Home 的跨项目变更和项目详情改按日志采集区间展示。一次多仓采集共用执行时间，旧日志按已保存的截止日归组。
- 区间明细依次显示任务数、代码新增和删除行数及五类任务。Git 提交量集中在页面顶部汇总，任务列表继续支持折叠和组合筛选。
- 首页移除提交趋势图，突出累计提交、代码增删和任务统计。浏览器标签页使用 HomeRepo 图标，离线打开时可见。

## 0.1.51 — 2026-12-03

- Home 项目可指定首选名称。仓库登记、子模块和分仓日志按稳定 ID 共用名称，支持项目路由、原始日志查询和网站搜索。重名时返回候选。
- 项目站支持目录和月度明细展示已声明的 Git 子模块，以及显式选入的独立日志。首页在同一坐标轴对比各项目的月度 Git 提交，明细逐项显示任务类别。

- `dev-statechart` 可在同一入口实跑 TLC 模型和 Lean 4 定理。新增中文引理图、可选证明树、公理与未证路径报告，并支持固定 Lean 事实回放。
- 开发技能新增双宿主产物一致性审查、验证基线归属、CLI/API 文档站审计、按父项查可认领子票、绑定版本的实施审查和键盘焦点可见性走查。

- `system-clash-proxy-config` 合并原代理、TUN 出口和系统配置技能，新增订阅专属 JS 覆写、可编辑直连白名单、节点过滤、三平台停机保护及按次启动的域名助手。移除 AI 分流和编码客户端配置教程。

- 独立中文 Archify 升至 3.3.4。代码分析能找回较早任务的原始快照，并标记无法确认归属的比较。讲解页默认在用户接受提议后生成。
- 独立中文 Modern Web Guidance 更新至 1.0.3 对应的指南集，新增自定义模型推理、数据并行计算和大型场景渲染三份 WebGPU 指南。应用指南的改动在交付摘要中用一行注明来源。

## 0.1.50 — 2026-12-02

- 项目日志统一保存为 `website/changelogs/<repo-id>.json`。每仓一个文件保存历史区间、成功游标、分类、最小任务和 Git 依据，可单独续写。旧版 Markdown 与游标可一次性核对迁入。
- 激活 `home-website` 会检查所选项目的 Git 增量，调用日志技能补齐证据并构建网站。已有数据可直接离线刷新。新站可自定名称，默认使用 HomeRepo。
- 首页以项目提交趋势和五类任务总数呈现全站进展。跨项目时间线与项目详情默认收起任务，月份和项目的分类与提交数保持可见。展开后逐行显示任务正文，筛选可直接定位命中项。

## 0.1.49 — 2026-12-02

- 项目 Git 日志按可独立验收的任务保存模块、类别、完成日期及证据，可按原 Git 区间重新细化历史。任务数与区间提交数分别统计。
- 静态站的项目卡片直接显示任务量和仓库累计提交。项目详情及跨项目时间线按月列出全部任务，可用项目、月份、类别和关键词筛选。公开 JSON 同步提供逐项日期、模块和月度统计。

## 0.1.48 — 2026-12-02

- 新增 `home-website` 静态项目站，展示有成功日志的登记项目。时间线按观测窗口汇集各仓日志，项目目录按仓查看历史区间。
- 总览、窗口、项目页和公开 JSON 提供变更总数、区间提交数及分类统计。日志统计表可选填 `新增` 列，旧日志的新增独立数显示为「未单列」。
- 站点启用后，登记和项目日志任务在保存一批内容后刷新一次。构建结果可双击 `dist/index.html` 离线浏览，也可通过 HTTP 预览或部署到静态托管。

## 0.1.47 — 2026-12-01

- `home-project-changelog` 的标题显示完整日期区间。首次全历史从 Git 根提交日期开始，续写从上次成功观测日开始。
- 项目日志按类别逐行记录变更切片，表格显示本区间的变更总数、分类条数及提交数。已有日志游标可直接接续。

## 0.1.46 — 2026-12-01

- 新增 `home-project-changelog`。按登记项目的 Git 提交区间续写 Home 日志，展示日期、分类和四项统计。独立的 `changelogs/state.json` 保存各项目成功节点，支持跨会话接续和中断恢复。
- 支持首次全历史、指定起点、只建基线及只读查看。Home 导航和 doctor 增加项目日志入口与诊断。

## 0.1.45 — 2026-12-01

- `home-setup` 登记项目时记录当前检出分支。换机前可用 `refresh-branches.mjs` 批量预览和更新登记，无须联络远端或切换分支。
- 新机按记录的分支恢复缺失项目，不切换已有 checkout。若主远端没有记录的分支，报告受阻，不回退到默认分支；旧登记未设置分支时保留默认行为。

## 0.1.44 — 2026-12-01

- `system-herdr` 和 `system-herdr-core` 新增 `agy --dangerously-skip-permissions` 默认启动方式，保留 Claude Code、Codex 和 Pi 的原有命令。

## 0.1.43 — 2026-11-30

- `dev-plan` 不再预建验收报告。执行有结果时写同名报告，`dev-verify` 按待验收票据检查，整个 Change 完成后才写根 `evidence.md`。

## 0.1.42 — 2026-11-30

- 将 `dev-deploy` 迁为 `ops-deploy`，环境部署纳入 ops run，现行手册归 ops 项目目录。按需部署执行同时安装 `ops-execute`。
- 已核验主机的运行详情保存在独立档案，`registry/INDEX.md` 提供导航。记录助手支持重建和校验 `runs/INDEX.md`。
- 现有环境按需安装 `ops-deploy` 和 `ops-execute`，更新调用方后移出旧 `dev-deploy`。历史发布记录沿原路径查阅。

## 0.1.41 — 2026-11-29

- `dev-ui-design` 可独立提取项目规范、审计页面、设计或按授权修复。新增极简预设、布局与菜单审查、可打断动效和真实操作验收。确认原型直接复用已有设计产物。

## 0.1.40 — 2026-11-29

- 新增 `system-clash-tun-egress`，用于配置、验收和排查 Linux 上的 Clash TUN 公网防直连，保留内网管理通道和用户的节点选择。
- 补充浏览器失效代理、绑定源地址的路由缺口、非 DNS UDP 和 IPv6 的排查与验收方法。`system-proxy` 在整机出口场景下转介到新技能。

## 0.1.39 — 2026-11-27

- 安装或升级 Home 技能只在入口缺失时创建 `.agents/home/AGENTS.md`。已有旧版导航和自定义入口原样保留，技能照常更新。

## 0.1.38 — 2026-11-27

- `dev-grill` 逐轮保存问题、答复、理由和更正。独立访谈写入 `decisions.md`，地图访谈写回对应问题文件。
- `dev-spec` 将正式行为契约保存到 `spec.md`，支持迁移旧 brief 中的现行规格并更新同一 Change 的引用。brief 继续保存背景和来源。
- `dev-plan` 以 `spec.md` 为依据，交付 `plan.md`、逐张票据和同名初始验收报告，单票也适用。

## 0.1.37 — 2026-11-27

- Dev 与 Home team 由当前主会话按项目约定组织，可独立推进、调用协作者或分阶段交接。已有项目重新初始化 team 时按现行模板生成。
- 更新独立中文 Archify 到 3.3.2，包含代码分析、漂移与 PR 图包。npm 安装时保留两份上游忽略规则文件的原名。
- 将 PR 交付、进展视频和项目技能编写拆为可独立安装的 `dev-pr`、`dev-status-video`、`dev-skill-authoring`。原入口按任务转介，进展报告通过 `dev-recall` 核对跨会话背景。
- 根项目约定明确以忠实复刻成熟方法为起点，按任务归属内化多个来源，并记录必要适配与证据。
- 新增三宿主会话路径指引、跨会话回忆和工作方法复盘入口。开发防错和任务接续沿用同一工作区身份核对方法。
- 更新上游材料快照和中文对照，重新审查 dev、ops 及独立运行包的采用范围。

## 0.1.36 — 2026-11-26

- Home AGENTS 改为明确标记的基础区更新，重装保留区外用户约定和知识指针；精确旧官方模板自动迁移，自定义未标记或损坏/未知标记在预检报告冲突，整次安装零写入。
- `home-knowledge` 维护 AGENTS 格式、渐进式披露和可选合作风格，新增入口迁移与 SOUL 方法。profile/preferences 保持唯一职责，AGENTS/SOUL 不加入主题 CLI 的写入白名单。
- 完整 Home 初始化合并或复用根短入口并保留用户规则；普通安装和局部操作仍保留根。九个 Home 技能明确新会话、压缩、换根及缺入口的读取分支。
- 修复 Home 主入口缺失仍被 doctor 报为健康的问题，补齐异常类型、读取失败、损坏标记、空基础区及合法可选缺省诊断。
- 保留按本次选中 domain 初始化的机制，交互确认显示最终业务领域；补充自定义保留、冲突、回滚和未选领域不变的回归。
- 明确连续 task 复用原会话、未知投递保留占用和部分项目结果；文档区分文件发现、模型执行与真实多项目验证等级。

## 0.1.35 — 2026-11-26

- 九个 Home 技能补全触发场景与职责边界，明确区分派遣与查进度、项目定位与异常诊断、现行知识与历史回顾。
- Home 派遣从已保存的偏好跟随相对链接读取派遣方式与 team，由所选入口负责启动、投递及接续。
- Home 技能统一先读取领域导航。安装任一 Home 技能会建立或补齐 `.agents/home/AGENTS.md`，其中列出登记、知识、历史、关系和任务资料的相对路径。

## 0.1.34 — 2026-11-26

- 只发 `$home-setup` 时先检查 Home 现状，再选择操作范围。完整初始化会确认缺失的默认派遣方式和 team。
- 新增 `git.mjs apply-scope`，可为已有 Home Git 仓库补齐白名单，并按 Home 根仓库的规则准确识别内嵌项目是否仍可见。
- Home team 模板按单个项目标明执行者数量，并说明单项目派遣、多项目并行和会话复用。

## 0.1.33 — 2026-11-26

- `home-setup` 支持建立 Home Git 跟踪范围和从已克隆的 Home 恢复登记项目。正式资料与完整技能本体可随 Home 版本化，项目 checkout 和本机运行资料保持独立。
- Home 历史、知识、任务和回执记录关键观察及接续条件，换机后可直接查询正式正文。

## 0.1.32 — 2026-11-26

- Home 显式初始化独立设置默认派遣方式与 Home team。可关联方式和 team，并为各项目指定负责人使用的 CLI、模型与推理配置。
- 新增 `home-tasks`，按主题保存 Home 直接派发的往返消息、项目占用和验收状态，可重建主题与全局 TSV。
- 已有 Home 更新技能后，可显式调用 `home-setup` 补齐派遣方式和 team，沿用已有的有效选择。

## 0.1.31 — 2026-11-25

- Home 登记 v2 保存完整 remote 名称、有序 URL 和显式 push URL，以指定主 remote 的首 fetch URL 及 Git URL 重写后的实际目标核验身份，并单独报告其他远端漂移。旧 v1 登记继续读取，迁移先核实实际 checkout。
- 共享项目路径新写入统一使用 `./` 或 `../` 的 Home 根相对路径；本机绝对路径继续由 `local.json` 覆盖。登记保存只写 `repos.json`，地图默认输出 Markdown，显式导出才写 `repos.md`。
- 远端 Issue 及其他需求报告先关联或新建 Change，完整正文、可取得的讨论与必要方案附件保存在 `source/` 并跟踪版本。统一 setup、triage、fix 和 Issue 撰写的来源留存方法，补充跨来源身份、读取缺口及重抓更新规则。
- 规格、设计讨论、计划、确认原型和正式结论随 Change 保留；实施测试的临时原件继续放 `temp/dev/`。同步工作流、交接、归档、取证说明与安装导航，按资料用途分类，避免把 JSON 来源或工具生成的正式报告误当临时输出。

- Windows 创建 Claude 技能软链接时遇到 `EPERM`，安装器继续部署技能和初始化项目，列出未创建的链接。以管理员身份打开终端或启用 Windows 开发人员模式后，重跑原命令即可补建链接。
- `dev-setup` 默认只读评估项目与实际执行宿主，环境报告先给包含 Lead 的 Agent 建议总数、重任务及内部 worker、worktree 保留量和可新增量，再提供有效资源、负载样本与计算依据。
- 区分当前观测、已验证运行规模、资源估算、建议并发与运行时硬限制；补齐缺少成本样本时的最小补测、有界校准、联合预算、嵌套并发及压力恢复。保留会话复用、同一权威记录与按需环境核对，不恢复初始化前置流程。

## 0.1.30 — 2026-11-25

- 新增八个 `home-*` 技能，覆盖 Home Repo 初始化、项目登记与定位、用户配置、分层协作、关系维护、长期知识、历史接续、联合验证和结构诊断。用户选择 CLI、模型与派遣方法，各项目保持自己的规则和记录。
- Home 资料保存在 `.agents/home/`；登记和 Markdown 为真源，地图及索引可重建。新增登记写前检查、Git 身份核查、候选与现行知识区分、历史事件去重、来源排除与知识更正/遗忘方法。
- 通用安装器为所有本次选中技能建立 `.claude/skills/<name>` 到同仓 `.agents/skills/<name>` 的目录符号链接。补链、更新、冲突预检和异常回滚进入同一安装事务；用户已有 Claude 内容及其他项目保持原样。
- 新双入口安装需要目录符号链接能力。Windows 使用真实 `dir` symlink，权限不足时明确失败并回滚；不会改用 junction 或复制第二份内容。仅安装 Home 时只建立领域导航与本机路径覆盖的默认忽略规则。

## 0.1.29 — 2026-11-24

- 删除其他 dev 技能入口、参考、帮助和模板中对 `dev-setup` 的全部提及。需要环境信息时，直接复用 `.agents/dev/context/environment.md` 或已有记录中有效的内容；缺失或过期时按当前执行主机与实际任务核对。
- 取消模板中隐含的环境初始化和建档前置，保留共享资源预留、容量不足排队、独立判断与覆盖，以及已完成工作树的回收。同步现行指南，核对新安装、从上一版升级及重复安装的实际文件。

## 0.1.28 — 2026-11-24

- 删除 `dev-setup` 之外开发技能中的团队/模型配置提示、配置转介、默认继承和通用模型选择说明；用户指定的文件直接作为任务上下文，阶段方法只保留各自职责。
- 清理报告来源初始化中的预设角色模型字段，以及帮助页、工作流文档和安装器资料导航中的对应文字。保留环境资源准入、独立上下文、候选覆盖和盲评要求。

## 0.1.27 — 2026-11-24

- `dev-setup` 按实际执行主机与用户指定远端核对项目运行要求、有效 CPU/内存/磁盘和容器配额，分别给出 Agent、重任务与保留 worktree 的容量依据。缺少关键观测时保留未知，容量不足可为零。
- 计划、实施、并行、审查、验证和交接等 dev 方法共用资源预算，派发前预留、变化后复测，计入嵌套 Agent、内部 worker、共享存储与集成工作树；资源不足时按批推进。
- 沿用现有 worktree 清理入口，补齐本任务会话与进程的身份核对、有序停止和实际空间复测。已合并不覆盖活动会话、手工锁、未保存成果及用户保留要求。
- 可选团队配置按主题存放于 `.agents/dev/context/team/<team_name>.md`，未命名时按 topic 生成。仅在用户明确引用时使用，不设置项目默认，不在 dev 阶段自动读取或初始化模型规则，也不自动迁移目标项目历史文件。
- 补充环境使用指南、官方机制研究与来源适配记录，保持技能方法唯一归属和包内资源规范。

## 0.1.26 — 2026-11-23

- `system-herdr-core` 将 Agent 终端名称及角色模板统一为 `<cli>-<topic>`，例如 `codex-error-review`；同主题多个 worker 使用序号区分。
- 角色模板避开 `claude`、`codex`、`pi` 等实际程序名，降低模板同名导致启动命令参数被误解析的风险。保留三种 CLI 既有启动和权限参数。

## 0.1.25 — 2026-11-23

- dev 和 system 的运行原件统一放目标项目根 `temp/dev/`、`temp/system/`。安装任一 dev 或 system 技能会补根 `.gitignore` 的 `/temp/`，不创建附件目录，也不迁移旧资料。
- `tasks/` 的每份 `.md` 在同一 Change 的 `evidences/` 中对应一份大小写完全相同的报告。未验证标明状态，失败与复验更新原文件，整体验收结束后才写 Change 根 `evidence.md`。`dev-verify` 提供只读目录检查；Herdr 回执不再重复持久验收正文。
- TLC 包装器、状态图和 SVG 渲染命令要求显式输出路径，不再默认写到模型或图表旁。

## 0.1.24 — 2026-11-23

- 新增 `dev-issue`，将想法、新功能、Bug、性能优化和重构诉求整理成可直接认领的 GitHub Issue，支持创建、完善正文、追加评论和仅交付草稿。补齐按类型取证、任务与验收、并发更新复核及发布后回读。
- 开发入口、帮助和文档区分 Issue 撰写维护、报告分诊与本地实施计划。已有规格和票据继续在原处维护，远端正文提供带来源版本的完整发布内容。

## 0.1.23 — 2026-11-23

- 交互安装启动时先显示当前版本号。npm 最新版本查询最多等待 3 秒，失败或超时会提示「未检测到最新版本号」并进入技能选择。只有检测到新版时才询问是否立即更新。

## 0.1.22 — 2026-11-23

- `dev-plan` 先保存一票一文件的 Markdown 实施票，再生成含直接依赖、共享上下文与整合验收的 `plan.md`。单票规划也交付两个文件。`dev-build` 按实际前置产物接续就绪票据。

- `ops-inventory` 支持以用户指定的别名登记主机，例如 `registry/01.md`，后续会话可直接按别名查找。项目部署流程可按明确约定将实际登录资料同步到本地 `env.md`，普通运维和发布记录仍只保留引用。

- `system-herdr-core` 将 agent 启动、终端操作和文件协作集中到 `SKILL.md`，并明确 Claude Code、Codex 的必带启动参数及 Pi 的原生交互启动方式。

## 0.1.21 — 2026-11-20

- 新增 `dev-worktree` 与 `dev-merge-conflict`，提供按需检出、逐个双亲合并回直接父分支、冲突验证及回收。安装任一 dev 技能时补齐 `/.agents/dev/worktree/` 忽略规则。
- Herdr Core 与 TUI 默认在 Markdown 报告中记录验收，按需将原始附件放入 `.agents/system/ignore/` 下与任务对应的目录。安装任一 system 技能会自动补齐项目的 Git 忽略规则。

## 0.1.20 — 2026-11-20

- `system-herdr` 和 `system-herdr-core` 在验收后主动回收本次创建、已无待办且无需复用的临时 worker。使用文件协作时，关闭前核对当前主题清单中的 `done` 状态。

## 0.1.19 — 2026-11-19

- `dev-plan` 和 `dev-program` 在已保存的计划中标出中断后的接续位置。切片计划分别核对开工和联验的前提，并从每个切片反查本次范围。

## 0.1.18 — 2026-11-19

- npm 安装的交互入口会检查最新稳定版，支持立即更新或仅跳过本次启动。

## 0.1.17 — 2026-11-19

- 交互安装使用可展开的领域文件树，每页最多显示 20 个技能，并预选当前项目已安装的技能。用 Tab 展开或收拢领域，空格勾选，`/` 搜索。

## 0.1.16 — 2026-11-18

- `dev-setup` 支持在现有角色配置中保存命名协作规则组、指定项目默认或仅为当次任务覆盖。任务图按产物依赖推进，实际分工沿用项目与工具的选择。

- 新增 `dev-program`，可把多个已有 Change 编成 Goal 批次或从清单直接推进至整体验收。持续项目协作方法迁入 `dev-parallel`，独立与堆叠 PR 队列方法迁入 `dev-deploy`。

- 重整项目文档。安装与使用、开发协作、运行运维、项目参考和仓库维护现在从文档总导航进入。
- 新增 `system-herdr-core`，提供 `hc` 的 agent 启动命令、终端操作和按需使用的 task/report 协作模板。

## 0.1.15 — 2026-11-17

- 新增独立中文技能 `zh-dashboard-design`，完整对应 Otabek Abdiraimov 的 Dashboard Design 2.1.0：入口与十份参考涵盖 KPI、图表、热力图、目标卡片、响应式布局、Web 与 SwiftUI 的截图 QA。
- 建立固定提交的 11 份原文与中文底稿、逐文件 Git blob 和 SHA-256 映射；保留 React/TypeScript、Tailwind、SwiftUI、CSS 代码块与作者署名规则，并集中登记 MIT 许可。
- 新技能可通过 CLI/TUI 单独选取或与其他领域技能混选，不改动已有 dev 方法职责和安装器。

## 0.1.14 — 2026-11-17

- 保留现有 dev 技能与 ID，明确需求整理、决策访谈、行为规格和请求改写的触发边界，完整实施简报归 `dev-spec`。
- 同一任务沿用权威行为契约、已有决定及有效证据，按真实缺口调用其他技能，避免重复访谈、竞争记录和无效重验。
- 展开 `dev-deploy` 的代码/PR 交付与环境部署分支，以及 `dev-personalize` 的通用技能编写与偏好提炼分支，同步帮助、路由与中文展示。
- 修正无 spec 文件时的需求审查、诊断假设数量、按需注释审查及结构化防错条件，清理跨技能旧指代。
- 统一 TLA+/TLC 与 JavaScript 模型交接、状态不变量与时序属性的区别，并用 `dev-formal-verify-<area>` 区分新建形式验证包与应用验证包。

## 0.1.13 — 2026-11-17

- 整理项目介绍、安装入口和文档导航，将长期使用说明与具体执行记录分开。
- 上游中文技能保留与原版一一对应的正文、结构、命令和资源，移除额外的翻译声明与适配说明，继续使用 `zh-` 安装名。
- 第三方来源、贡献者归属和许可说明集中到根目录 `THIRD_PARTY_NOTICES.md`，保留适用法律原文。

## 0.1.12 — 2026-11-17

- 新增 `dev-prototype`，将完整需求转为沿用项目风格的交互 HTML，记录用户对具体版本和范围的确认，供实施与验收对照。
- 将四份探索原型方法从 `dev-build` 迁入 `dev-prototype`，接通规格、设计、计划、实施、审查、验证、交接与归档。已有项目可更新整个 dev 分组完成迁移。
- 提供中文交互示例、走查模板、源码证据引用方法和只读 Node 内容指纹工具，区分浏览器自检、用户确认与生产能力验证。
- npm 上传成功后只读等待公开版本，核对完整性后完成 Release，等待期间不重复上传同一版本。
- Windows 状态图回放采用更宽的有限超时，并提供失败用例和耗时信息。

## 0.1.11 — 2026-11-17

- 新增 `upstream-skills/`，提供可独立安装的 `zh-archify`、`zh-modern-web-guidance` 和 `zh-chrome-extensions`，随包携带完整运行资源。
- CLI 和 TUI 统一发现两个运行根。上游独立技能支持原名与中文搜索、分页、混选、预览、备份和失败恢复，安装后仍位于 `.agents/skills/`。
- 完善来源、中文对照与运行包的逐文件映射。材料同步不自动覆盖运行版，也不自动推进运行核对依据。
- 新增独立 ops 领域，提供统一入口以及清点、执行、巡检、诊断、维护、恢复、历史和运行手册方法，支持多项目、多服务器及共享服务。
- 新增 Markdown 运维记录助手，支持主子 run、不可覆盖步骤、冲突检测和记录交接。运维资料独立保存，部署发布继续使用项目自身流程。

## 0.1.10 — 2026-11-16

- 新增独立 `dev-handoff`，支持保存开发现场、交接下一会话、接续工作和明确暂停。
- 交接模板补充下一步重点、建议技能、验证依据、决定理由和恢复入口。保存记录不自动暂停，也不自动启动另一代理。
- 将交接资源从 `dev-workflow` 迁入 `dev-handoff`，同步调用者和安装迁移说明。

## 0.1.9 — 2026-11-13

- 完善材料库的逐文件映射与同步，区分来源快照和运行技能的采用依据。
- 更新 `system-herdr` 的基础 CLI、默认启动方式、任务与报告文件通信方法及模板。
- 修复 macOS 临时目录下的资料同步路径识别问题。

## 0.1.8 — 2026-11-11

- 完善 `dev-plan` 的独立任务交接，补齐来源、背景、约束、前置产物和可观察验收，小任务仍可使用简短计划。
- 增加规格覆盖、明确交付数量和共享接口语义的核对，按实际风险说明验证、恢复与停止条件。
- 保留完整切片方法、轻量任务模板和多阶段结构，补充正反例，明确推荐方案与用户决定的区别。

## 0.1.7 — 2026-11-09

- 同名技能有差异时默认先备份再完整替换，不再要求 `--replace`。交互和显式参数安装行为一致，相同内容保持不变。
- 预览仍不写入文件，未选技能和业务记录保持原样；`--replace` 继续作为兼容参数接受。

## 0.1.6 — 2026-11-09

- 安装器自动更新固定位置的领域 `AGENTS.md`，内容相同时不重写，根项目指令和业务记录保持原样。
- 修正目录模板中的相对链接，包括知识、上下文和深层归档导航。
- 安装失败时恢复旧模板与已切换的技能。

## 0.1.5 — 2026-11-09

- 安装 dev 技能时补齐开发根及分区导航，安装 system 技能时补齐系统根说明；业务目录与记录按需创建。
- 重复安装可补齐缺失导航，已有说明保留。目录初始化与技能安装共用锁和失败恢复，预览不写入文件。
- 活跃需求按日期和主题命名，归档时再按结果与主目标分类。迁移保留内容并修复引用，旧历史不自动搬迁。

## 0.1.4 — 2026-11-08

- 整理 dev 领域的方法归属，将重复方法、模板和执行工具收拢到各自负责的技能，保留完整步骤和独特补充。
- 帮助技能负责导航，工作流负责编排，其他技能按任务相互调用。安装器继续按选择安装，不自动安装兄弟依赖。
- 修正资源迁移后的入口、链接、工具路径和阶段交接。

## 0.1.3 — 2026-11-08

- 改善树形选择的目录层级、绿色焦点和勾选样式，按中文与 emoji 显示宽度排版，当前技能的用途单独显示。
- 改为领域内固定分页，↑/↓ 页内移动，←/→ 整页切换，分组行保持可见，显示页码和选中数。
- 搜索和翻页保留选择，支持整组选中后排除个别技能。

## 0.1.2 — 2026-11-08

- 将领域、单项和全部安装合并为一棵可搜索的选择树，支持整组选择、跨组混选、排除子项和部分选中状态。
- 搜索支持领域、技能名、中文用途、非连续缩写和多关键词。更换关键词保留选择，分组操作包含搜索隐藏项。
- 选择结果进入同一安装计划，保留确认、预览、备份与失败恢复。

## 0.1.1 — 2026-11-08

- 修复交互入口启动时提前退出及 `unsettled top-level await` 警告。
- 安装器不再创建或修改项目的 `.agents/skills-hub-licenses/`，已有目录保留，法律原文继续随仓库和 npm 包分发。

## 0.1.0 — 2026-11-08

- 新增中文交互 CLI，无参数运行 `skills-hub` 即可选择技能、确认安装和预览，原有命令行参数继续可用。
- npm 自动安装交互界面依赖，带显式参数的源码安装器仍可离线运行。
- 新增 `system-herdr`，提供终端协作技能、本地启动示例和操作边界。

## 0.0.8 — 2026-11-08

- 通过 `@namewta/skills-hub` 提供独立中文技能和完整参考资源。
- 延续按领域保存资料的约定，开发使用 `.agents/dev/`，系统使用 `.agents/system/<host>/`，技能统一安装到 `.agents/skills/`。

## 0.0.7 — 2026-11-07

- 统一领域资料位置与配套模板，新增领域使用 `.agents/<domain>/`，运行技能仍位于 `.agents/skills/`。
- 提供旧 `.agents/wtadev/` 资料的迁移约定，保留原有记录。

## 0.0.3（未发布的候选版本）— 2026-11-07

- 将开发资料调整为 `.agents/dev/`，系统主机资料调整为 `.agents/system/<host>/`，其他领域使用 `.agents/<domain>/`。
- 同步技能入口、参考与模板，提供旧记录的安全迁移指南。

## 0.0.1 — 2026-11-07

- 发布 `@namewta/skills-hub` 的首个正式 npm 版本，各领域使用 `.agents/<domain>/` 保存项目资料。
- 技能继续安装到 `.agents/skills/`，开发资料使用 `.agents/dev/`，系统维护资料使用 `.agents/system/<host>/`。
- 提供旧 `.agents/wtadev/` 资料的安全迁移约定，安装不自动搬迁或删除业务内容。
- 保留旧 `skills-wta` 包的发布历史，新 scoped 包使用独立版本标签。

## 0.0.2（未发布的更名准备）— 2026-11-07

- 项目更名为 `skills-hub`，npm 包名改为 `@namewta/skills-hub`，命令名改为 `skills-hub`。
- 技能继续安装到 `.agents/skills/`，当时的项目资料仍保存在 `.agents/wtadev/`。
- 新安装使用 `skills-hub` 命名的备份目录，兼容旧包的更新、备份和并发锁。
- 保留旧包 `skills-wta@0.0.1` 及其发布历史。

## skills-wta@0.0.1（历史版本）— 2026-11-07

- 首次提供中文开发与系统维护技能，随包携带完整参考、模板和工具。
- 提供 Node.js 安装器，按领域或技能选择，安装到当前项目的 `.agents/skills/`。
- 统一使用 JavaScript 执行工具，项目知识、需求、部署和归档保存在 `.agents/wtadev/`。
- 区分需求来源、问题追踪器、仓库路由与触发方式，监控按宿主实际能力启用。
- 提供 npm 分发和 GitHub Release 发布入口。
