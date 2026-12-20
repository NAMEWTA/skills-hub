# Docling 服务客户端参考

服务客户端（`docling.service_client`）把转换交给**远程 `docling-serve` 端点**，无需在本地运行模型。以下需求适合使用服务客户端。

- **低延迟与扩展能力**。服务让模型常驻，并发处理多份文档。
- **本机不装机器学习环境**。调用设备无需 torch、OCR 引擎或 GPU。只安装 `docling-slim[service-client]`。
- **免运维的托管服务**。指定托管端点即可使用。

调用方式与本地 `DocumentConverter` 相同，从 SDK 迁移时仍可沿用熟悉的写法。

## 服务在哪里运行

转换要求已有**正在运行**的 `docling-serve` 实例，可通过两种方式获得。

1. **自托管 `docling-serve`**。自行在自有基础设施的容器中运行开源 API 服务器，拥有完整控制权，使用自己的硬件。Docling API 服务文档见 <https://docling-project.github.io/docling/usage/api_server/>。
2. **托管服务**。提供商运行 `docling-serve`，你只需服务 URL 和 API 密钥。例如 **Docling for IBM watsonx** 提供**免费试用（无需信用卡）**，从 <https://www.ibm.com/products/docling> 开始，之后提供**按用量计费**的方案。适合希望获得低延迟、免管理且能扩展的服务，又不想自行运维基础设施或配置 GPU 的场合。

两者使用同一客户端，只有 URL 和 API 密钥不同。

## 安装

```bash
pip install "docling-slim[service-client]"
# (also included in the full `docling` package)
```

## 配置

使用以下设置配置服务。

```
DOCLING_SERVICE_URL=https://your-docling-service.example.com
DOCLING_SERVICE_API_KEY=your-api-key    # omit if the service is unauthenticated
```

`docling convert-remote` 从环境读取这些变量。只有明确指定时才读取 `.env`。`--env-file PATH` 读取指定文件，`--dotenv` 读取工作目录的 `.env`，不向父目录查找。仅取上述两个键，不展开 `${VAR}`，命令行参数和真实环境变量优先。其他 `docling` 命令不读取 `.env`。

结果制品（预签名 URL）默认只从公网地址下载。若制品存储位于私有网络（如 `localhost` 或同一集群中的 MinIO），列出其来源。

```python
client = DoclingServiceClient(
    url=..., artifact_url_allowlist=["http://minio.storage.svc.cluster.local:9000"]
)
```

## 转换一份文档

```python
from docling.service_client import DoclingServiceClient

client = DoclingServiceClient(url=..., api_key=...)
result = client.convert(source="path/to/report.pdf")  # local path or http(s) URL
print(result.document.export_to_markdown())
```

OCR、表格结构和 Markdown 输出的默认设置与本地 `DocumentConverter` 一致。按需覆盖。

```python
from docling.datamodel.service.options import ConvertDocumentsOptions

result = client.convert(
    source="report.pdf",
    options=ConvertDocumentsOptions(...),  # per-request pipeline overrides
)
```

## 并发转换多份文档

```python
for result in client.convert_all(
    source=["a.pdf", "b.pdf", "https://example.com/c.pdf"],
    max_concurrency=4,
):
    print(result.input.file.name, result.status)
```

## 远程分块（RAG）

```python
from docling.service_client import ChunkerKind

response = client.chunk(source="report.pdf", chunker=ChunkerKind.HYBRID)
# ChunkerKind.HYBRID or ChunkerKind.HIERARCHICAL
```

## 异步与任务

- **异步客户端**。`AsyncDoclingServiceClient` 通过 `await` 提供与同步 API 对应的方法。
- **任务生命周期、结果目标与批处理**。需要显式任务句柄、结果目标（如预签名 URL / S3）或逐项分发时，使用 `submit*` 方法（`submit`、`submit_batch`、`submit_and_retrieve_each`、`submit_and_retrieve_many`）。它们返回 `ConversionJob` 句柄。

`docling.service_client` 通过 `BatchSourceRequestInput` / `BatchTargetRequestInput`、`S3Target`、`PresignedUrlTarget` 等提供批处理来源和目标（S3、预签名 URL、插件来源）。单来源转换端点拒绝 `.zip` URL，批量转换接受它们。提取同时拒绝 `.zip` URL 和文件名。

## 从来源提取

提取需要匹配的 Jobkit/Serve 实现。高层 `extract` / `extract_all` 对应 `convert` / `convert_all` 及本地 `DocumentExtractor`。传入来源和 `spec=`（定义提取内容的 `ExtractionSpec` 契约），得到本地类型 `DocumentExtractionResult`。与 `convert` 的 `ConversionResult` 一样，`input` 是轻量 `InputDocument`，只有文件名与推测的格式。

```python
from docling.datamodel.extraction import ExtractionSpec
from docling.service_client import DoclingServiceClient, ExtractDocumentsOptions

spec = ExtractionSpec(
    json_schema={
        "type": "object",
        "properties": {"invoice": {"type": "string"}, "total": {"type": "number"}},
        "required": ["invoice"],
    }
)
with DoclingServiceClient(url="https://docling.example.com") as client:
    # Single source -> one document result.
    document = client.extract("https://example.com/invoice.pdf", spec=spec)
    for item in document.items:
        print(document.input.file.name, item.scope, item.extracted_data, item.errors)

    # Many sources (and connector fan-out) -> one job per source, bounded
    # concurrency, documents yielded as each job completes.
    for document in client.extract_all(["a.pdf", "b.pdf"], spec=spec):
        print(document.input.file.name, document.status)
```

