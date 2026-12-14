# Docling CLI 参考

对于Granite,Parakeet,和Nemotron ASR ,选择`--asr-model granite_speech_5_0_2b`(或另一个语音预设). 安装所有引擎的`docling-slim[models-asr-inline]`,变形器的`docling-slim[feat-asr-transformers]`,或者没有火炬的mlx-audio的`docling-slim[feat-asr-mlx-audio]`. 预设选择
安装时在苹果硅上的mlx-audio,模型有导出，其他情况下为变形器。 在过程不能使用金属装置时，它也使用变形器。 在这样的预设名称中添加 `_transformers` 或 `_mlx_audio`,以强制一个引擎。 强制 `_mlx_audio` 预设在 不能 运行时会给出一个错误。 同样的ASR
设置适用于视频。

对于词性计时和扬声器标签，请选择 `--asr-model granite_speech_4_1_2b_plus` .
它为每个短语给出一个项目，并带有实时和扬声器标签。 每个特性都花费一个解码通道。 使用 `--no-asr-timestamps` 或 `--no-asr-speakers` 关闭一个 。

要查看所支持的模型，请运行 `docling models`(添加 `--asr` 或 `--vlm`,或 `--family granite` ). 它按家庭列出它们，每个后端各有一个柱子，并标记这个机器所选择的后端。 它还显示一个模型是否给出了真实的时间和扬声器标签(ASR)和页面框(VLM). 使用 `--format json` 读取脚本中的数据 。

`docling` CLI是了解任何支持的文档内容的最快捷方式。 它携带`docling`包(`pip install docling`)进行舰载，不需要代码。 随时需要读取、转换或从文件中提取内容时使用，代理 不能 直接打开——PDFs以上，但也有DOCX,PPTX,XLSX,
HTML,Markdown,AsciiDoc,CSV,图像，音频，以及XML.

权威选项列表: < https://docling-project.github.io/docling/reference/cli/ > (或`docling --help`). `docling`和`docling-tools`都接受`-h`作为短帮助旗，包括在子命令上。 此文件是一个面向任务的摘要 。

## 基本情况

```bash
docling <source> [--to md|json|html|text|doctags] [--output DIR]
```

- `<source>`是一个 **本地路径或 http(s) URL** ——两者都直接工作。
- 输出文件以输入(`report.pdf` ~ `report.md`)命名。
- `--output` 默认为当前目录。 使用 `--output /tmp/` 重新定向 。
- `--output-file PATH` 对一个输入和一个输出格式精确写入
  文件名而不是从输入中获取 。
- `--to`可能重复，在一个运行中发出多个格式。

```bash
docling report.pdf --to md --output /tmp/              # Markdown (readable)
docling report.pdf --to json --output /tmp/            # DoclingDocument JSON (lossless)
docling https://arxiv.org/pdf/2408.09869 --to md       # convert a URL
docling report.pdf --to md --to json --output /tmp/    # both at once
docling report.pdf --to dclx --output-file /tmp/named-result.dclx
```

支持的输入格式包括: `pdf`, `docx`/`doc`, `pptx`/`ppt`, `xlsx`/`xls`, `html`, `md`, `mediawiki`, `asciidoc`, `csv`, `odt`/`ods`/`odp`图片， `audio`数 XML 味道不错 使用`--from`(可重复)进行限制/强制检测，例如:
`--from pdf --from docx ./inbox` 到批量转换目录 。

