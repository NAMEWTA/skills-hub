# 安装额外包装( S)

`docling-slim`与`docling`是同一个编码库，但带有 **没有默认的依赖关系** ——你选择精确的格式，OCR引擎，模型，和通过安装额外设备需要的特性。 这保持了环境的矮小，并避免了牵引重包(torch,OCR引擎，VLM堆),你不会使用。

- `pip install docling` − 电池包括元包件(相当于
  `docling-slim[standard]`).
- `pip install docling-slim[...]` – 自己挑脚印。

## 额外选择——配方

| 目标 | 安装 |
|---|---|
| PDF — Markdown / JSON, 无 ML, 加上 CLI | `docling-slim[format-pdf,cli]` |
| 只与远程服务交谈( 没有本地模式) | `docling-slim[service-client]` |
| 办公室文件 (DOCX / PPTX / XLSX) | `docling-slim[format-office]` |
| 网(HTML+Markdown) | `docling-slim[format-web]` |
| 用轻量级的 OCR 引擎扫描的 PDF | `docling-slim[format-pdf,feat-ocr-rapidocr]` |
| 局部布局/表/OCR ML型号 | `docling-slim[models-local]` |
| 当地 VLM 管道 | `docling-slim[models-vlm-inline]` |
| 低声抄录 | `docling-slim[format-audio]` |
| 全部内置的 ASR 引擎 | `docling-slim[models-asr-inline]` |
| ASR 在没有火炬的苹果硅上 | `docling-slim[feat-asr-mlx-audio]` |
| RAG 的弹簧 | `docling-slim[feat-chunking]` |
| 默认软件包的全部 | `docling-slim[standard]` |
| 不包含RapidOCR的默认包(例如用于Tesseract CLI) | `docling-slim[format-pdf,models-local,format-office,format-web,format-latex,format-email,format-iwork,feat-chunking,extract-core,service-client,cli]`+`opencv-python-headless` 单曲 |
| 厨房水槽( 所有可选特性) | `docling-slim[all]` |

附加编组——将其与逗号合并:
`pip install "docling-slim[format-pdf,models-local,feat-ocr-rapidocr,feat-chunking,cli]"`.

## 额外目录

**核心**
- `convert-core` — numby/ pillow/rtree/ scipy(大多数格式外加的基数)
- `extract-core` — 结构化提取支持

**格式**
- `format-pdf` (`format-pdf-pypdfium2`, `format-pdf-docling`)
- `format-office` (`format-docx`, `format-pptx`, `format-xlsx`)
- `format-web` (`format-html`, `format-markdown`)
- `format-opendocument` (ODT/ODS/ODP)
- `format-latex`, `format-email`
- `format-xml-jats`, `format-xml-uspto`, `format-xml-xbrl`
- `format-html-render`(JS为Playwright - 已交付HTML)
- `format-audio`(ASR),`format-video`(ASR + diarialization;需要C编译器)

`format-html`还实现了MediaWiki输出和wikitext的转换。

**OCR发动机** ——只安装你使用的(s)
- `feat-ocr-rapidocr`(轻重),`feat-ocr-rapidocr-onnx`
- `feat-ocr-easyocr`
- `feat-ocr-tesserocr`(需要系统Tesseract)
- `feat-ocr-mac`( macOS 愿景)
- `feat-ocr-nemotron`

**模型**
- `models-local` — 火炬+涂料- ibm- 型号( 局部布局/ 表/ OCR 型号)
- `models-vlm-inline` — 当地视觉语言模式
- `models-asr-inline`——全部内置的ASR引擎(Whisper,变形器，mlx-audio); 3
  需要 macOS 14 或稍后的苹果硅
- `models-remote` — Triton 客户端用于远程模型服务
- `models-onnxruntime` — ONNX 运行时后端

**特性工具化( T)**
- `feat-chunking` — HybridChunker / RAG 块
- `service-client` — 远程 `docling-serve` 客户端 + `docling convert-remote`
- `cli` — `docling` / `docling-tools` 命令线入口

**套装**
- `standard` — 默认的 `docling` 套: `format-pdf`, `models-local` ,
  `feat-ocr-rapidocr`, `format-office`, `format-web`, `format-latex`,
  `format-email`, `format-iwork`, `feat-chunking`, `extract-core`,
  `service-client`, `cli`.
- `all` — `standard` + VLM, 音频，HTML 渲染，所有 XML, 远程/onnx 模型，
  和额外的 OCR 引擎。 (excrets `format-video`, 这需要编译器)

> 确定的额外名单生活在项目`pyproject.toml`之下
> `[project.optional-dependencies]` 如果这里的某个额外名字不能解决
> 检查当前拼写。

## 注意事项

- `docling`CLI需要`cli`的额外(被捆绑在`standard` / `docling`中).
- 默认的 OCR 选择 (`OcrAutoOptions` ) 绝不 选择 Tesseract 。没有
  RapidOCR, 明确选择一个引擎，例如 `TesseractCliOcrOptions(lang=["eng"])`
  或 `docling --ocr-engine tesseract --ocr-lang eng`; 否则 PDF 是
  不使用 OCR 转换 。 表格结构模型也需要 OpenCV, 而 OpenCV
  rapidOCR否则会带入，所以添加`opencv-python-headless`(或
  `opencv-python`).
- `models-local` 是重的( 点火炬); 如果你只转换的话，省略它
  非PDF格式或使用远程服务。
- 要以零本地模式转换，请使用 `service-client` 并点到 a
  `docling-serve` 端点——参见 [service-client.md](service-client.md).
