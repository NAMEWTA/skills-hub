# 复杂文档结构化解析

使用部署时已经准备好的 Docling，将 PDF、扫描件和 Office 文档转换为
`DoclingDocument`。同时保存 Markdown 与结构化 JSON；后者保留解析器识别的
文字、表格、图片、阅读结构和来源信息，不保证原二进制特性或排版完全无损。

## 选择流水线

| 情况 | 选择与限制 |
|---|---|
| 原生 PDF，仅需已有文字和图片 | `--pipeline native --from pdf`，无需模型；不推断阅读顺序、标题或表格 |
| 复杂 PDF、扫描件、表格和多栏内容 | 标准流水线与预置本地模型，明确 OCR 引擎与语言 |
| PDF 显示正常但复制乱码 | 已安装 OCR 引擎配合 `--replace-broken-text-layer`，复核被替换页 |
| DOCX、PPTX、XLSX 内容统一解析 | 对应 Office 后端；编辑原文件仍使用各格式技能 |
| 手写、公式或图文复杂内容 | 只使用已经验收的增强模型，或明确选择的云路径；不默认宣称基础 OCR 可准确处理 |

## 命令行处理

```bash
docling "$INPUT_FILE" --to md --to json --fail-on partial \
  --artifacts-path "$WEKNORA_SKILL_DIR/models" \
  --output "$WEKNORA_SKILL_OUTPUT_DIR/structured-001"
```

结果按源文件名命名；每次使用新输出目录，避免相同文件名覆盖。
`--to` 可重复；单输入单格式需要固定文件名时可用 `--output-file`。
`--from` 限制输入类型，批处理目录时尤其需要；处理链接前先确认允许下载的来源。

```bash
# 已有文字，不运行 OCR 或模型
docling "$INPUT_PDF" --pipeline native --from pdf --to md --to json \
  --fail-on partial --output "$WEKNORA_SKILL_OUTPUT_DIR/native-001"

# 已安装标准模型与系统中文引擎，识别第 3 至 8 页
docling "$INPUT_PDF" --ocr-engine tesseract --ocr-lang chi_sim,eng \
  --page-range 3-8 --table-mode accurate --to md --to json \
  --artifacts-path "$WEKNORA_SKILL_DIR/models" --fail-on partial \
  --output "$WEKNORA_SKILL_OUTPUT_DIR/structured-pages-3-8"
```

`--page-range` 从 1 开始且包含两端。`--force-ocr` 会重新识别已有文字；
`--no-ocr`、`--no-tables` 仅在明确不需要相应内容时使用。默认部分成功可能仍返回退出码 0，
需要完整转换时保留 `--fail-on partial` 并检查结果中的错误和页覆盖。
已授权打开加密文档时才提供密码，不在日志、报告或共享脚本中留存密码。

安装版本的 `docling --help` 和 `docling options ocr tesseract` 用于核对可用参数。
引擎参数可使用 `--ocr-option KEY=VALUE`、`--layout-option` 和
`--table-structure-option`；这些选项用于本地转换，不直接套用到远程客户端。

## Python 调用与错误处理

```python
import json
import os
from pathlib import Path
from docling.document_converter import DocumentConverter, PdfFormatOption
from docling.datamodel.base_models import ConversionStatus, InputFormat
from docling.datamodel.pipeline_options import PdfPipelineOptions, TesseractCliOcrOptions

root = Path(os.environ["WEKNORA_SKILL_DIR"])
out = Path(os.environ["WEKNORA_SKILL_OUTPUT_DIR"]) / "structured-002"
out.mkdir(parents=True, exist_ok=False)
options = PdfPipelineOptions(
    artifacts_path=root / "models",
    do_ocr=True,
    ocr_options=TesseractCliOcrOptions(lang=["chi_sim", "eng"]),
    do_table_structure=True,
    generate_page_images=False,
    generate_picture_images=False,
    enable_remote_services=False,
)
converter = DocumentConverter(
    allowed_formats=[InputFormat.PDF, InputFormat.DOCX, InputFormat.PPTX, InputFormat.XLSX],
    format_options={InputFormat.PDF: PdfFormatOption(pipeline_options=options)},
)
result = converter.convert(os.environ["INPUT_FILE"], raises_on_error=False)
doc = result.document
(out / "document.md").write_text(doc.export_to_markdown(), encoding="utf-8")
(out / "document.json").write_text(
    json.dumps(doc.export_to_dict(), ensure_ascii=False, indent=2), encoding="utf-8"
)
(out / "conversion-status.json").write_text(
    json.dumps({"status": str(result.status), "errors": [str(e) for e in result.errors]},
               ensure_ascii=False, indent=2), encoding="utf-8"
)
if result.status != ConversionStatus.SUCCESS:
    raise RuntimeError("文档未完整转换，已保留现有结果；请检查错误与源页覆盖。")
```

