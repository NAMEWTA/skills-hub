# 41 个开发技能的去向

直接变动的来源文件中，10 份已有 dev 运行映射，涉及 6 个负责包。新加入的 Lean 工具、实验性文档站方法和独立中文包内的改进还提供了可选的开发方法。下表同时检查两类证据，防止把“上游仓库更新了”误读为“所有技能都要改”。[逐来源核对](source/upstream-delta.md) · [现行方法归属](../../../../../../../docs/development/method-ownership.md)

## 建议与理由

下表记录形成方案时对 41 个包的取舍。实施后，9 项已有 dev 映射前移，31 项首次采用，另 1 项 ADR 格式保留原复核版本。[采用结果与依据](evidences/11-routing.md)

**先补两种容易得出错误结论的检查。** DeepSeek 在代码审查和推送前检查里新增了对 SDK 与桌面 `standard` 模型上下文的对照，明确要先构建再测试，对有意差异给理由，收敛后删除例外。本仓已检查跨边界消费者、真实入口和证据时效，但这三步仍需实施者自行拼合。另一个问题来自 Archify 3.3.4。在隔离安装中，同一循环任务可以找回相隔两次重跑的原始基线。提供无法证实归属的旧报告时，命令仍可成功退出，回执却是 `inconclusive`。建议分别归入审查与验证，各自使用自己的失败实例。[DeepSeek 审查](../../../../../../../materials/deepseek-harness/upstream/dsh-code-review/SKILL.md) · [推送前条件](../../../../../../../materials/deepseek-harness/upstream/dsh-pre-push-checks/SKILL.md) · [Archify 验证方法](../../../../../../../upstream-skills/zh-archify/modules/code-analysis/docs/USAGE.md) · [本次实测](evidences/02-independent-zh.md)

**让文档站审计成为写作技能的一条明确路径。** 现有 Diátaxis 用来选择文档类型。Matt 新增的 `in-progress/perfect-docs` 还可以检验公共导出改名后，文档构建能否发现过期条目、失效锚点和不再能编译的示例。保留它的学习依赖排序、单一事实出处、每种模式一份快速入门和五类检查。手写还是生成参考页、公开 URL 的稳定期以及是否接入 CI 取决于目标项目。这个来源仍标为实验。先在 `dev-writing` 内通过一个双入口库验证，不单独增加安装名。[实验目录](../../../../../../../materials/mattpocock-skills/upstream/in-progress/README.md) · [完整方法](../../../../../../../materials/mattpocock-skills/zh/in-progress/perfect-docs/SKILL.md) · [现有写作规则](../../../../../../../skills/dev/dev-writing/references/technical-writing.md)

**将 Lean 定理审计接入现有 `dev-statechart`。** pstack 的第一个位置参数已能分辨 TLA+ 模型和 Lean 定理文件。本仓可以保留一个安装名、一条命令和一套完整输出的发布逻辑，同时让 `.tla` 和 `.lean` 各自拥有判定、图例和报告。先实现可信定理的实际审计，再从同一份事实绘图。只做 TLC 的项目沿用原来的本地工具准备方式。两种工具的职责、先前独立安装方案的得失及逐项验收已写入[专项设计](design.md)。[上游命令和输出](../../../../../../../materials/pstack/upstream/claude-code/skills/statechart/SKILL.md) · [当前入口](../../../../../../../skills/dev/dev-statechart/SKILL.md)

**工单和实现交接只改发生差异的步骤。** 本地早已有票据、真实阻塞、授权与审查基线。可选父项补上可读标题，GitHub 查询限定到该父项。已获提交授权的实施可先固定实现提交，审查修正另作提交。只读审查保留工作区证据。上游 ADR 新版要求删除旧决定，本仓的旧决定有替代指针、知识索引和归档引用，保留它们有实用价值。评估已完成，未来只在落实取舍后调整材料采用栏。[父事项格式](../../../../../../../materials/mattpocock-skills/zh/engineering/to-tickets/SKILL.md) · [GitHub 查询](../../../../../../../materials/mattpocock-skills/zh/engineering/setup-matt-pocock-skills/issue-tracker-github.md) · [实施顺序](../../../../../../../materials/mattpocock-skills/zh/engineering/implement/SKILL.md) · [上游 ADR](../../../../../../../materials/mattpocock-skills/zh/engineering/domain-modeling/ADR-FORMAT.md) · [本仓决定格式](../../../../../../../skills/dev/dev-archive/references/decision-format.md)

