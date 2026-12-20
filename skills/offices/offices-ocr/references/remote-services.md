# 已授权的 Docling 远程解析

仅在项目已经配置端点，且用户或既有工作流已经授权所选文件交给该端点时使用。
普通文档解析请求、本地依赖缺失或 OCR 失败都不会自动选择远程服务。
授权已明确时按原范围继续，不重复要求确认；没有授权时保留本地可用结果并说明缺口。

## 区分两类远程处理

| 路径 | 传输内容与配置 |
|---|---|
| 整份转换、切块或字段提取 | `DoclingServiceClient` / `docling convert-remote`，将源文件或链接交给已有 `docling-serve`。CLI 示例仅用于转换，字段提取另查服务能力 |
| 本地流水线的远程 OCR 或视觉语言模型 | 将页面图像或裁剪区域交给指定模型；需要单独模型配置与 `enable_remote_services=True` |

两个路径不能互换。开启远程模型开关不等于已经指定可用的整份文档转换服务，
服务客户端存在也不表示本机具备任何本地模型。

## 服务客户端

安装阶段准备 `docling-slim[service-client]`；命令行还需 `cli`。
完整根依赖中已包含相应客户端，但服务端仍由部署负责提供。
凭据只由执行环境注入 `DOCLING_SERVICE_URL`、`DOCLING_SERVICE_API_KEY`，
不写 `.env`，不把密钥作为命令参数或报告内容。

```bash
docling convert-remote "$INPUT_FILE" --to md --to json --fail-on partial \
  --output "$WEKNORA_SKILL_OUTPUT_DIR/remote-001"
```

使用独立新目录保存结果。不要在本项目任务中启用 `--dotenv` 或 `--env-file` 去读取共享配置。
明确记录实际服务端点、源文件及本次页范围，不把链接可访问等同文件已获传输授权。

```python
import os
from docling.service_client import DoclingServiceClient, DoclingServiceClientError

client = DoclingServiceClient(
    url=os.environ["DOCLING_SERVICE_URL"],
    api_key=os.environ.get("DOCLING_SERVICE_API_KEY"),
)
try:
    result = client.convert(source=os.environ["INPUT_FILE"])
except DoclingServiceClientError as exc:
    raise RuntimeError("指定远程解析阶段失败，请保留本地结果并检查服务错误。") from exc
```

`ConvertDocumentsOptions` 用于逐请求转换参数；`convert_all` 可以限制并发。
有单独远程切块需求时使用 `client.chunk(..., chunker=ChunkerKind.HYBRID)`
或 `ChunkerKind.HIERARCHICAL`，并照常核对源页与块来源。
异步调用使用 `AsyncDoclingServiceClient`；需要任务句柄或结果存储目标时，
才使用 `submit`、`submit_batch`、`submit_and_retrieve_each`、
`submit_and_retrieve_many` 等接口，记录 `ConversionJob` 标识与最终状态。

服务返回的预签名产物地址也需要在下载范围内。私有存储只有已配置的来源才加入
`artifact_url_allowlist`；不要为了获取结果而全面关闭来源限制。
批量输入迭代器自身报错会中止迭代；它与单个文档转换失败是不同故障，都需要记录。

## 远程字段提取

先确认部署记录显示客户端、Jobkit 与 `docling-serve` 已实现匹配的提取契约，且用户或已有工作流授权了所选文件、端点和结果去向。下述服务协议仍属未发布接口。转换成功、客户端可导入或地址可达，都不能证明提取可用。缺少授权或匹配实现时不上传，按[字段提取](structured-fields.md)评估已验收的本地路径。

### 单份与批量

