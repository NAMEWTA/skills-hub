# 按模板提取字段

发票编号、合同金额等固定字段用 `DocumentExtractor` 提取。需要完整内容时走[结构化解析](structured-parsing.md)中的 `DocumentConverter`。可填写 PDF 表单也在该路径处理。字段提取属于实验性增强，基础 OCR 通过验收不能证明提取模型可用。

## 先选已验收的接口

先查[运行与安装](runtime.md#字段提取的部署前提)，核对实际 SDK 的导入路径、方法签名和验收样例。每份来源只走所选路径。缺少新接口时，只有旧接口能满足范围和校验要求才可采用，并注明差异。不要在一次提取失败后自动换接口或上传文件。

| 已有能力 | 传入内容 | 读取结果 |
| --- | --- | --- |
| 已发布的分页 SDK 接口 | [旧版示例](#模板与结果)中的 `template=` | `ExtractionResult.pages`，由调用方检查类型与业务规则 |
| 已验收的新版 SDK 接口 | [新规格](#使用新规格)中的 `spec=` | `DocumentExtractionResult.items`，分别核对范围、校验状态与错误 |
| 已授权且契约匹配的 Docling 服务 | [远程字段提取](remote-services.md#远程字段提取)中的 `spec=` | 高层客户端返回文档及 `items`，任务接口按交付目标取结果 |

不分页来源要求 `spec=`。新 SDK 的 `native_template` 控制模型输入，不能当成旧 SDK 的 `template=` 传递。不要同时传两种调用参数，也不要把内部切块当作提取输入。

## 使用新规格

以下示例只演示已在本地断网验证过默认模型和缓存的环境。使用自定义模型时，沿用部署时验收过的提取器配置。两版示例均使用当前处理的实际文件路径。

```python
import os
from pydantic import BaseModel
from docling.datamodel.extraction import ExtractionSpec
from docling.document_extractor import DocumentExtractor

class Invoice(BaseModel):
    bill_no: str
    total: float

spec = ExtractionSpec.from_pydantic(
    Invoice, instructions="逐字抄录票据编号，保留前导零"
)
extractor = DocumentExtractor()
result = extractor.extract(source=os.environ["INPUT_FILE"], spec=spec)
print(result.input.file.name, result.status, result.errors)
for item in result.items:
    print(item.scope, item.extracted_data, item.validation_status, item.errors)
```

`extract_all(source=[...], spec=spec, raises_on_error=False)` 按来源逐份返回结果。用 `input` 关联文档，保留 `status`、`errors` 和有序的 `items`。分页输入按选中页独立请求，文本也一样。`PageScope.page_no` 是从 1 开始的源文档绝对页号。不分页来源只发一次文档级文本请求，`DocumentScope` 没有页号。分页文本必须能按来源确定归属，归属不明时拒绝归页。例如只处理第 5 至 7 页，第一项仍应核对原第 5 页，不能改标为第 1 页。

### 选择模型输入与输出校验

| `ExtractionSpec` 的字段 | 模型输入 | 输出校验 |
| --- | --- | --- |
| `json_schema` | 按预设转换模式或作为文本提示 | 按完整 JSON Schema Draft 2020-12 校验 |
| `json_schema` 和 `native_template` | NuExtract 原样接收原生模板 | 仍按 `json_schema` 校验 |
| 只有 `native_template` | NuExtract 原样接收原生模板 | `not_requested`，未要求模式校验 |

`instructions` 只能补充提示，不能单独构成规格。`ExtractionSpec.from_pydantic(...)` 传递 `model_json_schema()`，不会带上 Python 验证器或生成示例值。业务自定义校验应单独执行。模型原生模板不会预先与模式核对，返回值不符合模式时该项为 `failed`。

NuExtract 可转换对象、同类型数组、标量、字符串枚举、按标量处理的 `const` 和单值枚举，以及单一类型与 null 的可空联合。`description`、`required`、`minimum` 和 `pattern` 等不会传给模型，仍参与输出校验。两种对象结构组成的 `oneOf` 等无法等价转换的模式会在推理前被拒绝。此时可为支持的预设另配原生模板，例如 `{"bill_no": "verbatim-string", "total": "number"}`，并保留校验模式。

通用聊天预设只用模式和指令。设置 `VlmExtractionPipelineOptions(strip_schema_annotations=True)` 可从提示中移除 `title`、`description`、`examples`、`default` 和 `$comment`，校验仍用完整模式。复用缓存的提取器也要按本次调用准备规格。

模式禁止的 `null` 表示缺值。数组属性的空值变为 `[]`，数组里的空项和其他空属性会移除，缺失必填属性会使校验失败。其他值不会自动修复或强制转换。金额字段要求数值时，模型给出的字符串 `"129.00"` 不能直接算通过。

## 模板与结果

`template` 可以是字符串、字典、Pydantic 模型类或实例。
稳定业务接口优先采用模型类，给字段明确类型；仍需验证提取值、单位和来源证据。

```python
import os
from pydantic import BaseModel, Field
from docling.document_extractor import DocumentExtractor
from docling.datamodel.base_models import ConversionStatus, InputFormat

class Invoice(BaseModel):
    bill_no: str = Field(description="票据编号，保留原始字符")
    total: float = Field(description="票据合计金额，币种另行核对")

# 仅在本地模型已经配置并通过离线验收时使用
extractor = DocumentExtractor(allowed_formats=[InputFormat.PDF, InputFormat.IMAGE])
result = extractor.extract(source=os.environ["INPUT_FILE"], template=Invoice)
if result.status in (ConversionStatus.SUCCESS, ConversionStatus.PARTIAL_SUCCESS):
    for page in result.pages:
        print(page.page_no, page.extracted_data, page.errors)
else:
    raise RuntimeError(f"字段提取失败：{result.errors}")
```

上例仅展示接口形态，部署必须配置实际模型和缓存；本技能不提供默认远程提取端点。
`ExtractionResult` 包含 `status`、`errors` 和逐页 `pages`；每页的
`extracted_data`、`raw_text`、`errors` 应一并保存到结果中。
`PARTIAL_SUCCESS` 只交付已确认字段，并保留未处理页和缺失字段。

批处理使用 `extract_all(source=[...], template=Invoice, raises_on_error=False)`，
逐文档记录状态，不因一个文件失败而丢失其他文件的结果。使用字符串或字典模板时，
如 `{"bill_no": "string", "total": "float"}`，仍应对返回数据执行类型校验。

旧接口仍接受模型实例，例如 `Invoice(bill_no="INV-0001", total=0.0)`。旧类与实例沿用原来的示例或模式序列化方式，示例值不能当作文件事实。已支持新规格的 SDK 调用旧接口会给出弃用警告，旧接口不会自动获得新版的输出校验。已发布的内联选项、导入路径及 `process_images()` 可继续按部署版本使用。

## 核对字段与交付

- 示例只展示如何读取结果。逐份保存输入标识、请求范围、状态及错误，逐项保留范围、字段、可得的原始输出、错误、停止原因和用量。模型预测的 `inference_metadata.input_tokens` 与 `output_tokens` 为 `None` 时表示未报告，不能算作零。旧的 `num_tokens` 含义取决于引擎。
- 逐项核对 `validation_status`。`passed` 只说明符合模式。`failed` 表示校验失败，`not_run` 表示推理或解析失败后未运行校验，均不能报成功。`not_requested` 或旧接口没有该状态时，明确未做自动模式校验，按业务要求另行验证。检查空结果、文档和单项错误，保留失败和跳过的文件、缺页与未核实字段。
- 将候选值与原文、源页号和可用坐标关联。核对编号的原始字符、金额单位、币种及总额和小计的区别。字段未出现、文字不可读或来源冲突时留空并注明原因。文档级结果用可定位的原文片段，不能虚构页码。
- 按[切块与覆盖](chunking-and-coverage.md)对照原件。只交付已核实的字段，分列缺失与失败项。云端传输须符合[远程解析](remote-services.md)的授权和端点限制。