**Web 的通用增量集中在用户能实际看到的焦点。** 本仓已经写明菜单、键盘、焦点归还和触摸行为。非模态浮层完全遮挡仍持有焦点的控件，单查 `activeElement` 会漏报。设备端 AI 的可用性、模型下载、WebGPU 的上传和读回成本、设备丢失、WebMCP 就绪与超时各有不同前提，适合被采用的项目写入验证配方。保留中文指南的 API 与平台知识原件，避免让每个 Web 项目承担 GPU 或 AI 专项检查。[焦点与遮挡](../../../../../../../materials/modern-web-guidance/zh/modern-web-guidance/guides/ui-components/dialog.md) · [数据并行取舍](../../../../../../../materials/modern-web-guidance/zh/modern-web-guidance/guides/performance/data-parallel-computation.md) · [现有交互审查](../../../../../../../skills/dev/dev-ui-design/references/interaction-review.md)

## 完整入口清单

相同去向的技能合在一行。每个现有包在表内出现一次。未变来源以固定树比较为依据。表中的“保留”表示本轮增量没有给出拆分或重写该职责的理由。

| 现有技能 | 处置 | 影响与归属 | 对应实施票 |
| --- | --- | --- | --- |
| [dev-review](../../../../../../../skills/dev/dev-review/SKILL.md) | 优先补入 | 双端已承诺的模型上下文、声明式例外和已收敛例外。继续沿用当前跨边界审查。 | [03](tasks/03-host-parity.md) |
| [dev-verify](../../../../../../../skills/dev/dev-verify/SKILL.md) | 优先细化 | 仓库、任务及捕获配置必须能够相互归属才出比较结论。沿用现有每次运行独立目录及同名报告。 | [04](tasks/04-comparable-evidence.md) |
| [dev-writing](../../../../../../../skills/dev/dev-writing/SKILL.md) | 按任务细化 | 在库文档站分支加入可执行的公开接口、链接和示例审计。普通 FAQ、README、PR 文案继续走现有写作方法。 | [05](tasks/05-library-docs.md) |
| [dev-plan](../../../../../../../skills/dev/dev-plan/SKILL.md)、[dev-issue](../../../../../../../skills/dev/dev-issue/SKILL.md) | 调整交接 | 本地规划负责可选父项及直接依赖，GitHub 方法负责只读查询规则、平台回退与发布后的实际编号。 | [06](tasks/06-parent-tickets.md) |
| [dev-build](../../../../../../../skills/dev/dev-build/SKILL.md) | 调整审查时点 | 让实施者交出可辨认的审查版本，按已有授权选用提交或工作区差异，追加修复可追溯。 | [07](tasks/07-review-revision.md) |
| [dev-formal-verify](../../../../../../../skills/dev/dev-formal-verify/SKILL.md)、[dev-statechart](../../../../../../../skills/dev/dev-statechart/SKILL.md) | 扩展既有入口 | 前者负责属性、工具选择及 JS 模型。后者按输入分别处理 TLC 状态与反例、Lean 定理与证明图。 | [08](tasks/08-lean-audit.md)、[09](tasks/09-lean-charts.md) |
| [dev-ui-design](../../../../../../../skills/dev/dev-ui-design/SKILL.md) | 细化验证 | 现有菜单和浮层键盘走查可补上非模态遮挡与复合控件首次焦点，给修复提供明确失败场景。 | [10](tasks/10-visible-focus.md) |
| [dev-help](../../../../../../../skills/dev/dev-help/SKILL.md)、[dev-workflow](../../../../../../../skills/dev/dev-workflow/SKILL.md) | 更新发现入口 | 在功能可运行后更新验证指南、能力表和交接。帮助举例，编排指向唯一负责者。 | [11](tasks/11-routing.md) |
| [dev-pr](../../../../../../../skills/dev/dev-pr/SKILL.md) | 局部引用 | 已有 base/head、堆叠父分支与检查回执。仅在比较质量门禁的 PR 场景引用验证方的归属判断。 | [04](tasks/04-comparable-evidence.md) |
| [dev-archive](../../../../../../../skills/dev/dev-archive/SKILL.md) | 保留现有替代链 | Matt 的 ADR 新做法主张删除旧记录。本仓归档和入链依赖稳定的替代说明，继续采用现行决定格式。 | — |
| [dev-architecture](../../../../../../../skills/dev/dev-architecture/SKILL.md)、[dev-why](../../../../../../../skills/dev/dev-why/SKILL.md) | 保留 | 架构取舍与历史理由已有各自的负责者。记录被替代原因已有 ADR 出口，不另建历史数据库。 | — |
| [dev-benchmark](../../../../../../../skills/dev/dev-benchmark/SKILL.md) | 作为项目实例 | WebGPU 三指南提供负载、读回和设备丢失的具体分支。已有基准方法可承接按设备和真实负载的比较。 | — |
| [dev-prototype](../../../../../../../skills/dev/dev-prototype/SKILL.md) | 保留 | 已有按版本和范围确认体验的交付。Archify 的讲解页和浏览器指南均不能替代用户确认。 | — |
| [dev-debug](../../../../../../../skills/dev/dev-debug/SKILL.md)、[dev-tdd](../../../../../../../skills/dev/dev-tdd/SKILL.md)、[dev-guardrails](../../../../../../../skills/dev/dev-guardrails/SKILL.md) | 保留 | 调试、测试先行与结构性防错按真实故障选择。双端例外失效可作回归输入，只在审查方法维护完整规则。 | — |
| [dev-learn](../../../../../../../skills/dev/dev-learn/SKILL.md)、[dev-skill-authoring](../../../../../../../skills/dev/dev-skill-authoring/SKILL.md) | 保留 | 解释项目机制和编写技能已有明确交付。库文档站审计由写作方负责。 | — |
| [dev-intake](../../../../../../../skills/dev/dev-intake/SKILL.md)、[dev-grill](../../../../../../../skills/dev/dev-grill/SKILL.md)、[dev-spec](../../../../../../../skills/dev/dev-spec/SKILL.md)、[dev-sharpen](../../../../../../../skills/dev/dev-sharpen/SKILL.md) | 保留 | 材料整理、访谈、契约和请求改写已分工。父工单展示与可认领取决于出票和平台对象。 | — |
| [dev-issue-setup](../../../../../../../skills/dev/dev-issue-setup/SKILL.md)、[dev-issue-triage](../../../../../../../skills/dev/dev-issue-triage/SKILL.md)、[dev-issue-fix](../../../../../../../skills/dev/dev-issue-fix/SKILL.md) | 保留 | 单个父事项的子票查询不改变报告接入、查重或可信 UI 修复的前提。 | — |
| [dev-worktree](../../../../../../../skills/dev/dev-worktree/SKILL.md)、[dev-merge-conflict](../../../../../../../skills/dev/dev-merge-conflict/SKILL.md)、[dev-program](../../../../../../../skills/dev/dev-program/SKILL.md)、[dev-parallel](../../../../../../../skills/dev/dev-parallel/SKILL.md) | 保留 | 审查版本与父工单信息均能通过现有工作树、合并、批次和并行交接传递。 | — |
| [dev-handoff](../../../../../../../skills/dev/dev-handoff/SKILL.md)、[dev-recall](../../../../../../../skills/dev/dev-recall/SKILL.md)、[dev-session-history](../../../../../../../skills/dev/dev-session-history/SKILL.md)、[dev-reflect](../../../../../../../skills/dev/dev-reflect/SKILL.md)、[dev-personalize](../../../../../../../skills/dev/dev-personalize/SKILL.md) | 保留 | 近期记录、会话身份、复盘和偏好与此次改变的源文件用途不同。继续使用既有接续入口。 | — |
| [dev-status](../../../../../../../skills/dev/dev-status/SKILL.md)、[dev-status-video](../../../../../../../skills/dev/dev-status-video/SKILL.md)、[dev-setup](https://github.com/NAMEWTA/skills-hub/blob/2516f9b2f4b122de3b058b1eda1a60cda9fdaff5/skills/dev/dev-setup/SKILL.md) | 保留 | 讲解页偏好属于独立工具，文字与视频已有独立交付。按项目核对 Lean、浏览器或 GPU 的实际环境即可。 | — |

## 资源与映射

完整方法只在负责包内维护。各调用方传入对象、版本和所需结果。pstack 的 `statechart/SKILL.md`、启动器、worker、渲染说明及后来实际采用的 Lean 方法统一归 `dev-statechart`。外部提取器只关联真实使用它的工具定位或说明，捕获夹具按材料用途登记。11 票以正式文件和实跑结果为依据更新映射。Google 与 Archify 的独立包保留各自完整原件，dev 从这些案例提炼判断。维护时记录采用理由、证据或继续沿用旧依据的原因。[逐文件规则](../../../../../../../materials/README.md) · [开发方法归属](../../../../../../../docs/development/method-ownership.md)
