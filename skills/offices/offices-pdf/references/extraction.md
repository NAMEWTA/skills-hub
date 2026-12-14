# 提取与转换

## 文字和元数据

先用 `page_ops.py info` 检查源文件；少量文字、全为空或乱码都可能意味着扫描件、字体映射问题或混合页面。保留页码与原文证据，不靠文字长度假定读取完整。

```python
from pypdf import PdfReader
reader = PdfReader(input_path)
print({"页数": len(reader.pages), "元数据": dict(reader.metadata or {})})
for number, page in enumerate(reader.pages, 1):
    text = page.extract_text() or ""
    print(f"第{number}页\n{text}")
```

```bash
pdftotext "$INPUT_PDF" "$WEKNORA_SKILL_OUTPUT_DIR/正文.txt"
pdftotext -layout "$INPUT_PDF" "$WEKNORA_SKILL_OUTPUT_DIR/保留布局.txt"
pdftotext -f 1 -l 5 -layout "$INPUT_PDF" "$WEKNORA_SKILL_OUTPUT_DIR/前五页.txt"
```

多栏、页眉、脚注可能打乱阅读顺序，需要 `pdfplumber` 的词坐标或渲染图核对。提取坐标时 `x0/x1` 从左向右，`top/bottom` 从上向下：

```python
import pdfplumber
with pdfplumber.open(input_path) as pdf:
    page = pdf.pages[0]
    print(page.extract_text(layout=True) or "")
    for word in page.extract_words():
        print(word["text"], word["x0"], word["top"], word["x1"], word["bottom"])
    region = page.crop((50, 100, 550, 700))
    print(region.extract_text() or "")
```

## 表格提取

有清晰表格线时使用线条策略；无边框时尝试文本策略并核对合并单元格、跨页表头和空值。每张表保留来源页，不把不同表结构强行拼接。

```python
import pandas as pd
import pdfplumber
with pdfplumber.open(input_path) as pdf, pd.ExcelWriter(output_xlsx) as writer:
    count = 0
    for page_number, page in enumerate(pdf.pages, 1):
        tables = page.extract_tables({
            "vertical_strategy": "lines", "horizontal_strategy": "lines",
            "snap_tolerance": 3, "join_tolerance": 3,
        })
        for table_number, table in enumerate(tables, 1):
            if not table:
                continue
            count += 1
            pd.DataFrame(table).to_excel(writer,
                sheet_name=f"第{page_number}页表{table_number}", index=False, header=False)
    if count == 0:
        pd.DataFrame([["未检测到可提取表格，请检查扫描件或调整识别策略"]]).to_excel(
            writer, sheet_name="检查说明", index=False, header=False)
```

需要调参时将 `vertical_strategy`、`horizontal_strategy` 改为 `text`，调整 `text_tolerance`、`intersection_tolerance`；不要以提高识别数量代替正确性。后续计算、格式与公式统一交给 `offices-xlsx` 类别。

## 渲染和图片提取

页面预览优先使用 `scripts/convert_pdf_to_images.py`。大文件始终限定页段、分辨率和图片最大尺寸，每次只渲染一页。

```bash
pdftoppm -f 2 -l 4 -r 160 -png "$INPUT_PDF" "$TASK_TEMP_DIR/页面"
pdftoppm -f 1 -l 1 -r 200 -jpeg -jpegopt quality=90 "$INPUT_PDF" "$TASK_TEMP_DIR/封面"
pdfimages -list "$INPUT_PDF"
pdfimages -all "$INPUT_PDF" "$WEKNORA_SKILL_OUTPUT_DIR/原图"
```

`pdfimages` 提取的是嵌入图像，无法自动得到由矢量、文字和多张图片组合的整张图；需要时渲染页面后按区域裁切。`-j` 适合提取 JPEG，`-all` 尽可能保留原格式。

PDFium 是另一条已安装时可用的渲染路线：

```python
import pypdfium2 as pdfium
pdf = pdfium.PdfDocument(input_path)
try:
    for number in range(len(pdf)):
        page = pdf[number]
        bitmap = page.render(scale=1.5, rotation=0)
        image = bitmap.to_pil()
        try:
            image.save(output_dir / f"第{number + 1}页.png")
            text_page = page.get_textpage()
            try:
                print(text_page.get_text_range())
            finally:
                text_page.close()
        finally:
            image.close()
            bitmap.close()
            page.close()
finally:
    pdf.close()
```

## 扫描件与长文档

先逐页标记是否有可用文字；扫描识别任务使用统一 `offices-ocr` 技能，在本技能中按用户要求选择页、渲染并提供原页码映射。简单识别可对单页图片调用 `pytesseract.image_to_string(image, lang="chi_sim+eng")`，前提是部署已准备对应语言数据。不要在内存中一次创建整篇 PDF 的所有图片。

长文档批处理应逐文件捕获异常并记录状态；某份失败不等于整批成功。核对原文页数、已读页数、已导出表格数量及失败列表。临时渲染结果定期释放，缓存已验证结果，避免重复渲染未修改页面。
