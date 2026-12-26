---
name: offices-ocr
description: "识别扫描 PDF、图片和截图中的文字，解析复杂文档的版面、表格和图片，输出中文说明、Markdown、结构化 JSON 和带来源的语义切块。需要 OCR、扫描件转文字、复杂文档结构解析或知识库预处理时使用。本地 Tesseract 为基础路径，已部署 Docling 时可增强结构化解析；仅在用户或已授权工作流明确选择 GLM 时使用云端 OCR。"
---

# 文档识别与结构化解析

## 先选处理路径

| 当前任务 | 使用路径 | 按需阅读 |
|---|---|---|
| 扫描 PDF、图片或截图转文字 | 本地 Tesseract，逐页识别 | [本地识别](references/local-ocr.md) |
| 多栏排版、复杂表格、Office 内容统一解析 | 已安装的 Docling | [结构化解析](references/structured-parsing.md) |
| 提取表格、图片、可填写字段 | Docling 的结构化结果 | [结构化解析](references/structured-parsing.md) |
| 按标题、语义和词元数量切块 | Docling 切块，保留原始来源 | [切块与覆盖](references/chunking-and-coverage.md) |
| 按字段模板提取发票或合同要素 | 已单独验收的实验性提取路径 | [字段提取](references/structured-fields.md) |
| 工作流已经指定 Docling 远程服务 | 已配置且获授权的服务端点 | [远程解析](references/remote-services.md) |
| 明确选择 GLM 云识别文字、表格、公式 | GLM 云端路径 | [GLM 云识别](references/cloud-glm.md) |
| 检查安装、模型、语言、运行目录 | 部署与能力核对 | [运行与安装](references/runtime.md) |

以下能力按需选装，缺少时先交回可用解析结果与剩余工作。普通 PDF 页操作可用 `offices-pdf`，Word、Excel、PPT 编辑可分别用
`offices-docx`、`offices-xlsx`、`offices-pptx`。这些文件需要统一结构解析时，再进入本技能。

## 执行顺序

1. 确认输入文件、目标语言、整份或指定页范围，以及需要文字、表格、图片还是切块。
2. 核对所选路径已经安装可用。原生文字清楚时先提取；扫描页或乱码页再识别。
3. 使用实际附件路径，保留原件；新产物写入 `WEKNORA_SKILL_OUTPUT_DIR`。
4. 处理前记录源文件哈希和页数，处理后逐页记录成功、空白、失败、待复核状态。
5. 抽查阅读顺序、数字、跨页表格、脚注和低清文字，再交付结果与未解决项。

首次使用先读[运行与安装](references/runtime.md)，在已准备好依赖的终端中执行。

## 本地识别起步

```bash
python "$WEKNORA_SKILL_DIR/scripts/local_ocr.py" \
  --file "$INPUT_PDF" --lang chi_sim+eng \
  --output-dir "$WEKNORA_SKILL_OUTPUT_DIR/ocr-001"
```

`ocr-001` 必须是新目录。中文识别必须预装 `chi_sim`；繁体中文使用 `chi_tra`。
仅安装英文数据时应说明缺失项，不得把中文文件当作英文识别后宣称成功。
处理长 PDF 时逐页栅格化并立即释放临时图像，不一次载入全书。

## 结构化解析起步

仅在 Docling 与对应模型已经完成部署验收时运行：

```bash
mkdir -p "$WEKNORA_SKILL_OUTPUT_DIR/structured-001"
docling "$INPUT_FILE" --to md --to json --fail-on partial \
  --artifacts-path "$WEKNORA_SKILL_DIR/models" \
  --output "$WEKNORA_SKILL_OUTPUT_DIR/structured-001"
```

结构化 JSON 保存解析器识别的结构与来源，Markdown 便于阅读；两者都不能替代原文件。
仅有原生 PDF 解析配置时按参考文档使用 `--pipeline native --from pdf`，不声称具备模型化表格识别。

## 云端与完成标准

普通 OCR 请求不会自动选择 GLM 或其他云端。只有用户或既有工作流已经指定并授权
服务商、端点及所选文件时，才读取并执行对应云端参考；本地缺依赖也不自动上传。

`ok: true`、返回页数或检索命中只表示相应步骤有结果，不能证明整份文件已完整审阅。
保留请求页范围、源页号、处理失败和空文字页；GLM 的 `full_document_verified` 始终为 `false`。
局部失败要明确交付有效结果和待处理页，不得把失败页默默删去。

依赖、模型、分词器和语言数据都在安装阶段准备。文档处理阶段不运行安装命令、
下载模型或写入凭据。音视频、未配置视觉语言模型、未经验收的框架集成不在基础能力承诺内。