`--from mediawiki`接受MediaWiki XML导出和`.wiki`或`.wikitext`文件，可选 gzip 压缩。 每个输入产生一个文档。
默认大小和解析器限制，请参见 [MediaWiki 支持的格式](https://docling-project.github.io/docling/usage/supported_formats/#mediawiki).

## 选择管道( PDF / 图像)

Docling有三个用于PDFs和图像的管道家庭。用`--pipeline`选择 。
`--vlm-model NAME`选择VLM处理流程，因此`--pipeline vlm`与其无关，将`--vlm-model`与不同的`--pipeline`值组合在一起是一个错误。
音频和视频文件使用`--asr-model`而不使用`--pipeline`.

| 管道 | 选项 | 最好还是 | 权衡 |
|---|---|---|---|
| **标准** (默认) | `--pipeline standard` | 天生数字PDFs,速度 | CPU - 只有OK; OCR 处理扫描页面 |
| **VLM** | `--pipeline vlm` | 复杂布局、笔迹、公式、带有文字的数字 | 需要 GPU(或 Apple MPS); 较慢 |
| **原生的 ** | `--pipeline native --from pdf` | 丢弃文本和图像一个诞生的数码 PDF 已经包含，尽可能快 | 完全没有模型: 没有读取顺序、标题或表格; 只有 PDF 输入 |

```bash
docling report.pdf --pipeline vlm --output /tmp/
docling report.pdf --vlm-model granite_docling --output /tmp/
docling report.pdf --vlm-model granite_docling_v2_500m --output /tmp/
docling report.pdf --vlm-model granite_docling_v2_2b --output /tmp/
docling report.pdf --vlm-model granite_docling_v2_2b --doclang-tasks table,layout --output /tmp/
docling report.pdf --vlm-model smoldocling --output /tmp/
docling report.pdf --vlm-model nemotron_parse_v2 --output /tmp/
docling report.pdf --vlm-model nemotron_parse_v3_5 --trust-remote-code --output /tmp/
docling report.pdf --vlm-model lightonocr3_08b --output /tmp/
docling report.pdf --vlm-model lightonocr3_4b --output /tmp/
docling report.pdf --vlm-model surya_ocr2_5 --output /tmp/
docling report.pdf --vlm-model minicpm_ocr --output /tmp/
docling chart.png --from image --to dclx --pipeline vlm --enrich-chart-extraction
docling report.pdf --pipeline native --from pdf --output /tmp/
```

如果本地的PDF后端提前结束，Docling会警告缺少请求的页面。 它在页面转换时会写出部分结果。 在结果为部分时使用 `--fail-on partial` 返回退出代码 1 。

`--doclang-tasks`只与doclang预设(`granite_docling_v2_500m`,`granite_docling_v2_2b`)工作。 它需要一个逗号分隔的任务列表: `ocr`, `layout`, `table`, `picture`, `detailed`, `formula`, `code`, `caption`, `section_header`, `list`, `footnote`, `page_header`, `page_footer`, `smiles`,
`classification`, `description`. 模型只返回这些元素。 没有 `layout` 元素没有边框。 `detailed` 添加图片描述 。 此令无效。 没有选项，模型会转换整页 。

`nemotron_parse_v3_5`在安装`mlx-vlm` 0.7.11时或后期安装时，选择苹果硅上的原生MLX端口。 释放包括港口。 有了更古老的`mlx-vlm`,自动内线会掉回变形器。 MLX使用钉住的`geoHeil/Nemotron-3.5-Parse-MLX-bf16`检查站和不要求
远程模型代码。 在 CUDA 上，它会选择变形器，它从它的模型寄存器中运行代码，并使用固定版本。 该引擎需要 `--trust-remote-code`( SDK :
`AutoInlineVlmEngineOptions(trust_remote_code=True)`). 先检讨模式码。 对于vLLM,运行NVIDIA的`vllm serve`服务器，并使用API引擎;对于此预设，不支持进程内 vLLM 引擎。

`unlimited_ocr` 和 `unlimited_ocr2` 需要你自己的 OpenAI 兼容服务器，以及 CLI 无法选择 API URL。使用 SDK 用于这些预设。见 [python-sdk.md](python-sdk.md).

`unlimited_ocr2_mlx`在苹果硅上运行在进程内，需要`mlx-vlm>=0.7.11`.

`surya_ocr2_5` 运行中的进程 MLX (`mlx-vlm>=0.7.6`),变压器(`transformers>=5.12.1`,没有打开 MPS),或vLLM(`vllm>=0.25.1`). 不需要`surya-ocr`的包装。 模型重量有经过修改的OpenRAIL-M许可证，限制商业使用。

`lightonocr3_*`预设地图图到`other_chart`类。 JSON,Markdown,和HTML保存图表数据。 DCLX和DocLang失去它，当一个文档有图表块时，DocTags导出会提高`ValueError`.

`minicpm_ocr` 运行 MiniCPM - OCR 1.0 与 `transformers>=5.21.0` 一起运行。 它返回 Markdown 。 页面显示，模型将文本转换为纯文本保存不包含字级框 。

VLM图片浓缩在转换后运行。 `--enrich-chart-extraction`先对图片进行分类，仅在VLM尚未提供时才会添加图表数据。
旧的CSV - 只有`ibm-granite/granite-vision-3.3-2b-chart2csv-preview`检查站使用 `--chart-extraction-preset granite_vision_v3_3` 。 默认的`granite_vision_v4`预设使用Granite Vision 4.1 4 B,在其他地方的兼容苹果硅系统和变形器上选择MLX. 要求MLX, , , , ,
使用同一寄存器的 `--chart-extraction-preset granite_vision_v4_mlx` 。

对于 PDF , 默认情况下，可见的横向和纵向规则被用作读序信号。 禁用此规则来比较无规则命令 :

```bash
docling report.pdf --from pdf --no-reading-order-separators --output /tmp/
```

当诊断一个 VLM 解析器时，添加 `--debug-vlm-native-output` 以保存每个页面在共享的 `debug_<document>/` 目录中的未解析模型响应。

决定指南:

| 文档 | 使用 |
|---|---|
| Born-digital PDF( 文本可选择) | 标准( 快，无 GPU ) |
| 文本在页面上右看，但复制出来作为垃圾 | 标准为 `--replace-broken-text-layer` |
| 扫描/ 只扫描图像 PDF | 标准为 OCR, 或 `--pipeline vlm` 质量最佳 |
| 复杂/多栏布局，密集的表格 | `--pipeline vlm` |
| 手写或公式 | `--pipeline vlm`(标准OCR不会处理这些) |
| 空载/ 无 GPU | 标准 |
| 速度临界、精度二级 | 有 `--no-ocr` 和/或 `--no-tables` 的标准 |
| 仅使用生于数字的 PDF 的原始文本/图像，结构不需要 | `--pipeline native --from pdf` |

## OCR(扫描的PDFs和图像)

OCR默认在标准管道中运行。用:

```bash
docling scan.pdf --ocr-engine easyocr --output /tmp/     # default engine
docling scan.pdf --ocr-engine rapidocr --output /tmp/    # lightweight
docling scan.pdf --ocr-engine tesserocr --output /tmp/   # needs system Tesseract
docling scan.pdf --ocr-engine ocrmac --output /tmp/      # macOS Vision (mac only)
docling scan.pdf --force-ocr --output /tmp/              # re-OCR even extractable text
docling report.pdf --replace-broken-text-layer --output /tmp/  # OCR only pages whose text layer is broken
docling report.pdf --no-ocr --output /tmp/               # skip OCR (faster)
docling scan.pdf --ocr-lang eng,deu --output /tmp/       # the engine's own codes
docling scan.pdf --ocr-lang iso:en,iso:de --output /tmp/ # BCP-47 tags behind `iso:`
docling scan.pdf --ocr-engine rapidocr --ocr-option model_size=tiny --output /tmp/  # engine-specific field
docling scan.pdf --ocr-engine tesseract --ocr-lang eng --ocr-option embed_render_dpi=false  # let Tesseract determine the DPI
```

`--ocr-option KEY=VALUE`(可重复)设置所选OCR引擎的任何字段。
VALUE在可能时读作JSON(`text_score=0.6`,`lang=["en"]`),否则就当作一个字符串。 列出带有 `docling options ocr <engine>` 的引擎键 。 同为`--layout-option` / `docling options layout <engine>` 和 `--table-structure-option` / `docling options table-structure <engine>` 的作品。 这些
选项只用于本地 `convert`; `convert-remote` 不 接受它们。

OCR 引擎是可选的依赖性 — 见 [slim-packaging.md](slim-packaging.md) 为`feat-ocr-*`额外。

## 表格、浓缩和其他内容

```bash
docling report.pdf --no-tables --output /tmp/            # skip table structure (faster)
docling report.pdf --table-mode accurate --output /tmp/  # vs. fast
docling report.pdf --layout-engine docling_layout_default --output /tmp/  # choose layout engine
docling report.pdf --table-structure-engine docling_tableformer_v2 --output /tmp/  # choose table engine
docling form.pdf --extract-form-fields --output /tmp/    # AcroForm widgets as fields with keys from printed text (not with --to doctags)
docling report.pdf --enrich-code --output /tmp/          # code understanding
docling report.pdf --enrich-formula --output /tmp/       # formula understanding
docling report.pdf --enrich-picture-classes --output /tmp/
docling report.pdf --enrich-picture-description --output /tmp/
```

## 常见情况

| 情况 | 处理 |
|---|---|
| 扫描/ 只扫描图像 PDF | 标准为 OCR, 或 `--pipeline vlm` |
| 密码保护 PDF | `--pdf-password PASSWORD`( 如果错误，`ConversionError` 表示) |
| 非常大的文档( 500 + 页) | 标准，为速度添加 `--no-tables`;设置 `--device` / `--num-threads` |
| 仅需要文件的一部分 | `--page-range 1-4`(或单页，`--page-range 4`);页码起始于1 |
| 长跑，想看看进展 | 在终端默认情况下在 stderr 上的进展栏(文件位置、页、浓缩项目); `--progress` 强迫它用于管道，`--no-progress` / `-q` 隐藏它 |
| 复杂/ 多列布局 | `--pipeline vlm`( 标准可能会错误的读取流量) |
| 手写或公式 | 仅 `--pipeline vlm` |
| 输出近空 | 启用 OCR, 或切换到 `--pipeline vlm` |
| `�` 替换字符 | 尝试不同的 `--ocr-engine` 或 `--pipeline vlm` |
| 同一行多次重复过 | `--pipeline vlm`(或只使用混合`force_backend_text`,Python SDK) |
| 明确选择 GPU / CPU | `--device cuda` / `--device cpu` / `--device mps` |
| 远程主机上的 HTML 图像 | `--html-image-fetch remote`; 添加带有 `--html-image-headers '{"Authorization": "Bearer T"}'` 的 Auth( 仅给源页面的源，或每个 `--html-image-headers-origin https://cdn.example.com` ) |
| 脚本或 CI 必须检测失败的文档 | 退出代码 1 当文档失败时; 部分转换的文档仍然被写入并退出 0. `--fail-on partial` 也为出口 1 为他们而奋斗， `--fail-on never` 总是退出 0 (同样的选项在 `convert-remote`). `--abort-on-error` 在第一次失败时停止 |

## CLI远程VLM服务

CLI可以用`--pipeline vlm --enable-remote-services`路由页面到远程的VLM,但端点URL,模型名称，和API密钥必须通过配置 **Python SDK** (`ApiVlmOptions`)——见: [python-sdk.md](python-sdk.md). Docling 块输出 HTTP,除非 `--enable-remote-services` 设定。

> 不要 将这和卸载 **整体** 转换为a
> `docling-serve`端点——即`docling convert-remote`和事务
> 客户端，看 [service-client.md](service-client.md).

## 离线模型

预下载量模型，并将CLI对准它们进行空载运行:

```bash
docling-tools models download --output-dir /models   # fetch model artifacts
docling report.pdf --artifacts-path /models --output /tmp/
```

对于本地 Whisper ASR ,请预选一个选中的 OpenAI 格式检查点 。 Plain `--all`不包括ASR型号;`--all --asr`包括所有本土的Whiper大小和Distil-Whisper预设。 WhisperS2T预设仅按名称预选;每款下载`float16`和`float32`型号及其需要的单词对齐器。

```bash
docling-tools models download whisper_tiny --output-dir /models
docling --asr-model whisper_tiny_native --artifacts-path /models audio.wav
docling-tools models download whisper_distil_small_en --output-dir /models
docling --asr-model whisper_distil_small_en_native --artifacts-path /models audio.wav
docling-tools models download whisper_small_en_s2t --output-dir /models
docling --asr-model whisper_small_en_s2t --artifacts-path /models audio.wav
```

`--artifacts-path` 覆盖默认的 Hugging Face 缓存; 你也可以设置 `HF_HOME` 来移动缓存 。

## 快速核查清单

在忠贞度很重要的转换之后，理智检查输出 :

- 页面计数大致匹配源( 如果不是，则用 `--pipeline vlm` 重运行) 。
- Markdown不是近空(如果是的话，可以使用OCR / VLM).
- 存在预期的表格(投放`--no-tables`;尝试`--pipeline vlm`).
- 没有任何`�`或无尽重复的线路(开关OCR引擎或管道)的区块。