`format_options` 的键必须是 `InputFormat` 枚举，值必须是对应的格式选项，
不能写成 `{"pdf": PdfPipelineOptions(...)}`。批量使用
`converter.convert_all(sources, raises_on_error=False)`，逐个检查
`SUCCESS`、`PARTIAL_SUCCESS`、`FAILURE`、`SKIPPED`，不把一个文件的成功扩展到整批。
进度到达全部页面后仍可能进行增强步骤，最终完成以文档状态与错误清单为准。

原生流水线使用 `NativePdfFormatOption` 与 `NativePdfPipelineOptions`；
需要保留 PDF 编码字符时可在 `PdfBackendOptions(do_char_normalization=False)`
中关闭该后端的字符归一化。中文标题层级可能需要为
`HeadingHierarchyOptions(enabled=True)` 配置实际文档使用的编号关键词，不能假定英语规则适用。

## 表格、图片与可填写字段

```python
# 承接上面的 doc、out；每个表格使用独立文件名
for index, table in enumerate(doc.tables, start=1):
    table.export_to_dataframe(doc=doc).to_csv(out / f"table-{index}.csv", index=False)
    (out / f"table-{index}.md").write_text(table.export_to_markdown(doc=doc), encoding="utf-8")

# 需要图片时，在转换前启用 generate_picture_images；页面图仅按需保留
for index, picture in enumerate(doc.pictures, start=1):
    image = picture.get_image(doc)
    if image is not None:
        image.save(out / f"figure-{index}.png")
```

图片导出需在转换前设置 `generate_picture_images=True`；整页图像另需
`generate_page_images=True`，`images_scale` 控制栅格分辨率。长文件应分范围处理，
不要无条件保存整书高分辨率图。`ImageRefMode.REFERENCED` 将图片写成旁路文件，
`ImageRefMode.EMBEDDED` 将图片嵌入导出结果，体积更大但便于完整转移。
再次导入结构化 JSON 时，默认忽略本地图片引用；仅对可信文件显式设置
`DeclarativeBackendOptions(enable_local_fetch=True)`，不要启用任意本地文件读取。

可填写 PDF 字段使用 `extract_form_fields=True`，字段名由附近印刷文字和几何关系关联；
它不是 PDF 原始字段名的原样转储。表格内字段还需要表格结构识别，
原始控件元数据需要 `generate_parsed_pages=True`。该能力不直接适用于远程客户端或 DocTags 导出。

## 大文件与读取边界

保留 DOCX/XLSX/PPTX 的 ZIP 解压体积和成员数量限制；确需提高限制时，只针对已确认的输入
调整 `MsWordBackendOptions`、`MsExcelBackendOptions` 或 `MsPowerpointBackendOptions`。
普通 ZIP 批量输入同样核对 `max_zip_member_size`、`max_zip_expanded_size`、
`max_zip_member_count`，分别记录单成员失败与整包失败。ODS 重复单元格上限达到时，
必须说明可能截断，不能仅凭存在输出认定全量。

HTML 远端图片默认不下载；需要时按授权范围开启 `HTMLBackendOptions` 的
`fetch_images` 与 `enable_remote_fetch`，将凭据仅发给明确配置的来源。
远程模型和整份文档远程转换属于不同路径，分别查看 [远程解析](remote-services.md)。

转换结束后按 [切块与覆盖](chunking-and-coverage.md) 对账。
Word 标题、段落和表格是逻辑结构；需要固定排版页码时先在固定字体环境渲染为 PDF，再处理页范围。