用[新规格](structured-fields.md#使用新规格)准备 `spec`。同步与异步客户端均提供 `extract` 和 `extract_all`。以下示例沿用已配置的 `client`，只用于授权范围内的单份文档。

```python
from docling.service_client import ExtractDocumentsOptions

options = ExtractDocumentsOptions(extraction_raw_text="on_failure")
document = client.extract(os.environ["INPUT_FILE"], spec=spec, options=options)
print(document.input.file.name, document.status, document.errors)
for item in document.items:
    print(item.scope, item.extracted_data, item.validation_status, item.errors)
```

- 单份接受文件、URL、流、`FileSourceRequest` 或 `AnyHttpSourceRequest`。可迭代对象和连接器来源传给 `extract` 会在提交前触发 `TypeError`，应改用 `extract_all`。提取拒绝 `.zip` 文件名和 URL。单份转换也拒绝 `.zip` URL，批量转换可以接受。
- 高层接口返回 `DocumentExtractionResult`。其中 `input` 只有文件名和推测格式。批量调用 `client.extract_all(sources, spec=spec, max_concurrency=4)` 时按实际资源选择并发上限，省略时沿用客户端设置。每个来源一个任务，连接器可返回多份文档。结果按完成顺序到达，按 `input.file.name` 对照来源清单。同名时分开处理或结合任务与来源标识核实，不能按返回次序猜测。
- `ExtractDocumentsOptions` 只传运行参数，包括 `extraction_preset` 或 `extraction_custom_config`、`extraction_output_mode`、`extraction_input_channels`、绝对页范围 `page_range` 和 `extraction_raw_text`。省略时使用服务端默认值。顶层 `page_range=` 优先于选项里的范围，限制处理页不能代替传输整份源文件的授权。
- `max_file_size=` 按字节限制本地文件，超限在读取或上传前返回 `SKIPPED`。不支持 `max_num_pages`，页数限制由服务器执行。`extraction_raw_text` 默认 `on_failure`，仅无提取数据、有错误或校验失败的项返回 `raw_text`。确需完整原始回答并获准保存时才设为 `always`。

### 服务请求与结果去向

`ExtractSourcesRequest(extraction_spec=spec, sources=[...], options=..., target=...)` 使用顶层 `extraction_spec` 描述提取契约，`target` 单独决定交付位置。端点为 `/v1/extract/source/async`。不接受旧 `template` 或 `pages` 别名，也不传 Python 类、验证器、分组字段、内部切块或运行后端。

高层客户端先请求 `PresignedUrlTarget()` 并下载每份 `<stem>.extraction.json`，制品类型为 `extraction`。服务端不支持或不允许预签名目标时才改用 `InBodyTarget()`。下载受 `artifact_download_timeout`、`max_artifact_download_bytes` 和 `artifact_url_allowlist` 限制。下载或解析失败时返回含原因的 `FAILURE` 文档，不能将其解释为没有字段。

需要任务句柄、回调或指定存储时使用 `client.submit_extract(sources, spec, target=...)`，保留 `ConversionJob` 标识，轮询或监看后取 `job.result()`。字典来源按 `ExtractSourceRequestInput` 构造，包括已配置的 S3 或插件连接器。`target=None` 同样先试预签名、再试响应体，任务接口不会自动下载文件。代码要求固定结果类型时显式传对应目标。

| 已接受的目标 | `job.result()` 与核对方式 |
| --- | --- |
| `InBodyTarget()` | `ExtractDocumentResponse.documents` 中每份 `ExtractionDocumentResult` 带 `source_index`、`source_uri`、`filename`、`status`、`errors` 和 `items` |
| `PresignedUrlTarget()` | `PresignedUrlConvertResponse` 只提供制品地址，按授权下载并检查结果 |
| S3、Azure、GCS 或 Google Drive | `PresignedUrlConvertDocumentResponse` 只返回计数，需另行核实存储中的实际结果 |

使用回调时，`document_completed` 的 `model_usage` 按模型步骤列出 `step`、`model`、`num_predictions`、`num_failed_predictions`、`input_tokens` 和 `output_tokens`。以[字段与原件核对](structured-fields.md#核对字段与交付)判定交付范围，回调计数不能证明校验通过。

### 处理拒绝与部分失败

- 提取结果的 `EXTRACTION_RESULT_VERSION` 独立于 `DoclingDocument`。客户端用 `Accept-Docling-Extraction-Version` 声明接受的版本，核对响应与单份结果中的 `version`。无请求头时服务返回最新版，无法降级到指定版本时返回 422。新增未知可选字段可忽略。
- `extraction_output_mode="schema_constrained"` 缺少 `spec.json_schema` 时，请求校验可在提交前触发 `ValidationError`。服务端也会因模式缺失、通用聊天预设不接受原生模板、策略禁用 `allow_extraction_native_template` 或指令过长而返回 422。按 `ServiceError.detail` 中的字段与原因排查，记录前脱敏，不能擅自去掉约束重试。
- 单份任务返回多份文档，或文档失败且 `raises_on_error=True` 时，处理 `ExtractionError`。批量任务某个来源失败时，保留对应的 `FAILURE` 及错误，继续核对后续来源。输入迭代器本身中断时，另列尚未提交的来源。

## 远程模型边界

本地提取流水线调用模型 API 时必须明确配置 `ApiVlmEngineOptions` 的端点并设置 `enable_remote_services=True`。默认 `output_mode="prompt_only"`。`schema_constrained` 要求提供 `json_schema` 并显式配置 vLLM API。即使原生模板覆盖提示，解码约束仍来自 `json_schema`。不支持的断言在发送 HTTP 请求前即拒绝，不移除约束重试。两种输出模式都按所给原始模式校验。


远程 OCR 的 `KserveV2OcrOptions`，或远程视觉语言模型的 `ApiVlmOptions`，
必须明确设置端点、模型和已有凭据，并在本地流水线中开启远程服务。
仅在部署记录已经声明该能力时使用；本技能不自动构建或启动远程推理服务。
远程 HTML 图片抓取是另一个下载动作，按允许来源配置，不能因文档转换授权而扩展到无关站点。

服务不可用、超时、额度限制或结果过期时，检查
`ConversionError`、`ServiceUnavailableError`、`TaskTimeoutError`、`UsageLimitExceededError`、
`ResultExpiredError` 等类型。保留成功产物、失败文件和页范围，
说明该阶段未完成；不得默默改用另一个供应商，也不得把云端失败改写成本地成功。

无论远端返回多少页、多少块，都要按 [切块与覆盖](chunking-and-coverage.md)
与本地源文件清单对账后再说明完成范围。
