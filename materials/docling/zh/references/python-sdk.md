# 参考文献 Docling Python SDK

当你需要超过一次性转换时使用 Python SDK:调试管道，为 RAG 进行块化，检查文档结构，或者将 Docling 嵌入应用程序中。 切入点为 `DocumentConverter`; 行为由**`PipelineOptions`** 每个输入格式通过子类。

## 最小转换

```python
from docling.document_converter import DocumentConverter

converter = DocumentConverter()
result = converter.convert("report.pdf")  # local path or http(s) URL

doc = result.document  # a DoclingDocument
print(doc.export_to_markdown())
data = doc.export_to_dict()  # structured / lossless
```

`result.status`报告成功/失败;`result.document`总是`DoclingDocument`.

用 `converter.convert("export.xml.gz")` 来导出或用 `converter.convert_string(text, format=InputFormat.MEDIAWIKI)` 来表示内存中的维基文本 。
参见 [MediaWiki 支持的格式](https://docling-project.github.io/docling/usage/supported_formats/#mediawiki) 用于限制和格式化选项。

## 将管道配置为 PipelineOptions

`DocumentConverter(format_options=...)` 地图 a **`InputFormat`** 改为:
**`FormatOption`** 带有该格式的管道选项。

> **API注(Docling 2.81 +) : (中文(简体) )：** `format_options` 密钥必须是 `InputFormat`
> 具有匹配的`FormatOption`值的enum成员——例如。
> `{InputFormat.PDF: PdfFormatOption(pipeline_options=PdfPipelineOptions(...))}`.
> 使用像 `{"pdf": PdfPipelineOptions(...)}` 这样的字符串键在运行时失败
> `AttributeError: 'PdfPipelineOptions' object has no attribute 'backend'`.

### 标准 PDF 管道

```python
from docling.document_converter import DocumentConverter, PdfFormatOption
from docling.datamodel.base_models import InputFormat
from docling.datamodel.pipeline_options import PdfPipelineOptions

pipeline_options = PdfPipelineOptions(
    do_ocr=True,  # OCR scanned/image regions (False to skip)
    do_table_structure=True,  # detect table structure (False = faster)
    do_code_enrichment=False,  # code understanding
    do_formula_enrichment=False,  # formula understanding
    generate_page_images=False,  # keep page raster images on the document
)

converter = DocumentConverter(
    format_options={
        InputFormat.PDF: PdfFormatOption(pipeline_options=pipeline_options),
    }
)
result = converter.convert("report.pdf")
```

有用的 `PdfPipelineOptions` / 基字段 :

| 字段 | 用途 |
|---|---|
| `do_ocr` | 运行 OCR( 默认引擎 EasyOCR) |
| `do_table_structure` | 检测表格结构 |
| `extract_form_fields` | 从打印文本中将 Dockling-parse PDF 部件( AcroForm) 转换为可填充字段 |
| `form_field_keying` | 选择带有树分类器的字段密钥，而不是几何和字词对象( 默认) 或几何整数程序 |
| `do_code_enrichment` / `do_formula_enrichment` | 丰富代码/公式 |
| `code_formula_options` | 代码/公式模型、作物边距(`expansion_factor`)和停止重复输出(`stop_on_repetition`,默认情况下) |
| `ocr_options` | 选择/参数化 OCR 引擎(见下文) |
| `table_structure_options` | 例如，`TableFormerMode.ACCURATE`对`FAST` |
| `heading_hierarchy_options` | 推断区标题级别;默认关闭(见下文) |
| `script_position_options` | 标记上标和下标运行; 默认关闭 |
| `use_reading_order_separators` | 使用可见的 PDF 规则作为读令信号; 默认情况下 |
| `images_scale` / `generate_page_images` | 控制光栅化 |
| `accelerator_options` | 选择设备/ 线程计数 |
| `document_timeout` | 设定处理时限( 秒) 。 Deardown 可以等待线程解析器已声称的 PDF 页面 。 |
| `artifacts_path` | 使用预卸模型文物(离线) |
| `enable_remote_services` | 门全部向外HTTP(任何远程模型都需要) |

`extract_form_fields=True` 将每个部件与打印文本中的字段密钥关联，使用页面几何。 键可以是单元格中或单元格旁边的文本，也可以是包含部件的段落。 复选框和收音机选项文本成为选项密钥;共享快捷键作为普通文本保留。 额外的上下文变为
字段提示。用作密钥的一节标题或公式留在密钥内。
字段保持其部件顺序，并按页面几何排列在周围文本中。 被检测到的表格中的部件会进入其表格单元格，其中的密钥只来自同一单元格中的文本。 PDF字段名称不作为密钥使用，PDF - 特定的部件元数据不存储在`DoclingDocument` 中 。 使用 `generate_parsed_pages=True` 保留原始部件
在需要时解析页。 没有页面本地部件的后端不会产生字段;表格单元格需要 `do_table_structure=True` 。 在服务客户端中不可用，并且没有DocTags导出的支持 。

`form_field_keying="classifier"`(默认)在检测到的表格外选择部件的密钥，并在CPU上设置树分类器。 它的模型从Hugging Face下载(或从`artifacts_path`读取). 它还提议文字行、叠行、行标题和列标题的部分内容，作为
键。`form_field_keying="geometric"` 仅使用整数程序，没有模型。没有文字单元格的页面使用几何键。

### 保留原始字符( docling- parse)

默认情况下，docling-parse会使其所提取文本中的一些Unicode字符正常化，例如破折和减变体变为`-`. 要将字符作为PDF编码，请设置后端选项:

```python
from docling.datamodel.backend_options import PdfBackendOptions

PdfFormatOption(backend_options=PdfBackendOptions(do_char_normalization=False))
```

此选项仅适用于 docling-parse 后端 。

### 选择一个 OCR 引擎

```python
from docling.datamodel.pipeline_options import (
    PdfPipelineOptions,
    RapidOcrOptions,
    TesseractOcrOptions,
    OcrMacOptions,
)

# Default is EasyOCR:
opts = PdfPipelineOptions(do_ocr=True)
# Alternatives:
opts = PdfPipelineOptions(do_ocr=True, ocr_options=RapidOcrOptions())  # lightweight
opts = PdfPipelineOptions(
    do_ocr=True, ocr_options=TesseractOcrOptions()
)  # system Tesseract
opts = PdfPipelineOptions(do_ocr=True, ocr_options=OcrMacOptions())  # macOS only
```

每个引擎都是可选的依赖性——参见: [slim-packaging.md](slim-packaging.md).

如果渲染的DPI提示导致文本与Tesseract CLI引擎缺失或错误读取，则使用`TesseractCliOcrOptions(lang=["eng"], embed_render_dpi=False)`让Tesseract确定分辨率。

当一个 PDF 的外观正确，但文本复制为垃圾( 一个没有映射到真实字符的字体)时，让 OCR 替换这些页面的文本 。
默认关闭; 然后在信任报告中报告 `parse_score` 0 :

```python
opts = PdfPipelineOptions(
    do_ocr=True, ocr_options=RapidOcrOptions(replace_broken_text_layer=True)
)
```

这.. does not 检测使用正确的字母表但错误字母的文字，或按错误顺序排列的正确字母(如: `Cartifecita` 用于 `Certificate`).
此类页面保留其PDF文本;`mode=OcrMode.FULL_PAGE` OCRs每页。

OCR也可以运行在远程的KServe v2 / Triton服务器上。 Page croups 发送到该服务器，所以需要`enable_remote_services=True`:

```python
from docling.datamodel.pipeline_options import KserveV2OcrOptions

opts = PdfPipelineOptions(
    do_ocr=True,
    enable_remote_services=True,  # REQUIRED for KserveV2OcrOptions
    ocr_options=KserveV2OcrOptions(url="localhost:8001", model_name="rapidocr"),
)
```

### 恢复标题级别

PDF标题全部出现在`level=1`,除非此阶段启用。 它从PDF书签中推断出关卡，大纲编号(`PART I` / `1.` / `1.1` / `(a)`)和字体样式，按此顺序排列。

```python
from docling.datamodel.pipeline_options import (
    HeadingHierarchyOptions,
    PdfPipelineOptions,
)

opts = PdfPipelineOptions(
    heading_hierarchy_options=HeadingHierarchyOptions(enabled=True),
)
```

关键词标记(`PART`,`CHAPTER`,`ARTICLE`,......)为英语。 对于其他语言，则加入`numbering_keywords`的单词，例如`HeadingHierarchyOptions(enabled=True, numbering_keywords={"chapter": ["rozdział"], "article": ["art."]})`,数字单词则加入`numbering_number_words`.

服务等效为`do_pdf_heading_hierarchy`+`pdf_heading_hierarchy_options`.

### 选择加速器

```python
from docling.datamodel.accelerator_options import AcceleratorDevice, AcceleratorOptions
from docling.datamodel.pipeline_options import PdfPipelineOptions

opts = PdfPipelineOptions(
    accelerator_options=AcceleratorOptions(
        device=AcceleratorDevice.CUDA, num_threads=8
    ),
)
```

## 原生 PDF 管道( 无模型)

提取 PDF 已经包含的内容——每个本地文本单元格一个文本项，每个嵌入位图一个图片——只使用 docling-parse. 非常快，但结果没有读取顺序，标题或表格。 仅限 PDF 输入 。

```python
from docling.datamodel.base_models import InputFormat
from docling.datamodel.pipeline_options import NativePdfPipelineOptions
from docling.document_converter import DocumentConverter, NativePdfFormatOption
from docling_core.types.doc.page import TextCellUnit

pipeline_options = NativePdfPipelineOptions(
    text_cell_unit=TextCellUnit.LINE,  # or WORD / CHAR
    generate_page_images=True,  # parse *and* render each page; False = parse only
    images_scale=2.0,  # 144 DPI page images
    generate_picture_images=True,  # decode the embedded bitmaps
    # parser_threads defaults to all but one CPU thread (no model runs here, so
    # accelerator_options.num_threads does not apply)
)

converter = DocumentConverter(
    format_options={
        InputFormat.PDF: NativePdfFormatOption(pipeline_options=pipeline_options)
    }
)
result = converter.convert("report.pdf")
```

CLI等效:`docling report.pdf --pipeline native --from pdf`.

如果后端提前结束或`document_timeout`停止转换，则检查`result.status`和`result.errors`是否丢失了请求的页面。 在无法转换页面时通过 `raises_on_error=False` 检查结果 。

## VLM 管道（本地推理）

通过视觉语言模型将每个页面作为图像处理，替换布局 + OCR 堆栈。最适合复杂的布局、笔迹和公式。

```python
from docling.document_converter import DocumentConverter, PdfFormatOption
from docling.datamodel.base_models import InputFormat
from docling.datamodel.pipeline_options import VlmPipelineOptions
from docling.datamodel import vlm_model_specs
from docling.pipeline.vlm_pipeline import VlmPipeline

pipeline_options = VlmPipelineOptions(
    vlm_options=vlm_model_specs.GRANITEDOCLING_TRANSFORMERS,
    generate_page_images=True,
)
converter = DocumentConverter(
    format_options={
        InputFormat.PDF: PdfFormatOption(
            pipeline_cls=VlmPipeline,
            pipeline_options=pipeline_options,
        )
    }
)
result = converter.convert("report.pdf")
```

要选择什么是 Granite Docling v2 预设的提取，要通过 `doclang` 任务 。 模型只返回这些元素;没有`DocLangTask.LAYOUT`,它们没有边框，`DocLangTask.DETAILED`添加图片描述:

```python
from docling.datamodel.pipeline_options import DocLangOptions, VlmConvertOptions
from docling.datamodel.vlm_prompts import DocLangTask

vlm_options = VlmConvertOptions.from_preset(
    "granite_docling_v2_2b",
    doclang=DocLangOptions(tasks=[DocLangTask.TABLE, DocLangTask.LAYOUT]),
)  # prompt: "<doclang> [<table>, <layout>]"
```

对于Nemotron 3.5 Parse,请使用预设的API。它默认为单行道:

```python
from docling.datamodel.pipeline_options import NemotronParseOptions, VlmConvertOptions
from docling.datamodel.vlm_engine_options import AutoInlineVlmEngineOptions

vlm_options = VlmConvertOptions.from_preset(
    "nemotron_parse_v3_5",
    engine_options=AutoInlineVlmEngineOptions(trust_remote_code=True),
    nemotron_parse=NemotronParseOptions(passes="double", crop_batch_size=8),
)
```

设置 `passes="triple"` 添加检测。 `triple_regions="union"` 保留检测器和不重叠的剖析器区域; `"detector"` 仅使用检测器区域。
农作物分批使用变形器和API引擎运行。 当一个裁剪无效或不兼容时，守护合并会保留页面结果 。 JSON文档记录每页模式，请求计数以`body.meta.docling__nemotron_parse.pages` 表示。
这些选项可以通过 SDK ; CLI 预设保留单行道。

对于无限- OCR 2,首先启动供应商的SGLang服务器。 从 `baidu/Unlimited-OCR-2` 的 `wheel/` 文件夹中安装定制的轮子，然后在 Docling 模型目录中遵循 `python -m sglang.launch_server` 命令 。 它需要NVIDIA GPU和这些选项:`--served-model-name Unlimited-OCR-2`,
`--chat-template unlimited-ocr` 和完整的 CUDA 图形标记。然后使用预设 :

```python
from docling.datamodel.pipeline_options import VlmConvertOptions, VlmPipelineOptions
from docling.datamodel.vlm_engine_options import ApiVlmEngineOptions, VlmEngineType

pipeline_options = VlmPipelineOptions(
    enable_remote_services=True,
    vlm_options=VlmConvertOptions.from_preset(
        "unlimited_ocr2",
        engine_options=ApiVlmEngineOptions(
            engine_type=VlmEngineType.API_OPENAI,
            url="http://127.0.0.1:10000/v1/chat/completions",
            timeout=600,
        ),
    ),
)
```

Docling每个请求发送一页，所以模型的全文档模式没有使用，在下一页继续的表格和文本会保持分割。 如果设置 `params`,则同时设置 `model`, `max_tokens`,和 `skip_special_tokens=False`,或者表格丢失它们的单元格。 不支持变形器和进程内 vLLM 。

在 Apple Silicon 上，请使用 `unlimited_ocr2_mlx` 预设。 它需要 `mlx-vlm>=0.7.11` , 用默认的 MLX 引擎在进程内运行 。 不需要服务器 :

```python
from docling.datamodel.pipeline_options import VlmConvertOptions, VlmPipelineOptions

pipeline_options = VlmPipelineOptions(
    vlm_options=VlmConvertOptions.from_preset("unlimited_ocr2_mlx"),
)
```

对于Surya 2.5,使用`surya_ocr2_5`预设。 自动内线在苹果硅上选择MLX,在其他地方则选择变形器或vLLM. 要使用服务器，例如 `vllm serve datalab-to/surya-ocr-2.5` , 通过 `ApiVlmEngineOptions` :

```python
from docling.datamodel.pipeline_options import VlmConvertOptions, VlmPipelineOptions
from docling.datamodel.vlm_engine_options import ApiVlmEngineOptions, VlmEngineType

pipeline_options = VlmPipelineOptions(
    enable_remote_services=True,
    vlm_options=VlmConvertOptions.from_preset(
        "surya_ocr2_5",
        engine_options=ApiVlmEngineOptions(
            engine_type=VlmEngineType.API_OPENAI,
            url="http://127.0.0.1:8000/v1/chat/completions",
            timeout=600,
        ),
    ),
)
```

不需要 `surya-ocr` 软件包。 使用 `llama-server`, 添加 `--special`, 或回复丢失其块标签和框 。

模型预设( `docling.datamodel.vlm_model_specs` ) :

| 预设 | 后端 | 设备 | 注意事项 |
|---|---|---|---|
| `GRANITEDOCLING_TRANSFORMERS` | HF 变压器 | CPU/GPU | 默认 (CLI `--vlm-model granite_docling`) |
| `SMOLDOCLING_TRANSFORMERS` | HF 变压器 | CPU/GPU | 轻型( CLI `--vlm-model smoldocling` ) |
| `GRANITEDOCLING_VLLM` | vLLM 数据 | GPU | 高通量批次 |
| `GRANITEDOCLING_MLX` | MLX | 苹果 MPS | M系列麦克斯 |

### 混合模式 (`force_backend_text`) —仅SDK

在文本区域中使用确定性 PDF 文本提取，同时通过 VLM 路径映射图像和表格。减少文本重页上的幻觉。

```python
pipeline_options = VlmPipelineOptions(
    vlm_options=vlm_model_specs.GRANITEDOCLING_TRANSFORMERS,
    force_backend_text=True,  # hybrid
    generate_page_images=True,
)
```

## VLM 管道（远程 API，仅限 SDK）

将页面图像发送到任何兼容 OpenAI 的端点(vLLM, LM Studio, Ollama, 或主机API ). Endpoint URL / model / key 配置在此仅可用，不可用在 CLI 上。

```python
from docling.document_converter import DocumentConverter, PdfFormatOption
from docling.datamodel.base_models import InputFormat
from docling.datamodel.pipeline_options import VlmPipelineOptions
from docling.datamodel.pipeline_options_vlm_model import ApiVlmOptions, ResponseFormat
from docling.pipeline.vlm_pipeline import VlmPipeline

vlm_opts = ApiVlmOptions(
    url="http://localhost:8000/v1/chat/completions",
    params=dict(model="ibm-granite/granite-docling-258M", max_tokens=4096),
    headers={"Authorization": "Bearer YOUR_KEY"},  # omit if not needed
    prompt="Convert this page to docling.",
    response_format=ResponseFormat.DOCTAGS,
    timeout=120,
)
pipeline_options = VlmPipelineOptions(
    vlm_options=vlm_opts,
    generate_page_images=True,
    enable_remote_services=True,  # REQUIRED — gates all outbound HTTP
)
converter = DocumentConverter(
    format_options={
        InputFormat.PDF: PdfFormatOption(
            pipeline_cls=VlmPipeline, pipeline_options=pipeline_options
        )
    }
)
result = converter.convert("report.pdf")
```

`enable_remote_services=True`对任何远程型号都是强制性的——默认Docling区块出局HTTP.

> 要卸载 * entire * 转换为远程服务( 而非仅仅装入)
> VLM 步骤),使用服务客户端-参见 [service-client.md](service-client.md).

