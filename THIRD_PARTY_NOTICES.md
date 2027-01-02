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
| [poteto/noodle](https://github.com/poteto/noodle)，Lauren Tan | `.agents/skills/{schedule,execute,quality,adversarial-review}`、`docs/concepts`、`brain/principles`；团队自治档位、默认阻断门禁、委派经济学、失败熔断、通道能力与共享状态串行化对照。未收录 Go/UI 源码、常驻循环或仓库内第三方技能。 | [MIT](licenses/noodle-MIT.txt)；[调度](materials/noodle-schedule/manifest.tsv)、[执行](materials/noodle-execute/manifest.tsv)、[质量](materials/noodle-quality/manifest.tsv)、[对抗审查](materials/noodle-adversarial-review/manifest.tsv)、[概念](materials/noodle-docs-concepts/manifest.tsv)、[原则](materials/noodle-principles/manifest.tsv)清单 |

### 办公文档技能

[父清单](materials/manifest.tsv)记录上表十一个来源目录的仓库和固定提交。各子清单列出文件、原始 Git blob 和运行路径。Anthropic 与 OpenAI 的许可取自各技能目录内的 LICENSE.txt，MiniMax、Docling、DesignSkills 与 GLM-skills 的许可取自对应仓库根 LICENSE。许可原文集中放在项目根 licenses 目录。

Skills Hub 将操作说明翻译并整合到六个 offices 入口和任务参考中，调整工具路径、命令行提示、跨技能调用及运行环境说明。Word 和演示文稿采用 Anthropic 的编辑与校验工具。PDF 整合 Anthropic 的基础操作、MiniMax 的排版方法和 OpenAI 的视觉检查及图标。表格结合 Anthropic 的公式重算和 MiniMax 的 OOXML 编辑。OCR 使用 Docling 结构化解析和 GLM 云识别，页码范围另参考[固定版 MaaS 客户端](https://github.com/zai-org/GLM-OCR/blob/0288f96bb9e78cb439883eaa725eeae90bd177c5/glmocr/maas_client.py)。

海报将 DesignSkills 的两份方法译为中文，改用项目内系列知识和本地静态排版，根据用户要求调用可选插画能力。配套模板、PNG 导出与检查工具由本仓编写。

### 整合内容的修改范围

自有领域的运行内容按任务整合与翻译，调整了技能名称、资源路径、宿主调用、项目资料归属和验证方式。对应原作者与许可见上表。以下修改另保留归属说明。

- `dev-ui-design` 的可见焦点方法参考 Google 的[非模态浮层](https://github.com/GoogleChrome/modern-web-guidance/blob/9eb7c2884b645e85d6da1731fcaa96f5146f01a6/skills/modern-web-guidance/guides/ui-components/dialog.md)与[初始滚动目标](https://github.com/GoogleChrome/modern-web-guidance/blob/9eb7c2884b645e85d6da1731fcaa96f5146f01a6/skills/modern-web-guidance/guides/ui-behaviors/scroll-target-on-load.md)。实际按键、焦点与可见位置的取证沿用 `dev-verify`。两份源指南仍按独立中文包逐文件映射。[CC-BY 4.0](licenses/modern-web-guidance/CC-BY-4.0.txt)
- `dev-statechart` 将 pstack 的 Lean 事实处理、审计和图形输出适配为 Node.js 命令，沿用 [MIT 许可](licenses/pstack-MIT.txt)。
- `tools-gitea` 将 Speculo 的仓库操作改编为 Gitea 工具。Ting'an Wang，[MIT 许可](licenses/Speculo-skills-hub-MIT.txt)。
- `tools-herdr-core` 调整终端协作的启动和接续方式。运维技能将调查和回放流程适配到本地运行记录。相关 Apache 2.0 许可与通知见上表。
- `dev-ui-motion` 使用了经调整的图标路径，保留 [Lucide 与 Feather 许可](licenses/lucide-1.37.0-LICENSE.txt)。部分组件从 Motion Primitives 改编为独立 HTML、CSS 和 JavaScript。Copyright (c) 2024 ibelick，[MIT 许可](licenses/motion-primitives-MIT.txt)。
- 2026-12-29 参考 MiaoMint（@MiaoMint_）发布的 [Agent 加载圈视频](https://x.com/MiaoMint_/status/2136977594662973774/video/1)，独立实现扩圈、图标交接和收回，未分发原片、截图或外部代码。示例中的 Python 图形标识仅用于指示正在运行的工具，Python 商标归 Python Software Foundation。

- 2026-12-29 参考 Yanis Lebzar（@dev_ya）发布的[双重验证视频](https://x.com/dev_ya/status/2137774387822813626/video/1)和 Max Podgorski（@maximepodgorski）[分享的时长选择器视频](https://x.com/maximepodgorski/status/2137564273442206001/video/1)（帖中提及 @pmalay694）。独立实现扫码框、校验反馈和滚轮时长交互，未分发原片、截图或外部代码。

- 2027-01-01 参考 Elia（@eliakuratli）发布的[多 Agent 进度胶囊视频](https://x.com/eliakuratli/status/2138299595675607165/video/1)，独立绘制头像、分支和活动点阵并实现交互。Claude、GPT、Gemini、DeepSeek 名称与图形仅用于区分示例中的协作角色。分发包不含原片、截图或发布者代码。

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
