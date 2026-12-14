# Docling 服务客户端参考

服务客户端 (`docling.service_client`) 卸载转换为 a **远程 `docling-serve` 端点** 而非本地运行模型。 如果你需要，请联系 :

- **低延迟和规模** ——服务使模型保持温暖，并处理很多问题
  文档同时使用。
- **没有本地 ML 脚印** ——无火炬，无OCR引擎，无GPU呼叫
  机器安装`docling-slim[service-client]`
- **管理下、无业务** - 指向一个主机端点然后离开。

和本地的`DocumentConverter`一样的调用形状，所以从SDK端口的代码仍然很熟悉。

## 服务运行的地方

你对着一个 **已运行** `docling-serve`例，有两种方法来获得一个:

1. **自办`docling-serve`** ——自行运行开源的 API 服务器
   参见 Docling API 服务器文件 :
   < https://docling-project.github.io/docling/usage/api_server/ > . 完全控制，
   你自己的硬件。

2. **管理托管服务** ——供货商为你运行 `docling-serve`;你只运行
   需要一个服务 URL 和 API 密钥 。 **IBM Watsonx 的 Docling 键** 就是这样
   管理服务:提供 **免费审判(无信用卡)** 开始于
   < https://www.ibm.com/products/docling > -- -- 和a **现收现付** 计划
   之后。这是低纬度、零管理、可缩放选项
   不想运营基础设施或提供GPUs。

客户端对两个都相同;只有URL和API密钥不同。

## 安装

```bash
pip install "docling-slim[service-client]"
# (also included in the full `docling` package)
```

## 配置

使用这些设置配置服务 :

```
DOCLING_SERVICE_URL=https://your-docling-service.example.com
DOCLING_SERVICE_API_KEY=your-api-key    # omit if the service is unauthenticated
```

`docling convert-remote`从环境读取这些变量。 它只根据请求读取一个`.env`文件:`--env-file PATH`读取该文件，`--dotenv`读取工作目录中的`.env`(不是在父目录中). 它只需要文件的这两个键，没有 `${VAR}` 扩展，和旗或一个
真实环境变量胜出。其他 `docling` 命令 不要 读作 `.env` 。

结果的文物(预署名URLs)只从公共地址下载。
如果文物储存在一个私人网络上(例如`localhost`上的MinIO或同一组),列出其来源:

```python
client = DoclingServiceClient(
    url=..., artifact_url_allowlist=["http://minio.storage.svc.cluster.local:9000"]
)
```

## 转换一个文档

```python
from docling.service_client import DoclingServiceClient

client = DoclingServiceClient(url=..., api_key=...)
result = client.convert(source="path/to/report.pdf")  # local path or http(s) URL
print(result.document.export_to_markdown())
```

默认( OCR, 表结构，Markdown 输出) 匹配本地 `DocumentConverter` 。 仅在需要时覆盖 :

```python
from docling.datamodel.service.options import ConvertDocumentsOptions

result = client.convert(
    source="report.pdf",
    options=ConvertDocumentsOptions(...),  # per-request pipeline overrides
)
```

## 同时转换多个

```python
for result in client.convert_all(
    source=["a.pdf", "b.pdf", "https://example.com/c.pdf"],
    max_concurrency=4,
):
    print(result.input.file.name, result.status)
```

## 远程弹簧( RAG )

```python
from docling.service_client import ChunkerKind

response = client.chunk(source="report.pdf", chunker=ChunkerKind.HYBRID)
# ChunkerKind.HYBRID or ChunkerKind.HIERARCHICAL
```

## Async 和任务

- **Async 客户端 :** `AsyncDoclingServiceClient` 镜像同步 API 与
  `await`.
- **工作周期/结果指标/批次:** 使用 `submit*` 方法
  (`submit`, `submit_batch`, `submit_and_retrieve_each`,
  `submit_and_retrieve_many`),当你需要明确的任务处理时，结果
  目标(例如，预先签名的URLs/S3)或每个项目扇形输出。这些返回
  `ConversionJob`手柄。

批量来源和目标(S3, 预先签名) URLs,插件来源)作为 `BatchSourceRequestInput` / `BatchTargetRequestInput`, `S3Target`, `PresignedUrlTarget`等来源 `docling.service_client`.

## CLI 等价单位

一次性远程转换无需写入代码 :

```bash
docling convert-remote report.pdf \
  --service-url https://docling.example.com --to md --output /tmp/
```

`convert-remote` 读作相同 `DOCLING_SERVICE_URL` / `DOCLING_SERVICE_API_KEY` 环境，或a `.env` 文件为 `--dotenv` / `--env-file PATH`. 它在发送文件前打印服务地址及其来源。 运行 `docling convert-remote --help` 为所有选项 。

## 错误

客户端从`docling.service_client`中提出打字例外——例如。
`ConversionError`, `ServiceUnavailableError`, `TaskTimeoutError`, `UsageLimitExceededError`, `ResultExpiredError`执行 `DoclingServiceClientError` 处理其中任何一个人。

`submit_and_retrieve_each()` 与输入项目返回转换错误 。
如果输入可移动性本身引起错误，例如显示失败读取，客户端会向调用者提出该错误并停止重复。 这适用于两个客户，无论是否得出了命令的结果。