<a id="chunking-for-rag"></a>
## 为 RAG 切块

春风是 SDK-只有那个 **混合块** 按标题等级划分，然后按符号计数再细分过大区段。 pass a `BaseTokenizer` 对象(指示器API在docling-core 2.8.0中更改——一个原始字符串不再工作).

```python
from docling.chunking import HybridChunker
from docling_core.transforms.chunker.tokenizer.huggingface import HuggingFaceTokenizer

tokenizer = HuggingFaceTokenizer.from_pretrained(
    model_name="sentence-transformers/all-MiniLM-L6-v2",
    max_tokens=512,
)
chunker = HybridChunker(tokenizer=tokenizer, merge_peers=True)

for chunk in chunker.chunk(result.document):
    embed_text = chunker.contextualize(chunk)  # heading-prefixed text to embed
    print(chunk.meta.headings)  # heading breadcrumb
    print(chunk.meta.origin.page_no)  # source page
```

OpenAI 指示器( 需要 `pip install 'docling-core[chunking-openai]'` ) :

```python
import tiktoken
from docling_core.transforms.chunker.tokenizer.openai import OpenAITokenizer

tokenizer = OpenAITokenizer(
    tokenizer=tiktoken.encoding_for_model("text-embedding-3-small"),
    max_tokens=8192,
)
```

