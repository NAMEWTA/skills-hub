# 模型升级时该查什么

2026-12-22 查阅官方指南和 GitHub 固定版本。这里区分产品行为、团队经验和社区工具。未安装外部工具，未执行来源仓库的代码。

## OpenAI 的两个不同问题

[Eric Provencher 的模型升级建议，2026-09-11](https://developers.openai.com/blog/rethinking-skills-and-prompts-for-gpt-6-astra)提醒维护者重查旧模型的过度引导、过宽的技能描述和不分任务的必读清单。文章针对特定模型，且提醒团队共用的技能可能有多个读者。能删一条旧约定，需要先知道它修正过什么、还有谁用它、新环境下省去它是否仍能完成任务。只知道模型更新了，仍缺后两项证据。

[OpenAI 的工程实践，2026-02-11](https://openai.com/index/harness-engineering/)把项目入口缩成短索引，文档保存在仓库内，链接和结构由检查器约束，定期核对真实代码与文档。[Vercel 的 Next.js 16 试验](https://vercel.com/blog/agents-md-outperforms-skills-in-our-agent-evals)给出另一个理由。模型不熟悉新 API 时，常驻的压缩文档索引取得 100% 通过率，提示显式选用技能的一组为 79%。该结果限于其任务和当时的实现。删目录树前先看有没有“改 X 要查 Y，否则会违反 Z”这样的信息。两类材料的适用边界见[实证研究](empirical.md)。

## 怎样分辨文件存在、加载和执行

| 要查的事实 | 产品依据 | 对本次设计的影响 |
| --- | --- | --- |
| 从哪个目录启动，哪些说明能进入上下文 | [Codex 的 AGENTS.md 发现顺序](https://learn.chatgpt.com/docs/agent-configuration/agents-md)按层选取。项目从根走到工作目录，每层至多一个，优先 `AGENTS.override.md`，再查常规文件和配置的备用名。项目文档默认合计上限 32 KiB。 | 记录启动位置、覆盖关系、可能截断的区域。根目录和子目录分别试，不能把全仓所有同名文件相加当作一次请求开销。 |
| 模型看到了技能名，还是读过方法 | [Codex 技能发现](https://learn.chatgpt.com/docs/build-skills)指出，CLI 从 0.176.0 开始初始列表默认只有名称和位置，配置可改。选中后才读正文。 | 分开查名称可见、自然请求选中、点名调用和参考实际打开。无法观察时给出静态推定。按宿主复核，不能把常驻负担归到所有参考文件。 |
| 一条命令是否会被拒绝 | [Codex Rules](https://learn.chatgpt.com/docs/agent-configuration/rules)标为实验功能。项目 `.codex/rules/` 依赖受信配置层，`prefix_rule` 的拒绝值为 `forbidden`，范围是沙箱外命令决策。规则可声明 `match` 和 `not_match`。 | 可用 `codex execpolicy check` 检查指定规则与命令是否匹配，还需核对实际加载层、执行入口及副作用。匹配成功不能证明其他工具、进程、平台或 Git 合并也受限。 |

[Agent Skills 的编写建议](https://agentskills.io/skill-creation/best-practices)按错误代价决定步骤精度。允许多种解法的任务可留下目标和验收。备份与迁移存在真实先后关系时保留顺序。下游解析的格式也要保留契约。由此推导，审计应逐条判断目的和消费者，不能对 `SKILL.md`、操作手册和常驻指令套同一删减标准。

## 可复用实现和差异

| 固定来源 | 已核实的机制 | 拟采用的部分和边界 |
| --- | --- | --- |
| [Anthropic 的 prompt-audit，c82f95b](https://github.com/anthropics/skills/blob/c82f95bc9d46711013adb11f692bcd915f559ce0/skills/claude-api/shared/prompt-audit.md)，[同包许可](https://github.com/anthropics/skills/blob/c82f95bc9d46711013adb11f692bcd915f559ce0/skills/claude-api/LICENSE.txt) | 先确定目标、实际输入和历史缘由，按具体证据形成定位与拟议差异。无法解释的可疑项留在报告。审计材料作为数据。对有争议的修改用行为比较核对，正式测量另建议选 20 至 30 个真实任务和难例。 | 借鉴来源追查、空差异和低把握不改。其审计本身不跑项目代码。本方案把受权的工程验证单列，排除业务 API 提示的迁移。版本特定的建议不转成所有项目的常驻规则。 |
| [Cursor pstack 的 no-prose，6e5454d](https://github.com/cursor/plugins/blob/6e5454d3122958dd6a90e7299668a37cf2440ec3/harness/pstack/claude-code/skills/no-prose/SKILL.md) | 每条陈述单独归类，替代机制先用真实违规验证。争议残留按预登记标准比较完整、仅领域、最少根指令三组，每组每题三次，核实读取和盲评。 | 本仓已有[采用记录](../../../../../../../../materials/pstack/manifest.tsv)与[中文适配基线](repository.md#现有职责和新增价值)。[原评测入口](../../../../../../../../skills/dev/dev-review/references/eval.md)及其调用方保持原样。按[用户修订](../source/request-02.md)，新工具独立核对事实和前后效果，不迁入该方法，不依赖开发域。 |
| [SilentKnight87 的 prompt-audit，eb5a64d](https://github.com/SilentKnight87/prompt-audit/blob/eb5a64d2f0ea4de59f00b76deb088575392423f7/SKILL.md)及[采集器](https://github.com/SilentKnight87/prompt-audit/blob/eb5a64d2f0ea4de59f00b76deb088575392423f7/scripts/prompt_audit.py) | 区分读者、作者与供应方，脚本产生候选，复查模型和配置的差异、被遮蔽入口与分叉副本。 | 借鉴候选与结论分离。多宿主意见冲突时保留共享约束。默认只处理目标项目，不扫描家目录、会话记录或凭据，不引入其 Python 采集器与配置。 |
| [agnix 的校验范围，4eb6d63](https://github.com/agent-sh/agnix/blob/4eb6d635d4ded667e3abbb40fb48501954d7279a/SPEC.md)及 [OpenAI 的 evaluate-skill，610a632](https://github.com/openai/plugins/blob/610a632ae9a27eca49f7d937fbe60379fd04257b/plugins/plugin-eval/skills/evaluate-skill/SKILL.md) | 前者按宿主文件类型检查配置和导入，后者区分结构、开销估计和实测。 | 复用目标项目已有校验，缺失时只补少量可重复的检查。没有拿工具分数、关键词次数或字节数当作删除标准。 |

## 如何知道改对了

[OpenAI 的技能评测示例，2026-01-22](https://developers.openai.com/blog/eval-skills)用触发和相邻不触发请求、运行记录及产物检查验证结果。[Agent Skills 的评估方法](https://agentskills.io/skill-creation/evaluating-skills)要求判断能指向结果证据。对这次设计有三项影响。

1. 先查本地事实。脚本改名可以通过真实命令定义、工作目录和消费者核对。模型是否仍需特定提示需要独立行为证据。
2. 评估删改时固定新模型、宿主、权限、项目快照和任务，仅改变指令。评估模型升级时另固定原指令。没有旧版本仍可做前一项，不能推断升级的因果效果。
3. 先判违规是否阻止、合法路径是否可用、任务结果和触发是否正确，再比较费用和耗时。未读到候选文本、实验互相污染或缺少运行记录时，保留争议内容。结构验证不能代替宿主运行。

除本仓已采用的 pstack 外，此处是设计调研。实际整合时按[来源规则](../../../../../../../../docs/maintenance/development-constraints.md)核对所选范围、许可和采用方式。引用厂商经验与引入完整第三方技能分开处理。
