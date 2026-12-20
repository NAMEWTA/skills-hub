# 03 公开资料查证与判断演练

2026-12-20 按[研究票](../tasks/03-research.md)实施[运行指南](../../../../../../../skills/skills-hub-upstream/references/research.md)。实际回查了下列原文。用已有[精简候选 A02](../sample/guide.md#a02)做只读推演，未改 PDF 包、运行模型对照或同步材料。

## 一处需要按版本修正的判断

打开 [Codex 旧技能地址](https://developers.openai.com/codex/skills/)后，沿迁移提示直读 [Build skills](https://learn.chatgpt.com/docs/build-skills)。定稿前回查同一节。官方说明 Codex CLI 0.175.0 的默认初始列表含描述，从 0.176.0 起默认只列名称和位置。本机 `codex --version` 返回 0.179.0，未检查本机实际发送的提示。不能从[早期文章](https://developers.openai.com/blog/rethinking-skills-and-prompts-for-gpt-6-astra)推断精简描述能直接减少当前 CLI 的初始开销。

| 证据与范围 | 如何影响本仓判断 |
| --- | --- |
| [Agent Skills 规范](https://agentskills.io/specification)要求描述，[Claude Code](https://code.claude.com/docs/en/skills)把描述列为推荐字段。 | 本仓保留描述。核对 Claude 触发时查看关键用途能否在截断前读到。 |
| [Gemini CLI](https://geminicli.com/docs/cli/skills/)说明发现阶段会读名称和描述。[GEMINI.md](https://geminicli.com/docs/cli/gemini-md/)和 [Codex 项目指令](https://learn.chatgpt.com/docs/agent-configuration/agents-md)各有作用范围。 | 按宿主核对实际可见信息及任务入口。单个任务的详细步骤留在技能包中。 |
| [GitHub Copilot](https://docs.github.com/en/copilot/concepts/customizations/agent-skills)列出不同使用界面的目录支持。[Microsoft VS Code](https://code.visualstudio.com/docs/agent-customization/agent-skills)区分安装、发现与实际选用。 | 点名能执行和自然请求能选中分别验收。 |
| [SkillsBench v1](https://arxiv.org/abs/2602.12670v1) 摘要写 86 个任务，[v4](https://arxiv.org/html/2602.12670v4) 在 2026-06-14 修订后写 87 个。[SkillEval v2](https://arxiv.org/html/2608.06891v2) 在 2026-10-12 修订，讨论单项评测的局限及使用模型生成样本的偏差。 | 引用同版条件与结论。分别检查多种请求，保留失败个案。这些论文没有测量本仓两种描述的效果。 |

网页工具无法读取 GitHub 提交历史页。改用 GitHub 公开 API 查询文件提交，再读固定版本原文。核对了 [OpenAI 的精简建议](https://github.com/openai/skills/blob/4ab6e0fd99c6667163bc34173e3ed3a3fed75ebc/skills/.system/skill-creator/SKILL.md#L28-L34)、[Anthropic 的相近反例](https://github.com/anthropics/skills/blob/b0cbd3df1533b396d281a6886d5132f623393a9c/skills/skill-creator/SKILL.md#L356)、[Google 的按需加载](https://github.com/google-gemini/gemini-cli/blob/778da08ee1ec3c3cee2e77014af7fcfa33a915ec/docs/cli/skills.md#L69)和 [Microsoft 的项目指令模板位置](https://github.com/microsoft/skills/blob/c5f7f69e0405e3ea3716c580ef6fc2d49324c092/README.md#L539)。论文专用检索返回 403，改用公开网页检索 `SKILL.md`、`routing`、`evaluation`，再读 arXiv 修订记录与正文。只提交公开关键词和公开仓库路径。

## 走查结果与限制

- “只把 PDF 第二页转正。”当前 [PDF 入口](../../../../../../../../skills/offices/offices-pdf/SKILL.md)的“高级操作”覆盖旋转。A02 用“调整页面”概括，存在低频任务误选风险。为该项保留“旋转”一词或等宿主对照结果后再决定。
- “只核对同名工作簿的公式，别动 PDF。”目标是[表格入口](../../../../../../../../skills/offices/offices-xlsx/SKILL.md)的“公式与重算”。即使提到 PDF，也不应更改它。两项均为静态路由核对。
- 模拟所有联网渠道不可用。保留旧文档日期，写明目标版本待查。仍可核对两份本地入口及预期请求，暂停依赖最新宿主行为的判断。未切断系统网络。