春京需要额外的`feat-chunking`,看 [slim-packaging.md](slim-packaging.md).

## 检查文档结构

```python
doc = result.document

for item, level in doc.iterate_items():
    if item.label.name == "SECTION_HEADER":
        print(f"{'#' * level} {item.text}")

for table in doc.tables:
    print(table.export_to_dataframe())  # pandas DataFrame
    print(table.export_to_markdown())

for picture in doc.pictures:
    print(picture.caption_text(doc))  # caption if present
```

## 批量转换错误处理

用 `convert_all` 转换许多源，不要让一个错误的文件中止运行。 请检查 `result.status` (a `ConversionStatus`) 每个文档 。

```python
from docling.document_converter import DocumentConverter
from docling.datamodel.base_models import ConversionStatus, InputFormat

converter = DocumentConverter(
    allowed_formats=[InputFormat.PDF, InputFormat.DOCX],  # reject everything else
)

sources = ["a.pdf", "b.docx", "https://example.com/c.pdf"]
for result in converter.convert_all(sources, raises_on_error=False):
    if result.status == ConversionStatus.SUCCESS:
        print(result.input.file.name, "->", len(result.document.pages), "pages")
    elif result.status == ConversionStatus.PARTIAL_SUCCESS:
        print(result.input.file.name, "partial:", result.errors)
    else:  # FAILURE / SKIPPED
        print(result.input.file.name, "failed:", result.errors)
```