`spec` 是契约。`json_schema` 校验回答，可选的 `native_template`（限 NuExtract 预设）覆盖模型输入。参见 [extraction.md](extraction.md)。`options`（`ExtractDocumentsOptions`）仅配置模型预设、`extraction_output_mode`、`extraction_input_channels`、`page_range`、`extraction_raw_text` 等运行参数，默认采用服务器设置。例如 `client.extract(src, spec=spec, options=ExtractDocumentsOptions(extraction_preset="granite_vision_4_1"))`。与 `convert` 一样，顶层 `page_range=` 参数覆盖 `options.page_range`。使用 `max_file_size=`（字节）后，超限本地文件在读取或上传前即返回 `SKIPPED`。不支持 `max_num_pages`，服务器自行设限。`extraction_output_mode="schema_constrained"` 要求 `spec.json_schema`，缺失时提交前就会被拒绝。服务器返回 422（例如通用聊天预设配合 `native_template`，或输入被运维策略阻止）时抛出 `ServiceError`，`detail` 中含服务器消息。

`extract` 接受单个文件、URL、流、`FileSourceRequest` 或 `AnyHttpSourceRequest`。可迭代对象或连接器来源会在提交前触发 `TypeError`，应使用 `extract_all`。任务返回多份文档，或文档失败且 `raises_on_error=True` 时抛出 `ExtractionError`。

`extract_all` 为每个输入来源运行一个任务，同时最多运行 `max_concurrency` 个（默认沿用客户端的 `max_concurrency`），从而不超过服务的 `max_sources_per_request`。与 `convert_all` 一样，结果按完成顺序到达。按 `input.file.name` 匹配，连接器来源会产出其全部文档。某个来源的任务失败时产出一个带错误的 `FAILURE` 结果，迭代继续。`AsyncDoclingServiceClient` 提供同样的 `extract` / `extract_all`。

`extract` / `extract_all` 与 `convert` 选择结果目标的方式相同。客户端先发送 `PresignedUrlTarget()`，再下载各文档的 `<stem>.extraction.json` 文件。若服务端拒绝预签名目标（没有制品存储或不允许该目标），客户端会发送 `InBodyTarget()`。因此只允许其中一种目标的部署无需传入 `target` 参数。下载或解析结果文件失败时返回 `FAILURE` 文档，`errors` 说明原因。下载采用客户端的 `artifact_download_timeout`、`max_artifact_download_bytes` 和 `artifact_url_allowlist` 设置。异步客户端设置相同。

需要存储目的地、回调或任务句柄时用 `submit_extract`。它对应传输请求 `ExtractSourcesRequest`，如同 `submit`，`spec=` 是契约，`target=` 是目的地。它返回 `ConversionJob`，响应体内的结果为传输类型 `ExtractDocumentResponse`（包含带 `source_index`、`source_uri`、`filename` 的 `ExtractionDocumentResult`）。客户端通过 `Accept-Docling-Extraction-Version` 发出自身提取结果版本，让更新的服务器返回客户端能解析的结果。使用回调时，提取任务每个 `document_completed` 事件都有 `model_usage` 列表，每个模型步骤有一条记录，包含 `step`、`model`、`num_predictions`、`num_failed_predictions`、`input_tokens`、`output_tokens`。与 `submit_batch` 一样，也接受字典来源（`ExtractSourceRequestInput`，例如 `{"kind": "s3", ...}` 或插件连接器类型）。

```python
from docling.service_client import PresignedUrlTarget

job = client.submit_extract(
    ["https://example.com/a.pdf"], spec, target=PresignedUrlTarget()
)
result = job.result()  # PresignedUrlConvertResponse
```

`target=None` 与 `submit` 一样自动选目标，先预签名，再响应体。`job.result()` 类型与服务器接受的目标一致，`submit_extract` 不下载文件。代码需要固定结果类型时传 `target=InBodyTarget()` 或 `target=PresignedUrlTarget()`。

服务器拒绝请求（422）时，`ServiceError.detail` 含服务端消息。若请求校验失败，每个错误有一条 `field: message`，例如 `body.target.kind: Input should be 'presigned_url'`。

`job.result()` 类型与 `submit` 相同。响应体目标得到 `ExtractDocumentResponse`，`PresignedUrlTarget` 得到 `PresignedUrlConvertResponse`（制品 URL），S3/Azure/GCS/Google Drive 目标得到 `PresignedUrlConvertDocumentResponse`（仅计数）。模板、校验、模型与通道限制以及单独的实际验证状态见 [extraction.md](extraction.md)。

## 对应的 CLI 命令

一次性远程转换可免写代码。

```bash
docling convert-remote report.pdf \
  --service-url https://docling.example.com --to md --output /tmp/
```

`convert-remote` 从相同的 `DOCLING_SERVICE_URL` / `DOCLING_SERVICE_API_KEY` 环境变量读取配置，也可通过 `--dotenv` / `--env-file PATH` 读取 `.env` 文件。发送文档前会打印服务地址与地址来源。运行 `docling convert-remote --help` 查看全部选项。

## 错误

客户端抛出 `docling.service_client` 中的类型化异常，例如 `ConversionError`、`ServiceUnavailableError`、`TaskTimeoutError`、`UsageLimitExceededError` 和 `ResultExpiredError`。可捕获 `DoclingServiceClientError` 统一处理。

`submit_and_retrieve_each()` 将转换错误与对应输入项一同返回。若输入迭代器本身抛出异常（例如清单读取失败），客户端将异常交给调用方并停止迭代。两种客户端无论是否按序返回结果都遵守这一行为。
