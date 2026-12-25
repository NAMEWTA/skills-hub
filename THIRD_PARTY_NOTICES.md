# 第三方来源与许可

本文集中说明 skills-hub 采用的第三方内容、中文翻译与本地适配，以及对应许可。项目原创内容采用 [MIT](LICENSE)；被收录内容继续适用原作者的版权和许可。感谢下列项目的作者与贡献者。

[licenses/](licenses/) 保存适用许可、NOTICE 和归属声明的原文，随源码仓库和 npm 包分发。所选上游树自带的法律文件也保留在原路径，维持文件对应关系；本文不替代这些法律原文。安装器只复制所选技能及其包内资源，不另建项目级许可目录。单独再次分发技能或材料时，应一并提供适用的许可和归属信息。

## 已收录来源

来源仓库、跟踪分支和固定提交以[材料父清单](materials/manifest.tsv)为准；下表的项目清单记录逐文件原件、中文对照和实际采用路径。存在中文对照不代表该文件已经进入运行技能。

| 来源与权利人 | 收录范围与主要用途 | 许可原文与映射 |
| --- | --- | --- |
| [janestreet/agent_skills](https://github.com/janestreet/agent_skills)，Jane Street Group, LLC | `socratic-tutor` 中文对照与目标学习适配，保留诊断、逐题追问、独立检查和综合评估 | [MIT](licenses/janestreet-agent-skills-MIT.txt) · [清单](materials/janestreet-tutor/manifest.tsv) |
| [cursor/plugins — pstack](https://github.com/cursor/plugins/tree/main/harness/pstack)，Lauren Tan | `harness/pstack`；开发方法、会话接续和安全暂停。既有 issue 自动化适配仍保留较早版本方法。 | [MIT](licenses/pstack-MIT.txt)；[清单](materials/pstack/manifest.tsv) |
| [mattpocock/skills](https://github.com/mattpocock/skills)，Matt Pocock | `skills`；需求、架构、实施、诊断、审查、写作、原型和开发交接方法。 | [MIT](licenses/mattpocock-skills-MIT.txt)；[清单](materials/mattpocock-skills/manifest.tsv) |
| [deepseek-ai/deepseek-harness](https://github.com/deepseek-ai/deepseek-harness)，DeepSeek | `.agents/skills`；知识、归档、写作、UI 对齐与间距及笔记实例。未收录 Host、vendor 或仓库根声明中的 npm/Python 依赖实现。 | [MIT](licenses/deepseek-harness-MIT.txt)；[清单](materials/deepseek-harness/manifest.tsv) |
| [elayadesign/ai-design-skills](https://github.com/elayadesign/ai-design-skills)，Elaya | `skills`；设计方法与资料。设计材料内嵌的 Leon / leonxlnx 授权另行保留。 | [MIT](licenses/ai-design-skills-MIT.txt)、[taste-skill MIT](licenses/taste-skill-MIT.txt)；[清单](materials/ai-design-skills/manifest.tsv) |
| [NAMEWTA/Speculo](https://github.com/NAMEWTA/Speculo)，wta 及其列出的第三方作者 | 整仓被动快照、中文对照及按需采用的方法；嵌套内容适用下方单独列出的许可。 | [MIT](licenses/Speculo-MIT.txt)、[上游完整声明](licenses/Speculo-THIRD-PARTY-NOTICES.txt)；[清单](materials/speculo/manifest.tsv) |
| [herdrdev/herdr](https://github.com/herdrdev/herdr)，Herdr 贡献者 | `skills/herdr`；已退役的 `tools-herdr` 的终端控制方法。未收录 Herdr 程序或 vendor 树。 | [Apache 2.0](licenses/herdr-Apache-2.0.txt)；[清单](materials/herdr/manifest.tsv) |
| [herdrdev/herdr-core](https://github.com/herdrdev/herdr-core)，Herdr Core 贡献者 | `skills/herdr-core`；`tools-herdr-core` 的中文入口与手册读取方式。 | [Apache 2.0](licenses/herdr-Apache-2.0.txt)；[清单](materials/herdr-core/manifest.tsv) |
| [anthropics/oncall-kit](https://github.com/anthropics/oncall-kit)，Anthropic 及贡献者 | `skills/triage`、`templates`、`eval`；分别用于事故调查、经验手册和回放评估方法。 | [Apache 2.0](licenses/oncall-kit/LICENSE)；[调查](materials/oncall-triage/manifest.tsv)、[模板](materials/oncall-templates/manifest.tsv)、[回放](materials/oncall-replay/manifest.tsv)清单 |
| [openai/skills — Sentry](https://github.com/openai/skills/tree/main/skills/.curated/sentry)，OpenAI 及贡献者 | `skills/.curated/sentry`；只读错误观测、范围核对与脱敏方法用于 `ops-inspect`。 | [Apache 2.0](licenses/openai-sentry-Apache-2.0.txt)；[清单](materials/openai-sentry/manifest.tsv) |
| [HumanLayer](https://github.com/humanlayer/humanlayer) / [Dex Horthy](https://github.com/dexhorthy)，QueryTale, Inc. d/b/a HumanLayer | 既有 PR 视觉说明中的 show-me 方法；已作中文翻译和流程适配。NOTICE 中列出的其他程序组件未因此一并收录。 | [Apache 2.0](licenses/humanlayer-Apache-2.0.txt)、[NOTICE](licenses/humanlayer-NOTICE.txt) |
| [abdiraimov-otabek/dashboard-design-skill](https://github.com/abdiraimov-otabek/dashboard-design-skill)，Otabek Abdiraimov | `skills/dashboard-design/` 完整目录及中文对照。独立运行包 `zh-dashboard-design` 的采用版本见下表。 | [MIT](licenses/dashboard-design-skill-MIT.txt)、[清单](materials/dashboard-design-skill/manifest.tsv) |
| [HKUDS/nanobot](https://github.com/HKUDS/nanobot)，Xubin Ren 与 nanobot 贡献者 | `nanobot/skills/memory` 的完整短技能及中文底稿；采用按需读取、来源边界、已确认长期知识、读后更新、修复引用和历史检索方法。 | [MIT](licenses/nanobot-MIT.txt)；[清单](materials/nanobot-memory/manifest.tsv) |
| [anthropics/skills](https://github.com/anthropics/skills) | [DOCX](materials/anthropic-docx/manifest.tsv)、[PDF](materials/anthropic-pdf/manifest.tsv)、[PPTX](materials/anthropic-pptx/manifest.tsv)、[XLSX](materials/anthropic-xlsx/manifest.tsv) | [Apache-2.0](licenses/anthropic-skills-Apache-2.0.txt) |
| [MiniMax-AI/skills](https://github.com/MiniMax-AI/skills) | [PDF](materials/minimax-pdf/manifest.tsv)、[XLSX](materials/minimax-xlsx/manifest.tsv) | [MIT](licenses/minimax-skills-MIT.txt) |
| [openai/skills](https://github.com/openai/skills) | [PDF](materials/openai-pdf/manifest.tsv) | [Apache-2.0](licenses/openai-pdf-Apache-2.0.txt) |
| [docling-project/docling](https://github.com/docling-project/docling) | [Docling](materials/docling/manifest.tsv) | [MIT](licenses/docling-MIT.txt) |
| [zai-org/GLM-skills](https://github.com/zai-org/GLM-skills) | [GLM-OCR](materials/glm-ocr/manifest.tsv) | [Apache-2.0](licenses/glm-ocr-Apache-2.0.txt) |
| [Arnav Puri / designskills](https://github.com/ArnavPuri/designskills) | [海报设计](materials/designskills-poster-design/manifest.tsv)、[信息图](materials/designskills-infographic/manifest.tsv) | [MIT](licenses/designskills-MIT.txt) |

### 办公文档技能

[父清单](materials/manifest.tsv)记录上表十一个来源目录的仓库和固定提交。各子清单列出文件、原始 Git blob 和运行路径。Anthropic 与 OpenAI 的许可取自各技能目录内的 LICENSE.txt，MiniMax、Docling、DesignSkills 与 GLM-skills 的许可取自对应仓库根 LICENSE。许可原文集中放在项目根 licenses 目录。

Skills Hub 将操作说明翻译并整合到六个 offices 入口和任务参考中，调整工具路径、命令行提示、跨技能调用及运行环境说明。Word 和演示文稿采用 Anthropic 的编辑与校验工具。PDF 整合 Anthropic 的基础操作、MiniMax 的排版方法和 OpenAI 的视觉检查及图标。表格结合 Anthropic 的公式重算和 MiniMax 的 OOXML 编辑。OCR 使用 Docling 结构化解析和 GLM 云识别，页码范围另参考[固定版 MaaS 客户端](https://github.com/zai-org/GLM-OCR/blob/0288f96bb9e78cb439883eaa725eeae90bd177c5/glmocr/maas_client.py)。

海报将 DesignSkills 的两份方法译为中文，改用项目内系列知识和本地静态排版，根据用户要求调用可选插画能力。配套模板、PNG 导出与检查工具由本仓编写。

### 整合内容的修改范围

#### 双宿主审查、复验与交付方法

- `dev-review` 采用 DeepSeek 的[审查方法](https://github.com/deepseek-ai/deepseek-harness/blob/9e7a0955611d0ce6ad198b8b750cbb90ee1d120b/.agents/skills/dsh-code-review/SKILL.md)、[公开内容检查](https://github.com/deepseek-ai/deepseek-harness/blob/9e7a0955611d0ce6ad198b8b750cbb90ee1d120b/.agents/skills/dsh-public-content-check/SKILL.md)及[预设对照](https://github.com/deepseek-ai/deepseek-harness/blob/9e7a0955611d0ce6ad198b8b750cbb90ee1d120b/.agents/skills/dsh-pre-push-checks/SKILL.md)。`dev-pr` 采用[公开影响和测试披露](https://github.com/deepseek-ai/deepseek-harness/blob/9e7a0955611d0ce6ad198b8b750cbb90ee1d120b/.agents/skills/dsh-pr-description/SKILL.md)，`dev-archive` 对照[归档与历史判断](https://github.com/deepseek-ai/deepseek-harness/blob/9e7a0955611d0ce6ad198b8b750cbb90ee1d120b/.agents/skills/dsh-archive-agent-notes/SKILL.md)，`dev-debug` 与 `dev-verify` 分别采用错误例外核对与日期用例方法。项目命令、专用配置及例外标记只在适用时使用。[MIT](licenses/deepseek-harness-MIT.txt)
- `dev-guardrails` 与 `dev-review` 分别整合 pstack 的[指令精简](https://github.com/cursor/plugins/blob/04a5bf5f4f06732e9802b35828ba074a2c94676c/harness/pstack/claude-code/skills/no-prose/SKILL.md)和[评测](https://github.com/cursor/plugins/blob/04a5bf5f4f06732e9802b35828ba074a2c94676c/harness/pstack/claude-code/skills/poteto-mode/playbooks/eval.md)。保留分组、消融与反例，按授权和实际工具选择执行与裁判，不绑定模型。[MIT](licenses/pstack-MIT.txt)
- 采用 Matt Pocock [6634aff 的工程方法](https://github.com/mattpocock/skills/tree/6634aff3416b6cd9cc6ac825ab68349096ff35eb/skills/engineering)与[生产力方法](https://github.com/mattpocock/skills/tree/6634aff3416b6cd9cc6ac825ab68349096ff35eb/skills/productivity)。在本项目的规格、工单、提交与授权范围内整合工作区两轴审查、领域建模、交接、原型、测试替身及草稿复核。Home 继续按[协调方法 ea](https://github.com/mattpocock/skills/blob/6634aff3416b6cd9cc6ac825ab68349096ff35eb/skills/in-progress/ea/SKILL.md)保留用户决定权。领域用语参见 Martin Fowler 的[限界上下文](https://martinfowler.com/bliki/BoundedContext.html)。[MIT](licenses/mattpocock-skills-MIT.txt)
- `dev-writing` 采用 Matt Pocock 的[实验性库文档站方法](https://github.com/mattpocock/skills/tree/fe3b143d813e0d9f0b22531e4e4c5f239745d643/skills/in-progress/perfect-docs)。保留学习图、每种入口的快速入门、手工文风审查及五项检查；生成参考核对实际签名和人工说明，URL 稳定期及是否接入 CI 依目标项目约定。[MIT](licenses/mattpocock-skills-MIT.txt)
- `dev-plan` 采用 Matt 的[父项标题与引用](https://github.com/mattpocock/skills/blob/fe3b143d813e0d9f0b22531e4e4c5f239745d643/skills/engineering/to-tickets/SKILL.md)。`dev-issue` 采用[父项内可认领项查询](https://github.com/mattpocock/skills/blob/fe3b143d813e0d9f0b22531e4e4c5f239745d643/skills/engineering/setup-matt-pocock-skills/issue-tracker-github.md)的范围、次序、筛选和后备读法，单独处理缺失依赖和写入授权。`dev-build` 采用[固定实现提交并追加修正](https://github.com/mattpocock/skills/blob/fe3b143d813e0d9f0b22531e4e4c5f239745d643/skills/engineering/implement/SKILL.md)，以已有授权和项目流程为准，同时支持只审工作区的请求。[MIT](licenses/mattpocock-skills-MIT.txt)
- `dev-archive` 核对 Matt 的[ADR 替代方法](https://github.com/mattpocock/skills/blob/6634aff3416b6cd9cc6ac825ab68349096ff35eb/skills/engineering/domain-modeling/ADR-FORMAT.md)，对部分替代及无 Git 环境保留可引用的旧理由、例外和后继关系。[MIT](licenses/mattpocock-skills-MIT.txt)
- `dev-verify` 参考固定版 Archify 的[验证上下文](https://github.com/tt-a1i/archify/blob/3dccf81688933b5a019b2487c806ccf2c54e840b/archify/modules/code-analysis/lib/verification-context.mjs)与[复查实现](https://github.com/tt-a1i/archify/blob/3dccf81688933b5a019b2487c806ccf2c54e840b/archify/modules/code-analysis/lib/verification.mjs)，将原任务归属、配置、基线和观察结论纳入通用复验。`dev-pr` 按已固定的 PR base/head 引用该证据。Archify 的独立中文包继续使用原有运行映射及许可条款。[Archify 许可](#archify)
- `dev-ui-design` 的可见焦点方法参考 Google 的[非模态浮层](https://github.com/GoogleChrome/modern-web-guidance/blob/9eb7c2884b645e85d6da1731fcaa96f5146f01a6/skills/modern-web-guidance/guides/ui-components/dialog.md)与[初始滚动目标](https://github.com/GoogleChrome/modern-web-guidance/blob/9eb7c2884b645e85d6da1731fcaa96f5146f01a6/skills/modern-web-guidance/guides/ui-behaviors/scroll-target-on-load.md)。实际按键、焦点与可见位置的取证沿用 `dev-verify`。两份源指南仍按独立中文包逐文件映射。[CC-BY 4.0](licenses/modern-web-guidance/CC-BY-4.0.txt)
- `dev-statechart` 将 pstack 固定提交 [`2c2c4f1991c216e7e861971c072ce52c1fb5a8e0`](https://github.com/cursor/plugins/tree/2c2c4f1991c216e7e861971c072ce52c1fb5a8e0/harness/pstack/claude-code/skills/statechart) 的 Lean 事实处理、审计和两种图移植到现有 Node.js 命令，保留 TLC 模式。本地由 Lean/Lake 版本核验、隔离执行和已校验的外部 `Extract.lean` 提供真实事实；提取组件的固定来源和摘要见[运行说明](skills/dev/dev-statechart/references/runtime.md#lean-工具)。固定测试数据留在材料，用于捕获回放。实跑与捕获回放分别记录。[MIT](licenses/pstack-MIT.txt)

自有领域的运行内容在完整方法基础上作中文翻译，并调整技能名称、项目路径、宿主能力与职责归属。来源语境保存在 `materials/`，本地差异记录在子清单的 `adaptation` 字段。

- `dev-program` 的批次推进方法参考 Speculo 的目标计划与接续，跨 Change 交付点和 Goal 文本按本项目记录方式组织。pstack 的持续项目协调由 `dev-parallel` 承接，独立与堆叠 PR 队列由 `dev-pr` 承接。
- `dev-plan` 采用 Matt Pocock 的 [to-tickets](https://github.com/mattpocock/skills/blob/4ae2317ddb22b046e26455e4f9c9b3aaaf62212d/skills/engineering/to-tickets/SKILL.md) 垂直切片和显式阻塞方法，以及 Speculo 的 [实施切片与 Tickets](https://github.com/NAMEWTA/Speculo/blob/994a64427a6784053dd092a86713870062cfde2f/template/workflows/specdev/specdev-t-tickets/SKILL.md) 中的原型引用、覆盖检查、独立接手与进展记录约定。本项目的实施规划先保存本地票据，再汇总 DAG，外部事项可按授权链接到共享版本。
- Dev 的三项持久化入口采用 Matt Pocock 的 [本地 Markdown 跟踪约定](https://github.com/mattpocock/skills/blob/6f7f7831a625f040a8e06a0e7954826b87ce775a/skills/engineering/setup-matt-pocock-skills/issue-tracker-local.md)、[grill-with-docs](https://github.com/mattpocock/skills/blob/6f7f7831a625f040a8e06a0e7954826b87ce775a/skills/engineering/grill-with-docs/SKILL.md) 与 pstack 的 [追加决策轨迹](https://github.com/cursor/plugins/blob/b7b93c36be9bcc36a74db438e0fd385d660bc559/harness/pstack/claude-code/skills/show-me-your-work/SKILL.md) 和 [多阶段规划](https://github.com/cursor/plugins/blob/b7b93c36be9bcc36a74db438e0fd385d660bc559/harness/pstack/claude-code/skills/poteto-mode/playbooks/multi-phase-plan.md)。项目沿用 Change 目录，独立访谈追加 `decisions.md`，正式规格保存 `spec.md`，正式规划保存 `plan.md` 和票据，执行时按实际结果写同名报告。
- `dev-build` 保留 Matt Pocock 的任务图实施方法，工作树创建、组合验证与集成转由 `dev-worktree` 承接。pstack 的工作树与额外磁盘清理方法及只读审计工具归 `dev-worktree`。本项目采用独立集成树生成双亲提交，并按 Git 的索引状态处理冲突。
- 工作树和冲突处理的行为参考包括 [Git 工作树](https://git-scm.com/docs/git-worktree)、[Git 合并](https://git-scm.com/docs/git-merge)、[GitHub 合并方式](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/configuring-pull-request-merges/about-merge-methods-on-github)、[Codex](https://learn.chatgpt.com/docs/environments/git-worktrees)、[Claude Code](https://code.claude.com/docs/en/worktrees)、[Gemini CLI](https://github.com/google-gemini/gemini-cli/blob/main/docs/cli/git-worktrees.md)、[Antigravity](https://antigravity.google/docs/projects)与 [Cursor](https://cursor.com/docs/configuration/worktrees)。宿主资料用来核对其路径、基线与保留边界，仓库内检出及交付约定由本项目定义。
- `dev-handoff` 采用 Matt handoff 及 pstack session-pickup、pause-safely 方法，把临时交接改为项目持久资料，并适配技能调用、既有授权和恢复核对。
- `dev-prototype` 采用 Speculo 的原型证据方法、采购申请引用示例，以及 Matt/pstack 的完整探索方法。采购示例只分发必要 HTML/CSS/JS，不包含来源画廊的照片、品牌字体或图标库。
- 旧版 `tools-herdr` 曾保留完整 CLI 方法；客户端启动示例与按 pane 的 task/report 文件通信属于本地扩展。
- `tools-herdr-core` 的运行版采用用户明确选用的触发条件，并增加客户端启动示例及按 Core 终端地址派发 task/report 的方法。许可原文与现有 Herdr Apache 2.0 文件字节相同。
- `system-clash-proxy-config` 中的 Linux 方法源于在 Linux 主机上实测的出口切换和故障验收。用 [Clash Verge Rev v2.5.2](https://github.com/clash-verge-rev/clash-verge-rev/releases/tag/v2.5.2)、[Mihomo TUN](https://wiki.metacubex.one/en/config/inbound/tun/)、[Mihomo DNS](https://wiki.metacubex.one/en/config/dns/)、[nftables hooks](https://wiki.nftables.org/wiki-nftables/index.php/Netfilter_hooks) 和 [systemd 启动目标](https://www.freedesktop.org/software/systemd/man/latest/systemd.special.html)核对组件行为。技能采用本项目编写的操作方法与验收步骤。
- 新版订阅覆写以用户提供的脚本为底稿。2026-12-03 对照了 [Clash Party 配置生成器](https://github.com/mihomo-party-org/clash-party/blob/8cf3515a20c0d73ceb077a9ab831e791fa4b8e6d/src/main/core/factory.ts)、[Verge 订阅脚本](https://www.clashverge.dev/guide/script.html)、[Mihomo 规则](https://wiki.metacubex.one/config/rules/)、[策略组](https://wiki.metacubex.one/config/proxy-groups/)和[代理集合](https://wiki.metacubex.one/config/proxy-providers/)的运行语义。系统方法参考 [Microsoft 出站规则优先级](https://learn.microsoft.com/en-us/windows/security/operating-system-security/network-security/windows-firewall/rules)、[域名规则限制](https://learn.microsoft.com/en-us/windows/security/operating-system-security/network-security/windows-firewall/dynamic-keywords)、[Apple TN3165](https://developer.apple.com/documentation/technotes/tn3165-packet-filter-is-not-api)和 [nft 手册](https://netfilter.org/projects/nftables/manpage.html)。这些依据用于区分订阅策略、主机出口限制和会话域名识别。
- Mihomo v1.19.33 的[通配符实现](https://github.com/MetaCubeX/mihomo/blob/v1.19.33/component/wildcard/wildcard.go)、[代理集合解析](https://github.com/MetaCubeX/mihomo/blob/v1.19.33/adapter/provider/provider.go)与[健康检查请求](https://github.com/MetaCubeX/mihomo/blob/v1.19.33/adapter/adapter.go)用于核对域名匹配、筛空处理和 DNS 主备探测。
- Windows DNS 泄露剧本来自分组查询实测。结合 [Mihomo TUN 文档](https://wiki.metacubex.one/config/inbound/tun/#strict-route)、v1.19.35 的[参数比较](https://github.com/MetaCubeX/mihomo/blob/v1.19.35/listener/config/tun.go)和[监听重建](https://github.com/MetaCubeX/mihomo/blob/v1.19.35/listener/listener.go#L475-L510)核对严格路由与热加载风险。Clash Verge Rev v2.6.0 的[正常退出流程](https://github.com/clash-verge-rev/clash-verge-rev/blob/v2.6.0/src-tauri/src/feat/window.rs)和[配置保存](https://github.com/clash-verge-rev/clash-verge-rev/blob/v2.6.0/src-tauri/src/config/config.rs)用于核对退出回写。
- ops 将调查、经验和只读观测方法适配到本领域的 registry、run、项目资料与实际工具能力。领域之间不因此产生自动安装依赖。
- home 采用 Matt 的直接负责人、上下文指针、按主题组织知识和交接资料方法，将来源中常驻会话、固定回顾频率和整套开发链改为用户按需选择的项目协作；现行知识、历史和用户配置分别由所属技能维护。nanobot 的记忆方法适配为 `.agents/skills-hub/home/` 下的 Markdown，保留项目当地知识归属，不接入其全局工作区、私有 history.jsonl、游标或 Dream 运行时。具体来源和研究取舍见 [Home 来源](docs/home/sources.md)。
- Home 入口与可选合作风格的组织参考 Agent Skills、OpenAI、Claude、Gemini、Grok、GitHub 的官方发现机制，以及 Orca 的生成/用户文件生命周期和 OpenClaw 的工作区职责划分。此轮新增模板、迁移逻辑和诊断由本项目实现，没有复制这些产品的源码或网页正文，也未新增第三方代码来源单元。研究版本和采用边界见 [Home 入口研究](docs/home/sources.md#入口与宿主研究)。
- issue 初始化、分诊和复现修复保留 pstack 较早 [Benny 自动化资料](https://github.com/cursor/plugins/tree/6b0300214a09fd6029cfb7077043125758cd1fd2/pstack/automations/benny)的方法；通用来源接口和项目配置属于本地适配，原 Slack 分支保留其身份核对与回读要求。

## 独立中文上游技能

以下目录对应所选版本的原技能文件，保留完整结构和内容。自然语言文档由 skills-hub 翻译为中文；运行包使用 `zh-` 名称，并调整必要的自身调用、交叉技能名称和本地链接。代码示例、工具程序、协议字段及法律原文按原件保留。译文的英文标题锚点用于兼容原有片段链接。

| 中文运行包 | 运行包采用的固定来源 | 当前材料及逐文件对应 |
| --- | --- | --- |
| `zh-archify` | [tt-a1i/archify 3.4.0，fdca69d 的 archify/](https://github.com/tt-a1i/archify/tree/fdca69ddb12499a0f1c9264f1857a8410bf3df49/archify) | [Archify 清单](materials/archify/manifest.tsv) |
| `zh-modern-web-guidance` | [GoogleChrome/modern-web-guidance，f86bda7 的 skills/modern-web-guidance/](https://github.com/GoogleChrome/modern-web-guidance/tree/f86bda736bdb4cf7391e097b74adb0c2c8b700d0/skills/modern-web-guidance) | [Google 技能清单](materials/modern-web-guidance/manifest.tsv) |
| `zh-chrome-extensions` | [同版 skills/chrome-extensions/](https://github.com/GoogleChrome/modern-web-guidance/tree/f86bda736bdb4cf7391e097b74adb0c2c8b700d0/skills/chrome-extensions)，24 份文件沿用上一版对象 | [Google 技能清单](materials/modern-web-guidance/manifest.tsv) |
| `zh-dashboard-design` | [abdiraimov-otabek/dashboard-design-skill，16253ae 的 skills/dashboard-design/](https://github.com/abdiraimov-otabek/dashboard-design-skill/tree/16253ae8fdb9a04c397baa3f58afc1de90b82d06/skills/dashboard-design) | [仪表盘技能清单](materials/dashboard-design-skill/manifest.tsv) |

上述中文化与名称调整是本项目的修改，原作者和相关组织未因此为译文提供背书。项目补充的来源与修改说明集中在本文，技能目录不额外添加 `UPSTREAM.md` 或翻译声明段落。材料先于运行包更新时，`zh_path` 指向当期中文对照，`runtime_paths` 指向已采用的运行文件。核对运行依据时使用表中固定来源和清单的 `runtime_reviewed_blob`，另查路径迁移。

### Archify

版权归 tt-a1i (Archify)、Cocoon AI 及各组件作者。Archify 源自 [Cocoon-AI/architecture-diagram-generator](https://github.com/Cocoon-AI/architecture-diagram-generator)。默认许可为 Apache 2.0；转换前取得的 MIT 代码和既有发布继续保留原授权，详见原始 NOTICE。

| 适用内容 | 原始声明 |
| --- | --- |
| Archify 默认许可与来源归属 | [Apache 2.0](licenses/archify/LICENSE)、[NOTICE](licenses/archify/NOTICE) |
| 历史 MIT 授权 | [LICENSE-MIT](licenses/archify/LICENSE-MIT) |
| Simple Icons、品牌图形及其他第三方边界 | [上游第三方声明](licenses/archify/THIRD_PARTY_NOTICES.md.txt) |
| JetBrains Mono 和 Excalifont Regular 字体（Excalidraw） | [SIL OFL 1.1](licenses/archify/assets/JetBrainsMono-OFL.txt) |
| Pele Mermaid 渲染组件，kepano | [MIT](licenses/archify/explainer/vendor/pele/LICENSE) |

这些声明既有集中原文，也在 `zh-archify` 中按上游原路径保留。字体、图标和品牌分别适用各自条款。历史版本 `a7ed6fd` 的 [NOTICE](licenses/archify/a7ed6fd/NOTICE) 和[第三方声明](licenses/archify/a7ed6fd/THIRD_PARTY_NOTICES.md.txt)随集中副本保留。

3.3.2 新增 Code Analysis 与 Story 资源。法律原文保留在材料及运行包中，集中副本随 npm 包分发。

| 随 3.4.0 分发的组件 | 原始声明 |
| --- | --- |
| Code Analysis 模块 | [MIT](licenses/archify/modules/code-analysis/LICENSE)、[NOTICE](licenses/archify/modules/code-analysis/NOTICE) |
| Python 分析来源 Pyright | [MIT](licenses/archify/modules/code-analysis/extract/py/upstream/LICENSE.txt) |
| CodeQL 行指纹算法 | [MIT](licenses/archify/modules/code-analysis/import/vendor/CODEQL-LICENSE.txt) |
| OASIS SARIF 2.1.0 schema 与 Errata 01 | [固定版本仓库许可](licenses/archify/modules/code-analysis/import/vendor/OASIS-LICENSE.md)、[规范 Notices 原文](licenses/archify/modules/code-analysis/import/vendor/OASIS-SARIF-2.1.0-Errata01-NOTICES.html) |
| Three.js 与分析模块随附依赖 | [Three.js MIT](licenses/archify/modules/code-analysis/overlay/vendor/THREE-LICENSE.txt)、[DEPENDENCY LICENSES](licenses/archify/modules/code-analysis/vendor/LICENSES.txt) |
| Vue 回归摘录 | [vue-2532.LICENSE](licenses/archify/modules/code-analysis/test/fixtures/vue-2532.LICENSE) |
| Story HTML 解析器 | [parse5 MIT](licenses/archify/story/vendor/parse5-LICENSE.txt)、[entities BSD-2-Clause](licenses/archify/story/vendor/entities-LICENSE.txt) |

Archify 的 789 份来源文件逐一对应，另随包附 1 份完整 OASIS 法律声明，合计 790 份文件。SARIF schema 与 OASIS 发布件的 SHA-256 一致。技能包把原仓库许可和 Errata 01 的完整 Notices 随原路径 schema 一起分发。OASIS 对该规范采用 RF on RAND Terms Mode。 [官方 schema](https://docs.oasis-open.org/sarif/sarif/v2.1.0/errata01/os/schemas/sarif-schema-2.1.0.json) [规范及 Notices](https://docs.oasis-open.org/sarif/sarif/v2.1.0/errata01/os/sarif-v2.1.0-errata01-os-complete.html)

Archify 3.4.0 的中文对照按原结构翻译文档，沿用语境一致的中文行注释和 `package.json`、`schemas/dataflow.schema.json` 中的说明译文。程序逻辑、其余注释、协议值、界面语言资源和生成代码保留原文。机器夹具和法律文本保留原字节。

本项目在 3.4.0 的中文运行包中补充中文包更新指引、C/C++ 分析前提与 C6 的语言限制。`bin/cli/delivery-command.mjs`、`delivery-transaction.mjs`、`delivery-provenance.mjs` 及 `references/delivery-contract.md` 加入原地并发编辑保护。在备份前核实原 HTML 及来源文件的内容摘要，防止同一文件被等长改写后仍误覆盖。该校验不保证所有并发写入都可排除。

### Google modern-web-guidance

归属 GoogleChrome/modern-web-guidance 贡献者。固定版本的 [README 许可节](https://github.com/GoogleChrome/modern-web-guidance/blob/64a6d708f5a43f2cd3fde5d4d7db3905ba1bdf65/README.md#license)区分软件代码的 [Apache 2.0](licenses/modern-web-guidance/LICENSE) 与 `guides/` 文档内容的 [CC-BY 4.0](licenses/modern-web-guidance/CC-BY-4.0.txt)，另有声明的内容从其声明。原 README 全文保存在 [SOURCE-README.txt](licenses/modern-web-guidance/SOURCE-README.txt)。

按其归属声明，部分文档源自 [MDN Web Docs](https://developer.mozilla.org/) 的 Mozilla Contributors，以及 [W3C](https://www.w3.org/)、[WHATWG](https://whatwg.org/) 和 [IETF](https://www.ietf.org/) 规范。两个中文包的文档和指南保留这些来源及适用许可；商店、隐私文案模板中的自然语言也翻译为中文，原占位符和结构保留。本仓库 MIT 不替代这些许可。

[运行版 f86bda7](https://github.com/GoogleChrome/modern-web-guidance/blob/f86bda736bdb4cf7391e097b74adb0c2c8b700d0/README.md#license) 的 README 许可节与 `64a6d70` 的许可节逐字一致。集中副本保存 `64a6d70` 的完整 README。

### Dashboard Design

版权归 Otabek Abdiraimov（2026）。原仓库根目录的 [MIT 许可原文](licenses/dashboard-design-skill-MIT.txt) 已按原字节保存，适用于收录的技能内容。[材料版 16253ae](https://github.com/abdiraimov-otabek/dashboard-design-skill/tree/16253ae8fdb9a04c397baa3f58afc1de90b82d06/skills/dashboard-design) 含入口和 14 份参考。运行包与该目录逐份对应，包含 `references/motion.md`。中文底稿保留 `dashboard-design` 身份，安装运行版及完成署名使用 `zh-dashboard-design`。完成署名保留 Gold Master Kit、Halo、Shedi 的原链接和用户可取消的条件。可执行示例保留技术标识、行为和数值，代码注释与布局示意文字翻译为中文。

## Speculo 内嵌内容

Speculo 的根 MIT 不覆盖其所有第三方内容。下列原始声明随被动材料保存，并在 `licenses/` 提供集中副本。

| 内容与权利人 | 许可及归属原文 |
| --- | --- |
| `skills-hub` 中的 Ting'an Wang 技能包 | [MIT](licenses/Speculo-skills-hub-MIT.txt) |
| `writing/ste-zh`，Ting'an Wang、dualface | [MIT](licenses/Speculo-ste-zh-MIT.txt)、[NOTICE](licenses/Speculo-ste-zh-NOTICE.txt)；不包含 ASD-STE100 标准或词典 |
| `writing/eli5`，wta | [完整声明](licenses/Speculo-eli5-THIRD-PARTY-NOTICES.txt)，含教学研究仅作概念参考的边界；`align-intent` 适用 Speculo 根 MIT |
| awesome-design-md 设计分析，VoltAgent | [MIT](licenses/awesome-design-md-MIT.txt) |
| toml-eslint-parser 1.0.3、eslint-visitor-keys 5.0.0、jsonc-parser 3.3.1，Yosuke Ota、相关贡献者、Microsoft | [完整许可集](licenses/Speculo-vendor-parsers-NOTICES.txt)，分别为 MIT、Apache 2.0、MIT；仅作被动资料 |
| Lucide 1.37.0，Lucide Icons and Contributors、Cole Bemis | [完整 LICENSE](licenses/lucide-1.37.0-LICENSE.txt)，含 Lucide ISC、Feather 衍生图标名单及 MIT |
| Unsplash 画廊照片 | [原始归属](licenses/Speculo-gallery-ATTRIBUTION.txt)、[许可页原文](licenses/Unsplash-LICENSE-page.html.txt)、[条款页原文](licenses/Unsplash-TERMS-page.html.txt) |

照片、字体、商标及历史文本的单独权利不会由软件 MIT 自动授予。Unsplash 法律页面保存的是取得时版本，照片对应的历史条款和额外权利未全部核实。`person-m-mao-zedong-cognitive-os/books/src/` 的历史语料也没有由 Speculo 或本项目重新授予 MIT 许可。再次分发相应材料前需核实其适用条件。

Lucide 与 Unsplash 补充法律文件的来源 URL、取得时间、摘要和核对边界见[资产许可来源记录](licenses/Speculo-ASSET-LEGAL-PROVENANCE.txt)。这些文件用于说明已保留资产的权利依据，不表示全部第三方资产已完成权利清理。

## 方法与规范参考

`tools-prompt-audit` 是本仓自编的中文项目维护技能。以下资料于 2026-12-22 核对。采用审计问题和产品行为作为判断依据，独立编写盘点脚本、操作方法和隔离示例，不分发来源代码、技能正文或外部运行工具。

- 根据 [OpenAI 的模型升级经验](https://developers.openai.com/blog/rethinking-skills-and-prompts-for-gpt-6-astra)、[Anthropic 的 prompt-audit 固定版本](https://github.com/anthropics/skills/blob/c82f95bc9d46711013adb11f692bcd915f559ce0/skills/claude-api/shared/prompt-audit.md)及[该包许可](https://github.com/anthropics/skills/blob/c82f95bc9d46711013adb11f692bcd915f559ce0/skills/claude-api/LICENSE.txt)，复核旧补丁、原失败场景和逐条差异。结合 [Meta IWSDK 的适配器同步](https://developers.meta.com/vr/documentation/iwsdk/ai/getting-started/)和 [Meta Agentic Tools 的兼容案例](https://github.com/meta/agentic-tools/blob/c8a8b4bf1de8f936d2bac658f03ace15f5d19f5a/AGENTS.md#L21-L23)区分主本、生成内容、机器可查条件与保留理由。
- 将 [SilentKnight87 项目审计方法](https://github.com/SilentKnight87/prompt-audit/blob/eb5a64d2f0ea4de59f00b76deb088575392423f7/SKILL.md)中有关归属、加载和生效的判断用于候选复核。采集范围限定于目标项目。根据 [GitHub 社区的诊断方法](https://github.com/github/awesome-copilot/blob/7f59e018008c52c385e7c4799430692cfe1118c2/skills/diagnose/SKILL.md)区分项目工具和宿主机制。
- 入口选择对照 [Codex 技能策略](https://learn.chatgpt.com/docs/build-skills)、[Claude Code 技能设置](https://code.claude.com/docs/en/skills)、[GitHub Copilot 指令支持范围](https://docs.github.com/en/copilot/reference/custom-instructions-support)、[Gemini CLI 上下文](https://geminicli.com/docs/cli/gemini-md/)、[Antigravity 发现顺序](https://antigravity.google/docs/customization-discovery/)与 [Grok Build 项目规则](https://docs.grok.com/build/features/project-rules)。本仓只配置包内 Codex 策略，其他宿主按实际能力核实。
- 执行和验证依据包括 [Codex 命令规则](https://learn.chatgpt.com/docs/agent-configuration/rules)、[Claude Code 钩子](https://code.claude.com/docs/en/hooks)、[Gemini CLI 策略引擎](https://geminicli.com/docs/reference/policy-engine/)、[Antigravity 钩子](https://antigravity.google/docs/hooks/)、[Grok Build 权限](https://docs.grok.com/build/features/permissions)和 [GitHub 必需检查故障排查](https://docs.github.com/en/pull-requests/how-tos/merge-and-close-pull-requests/troubleshooting-required-status-checks)。本仓将可能改变项目行为的实施与只读盘点分开，按用户授权验证。

[Magpie 的项目指令与分层方法](https://github.com/yetone/magpie/tree/484d33eb2ed690e1d07bbdbb968ea07b31168c66)（© 2026 yetone，[MIT](https://github.com/yetone/magpie/blob/484d33eb2ed690e1d07bbdbb968ea07b31168c66/LICENSE)）为子系统契约、归档复盘和文档与回归同步提供实践依据。结合 [OpenAI 的工程经验](https://openai.com/index/harness-engineering/)、[Codex 项目指令](https://developers.openai.com/codex/guides/agents-md/)与 [Claude Code 项目记忆](https://code.claude.com/docs/en/memory)，本仓自行编写显式逐级导航和项目级复盘方法，不分发 Magpie 源文件。

以下资料用于概念、格式或工具语义对照，未整篇转载，也未作为新增材料树或运行依赖收录。实际采用的开源方法和许可已列在前文；查看文章或较新提交不代表本地材料已整体更新。

### 目标学习与长期复习

[learning-tutor](skills/learning/learning-tutor/SKILL.md) 的诊断与辅导循环以 Jane Street 的 [Socratic Tutor](https://github.com/janestreet/agent_skills/tree/master/socratic-tutor) 为基准。原件及逐项中文对照见[清单](materials/janestreet-tutor/manifest.tsv)，版本见[父清单](materials/manifest.tsv)，适用 [MIT 许可](licenses/janestreet-agent-skills-MIT.txt)。下表为 2026-12-21 查阅的补充资料。只取方法与边界，未引入其代码或服务依赖。

本次对照 Speculo 的[问答练习与主动探究](https://github.com/NAMEWTA/Speculo/blob/994a64427a6784053dd092a86713870062cfde2f/template/workflows/learning/learning-q-question/SKILL.md)及[从表面问题探究机制](https://github.com/NAMEWTA/Speculo/blob/994a64427a6784053dd092a86713870062cfde2f/template/workflows/learning/references/inquiry.md)，采用按意图区分解惑与带练、追查隐含条件、用反例验证解释的做法。对应[清单](materials/speculo/manifest.tsv)和[许可](licenses/Speculo-MIT.txt)。在已知学习背景下先回应短问，用户要系统训练时才启用分项规划与诊断。按知识点索引实际问答、保留待答和原答字段属于本地适配。

#### 学习研究怎样影响教学

| 研究或指南 | 采用的做法与限制 |
| --- | --- |
| Rosenshine、Meister 与 Chapman，[学习者生成问题的干预研究综述](https://doi.org/10.3102/00346543066002181)，1996 | 允许学习者围绕材料提出问题，在不知道怎么问时示范一个能引出比较或解释的问题。该研究考察阅读理解，不能据此断言只做问答就足以覆盖整门考试。 |
| 美国教育科学研究院 IES [Organizing Instruction and Study to Improve Student Learning](https://ies.ed.gov/ncee/wwc/PracticeGuide/1)，2007 | 把已解示例与自己解题交替安排。联系抽象定义与具体表示，要求解释原因。不同建议的证据强度有别。 |
| Dunlosky 等，[学习技术综述](https://doi.org/10.1177/1529100612453266)，2013。Roediger 和 Karpicke，[测验与延迟保持](https://pubmed.ncbi.nlm.nih.gov/16507066/)，2006 | 把练习测验与分散学习纳入正常课次。读过、刚听懂和能隔日提取分开记。短文回忆的效果不能直接当作编程能力。 |
| Cepeda 等，[间隔与保持](https://pubmed.ncbi.nlm.nih.gov/19076480/)，2008。EEF [掌握学习](https://educationendowmentfoundation.org.uk/education-evidence/teaching-learning-toolkit/mastery-learning/)及[元认知与自我调节](https://educationendowmentfoundation.org.uk/education-evidence/teaching-learning-toolkit/metacognition-and-self-regulation/) | 根据希望记多久、截止时间及真实表现安排回看。按具体目标检查、补救、再测。允许每项进度不同。学校课堂研究无法给所有成人学习者指定统一通过线。 |
| Bastani 等，[高中数学课堂研究](https://pubmed.ncbi.nlm.nih.gov/40560616/)，PNAS 2025，含更正指针。Anthropic [编程技能形成实验](https://www.anthropic.com/research/AI-assistance-coding-skills)，2026 | 分开看有帮助时的产出和撤去帮助后的表现。编程练习保留预测、解释与调试。两项任务环境均有限，不能据此断定所有 AI 用法都会损害学习。 |
| OpenAI [学习结果研究](https://openai.com/index/understanding-ai-and-learning-outcomes/)，2026 | 公布的初步结果在不同学科有差异。以分项任务和后续复测核对轨迹，避免用单次测验或会话时长代表长期效果。 |
| Li 等，[教师设计的跨校随机试验](https://arxiv.org/abs/2611.19099)。Liu 等，[坚持性与独立表现](https://arxiv.org/abs/2604.04721)。Yang 等，[结构化辅导与语音](https://arxiv.org/abs/2609.23958)，2026 年预印本 | 课程设计、答题时能否使用 AI、互动媒介和任务环境不同。保留课程材料、无辅助检验与自我解释。语音可用于口头答辩，不用互动次数给分。预印本作为设计线索，未用来断言本技能的效果。 |

#### 产品和项目的取舍

| 对照 | 在学习流程中的用途 |
| --- | --- |
| OpenAI [ChatGPT Study Mode](https://help.openai.com/en/articles/11780217-using-study-mode-in-chatgpt) 和 Anthropic [Claude for Education](https://www.anthropic.com/news/introducing-claude-for-education) | 结合目标和材料拆题、逐步追问，用户可要求直接讲解。把接续信息保存在项目文档，跨宿主不依赖聊天记忆。 |
| Google [Gemini Guided Learning](https://blog.google/products-and-platforms/products/gemini/guided-learning-google-gemini/) 和 [LearnLM 技术报告](https://arxiv.org/abs/2412.16429) | 按学习意图调整讲授和提问，图、表、例子服务于难点。专家对教学行为的偏好与学生能否独立完成任务分开评估。 |
| Microsoft [Study and Learn](https://support.microsoft.com/en-au/education/copilot/learning-science-foundation-study-learn-agent) 和 [Generative AI for Beginners](https://github.com/microsoft/generative-ai-for-beginners/blob/899f0de456385848e639b37ec639ad6ea097f97a/README.md) | 困难时增加支持，逐渐撤掉提示。从分课和实际构建中提取任务，按目标选择应用或原理方向。 |
| [Grok for Students](https://grok.com/students) | 口语练习和模拟面试启发了答辩环节。默认用文字即可完成，不把产品介绍当作学习效果证据。 |
| [FSRS4Anki](https://github.com/open-spaced-repetition/fsrs4anki/blob/ff7c85cee735472d1c9cec0b9252d184087f74d8/README.md) | 借鉴根据复习历史调整安排的思路。本仓记录的是任务证据，未实现 FSRS、训练个体参数或估计记忆概率。 |

本仓把上游的 0～3 级用于描述可观察的基础表现，把至少两次独立检查与无提示回忆作为进入 4 级的条件。用跨日记录降低即时复述的影响，5 级分别核对陌生情境和清楚讲授。零基础时允许提前结束诊断。用带原文链接的能力表替代整体进度条，让薄弱项保持可见。复习间隔、课次结构和持久化工具都是本地设计。可执行规则见[教学](skills/learning/learning-tutor/references/teaching.md)、[评估](skills/learning/learning-tutor/references/mastery.md)和[记录](skills/learning/learning-tutor/references/persistence.md)。

### 每日认知拓展

[learning-daily-insight](skills/learning/learning-daily-insight/SKILL.md) 由本仓根据个人阅读需求编写。2026-12-19 查阅维果茨基《思维与言语》[第六章](https://www.marxists.org/archive/vygotsky/works/words/ch06.htm)（1934，英文译文）。原文讨论儿童在独立解题与协助下解题之间的差异。本技能把这一观察视角用于个人阅读，依据反馈安排提示、反例与独立迁移练习。选题规则、篇幅建议和索引设计属于本仓适配，未转载原文。

### 中文写作与编辑

[offices-human](skills/offices/offices-human/SKILL.md) 与练习稿由本仓独立编写。2026-12-19 查阅下列公开资料，对比不同文体的处理方法。GitHub 链接固定到查阅的提交。未导入第三方文件、模板、提示词或范文。使用技能时可离线读取全部方法。

| 材料 | 采用的做法与限制 |
| --- | --- |
| OpenAI [职场写作](https://openai.com/academy/writing/)与[个人文风](https://developers.openai.com/training/walkthroughs/write-in-your-voice) | 先确定收件人和希望对方做的事。同一事实可以写给不同人。只从指定样稿中提取口吻，事实另核。 |
| Anthropic [Claude 提示实践](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices)与 [doc-coauthoring](https://github.com/anthropics/skills/blob/c82f95bc9d46711013adb11f692bcd915f559ce0/skills/doc-coauthoring/SKILL.md) | 说清交付形式，给出正面样例。长文完成后从陌生读者的角度找歧义。短消息直接试读，无需先让用户完成一轮访谈。 |
| Google [Gemini 办公写作](https://workspace.google.com/resources/ai/writing-effective-prompts/)、[例示和格式](https://ai.google.dev/gemini-api/docs/prompting-strategies)与[开发者文风指南](https://developers.google.com/style/tone) | 例稿与目标载体一致，交付前复核。借鉴清晰、稳定的用词，中文句长不套用英语指标。 |
| xAI [Grok 公开问答提示](https://github.com/xai-org/grok-prompts/blob/a7c186f5ccac95875c0041aed60398f6ecb6d6c7/ask_grok_system_prompt.j2) | 参考回查原始来源和承认不确定性的做法。用在报告的事实核对环节，社交平台的答复策略不移植到公文。 |
| Cursor [规则与技能实践](https://cursor.com/blog/agent-best-practices)、[支持团队案例](https://cursor.com/blog/cursor-support) | 入口只列共用判断，文体、编辑、复核与示例按任务读取。案例用来检验规则是否解决实际问题。 |
| [blader/humanizer](https://github.com/blader/humanizer/blob/a7d8ee075f06e624024beac0d4485b179a5e16ab/SKILL.md)、[op7418/Humanizer-zh](https://github.com/op7418/Humanizer-zh/blob/f4518a8eab97b8bfebc66a89d34320a89bef6930/SKILL.md) | 对照读者、作者声音、改前改后复查。办公场景的新增细节必须能追溯到材料或核实过的来源，保留不确定性。 |
| [ai-zixun/humanizer-zh](https://github.com/ai-zixun/humanizer-zh/blob/f75f1ac9735c4f10da1bba0148e0ea7228c5c3b3/SKILL.md)、[Weijinchen/humanizer-zh](https://github.com/Weijinchen/humanizer-zh/blob/a012cacd55c482f368c241e75ff0b24ec6f73e01/SKILL.md)、[hardikpandya/stop-slop](https://github.com/hardikpandya/stop-slop/blob/8da1f030185bdfe8471220585162991eaeb970e9/SKILL.md) | 比较中文翻译腔、术语稳定、段落节奏和空泛修辞。舍弃固定分数、强制句长变化和一律禁用某种标点的做法。 |
| [《标点符号用法》GB/T 15834—2011 第 4.8 节](https://www.moe.gov.cn/ewebeditor/uploadfile/2015/01/13/20150113091548267.pdf)、[《党政机关公文处理工作条例》第十九、二十条](https://www.miit.gov.cn/xwdt/szyw/art/2020/art_6afb8ee6d07540dcacccbeb47dbc0fd4.html) | 区分直接引语、强调和特殊含义。正式材料检查文种、名称、数字、单位和引文。公文要求只按适用范围使用。 |
| 英国国家统计局[报告要点](https://service-manual.ons.gov.uk/content/writing-for-users/writing-main-points-and-analysis)、[百分比与百分点](https://service-manual.ons.gov.uk/content/numbers/percentages)及英国政府分析部门[不确定性说明](https://analysisfunction.civilservice.gov.uk/policy-store/communicating-quality-uncertainty-and-change/) | 摘要要能独立阅读。明确比较基准，说明数据质量和适用范围，让可能改变判断的限制紧随结论。 |
| [维基百科编辑者的观察](https://en.wikipedia.org/wiki/Wikipedia:Signs_of_AI_writing)、[Hacker News 讨论](https://news.ycombinator.com/item?id=44700558)、[OpenAI 开发者社区排版反馈](https://community.openai.com/t/excessive-bullet-point-formatting-issue-in-chatgpt-responses/1097391) | 过多列表和加粗可以提示编辑回看篇章与证据。论坛反馈只作问题线索，不能用单个标点或词语判定作者。 |
| 少数派的[踏雪寻仙](https://sspai.com/post/106564)与[这不科学](https://sspai.com/post/107192)两篇写作实践 | 检查空洞比喻、过度总结和助手口吻，保留原稿中有个人辨识度的表达。第一人称只在有叙事依据时使用。 |
| Rallapalli 等，[跨文体与模型的文风研究](https://aclanthology.org/2026.findings-emnlp.1375/)，EMNLP Findings 2026 | 在该研究的样本中，文体对风格特征的影响很大。这里据此分文体处理，研究结果不构成中文单篇稿件的鉴定标准。 |

### 跨领域工具、剧本与接续

`tools-gitea` 采用 [Speculo 固定快照中的 gitea-repo](https://github.com/NAMEWTA/Speculo/tree/994a64427a6784053dd092a86713870062cfde2f/skills-hub/coding/gitea-repo)（Ting'an Wang，[MIT](licenses/Speculo-skills-hub-MIT.txt)）。仓库定位、权限、分页、Issue 和 PR 命令适配为 Gitea 专用 Node.js 工具，扩展按实例查接口、审查、发布、附件与平台操作，具体对应见[逐文件清单](materials/speculo/manifest.tsv)。保留原快照与中文对照。

2026-12-15 参照 Gitea 项目的 [API 用法](https://docs.gitea.com/1.27/development/api-usage/)、[权限](https://docs.gitea.com/1.27/development/oauth2-provider/)、[包管理](https://docs.gitea.com/1.27/usage/packages/overview/)、[合并表单](https://github.com/go-gitea/gitea/blob/v1.27.3/services/forms/repo_form.go)、[合并与分支处理](https://github.com/go-gitea/gitea/blob/v1.27.3/services/pull/merge.go)、[发布](https://github.com/go-gitea/gitea/blob/v1.27.3/services/release/release.go)和[附件](https://github.com/go-gitea/gitea/blob/v1.27.3/routers/api/v1/repo/release_attachment.go)核对协议与版本差异。凭据匹配参照 [Git credential](https://git-scm.com/docs/git-credential)。未收录第三方服务程序。

以下方法依据 [Issue #29](https://github.com/NAMEWTA/skills-hub/issues/29) 在 2026 年 12 月 13 日整理的来源和次日的需求更正。剧本的单目录、Markdown 字段、确认与恢复记录、只读检查和 `tools-doctor` 的资料修复规则由本项目设计。各宿主的发现方式和执行能力按实际环境核对。

| 方法参考 | 在本项目中的采用范围 |
| --- | --- |
| Lauren Tan 的 pstack [路由](https://github.com/cursor/plugins/blob/04a5bf5f4f06732e9802b35828ba074a2c94676c/harness/pstack/claude-code/skills/poteto-mode/SKILL.md)、[功能剧本](https://github.com/cursor/plugins/blob/04a5bf5f4f06732e9802b35828ba074a2c94676c/harness/pstack/claude-code/skills/poteto-mode/playbooks/feature.md)、[缺陷调查](https://github.com/cursor/plugins/blob/04a5bf5f4f06732e9802b35828ba074a2c94676c/harness/pstack/claude-code/skills/poteto-mode/playbooks/bug-fix.md)、[接续](https://github.com/cursor/plugins/blob/04a5bf5f4f06732e9802b35828ba074a2c94676c/harness/pstack/claude-code/skills/poteto-mode/playbooks/session-pickup.md)和[个人方法编排](https://github.com/cursor/plugins/blob/04a5bf5f4f06732e9802b35828ba074a2c94676c/harness/pstack/claude-code/skills/automate-me/SKILL.md)，[MIT](licenses/pstack-MIT.txt) | 借鉴按场景选正文、先核对事实再修复、从实际产物恢复。示例调用本仓现有技能，交付终点由用户和项目约束决定，未引入固定模型或个人权限配置。 |
| Matt Pocock 的 [ask-matt](https://github.com/mattpocock/skills/blob/6634aff3416b6cd9cc6ac825ab68349096ff35eb/skills/engineering/ask-matt/SKILL.md)，[MIT](licenses/mattpocock-skills-MIT.txt)，以及[技能组合](https://www.aihero.dev/skills)和[访谈](https://www.aihero.dev/skills-grilling)说明 | 按输入、产物和返回条件组合已有方法，先核对项目事实，只追问尚未解决的选择。 |
| [OpenAI 项目指令](https://learn.chatgpt.com/docs/agent-configuration/agents-md/)、[Anthropic 技能组织](https://www.anthropic.com/research/equipping-agents-for-the-real-world-with-agent-skills)、[工作流方法](https://www.anthropic.com/research/building-effective-agents)与 [Agent Skills 规范](https://agentskills.io/specification) | 参考按需读取、能力分工与阶段检查。技能主动读取剧本索引和选中的正文，不能假设宿主能自动发现任意嵌套文件。 |
| Magpie 的[项目指令](https://github.com/yetone/magpie/blob/10bcccb5c8d3b32847dee2028d139cf680fba757/AGENTS.md)、[子系统导航](https://github.com/yetone/magpie/blob/10bcccb5c8d3b32847dee2028d139cf680fba757/docs/subsystems/README.md)与[回归要求](https://github.com/yetone/magpie/blob/10bcccb5c8d3b32847dee2028d139cf680fba757/docs/code-standards.md) | Issue 示例借鉴按实际职责和用户路径检查结果。未取得完整后台自动化配置，不包含对该系统监听、修复或发布服务的复刻。 |

Herdr 两入口沿用上表 Herdr 与 Herdr Core 的固定快照、作者与许可。本次调整运行名、领域存放位置和附件寻址，增加按原派发身份接续的本地约定。未改变上游原件、中文对照或上次核对的来源版本。

### 技能组织、写作与知识管理

| 参考 | 对应内容 |
| --- | --- |
| [Agent Skills specification](https://agentskills.io/specification) | 技能元数据、文件组织和按需读取 |
| [Anthropic 技能编写指南](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/best-practices)、[技能概述](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/overview) | 描述、入口长度、资源引用和渐进式披露 |
| [OpenAI 技能文档](https://learn.chatgpt.com/docs/build-skills)、[Rethinking skills and prompts](https://developers.openai.com/blog/rethinking-skills-and-prompts-for-gpt-6-astra)、[Harness engineering](https://openai.com/index/harness-engineering/) | 入口路由、项目知识与执行环境约束 |
| [OpenAI ExecPlans](https://developers.openai.com/cookbook/articles/codex_exec_plans)、[技能评测](https://developers.openai.com/blog/eval-skills)、[Claude Code 最佳实践](https://code.claude.com/docs/en/best-practices) | 可接手的计划、可观察验收和风险适配 |
| [MetaCubeX 文档固定版本](https://github.com/MetaCubeX/Meta-Docs/tree/2a6ba6b04a9eecdbe5c88c4e4a09776659c0878b) | 代理配置字段与相关技术语义 |

| Google Antigravity CLI [Hooks](https://antigravity.google/docs/hooks)、[状态栏](https://antigravity.google/docs/cli/statusline/)、[会话管理](https://antigravity.google/docs/cli/conversations/)、[Resume](https://www.antigravity.google/docs/cli/commands/resume/)；[cc-sessions-viewer 的固定版本说明](https://github.com/jerrywu001/cc-sessions-viewer/blob/669ff4784ca97e94d59cf59a369e7b3d9bbc58d0/site-docs/agents/antigravity-cli.md)（2026-12-05 核对） | `dev-session-history` 补充 agy 原生 transcript 路径、会话与工作区指针、只读列表及社区观察到的 JSONL 格式、checkpoint 重写和截断边界。按宿主版本核验，不移植读取器或引入依赖；本轮未在真实 agy 宿主实跑。 |

### 系统能力上限与探索式研究

`dev-breakthrough` 的中文研究委托、算例和报告模板由本项目编写。下列公开资料用于形成研究方法，核对日期为 2026-12-08。

| 资料 | 在技能中的用途与适用条件 |
| --- | --- |
| [DARPA，The Heilmeier Catechism](https://www.darpa.mil/about/heilmeier-catechism) | 以可理解的用户目标、现有做法的限制、新机制、投入和可检查的结果比较高风险候选。 |
| [Brendan Gregg，Performance Analysis Methodology](https://www.brendangregg.com/methodology.html) | 先描述真实负载，再从用户路径追查耗时、等待与资源限制，按证据选择下一次观测。 |
| [Gene M. Amdahl，Validity of the Single Processor Approach to Achieving Large Scale Computing Capabilities](https://doi.org/10.1145/1465482.1465560) | 固定工作量下依据可改善比例推导整体提速边界；本项目的串行耗时算例明确了并发、排队和路径变化的限制。 |
| [Google SRE，Effective Troubleshooting](https://sre.google/sre-book/effective-troubleshooting/) | 将竞争解释转化为可区分的预测，优先做会改变决策的观察，记录反证。 |
| [Mytkowicz 等，Producing Wrong Data Without Doing Anything Obviously Wrong，ASPLOS 2009](https://research.ibm.com/publications/producing-wrong-data-without-doing-anything-obviously-wrong) | 识别实验设置产生的系统性偏差，据此设计可比基线、交错运行和复验。 |
| [Anthropic Engineering，How we built our multi-agent research system](https://www.anthropic.com/research/multi-agent-research-system) | 从广泛发现候选转入针对性调查，基于发现调整搜索方向。可由一个 Agent 顺序完成。 |

### 开发环境与资源准入

`dev-setup` 在既有 pstack 角色能力核对方法上，按本项目要求将团队约定改为显式引用的独立文件，环境预算与团队文件分开维护。资源容量方法采用以下成熟机制并适配到现有 dev 技能；新增参考没有整篇转载或复制工具实现，不新增材料树，也不改变材料父清单的固定版本。

| 参考（2026-11-24 核对） | 采用与适配 |
| --- | --- |
| OpenAI [原生并发配置](https://learn.chatgpt.com/docs/config-file/config-reference.md)、[工作树](https://learn.chatgpt.com/docs/environments/git-worktrees)、[本地环境](https://learn.chatgpt.com/docs/environments/local-environment) | 区分单会话并发与整机容量；逐 worktree 初始化并计算依赖/缓存空间；活动和保留对象受到保护。不把产品默认数量复制为硬件预算。 |
| Anthropic [子代理](https://code.claude.com/docs/en/sub-agents)、[Agent teams](https://code.claude.com/docs/en/agent-teams)、[工作树](https://code.claude.com/docs/en/worktrees) | 委派传递必要上下文；先核实版本与限制作用域；正常退出、活动会话/锁与所有权核对用于现有清理流程。 |
| Google Gemini CLI [配置](https://geminicli.com/docs/reference/configuration/)、[工作树](https://geminicli.com/docs/cli/git-worktrees/)、[沙箱](https://geminicli.com/docs/cli/sandbox/) | 单进程堆设置不代表整机预算；退出后可能仍保留工作树；环境初始化、隔离和资源限制分别核验。 |
| Kubernetes [Node Allocatable](https://kubernetes.io/docs/tasks/administer-cluster/reserve-compute-resources/)、[资源请求与限制](https://kubernetes.io/docs/concepts/configuration/manage-resources-containers/) | 容量扣除系统保护与已承诺工作，准入与运行时限制分开；本项目不引入 Kubernetes 调度器。 |
| Google SRE [Handling Overload](https://sre.google/sre-book/handling-overload/)、[Cascading Failures](https://sre.google/sre-book/addressing-cascading-failures/) | 按真实负载测量容量，过载时停止追加与重试放大，保留恢复条件。 |
| [Linux cgroup v2](https://docs.kernel.org/admin-guide/cgroup-v2.html)、[Docker 资源限制](https://docs.docker.com/engine/containers/resource_constraints/) | 核对父层/容器有效配额、内存剩余、CPU 承诺和包含线程的 PID 计数；隔离不等于已设置限制。 |
| [Git worktree](https://git-scm.com/docs/git-worktree) | 保留 remove、锁、未保存内容和 prune 的真实语义，复用现有只读审计与清理。 |
| obra/superpowers [using-git-worktrees](https://github.com/obra/superpowers/blob/22f0b463e7a5e579904dd6211a520321035526f7/skills/using-git-worktrees/SKILL.md)、[finishing-a-development-branch](https://github.com/obra/superpowers/blob/22f0b463e7a5e579904dd6211a520321035526f7/skills/finishing-a-development-branch/SKILL.md) | 先识别现有隔离与管理归属，初始化后验证，从目标检出外按归属收尾；不复制额外确认菜单或与本次任务无关的固定流程。 |

逐主机共享预算、未兑现峰值增长、允许新增量为零和 `.agents/skills-hub/dev/context/team/<team_name>.md` 是上述机制在本项目的适配，不是各来源共同制定的标准。v0.1.28 按用户纠正，删除其他阶段方法和帮助中的团队/模型配置转介、默认继承与通用模型选择提醒；保留独立判断、盲评覆盖和资源准入机制。来源证据与未采用事项见[研究记录](.agents/skills-hub/dev/archive/changes/implemented/feature_2026-11-24-resource-aware-setup/research.md)。

v0.1.29 继续按用户要求，移除其他 dev 运行技能对环境初始化技能的提及。环境与资源信息改为直接复用已有记录的有效部分，缺失或过期时依据实际执行主机核对；模板不要求预先建立环境文件。该调整保留资源预留、独立判断、覆盖和工作树回收机制，不改变上游来源版本或已复核对象。

本轮依据 [Issue #18](https://github.com/NAMEWTA/skills-hub/issues/18) 的 2026-11-25 方法研究，补充结果口径、有界校准和会话、重任务、工作树的联合预算。上表已列出的原生并发、工作树、cgroup、系统预留与过载处理来源继续沿用；以下只列新增的具体参考。源码链接固定到研究所用提交，滚动文档的研究日期不表示其内容永久不变，实际配置仍按安装版本核对。

| 增量参考 | 采用与不采用的边界 |
| --- | --- |
| Gemini CLI [subagents](https://geminicli.com/docs/core/subagents/)、[安装要求](https://geminicli.com/docs/get-started/installation/) | 区分独立上下文、实际执行资源与环境要求；不把安装页内存建议换算成每个 Agent 的固定成本。 |
| xAI Grok Build [更新记录](https://x.ai/changelog/build)、固定源码 [admission.rs](https://github.com/xai-org/grok-build/blob/2bdd1d6a6369de0e8c68132ea4539e9abd9e14a8/crates/codegen/xai-grok-tools/src/implementations/grok_build/task/admission.rs)、[auto_gc.rs](https://github.com/xai-org/grok-build/blob/2bdd1d6a6369de0e8c68132ea4539e9abd9e14a8/crates/codegen/xai-fast-worktree/src/auto_gc.rs) | 核对会话准入、workflow 运行池和回收策略各自的作用域；不以旧版本说明推断当前并发或清理能力，会话结束也不视为磁盘已释放。 |
| GitHub Copilot CLI [命令参考](https://docs.github.com/en/copilot/reference/copilot-cli-reference/cli-command-reference)、[/fleet](https://docs.github.com/en/copilot/how-tos/copilot-cli/use-copilot-cli/speed-up-task-completion) | 将任务独立性、会话树与产品限制、本地资源分别核对；不把产品可创建的会话数当作硬件安全容量。 |
| obra/superpowers [dispatching-parallel-agents](https://github.com/obra/superpowers/blob/22f0b463e7a5e579904dd6211a520321035526f7/skills/dispatching-parallel-agents/SKILL.md) | 借鉴按独立问题分工，沿用本项目 task 与会话分离及会话复用约定；不把每项 task 固定映射为一个新会话。上表工作树方法中的自动安装与基线测试不作为普通只读评估的默认步骤。 |
| AI-CFD-Scientist [resource_probe.py](https://github.com/csml-rpi/AI-CFD-Scientist/blob/27eb2e82793ef9f1d190257e10020aa158a81b9a/src/cfd_langgraph/scheduling/resource_probe.py)、[scheduler.py](https://github.com/csml-rpi/AI-CFD-Scientist/blob/27eb2e82793ef9f1d190257e10020aa158a81b9a/src/cfd_langgraph/scheduling/scheduler.py) | 借鉴单项进程树校准、结合 CPU 与内存估算及压力下暂缓新增；不采用未测时按核数猜人数、强制至少一个名额、等待超时后带压启动的策略，不引入其 Python 调度器。 |
| Linux [PSI](https://docs.kernel.org/accounting/psi.html) | 配合已有 cgroup 来源解释持续压力与恢复观察；保护线、观察窗口和恢复条件按实际环境说明来源，不声称存在全平台通用的安全常数。 |
| Node.js 22.14 [os.availableParallelism()](https://nodejs.org/download/release/v22.14.0/docs/api/os.html#osavailableparallelism)、[process.constrainedMemory()](https://nodejs.org/download/release/v22.14.0/docs/api/process.html#processconstrainedmemory) | 按接口语义与可见平台约束解释观测；不把并行度估计等同于 Agent 数，也不把内存接口返回 `0` 直接解释为零 RAM 或无限容量。 |
| Playwright [并行测试](https://playwright.dev/docs/test-parallel)、CMake [构建并发](https://cmake.org/cmake/help/latest/envvar/CMAKE_BUILD_PARALLEL_LEVEL.html) | 记录实际工具版本下的内部 workers 或 jobs，并核对限制是否生效；不让多个工作树各自无条件使用整机并行度。 |

报告中的当前观测、已验证运行规模、建议并发和实际极限分别表述；默认只读、按已有授权有界校准、证据不足时保留未知，以及当前数量超出建议时停止扩张，均是本项目的适配。来源中的团队人数建议、配置默认值与安装要求不能代替实际容量证据。本轮只作方法研究与适配，不执行或导入来源脚本，不新增运行依赖或全量材料副本，也不更新材料的逐文件审校状态和已有历史声明。

### Issue 撰写与维护

`dev-issue` 将以下资料作为正文完整性、仓库上下文和远程写入语义的对照，自行组织面向 GitHub 的创建、更新与评论流程。完整规格和本地切片方法继续分别由 `dev-spec`、`dev-plan` 维护，不复制其正文或增加第二个材料归属。以下网页和较新源码未整篇翻译收录，也不改变材料父清单的固定版本。

| 参考（2026-11-23 核对） | 采用与适配 |
| --- | --- |
| GitHub [任务说明](https://docs.github.com/en/copilot/tutorials/cloud-agent/get-the-best-results)、[Issue Forms](https://docs.github.com/en/communities/using-templates-to-encourage-useful-issues-and-pull-requests/syntax-for-issue-forms)、[创建 Issue](https://docs.github.com/en/issues/tracking-your-work-with-issues/using-issues/creating-an-issue) | 目标、相关代码、验收与模板；创建前查重。沿用目标仓库字段，不硬编码标签或负责人。 |
| [Claude Code 最佳实践](https://code.claude.com/docs/en/best-practices) | 写明代码无法推断的业务选择、具体症状和完成标准，以真实验证支持结论。 |
| [OpenAI ExecPlans 固定源码](https://github.com/openai/openai-cookbook/blob/857eb0b0a3419b7868ea768f1de3ee906cf176e4/articles/codex_exec_plans.md) | 接手者不依赖聊天历史；正文包含必要结论、行动及可观察验收。没有移植其全部专用章节。 |
| Gemini CLI [项目上下文](https://geminicli.com/docs/cli/gemini-md/)、[规划模式](https://geminicli.com/docs/cli/plan-mode/) | 先读适用项目指导再研究方案。按实际宿主使用已有文件，不新建另一套配置。 |
| [Google Conductor new-track](https://github.com/gemini-cli-extensions/conductor/blob/6e8f9a860bcdd6a2c423473c12e745200688c633/skills/conductor-new-track/SKILL.md) | 对照需求类型、规格和计划的分工；保留既有授权，不引入固定多轮确认、自动安装和自动实施。 |
| GitHub Spec Kit [规格](https://github.com/github/spec-kit/blob/a4d571229e164e440f8950cac034607bae7b7518/templates/spec-template.md)、[计划](https://github.com/github/spec-kit/blob/a4d571229e164e440f8950cac034607bae7b7518/templates/plan-template.md)、[任务](https://github.com/github/spec-kit/blob/a4d571229e164e440f8950cac034607bae7b7518/templates/tasks-template.md)、[任务发布](https://github.com/github/spec-kit/blob/a4d571229e164e440f8950cac034607bae7b7518/extensions/github/commands/speckit.github.taskstoissues.md) | 对照需求、任务、验收映射和真实依赖；按目标项目选择验证方式；查重结合仓库和来源语义，不只匹配跨任务重复的编号。 |
| Matt Pocock [to-spec](https://github.com/mattpocock/skills/blob/abeeaf95660ba9e8b7c753eb38f441ca707a8823/skills/engineering/to-spec/SKILL.md)、[to-tickets](https://github.com/mattpocock/skills/blob/abeeaf95660ba9e8b7c753eb38f441ca707a8823/skills/engineering/to-tickets/SKILL.md) | 核对完整上下文和独立接手要求；沿用现有负责技能，不新增重复方法。源码定位作为带版本的证据，不把猜测路径固定成需求。 |
| [OpenSpec 规格驱动 schema](https://github.com/Fission-AI/OpenSpec/blob/0c737dc1b543249b38b0f4716816fcf493d894dd/schemas/spec-driven/schema.yaml)、[设计模板](https://github.com/Fission-AI/OpenSpec/blob/0c737dc1b543249b38b0f4716816fcf493d894dd/schemas/spec-driven/templates/design.md) | 分清问题、行为、设计和任务；只为真实复杂度展开设计，任务附完成验证，阻塞选择如实保留。 |

本次来源核对、当前技能复用关系及裁剪理由见[开发记录](.agents/skills-hub/dev/archive/changes/implemented/feature_2026-11-23-dev-issue/source-adaptations.md)。上游没有共同制定这份 Issue 流程；已发布的正文与本地契约如何同步是本项目的维护约定。

### 上下文交接

[Anthropic 长任务实践](https://www.anthropic.com/engineering/effective-harnesses-for-long-running-agents)、[上下文工程](https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents)和[后续 harness 实践](https://www.anthropic.com/engineering/harness-design-long-running-apps)用于对照进度、决定、证据与会话接续；[OpenAI Agents SDK handoffs](https://openai.github.io/openai-agents-python/handoffs/) 和 [context](https://openai.github.io/openai-agents-python/context/)用于区分交接目标、输入上下文与本地状态。项目未引入对应 SDK 或演示 harness。

### UI 设计、交互与动效

2026-12-25 将首屏构图、图像裁切与 CSS 像素校准、同屏动效取舍和宿主接入内化为本仓中文方法。[仓库来源与固定提交](.agents/skills-hub/dev/archive/changes/implemented/feature_2026-12-25-ui-craft/source/github.md)、[文章与标准](.agents/skills-hub/dev/archive/changes/implemented/feature_2026-12-25-ui-craft/source/web.md)、[公开讨论与核验边界](.agents/skills-hub/dev/archive/changes/implemented/feature_2026-12-25-ui-craft/source/x.md)及[方法对应表](.agents/skills-hub/dev/archive/changes/implemented/feature_2026-12-25-ui-craft/method.md)记录取舍。公开讨论仅用于寻找线索。未引入外部技能包、组件源码、字体、图片或脚本。共享检索与反例由本仓编写。

#### UI 微动效组件库

2026-12-25 对照用户指定的六条 X 公开仪表盘帖子与视频：Yasir（`@yasirahmadnoori`）的[浅色仪表盘特写](https://x.com/yasirahmadnoori/status/2134182633060094049)、[深色仪表盘全屏稿](https://x.com/yasirahmadnoori/status/2128373747698839657)与[去 AI 味重构短片](https://x.com/yasirahmadnoori/status/2136318444178198718)，Divan Raj（`@desdivj`）的[三端拖拽响应式报表短片](https://x.com/desdivj/status/2116841771401658791)，MD FARHAD HOSSEN（`@SkfarhadHossen`）的[动画仪表盘第二部四页短片](https://x.com/SkfarhadHossen/status/2136114675855339594)，以及 ▫️Jubayer（`@jubayer6910`）的[财务概览交互短片](https://x.com/jubayer6910/status/2133215638869143710)。按[逐帖原件校验、关键帧观察与映射](.agents/skills-hub/dev/changes/2026-12-25-dashboard-ui-motion/source/dashboard-posts.md)使用原生 HTML、CSS、SVG 与 Canvas 独立编写并拆分为 21 项独立离线组件（`dot-matrix-chart`、`kpi-balance-dots`、`kpi-income-bars`、`kpi-budget-meter`、`hatched-threshold-chart`、`petal-funnel`、`leader-proportion-bar`、`workload-rings`、`comparison-area-chart`、`brick-attribution-bars`、`bubble-quadrant-chart`、`concentric-intent-arcs`、`capsule-week-bars`、`crossover-line-chart`、`venn-overlap-chart`、`scrub-sparkline-table`、`granularity-spline-chart`、`striped-breakdown-bars`、`mirror-cashflow-chart`、`export-action-toast` 与 `responsive-report-shell`），并整理方法参考 `dashboard-motion.md`。补入可拖动阈值线、键盘擦洗、触摸操作、容器查询重排、多实例 SVG 编号隔离、高对比度与实时减少动效。原视频、原图、品牌图标与第三方代码均未随包分发。

2026-12-25 参考用户指定的本地门户加载画面和[组件时序](.agents/skills-hub/dev/changes/2026-12-25-rolling-logo-loader/source/portal.md)，用原生网页实现 `rolling-logo-loader`。分发示例使用自绘几何标志和程序绘制的曲线，未包含项目的品牌图片、截图或业务代码。

2026-12-23 将用户指定的 [HUHU 提醒时间原型](https://github.com/NAMEWTA/huhu/tree/9e591f9213eaeca08f765bbc19a251ef4db67c01/.agents/skills-hub/dev/changes/2026-12-22-git-graph-and-vault-files/prototype) 中的全天弧线、光点和读数反馈移回 `sunrise-time-picker`。按原型的 Lucide 图标调整内联路径，见 [Lucide 与 Feather 许可](licenses/lucide-1.37.0-LICENSE.txt)。离线示例不包含原型的任务数据或用户截图。

2026-12-21 参考 [Motion Primitives](https://github.com/ibelick/motion-primitives/tree/120f64f6ca60348e251f929e9c81f11ccbe45eda) 改写独立离线 HTML/CSS/JS 组件（当前 25 个组件保留改编代码许可，含吸收滑动数字做法的 flow-counter 和搜索工具栏 toolbar-dynamic），图标、演示数据和插图在本仓编写。Copyright (c) 2024 ibelick，按 [MIT 许可](licenses/motion-primitives-MIT.txt) 保留原文。当前运行包仅分发原生 HTML/CSS/JS 实现，不包含上游 TSX 源码、框架依赖或共享位图。历史版本对照见 [v0.1.82 取材与对应关系](https://github.com/NAMEWTA/skills-hub/blob/v0.1.82/.agents/skills-hub/dev/changes/2026-12-21-motion-primitives/source/motion-primitives.md)。

2026-12-19 查阅 [Uiverse Galaxy](https://github.com/uiverse-io/galaxy)、[Galaxy Design Skill](https://github.com/wujiezero/galaxy-design-skill/blob/6bda6e57111a4a128caa96ad8f8df64511c36941/SKILL.md)、[shadcn Registry](https://ui.shadcn.com/docs/registry) 和 [Storybook](https://storybook.js.org/docs/writing-stories)，用于分类、检索、源码交付与隔离演示。参考 [Video to UI](https://github.com/mmohajer9/video-to-ui/blob/795d851785670a5f7c41ac1565ed495f64e26eb0/skills/video-to-ui/SKILL.md) 和 [Motion2Code](https://github.com/lovisdotio/motion2code/blob/0f003288997604487df04c1b7a0586900d3e36bb/README.md) 的时间采样与对照思路，改为本地独立组件、真实操作和双节奏回放。

交互设计对照 [Emil Kowalski](https://emilkowal.ski/ui/great-animations)、[Apple Motion](https://developer.apple.com/design/human-interface-guidelines/motion)、[WAI 开关](https://www.w3.org/WAI/ARIA/apg/patterns/switch/)与[滑块](https://www.w3.org/WAI/ARIA/apg/patterns/slider/)。首批根据用户提供的两段录屏独立编写。相似手法参见 [Matteo 的主题开关](https://kura.design/finds/2131776178218561556)、[Arc Time Slider](https://codepen.io/nicolasjesenberger/pen/KKGJgWr) 和 [NumberFlow](https://number-flow.barvian.me/vanilla)。未确认录屏的原作者。仅研究设计及方法，未引入第三方框架源码或录屏素材。

2026-12-19 查阅用户指定的[观默（@guanmo_ai）发布的灯光面板视频](https://x.com/guanmo_ai/status/2134235291330200001/video/1)。依据画面独立实现五路调光、色温弧线、场景切换和保存反馈。补充键盘、触摸、按房间暂存和窄屏布局。发布者可核对，原设计和动画作者未确认。分发包不包含视频、截图或外部代码。

2026-12-19 查阅 [Max（@maxinspo）的推荐帖和视频](https://x.com/maxinspo/status/2133856551832093171/video/1)。画面页脚指向观默维护的 [UI Moments](https://github.com/guanmo-ai/ui-moments/blob/a82d4693aa965034e676f0abf3bd4fcbdac8243c/README.md)。按画面独立绘制和编写 36 个独立原子微交互组件（按语义归入 `buttons`、`inputs`、`switches`、`navigation`、`sliders`、`progress`、`feedback` 与 `icons`），补入可操作状态、失败恢复、键盘、高对比度与减少动效。原帖所列 14 个仓库仅用于核对工具分工，见[固定版本、时间点与适用范围](.agents/skills-hub/dev/archive/changes/implemented/feature_2026-12-19-ui-motion/source/everyday-actions.md)。没有引入外部实现、原片、图标文件或音乐。

2026-12-20 查阅用户指定的 [Sean Galt（@seanaiux）的上传动效](https://x.com/seanaiux/status/2134348056061477058/video/1)、[taqib（@retaqib）的 404 页面](https://x.com/retaqib/status/2134299040590496140/video/1)和 [aadi👀（@AadiChowdhury7）的饮水卡](https://x.com/AadiChowdhury7/status/2134355586468684206/video/1)。署名按帖子发布者记录。依据[画面与动作时间点](.agents/skills-hub/dev/archive/changes/implemented/feature_2026-12-19-ui-motion/source/three-clips.md)独立绘制点阵、几何图形、像素水面和鱼，补入请求取消与重试、方阵锁定、键盘和减少动效。未分发原视频、音频、截图或外部实现。

2026-12-21 查阅 [Saif（@saifcreative_）的标签栏](https://x.com/saifcreative_/status/2134677883377652071/video/1)和 [Howz Nguyen（@howznguyen）发布的天气卡](https://x.com/howznguyen/status/2134614799950745971/video/1)。后者在正文将 [Dither Weather](https://knowns-ui.com/docs/dither-weather) 署名为 @knowns_ui。依据[取帧与动作记录](.agents/skills-hub/dev/archive/changes/implemented/feature_2026-12-21-fluid-tabs-weather/source/clips.md)独立绘制胶囊、图标、天气点阵和温度字形。补充键盘、减少动效和回放接管，天气使用离线示例。未分发原片、音频、截图或外部代码。

2026-12-22 对照 [Aymen（@aymenpursue）发布的帖子和短片](https://x.com/aymenpursue/status/2134967199630852445?s=19)及用户提供的像素开关录屏，独立绘制液滴玻璃导航、线稿图标、点阵和像素开关，补入真实输入、中断与减少动效。发布者与原设计作者分别记录，两段原片的设计作者均未核实。帖中 14 个仓库用于核对技术分工。[affectUI](https://github.com/flohoeller/affectui) 的公开说明、技能、主题和检查表用于研究单文件组件、宿主状态、品牌变量与人工审批。详见[版本、取帧和迁移边界](.agents/skills-hub/dev/archive/changes/implemented/feature_2026-12-22-ui-design-motion-upgrade/source/references.md)。未引入第三方实现、组件文件、图标包、音频或视频。

2026-12-25 对照 half（@halfxai）发布的[半秒动效帖与视频](https://x.com/halfxai/status/2136105369546207293)，核对正文指向的 interior、NumberFlow、react-rewards、SpinKit、lucide-animated、Meteocons、Micron、Magic UI、SmoothUI 和 tailwindcss-motion。按[十项版本、逐格时间点与取舍](.agents/skills-hub/dev/changes/2026-12-25-halfxai-motion/source/half-second.md)独立编写并拆分为 24 个独立原子组件（按语义归入 `feedback`、`buttons`、`inputs`、`switches`、`date-time`、`lists`、`overlays`、`progress`、`typography`、`icons`、`visualization` 与 `gestures`），补入真实输入、异步取消、键盘、高对比度与减少动效。原片、音轨、署名图形、项目示例、图标和第三方代码均未随包分发。

#### 设计与审查依据

2026-12-22 查阅 Batuhan Karasakal 的 [ux-writing](https://github.com/batuhankarasakal/Skills/tree/63f63a8ae0d8cafcf26c31509aab0cf95c485395/skills/ux-writing)（[MIT](https://github.com/batuhankarasakal/Skills/blob/63f63a8ae0d8cafcf26c31509aab0cf95c485395/LICENSE)，Copyright (c) 2026 Batuhan Karasakal）。参考按界面时刻组织文案、英文长度预算、术语表、语气、复数和页面复核方法。中文说明、双语用词示例与项目审计流程由本仓编写，未复制或改写来源工具代码。见[文件摘要与取舍](.agents/skills-hub/dev/archive/changes/implemented/feature_2026-12-22-ui-design-motion-upgrade/source/references.md)。

2026-12-21 对照 Sreenath 的[风险工作台](https://x.com/SriNath693/status/2134667268802101715/video/1)和[团队聊天](https://x.com/SriNath693/status/2129586469782364393/video/1)、陈大黄的 [Tone UI 十一项原则](https://x.com/realchendahuang/status/2134677260791935092)及[原则定义 95cdb92](https://github.com/realchendahuang/tonenote/blob/95cdb924accd12f6c476fc4a340bee9fd6238240/packages/core/src/principles.ts)。用于工作区分组、视觉主次、业务命名、反馈和输入恢复。片中尺寸与配色比例只作局部参考。见[取帧、依据和取舍](.agents/skills-hub/dev/archive/changes/implemented/feature_2026-12-21-product-design-references/source/references.md)。运行包使用本仓方法与原创校样示例，未引入原片或外部实现。

2026-12-20 按[用户的随机码示例和重构要求](.agents/skills-hub/dev/archive/changes/implemented/refactor_2026-12-20-product-ui/source/inline-layout.md)把字段与直接操作优先同行写入布局审查，补充换行、缺位与整表提交的边界。技能组织参考当日核对的 OpenAI [Build skills](https://learn.chatgpt.com/docs/build-skills)、Anthropic [Claude Code Skills](https://code.claude.com/docs/en/skills) 和 [Skill authoring best practices](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/best-practices)。入口说明适用任务和执行步骤，分支直达包内参考，删去通用说明与重复检查，保留可实际操作的反例和复验。未引入宿主专属配置。

2026-12-20 根据[用户提供的 14 条经验](.agents/skills-hub/dev/archive/changes/implemented/refactor_2026-12-20-product-ui/source/request.md)调整产品界面精修。单套无衬线字体、三档字号、常规字重和替换 Lucide 属于本项目的产品预设。以下公开资料于同日核对，用于研究方法与适用边界。中文步骤、案例、交互和测试由本项目编写，未引入外部技能、实现、字体或图标文件。

| 研究资料 | 采用的判断与范围 |
| --- | --- |
| Brian Fioca 等，OpenAI [前端设计指南](https://developers.openai.com/blog/designing-delightful-frontends-with-gpt-5-4)，2026-03-20 | 用真实内容确定任务、检查容器是否必要、按设备和状态复验。产品工作台与营销首屏分开判断。 |
| Anthropic [Claude Code 前端设计插件](https://claude.com/marketplace/plugins/frontend-design)及[技能正文](https://github.com/anthropics/skills/blob/41bbe19d1a1a7eaab5e7bb9050a417e5c6cffc8f/skills/frontend-design/SKILL.md) | 识别无意义的眉题、编号、中圆点和末尾箭头，按业务含义决定去留。设计方向服从项目与用户选择。 |
| Rustin Banks，Google [Gemini 3 与 Stitch](https://blog.google/innovation-and-ai/models-and-research/google-labs/stitch-gemini-3/)，2025-12-10，Google Labs [DESIGN.md 设计理念](https://github.com/google-labs-code/design.md/blob/780fa38538b5cd3d6eeea8ed14657f99b861de7c/PHILOSOPHY.md) | 把相邻画面串成操作路径，记录角色的使用意图。保留项目原有主题与 CSS 值源，无需接入外部服务。 |
| Katie Sievert，Twitter（现 X）工程团队[组件化设计实践](https://blog.x.com/en/engineering/buildingfasterwithcomponents)，2019-07-16 | 从共享组件和主题追到调用处，核对图标与变量变更的影响。此文讨论组件复用，未用来归因用户清单。 |
| Vercel Labs [Web 界面指南](https://github.com/vercel-labs/web-interface-guidelines/blob/4ecfb9fb8d1d3b7009674869b3aaee2f904042e1/AGENTS.md)，Addy Osmani、Barry Pollard [优化 CLS](https://web.dev/articles/optimize-cls)，2025-02-07 更新 | 核对稀疏内容、等待、错误与恢复。为资源和可变内容留出空间，区分指标与交互中的实际位移。 |
| W3C [输入标签与说明](https://www.w3.org/WAI/WCAG22/Understanding/labels-or-instructions.html)、[状态消息](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html)、[重排](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html)，GOV.UK [输入框](https://design-system.service.gov.uk/components/text-input/)与[错误提示](https://design-system.service.gov.uk/components/error-message/) | 删文案时保留可见输入依据、结果与纠错办法。核对辅助技术能感知的消息和窄屏重排，视觉偏好不充当无障碍标准。 |

布局方法适配自 DeepSeek 的 [alignment.md](https://github.com/deepseek-ai/deepseek-harness/blob/4b399c39a6d1479cd84ca591b4d7c88e24d38a96/.agents/skills/dsh-client-ui-ux/references/alignment.md) 与 [spacing.md](https://github.com/deepseek-ai/deepseek-harness/blob/4b399c39a6d1479cd84ca591b4d7c88e24d38a96/.agents/skills/dsh-client-ui-ux/references/spacing.md)。项目取证、语义别名和落地页转化方法继续适配 Elaya 的设计技能。两项来源及内嵌 taste-skill 的原许可见本页材料表。各文件的采用范围保存在对应材料子清单。

2026-11-29 的[研究记录与固定来源](.agents/skills-hub/dev/archive/changes/implemented/feature_2026-11-29-dev-ui-design/source/github-issue-24.md)列出作者、版本、链接和具体取舍。分发包读者可查阅[公开研究与来源索引](https://github.com/NAMEWTA/skills-hub/issues/24)。OpenAI 与 Anthropic 的方法用于对照项目取证与独立评价，Google DESIGN.md、Stitch、Fluent 2 和 Material 用于对照角色与值源。Apple、xAI 与 VoltAgent 的案例用于区分产品任务与品牌风格。Impeccable 和 Vercel 提供页面目的、可达性与复验方面的参考。菜单参考 Floating UI、Radix 与 WAI-ARIA APG。尺寸与对比度按 WCAG 2.2，几何按 Reicon 实现。动效与测量参考 Apple、Fluent、Android、Motion、Chrome、MDN 和 Playwright。上述研究以链接与方法摘要保存；运行包使用本项目的中文方法。极简预设中的视觉比例、字级、间距和延时起点来自用户方案。

本次分发沿用已有 MIT 许可原件。外部项目仅作研究对照，没有新增复制其实现、字体、图标、品牌资产或网页全文。OpenAI 插件的许可依据为插件清单声明；Vercel 正文的许可依据为 web-interface-guidelines 仓库。固定 Apache-2.0、MIT、Geist OFL 以及品牌素材各自的依据按研究记录区分。

### UI 细节审美与原创案例

2026-12-04 的 [Issue #27](https://github.com/NAMEWTA/skills-hub/issues/27)及[本次来源快照](.agents/skills-hub/dev/archive/changes/implemented/feature_2026-12-04-ui-micro-aesthetics/source/github-issue-27.md)保存研究过程、来源身份与舍弃范围。本次新增中文诊断、条件与反例、离线 HTML/CSS/JS 和 SVG 示意图由本项目编写，没有引入来源的实现代码、字体、品牌图片或网页全文。

| 固定研究来源 | 本次采用的判断与本地落点 | 适配边界 |
| --- | --- | --- |
| OpenAI [frontend-app-builder](https://github.com/openai/plugins/blob/981b02c0c44058b595f3b4180002c3ae3c806d40/plugins/build-web-apps/skills/frontend-app-builder/SKILL.md)，插件清单声明 MIT | 真实项目和内容取证、功能范围、浏览器复验 → `visual-refinement.md` 的诊断与收尾 | 沿用用户设计系统与本项目既有预设，未复制构建流程或安装外部工具。 |
| Anthropic [frontend-design](https://github.com/anthropics/skills/blob/6e83444ffacecd38b93d1be8381967de84a427f6/skills/frontend-design/SKILL.md)，Apache-2.0 | 内容与任务支撑设计选择 → 模板化症状及保留理由 | 不把来源中的风格偏好转换成全局禁用字体或颜色清单。 |
| Impeccable [polish](https://github.com/pbakaus/impeccable/blob/1ca3ca27274107e6e129228a6dc32b67dcc833d3/skill/reference/polish.md)、[typeset](https://github.com/pbakaus/impeccable/blob/1ca3ca27274107e6e129228a6dc32b67dcc833d3/skill/reference/typeset.md)、layout、harden，Apache-2.0 | 局部层级、对齐、留白、真实长短内容与状态 → 现有 layout-review、product-ui 与 C2–C6 | 原创整理适用条件；不复制整套技能或将拉丁字形度量强加于中文。 |
| Vercel [web-design-guidelines](https://github.com/vercel-labs/agent-skills/blob/5a37a6329fbad3666c3207392a6a7c0110e92efb/skills/web-design-guidelines/SKILL.md)与[规范正文](https://github.com/vercel-labs/web-interface-guidelines/blob/434b7f91364665f2f733b310ec54809bf8f37937/README.md)，MIT；Ibelick [baseline-ui](https://github.com/ibelick/skills/blob/d6b14c379c5b5450d2a2584e27ee722a799d30fb/skills/baseline-ui/SKILL.md)，MIT | 溢出、文本平衡、数字字形、状态和可达性 → 中文排版、数字、操作状态方法 | 只在实际任务与字体支持时启用，保留自然换行与目标项目已有规则。 |
| W3C [中文排版需求 2026-11-04 草案](https://www.w3.org/TR/2026/DNOTE-clreq-20261104/)、[WCAG 2.2](https://www.w3.org/TR/WCAG22/)及 [2.5.3 Label in Name 解释](https://www.w3.org/WAI/WCAG22/Understanding/label-in-name.html) | 标点、混排、颜色角色、目标尺寸与状态切换后的可见标签/可访问名称 → layout-review、minimal-style、product-ui | 中文排版需求是 Group Note Draft；规范、解释、设计启发与项目预设分别说明。 |

Grok 官方[设计师指南](https://docs.grok.com/build/agents-window/guides/designers)及 [xai-org/grok-build 固定快照](https://github.com/xai-org/grok-build/tree/2bdd1d6a6369de0e8c68132ea4539e9abd9e14a8)用于核对设计迭代和真实浏览器验证的能力边界。[byron-public/grok-build-skills](https://github.com/byron-public/grok-build-skills/tree/78f7974d4550b784347ca74e3c423ba373abc350)属于社区归档，维护者声称其来源于 Grok；本次未核实整个技能包的独立再分发许可，因此只记录研究观察，没有复制、翻译或分发该包。其 44px 等简写没有替代 WCAG 的具体等级和适用条件。

原有材料快照、独立中文运行包及逐文件采用映射未由本次研究批量刷新；已有许可文件继续保留。案例数字、任务数据和图形为教学用途，不代表附件中不可辨认的原始像素或文案。

### 原型与设计验证

主要复制适配来自已收录的 Speculo、Matt 和 pstack。Speculo 的[原型入口](https://github.com/NAMEWTA/Speculo/blob/994a64427a6784053dd092a86713870062cfde2f/template/workflows/specdev/specdev-p-prototype/SKILL.md)、[证据方法](https://github.com/NAMEWTA/Speculo/blob/994a64427a6784053dd092a86713870062cfde2f/template/workflows/specdev/specdev-p-prototype/references/design-evidence.md)和[完整引用示例](https://github.com/NAMEWTA/Speculo/blob/994a64427a6784053dd092a86713870062cfde2f/template/workflows/specdev/specdev-p-prototype/references/design-evidence-example.md)提供直接代码证据与同场景对照方法。

补充对照包括 Matt 的 [prototype](https://github.com/mattpocock/skills/blob/5863806dd4e15c63174bee4e7515a4256792ecfa/skills/engineering/prototype/SKILL.md)、[LOGIC](https://github.com/mattpocock/skills/blob/5863806dd4e15c63174bee4e7515a4256792ecfa/skills/engineering/prototype/LOGIC.md)、[UI](https://github.com/mattpocock/skills/blob/5863806dd4e15c63174bee4e7515a4256792ecfa/skills/engineering/prototype/UI.md)，以及 pstack 的[原型方法](https://github.com/cursor/plugins/blob/3fa33bb0f927bea2ccacd48a3cfda95145fb6bae/pstack/skills/poteto-mode/playbooks/prototype.md)、[Experience First](https://github.com/cursor/plugins/blob/3fa33bb0f927bea2ccacd48a3cfda95145fb6bae/pstack/skills/principle-experience-first/SKILL.md)和[视觉对齐](https://github.com/cursor/plugins/blob/3fa33bb0f927bea2ccacd48a3cfda95145fb6bae/pstack/skills/poteto-mode/playbooks/visual-parity.md)。

| 参考 | 对应内容 |
| --- | --- |
| OpenAI [Figma 实施技能](https://github.com/openai/skills/blob/0e7823cca07bc2cbf34718a383f9ae92525be6a5/skills/.curated/figma-implement-design/SKILL.md)、[前端设计](https://learn.chatgpt.com/use-cases/frontend-designs)、[页面内反馈](https://openai.com/index/codex-for-almost-everything/) | 项目设计上下文、token、浏览器状态与视口核对 |
| Anthropic [frontend-design](https://github.com/anthropics/skills/blob/41bbe19d1a1a7eaab5e7bb9050a417e5c6cffc8f/skills/frontend-design/SKILL.md)、[web-artifacts-builder](https://github.com/anthropics/skills/blob/ef740771ac901e03fbca3ce4e1c453a96010f30a/skills/web-artifacts-builder/SKILL.md)、[应用开发 harness](https://www.anthropic.com/research/harness-design-long-running-apps)、[端到端验证](https://www.anthropic.com/research/effective-harnesses-for-long-running-agents) | 视觉约束、HTML 交付与实际用户路径验证 |
| Google [Gemini Canvas](https://blog.google/products-and-platforms/products/gemini/gemini-collaboration-features/)、[Stitch](https://blog.google/innovation-and-ai/models-and-research/google-labs/stitch-ai-ui-design/) | 代码预览、交互修改与完整用户旅程 |
| obra/superpowers [visual companion](https://github.com/obra/superpowers/blob/22f0b463e7a5e579904dd6211a520321035526f7/skills/brainstorming/visual-companion.md) | 视觉问题与概念澄清的区分、真实反馈 |
| GitHub Spec Kit [spec template](https://github.com/github/spec-kit/blob/e210504aa09c9273a38bba665b12b8088468c96f/templates/spec-template.md) | 用户旅程、独立验证与行为边界 |

确认原型对可见效果的优先级是本项目的开发约定，不代表上述来源共同制定的标准。

### 运维工具与工程方法

| 参考 | 对应内容 |
| --- | --- |
| [Ansible check/diff](https://docs.ansible.com/projects/ansible/latest/playbook_guide/playbooks_checkmode.html) | 后端预览、真实执行与输出保密的区别 |
| [Rundeck Executions](https://docs.rundeck.com/docs/manual/07-executions.html) | node/step、输出、再次运行与中断核对 |
| Docker Compose [logs](https://docs.docker.com/reference/cli/docker/compose/logs/) / [restart](https://docs.docker.com/reference/cli/docker/compose/restart/) | 有界日志与实例重启语义 |
| Google SRE [Incident Response](https://sre.google/workbook/incident-response/) / [Postmortem Culture](https://sre.google/sre-book/postmortem-culture/) | 事件记录、恢复、根因与可执行复盘 |