- `raises_on_error=True`( 默认) 在第一次失败时提高—— 设置 `False` 到
  收集每个输入的结果。
- `ConversionStatus`值:`SUCCESS`,`PARTIAL_SUCCESS`,`FAILURE`,
  `SKIPPED`, `PENDING`, `STARTED`.
- `allowed_formats=`限制转换器将接受的输入格式。

### 进展活动

`DocumentConverter(show_progress=True)`打印在不附加代码的情况下，将页面的条进行进度，并将内容丰富到 Stderr 。 对于你自己的 UI , `progress_callback=...`( 在 `convert` / `convert_all` 上为一次呼叫，或者在构建器上为所有呼叫) 接收来自 `docling.datamodel.progress` 的输入事件，而文档转换: 文档开始和结束
(与 `document_index` 批次和最后决定 `status`),管道阶段， `PageCompletedProgress` (`completed_pages` / `total_pages`用于: PDF 和图像管道，以及 `EnrichmentProgress` (`completed_items` / `total_items` 每个浓缩步骤;在稳定层上匹配 `step`,没有打开 `label`). 浓缩运行
在最后一页之后，100% 不 的页面数表示文档已经完成。 `settings.perf.doc_batch_concurrency > 1` 时的调回必须保证线程安全 。

## 音频/视频(ASR)

Docling通过ASR管道将音频(和视频)转换成`DoclingDocument`. 华声需要`format-audio`(或`format-video`)的额外。 对于Granite Speech, Parakeet, 和Nemotron, 使用`models-asr-inline`, `feat-asr-transformers`, 或 `feat-asr-mlx-audio` . 这些预设在苹果硅上选择mlx-audio当它是
和变形器。 在`AcceleratorOptions.device`不是`auto`或`mps`时，或者当过程不能使用金属设备时，它们也使用变形器。 明确 `*_MLX_AUDIO` 预设会给这些情形带来错误 。

```python
from docling.datamodel import asr_model_specs
from docling.datamodel.base_models import InputFormat
from docling.datamodel.pipeline_options import AsrPipelineOptions
from docling.document_converter import AudioFormatOption, DocumentConverter
from docling.pipeline.asr_pipeline import AsrPipeline

pipeline_options = AsrPipelineOptions()
pipeline_options.asr_options = asr_model_specs.WHISPER_TURBO

converter = DocumentConverter(
    format_options={
        InputFormat.AUDIO: AudioFormatOption(
            pipeline_cls=AsrPipeline,
            pipeline_options=pipeline_options,
        )
    }
)
result = converter.convert("interview.wav")
print(result.document.export_to_markdown())  # timestamped transcript
```

要通过预设的ID选择一个模型，请使用`docling.datamodel.pipeline_options_asr_model`中的`InlineAsrOptions.from_preset("whisper_turbo")`. 预设会选择机器的后端。 `InlineAsrOptions.list_preset_ids()`列出IDs,每个型号一个。

对于一个变形器格式的Whisper检查点，安装`docling-slim[feat-asr-transformers]`并选择一个像`asr_model_specs.WHISPER_TINY_TRANSFORMERS`这样的明确的预设。 预设范围包括小，基，小，中，大，以及大V3涡轮。 设置 `pipeline_options.artifacts_path` 以包含 `config.json` 的目录
和变形器模型文件，或以 `openai--whisper-tiny` 子目录显示其父目录。 本地目录使用时没有 Higging Face 检索 。 为: MLX 低声，用 `WHISPER_TINY_MLX` 并提供一个 MLX 检查站与 `config.json` 和 `weights.safetensors` 或 `weights.npz`.

其他明显的变形器预设是`GRANITE_4_0_1B_SPEECH`和`NEMOTRON_3_5_ASR_STREAMING`. 这些模型返回一个记录器，它覆盖整个音频时间。 "变形器Whisper"预设提供了模型段时间戳。

CLI也可以转写:`docling interview.wav --to md --output /tmp/`.

其他预设包括: `GRANITE_SPEECH_5_0_2B`, `GRANITE_SPEECH_5_0_470M_TURBOCTC`,其编号 `_NC` 变体， `GRANITE_SPEECH_4_1_2B`,其编号 `_PLUS` 变体，以及 `NEMOTRON_SPEECH_STREAMING_EN_0_6B`. 在更改 `revision`, `language`, 或 `prompt` 之前，复制与 `.model_copy(deep=True)` 的预设 。
Granite和TurboCTC在MPS上使用FP32重量来避免BF16正常化失败。
加默认为纯音符;扬声器和时间戳标记不解析为音轨。
`_NC`预设使用非商业许可证。
对于真实的解码检查，在寄存器检出时使用`scripts/validate_asr_models.py`. 重复`--model`来选择预设;没有它，脚本会运行同一片段上每一个ASR预设。 它不在正常的 pytest 收藏范围。

视频文件( E)`.mp4`, `.mov`, `.mkv`, `.webm`, `.avi`) 使用 `VideoPipeline` 使用 `VideoPipelineOptions`,也可以标出框架。 `max_sampled_frames` 默认为 `200` (一组) `None` 以无量无边故。 `document_timeout`设定后，所有FFmpeg的呼叫都共享该预算;运行时输出`PARTIAL_SUCCESS`,并出现`TIMEOUT`错误(`result.has_timeout_errors()` ).

