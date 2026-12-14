# 结构化提取(DocumentExtractor)

Beta 特性。 转换 (`DocumentConverter`) 将文档转换为完整的 `DoclingDocument` 。 **采掘** (`DocumentExtractor`)做一些不同的事情:
它拉动 **特定、 输入字段** 根据模板从文档中取出，例如发票号码和从扫描的发票或一组合同字段取出的总数。当用户想要 * 值 * 而不是整个文档时使用。

需要额外的 `extract-core` (参见 [slim-packaging.md](slim-packaging.md)):

```bash
pip install "docling-slim[extract-core,format-pdf,models-vlm-inline]"
# (included in the full `docling` package)
```

## 入境点

```python
from docling.document_extractor import DocumentExtractor
from docling.datamodel.base_models import InputFormat

extractor = DocumentExtractor(allowed_formats=[InputFormat.PDF, InputFormat.IMAGE])
```

`extract(source, template, ...)` 返回一个 `ExtractionResult`; `extract_all(sources, template, ...)` 返回它们的一个转发器。 `source` 是一条道路， URL,或 `DocumentStream`.

## 模板——描述什么是拉的四种方法

`template` 参数接受字符串、 dict 、 Pydantic 模型 **类**,或 Pydantic 模型 **实例** (`Union[str, dict, BaseModel, Type[BaseModel]]`).

```python
# 1. JSON-ish string
result = extractor.extract(
    source="invoice.pdf", template='{"bill_no": "string", "total": "float"}'
)

# 2. dict template
result = extractor.extract(
    source="invoice.pdf", template={"bill_no": "string", "total": "float"}
)

# 3. Pydantic model class (recommended — typed, self-documenting)
from pydantic import BaseModel


class Invoice(BaseModel):
    bill_no: str
    total: float


result = extractor.extract(source="invoice.pdf", template=Invoice)

# 4. Pydantic instance (fields double as examples / defaults)
result = extractor.extract(
    source="invoice.pdf", template=Invoice(bill_no="INV-0001", total=0.0)
)
```

首选 **平板模型类** 它记录了意图并让你在离开时得到验证

## 读取结果

`ExtractionResult` 已经 `status` (a `ConversionStatus`), `errors`,以及 `pages` (一个) `ExtractedPageData` (每页) 每页携带`extracted_data`(拉动字段的指令),`raw_text`,以及每页的`errors`.

```python
from docling.datamodel.base_models import ConversionStatus

result = extractor.extract(source="invoice.pdf", template=Invoice)

if result.status in (ConversionStatus.SUCCESS, ConversionStatus.PARTIAL_SUCCESS):
    for page in result.pages:
        print(
            page.page_no, page.extracted_data
        )  # e.g. {"bill_no": "...", "total": 42.0}
else:
    print("extraction failed:", result.errors)
```

## 许多文档

```python
for result in extractor.extract_all(
    source=["a.pdf", "b.pdf", "https://example.com/c.pdf"],
    template=Invoice,
    raises_on_error=False,  # keep going past individual failures
):
    print(result.input.file.name, result.status)
```

参见 [python-sdk.md](python-sdk.md) 用于转换方面相同状态/处理方式，以及 [service-client.md](service-client.md) 以远程服务进行抽取式工作量。
