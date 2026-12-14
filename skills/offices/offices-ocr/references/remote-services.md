# 已授权的 Docling 远程解析

仅在项目已经配置端点，且用户或既有工作流已经授权所选文件交给该端点时使用。
普通文档解析请求、本地依赖缺失或 OCR 失败都不会自动选择远程服务。
授权已明确时按原范围继续，不重复要求确认；没有授权时保留本地可用结果并说明缺口。

## 区分两类远程处理

| 路径 | 传输内容与配置 |
|---|---|
| 整份转换或切块 | `DoclingServiceClient` / `docling convert-remote`，将源文件或链接交给已有 `docling-serve` |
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

## 远程模型边界

远程 OCR 的 `KserveV2OcrOptions`，或远程视觉语言模型的 `ApiVlmOptions`，
必须明确设置端点、模型和已有凭据，并在本地流水线中开启远程服务。
仅在部署记录已经声明该能力时使用；本技能不自动构建或启动远程推理服务。
远程 HTML 图片抓取是另一个下载动作，按允许来源配置，不能因文档转换授权而扩展到无关站点。

服务不可用、超时、额度限制或结果过期时，检查
`ServiceUnavailableError`、`TaskTimeoutError`、`UsageLimitExceededError`、
`ResultExpiredError` 等类型。保留成功产物、失败文件和页范围，
说明该阶段未完成；不得默默改用另一个供应商，也不得把云端失败改写成本地成功。

无论远端返回多少页、多少块，都要按 [切块与覆盖](chunking-and-coverage.md)
与本地源文件清单对账后再说明完成范围。