PPTX和ODP幻灯片上的视频和音频成为轨迹(`doc.tracks`),以他们的海报框作为封面;音轨的`video`或`audio`引用了媒体文件。
打开 `PowerpointFormatOption` 或 `OdpFormatOption`, `ConvertPipelineOptions(keep_media=True)` 在音轨中保存文件( a) DocLang 归档后保存它， `do_media_conversion=True` 转录:记录片(和一段视频的帧)进入赛道。 `media_asr_options` 选华声模型。 CLI号
选项为 `--keep-media` 和 `--convert-media`( 使用 `--asr-*` 选项) 。 链接的媒体文件只加载后端选项 `enable_remote_fetch` / `enable_local_fetch` 。

## 导出图像和表格

要保存和导出页面/图象，请告诉管道生成它们，然后选择导出时如何引用图像。

```python
from docling.datamodel.pipeline_options import PdfPipelineOptions

opts = PdfPipelineOptions(
    generate_page_images=True,
    generate_picture_images=True,
    images_scale=2.0,  # higher-resolution rasters
)
```

```python
from docling_core.types.doc import ImageRefMode

doc = result.document

# Save Markdown/HTML with images embedded (base64) or referenced (separate files)
doc.save_as_markdown("out.md", image_mode=ImageRefMode.EMBEDDED)
doc.save_as_markdown("out.md", image_mode=ImageRefMode.REFERENCED)
doc.save_as_html("out.html", image_mode=ImageRefMode.REFERENCED)

# Tables → pandas / CSV
for table in doc.tables:
    df = table.export_to_dataframe(doc=doc)
    df.to_csv("table.csv", index=False)

# Figures → PNG files (needs generate_picture_images=True)
for i, pic in enumerate(doc.pictures):
    img = pic.get_image(doc)
    if img is not None:
        img.save(f"figure_{i}.png")
```

