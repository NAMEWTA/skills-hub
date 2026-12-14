# 明确选择后的 GLM 云识别

使用 GLM-OCR 布局解析接口识别图片、扫描 PDF、表格和公式。
识别效果受图像质量与服务模型影响；手写和公式必须复核，不承诺完全正确。
仅在用户或既有工作流已经明确选择并授权 GLM 处理所选文件时使用本路径。

本地文件会编码成数据地址并发送给官方接口；链接会交给服务端读取。
它可能产生外部服务费用，不用于通用 OCR 的自动降级，也不上传无关附件。
本地识别和 Docling 路径不依赖 GLM 凭据。

## 环境与只读核对

部署阶段安装 `requests`，由执行环境提供 `ZHIPU_API_KEY`；
可选 `GLM_OCR_TIMEOUT` 为正数秒数，默认 60 秒。
脚本固定使用 `https://open.bigmodel.cn/api/paas/v4/layout_parsing`，
不接受自定义接口地址，不读取或写入 `.env`，不改宿主应用配置。

```bash
python "$WEKNORA_SKILL_DIR/scripts/cloud/config_setup.py" validate
```

`show` 和 `validate` 只返回是否配置，不打印任何密钥片段。
未配置时说明部署缺口，不要求将密钥粘贴到会话或直接嵌入命令。

## 识别与保存

```bash
python "$WEKNORA_SKILL_DIR/scripts/cloud/glm_ocr_cli.py" \
  --file "$INPUT_PDF" \
  --output "$WEKNORA_SKILL_OUTPUT_DIR/glm-001.json" --pretty

# 已授权服务读取指定链接时，使用 --file-url 替代 --file
python "$WEKNORA_SKILL_DIR/scripts/cloud/glm_ocr_cli.py" \
  --file-url "$INPUT_URL" --start-page 3 --end-page 8 \
  --output "$WEKNORA_SKILL_OUTPUT_DIR/glm-pages-3-8.json"
```

`--file` 与 `--file-url` 二选一。输出路径必须是新文件，不能覆盖源文件或既有结果。
没有 `--output` 时将 JSON 写到标准输出；`--pretty` 控制缩进。

页号从 **1** 开始，两端均包含。未指定范围时不会向接口发送
`start_page_id` 或 `end_page_id`，不再隐式限制为前两页。
零、负数和倒序范围在 HTTP 请求前报错。服务端自己的页数与体积限制仍然存在，
不能因客户端未限制范围就声称整份文件已处理。

大型文件分批时，保存原件总页数和各批次原页范围，按源页次序合并。

## 返回结果与错误

结果结构见 [GLM 输出字段](glm-output-schema.md)。至少核对 `ok`、`error`、
`text`、`coverage`，需要复核布局时保留 `layout_details` 和完整 `result`。
调用 Python 函数时可以传入 `return_crop_images`、`need_layout_visualization`；
返回图片或布局信息依赖服务响应，不能假定所有请求都具备这些字段。

`ok: true` 只表示获得了可解析的服务响应。`coverage.status` 始终为 `unverified`，
`full_document_verified` 始终为 `false`；服务报告的页数不能作为独立的全量覆盖证明。
将返回的实际页或区域与本地源页清单对照，注明空文字、漏页和识别不可靠区域。

| 情况 | 处理 |
|---|---|
| 凭据缺失 | 保留本地结果，报告部署配置缺失 |
| 认证失败 | 报告指定服务认证失败，不打印密钥 |
| 限流或额度问题 | 保留未完成范围，按已有工作流安排重试 |
| 请求超时、HTTP 错误、响应格式不符 | 标记云识别阶段失败，保留错误与原范围 |
| 仅部分页可用 | 交付可用结果和未确认页，不能宣称全量 |

脚本失败采用非零退出码；即使写出了错误 JSON，也不表示识别成功。
允许继续已有授权的本地处理，但不能静默更换云服务商或掩盖原阶段的失败。
