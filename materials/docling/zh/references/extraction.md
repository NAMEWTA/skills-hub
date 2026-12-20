# 结构化提取（DocumentExtractor）

提取从来源选取指定字段，生成 JSON 对象。转换则生成完整的 `DoclingDocument`。安装实际使用的格式与引擎。

```bash
pip install "docling-slim[extract-core,format-pdf,models-vlm-inline]"
```

## 来源与规格

```python
from pydantic import BaseModel
from docling.datamodel.extraction import ExtractionSpec
from docling.document_extractor import DocumentExtractor


class Invoice(BaseModel):
    bill_no: str
    total: float


extractor = DocumentExtractor()
spec = ExtractionSpec.from_pydantic(
    Invoice, instructions="Copy the invoice identifier exactly"
)
result = extractor.extract(source="invoice.pdf", spec=spec)
for item in result.items:
    print(item.scope, item.extracted_data, item.validation_status, item.errors)
```

`extract_all(source=[...], spec=spec, raises_on_error=False)` 为每个来源产生一个 `DocumentExtractionResult`。外层的 `input`、`status`、`errors` 标明所属文档，`items` 按顺序包含各项结果。每项保留原始输出、错误、令牌及用量元数据、停止原因。`PageScope.page_no` 是源文档的绝对正页码，`DocumentScope` 没有页码。分页输入按每个选中页独立请求，文本也一样。不分页的来源只发一次文档级文本请求。分块是内部细节，调用者不需要传入。

`ExtractionSpec` 的两个字段各有分工。

| 规格包含 | 模型收到 | 输出校验 |
|---|---|---|
| `json_schema` | 转换后的模式 | 按 `json_schema` |
| `json_schema` + `native_template` | 原样的 `native_template` | 按 `json_schema` |
| `native_template` | 原样的 `native_template` | 无（`not_requested`） |

- `json_schema` 是 JSON Schema（Draft 2020-12）契约，始终决定校验方式。未提供 `native_template` 时 Docling 还会尽力将其转换为模型输入。若无法等价转换，将在推理前拒绝，错误会提示补充 `native_template`。
- `native_template` 只覆盖模型输入。它是按模型原生模板格式构造的普通对象，目前用于 NuExtract，例如 `{"bill_no": "verbatim-string", "total": "number"}`。对象不经检查原样交给模型，不会改变校验。JSON Schema 无法表达 `verbatim-string` 等原生类型时使用。
- `instructions` 是附加到提示中的自由文本。仅传指令无效，`json_schema` 与 `native_template` 至少提供一项。

`ExtractionSpec.from_pydantic(Model, native_template=..., instructions=...)` 传递 `model_json_schema()`，不含 Python 验证器或生成的示例值。Docling 不检查模板与模式是否一致，两者不符时结果项会得到 `validation_status="failed"`。模式不允许的 `null` 视为缺值。数组属性会变为 `[]`，数组内的空项以及其他空属性会被移除，必填属性因此会校验失败。其他值不修复，也不强制转换。缺少模式时校验为 `not_requested`，推理或解析失败后为 `not_run`，实际校验结果为 `passed` 或 `failed`。模式校验失败不能报告成功。

`native_template` 和 `DocumentExtractor.extract()` 已弃用的 `template=` 参数是两个不同的输入。详见下文“旧版 SDK 兼容性”。

## 模型、模板和引擎

通过 `ExtractionVlmOptions.from_preset(...)` 设置 `VlmExtractionPipelineOptions.vlm_options`，再为每种已配置的输入格式通过 `ExtractionFormatOption` 传入。

| 预设 | 用法 | 已实现引擎 |
|---|---|---|
| `nuextract_2b`（默认） | `native_template` 或尽力转换模式 | Transformers、文档所述 API 传输 |
| `granite_vision_4_1` | 将 `json_schema` 作为提示文本，不接受 `native_template` | Transformers、API（图像通道） |
| `nuextract_3` | `native_template` 或尽力转换模式 | Transformers、显式配置的 vLLM API |
| `lift` | 提示文本中必须包含 `json_schema`，不接受 `native_template` | Transformers、显式配置的 vLLM API |

NuExtract 会转换对象、同类型数组、标量类型、字符串枚举、`const`、单值枚举（按其标量类型）和可空联合类型（`type: [T, "null"]` 或以 `anyOf`/`oneOf` 表示一种类型加 null）。`description`、`required`、`minimum`、`pattern` 等注解和约束不会送给模型，但仍参与校验。两种对象形状间的 `oneOf` 等真正的联合类型没有等价形式，会被拒绝，应补充 `native_template`。

通用聊天预设（`granite_vision_4_1`、`lift`）没有原生模板格式，会拒绝包含 `native_template` 的规格。应使用 `json_schema` 和 `instructions`。模型从提示中收到文本形式的模式。`VlmExtractionPipelineOptions(strip_schema_annotations=True)` 从文本中删除 `title`、`description`、`examples`、`default` 和 `$comment`，校验仍使用完整模式。缓存的提取器每次调用都会重新准备规格。