### 重新转换保存的 DoclingDocument JSON

正在转换 a `.json` DoclingDocument 再次( 如再导出) 忽略本地文件的图像引用( paths, `file:` URIs),带有警告;嵌入 `data:` 图像和 `http(s)` URLs 被保留。 因此，用 `ImageRefMode.REFERENCED` 保存的文档没有它的图像就回来了。 对于信任的文件，请选择加入(只有 SDK; CLI 总是忽略它们):

```python
from docling.datamodel.backend_options import DeclarativeBackendOptions
from docling.datamodel.base_models import InputFormat
from docling.document_converter import DocumentConverter, DoclingJSONFormatOption

converter = DocumentConverter(
    format_options={
        InputFormat.JSON_DOCLING: DoclingJSONFormatOption(
            backend_options=DeclarativeBackendOptions(enable_local_fetch=True)
        ),
    }
)
```

或用`ImageRefMode.EMBEDDED`保存，所以JSON携带其图像。

## HTML: 远程主机上的图像

HTML图像下载默认关闭。 在 HTML 后端选项上启用它们; 下载时只连接到公共地址，重新检查每个方向并停在 `max_remote_image_bytes` 。 大于 `max_image_pixels`( 宽x 高度，默认 89,478,485 ) 的图像会被警告跳过 。

