# 技能选择、计划接续与执行证据

2026-12-20 17:50 至 17:53（台北）重新检索。以[本次启动记录](../source/request.md)为本地基线。首次正式运行，回查当前规范、文档、工程文章和 2026 年 10 月以来的相关预印本。查验 GitHub 公开仓库默认分支当时的提交与对应原文，以下提交用作研究定位，材料同步版本另见[本轮范围](../scope.md)。

## Discovery

**修正跨宿主的绝对表述。** [技能机制](../../../../../../../../skills/dev/dev-writing/references/skill-format.md)把描述视为永久加载，并假定模型能调用的技能也一定能由用户点名。[面向 Agent 的文档写作](../../../../../../../../skills/dev/dev-writing/references/agent-writing.md)也把描述计入每轮开销。建议改为“用名称和描述表达任务范围。核对目标宿主及版本实际展示的字段，分别验证自动选择、点名调用和正文读取。按实际加载的内容估算开销。”

| 实际查证 | 本仓适用范围 |
| --- | --- |
| [Agent Skills 规范](https://agentskills.io/specification)与[固定原文](https://github.com/agentskills/agentskills/blob/83021e2be457a9b6679148719c1f6074f0ad975e/docs/specification.mdx#L27-L28)要求名称和描述。 | 保留本仓两个必需字段。宿主支持的可选控制项按适用环境说明。 |
| [OpenAI 技能文档](https://learn.chatgpt.com/docs/build-skills)说明 Codex CLI 自 0.176.0 起默认初始列表仅含名称和位置。定稿前已再次核对。[AGENTS.md](https://learn.chatgpt.com/docs/agent-configuration/agents-md)按工作目录加载。 | 本机 `codex --version` 为 0.179.0。未读取模型收到的初始列表。不能直接套用[早期文章](https://developers.openai.com/blog/rethinking-skills-and-prompts-for-gpt-6-astra)中的描述开销假设。 |
| [Claude Code](https://code.claude.com/docs/en/skills) 的 `user-invocable` 与 `disable-model-invocation` 分别控制用户和模型调用。[项目指令](https://code.claude.com/docs/en/memory)受配置和同目录文件影响。 | 定稿前复核 `user-invocable: false` 可保留模型调用。不能由可见目录推定两条路径都可用。 |
| [Gemini CLI](https://geminicli.com/docs/cli/skills/)和[固定文档](https://github.com/google-gemini/gemini-cli/blob/84cf74b131c2fce9c57d6f7aa7fff2602149b146/docs/cli/skills.md#L69)说明发现时加载名称与描述。[GEMINI.md](https://geminicli.com/docs/cli/gemini-md/)可配置上下文文件名。 | 在这一类环境保留区分相邻任务的词。核对项目指令是否实际加载。 |
| GitHub Copilot 的[技能支持](https://docs.github.com/en/copilot/concepts/customizations/agent-skills)和[项目指令](https://docs.github.com/en/copilot/concepts/prompting-and-context/custom-instructions)依使用界面而异。[VS Code](https://code.visualstudio.com/docs/agent-customization/agent-skills)建议单独验证自动选择。 | [GitHub 社区集合](https://github.com/github/awesome-copilot/blob/ccf3a00b8ff9e1f885aa0b6d6599d04ec11d226b/README.md#L4)和 [Microsoft 模板](https://github.com/microsoft/skills/blob/a50fc3f32c922763fef923d8ce4623fd5badbf73/README.md#L539)只能作为案例。 |

## Plan

[OpenAI 的工程实践](https://openai.com/index/harness-engineering/)在复杂计划中保存进度和决策。[现行规划记录](../../../../../../../../skills/dev/dev-plan/references/local-work-records.md)已有接续方法。建议保留，并在接手历史计划时明确复核目标、当前源码、依赖产物与尚未覆盖的验收。旧任务与本轮任务相同，沿用原票和有效结果。新的升级批次独立建档，历史意见按当前证据重新判断。

验证“继续上次同步”应找到原批次，核查已应用版本并只恢复未完组。“重新做一轮”则创建独立批次，保留前轮决定。旧计划中仅有预期结果时不得标成已通过。

## Outcome

[Anthropic 的评测方法](https://www.anthropic.com/research/demystifying-evals-for-ai-agents)区分交互记录与环境中的最终结果。[本仓验证技能](../../../../../../../../skills/dev/dev-verify/SKILL.md)已要求核实真实产物。建议在执行交接中明确记录目标环境、执行动作、回读结果和未覆盖项。前次[隔离演练](../../feature_2026-12-20-skills-hub-upgrade/evidence.md)支持工具可运行的判断，正式更新以本轮父子清单、实际文件、固定版本和复验结果为准。给出“预览成功但应用冲突”的记录时，预期报告冲突及仍生效的旧版本。

## PDF

[PDF 入口](../../../../../../../../skills/offices/offices-pdf/SKILL.md)重复列出多项操作。[OpenAI 编写参考](https://github.com/openai/skills/blob/49f948faa9258a0c61caceaf225e179651397431/skills/.system/skill-creator/SKILL.md#L28-L34)提倡精简。[Anthropic 编写参考](https://github.com/anthropics/skills/blob/c82f95bc9d46711013adb11f692bcd915f559ce0/skills/skill-creator/SKILL.md#L184-L186)建议保留改前版本作对照。对[历史改写候选](../../feature_2026-12-20-skills-hub-upgrade/sample/guide.md#a02)补回低频词，建议试用以下描述。

> 处理 PDF。用于文字与表格提取、扫描件识别准备、拆分合并、抽页重排、旋转裁边、水印与加密、表单填写、报告与封面生成、文档重排和逐页视觉检查。

按[OpenAI 评测示例](https://developers.openai.com/blog/eval-skills)增加相近反例。单装和全量安装分别比较“转正 PDF 第二页并裁白边”“填表后检查分页”和“只查同名工作簿公式，别动 PDF”。前两项分别可达高级操作、表单与视觉检查。末项应选[表格方法](../../../../../../../../skills/offices/offices-xlsx/SKILL.md)且不改 PDF。只完成正文走查，未做不同宿主的触发与产物对照。若低频请求丢失，保留原提示。

## Studies

用 `SKILL.md`、`AGENTS.md`、`skill revisions`、`routing` 和 `evaluation` 查找研究，核对 arXiv 版本及正文。以下为预印本观察，未在本仓复现。

- [Evaluating AGENTS.md v3](https://arxiv.org/html/2602.11988v3)（09-29）的 Python 仓库任务中，常驻说明增加成本，效果不能仅由长度解释。保留本仓特有的来源隔离与权限边界。
- [Agent Skill Evolution v1](https://arxiv.org/html/2610.04832v1)（10-04）分别衡量修订后是否采用要求的动作及最终正确性。测试改动时分开检查实际操作和实际产物。
- [One Skill Too Many v2](https://arxiv.org/html/2610.11647v2)（10-13）在 312 对相似技能中观察到任务表面成功仍可能丢失特有约束。合并前记录每项独有保护，测试单装与并装。
- [What Makes an Agent Skill Effective? v1](https://arxiv.org/html/2612.12725v1)（12-08）逐节移除流程、示例、验证或恢复提示。主要实验每组仅 12 个任务，难以按通过率给章节排序。精简时先保留能改变执行结果的步骤与恢复条件。
