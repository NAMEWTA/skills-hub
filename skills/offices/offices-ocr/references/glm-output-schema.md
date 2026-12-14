# GLM 输出字段与覆盖语义

`extract_text()` 与命令行输出使用相同 JSON 包装。字段名、错误代码和枚举值
保留程序接口形式，文档说明与本地错误提示使用中文；识别正文和供应商原始响应按原样保存。

```json
{
  "ok": true,
  "text": "识别出的正文、表格或公式",
  "layout_details": null,
  "result": {"md_results": "识别出的正文、表格或公式"},
  "error": null,
  "source": "/输入目录/扫描件.pdf",
  "source_type": "file",
  "coverage": {
    "requested_start_page": 3,
    "requested_end_page": 8,
    "page_index_base": 1,
    "range_mode": "explicit",
    "provider_reported_num_pages": null,
    "status": "unverified",
    "full_document_verified": false
  }
}
```

| 字段 | 说明 |
|---|---|
| `ok` | 是否获得可解析的识别响应，不是整份文件完整性证明 |
| `text` | `md_results` 中的文字，可能包含 Markdown 表格和公式；失败时为空字符串 |
| `layout_details` | 服务实际返回的布局信息，没有时为 `null`；不能自行补造坐标 |
| `result` | 原始服务响应，供复核布局、计量信息与其他已返回字段；失败时为 `null` |
| `error` | 失败时包含 `code`、`message`，成功时为 `null` |
| `source` | 原始路径或链接 |
| `source_type` | `file` 表示本地文件，`url` 表示链接 |
| `coverage` | 请求范围与服务报告的页数；不自动晋升为全量覆盖 |

未指定页范围时 `requested_start_page`、`requested_end_page` 均为 `null`，
`range_mode` 为 `provider_default`。指定任一端时为 `explicit`。
`provider_reported_num_pages` 只复制响应中 `data_info.num_pages` 的值，
不等于本地源总页数，也不能证明每个请求页都已识别。
输入、配置和服务错误尽量保留同样的请求范围，便于重试和对账。

| 错误代码 | 含义 |
|---|---|
| `INPUT_ERROR` | 页范围无效、源文件无法读取等输入问题 |
| `CONFIG_ERROR` | 部署未提供服务凭据 |
| `API_ERROR` | 认证、限流、超时、服务错误或响应结构不符 |

脚本接受顶层 `md_results` 或 `data.md_results` 为字符串的返回结构；
其他结构按错误处理。空字符串仍可能是服务的合法响应，需要后续核对实际页面，
不能用接口接受状态掩盖无文字或漏识别问题。

```python
from glm_ocr_cli import extract_text

# 导入前将本技能 scripts/cloud 加入模块路径；凭据仍只来自执行环境
result = extract_text("/输入目录/扫描件.pdf", start_page_id=3, end_page_id=8)
if result["ok"]:
    print(result["text"])
    print("覆盖状态：", result["coverage"]["status"])
else:
    print("识别失败：", result["error"]["message"])
```

图像裁剪、坐标、表格单元格与计量字段以真实返回结构为准。
不要把示例中的字段形态当作所有版本的供应商接口保证。
