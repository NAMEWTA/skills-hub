# 从公开资料提取哪些审查问题

2026-12-20 查阅。下列链接是设计本次方案的依据，也可作为下一轮检索起点。公开网页与 GitHub 默认分支会变化。运行时重新核对原文和版本，记录与上轮的差异。

| 资料 | 可核对的观察 | 本仓要验证的问题 |
| --- | --- | --- |
| [Agent Skills 规范](https://agentskills.io/specification)与[规范仓库](https://github.com/agentskills/agentskills) | 名称和描述负责发现，进入任务后读取正文，再按需加载文件。 | 仅看名称和描述能分辨相邻任务吗？主分支能找到所需参考、脚本和模板吗？ |
| OpenAI 的 [Build skills](https://learn.chatgpt.com/docs/build-skills)、[Codex 项目指令](https://learn.chatgpt.com/docs/agent-configuration/agents-md)和 [skill-creator](https://github.com/openai/skills/blob/main/skills/.system/skill-creator/SKILL.md) | 项目指令按目录生效。技能的发现、正文和附属资源各有读取时机。 | 项目通用约束是否重复抄进每个包？从不同目录进入时，必要条件是否仍可见？ |
| OpenAI 的[技能与提示调整](https://developers.openai.com/blog/rethinking-skills-and-prompts-for-gpt-6-astra)（2026-09-11）和[技能评测实践](https://developers.openai.com/blog/eval-skills)（2026-01-22） | 描述过宽、多个描述相互竞争、常驻说明冗长都值得复查。可以从真实任务和执行轨迹设计对照。 | 比较单装与全量安装时的自然触发。删一段前先确认它是否承载权限、失败恢复或项目特有经验。文章针对的模型经验需要在目标宿主复验。 |
| [Claude Code 技能](https://code.claude.com/docs/en/skills)、[Anthropic 编写实践](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/best-practices)与 [skill-creator](https://github.com/anthropics/skills/blob/main/skills/skill-creator/SKILL.md) | 用具体用途帮助选择。用相似但目标不同的请求检验误触发，围绕已知缺口比较基线。 | “只分诊”会误入修复吗？先给最小改写和反例，实际仍混淆时再讨论拆包。 |
| Google 的 [Gemini CLI 技能](https://geminicli.com/docs/cli/skills/)、[GEMINI.md](https://geminicli.com/docs/cli/gemini-md/)及[仓库文档](https://github.com/google-gemini/gemini-cli/blob/main/docs/cli/skills.md) | 工作区上下文与按需激活的技能有不同的加载方式。 | 哪些规则每次进仓都需要？哪些只在筛查来源、翻译或应用前才用到？ |
| GitHub Copilot 的[技能支持](https://docs.github.com/en/copilot/concepts/customizations/agent-skills)和[自定义指令](https://docs.github.com/en/copilot/concepts/prompting-and-context/custom-instructions) | 不同使用界面支持的路径和配置可能不同。 | 报告中逐个列出核实的宿主、目录和安装方式，避免用一端可见推断其他端都能发现。 |
| Microsoft 的 [VS Code 技能文档](https://code.visualstudio.com/docs/agent-customization/agent-skills)和 [microsoft/skills](https://github.com/microsoft/skills) | 前者说明资源如何加载。后者提供 SDK 工作流的技能和项目指令样例。 | 脚本被哪个分支引用？改名后，模板、示例和参数是否仍指向同一工具？特定 SDK 写法只作案例。 |

## 运行时如何保持资料有效

1. 每轮开始查规范、产品文档、GitHub 源文件与更新记录，核对上次使用的 URL 是否迁移。论文按[研究示例](studies.md)核对修订版，再检索新文章和研究。记录检索日期、检索范围与不可访问项。
2. 每个有争议的判断带着具体问题回查。例如要抽走一段常驻规则，先查目标宿主如何发现参考，再验证从实际入口能否到达。对照本仓真实任务保留特殊限制。
3. 交付前复查会改变结论的关键版本。GitHub 给出提交、文件和章节，网页记产品、版本或访问日期，论文记版本、实验条件和局限。留存结论、不同意见、采用理由、未采用理由及可复现请求，避免复制大段外部正文。
4. 按问题使用证据。格式看公开规范，本地可接受的格式看仓库约定，加载行为看相应宿主的文档和实测，方法质量看代表性任务。公开实践与论文用于提出假设。若无法核实，标成待查，继续处理独立项目。

同一份资料可以支持多个意见。将依据放在本轮 Change 的 `research/`，意见表只引用对应条目。公开检索不上传本地未公开材料。未经选择的仓库只作为参考，不加入 `materials/`。
