# docling-slim 打包和安装选项

`docling-slim` 与 `docling` 使用同一套代码，**不带默认依赖**。通过附加安装选项选取需要的格式、OCR 引擎、模型和功能，避免安装用不到的 torch、OCR 引擎、VLM 工具链等大型依赖。

- `pip install docling` 安装功能齐全的元包，等同于 `docling-slim[standard]`。
- `pip install docling-slim[...]` 自行决定安装范围。

## 选择附加项的常用组合

| 目标 | 安装内容 |
|---|---|
| PDF 转 Markdown/JSON，无机器学习，包含 CLI | `docling-slim[format-pdf,cli]` |
| 仅访问远程服务，无本地模型 | `docling-slim[service-client]` |
| Office 文件（DOCX/PPTX/XLSX） | `docling-slim[format-office]` |
| Web（HTML + Markdown） | `docling-slim[format-web]` |
| 用轻量 OCR 引擎处理扫描 PDF | `docling-slim[format-pdf,feat-ocr-rapidocr]` |
| 本地布局、表格、OCR 机器学习模型 | `docling-slim[models-local]` |
| 本地 VLM 流水线 | `docling-slim[models-vlm-inline]` |
| Whisper 转录 | `docling-slim[format-audio]` |
| 全部内联 ASR 引擎 | `docling-slim[models-asr-inline]` |
| Apple Silicon 上不依赖 torch 的 ASR | `docling-slim[feat-asr-mlx-audio]` |
| RAG 分块 | `docling-slim[feat-chunking]` |
| 默认包的全部内容 | `docling-slim[standard]` |
| 默认包去掉 RapidOCR（例如使用 Tesseract CLI） | `docling-slim[format-pdf,models-local,format-office,format-web,format-latex,format-email,format-iwork,feat-chunking,extract-core,service-client,cli]` 加 `opencv-python-headless` |
| 所有可选功能 | `docling-slim[all]` |

多项可用逗号组合，如 `pip install "docling-slim[format-pdf,models-local,feat-ocr-rapidocr,feat-chunking,cli]"`。

## 附加项一览

**核心**
- `convert-core` 提供 numpy/pillow/rtree/scipy，是多数格式的基础。
- `extract-core` 提供结构化提取目标、JSON Schema 校验（`jsonschema`）与 SDK 执行。

**格式**
- `format-pdf`（`format-pdf-pypdfium2`、`format-pdf-docling`）
- `format-office`（`format-docx`、`format-pptx`、`format-xlsx`）
- `format-web`（`format-html`、`format-markdown`）
- `format-opendocument`（ODT/ODS/ODP）
- `format-latex`、`format-email`
- `format-xml-jats`、`format-xml-uspto`、`format-xml-xbrl`
- `format-html-render`（使用 Playwright 处理由 JS 渲染的 HTML）
- `format-audio`（ASR）、`format-video`（ASR 加说话人分离，需要 C 编译器）

`format-html` 也支持转换 MediaWiki 导出文件和维基文本。

**OCR 引擎**（只装实际使用的引擎）
- `feat-ocr-rapidocr`（轻量）、`feat-ocr-rapidocr-onnx`
- `feat-ocr-easyocr`
- `feat-ocr-tesserocr`（系统需要 Tesseract）
- `feat-ocr-mac`（macOS Vision）
- `feat-ocr-nemotron`

**模型**
- `models-local` 提供 torch 和 docling-ibm-models（本地布局、表格、OCR 模型）。
- `models-vlm-inline` 提供本地视觉语言模型。
- `models-asr-inline` 提供全部内联 ASR 引擎（Whisper、Transformers、mlx-audio），在 Apple Silicon 上要求 macOS 14 或更新版本。
- `models-remote` 提供远程模型服务的 Triton 客户端。
- `models-onnxruntime` 提供 ONNX 运行后端。

**功能与工具**
- `feat-chunking` 用于 HybridChunker / RAG 分块。
- `service-client` 包含远程 `docling-serve` 客户端和 `docling convert-remote`。
- `cli` 提供 `docling` / `docling-tools` 命令行入口。

**组合包**
- `standard` 为 `docling` 默认集合，包含 `format-pdf`、`models-local`、`feat-ocr-rapidocr`、`format-office`、`format-web`、`format-latex`、`format-email`、`format-iwork`、`feat-chunking`、`extract-core`、`service-client`、`cli`。
- `all` 在 `standard` 基础上增加 VLM、音频、HTML 渲染、全部 XML、远程/ONNX 模型和其他 OCR 引擎。不含需要编译器的 `format-video`。

> 附加项以项目 `pyproject.toml` 的 `[project.optional-dependencies]` 为准。此处某项名称无法解析时，到那里核对现行拼写。

## 注意事项

- `docling` 命令要求 `cli` 附加项（`standard`/`docling` 已包含）。
- 自动 OCR 选择（`OcrAutoOptions`）不会选 Tesseract。未安装 RapidOCR 时要显式选择引擎，例如 `TesseractCliOcrOptions(lang=["eng"])` 或 `docling --ocr-engine tesseract --ocr-lang eng`，否则 PDF 只做转换，不运行 OCR。表格结构模型也需要 OpenCV，平时由 RapidOCR 引入，因此还要加 `opencv-python-headless` 或 `opencv-python`。
- `models-local` 会引入较大的 torch。只转换非 PDF 格式或使用远程服务时可省略。
- 若完全不使用本地模型进行转换，选用 `service-client` 并指向 `docling-serve` 端点，见 [service-client.md](service-client.md)。
- `extract-core` 不引入 torch、Transformers 或 qwen-vl-utils。通过 SDK 使用 API 提取需要 `extract-core`、对应格式的附加项和明确指定的 API 引擎。本地提取还需 `models-vlm-inline`。
- `service-client` 无需 `extract-core` 或本地模型包即可导入提取传输目标、结果项和同步/异步客户端。运行时通过 `options` 配置。可调用 `extract` / `extract_all`（响应体内结果，`spec=` 契约与 `DocumentExtractor` 一致）或 `submit_extract`（任务、存储、回调，`spec` 契约与存储 `target` 分开）。下游 Jobkit/Serve 契约必须匹配。