```python
from docling.datamodel.backend_options import HTMLBackendOptions
from docling.datamodel.base_models import InputFormat
from docling.document_converter import DocumentConverter, HTMLFormatOption

html_options = HTMLBackendOptions(
    fetch_images=True,
    enable_remote_fetch=True,
    headers={"Authorization": "Bearer TOKEN"},  # optional
    # Origins that receive `headers`. Default (None): only the source page's
    # origin; local files/streams then get no headers.
    headers_allowed_origins=["https://example.com", "https://cdn.example.com"],
)
converter = DocumentConverter(
    format_options={InputFormat.HTML: HTMLFormatOption(backend_options=html_options)}
)
```
## DOCX, XLSX, PPTX 和 EPUB 尺寸限制

这些格式是ZIP文件。 Docling在解压缩大小解析之前检查其大小，当一个大小太大时则与`ArchiveLimitError`(a `DocumentLoadError`)文件失败。 默认 : DOCX/XLSX/PPTX 128 每位成员，米B 512 总共是小米B 10,000 成员; EPUB 内容文档 10 MB 每个人， 100 MB 总计。 提升
用于大型信任文件 `max_file_bytes`, `max_total_bytes` 和 `max_member_count` 在 `MsWordBackendOptions`, `MsExcelBackendOptions`, `MsPowerpointBackendOptions` 或 `EpubBackendOptions`:

