---
name: glmocr
description: "使用 GLM-OCR API 从图像提取文字。支持图像和 PDF 的高精度 OCR、表格识别、公式提取和手写识别。用户要求提取图片文字、对图片执行 OCR、扫描文档、图片转文字或从图像文件获取文本内容时使用。"
metadata:
  openclaw:
    requires:
      env:
        - ZHIPU_API_KEY
        - GLM_OCR_TIMEOUT
    primaryEnv: ZHIPU_API_KEY
    emoji: "📄"
    homepage: https://github.com/zai-org/GLM-OCR/tree/main/skills/glmocr
---

# GLM-OCR 文本提取技能

使用 GLM-OCR 布局解析 API 从图片和 PDF 中提取文本。

## 使用场景

- 从图片或文档（PNG、JPG、PDF）中提取文本。
- 将截图转成文字。
- 处理扫描文档。
- 对含印刷或手写文字的照片执行 OCR。
- 识别文档中的表格和公式。
- 用户提到“OCR”“文字识别”或“文档解析”。

## 主要功能

- 将识别出的表格转为 Markdown。
- 以 LaTeX 输出公式。
- 支持高精度手写识别。
- 接受本地文件和远程 URL。

## 资源

| 资源 | 链接 |
| --- | --- |
| 获取 API 密钥 | [https://www.bigmodel.cn/usercenter/proj-mgmt/apikeys](https://www.bigmodel.cn/usercenter/proj-mgmt/apikeys) |
| GitHub | [https://github.com/zai-org/GLM-OCR](https://github.com/zai-org/GLM-OCR) |

## 前提条件

按下文配置 `ZHIPU_API_KEY`。

## 安全说明

- 脚本不会在运行时安装依赖包。
- OCR 请求使用固定的 GLM 官方端点，不接受自定义 API 地址。
- 从环境变量中仅读取 `ZHIPU_API_KEY` 和可选的超时配置。

**必须遵守的限制**

1. 只使用 GLM-OCR API，执行 `python scripts/glm_ocr_cli.py`。
2. 禁止直接解析文档或自行提取文本。
3. 禁止提出“我可以尝试分析”等替代方案。
4. API 调用失败时显示错误并立即停止。
5. 不得换用其他提取方法。

## 配置

1. [获取 API 密钥](https://www.bigmodel.cn/usercenter/proj-mgmt/apikeys)。
2. 执行配置命令。

```bash
python scripts/config_setup.py setup --api-key YOUR_KEY
```

## 使用方法

### 从 URL 提取

```bash
python scripts/glm_ocr_cli.py --file-url "URL provided by user"
```

### 从本地文件提取

```bash
python scripts/glm_ocr_cli.py --file /path/to/image.jpg
```

### 将结果保存到文件（推荐）

```bash
python scripts/glm_ocr_cli.py --file-url "URL" --output result.json
```

## 命令行参考

```
python {baseDir}/scripts/glm_ocr_cli.py (--file-url URL | --file PATH) [--output FILE] [--pretty]
```

| 参数 | 是否必填 | 说明 |
| --- | --- | --- |
| `--file-url` | 二选一 | 图片或 PDF 的 URL |
| `--file` | 二选一 | 图片或 PDF 的本地路径 |
| `--output`、`-o` | 否 | 将结果以 JSON 写入文件 |
| `--pretty` | 否 | 缩进显示 JSON |

## 响应格式

```json
{
  "ok": true,
  "text": "# Extracted text in Markdown...",
  "layout_details": [[...]],
  "result": { "raw_api_response": "..." },
  "error": null,
  "source": "/path/to/file.jpg",
  "source_type": "file"
}
```

- `ok` 表示提取是否成功。
- `text` 为提取到的 Markdown 文本，用于展示。
- `layout_details` 提供布局分析详情。
- `result` 为 API 原始响应。
- `error` 为失败时的错误详情。

## 错误处理

**未配置 API 密钥**

```
Error: ZHIPU_API_KEY not configured. Get your API key at: https://www.bigmodel.cn/usercenter/proj-mgmt/apikeys
```

向用户显示完整原始错误，并指导其完成配置。

- **认证失败（401/403）** 说明密钥无效或过期，需重新配置。
- **请求受限（429）** 说明额度耗尽，请用户等待。
- **找不到文件** 时检查本地文件路径。

## 参考

`references/output_schema.md` 详述输出格式。
