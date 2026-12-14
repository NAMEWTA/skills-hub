# GLM - Doc-Parser 输出Schema

此文档描述GLM-OCR API 包件返回的输出格式。

## API 响应信封

`extract_text()` 函数返回一个标准化的响应信封:

```json
{
  "ok": true,
  "text": "Extracted text content in Markdown format...",
  "layout_details": [...],
  "result": {
    "raw": "API response object"
  },
  "error": null,
  "source": "https://example.com/image.jpg",
  "source_type": "url"
}
```

## 字段

### `ok`( 布尔)
- 显示 OCR 操作是否成功
- `true`: 提取工作成功完成
- `false`: 发生了错误

### `text`( 字符串)
- 从图像中以 Markdown 格式提取的文本内容
- 仅在 `ok` 是 `true` 时存在
- 包含从图像/ PDF 中提取的全文
- 表格格式化为 Markdown 表格
- 公式格式化为 LaTeX

### `layout_details`( 阵列) | 无效)
- GLM-OCR API的布局分析结果
- 仅在 `ok` 是 `true` 时存在
- 包含关于检测到的元素的详细信息:
  - 带有单元格位置的表格
  - 带有位置的公式
  - 有布局信息的文本块
- 仅在 API 请求中启用 `need_layout_visualization` 时才存在

### `result`(对象) | 无效)
- GLM-OCR的原始 API 响应
- 仅在 `ok` 是 `true` 时存在
- 包含用于高级用途的完整 API 响应
- 包括`md_results`,`layout_details`,`usage`等字段。

### `error`(对象) | 无效)
- 操作失败时出错细节
- 仅在 `ok` 是 `false` 时存在
- 结构 :
  ```json
  {
    "code": "ERROR_CODE",
    "message": "Human readable error message"
  }
  ```

### `source`( 字符串)
- 原始输入源 (URL)
- 总是在现场

### `source_type`( 字符串)
- 输入源类型
- 数值: `"url"` 或 `"file"`

## 错误代码

| 代码 | 说明 |
|------|-------------|
| `CONFIG_ERROR` | 未配置 API 密钥或 URL |
| `INPUT_ERROR` | 无效的输入( 无效的 URL, 不支持的格式等) |
| `API_ERROR` | API 请求失败( 网络错误、 认证、 速率限制等) |

## Raw API 响应

`result`字段包含来自布局解析端点的原始GLM-OCR API响应:

```json
{
  "md_results": "Extracted text content in Markdown format...",
  "layout_details": [
    {
      "type": "table",
      "bbox": [x1, y1, x2, y2],
      "cells": [...]
    },
    {
      "type": "formula",
      "bbox": [x1, y1, x2, y2],
      "text": "LaTeX formula..."
    }
  ],
  "usage": {
    "prompt_tokens": 1000,
    "completion_tokens": 500,
    "total_tokens": 1500
  }
}
```

原始响应结构遵循GLM-OCR布局解析API格式，可能包括:
- `md_results`: Markdown 格式化文本提取结果
- `layout_details` : 带有边框和元素分类的详细布局分析
- `usage`: 托肯使用统计

## 用法实例

### 基本文本提取

```python
from glm_ocr_cli import extract_text

result = extract_text("https://example.com/image.jpg")

if result["ok"]:
    print(result["text"])
else:
    print(f"Error: {result['error']['message']}")
```

### 访问 Raw API 响应

```python
result = extract_text("https://example.com/image.jpg")

if result["ok"]:
    raw_response = result["result"]
    usage = raw_response.get("usage", {})
    print(f"Tokens used: {usage.get('total_tokens', 0)}")
```

### URL 处理

```python
result = extract_text("https://example.com/document.jpg")

if result["ok"]:
    print(f"Source type: {result['source_type']}")
    print(f"Text: {result['text']}")
```