```python
from docling.datamodel.backend_options import MsWordBackendOptions
from docling.datamodel.base_models import InputFormat
from docling.document_converter import DocumentConverter, WordFormatOption

converter = DocumentConverter(
    format_options={
        InputFormat.DOCX: WordFormatOption(
            backend_options=MsWordBackendOptions(max_file_bytes=512 * 1024 * 1024)
        ),
    }
)
```

## 通用 ZIP 输入限制

Docling扩展了一个不是已知的ZIP-基于格式的ZIP存档器，每个成员一个文档(使用`convert_all()`). 默认值:每名成员为256 MiB,总共为1 GiB,10,000成员。 以 `max_zip_member_size`, `max_zip_expanded_size` 和 `max_zip_member_count` 关键词参数设置它们
`convert()`,`convert_all()`,`DocumentExtractor.extract()`或`extract_all()`  .
超过尺寸限制的成员失败时会遇到政策拒绝，而其他成员仍然会转换。 包含过多成员的文件归档会作为一个整体失败。 更低的 `max_file_size` 将取代两个大小限制 。

```python
results = converter.convert_all(
    ["documents.zip"],
    max_zip_member_size=512 * 1024 * 1024,
    max_zip_member_count=50_000,
)
```

## ODS 重复单元格限制

ODS工作表可以重复一个行或带有一个属性的单元格。 ODS后端最多保留`OdsBackendOptions.max_repeated_cells`(默认100,000)单元格，每工作簿重复后添加;后排空行和单元格不要计数。 超过极限，每次重复只保留符合的复制件，Docling记录一个警告。 为大信任文件提升它
`OdsFormatOption(backend_options=OdsBackendOptions(max_repeated_cells=...))`.

## 离线与隔离环境中的模型

预下载模型的文物，然后在它们身上点位转换，所以运行时不需要网络。

```bash
docling-tools models download --output-dir /models   # fetch artifacts
```

```python
from pathlib import Path
from docling.datamodel.pipeline_options import PdfPipelineOptions

opts = PdfPipelineOptions(artifacts_path=Path("/models"))
```

`artifacts_path`(在所有`PipelineOptions`上可用)推翻默认的Hugging Face缓存。 你也可以设置 `HF_HOME` 来移动缓存 。 CLI等效为`docling report.pdf --artifacts-path /models`.

## 正在检查版本

```python
from importlib.metadata import version

print(version("docling"), version("docling-core"))
```
