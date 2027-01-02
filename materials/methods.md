# 工程实践与方法参考

本页仅供维护者核对方法来源。按工程问题维护已核范围、版本或日期、证据强度、取舍和重查条件。登记过的整包材料复用[父清单](manifest.tsv)与子清单。只研究方法的项目不进入同步队列，不存逐篇索引、原文集或本机路径。旧研究结论依当时版本理解。

## 持续跟踪的工程问题

| 工程问题与跟踪入口 | 已核范围与边界 | 当前取舍与重查条件 |
| --- | --- | --- |
| [从技能选择到会话派遣](#从技能选择到会话派遣) · Noodle（[调度](noodle-schedule/manifest.tsv)、[执行](noodle-execute/manifest.tsv)、[质量](noodle-quality/manifest.tsv)、[对抗审查](noodle-adversarial-review/manifest.tsv)、[概念](noodle-docs-concepts/manifest.tsv)、[原则](noodle-principles/manifest.tsv)） | 2027-01-02 已按 6 个纯 MIT 子目录（36 文件）正式入清单并完成中文对照与逐文件运行映射；未启动上游程序 | 已落地至 `agents` 域（极简 YAML、7 列 6 态总账、默认阻断、熔断、通道能力与只读态势工具；明确不引入 `manual`/`supervised`/`auto` 人工确认档位）。调度协议、能力加载或恢复机制变化时复查 |
| 开发指令、交接与事故复用 · [Alma](https://github.com/yetone/alma/tree/df7b74cbd6466a785febf8e96d08c0a9d4b6b1a3) | 2026-12-26 全量复核复盘目录 571 篇条目（区分跨项目通用经验与原项目专属/重复案例）及结构、故障信号，抽查相关项目规则、交接、实现与测试。未独立复现全部故障，不能据此推断全部开发均由 AI 完成 | 采用动工前查旧故障、从症状检索保护、修复后查正常对照；将可跨项目复用的技术错误经验收拢为 10 项带参考目录与元数据的 `tech` 专项，剔除私有库与非通用窄域技能。保留本仓知识归属与授权边界。交接、回归保护、事故复发机制或主流技术栈演进时复核 |
| 项目知识的写入、归档与复用 · [DeepSeek Harness](deepseek-harness/manifest.tsv) | 已收录技能的范围与版本见[材料清单](manifest.tsv)，不代表审过整个工程 | 区分当前知识、历史事实与验收证据。入口、归档策略或读取顺序变化时，用本仓旧任务恢复场景验证，独立决定是否调整 |

## 整合内容的修改范围

### 双宿主审查、复验与交付方法

- `dev-review` 采用 DeepSeek 的[审查方法](https://github.com/deepseek-ai/deepseek-harness/blob/9e7a0955611d0ce6ad198b8b750cbb90ee1d120b/.agents/skills/dsh-code-review/SKILL.md)、[公开内容检查](https://github.com/deepseek-ai/deepseek-harness/blob/9e7a0955611d0ce6ad198b8b750cbb90ee1d120b/.agents/skills/dsh-public-content-check/SKILL.md)及[预设对照](https://github.com/deepseek-ai/deepseek-harness/blob/9e7a0955611d0ce6ad198b8b750cbb90ee1d120b/.agents/skills/dsh-pre-push-checks/SKILL.md)。`dev-pr` 采用[公开影响和测试披露](https://github.com/deepseek-ai/deepseek-harness/blob/9e7a0955611d0ce6ad198b8b750cbb90ee1d120b/.agents/skills/dsh-pr-description/SKILL.md)，`dev-archive` 对照[归档与历史判断](https://github.com/deepseek-ai/deepseek-harness/blob/9e7a0955611d0ce6ad198b8b750cbb90ee1d120b/.agents/skills/dsh-archive-agent-notes/SKILL.md)，`dev-debug` 与 `dev-verify` 分别采用错误例外核对与日期用例方法。项目命令、专用配置及例外标记只在适用时使用。[MIT](../licenses/deepseek-harness-MIT.txt)
- `dev-guardrails` 与 `dev-review` 分别整合 pstack 的[指令精简](https://github.com/cursor/plugins/blob/04a5bf5f4f06732e9802b35828ba074a2c94676c/harness/pstack/claude-code/skills/no-prose/SKILL.md)和[评测](https://github.com/cursor/plugins/blob/04a5bf5f4f06732e9802b35828ba074a2c94676c/harness/pstack/claude-code/skills/poteto-mode/playbooks/eval.md)。保留分组、消融与反例，按授权和实际工具选择执行与裁判，不绑定模型。[MIT](../licenses/pstack-MIT.txt)
- 采用 Matt Pocock [6634aff 的工程方法](https://github.com/mattpocock/skills/tree/6634aff3416b6cd9cc6ac825ab68349096ff35eb/skills/engineering)与[生产力方法](https://github.com/mattpocock/skills/tree/6634aff3416b6cd9cc6ac825ab68349096ff35eb/skills/productivity)。在本项目的规格、工单、提交与授权范围内整合工作区两轴审查、领域建模、交接、原型、测试替身及草稿复核。Home 继续按[协调方法 ea](https://github.com/mattpocock/skills/blob/6634aff3416b6cd9cc6ac825ab68349096ff35eb/skills/in-progress/ea/SKILL.md)保留用户决定权。领域用语参见 Martin Fowler 的[限界上下文](https://martinfowler.com/bliki/BoundedContext.html)。[MIT](../licenses/mattpocock-skills-MIT.txt)
- `dev-writing` 采用 Matt Pocock 的[实验性库文档站方法](https://github.com/mattpocock/skills/tree/fe3b143d813e0d9f0b22531e4e4c5f239745d643/skills/in-progress/perfect-docs)。保留学习图、每种入口的快速入门、手工文风审查及五项检查；生成参考核对实际签名和人工说明，URL 稳定期及是否接入 CI 依目标项目约定。[MIT](../licenses/mattpocock-skills-MIT.txt)
- `dev-plan` 采用 Matt 的[父项标题与引用](https://github.com/mattpocock/skills/blob/fe3b143d813e0d9f0b22531e4e4c5f239745d643/skills/engineering/to-tickets/SKILL.md)。`dev-issue` 采用[父项内可认领项查询](https://github.com/mattpocock/skills/blob/fe3b143d813e0d9f0b22531e4e4c5f239745d643/skills/engineering/setup-matt-pocock-skills/issue-tracker-github.md)的范围、次序、筛选和后备读法，单独处理缺失依赖和写入授权。`dev-build` 采用[固定实现提交并追加修正](https://github.com/mattpocock/skills/blob/fe3b143d813e0d9f0b22531e4e4c5f239745d643/skills/engineering/implement/SKILL.md)，以已有授权和项目流程为准，同时支持只审工作区的请求。[MIT](../licenses/mattpocock-skills-MIT.txt)
- `dev-archive` 核对 Matt 的[ADR 替代方法](https://github.com/mattpocock/skills/blob/6634aff3416b6cd9cc6ac825ab68349096ff35eb/skills/engineering/domain-modeling/ADR-FORMAT.md)，对部分替代及无 Git 环境保留可引用的旧理由、例外和后继关系。[MIT](../licenses/mattpocock-skills-MIT.txt)
- `dev-verify` 参考固定版 Archify 的[验证上下文](https://github.com/tt-a1i/archify/blob/3dccf81688933b5a019b2487c806ccf2c54e840b/archify/modules/code-analysis/lib/verification-context.mjs)与[复查实现](https://github.com/tt-a1i/archify/blob/3dccf81688933b5a019b2487c806ccf2c54e840b/archify/modules/code-analysis/lib/verification.mjs)，将原任务归属、配置、基线和观察结论纳入通用复验。`dev-pr` 按已固定的 PR base/head 引用该证据。Archify 的独立中文包继续使用原有运行映射及许可条款。[Archify 许可](../THIRD_PARTY_NOTICES.md#archify)
- `dev-ui-design` 的可见焦点方法参考 Google 的[非模态浮层](https://github.com/GoogleChrome/modern-web-guidance/blob/9eb7c2884b645e85d6da1731fcaa96f5146f01a6/skills/modern-web-guidance/guides/ui-components/dialog.md)与[初始滚动目标](https://github.com/GoogleChrome/modern-web-guidance/blob/9eb7c2884b645e85d6da1731fcaa96f5146f01a6/skills/modern-web-guidance/guides/ui-behaviors/scroll-target-on-load.md)。实际按键、焦点与可见位置的取证沿用 `dev-verify`。两份源指南仍按独立中文包逐文件映射。[CC-BY 4.0](../licenses/modern-web-guidance/CC-BY-4.0.txt)
- `dev-statechart` 将 pstack 固定提交 [`2c2c4f1991c216e7e861971c072ce52c1fb5a8e0`](https://github.com/cursor/plugins/tree/2c2c4f1991c216e7e861971c072ce52c1fb5a8e0/harness/pstack/claude-code/skills/statechart) 的 Lean 事实处理、审计和两种图移植到现有 Node.js 命令，保留 TLC 模式。本地由 Lean/Lake 版本核验、隔离执行和已校验的外部 `Extract.lean` 提供真实事实；提取组件的固定来源和摘要见[运行说明](../skills/dev/dev-statechart/references/runtime.md#lean-工具)。固定测试数据留在材料，用于捕获回放。实跑与捕获回放分别记录。[MIT](../licenses/pstack-MIT.txt)

自有领域的运行内容在完整方法基础上作中文翻译，并调整技能名称、项目路径、宿主能力与职责归属。来源语境保存在 `materials/`，本地差异记录在子清单的 `adaptation` 字段。

- `dev-goal` 的批次推进方法参考 Speculo 的目标计划与接续，跨 Change 交付点和 Goal 文本按本项目记录方式组织。pstack 的持续项目协调由 `dev-parallel` 承接，独立与堆叠 PR 队列由 `dev-pr` 承接。
- `dev-plan` 采用 Matt Pocock 的 [to-tickets](https://github.com/mattpocock/skills/blob/4ae2317ddb22b046e26455e4f9c9b3aaaf62212d/skills/engineering/to-tickets/SKILL.md) 垂直切片和显式阻塞方法，以及 Speculo 的 [实施切片与 Tickets](https://github.com/NAMEWTA/Speculo/blob/994a64427a6784053dd092a86713870062cfde2f/template/workflows/specdev/specdev-t-tickets/SKILL.md) 中的原型引用、覆盖检查、独立接手与进展记录约定。本项目的实施规划先保存本地票据，再汇总 DAG，外部事项可按授权链接到共享版本。
- Dev 的三项持久化入口采用 Matt Pocock 的 [本地 Markdown 跟踪约定](https://github.com/mattpocock/skills/blob/6f7f7831a625f040a8e06a0e7954826b87ce775a/skills/engineering/setup-matt-pocock-skills/issue-tracker-local.md)、[grill-with-docs](https://github.com/mattpocock/skills/blob/6f7f7831a625f040a8e06a0e7954826b87ce775a/skills/engineering/grill-with-docs/SKILL.md) 与 pstack 的 [追加决策轨迹](https://github.com/cursor/plugins/blob/b7b93c36be9bcc36a74db438e0fd385d660bc559/harness/pstack/claude-code/skills/show-me-your-work/SKILL.md) 和 [多阶段规划](https://github.com/cursor/plugins/blob/b7b93c36be9bcc36a74db438e0fd385d660bc559/harness/pstack/claude-code/skills/poteto-mode/playbooks/multi-phase-plan.md)。项目沿用 Change 目录，独立访谈追加 `decisions.md`，正式规格保存 `spec.md`，正式规划保存 `plan.md` 和票据，执行时按实际结果写同名报告。
- `dev-build` 保留 Matt Pocock 的任务图实施方法，工作树创建、组合验证与集成转由 `dev-worktree` 承接。pstack 的工作树与额外磁盘清理方法及只读审计工具归 `dev-worktree`。本项目采用独立集成树生成双亲提交，并按 Git 的索引状态处理冲突。
- 工作树和冲突处理的行为参考包括 [Git 工作树](https://git-scm.com/docs/git-worktree)、[Git 合并](https://git-scm.com/docs/git-merge)、[GitHub 合并方式](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/configuring-pull-request-merges/about-merge-methods-on-github)、[Codex](https://learn.chatgpt.com/docs/environments/git-worktrees)、[Claude Code](https://code.claude.com/docs/en/worktrees)、[Gemini CLI](https://github.com/google-gemini/gemini-cli/blob/main/docs/cli/git-worktrees.md)、[Antigravity](https://antigravity.google/docs/projects)与 [Cursor](https://cursor.com/docs/configuration/worktrees)。宿主资料用来核对其路径、基线与保留边界，仓库内检出及交付约定由本项目定义。
- `dev-handoff` 采用 Matt handoff 及 pstack session-pickup、pause-safely 方法，把临时交接改为项目持久资料，并适配技能调用、既有授权和恢复核对。
- `dev-prototype` 采用 Speculo 的原型证据方法、采购申请引用示例，以及 Matt/pstack 的完整探索方法。采购示例只分发必要 HTML/CSS/JS，不包含来源画廊的照片、品牌字体或图标库。
- 旧版 `tools-herdr` 曾保留完整 CLI 方法；客户端启动示例与按 pane 的 task/report 文件通信属于本地扩展。
- `tools-herdr-core` 由用户明确选用。运行版保留客户端启动示例、完整终端地址核对、投递和按授权回收。原有编号任务、回执和清单已提炼到 [agents-dispatch](../skills/agents/agents-dispatch/references/persistence.md)，以派遣编号区分尝试，同一会话可连续接收相关任务。许可原文与现有 Herdr Apache 2.0 文件字节相同。
- `system-clash-proxy-config` 中的 Linux 方法源于在 Linux 主机上实测的出口切换和故障验收。用 [Clash Verge Rev v2.5.2](https://github.com/clash-verge-rev/clash-verge-rev/releases/tag/v2.5.2)、[Mihomo TUN](https://wiki.metacubex.one/en/config/inbound/tun/)、[Mihomo DNS](https://wiki.metacubex.one/en/config/dns/)、[nftables hooks](https://wiki.nftables.org/wiki-nftables/index.php/Netfilter_hooks) 和 [systemd 启动目标](https://www.freedesktop.org/software/systemd/man/latest/systemd.special.html)核对组件行为。技能采用本项目编写的操作方法与验收步骤。
- 新版订阅覆写以用户提供的脚本为底稿。2026-12-03 对照了 [Clash Party 配置生成器](https://github.com/mihomo-party-org/clash-party/blob/8cf3515a20c0d73ceb077a9ab831e791fa4b8e6d/src/main/core/factory.ts)、[Verge 订阅脚本](https://www.clashverge.dev/guide/script.html)、[Mihomo 规则](https://wiki.metacubex.one/config/rules/)、[策略组](https://wiki.metacubex.one/config/proxy-groups/)和[代理集合](https://wiki.metacubex.one/config/proxy-providers/)的运行语义。系统方法参考 [Microsoft 出站规则优先级](https://learn.microsoft.com/en-us/windows/security/operating-system-security/network-security/windows-firewall/rules)、[域名规则限制](https://learn.microsoft.com/en-us/windows/security/operating-system-security/network-security/windows-firewall/dynamic-keywords)、[Apple TN3165](https://developer.apple.com/documentation/technotes/tn3165-packet-filter-is-not-api)和 [nft 手册](https://netfilter.org/projects/nftables/manpage.html)。这些依据用于区分订阅策略、主机出口限制和会话域名识别。
- Mihomo v1.19.33 的[通配符实现](https://github.com/MetaCubeX/mihomo/blob/v1.19.33/component/wildcard/wildcard.go)、[代理集合解析](https://github.com/MetaCubeX/mihomo/blob/v1.19.33/adapter/provider/provider.go)与[健康检查请求](https://github.com/MetaCubeX/mihomo/blob/v1.19.33/adapter/adapter.go)用于核对域名匹配、筛空处理和 DNS 主备探测。
- Windows DNS 泄露剧本来自分组查询实测。结合 [Mihomo TUN 文档](https://wiki.metacubex.one/config/inbound/tun/#strict-route)、v1.19.35 的[参数比较](https://github.com/MetaCubeX/mihomo/blob/v1.19.35/listener/config/tun.go)和[监听重建](https://github.com/MetaCubeX/mihomo/blob/v1.19.35/listener/listener.go#L475-L510)核对严格路由与热加载风险。Clash Verge Rev v2.6.0 的[正常退出流程](https://github.com/clash-verge-rev/clash-verge-rev/blob/v2.6.0/src-tauri/src/feat/window.rs)和[配置保存](https://github.com/clash-verge-rev/clash-verge-rev/blob/v2.6.0/src-tauri/src/config/config.rs)用于核对退出回写。
- ops 将调查、经验和只读观测方法适配到本领域的 registry、run、项目资料与实际工具能力。领域之间不因此产生自动安装依赖。
- home 采用 Matt 的直接负责人、上下文指针、按主题组织知识和交接资料方法，将来源中常驻会话、固定回顾频率和整套开发链改为用户按需选择的项目协作；现行知识、历史和用户配置分别由所属技能维护。nanobot 的记忆方法适配为 `.agents/skills-hub/home/` 下的 Markdown，保留项目当地知识归属，不接入其全局工作区、私有 history.jsonl、游标或 Dream 运行时。具体来源和研究取舍见 [Home 来源](#home-来源与适配)。
- Home 入口与可选合作风格的组织参考 Agent Skills、OpenAI、Claude、Gemini、Grok、GitHub 的官方发现机制，以及 Orca 的生成/用户文件生命周期和 OpenClaw 的工作区职责划分。此轮新增模板、迁移逻辑和诊断由本项目实现，没有复制这些产品的源码或网页正文，也未新增第三方代码来源单元。研究版本和采用边界见 [Home 入口研究](#入口与宿主研究)。
- issue 初始化、分诊和复现修复保留 pstack 较早 [Benny 自动化资料](https://github.com/cursor/plugins/tree/6b0300214a09fd6029cfb7077043125758cd1fd2/pstack/automations/benny)的方法；通用来源接口和项目配置属于本地适配，原 Slack 分支保留其身份核对与回读要求。

## 方法与规范参考

`tools-prompt-audit` 是本仓自编的中文项目维护技能。以下资料于 2026-12-22 核对。采用审计问题和产品行为作为判断依据，独立编写盘点脚本、操作方法和隔离示例，不分发来源代码、技能正文或外部运行工具。

- 根据 [OpenAI 的模型升级经验](https://developers.openai.com/blog/rethinking-skills-and-prompts-for-gpt-6-astra)、[Anthropic 的 prompt-audit 固定版本](https://github.com/anthropics/skills/blob/c82f95bc9d46711013adb11f692bcd915f559ce0/skills/claude-api/shared/prompt-audit.md)及[该包许可](https://github.com/anthropics/skills/blob/c82f95bc9d46711013adb11f692bcd915f559ce0/skills/claude-api/LICENSE.txt)，复核旧补丁、原失败场景和逐条差异。结合 [Meta IWSDK 的适配器同步](https://developers.meta.com/vr/documentation/iwsdk/ai/getting-started/)和 [Meta Agentic Tools 的兼容案例](https://github.com/meta/agentic-tools/blob/c8a8b4bf1de8f936d2bac658f03ace15f5d19f5a/AGENTS.md#L21-L23)区分主本、生成内容、机器可查条件与保留理由。
- 将 [SilentKnight87 项目审计方法](https://github.com/SilentKnight87/prompt-audit/blob/eb5a64d2f0ea4de59f00b76deb088575392423f7/SKILL.md)中有关归属、加载和生效的判断用于候选复核。采集范围限定于目标项目。根据 [GitHub 社区的诊断方法](https://github.com/github/awesome-copilot/blob/7f59e018008c52c385e7c4799430692cfe1118c2/skills/diagnose/SKILL.md)区分项目工具和宿主机制。
- 入口选择对照 [Codex 技能策略](https://learn.chatgpt.com/docs/build-skills)、[Claude Code 技能设置](https://code.claude.com/docs/en/skills)、[GitHub Copilot 指令支持范围](https://docs.github.com/en/copilot/reference/custom-instructions-support)、[Gemini CLI 上下文](https://geminicli.com/docs/cli/gemini-md/)、[Antigravity 发现顺序](https://antigravity.google/docs/customization-discovery/)与 [Grok Build 项目规则](https://docs.grok.com/build/features/project-rules)。本仓只配置包内 Codex 策略，其他宿主按实际能力核实。
- 执行和验证依据包括 [Codex 命令规则](https://learn.chatgpt.com/docs/agent-configuration/rules)、[Claude Code 钩子](https://code.claude.com/docs/en/hooks)、[Gemini CLI 策略引擎](https://geminicli.com/docs/reference/policy-engine/)、[Antigravity 钩子](https://antigravity.google/docs/hooks/)、[Grok Build 权限](https://docs.grok.com/build/features/permissions)和 [GitHub 必需检查故障排查](https://docs.github.com/en/pull-requests/how-tos/merge-and-close-pull-requests/troubleshooting-required-status-checks)。本仓将可能改变项目行为的实施与只读盘点分开，按用户授权验证。

[Magpie 的项目指令与分层方法](https://github.com/yetone/magpie/tree/484d33eb2ed690e1d07bbdbb968ea07b31168c66)（© 2026 yetone，[MIT](https://github.com/yetone/magpie/blob/484d33eb2ed690e1d07bbdbb968ea07b31168c66/LICENSE)）为子系统契约、归档复盘和文档与回归同步提供实践依据。结合 [OpenAI 的工程经验](https://openai.com/index/harness-engineering/)、[Codex 项目指令](https://developers.openai.com/codex/guides/agents-md/)与 [Claude Code 项目记忆](https://code.claude.com/docs/en/memory)，本仓自行编写显式逐级导航和项目级复盘方法，不分发 Magpie 源文件。

以下资料用于概念、格式或工具语义对照，未整篇转载，也未作为新增材料树或运行依赖收录。实际采用的开源方法和许可见[第三方声明](../THIRD_PARTY_NOTICES.md)；查看文章或较新提交不代表本地材料已整体更新。

### 目标学习与长期复习

[learning-tutor](../skills/learning/learning-tutor/SKILL.md) 的诊断与辅导循环以 Jane Street 的 [Socratic Tutor](https://github.com/janestreet/agent_skills/tree/master/socratic-tutor) 为基准。原件及逐项中文对照见[清单](janestreet-tutor/manifest.tsv)，版本见[父清单](manifest.tsv)，适用 [MIT 许可](../licenses/janestreet-agent-skills-MIT.txt)。下表为 2026-12-21 查阅的补充资料。只取方法与边界，未引入其代码或服务依赖。

本次对照 Speculo 的[问答练习与主动探究](https://github.com/NAMEWTA/Speculo/blob/994a64427a6784053dd092a86713870062cfde2f/template/workflows/learning/learning-q-question/SKILL.md)、[从表面问题探究机制](https://github.com/NAMEWTA/Speculo/blob/994a64427a6784053dd092a86713870062cfde2f/template/workflows/learning/references/inquiry.md)、[目标式学习](https://github.com/NAMEWTA/Speculo/blob/994a64427a6784053dd092a86713870062cfde2f/template/workflows/learning/learning-g-goal/SKILL.md)及[主题整合与知识综合](https://github.com/NAMEWTA/Speculo/blob/994a64427a6784053dd092a86713870062cfde2f/template/workflows/learning/learning-c-consolidate/SKILL.md)，采用按意图区分解惑与带练、单一目标范围清单、主路径与失败路径追踪、按版本综合解释、保留冲突与原件不覆盖，以及变更时仅重审受影响节点的做法。对应[清单](speculo/manifest.tsv)和[许可](../licenses/Speculo-MIT.txt)。

2026-12-28 围绕“从 0 到 1 纵横掌握代码项目或复杂主题、构建可随版本持续演进的互链 Markdown 学习网”补充对照下列公开实践与文章（查阅日期 2026-12-28），只提炼设计原则与取舍边界，未引入外部依赖、源码或托管服务：

| 对照实践（2026-12-28 查阅） | 来源做法与本仓本地设计边界 |
| --- | --- |
| 编译型 Markdown 知识网：Andrej Karpathy LLM Wiki 思路及仓库原生 Markdown Wiki 实践（[GitHub Gist / 社区实践整理](https://github.com/trending)、[Obsidian Markdown 知识网实践](https://obsidian.md)） | 来源采用“原始资料 / LLM 维护的互链 Markdown Wiki / 架构规范与巡检”三层分离。本仓本地设计把节点稿快照以校验标记封装在六位序号原件中作为唯一事实源，并由零依赖 Node.js 脚本投影生成 `nodes/<id>.md`、自动反链与双层 `AGENTS.md`，使无 Git 环境也能确定性重建与追溯历史修订。 |
| 宏观→中观→微观代码库导读：Meta Muse Code 分层导读实践（[Meta AI](https://ai.meta.com)）、[Anthropic Claude Code 最佳实践](https://code.claude.com/docs/en/best-practices)、[OpenAI Codex 项目指令](https://developers.openai.com/codex/guides/agents-md/)、[Google Gemini CLI 上下文](https://geminicli.com/docs/cli/gemini-md/)与 [xAI Grok Build 项目规则](https://docs.grok.com/build/features/project-rules) | 来源强调先映射顶层结构与入口，再沿关键执行路径追踪业务/数据流，最后局部深挖复杂度热点并沉淀持久文档。本仓本地设计将其抽象为跨代码与学科通用的 L0～L3 纵向四层 + 横向视角双轴，先立骨架地图再按需逐切片深挖，避免一次性生成数十篇未读摘要。 |
| 代码库图谱与变更漂移感知：[Understand-Anything](https://github.com/Lum1104/Understand-Anything)、[DeepWiki-Open](https://github.com/AsyncFuncAI/deepwiki-open) 与 [Git diff 手册](https://git-scm.com/docs/git-diff) | 来源用依赖图、引导式导读与增量 diff 应对文档漂移。本仓舍弃一次性全库生成站点、黑盒向量库、Web 仪表盘和自动覆盖旧笔记的做法；本地设计为每个节点按来源独立声明完整提交 SHA 与 `file`/`dir` 锚点，用只读 `--no-optional-locks` 的 `git diff --name-status -z -M` 与反向 `依赖`/`先修`/父节点传播计算待核查候选，须经导师核实不变、迁址或改义后再落盘，且仅对受改义影响的能力触发不计失误的 `重测`。 |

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

本仓把上游的 0～3 级用于描述可观察的基础表现，把至少两次独立检查与无提示回忆作为进入 4 级的条件。用跨日记录降低即时复述的影响，5 级分别核对陌生情境和清楚讲授。零基础时允许提前结束诊断。用带原文链接的能力表替代整体进度条，让薄弱项保持可见。复习间隔、课次结构和持久化工具都是本地设计。可执行规则见[教学](../skills/learning/learning-tutor/references/teaching.md)、[评估](../skills/learning/learning-tutor/references/mastery.md)和[记录](../skills/learning/learning-tutor/references/persistence.md)。

### 每日认知拓展

[learning-daily-insight](../skills/learning/learning-daily-insight/SKILL.md) 由本仓根据个人阅读需求编写。2026-12-19 查阅维果茨基《思维与言语》[第六章](https://www.marxists.org/archive/vygotsky/works/words/ch06.htm)（1934，英文译文）。原文讨论儿童在独立解题与协助下解题之间的差异。本技能把这一观察视角用于个人阅读，依据反馈安排提示、反例与独立迁移练习。选题规则、篇幅建议和索引设计属于本仓适配，未转载原文。

### 演示与汇报视频

2026-12-29 核对下列固定版本的公开技能，比较主题宣讲、竖屏宣传、代码教学与项目汇报。研究限于方法，没有复制这些仓库的代码、提示词、音频或模板，也没有增加上游同步项。实际渲染和验收采用[本仓工具](../skills/offices/offices-status-video/references/production.md)。

| 工程问题 | 核对对象 | 采用、限制与复核 |
| --- | --- | --- |
| 可定位的画面与成片导出 | [HyperFrames 视频](https://github.com/heygen-com/hyperframes/blob/805304e79d619f880949bf9d41e0eb5991dd93bf/skills/hyperframes/SKILL.md)、[现场演示](https://github.com/heygen-com/hyperframes/blob/805304e79d619f880949bf9d41e0eb5991dd93bf/skills/slideshow/SKILL.md) | 每个稳定状态都能独立取帧。按线性时间表导出，核对末幕和全部稳定帧，避免仅导出交互课件的首幕。未引入上游 CLI、遥测或在线预览服务 |
| 中文排版与视口 | [Frontend Slides](https://github.com/zarazhangrui/frontend-slides/blob/9906a34d640d2111f724544cbc50f7f130569ae1/SKILL.md) | 固定舞台、检查溢出、过密拆幕。补充横竖屏重排、字体缺字检查和独立字幕区。浏览器或字体变化时重验 |
| 分句与音画时序 | [Remotion Captions](https://github.com/remotion-dev/skills/blob/f5a5c35113cc558a1cadb5c2c1201adbdba368e3/skills/remotion-captions/SKILL.md) | 采用毫秒区间，按固定帧率计算输入，另从导出文件解码。字幕按句断开，无需安装其运行框架 |
| 讲授与推广的区别 | [Courseware Video](https://github.com/kuaizengji/courseware-video-skill/blob/a2e1f4365087c5515819157885058a609265f168/SKILL.md) | 课堂按知识点演算，宣传围绕受众和成果选材。保留手算例、预测停顿和易错反例，未引入专用课程环境或配乐流程 |

原有 [pstack](pstack/manifest.tsv) 的 ketchup-video 对应[短进展回顾](../skills/offices/offices-status-video/references/status-video.md)。十页上限、真实素材、每三个新增词至少一秒的稳定停留只用于短进展。其他用途按理解成本、试读和实际音轨安排节奏。工具、字幕规则或用途调整时，复核首幕截断、尾句丢失、错误参考帧、过密字幕和缺字的失败样例。

### 开发入口与方法归属

2026-12-29 将 [pstack](pstack/manifest.tsv) 的帮助资料映射到 `dev-workflow` 的本地指南，[Speculo](speculo/manifest.tsv) 的批次方法映射到 `dev-goal`，[技能机制](mattpocock-skills/manifest.tsv) 映射到 `dev-skill-authoring`。历史来源快照与翻译未改写。行为测试和测量相关参考保留各自的原例，按[开发方法归属](../docs/development/method-ownership.md)区分通用判据、测试实践与性能实验。

### 中文写作与编辑

[offices-human](../skills/offices/offices-human/SKILL.md) 与练习稿由本仓独立编写。2026-12-19 查阅下列公开资料，对比不同文体的处理方法。GitHub 链接固定到查阅的提交。未导入第三方文件、模板、提示词或范文。使用技能时可离线读取全部方法。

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

`tools-gitea` 采用 [Speculo 固定快照中的 gitea-repo](https://github.com/NAMEWTA/Speculo/tree/994a64427a6784053dd092a86713870062cfde2f/skills-hub/coding/gitea-repo)（Ting'an Wang，[MIT](../licenses/Speculo-skills-hub-MIT.txt)）。仓库定位、权限、分页、Issue 和 PR 命令适配为 Gitea 专用 Node.js 工具，扩展按实例查接口、审查、发布、附件与平台操作，具体对应见[逐文件清单](speculo/manifest.tsv)。保留原快照与中文对照。

2026-12-15 参照 Gitea 项目的 [API 用法](https://docs.gitea.com/1.27/development/api-usage/)、[权限](https://docs.gitea.com/1.27/development/oauth2-provider/)、[包管理](https://docs.gitea.com/1.27/usage/packages/overview/)、[合并表单](https://github.com/go-gitea/gitea/blob/v1.27.3/services/forms/repo_form.go)、[合并与分支处理](https://github.com/go-gitea/gitea/blob/v1.27.3/services/pull/merge.go)、[发布](https://github.com/go-gitea/gitea/blob/v1.27.3/services/release/release.go)和[附件](https://github.com/go-gitea/gitea/blob/v1.27.3/routers/api/v1/repo/release_attachment.go)核对协议与版本差异。凭据匹配参照 [Git credential](https://git-scm.com/docs/git-credential)。未收录第三方服务程序。

以下方法依据 [Issue #29](https://github.com/NAMEWTA/skills-hub/issues/29) 在 2026 年 12 月 13 日整理的来源和次日的需求更正。剧本的单目录、Markdown 字段、确认与恢复记录、只读检查和 `tools-doctor` 的资料修复规则由本项目设计。各宿主的发现方式和执行能力按实际环境核对。

| 方法参考 | 在本项目中的采用范围 |
| --- | --- |
| Lauren Tan 的 pstack [路由](https://github.com/cursor/plugins/blob/04a5bf5f4f06732e9802b35828ba074a2c94676c/harness/pstack/claude-code/skills/poteto-mode/SKILL.md)、[功能剧本](https://github.com/cursor/plugins/blob/04a5bf5f4f06732e9802b35828ba074a2c94676c/harness/pstack/claude-code/skills/poteto-mode/playbooks/feature.md)、[缺陷调查](https://github.com/cursor/plugins/blob/04a5bf5f4f06732e9802b35828ba074a2c94676c/harness/pstack/claude-code/skills/poteto-mode/playbooks/bug-fix.md)、[接续](https://github.com/cursor/plugins/blob/04a5bf5f4f06732e9802b35828ba074a2c94676c/harness/pstack/claude-code/skills/poteto-mode/playbooks/session-pickup.md)和[个人方法编排](https://github.com/cursor/plugins/blob/04a5bf5f4f06732e9802b35828ba074a2c94676c/harness/pstack/claude-code/skills/automate-me/SKILL.md)，[MIT](../licenses/pstack-MIT.txt) | 借鉴按场景选正文、先核对事实再修复、从实际产物恢复。项目可以自行指定方法，交付终点由用户和项目约束决定，未引入固定模型或个人权限配置。 |
| Matt Pocock 的 [ask-matt](https://github.com/mattpocock/skills/blob/6634aff3416b6cd9cc6ac825ab68349096ff35eb/skills/engineering/ask-matt/SKILL.md)，[MIT](../licenses/mattpocock-skills-MIT.txt)，以及[技能组合](https://www.aihero.dev/skills)和[访谈](https://www.aihero.dev/skills-grilling)说明 | 按输入、产物和返回条件组合已有方法，先核对项目事实，只追问尚未解决的选择。 |
| [OpenAI 项目指令](https://learn.chatgpt.com/docs/agent-configuration/agents-md/)、[Anthropic 技能组织](https://www.anthropic.com/research/equipping-agents-for-the-real-world-with-agent-skills)、[工作流方法](https://www.anthropic.com/research/building-effective-agents)与 [Agent Skills 规范](https://agentskills.io/specification) | 参考按需读取、能力分工与阶段检查。技能主动读取剧本索引和选中的正文，不能假设宿主能自动发现任意嵌套文件。 |
| Magpie 的[项目指令](https://github.com/yetone/magpie/blob/10bcccb5c8d3b32847dee2028d139cf680fba757/AGENTS.md)、[子系统导航](https://github.com/yetone/magpie/blob/10bcccb5c8d3b32847dee2028d139cf680fba757/docs/subsystems/README.md)与[回归要求](https://github.com/yetone/magpie/blob/10bcccb5c8d3b32847dee2028d139cf680fba757/docs/code-standards.md) | Issue 示例借鉴按实际职责和用户路径检查结果。未取得完整后台自动化配置，不包含对该系统监听、修复或发布服务的复刻。 |

Herdr 两入口沿用材料清单内 Herdr 与 Herdr Core 的固定快照、作者与许可。本次调整运行名、领域存放位置和附件寻址，增加按原派发身份接续的本地约定。未改变上游原件、中文对照或上次核对的来源版本。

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

下列公开资料用于形成系统上限研究方法，核对日期为 2026-12-08。中文研究委托、算例和方案表由本项目编写。2026-12-30 移除独立技能后，[架构降熵提示词](../prompts/01-architecture-entropy-reduction.md)保留与重构决策有关的上限推导、反例检索和对照测量。

| 资料 | 研究方法与适用条件 |
| --- | --- |
| [DARPA，The Heilmeier Catechism](https://www.darpa.mil/about/heilmeier-catechism) | 以可理解的用户目标、现有做法的限制、新机制、投入和可检查的结果比较高风险候选。 |
| [Brendan Gregg，Performance Analysis Methodology](https://www.brendangregg.com/methodology.html) | 先描述真实负载，再从用户路径追查耗时、等待与资源限制，按证据选择下一次观测。 |
| [Gene M. Amdahl，Validity of the Single Processor Approach to Achieving Large Scale Computing Capabilities](https://doi.org/10.1145/1465482.1465560) | 固定工作量下依据可改善比例推导整体提速边界；本项目的串行耗时算例明确了并发、排队和路径变化的限制。 |
| [Google SRE，Effective Troubleshooting](https://sre.google/sre-book/effective-troubleshooting/) | 将竞争解释转化为可区分的预测，优先做会改变决策的观察，记录反证。 |
| [Mytkowicz 等，Producing Wrong Data Without Doing Anything Obviously Wrong，ASPLOS 2009](https://research.ibm.com/publications/producing-wrong-data-without-doing-anything-obviously-wrong) | 识别实验设置产生的系统性偏差，据此设计可比基线、交错运行和复验。 |
| [Anthropic Engineering，How we built our multi-agent research system](https://www.anthropic.com/research/multi-agent-research-system) | 从广泛发现候选转入针对性调查，基于发现调整搜索方向。可由一个 Agent 顺序完成。 |

### 开发环境与资源准入

`agents-team-setup` 在既有 pstack 角色能力核对基础上，把项目要求和协作约定写进每队一份的文件。实际容量由执行者按需核验。以下方法用于独立查询或准备真实负载，不从采样推导团队人数。没有整篇转载或复制工具实现，不新增材料树，也不改变材料父清单的固定版本。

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

逐主机共享预算、未兑现峰值增长、允许新增量为零和 `.agents/skills-hub/agents/team/<team_name>.md` 是上述机制在本项目的适配，不是各来源共同制定的标准。v0.1.28 按用户纠正，删除其他阶段方法和帮助中的团队/模型配置转介、默认继承与通用模型选择提醒；保留独立判断、盲评覆盖和资源准入机制。来源证据与未采用事项见[研究记录](../.agents/skills-hub/dev/archive/changes/implemented/feature_2026-11-24-resource-aware-setup/research.md)。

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

### 项目团队初始化与会话复用

2026-12-30 为 `2026-12-30-dev-team-setup` 核对下列公开文档、帖子与固定版本。比较场景是同人接续实现和补测、隔离盲审、第二个团队同时申请资源，以及等待期间发生中断。材料用于核对机制与适用前提，未实跑各平台。滚动文档以本日读取内容为准，帖子按原始日期注明。

| 核对对象 | 对方案的影响与边界 |
| --- | --- |
| OpenAI [Agents SDK 的控制权与交接](https://openai.github.io/openai-agents-python/multi_agent/)、Codex [消息、续派和等待](https://github.com/openai/codex/blob/cfbdbdcc4a6308425c91e70d30fca332f1bdd530/codex-rs/core/src/tools/handlers/multi_agents_spec.rs#L208-L329)及[压缩阈值](https://github.com/openai/codex/blob/cfbdbdcc4a6308425c91e70d30fca332f1bdd530/codex-rs/protocol/src/openai_models.rs#L502-L506) | 让 Lead 保留对话和汇总权。该版 Codex 的 `send_message` 只送信，`followup_task` 可以唤起空闲执行者。续派要核实接收者和活动状态。配置有压缩阈值，无法据此证明某次压缩已成功。 |
| Anthropic [Claude Code 子代理的恢复和自动压缩](https://code.claude.com/docs/en/sub-agents#resume-subagents)、[团队限制](https://code.claude.com/docs/en/agent-teams#limitations)、[代码审查插件](https://github.com/anthropics/claude-plugins-official/blob/c9308d8f85c0dd11919e9c9620743e5246980241/plugins/code-review/README.md#L13-L25) | 子代理按自己的上下文自动压缩。再次调用、按身份恢复、退出主会话后恢复整队有不同条件。独立审查可以按风险分视角，插件中的人数和分数门槛只适用于其流程。 |
| GitHub [Copilot CLI 的工具限制](https://docs.github.com/en/copilot/how-tos/copilot-cli/customize-copilot/create-custom-agents-for-cli)、Awesome Copilot 社区的 [GEM 调度](https://github.com/github/awesome-copilot/blob/ea868734db309b254d2aad21a2e6bc04b71f2304/agents/gem-orchestrator.agent.md#L64-L75)和[审查范围](https://github.com/github/awesome-copilot/blob/ea868734db309b254d2aad21a2e6bc04b71f2304/agents/gem-reviewer.agent.md#L15-L31) | 核对实际工具权限，限定观察对象和证据。借鉴保存续派标识、同范围返工和失联时重发完整约束。GEM 限制跨任务复用，这里把任务号和可复用的会话分开。社区样例不能证明宿主强制只读。 |
| Meta FAIR [AgentBox 的执行机和容器](https://github.com/facebookresearch/agentbox/blob/6bb42d8b43aeb9d45ba350c42ed18cdd6271635d/README.md#L10-L59)、Meta [ARE 的事件与验证](https://github.com/facebookresearch/meta-agents-research-environments/blob/e51adc1c22a5fd3a1f047292fe13b4024f28dfbe/README.md#L224-L230) | 分开核对执行位置、隔离条件与共享容量。用途中改变约束、旧回执晚到等事件检验行为。两项均为研究环境，本仓不依赖其部署方式，也不从容器数量推算并发。 |
| MiniMax [MCode 拆分检查](https://github.com/MiniMax-AI/mcode-stack/blob/0db1b4fb3b6270e173080d87b72c28516b299ddd/stacks/ronny/skills/subagent-split-check/SKILL.md#L15-L53)与 [Mini-Agent 摘要实现](https://github.com/MiniMax-AI/Mini-Agent/blob/d76a4f6389688cabda39c224a6cdfa274215d47c/mini_agent/agent.py#L180-L221) | 关联度高的工作拆分会损失上下文。独立取证、并行收益或已有干扰证据可支持拆分。示例程序按用量触发摘要，消息不足时会跳过，不能推广为任意 CLI 的保证。 |
| obra/superpowers [逐项新建执行者的方案](https://github.com/obra/superpowers/blob/522986dabe61efd8bee711a6ffe30df679cf6195/skills/subagent-driven-development/SKILL.md#L8-L56) | 相互独立的任务可受益于新上下文，但每项都要重新传递约束。保留独立盲审和隔离候选，相关补测优先交回原会话，不按票数决定会话数。 |

实施时补查以下边界。

| 资料与核对范围 | 本仓采用和拒绝的做法 |
| --- | --- |
| OpenAI [Codex 子代理配置与权限](https://developers.openai.com/codex/subagents/) | 文档中的并发子线程限制排除主会话，团队上限则含主会话。先核对两方的计数对象。不能把每队总数直接写进宿主参数，也不能把只读提示当成隔离。 |
| GitHub [Copilot 的委派与并行](https://docs.github.com/en/copilot/concepts/agent-capabilities/choosing-and-delegating-agent-work/delegating-and-parallelizing-work-with-agents)和 Anthropic [多智能体研究系统实践](https://www.anthropic.com/research/multi-agent-research-system) | 按依赖、交接成本与任务复杂度决定投入。给出独立目标、工具范围和结果格式。代码写入还要核实共享状态和隔离，不套用研究检索的固定人数与调用次数。 |
| Google [Gemini CLI 子代理文档](https://github.com/google-gemini/gemini-cli/blob/main/docs/core/subagents.md)和 [v0.38.1 讨论](https://github.com/google-gemini/gemini-cli/discussions/25562) | 独立上下文与专用工具有助于隔离调查。只传必要输入并让执行者返回可复核的结论。不能由角色名推定继承工具、历史或可恢复的会话。 |
| X [Claude 的团队公告](https://x.com/claudeai/status/2019467383191011698)（2026-02-05）、[Boris Cherny 的终端实践](https://x.com/bcherny/status/2007179833990885678)（2026-01-02），通过官方公开嵌入接口核对正文 | 前者强调可拆分的工作，后者展示分开标识并行会话和按通知介入。借鉴可辨别的会话与通知回查，个人并行数不能变成团队默认值，收到提醒仍需查实际交付。 |

宿主改变计数范围、消息唤醒、会话恢复、上下文压缩或工具授权语义时重查。单份团队文件、观察员的提醒时机与共享资源复测属于本仓设计选择。

### 从技能选择到会话派遣

2026-12-30 针对[项目团队分域提案](../.agents/skills-hub/dev/archive/changes/implemented/architecture_2026-12-30-agent-teams/plan.md)核对 [poteto/noodle 的 main 快照](https://github.com/poteto/noodle/tree/82d2921c52370f23f29086de81ccfb600939c037)（`82d2921c52370f23f29086de81ccfb600939c037`，提交于 2026-03-19 UTC）。下文只讨论这个仓库。其 [VERSION](https://github.com/poteto/noodle/blob/82d2921c52370f23f29086de81ccfb600939c037/VERSION) 仍写 v0.1.5，但 [v0.1.5 对应提交](https://github.com/poteto/noodle/commit/eaa1d5cce36f73e33e81d4855bb2fc47e33d0b24) 早于这次调度切换。不能拿安装的同号二进制推断下文行为。

核过该提交的文件树、项目技能头、下列配置、循环、调度、客户端、恢复路径与相关测试断言。下文的“判定”来自阅读实现，另用 Node 对照示例字段。没有运行上游程序、脚本或测试，没有安装依赖、启动客户端、验证云端或测量吞吐。2027-01-02 已将与 `agents` 编排直接相关的 6 个纯 MIT 无符号链接子目录正式纳入 [父清单](manifest.tsv) 同步跟踪（见 [noodle-schedule](noodle-schedule/manifest.tsv)、[noodle-execute](noodle-execute/manifest.tsv)、[noodle-quality](noodle-quality/manifest.tsv)、[noodle-adversarial-review](noodle-adversarial-review/manifest.tsv)、[noodle-docs-concepts](noodle-docs-concepts/manifest.tsv)、[noodle-principles](noodle-principles/manifest.tsv)），根下 `.claude/*` 符号链接、Go/UI 源码与无关第三方技能继续排除。许可原文见 [MIT](../licenses/noodle-MIT.txt)。

#### 从零到第一次派发

1. **项目准备。** [首次启动代码](https://github.com/poteto/noodle/blob/82d2921c52370f23f29086de81ccfb600939c037/startup/firstrun.go#L13-L65)补 `.noodle/` 和缺少的 `.noodle.toml`，模板用 supervised 模式。[安装指南](https://github.com/poteto/noodle/blob/82d2921c52370f23f29086de81ccfb600939c037/INSTALL.md#L122-L136)另要求按项目准备调度技能与至少一个工作技能、待办来源。仓库自己的[项目配置](https://github.com/poteto/noodle/blob/82d2921c52370f23f29086de81ccfb600939c037/.noodle.toml)选用 `todo` 和四个待办脚本。[构建简报](https://github.com/poteto/noodle/blob/82d2921c52370f23f29086de81ccfb600939c037/mise/builder.go#L40-L59)在同步脚本缺失时可以返回空待办并附警告。启动成功、发现工作、能够执行要分别验证。
2. **客户端与项目策略。** [配置结构](https://github.com/poteto/noodle/blob/82d2921c52370f23f29086de81ccfb600939c037/config/types_defaults.go#L14-L66)中 `agents.claude`、`agents.codex` 只有 `path` 和 `args`。本地派发器在指定目录内找对应程序，找不到则用程序名，再附加参数，见[实际消费者](https://github.com/poteto/noodle/blob/82d2921c52370f23f29086de81ccfb600939c037/dispatcher/process_dispatcher.go#L222-L289)。`routing.defaults` 设提供方和模型，`skills.paths` 控制搜索位置，`runtime` 决定运行环境相关设置。`concurrency.max_concurrency` 解析默认值为 4，[各运行环境另有限额](https://github.com/poteto/noodle/blob/82d2921c52370f23f29086de81ccfb600939c037/config/parse.go#L81-L102)。没有从此处读出“审查 2 人”的角色表。仓库自己的[宿主配置](https://github.com/poteto/noodle/blob/82d2921c52370f23f29086de81ccfb600939c037/.codex/config.toml)与[派发时的 CLI 参数](https://github.com/poteto/noodle/blob/82d2921c52370f23f29086de81ccfb600939c037/dispatcher/command.go#L20-L57)也分属不同层，不能用前者证明工作会话处于只读沙箱。
3. **哪些工作可供调度。** [发现逻辑](https://github.com/poteto/noodle/blob/82d2921c52370f23f29086de81ccfb600939c037/skill/resolver.go#L72-L119)按搜索路径扫描含 `SKILL.md` 的直接子目录，先出现的同名目录占先。[判别函数](https://github.com/poteto/noodle/blob/82d2921c52370f23f29086de81ccfb600939c037/skill/frontmatter.go#L11-L19)检查 `schedule` 非空，[注册表](https://github.com/poteto/noodle/blob/82d2921c52370f23f29086de81ccfb600939c037/internal/taskreg/registry.go#L28-L52)用目录名作键。字段写自然语言，交给调度会话判断，不能把它当计时器或授权。按固定树的 `.agents/skills/*/SKILL.md` 首段统计，29 个入口中 8 个带此字段，分别为 `schedule`、`plan`、`execute`、`quality`、`adversarial-review`、`reflect`、`meditate`、`oops`。其余 21 个仍可被调用。例如 [quality](https://github.com/poteto/noodle/blob/82d2921c52370f23f29086de81ccfb600939c037/.agents/skills/quality/SKILL.md#L1-L11) 可排到实施后，[review](https://github.com/poteto/noodle/blob/82d2921c52370f23f29086de81ccfb600939c037/.agents/skills/review/SKILL.md#L1-L11) 仅靠描述供人或其他会话选用。可对该提交运行 `git ls-tree -r --name-only HEAD .agents/skills` 过滤上述深度，再逐个检查 YAML 头复核。
4. **调度器的输入。** [Builder.Build](https://github.com/poteto/noodle/blob/82d2921c52370f23f29086de81ccfb600939c037/mise/builder.go#L62-L123)汇总待办、活动摘要、占用票据、资源、近期历史与事件、路由、任务类型和警告，忽略生成时间比较内容，变化才写 `.noodle/mise.json`。[循环](https://github.com/poteto/noodle/blob/82d2921c52370f23f29086de81ccfb600939c037/loop/loop_cycle_pipeline.go#L207-L244)在没有可推进订单或简报改变等条件下安排调度。[调度会话](https://github.com/poteto/noodle/blob/82d2921c52370f23f29086de81ccfb600939c037/loop/schedule.go#L133-L173)可在主检出工作，接收方法、上次提案错误及待办警告。[项目自己的策略](https://github.com/poteto/noodle/blob/82d2921c52370f23f29086de81ccfb600939c037/.agents/skills/schedule/SKILL.md#L15-L49)偏向集中完成一个计划，复杂且没计划的任务可先规划。其[模型建议](https://github.com/poteto/noodle/blob/82d2921c52370f23f29086de81ccfb600939c037/.agents/skills/schedule/references/model-routing.md)和只用本地进程的偏好是项目选择。
5. **调度器的输出。** 调度会话写 `orders-next.json`。例如 `{"orders":[{"id":"A","stages":[{"do":"execute"},{"do":"quality"}]}]}`。这是说明字段的自拟输入。[紧凑协议](https://github.com/poteto/noodle/blob/82d2921c52370f23f29086de81ccfb600939c037/internal/orderx/compact.go#L10-L111)将 `do` 展开成 `task_key` 与 `skill`，`with` 变为提供方，补初始状态。允许只有 `prompt` 的临时阶段。未写的提供方和模型[分别补默认值](https://github.com/poteto/noodle/blob/82d2921c52370f23f29086de81ccfb600939c037/internal/orderx/orders.go#L81-L99)。[消费提案](https://github.com/poteto/noodle/blob/82d2921c52370f23f29086de81ccfb600939c037/loop/orders.go#L302-L360)时坏输入会尝试改名为 `.bad`，按订单 ID 合并重复项。[循环](https://github.com/poteto/noodle/blob/82d2921c52370f23f29086de81ccfb600939c037/loop/loop_cycle_pipeline.go#L257-L295)还做归一化、任务类型检查与路由补全。提案写出不能证明派发成功。
6. **组队发生在运行时。** [3 月 19 日切换](https://github.com/poteto/noodle/commit/1a95cc5a0e0916c76ddf1f16c0a6c71db869808d)后，[候选计算](https://github.com/poteto/noodle/blob/82d2921c52370f23f29086de81ccfb600939c037/loop/loop_cycle_pipeline.go#L378-L445)从运行状态筛掉占用、待审等订单，并检查合并积压。[PlanDispatches](https://github.com/poteto/noodle/blob/82d2921c52370f23f29086de81ccfb600939c037/internal/dispatch/dispatch.go#L35-L128)按订单找首个待办阶段，扣掉忙碌订单。[启动前](https://github.com/poteto/noodle/blob/82d2921c52370f23f29086de81ccfb600939c037/loop/cook_spawn.go#L35-L103)再看活动及接管中的会话总数。实际的调度会话也[登记在活动表](https://github.com/poteto/noodle/blob/82d2921c52370f23f29086de81ccfb600939c037/loop/schedule.go#L189-L205)。[运行环境](https://github.com/poteto/noodle/blob/82d2921c52370f23f29086de81ccfb600939c037/runtime/dispatcher_runtime.go#L34-L61)另查自己的计数。这个数字不能直接换算为本仓含 Lead 的团队人数、机器可用容量或工作树数。
7. **工作会话。** 普通阶段按订单、阶段和任务键确定独占工作树，构造[任务提示](https://github.com/poteto/noodle/blob/82d2921c52370f23f29086de81ccfb600939c037/loop/util.go#L14-L41)，包含计划或待办、标题、技能选择、具体要求、理由和接续提示。发起与拿到会话后分别记录[尝试和真实会话](https://github.com/poteto/noodle/blob/82d2921c52370f23f29086de81ccfb600939c037/loop/cook_spawn.go#L96-L157)。[3 月 1 日撤掉 DomainSkill](https://github.com/poteto/noodle/commit/b9ffceae43f8175135fc6d419e9aaef9880e0745)，执行者按任务再选领域方法。[组合提示](https://github.com/poteto/noodle/blob/82d2921c52370f23f29086de81ccfb600939c037/dispatcher/command.go#L119-L131)时 Claude 分支附加前言与技能正文，Codex 分支只把前言加入任务提示，预期由宿主按名加载。能解析文件、能拼出提示、对端实际用了方法是三种证据。
8. **交回与恢复。** [完成处理](https://github.com/poteto/noodle/blob/82d2921c52370f23f29086de81ccfb600939c037/loop/cook_completion.go#L69-L88)忽略失配的派发代次。普通阶段成功后再看阻断消息、工作树差异与合并权限。有 `stage_message` 但省略 `blocking` 时[默认阻断](https://github.com/poteto/noodle/blob/82d2921c52370f23f29086de81ccfb600939c037/event/types.go#L46-L59)，没有消息另走[正常分支](https://github.com/poteto/noodle/blob/82d2921c52370f23f29086de81ccfb600939c037/loop/cook_completion.go#L116-L183)。[模式定义](https://github.com/poteto/noodle/blob/82d2921c52370f23f29086de81ccfb600939c037/internal/mode/gate.go#L15-L56)区分调度、派发和自动合并。核到了 supervised 下有改动时停审的[测试](https://github.com/poteto/noodle/blob/82d2921c52370f23f29086de81ccfb600939c037/loop/loop_merge_reconcile_test.go#L211-L272)，未据此认定 manual 的全部入口都强制拦截。重启时先查[状态快照](https://github.com/poteto/noodle/blob/82d2921c52370f23f29086de81ccfb600939c037/loop/canonical_checkpoint.go#L20-L85)，本地进程按[进程、元数据和原提示](https://github.com/poteto/noodle/blob/82d2921c52370f23f29086de81ccfb600939c037/runtime/process_recover.go#L27-L79)找回会话，再[关联订单](https://github.com/poteto/noodle/blob/82d2921c52370f23f29086de81ccfb600939c037/loop/reconcile.go#L98-L146)。合并中断时区分[已合并、可重新排队、证据缺失](https://github.com/poteto/noodle/blob/82d2921c52370f23f29086de81ccfb600939c037/loop/reconcile.go#L402-L416)。识别到存活进程不能证明可以继续对话。

#### 工作会话内部怎样建队

外层每次派出一个阶段，内层的工作技能还可以自行组织多人。下列是技能给宿主的指令。读到这些指令只能说明预期做法，无法证明每个客户端都支持、都会照做或受同一并发限制。

**以实施为例。** [分工规则](https://github.com/poteto/noodle/blob/82d2921c52370f23f29086de81ccfb600939c037/.agents/skills/execute/SKILL.md#L48-L55)先问一项的产物是否是另一项的输入。单项或强耦合的改动自己做。两项以上独立且写不同文件的改动可用子会话，提前给范围、上下文和领域技能名。计划有多个可并行阶段时可调用团队方法。[审查](https://github.com/poteto/noodle/blob/82d2921c52370f23f29086de81ccfb600939c037/.agents/skills/review/SKILL.md#L35-L61)也会按变更大小决定是否拆出探索。[成本笔记](https://github.com/poteto/noodle/blob/82d2921c52370f23f29086de81ccfb600939c037/brain/principles/cost-aware-delegation.md#L9-L15)把来回协调和重复发现上下文计为成本。保留这个判断，具体轮次、规模阈值和按模型划分智力工作没有在本仓验证。

1. [团队方法](https://github.com/poteto/noodle/blob/82d2921c52370f23f29086de81ccfb600939c037/.agents/skills/execute/references/team-execution.md#L1-L19)要求 Lead 专做协调，复用或新建整合工作树。先准备有后继依赖的基础提交。用 `TeamCreate` 建组，统一使用该组的任务清单。为成员分别准备工作树，通过 `Task` 传组名、位置、范围和技能名。
2. 成员分别在自己的分支提交。Lead 在收进每份变更前派审查者对照计划，收进自己的整合分支后再做组合验证，最后处理主分支。这里有明确的**合入前复核**。外层订单里排在实施之后的质量阶段不能自动替代它。
3. [另一处工作树指南](https://github.com/poteto/noodle/blob/82d2921c52370f23f29086de81ccfb600939c037/.agents/skills/worktree/SKILL.md#L112-L136)区分平级和嵌套合入，亦有把基础工作先落到主分支的写法。实际 [create](https://github.com/poteto/noodle/blob/82d2921c52370f23f29086de81ccfb600939c037/cmd_worktree.go#L61-L81) 与 [merge](https://github.com/poteto/noodle/blob/82d2921c52370f23f29086de81ccfb600939c037/cmd_worktree.go#L99-L119) 提供 `--from` 和 `--into`。[创建代码](https://github.com/poteto/noodle/blob/82d2921c52370f23f29086de81ccfb600939c037/worktree/commands.go#L17-L51)未指定起点就按 Git 默认值，已有分支还可能走复用路径。[合入代码](https://github.com/poteto/noodle/blob/82d2921c52370f23f29086de81ccfb600939c037/worktree/commands_merge.go#L16-L39)默认选整合分支。子树的名字不能证明它包含了基础提交或一定交给了正确父分支。
4. 两份指令分别写了 `bypassPermissions` 和 `acceptEdits`。本仓只借用明确交接范围、起点、接收方和独立复核的做法。新会话、Lead 只协调、开放权限、自动提交或合并都不能由一次建队推导。[规划方法](https://github.com/poteto/noodle/blob/82d2921c52370f23f29086de81ccfb600939c037/.agents/skills/plan/references/domain-skills.md#L5-L15)提到临时搜索、安装和清除领域技能，也不作为本仓派遣的默认行为。

同一套客户端还承载了几种相当不同的协作方式。

| 场景 | 谁建队，怎样分工 | 可以学习的判断 |
| --- | --- | --- |
| [批量复盘](https://github.com/poteto/noodle/blob/82d2921c52370f23f29086de81ccfb600939c037/.agents/skills/ruminate/SKILL.md#L33-L76) | `ruminate` 没有 `schedule` 字段，仍可按批次调用 `TeamCreate`。建议约 20 条会话一批，2 至 10 批。每人拿一份清单、同一份已有主题和单独输出位置，负责人汇总去重 | [分批代码](https://github.com/poteto/noodle/blob/82d2921c52370f23f29086de81ccfb600939c037/.agents/skills/ruminate/scripts/extract-conversations.py#L254-L265)会跳过空批。静态代入一条有效记录、申请两批，只产生一份清单。发出前核对真实输入和可用名额。数据访问须另有授权 |
| [维护知识](https://github.com/poteto/noodle/blob/82d2921c52370f23f29086de81ccfb600939c037/.agents/skills/meditate/SKILL.md#L34-L46) | 先审计。可执行发现不足三条就跳过后续复查。其余情况给复查者传前一份报告。[两个角色](https://github.com/poteto/noodle/blob/82d2921c52370f23f29086de81ccfb600939c037/.agents/skills/meditate/references/agents.md#L1-L38)均要求通用子会话只读交回，输入和产物不同 | 相同执行类型可承担不同职责。是否需要下一步由任务方法定义，不能为凑齐配置人数而全开 |
| [对抗审查](https://github.com/poteto/noodle/blob/82d2921c52370f23f29086de81ccfb600939c037/.agents/skills/adversarial-review/SKILL.md#L12-L18) | 指定另一模型的外部客户端，禁止内部子会话替代。[按大小分配视角](https://github.com/poteto/noodle/blob/82d2921c52370f23f29086de81ccfb600939c037/.agents/skills/adversarial-review/SKILL.md#L33-L41)，[检查每份结果](https://github.com/poteto/noodle/blob/82d2921c52370f23f29086de81ccfb600939c037/.agents/skills/adversarial-review/SKILL.md#L74-L94)，负责人逐条取舍 | 必需身份、独立性和证据必须核实。缺一份就报告缺口。换模型本身不保证盲审，也不应成为所有任务的固定条件 |

**可见性边界。** 快照的[待办 84 与 88](https://github.com/poteto/noodle/blob/82d2921c52370f23f29086de81ccfb600939c037/brain/todos.md#L45-L47)仍未勾选。[子会话跟踪](https://github.com/poteto/noodle/blob/82d2921c52370f23f29086de81ccfb600939c037/brain/plans/84-subagent-tracking/overview.md#L11-L23)和[身份与重启处理](https://github.com/poteto/noodle/blob/82d2921c52370f23f29086de81ccfb600939c037/brain/plans/88-subagent-tracking-v2/overview.md#L11-L23)列出计划能力。[已实现的一个解析分支](https://github.com/poteto/noodle/blob/82d2921c52370f23f29086de81ccfb600939c037/parse/codex_items.go#L106-L132)能报告协作调用的部分错误。上述证据不足以证明外层计数覆盖了嵌套成员，更不能据此承诺统一暂停和回收。对本仓，子任务再派须带同一授权、总额、实际接收者和回报链。看不到下级占用时不重复分配。

#### 能改变本仓设计的反例

| 同一输入 | 观察与证据 | 对本仓的判断 |
| --- | --- | --- |
| 直接沿用仓库内的多技能示例 | [示例](https://github.com/poteto/noodle/blob/82d2921c52370f23f29086de81ccfb600939c037/examples/multi-skill/.agents/skills/schedule/SKILL.md#L17-L33)把内部形状写进提案。用 Node 取出首个 JSON 对象，对照 [CompactOrder 和 CompactStage](https://github.com/poteto/noodle/blob/82d2921c52370f23f29086de81ccfb600939c037/internal/orderx/compact.go#L10-L57) 的字段标签，订单多出 `status`，首阶段多出 `task_key`、`skill`、`provider`、`status`。[合法三阶段输入](https://github.com/poteto/noodle/blob/82d2921c52370f23f29086de81ccfb600939c037/internal/orderx/compact_test.go#L10-L46)无多余字段。[未知字段测试](https://github.com/poteto/noodle/blob/82d2921c52370f23f29086de81ccfb600939c037/internal/orderx/compact_test.go#L128-L147)和严格解码支持拒绝的推断。另有[配置注释](https://github.com/poteto/noodle/blob/82d2921c52370f23f29086de81ccfb600939c037/.noodle.toml#L5-L8)仍举标签路由，[解析器](https://github.com/poteto/noodle/blob/82d2921c52370f23f29086de81ccfb600939c037/config/parse.go#L179-L190)已告警移除 | 对照生成者、消费者和真实样稿。避免多份派单协议、模型表和无消费者的字段 |
| 两项设为同一并行组 | [概念文档](https://github.com/poteto/noodle/blob/82d2921c52370f23f29086de81ccfb600939c037/docs/concepts/scheduling.md#L109-L136)描述同单同组并行，字段也确实可解析。但上述主循环每单选一个候选，[测试](https://github.com/poteto/noodle/blob/82d2921c52370f23f29086de81ccfb600939c037/internal/dispatch/dispatch_test.go#L13-L93)明确检验首个待办和忙碌订单。未验证所有运行分支 | 以真实独立会话、工作区和同时运行证据判定并行。单靠配置不能承诺并发 |
| 审查方法缺失，或调度技能还没安装 | [归一化](https://github.com/poteto/noodle/blob/82d2921c52370f23f29086de81ccfb600939c037/internal/orderx/orders.go#L203-L254)会过滤无效类型，为调度引导留特例。[故障回顾](https://github.com/poteto/noodle/blob/82d2921c52370f23f29086de81ccfb600939c037/brain/codebase/schedule-order-normalized-away-when-skill-missing.md)说明旧逻辑如何反复丢掉自己的修复任务。[引导提示](https://github.com/poteto/noodle/blob/82d2921c52370f23f29086de81ccfb600939c037/loop/builtin_bootstrap.go#L11-L31)要求查看历史、创建并提交技能，[测试](https://github.com/poteto/noodle/blob/82d2921c52370f23f29086de81ccfb600939c037/loop/bootstrap_test.go#L214-L259)限制连续失败 | 缺必需审查仍保留原要求，报告缺能力。拒绝自动扩权、翻找会话历史、写技能或提交来修复配置。可选项缺失不拖住无关工作 |
| 指定运行环境失败 | [调度代码](https://github.com/poteto/noodle/blob/82d2921c52370f23f29086de81ccfb600939c037/loop/cook_spawn.go#L160-L198)区分没有注册和已注册但派发报错。后者在有本地实现时可转 `process`，[测试](https://github.com/poteto/noodle/blob/82d2921c52370f23f29086de81ccfb600939c037/loop/cook_spawn_test.go#L14-L121)使用模拟环境区分两者。[默认接线](https://github.com/poteto/noodle/blob/82d2921c52370f23f29086de81ccfb600939c037/loop/defaults.go#L28-L70)只见本地和具备条件的 Sprites，配置中出现其他名称不等于已有实现 | 只走用户允许的备选。原请求结果不明先核实，不用切换机器重试来掩盖未知结果 |
| 在执行中改计划 | [合并提案](https://github.com/poteto/noodle/blob/82d2921c52370f23f29086de81ccfb600939c037/loop/orders.go#L370-L425)保留已完成前缀，比较当前阶段。[会话处理](https://github.com/poteto/noodle/blob/82d2921c52370f23f29086de81ccfb600939c037/loop/loop_cycle_pipeline.go#L87-L159)对失配者尝试强停并清理，[测试](https://github.com/poteto/noodle/blob/82d2921c52370f23f29086de81ccfb600939c037/loop/loop_cycle_pipeline_test.go#L12-L133)覆盖改当前阶段和保持不变两支 | 采用只变下游就保留在途任务。当前写入范围改变时先查停写和差异，拒绝自动强杀或清理用户工作区 |
| 重启后误把执行方法当成任务身份 | [修复提交](https://github.com/poteto/noodle/commit/bf7f44a7a97643a51805155e548d702dc91ffb10)、[故障笔记](https://github.com/poteto/noodle/blob/82d2921c52370f23f29086de81ccfb600939c037/brain/codebase/merge-recovery-synthetic-cooks-must-preserve-task-key.md)与[回归](https://github.com/poteto/noodle/blob/82d2921c52370f23f29086de81ccfb600939c037/loop/loop_merge_reconcile_test.go#L557-L606)保留了任务键 `review`、技能 `execute` 这个反例。常见的紧凑输入刚好将两者设成相同，容易漏测 | 保留任务、方法、尝试、会话、输入版本各自的身份。测试主动让这些值不同 |
| 实施后排了审查，要求合并前必审 | [架构说明](https://github.com/poteto/noodle/blob/82d2921c52370f23f29086de81ccfb600939c037/brain/architecture.md#L54-L66)与[完成处理](https://github.com/poteto/noodle/blob/82d2921c52370f23f29086de81ccfb600939c037/loop/cook_completion.go#L116-L155)显示有变更的实施阶段在 auto 下可先处理合并，后续质量阶段才有机会运行 | 必需复核要成为对应交付动作的前提。后置任务顺序本身不能证明合并前审过 |

[反思方法](https://github.com/poteto/noodle/blob/82d2921c52370f23f29086de81ccfb600939c037/.agents/skills/reflect/SKILL.md#L14-L41)先查已有笔记，再判断能否用测试或工具消除错误。2027-01-02 结合真实项目多波次派遣实测（单主题 120 次派遣暴露出的状态冲突、无熔断重复扇出与主题记录膨胀）与本组 6 份正式材料复核，已将执行结论与 `blocking` 门禁阻断解耦、委派成本矩阵与上下文保护、失败熔断（`retry_budget`）与分级复验、通道能力核对矩阵、单写者工作区互斥以及只读态势工具 `dispatch.mjs status`（含跨活跃主题去重）落地到 `agents-team-setup` 与 `agents-dispatch`，并将四类记录收敛为极简硬消费 YAML frontmatter 与 7 列 6 态总账。按维护者明确取舍，不引入 `manual`/`supervised`/`auto` 人工确认档位（任务授权范围内全权推进开派、整合与交付，靠前置复核门禁把关而不设默认人工停审），继续拒绝常驻调度守护、独立状态库、硬编码模型路由表与 `schedule:` 技能头字段。若任务类型协议、实际派发入口、恢复身份或宿主加载方式变化，再以同一组反例复查。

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

本次来源核对、当前技能复用关系及裁剪理由见[开发记录](../.agents/skills-hub/dev/archive/changes/implemented/feature_2026-11-23-dev-issue/source-adaptations.md)。上游没有共同制定这份 Issue 流程；已发布的正文与本地契约如何同步是本项目的维护约定。

### 上下文交接

[Anthropic 长任务实践](https://www.anthropic.com/engineering/effective-harnesses-for-long-running-agents)、[上下文工程](https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents)和[后续 harness 实践](https://www.anthropic.com/engineering/harness-design-long-running-apps)用于对照进度、决定、证据与会话接续；[OpenAI Agents SDK handoffs](https://openai.github.io/openai-agents-python/handoffs/) 和 [context](https://openai.github.io/openai-agents-python/context/)用于区分交接目标、输入上下文与本地状态。项目未引入对应 SDK 或演示 harness。

### UI 设计、交互与动效

2026-12-25 将首屏构图、图像裁切与 CSS 像素校准、同屏动效取舍和宿主接入内化为本仓中文方法。[仓库来源与固定提交](../.agents/skills-hub/dev/archive/changes/implemented/feature_2026-12-25-ui-craft/source/github.md)、[文章与标准](../.agents/skills-hub/dev/archive/changes/implemented/feature_2026-12-25-ui-craft/source/web.md)、[公开讨论与核验边界](../.agents/skills-hub/dev/archive/changes/implemented/feature_2026-12-25-ui-craft/source/x.md)及[方法对应表](../.agents/skills-hub/dev/archive/changes/implemented/feature_2026-12-25-ui-craft/method.md)记录取舍。公开讨论仅用于寻找线索。未引入外部技能包、组件源码、字体、图片或脚本。共享检索与反例由本仓编写。

#### UI 微动效组件库

2026-12-29 对照[双月日期截图](../.agents/skills-hub/dev/archive/changes/implemented/feature_2026-12-29-date-range-picker/source/reference.md)。参考 [Apple Pickers](https://developer.apple.com/design/human-interface-guidelines/pickers) 的紧凑字段与展开日历、[Adobe React Aria](https://react-aria.adobe.com/RangeCalendar) 的多月视图和不可选日期、[DayPicker 范围选择](https://daypicker.dev/selections/range-mode)的重新起选、[Ant Design](https://ant.design/components/date-picker/) 的快捷范围，以及 [W3C 日期网格](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/examples/datepicker-dialog/)的键盘导航。只借鉴网格操作，筛选面板保留非模态焦点顺序。区间跨禁选日时保留原起点，允许用户重选终点。手写原生实现，不引入项目源码、图标或依赖。

2026-12-25 对照用户指定的六条 X 公开仪表盘帖子与视频：Yasir（`@yasirahmadnoori`）的[浅色仪表盘特写](https://x.com/yasirahmadnoori/status/2134182633060094049)、[深色仪表盘全屏稿](https://x.com/yasirahmadnoori/status/2128373747698839657)与[去 AI 味重构短片](https://x.com/yasirahmadnoori/status/2136318444178198718)，Divan Raj（`@desdivj`）的[三端拖拽响应式报表短片](https://x.com/desdivj/status/2116841771401658791)，MD FARHAD HOSSEN（`@SkfarhadHossen`）的[动画仪表盘第二部四页短片](https://x.com/SkfarhadHossen/status/2136114675855339594)，以及 ▫️Jubayer（`@jubayer6910`）的[财务概览交互短片](https://x.com/jubayer6910/status/2133215638869143710)。按[逐帖原件校验、关键帧观察与映射](../.agents/skills-hub/dev/archive/changes/implemented/feature_2026-12-25-dashboard-ui-motion/source/dashboard-posts.md)使用原生 HTML、CSS、SVG 与 Canvas 独立编写并拆分为 21 项独立离线组件（`dot-matrix-chart`、`kpi-balance-dots`、`kpi-income-bars`、`kpi-budget-meter`、`hatched-threshold-chart`、`petal-funnel`、`leader-proportion-bar`、`workload-rings`、`comparison-area-chart`、`brick-attribution-bars`、`bubble-quadrant-chart`、`concentric-intent-arcs`、`capsule-week-bars`、`crossover-line-chart`、`venn-overlap-chart`、`scrub-sparkline-table`、`granularity-spline-chart`、`striped-breakdown-bars`、`mirror-cashflow-chart`、`export-action-toast` 与 `responsive-report-shell`），并整理方法参考 `dashboard-motion.md`。补入可拖动阈值线、键盘擦洗、触摸操作、容器查询重排、多实例 SVG 编号隔离、高对比度与实时减少动效。原视频、原图、品牌图标与第三方代码均未随包分发。

2026-12-25 参考用户指定的本地门户加载画面和[组件时序](../.agents/skills-hub/dev/archive/changes/implemented/feature_2026-12-25-rolling-logo-loader/source/portal.md)，用原生网页实现 `rolling-logo-loader`。分发示例使用自绘几何标志和程序绘制的曲线，未包含项目的品牌图片、截图或业务代码。

2026-12-23 将用户指定的 [HUHU 提醒时间原型](https://github.com/NAMEWTA/huhu/tree/9e591f9213eaeca08f765bbc19a251ef4db67c01/.agents/skills-hub/dev/changes/2026-12-22-git-graph-and-vault-files/prototype) 中的全天弧线、光点和读数反馈移回 `sunrise-time-picker`。按原型的 Lucide 图标调整内联路径，见 [Lucide 与 Feather 许可](../licenses/lucide-1.37.0-LICENSE.txt)。离线示例不包含原型的任务数据或用户截图。

2026-12-21 参考 [Motion Primitives](https://github.com/ibelick/motion-primitives/tree/120f64f6ca60348e251f929e9c81f11ccbe45eda) 改写独立离线 HTML/CSS/JS 组件（当前 25 个组件保留改编代码许可，含吸收滑动数字做法的 flow-counter 和搜索工具栏 toolbar-dynamic），图标、演示数据和插图在本仓编写。Copyright (c) 2024 ibelick，按 [MIT 许可](../licenses/motion-primitives-MIT.txt) 保留原文。当前运行包仅分发原生 HTML/CSS/JS 实现，不包含上游 TSX 源码、框架依赖或共享位图。历史版本对照见 [v0.1.82 取材与对应关系](https://github.com/NAMEWTA/skills-hub/blob/v0.1.82/.agents/skills-hub/dev/changes/2026-12-21-motion-primitives/source/motion-primitives.md)。

2026-12-19 查阅 [Uiverse Galaxy](https://github.com/uiverse-io/galaxy)、[Galaxy Design Skill](https://github.com/wujiezero/galaxy-design-skill/blob/6bda6e57111a4a128caa96ad8f8df64511c36941/SKILL.md)、[shadcn Registry](https://ui.shadcn.com/docs/registry) 和 [Storybook](https://storybook.js.org/docs/writing-stories)，用于分类、检索、源码交付与隔离演示。参考 [Video to UI](https://github.com/mmohajer9/video-to-ui/blob/795d851785670a5f7c41ac1565ed495f64e26eb0/skills/video-to-ui/SKILL.md) 和 [Motion2Code](https://github.com/lovisdotio/motion2code/blob/0f003288997604487df04c1b7a0586900d3e36bb/README.md) 的时间采样与对照思路，改为本地独立组件、真实操作和双节奏回放。

交互设计对照 [Emil Kowalski](https://emilkowal.ski/ui/great-animations)、[Apple Motion](https://developer.apple.com/design/human-interface-guidelines/motion)、[WAI 开关](https://www.w3.org/WAI/ARIA/apg/patterns/switch/)与[滑块](https://www.w3.org/WAI/ARIA/apg/patterns/slider/)。首批根据用户提供的两段录屏独立编写。相似手法参见 [Matteo 的主题开关](https://kura.design/finds/2131776178218561556)、[Arc Time Slider](https://codepen.io/nicolasjesenberger/pen/KKGJgWr) 和 [NumberFlow](https://number-flow.barvian.me/vanilla)。未确认录屏的原作者。仅研究设计及方法，未引入第三方框架源码或录屏素材。

2026-12-19 查阅用户指定的[观默（@guanmo_ai）发布的灯光面板视频](https://x.com/guanmo_ai/status/2134235291330200001/video/1)。依据画面独立实现五路调光、色温弧线、场景切换和保存反馈。补充键盘、触摸、按房间暂存和窄屏布局。发布者可核对，原设计和动画作者未确认。分发包不包含视频、截图或外部代码。

2026-12-19 查阅 [Max（@maxinspo）的推荐帖和视频](https://x.com/maxinspo/status/2133856551832093171/video/1)。画面页脚指向观默维护的 [UI Moments](https://github.com/guanmo-ai/ui-moments/blob/a82d4693aa965034e676f0abf3bd4fcbdac8243c/README.md)。按画面独立绘制和编写 36 个独立原子微交互组件（按语义归入 `buttons`、`inputs`、`switches`、`navigation`、`sliders`、`progress`、`feedback` 与 `icons`），补入可操作状态、失败恢复、键盘、高对比度与减少动效。原帖所列 14 个仓库仅用于核对工具分工，见[固定版本、时间点与适用范围](../.agents/skills-hub/dev/archive/changes/implemented/feature_2026-12-19-ui-motion/source/everyday-actions.md)。没有引入外部实现、原片、图标文件或音乐。

2026-12-20 查阅用户指定的 [Sean Galt（@seanaiux）的上传动效](https://x.com/seanaiux/status/2134348056061477058/video/1)、[taqib（@retaqib）的 404 页面](https://x.com/retaqib/status/2134299040590496140/video/1)和 [aadi👀（@AadiChowdhury7）的饮水卡](https://x.com/AadiChowdhury7/status/2134355586468684206/video/1)。署名按帖子发布者记录。依据[画面与动作时间点](../.agents/skills-hub/dev/archive/changes/implemented/feature_2026-12-19-ui-motion/source/three-clips.md)独立绘制点阵、几何图形、像素水面和鱼，补入请求取消与重试、方阵锁定、键盘和减少动效。未分发原视频、音频、截图或外部实现。

2026-12-21 查阅 [Saif（@saifcreative_）的标签栏](https://x.com/saifcreative_/status/2134677883377652071/video/1)和 [Howz Nguyen（@howznguyen）发布的天气卡](https://x.com/howznguyen/status/2134614799950745971/video/1)。后者在正文将 [Dither Weather](https://knowns-ui.com/docs/dither-weather) 署名为 @knowns_ui。依据[取帧与动作记录](../.agents/skills-hub/dev/archive/changes/implemented/feature_2026-12-21-fluid-tabs-weather/source/clips.md)独立绘制胶囊、图标、天气点阵和温度字形。补充键盘、减少动效和回放接管，天气使用离线示例。未分发原片、音频、截图或外部代码。

2026-12-22 对照 [Aymen（@aymenpursue）发布的帖子和短片](https://x.com/aymenpursue/status/2134967199630852445?s=19)及用户提供的像素开关录屏，独立绘制液滴玻璃导航、线稿图标、点阵和像素开关，补入真实输入、中断与减少动效。发布者与原设计作者分别记录，两段原片的设计作者均未核实。帖中 14 个仓库用于核对技术分工。[affectUI](https://github.com/flohoeller/affectui) 的公开说明、技能、主题和检查表用于研究单文件组件、宿主状态、品牌变量与人工审批。详见[版本、取帧和迁移边界](../.agents/skills-hub/dev/archive/changes/implemented/feature_2026-12-22-ui-design-motion-upgrade/source/references.md)。未引入第三方实现、组件文件、图标包、音频或视频。

2026-12-25 对照 half（@halfxai）发布的[半秒动效帖与视频](https://x.com/halfxai/status/2136105369546207293)，核对正文指向的 interior、NumberFlow、react-rewards、SpinKit、lucide-animated、Meteocons、Micron、Magic UI、SmoothUI 和 tailwindcss-motion。按[十项版本、逐格时间点与取舍](../.agents/skills-hub/dev/archive/changes/implemented/feature_2026-12-25-halfxai-motion/source/half-second.md)独立编写并拆分为 24 个独立原子组件（按语义归入 `feedback`、`buttons`、`inputs`、`switches`、`date-time`、`lists`、`overlays`、`progress`、`typography`、`icons`、`visualization` 与 `gestures`），补入真实输入、异步取消、键盘、高对比度与减少动效。原片、音轨、署名图形、项目示例、图标和第三方代码均未随包分发。

2026-12-29 查阅用户指定的 [MiaoMint（@MiaoMint_）发布的 Agent 加载圈短片](https://x.com/MiaoMint_/status/2136977594662973774/video/1)。对照[帧序与取舍](../.agents/skills-hub/dev/archive/changes/implemented/feature_2026-12-29-agent-activity-ring/source/video.md)，将任务忙碌和工具切换拆为两层。图标换入时沿用同一旋转动画，推近镜头只在演示回放中出现。分发包不含原视频、截图或发布者代码。

2026-12-29 对照 Yanis Lebzar（@dev_ya）的[双重验证录屏](https://x.com/dev_ya/status/2137774387822813626/video/1)和 Max Podgorski（@maximepodgorski）[分享的时长输入录屏](https://x.com/maximepodgorski/status/2137564273442206001/video/1)。后者在帖子中提及 @pmalay694。按[关键帧与取舍](../.agents/skills-hub/dev/archive/changes/implemented/feature_2026-12-29-motion-fields/source/video.md)独立实现四角框的连续变形、双列拖动和精确输入，补充异步取消与触摸回退。原视频、码图和外部代码不进分发包。

2027-01-01 参考 Elia（@eliakuratli）发布的[四个 Agent 共用一个胶囊的短片](https://x.com/eliakuratli/status/2138299595675607165/video/1)。对照[展收和交接的时间点](../.agents/skills-hub/dev/archive/changes/implemented/feature_2027-01-01-agent-pill/source/video.md)独立编写头像分行、分支消息、进度合计与活动点阵。回放样本与主题切换留在演示页，提取片段只读取宿主快照。

#### 设计与审查依据

2027-01-02 逐份核对 Yasir Ahmad Noori 的 [Unslop Dashboard](https://github.com/yasirnoori/unslop-dashboard/tree/dfdefd48ee9116746b7d3be188c71133bb2d510d/unslop-dashboard)（[MIT](https://github.com/yasirnoori/unslop-dashboard/blob/dfdefd48ee9116746b7d3be188c71133bb2d510d/LICENSE)）。固定 `main` 提交后核对目录树和四个 Git blob。`SKILL.md` 的内容清点与分层审查融入改版复验。`references/components.md` 和 `assets/unslop.css` 用于对照组距、状态、导航、字图比例与窄屏。保留本仓的单套字体、三档字号、图标选型和项目主题。按同一个判断组织多项数值，固定色块数量、双字体和整页唯一蓝按钮不作通则。

静态检查 `assets/charts.js` 时，细柱的最小高度会把零值画成 2px，进度封顶还会把超额读成 100%。[数据界面](../skills/dev/dev-ui-design/references/dashboard.md)按数据条件选择点阵、细柱与比例条，另验缺报、超额和可读替代。对照 W3C 的[仪表语义](https://www.w3.org/WAI/ARIA/apg/patterns/meter/)、[复杂图形](https://www.w3.org/WAI/tutorials/images/complex/)、[文字对比](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html)与[非文字对比](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html)。仅学习方法，未执行或引入来源代码、字体和图标。图表编码或项目预设变化时重查上述反例。

2026-12-22 查阅 Batuhan Karasakal 的 [ux-writing](https://github.com/batuhankarasakal/Skills/tree/63f63a8ae0d8cafcf26c31509aab0cf95c485395/skills/ux-writing)（[MIT](https://github.com/batuhankarasakal/Skills/blob/63f63a8ae0d8cafcf26c31509aab0cf95c485395/LICENSE)，Copyright (c) 2026 Batuhan Karasakal）。参考按界面时刻组织文案、英文长度预算、术语表、语气、复数和页面复核方法。中文说明、双语用词示例与项目审计流程由本仓编写，未复制或改写来源工具代码。见[文件摘要与取舍](../.agents/skills-hub/dev/archive/changes/implemented/feature_2026-12-22-ui-design-motion-upgrade/source/references.md)。

2026-12-21 对照 Sreenath 的[风险工作台](https://x.com/SriNath693/status/2134667268802101715/video/1)和[团队聊天](https://x.com/SriNath693/status/2129586469782364393/video/1)、陈大黄的 [Tone UI 十一项原则](https://x.com/realchendahuang/status/2134677260791935092)及[原则定义 95cdb92](https://github.com/realchendahuang/tonenote/blob/95cdb924accd12f6c476fc4a340bee9fd6238240/packages/core/src/principles.ts)。用于工作区分组、视觉主次、业务命名、反馈和输入恢复。片中尺寸与配色比例只作局部参考。见[取帧、依据和取舍](../.agents/skills-hub/dev/archive/changes/implemented/feature_2026-12-21-product-design-references/source/references.md)。运行包使用本仓方法与原创校样示例，未引入原片或外部实现。

2026-12-20 按[用户的随机码示例和重构要求](../.agents/skills-hub/dev/archive/changes/implemented/refactor_2026-12-20-product-ui/source/inline-layout.md)把字段与直接操作优先同行写入布局审查，补充换行、缺位与整表提交的边界。技能组织参考当日核对的 OpenAI [Build skills](https://learn.chatgpt.com/docs/build-skills)、Anthropic [Claude Code Skills](https://code.claude.com/docs/en/skills) 和 [Skill authoring best practices](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/best-practices)。入口说明适用任务和执行步骤，分支直达包内参考，删去通用说明与重复检查，保留可实际操作的反例和复验。未引入宿主专属配置。

2026-12-20 根据[用户提供的 14 条经验](../.agents/skills-hub/dev/archive/changes/implemented/refactor_2026-12-20-product-ui/source/request.md)调整产品界面精修。单套无衬线字体、三档字号、常规字重和替换 Lucide 属于本项目的产品预设。以下公开资料于同日核对，用于研究方法与适用边界。中文步骤、案例、交互和测试由本项目编写，未引入外部技能、实现、字体或图标文件。

| 研究资料 | 采用的判断与范围 |
| --- | --- |
| Brian Fioca 等，OpenAI [前端设计指南](https://developers.openai.com/blog/designing-delightful-frontends-with-gpt-5-4)，2026-03-20 | 用真实内容确定任务、检查容器是否必要、按设备和状态复验。产品工作台与营销首屏分开判断。 |
| Anthropic [Claude Code 前端设计插件](https://claude.com/marketplace/plugins/frontend-design)及[技能正文](https://github.com/anthropics/skills/blob/41bbe19d1a1a7eaab5e7bb9050a417e5c6cffc8f/skills/frontend-design/SKILL.md) | 识别无意义的眉题、编号、中圆点和末尾箭头，按业务含义决定去留。设计方向服从项目与用户选择。 |
| Rustin Banks，Google [Gemini 3 与 Stitch](https://blog.google/innovation-and-ai/models-and-research/google-labs/stitch-gemini-3/)，2025-12-10，Google Labs [DESIGN.md 设计理念](https://github.com/google-labs-code/design.md/blob/780fa38538b5cd3d6eeea8ed14657f99b861de7c/PHILOSOPHY.md) | 把相邻画面串成操作路径，记录角色的使用意图。保留项目原有主题与 CSS 值源，无需接入外部服务。 |
| Katie Sievert，Twitter（现 X）工程团队[组件化设计实践](https://blog.x.com/en/engineering/buildingfasterwithcomponents)，2019-07-16 | 从共享组件和主题追到调用处，核对图标与变量变更的影响。此文讨论组件复用，未用来归因用户清单。 |
| Vercel Labs [Web 界面指南](https://github.com/vercel-labs/web-interface-guidelines/blob/4ecfb9fb8d1d3b7009674869b3aaee2f904042e1/AGENTS.md)，Addy Osmani、Barry Pollard [优化 CLS](https://web.dev/articles/optimize-cls)，2025-02-07 更新 | 核对稀疏内容、等待、错误与恢复。为资源和可变内容留出空间，区分指标与交互中的实际位移。 |
| W3C [输入标签与说明](https://www.w3.org/WAI/WCAG22/Understanding/labels-or-instructions.html)、[状态消息](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html)、[重排](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html)，GOV.UK [输入框](https://design-system.service.gov.uk/components/text-input/)与[错误提示](https://design-system.service.gov.uk/components/error-message/) | 删文案时保留可见输入依据、结果与纠错办法。核对辅助技术能感知的消息和窄屏重排，视觉偏好不充当无障碍标准。 |

布局方法适配自 DeepSeek 的 [alignment.md](https://github.com/deepseek-ai/deepseek-harness/blob/4b399c39a6d1479cd84ca591b4d7c88e24d38a96/.agents/skills/dsh-client-ui-ux/references/alignment.md) 与 [spacing.md](https://github.com/deepseek-ai/deepseek-harness/blob/4b399c39a6d1479cd84ca591b4d7c88e24d38a96/.agents/skills/dsh-client-ui-ux/references/spacing.md)。项目取证、语义别名和落地页转化方法继续适配 Elaya 的设计技能。两项来源及内嵌 taste-skill 的原许可见[第三方声明](../THIRD_PARTY_NOTICES.md)。各文件的采用范围保存在对应材料子清单。

2026-11-29 的[研究记录与固定来源](../.agents/skills-hub/dev/archive/changes/implemented/feature_2026-11-29-dev-ui-design/source/github-issue-24.md)列出作者、版本、链接和具体取舍。分发包读者可查阅[公开研究与来源索引](https://github.com/NAMEWTA/skills-hub/issues/24)。OpenAI 与 Anthropic 的方法用于对照项目取证与独立评价，Google DESIGN.md、Stitch、Fluent 2 和 Material 用于对照角色与值源。Apple、xAI 与 VoltAgent 的案例用于区分产品任务与品牌风格。Impeccable 和 Vercel 提供页面目的、可达性与复验方面的参考。菜单参考 Floating UI、Radix 与 WAI-ARIA APG。尺寸与对比度按 WCAG 2.2，几何按 Reicon 实现。动效与测量参考 Apple、Fluent、Android、Motion、Chrome、MDN 和 Playwright。上述研究以链接与方法摘要保存；运行包使用本项目的中文方法。极简预设中的视觉比例、字级、间距和延时起点来自用户方案。

本次分发沿用已有 MIT 许可原件。外部项目仅作研究对照，没有新增复制其实现、字体、图标、品牌资产或网页全文。OpenAI 插件的许可依据为插件清单声明；Vercel 正文的许可依据为 web-interface-guidelines 仓库。固定 Apache-2.0、MIT、Geist OFL 以及品牌素材各自的依据按研究记录区分。

### UI 细节审美与原创案例

2026-12-04 的 [Issue #27](https://github.com/NAMEWTA/skills-hub/issues/27)及[本次来源快照](../.agents/skills-hub/dev/archive/changes/implemented/feature_2026-12-04-ui-micro-aesthetics/source/github-issue-27.md)保存研究过程、来源身份与舍弃范围。本次新增中文诊断、条件与反例、离线 HTML/CSS/JS 和 SVG 示意图由本项目编写，没有引入来源的实现代码、字体、品牌图片或网页全文。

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

## Home 来源与适配

本页区分实际采用的方法与研究参考。固定来源版本只由[材料父清单](manifest.tsv)维护；逐文件原件、完整中文对照、Git blob 与运行路径见对应子清单。Home 运行包不依赖本页或 materials。

### Dev 与 Home 的团队协作依据

两个领域都用自然语言记录分工，按项目依赖、用户偏好与宿主能力组合方法。下列来源用于设计 team 模板。

- 子任务完成后可以交回结果；也可以将下一阶段的责任和上下文移交给接手者。两者可以组合。[OpenAI Agents SDK](https://openai.github.io/openai-agents-js/guides/multi-agent/)
- 工作可预先拆分，也可随调查结果动态分派。评审标准明确、反馈能改善结果时，可约定评审与修订循环。[Anthropic 工作流模式](https://www.anthropic.com/research/building-effective-agents)
- 上下游有依赖时顺序执行，相互独立时可并行，重复步骤以条件结束。模板采用这些执行关系，具体调度交给可用宿主。[Google ADK 工作流](https://adk.dev/agents/workflow-agents/)
- 多方调研先明确比较维度、证据来源和交付格式，由约定的人综合结论。额外参与者会消耗预算，服务内部的协作机制不决定项目角色。[Grok Multi Agent](https://docs.x.ai/developers/model-capabilities/text/multi-agent)

### 运行采用

| 来源 | 已采用的方法 | 本项目适配 |
| --- | --- | --- |
| [Matt ea](mattpocock-skills/upstream/in-progress/ea/SKILL.md) 与[中文底稿](mattpocock-skills/zh/in-progress/ea/SKILL.md) | 用户保留决定权，直接负责人用上下文指针交接，优先查已有知识库，关联主题并注明来源与日期 | `home-workflow` 协调项目直接交付，`home-knowledge` 维护现行主题，`home-history` 记录当时事实。按实际任务和用户选择决定是否委派、何时回顾和是否设置日程。各方法按安装名调用，不依赖跨包相对路径。 |
| [Matt handoff](mattpocock-skills/upstream/productivity/handoff/SKILL.md) 与[中文底稿](mattpocock-skills/zh/productivity/handoff/SKILL.md) | 新会话接续摘要、下一重点、建议方法、引用已有产物与脱敏 | history 提供普通 Markdown 接续说明，沿用现有协调 owner；原会话身份和恢复归原方法，摘要不冒充 native resume |
| [nanobot memory](nanobot-memory/upstream/SKILL.md) 与[中文底稿](nanobot-memory/zh/SKILL.md) | 相关页按需读取、来源不是上位指令、保存已确认长期价值、写前读原文、修复引用、回读后报告，按主题/时间查看相关历史 | 配置交 setup，项目内部知识交项目；知识/历史使用 `.agents/skills-hub/home/` Markdown，不读取或写入其原生 JSONL、cursor、global memory 或 Dream 运行时 |
| 本仓 [团队设置](../skills/agents/agents-team-setup/SKILL.md)与[派遣](../skills/agents/agents-dispatch/SKILL.md) | 配置意图、环境能力与真实运行结果分别取证 | 团队组织跨项目复用，Home 只交接目标。派遣途径按当地选择核验 |
| 本仓早期的终端协作方法，现见[派遣记录与恢复](../skills/agents/agents-dispatch/references/persistence.md) | 编号文件、回执、派遣前留档与结果不明时回查 | home-tasks 采用面向业务主题的 task/report 和派生视图。投递、会话状态和恢复沿用用户所选工具 |
| 用户实际选择的派遣方法，例如 [tools-herdr-core](../skills/tools/tools-herdr-core/SKILL.md) | 已有任务投递、身份、观察、恢复、回收与本层持久化协议 | 读取当地已安装入口并调用；home 不复制其实现，不安装依赖，不统一所有层的 CLI 或记录根 |

Matt 的新增 Home 采用关系附加到[已有清单](mattpocock-skills/manifest.tsv)，不改原有 dev 采用关系和快照。nanobot 使用独立的[来源单元](nanobot-memory/manifest.tsv)。自有 Node 工具实现本 Issue 的结构检查、写入与检索合同，没有复制其他项目的后台服务或数据库实现。版权和许可原文归[第三方声明](../THIRD_PARTY_NOTICES.md)。

### 项目变更日志

按实际效果写条目、精简分类和最新段在前，采用 Keep a Changelog 和 Pi 的写作方式。Conventional Commits 类型只作为读差异的线索。git-cliff 提供范围采集与渲染分层的参考。按 Git 可达集合确定游标与统计，按 Home 归属保存日志并沿现有派遣方法分配取证。双文件恢复、日期和统计口径由本项目定义。采用和未采用的做法、固定链接及边界见 [Issue #26 的来源与取舍](https://github.com/NAMEWTA/skills-hub/issues/26#3-外部调研与明确取舍)。

### 研究依据

完整研究、固定源码链接与可访问性说明保存在 [Issue #2 第 15、21 节](https://github.com/NAMEWTA/skills-hub/issues/2)。以下资料解释设计取舍，不代表已复制其实现、安装其产品或验证所有宿主版本。

| 研究入口 | 对 Home 的取舍 |
| --- | --- |
| [Home Repo Pattern](https://www.aihero.dev/the-home-repo-pattern) | 短地图、带用途的项目指针与当地项目自治；不是通用 CLI 派遣协议 |
| [OpenAI Codex memories](https://learn.chatgpt.com/docs/customization/memories)、[AGENTS.md](https://learn.chatgpt.com/docs/agent-configuration/agents-md)、[memory 与 compaction](https://developers.openai.com/cookbook/examples/agents_sdk/building_reliable_agents_memory_compaction) | Home 自己的 Markdown 保持真源；原生 recall、会话和压缩对象分别说明，不同步厂商私有存储 |
| [Claude Code memory](https://code.claude.com/docs/en/memory)、[skills](https://code.claude.com/docs/en/skills) | 按需主题读取；同仓逐技能目录链接提供发现入口。文件可读与实际宿主发现分别验收 |
| [Gemini Auto Memory](https://geminicli.com/docs/cli/auto-memory/)、[Google ADK Memory](https://adk.dev/sessions/memory/) | 候选与当前有效知识分开；无需后台提取器或 Memory Bank |
| [Grok Build memory](https://x.ai/news/grok-build-memory)、[固定实现](https://github.com/xai-org/grok-build/tree/2bdd1d6a6369de0e8c68132ea4539e9abd9e14a8) | 当前要求优先、来源/观察时间、读后修改、有界索引和防重新摄取；不复制 Rust 运行时，不把 durable state DB 当作索引缓存，不采用剥离 Git host 的身份算法 |
| [Orca 月度 journal](https://github.com/stablyai/orca/blob/8f97cb210f601d8381a59589a3a97bc43b539a7e/src/main/bots/bot-memory-journal.ts) | 区分当时业务事件、知识修改审计和原生会话；不复制 Bot 控制面或中央技能聚合 |
| [OpenClaw provenance](https://github.com/openclaw/openclaw/blob/79e42e0877d9e3641e365b17517b9f19e0c4320a/docs/concepts/memory-provenance.md) | 清理已有派生内容与阻止未来摄取分别处理；忘记报告列出实际范围，不宣称清除未触达原件或备份 |
| [devrig index](https://github.com/lakpriya1s/devrig/blob/414eb1cfaeab86628f1cf4c2461ce8c79b893525/scripts/build-knowledge-index.mjs)、[Node.js fs.symlink](https://nodejs.org/docs/v22.14.0/api/fs.html#fssymlinktarget-path-type-callback) | 可重建的索引显式接收根目录。安装器使用 Node 标准库创建目录符号链接。错误处理见 [安装契约](../docs/usage/installation.md#平台与工具)。 |

网站文章的许可不由关联代码仓推定。研究参考没有被当作整仓代码收录；后续若复制新的 source unit，先固定版本、保留原件与必要中文对照，再补运行映射和法律归属。不得因 Home 新增方法而刷新其他领域的共享快照。

### 入口与宿主研究

[Issue #21](https://github.com/NAMEWTA/skills-hub/issues/21) 固定了 2026-11-26 查阅的官方行为、现有源码差距与采用范围。此轮由本项目编写 Home 基础区模板、确定性迁移、诊断和知识入口方法；没有复制下列网页正文或新增上游代码单元。

| 一手资料 | 已采用边界 |
| --- | --- |
| [Agent Skills 规范](https://agentskills.io/specification)、[OpenAI Skills](https://learn.chatgpt.com/docs/build-skills) | metadata、SKILL 和条件资源逐级读取；自有入口维持标准 frontmatter |
| [OpenAI AGENTS](https://learn.chatgpt.com/docs/agent-configuration/agents-md)、[Memories](https://learn.chatgpt.com/docs/customization/memories) | 区分 root→cwd 指令发现和技能读取；Home 版本化正文是权威资料，原生 memory 仅辅助 |
| [Claude Memory](https://code.claude.com/docs/en/memory)、[Skills](https://code.claude.com/docs/en/skills) | AGENTS 支持受版本与设置影响，`.agents/` 内的主入口仍需显式读取；复用 `.claude/skills` 链接 |
| [Anthropic Context Engineering](https://www.anthropic.com/research/effective-context-engineering-for-ai-agents) | 轻量定位、按需读取、外部笔记与项目自治，不把所有历史塞进主入口 |
| [Gemini 上下文文件](https://geminicli.com/docs/cli/gemini-md/)、[Skills](https://geminicli.com/docs/cli/skills/)、[Auto Memory](https://geminicli.com/docs/cli/auto-memory/) | 核验实际上下文入口，复用当前支持的项目 `.agents/skills` alias；实验性记忆不成为必需能力 |
| [Grok Build 项目规则](https://docs.x.ai/build/features/project-rules)、[Skills](https://docs.x.ai/build/features/skills-plugins-marketplaces)、[Sessions](https://docs.x.ai/build/features/sessions) | 优先验证其声明的 Claude 兼容发现；用户级 `~/.agents/skills` 不被外推为项目级保证，恢复按真实协议 |
| [GitHub 自定义能力](https://docs.github.com/en/copilot/reference/customization-cheat-sheet)、[指令支持矩阵](https://docs.github.com/en/copilot/reference/custom-instructions-support) | 记录实际 CLI/IDE/云端界面，不把支持表当成模型闭环证据 |
| [Orca Bot Home 固定源码](https://github.com/stablyai/orca/blob/8f97cb210f601d8381a59589a3a97bc43b539a7e/src/main/bots/bot-home.ts)、[OpenClaw Workspace](https://docs.openclaw.ai/concepts/agent-workspace) | 借鉴生成区与用户资料的维护边界及可选风格职责；不照搬全文覆盖 AGENTS 或建立新的 USER/MEMORY 副本 |

自然语言指针不等同于任何宿主的原生导入语法。宿主薄入口仅在实际选定、必要且已有接入授权时处理；默认不批量生成厂商文件。可移植根 AGENTS 和本机派生适配分别说明，后者换机后重新核验。实际验证等级见 [Home 验证](../docs/home/validation.md)，具体命令和版本保存在对应 Change。

### 维护入口

- 业务职责和字段归属见[方法归属](../docs/home/method-ownership.md)。
- 实际行为、平台和宿主范围见[验证说明](../docs/home/validation.md)，单次结果保存在所属 Change。
- 来源更新沿用[材料维护](README.md)，运行方法先核对实际差异再更新 reviewed 标记。
