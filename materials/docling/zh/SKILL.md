---
name: docling
description: "用 Docling 将所支持的文档转换成统一的 DoclingDocument（Markdown 或结构化 JSON），理解其中的内容。支持原生或扫描 PDF、DOCX、PPTX、XLSX、HTML、Markdown、AsciiDoc、CSV、图像、音频及 XML。需要读取、解析、转换、提取或切分无法直接读取的文档时使用，例如“这个 PDF 里有什么”“转成 Markdown”“提取表格”“为 RAG 切块”“读取扫描件”“解析 DOCX/PPTX”。涵盖 `docling` CLI、Python SDK（DocumentConverter + PipelineOptions）、远程服务客户端（自托管或托管的 docling-serve），以及用于精简依赖的 docling-slim 可选安装项。"
license: MIT
compatibility: 需要 Python 3.10+
metadata:
  author: docling-project
  version: "1.0"
  upstream: https://github.com/docling-project/docling
allowed-tools: Bash(docling:*) Bash(docling-tools:*) Bash(python3:*) Bash(python:*) Bash(uvx:*) Bash(uv:*) Bash(pip:*)
---

# Docling

Docling 将 PDF、DOCX、PPTX、XLSX、HTML、Markdown、AsciiDoc、CSV、图像、音频和 XML 转换为统一的 **`DoclingDocument`**，可导出为 **Markdown**（便于阅读）或 **JSON**（结构化、无损）。需要理解无法直接读取的文件时使用 Docling，尤其适用于 PDF，包括需要 OCR 或视觉语言模型的扫描件。

## 快速读取内容

只需读内容时，运行随 `docling` 包安装的 CLI。它接受本地路径或 URL。

```bash
docling report.pdf --to md --output /tmp/        # → /tmp/report.md
docling https://example.com/paper.pdf --to json --output /tmp/
```

输出沿用输入名（`report.pdf` → `report.md`），默认写入当前目录。这能处理大多数“文件里有什么”的请求。标准、VLM、原生处理流程、OCR 引擎、表格、扫描 PDF、密码和全部选项见 [CLI 参考](references/cli.md)。

## 选择用法

| 需求 | 用法 | 参考 |
|---|---|---|
| 在终端一次性读取或转换 | **CLI**（`docling …`） | [命令行](references/cli.md) |
| 编程转换、调节流程、批量处理、自动语音识别、导出图表 | **Python SDK**（`DocumentConverter` + `PipelineOptions`） | [Python SDK](references/python-sdk.md) |
| 提取有类型的指定字段，无需转换全文 | **DocumentExtractor**（结构化提取，测试版） | [提取](references/extraction.md) |
| 为检索或 RAG 索引切块 | **切块与框架加载器** | [RAG](references/rag.md) |
| 将转换交给低延迟、可扩展的远程服务，无需本地机器学习依赖或 GPU | **Service Client**（自托管或托管的 docling-serve） | [服务客户端](references/service-client.md) |
| 仅安装实际使用的依赖 | **docling-slim** 可选组件 | [精简安装](references/slim-packaging.md) |

选择原则

- 本地、一次性、无需编程时，选择 CLI。
- 自定义流程、切块、分析结构或嵌入应用时，选择 Python SDK。
- 文档多、要求低延迟、无需管理 GPU 或机器学习安装、需按需扩容时，使用 Service Client 连接 `docling-serve` 端点（自托管或 **Docling for IBM watsonx** 托管服务）。
- 缩小安装体积、避免引入不用的 torch 和 OCR 引擎时，选择 docling-slim 并按需安装附加组件。

## 免持久安装运行（uvx）

直接运行 CLI 即可。

```bash
uvx --from docling docling report.pdf --to md --output /tmp/
```

## 输出约定

- 始终报告转换状态。PDF 还要报告页数。
- 未指定格式时询问用户需要 **Markdown**（易读）还是 **JSON / DoclingDocument**（结构化、无损）。
- 表格优先调用表格项的 `export_to_markdown()` 或 `export_to_dataframe()`（Python），见 [Python SDK](references/python-sdk.md)。
- 转换后的 PDF 内容接近空白、大量重复或遍布 `�` 时，可能是扫描件或复杂版面。用 OCR 或 `--pipeline vlm` 重试，见 [CLI 参考](references/cli.md)。
