# 按模板提取字段

只有需要发票编号、合同金额等固定字段时才使用本参考。完整内容解析使用
`DocumentConverter`；字段提取使用 `DocumentExtractor`，属于实验性增强，
需要部署阶段单独准备并验收对应模型，不能因安装了基础 OCR 就宣称可用。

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

字段未出现、文字不可读或金额来源冲突时应留空并说明原因，不根据常识补造。
识别出的值需关联原文、源页号及可用坐标；单纯符合类型不代表语义正确。
处理涉及远程模型时先遵循 [远程解析](remote-services.md) 的既有授权与端点约束。
