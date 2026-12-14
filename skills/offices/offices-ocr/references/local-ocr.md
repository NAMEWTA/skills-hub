# 本地逐页文字识别

适用于扫描 PDF、截图和图片转文字。脚本使用本地 Tesseract，PDF 先由 Poppler
逐页栅格化；图片由 Pillow 读取，包含多帧 TIFF 时按帧视为页面。不会上传文件。
表格结构、公式语义、手写识别和复杂阅读顺序应按任务选择已验收的增强路径。

## 开始处理

```bash
python "$WEKNORA_SKILL_DIR/scripts/local_ocr.py" \
  --file "$INPUT_FILE" --lang chi_sim+eng \
  --output-dir "$WEKNORA_SKILL_OUTPUT_DIR/ocr-001"
```

输出目录必须尚不存在；同一命令再次运行时换一个新子目录，避免覆盖原件或既有结果。
默认处理全部页面，不隐含只处理前两页等限制。

```bash
python "$WEKNORA_SKILL_DIR/scripts/local_ocr.py" \
  --file "$INPUT_PDF" --start-page 3 --end-page 8 \
  --lang chi_tra+eng --dpi 250 \
  --output-dir "$WEKNORA_SKILL_OUTPUT_DIR/ocr-pages-3-8"
```

页码从 1 开始，两端均包含。省略起点时从第 1 页开始，省略终点时到末页。
超出源页数、倒序、零或负页码会在识别前失败。图片页码表示帧序号，
不是图片上印刷的页码；拆分 PDF 的页号也必须另外映射回原始文件。

## 参数

| 参数 | 含义 |
|---|---|
| `--file` | 实际本地文件路径；不接受远端地址 |
| `--output-dir` | 新建的本次结果目录 |
| `--lang` | Tesseract 语言，默认 `chi_sim+eng`；繁体用 `chi_tra+eng` |
| `--start-page`、`--end-page` | 从 1 开始的包含式页范围 |
| `--dpi` | PDF 渲染分辨率，默认 200，允许 72 至 600 |
| `--psm` | Tesseract 文字识别模式，默认 3；允许 1 或 3 至 13，模式 0、2 不执行文字识别 |
| `--timeout` | 每个外部处理步骤的秒数上限，默认 120 |

识别语言必须按输入显式确认。不要为了绕开缺语言错误而将中文文件改成 `--lang eng`。
低清图片可尝试调整分辨率、方向和版面模式，但不得把放大图像当作恢复原始细节。

## 结果文件

| 文件 | 用途 |
|---|---|
| `text.md` | 按源页号组织的识别文字；失败页保留中文占位说明 |
| `page-000001.txt` 等 | 单页识别文字，文件名采用源文件页号 |
| `manifest.json` | 源文件哈希、页数、请求范围、每页状态、错误与覆盖记录 |

页面 `status` 为 `success`、`empty` 或 `failed`。`empty` 表示未识别出文字，
需要核对是实际空白、纯图片还是识别失败；不能直接等同空白页。
`ok` 只表示请求范围内的执行步骤未报错，`coverage.all_pages_processed`
只表示源文件每一页都完成了处理步骤。它们都不证明识别正确或完成审阅，
`coverage.full_document_verified` 因此始终保持 `false`。

非请求范围的页面列在 `unrequested_pages`；请求失败的页面列在 `failed_pages`；
空文字页列在 `empty_pages`，等待复核。程序逐页生成和删除临时栅格图像，
内存主要受单页分辨率影响，不把整份 PDF 的图像同时放入内存。

## 失败与后续

缺少语言数据、外部程序或输入文件时，程序输出中文错误并以非零状态退出。
某页识别失败时继续记录其余请求页，保留失败页和已完成产物，最终以非零状态退出。
同名输出目录存在时拒绝写入。原文件始终只读。

识别完成后检查中文、金额、日期、表格列顺序、旋转文字和扫描边缘。
本地基础 OCR 交付文字与覆盖清单，不直接生成可搜索 PDF。需要可搜索 PDF 时，
另行选择并验收已安装的文本层生成流程，同时保留本次来源和页覆盖记录。
需要字段、表格结构或知识库切块时读取对应参考，避免对整份文档重复识别。
