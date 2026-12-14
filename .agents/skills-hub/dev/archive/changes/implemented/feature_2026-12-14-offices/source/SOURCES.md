# 官方资源调研与选型

核对日期：2026-12-11。以固定 commit 的真实文件、许可证和脚本为准，搜索摘要仅用于发现。
首次从 5 个官方来源导入 9 套技能资源；本轮按用户要求融合为 PDF、Word、Excel、PPT、OCR 五个类别。
来源版本保持固定，入口与按需参考统一中文，不再按厂商重复暴露技能。

## 已导入

| 来源 | 固定 commit | 导入范围 | 许可证与选择理由 |
| --- | --- | --- | --- |
| [Anthropic skills](https://github.com/anthropics/skills/tree/c82f95bc9d46711013adb11f692bcd915f559ce0/skills) | `c82f95bc9d46711013adb11f692bcd915f559ce0` | `pdf`、`docx`、`xlsx`、`pptx` 完整包 | 原始包 `LICENSE.txt` 均为 Apache-2.0，现归档于各类别 `licenses/`；基础操作、表单、OOXML 模板与校验脚本齐全 |
| [OpenAI 公开 PDF 技能](https://github.com/openai/skills/tree/49f948faa9258a0c61caceaf225e179651397431/skills/.curated/pdf) | `49f948faa9258a0c61caceaf225e179651397431` | PDF 视觉检查融合到 `pdf` 的中文参考 | 包内 Apache-2.0；补充渲染与视觉验收。该仓库已声明弃用，按固定版本保留，不宣称持续维护 |
| [MiniMax skills](https://github.com/MiniMax-AI/skills/tree/02853d885acb1abc157477ce00c4d98a8ed14a71/skills) | `02853d885acb1abc157477ce00c4d98a8ed14a71` | PDF 排版/表单融合到 `pdf`，OOXML 表格能力融合到 `xlsx` | MIT；前者提供封面/正文/表单，后者提供直接 OOXML 编辑与审计 |
| [Docling 官方技能](https://github.com/docling-project/docling/tree/b7d528cc60cfd43866ffe592d7de0eb7e258e50d/docling/.agents/skills/docling) | `b7d528cc60cfd43866ffe592d7de0eb7e258e50d` | 解析与切块参考融合到 `ocr` | MIT；复杂文档解析、OCR、结构化输出与 RAG 语义切块 |
| [GLM 官方技能](https://github.com/zai-org/GLM-skills/tree/2ecd31c37e75671a4767342ba3a68a84c8f1b848/skills/glmocr) | `2ecd31c37e75671a4767342ba3a68a84c8f1b848` | 云识别脚本与参考融合到 `ocr` | Apache-2.0；一个通用入口覆盖图片/PDF、表格、公式与手写，不重复引入同构云调用包 |

导入时共 241 个源文件，均先按 Git blob SHA 核对字节一致，再实施本地改动。
融合时保留原始来源记录；被合并的说明、被迁移的脚本以及清理的无关重复资源均登记去向。
每个类别的多来源 `UPSTREAM.json` 是当前文件、修改状态与校验值的依据，不能把融合后的中文稿声称为上游逐字原件。

## 核对但未直接导入

### OpenAI 新插件仓库及旧 Office 技能

[openai/skills README](https://github.com/openai/skills/blob/49f948faa9258a0c61caceaf225e179651397431/README.md)
已指向 [openai/plugins](https://github.com/openai/plugins)。同时核对了 plugins 的树
`31d70cc1dabdeb08f4e12e9b2209de4d262e7f96`：`report-to-pdf` 依赖 Data Analytics 插件的
静态产物流程，`reports-pdfs-and-slide-automation` 依赖插件外层参考资料；所查目录未找到
可独立授予复用的 LICENSE 文件。它们不是本次可直接替换的通用文件处理包。
因此保留有明确独立许可证的公开 PDF 技能。

官方旧 `doc` 在 [228962a](https://github.com/openai/skills/commit/228962adea8205e27e5381ff07929623be83ccb2)
删除，旧 `spreadsheet` / `slides` 在
[fdf90d6](https://github.com/openai/skills/commit/fdf90d652aea00d3fa57803a348744b1d7670fcb)
删除；不把第三方旧镜像称为当前官方技能，也不复制本会话的私有运行工具。

### Grok / xAI

[Grok 官方介绍](https://grok.com/news/grok-skills) 描述产品的文档技能。
核对 `xai-org/grok-build` 的 `2bdd1d6a6369de0e8c68132ea4539e9abd9e14a8`，未见可直接导入的文档 `SKILL.md`。
[plugin-marketplace 的 75e22bd 提交](https://github.com/xai-org/plugin-marketplace/commit/75e22bdf9c2f265a39058268689c9a5305823074)
移除了旧 DOCX/PPTX 包，改由产品的子代理资源包交付；当前树
`49c16482080eac001d2e934a96261f426712e279` 不再包含这些目录。
因此本次未发现适合直接复制、资源完整且许可明确的当前官方 Grok 文档包。
这不代表 Grok 产品不支持文档技能。

### MiniMax DOCX 与 minimax-code 内置技能

[minimax-docx](https://github.com/MiniMax-AI/skills/tree/02853d885acb1abc157477ce00c4d98a8ed14a71/skills/minimax-docx)
包含完整 .NET 8/OpenXML SDK 工程，但与 Python/Node 基础 Word 能力重复，
且文档中的 `run-script` 示例不在实际 CLI 命令注册中，示例 SDK 版本也与项目依赖不一致。
本轮采用完整 `docx` 基础包，不额外引入 .NET 工具链。

[minimax-code 内置技能](https://github.com/MiniMax-AI/minimax-code/tree/eccd4e06eef3dac11878fecdc33c034ef215b9f3/packages/local-runtime/assets/skills)
包含更多模板与案例，但依赖 MiniMax harness/vision 及其他内部技能，并有独立资源许可边界。
本轮选择体积更小且可独立移植的官方 skills 仓库。

### GLM 专门技能与微软工具

`glmocr-table`、`glmocr-formula`、`glmocr-handwriting` 都包装同类接口，
基础库在统一 `ocr` 类别中提供一条显式 GLM 路径，避免重复触发与重复维护。
`glmv-doc-based-writing` 属于调用模型写作的业务层，且本地处理有页数边界，不作为长合同基础解析器。

[Microsoft MarkItDown](https://github.com/microsoft/markitdown) 是成熟的 Markdown 提取工具，
在 Office 技能需要时作为依赖使用；它不保证原版式无损。
本次核查 [microsoft/skills](https://github.com/microsoft/skills/tree/97ff865966d669c47be27703977f30df64d3533b)
未发现可直接导入的通用 MarkItDown 同名技能；其 Azure 文档相关技能依赖云资源。
不为增加来源数量而引入另一套云服务。

## 许可证与维护

各类别的 `licenses/` 保留每个来源的许可证法律原文，附中文说明；源码版权声明和模式文件头部声明继续保留。
说明文字、触发描述、操作提示和示例使用中文；程序/API/模式标识不翻译。Apache 文件的本地适配在入口、运行说明及
`UPSTREAM.json` 中显式登记；未改变上游作者署名。项目新增代码沿用项目自身许可约定。
XSD 等随包资源保留自己的头部声明。

搜索缓存中仍有旧 Anthropic proprietary 授权描述；本次使用的是固定 commit 中实际存在的
Apache-2.0 文本。未来更新时必须重新核查，不能假设所有历史/未来版本许可证相同。