API 提取要求 `enable_remote_services=True` 和 `ApiVlmEngineOptions` 端点。默认 `output_mode="prompt_only"`，`schema_constrained` 需要 `json_schema` 与显式配置的 vLLM API。即使 `native_template` 覆盖了提示，解码器约束仍来自 `json_schema`。不支持的解码断言在发送 HTTP 请求前被拒绝，拒绝后不会移除约束重试。两种模式都按原始模式校验。

`nuextract_3` 与 `lift` 预设仅支持 Transformers 和通用 vLLM 兼容 API 引擎，拒绝名为 LM Studio、Ollama 和 OpenAI 的引擎。Lift 权重采用修改版 OpenRAIL-M 许可，使用前先核对。

## 格式和通道

PDF/IMAGE 提供图像。DOCX/HTML/MD 提供文本。DCLX 提供结构化文本及已归档的页面图像（如有）。`input_channels` 可选 `AUTO`、`IMAGE`、`TEXT`、`IMAGE_AND_TEXT`。AUTO 优先采用支持的图像，必要时回退到文本。混合内容需显式选择。强制通道必须得到来源和模型双方支持。Granite 仅接受图像。其他已实现的预设均接受文本、图像及混合内容。

分页文本按来源信息选取，页码归属不明或缺失时直接拒绝，不能归到第一页。Markdown 使用规范化输入，其他文本格式将其 `DoclingDocument` 序列化。PDF 渲染和图像复制均受限，资源随流水线推进而释放。

## 服务传输契约

`ExtractSourcesRequest(extraction_spec=spec, sources=[...], options=..., target=...)` 将提取契约置于顶层 `extraction_spec`。顶层 `target` 独立选择响应体或制品存储位置。`options`（`ExtractDocumentsOptions`）只配置运行参数，包括 `extraction_preset` 或 `extraction_custom_config`、`extraction_output_mode`、`extraction_input_channels`、绝对 `page_range` 和 `extraction_raw_text`。各项都有默认值。传输层不接受 Python 类、验证器、分组字段或公开分块。

`extraction_raw_text` 默认为 `on_failure`，仅失败项（无 `extracted_data`、有错误或校验失败）返回 `raw_text`。设为 `always` 则所有项均返回模型原始回答。

有模型预测的每一项均有 `inference_metadata`，其中含 `input_tokens` 和 `output_tokens`。引擎或提供方未报告用量时为 `None`。旧 `num_tokens` 取决于引擎。

提取结果有独立于 `DoclingDocument` 的模式版本 `EXTRACTION_RESULT_VERSION`。`ExtractDocumentResponse` 和每个 `ExtractionDocumentResult` 通过 `version` 携带它。服务客户端用 `Accept-Docling-Extraction-Version` 请求头声明接受的版本，服务端据此将新版结果降级。没有该头部就返回最新版本。无法降到指定版本时以 422 拒绝。结果模型忽略未知字段，新增可选字段无需改变版本。

请求验证会拒绝缺少 `extraction_spec.json_schema` 却设置 `extraction_output_mode="schema_constrained"` 的情况（客户端 `ValidationError`，服务端 422）。通用聊天预设搭配 `native_template` 或输入被运维策略阻止时，docling-serve 也返回 422。例如 `allow_extraction_native_template` 关闭时传入 `native_template`，或 `instructions` 超过长度上限。

同步和异步客户端均提供 `extract` / `extract_all`（客户端像 `convert` 一样先选预签名再回退到响应体，与本地 `DocumentExtractor` 使用相同的 `spec=` 参数和 `DocumentExtractionResult`），以及 `submit_extract`（任务句柄、存储目标、回调）。后者与传输请求一致，形如 `source, spec, options=..., target=<destination>`。端点为 `/v1/extract/source/async`，返回的任务支持轮询、监看和取回结果。`submit_extract` 响应体中的结果为 `ExtractDocumentResponse.documents`，内含可安全转为 JSON 的 `ExtractionDocumentResult`，字段有 `source_index`、`source_uri`、`filename`、`status`、`errors` 与标准 `items`。预签名和存储目标同 `submit`，分别返回 `PresignedUrlConvertResponse` / `PresignedUrlConvertDocumentResponse`。每个文档文件名为 `<stem>.extraction.json`，制品类型为 `extraction`。`extract_all` 为每个来源运行一个任务并限制并发。运行后端永不序列化。部署需要相互匹配的 Jobkit/Serve 契约。参见 [service-client.md](service-client.md)。

## 旧版 SDK 兼容性

已发布的 SDK 仍允许 `template=` 接受字符串、字典、Pydantic 类和实例，发出弃用警告并返回 `ExtractionResult.pages`。类仍按旧样式决定示例或模式序列化方式，不会自动获得新的输出校验。不分页来源要求 `spec=`。已发布的内联选项、导入方式和 `process_images()` 继续可用。尚未发布的服务传输层只接受显式规格和结果项封装，没有旧的 `template`/`pages` 别名。
