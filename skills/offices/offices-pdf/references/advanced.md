# 高级操作

## 目录

- [旋转、裁边与水印](#旋转裁边与水印)
- [加密、解密与结构修复](#加密解密与结构修复)
- [JavaScript 创建与复制页面](#javascript-创建与复制页面)
- [浏览器渲染](#浏览器渲染)
- [批处理与异常](#批处理与异常)

## 旋转、裁边与水印

基础拆分、选择与合并优先使用带完整性清单的 `page_ops.py`。直接编辑前确认文件不依赖表单、签名或特殊结构；输出写新文件，重新打开并渲染检查。

```python
from pypdf import PdfReader, PdfWriter
reader = PdfReader(input_pdf)
writer = PdfWriter()
for number, page in enumerate(reader.pages, 1):
    if number == 1:
        page.rotate(90)
    writer.add_page(page)
with open(output_pdf, "xb") as stream:
    writer.write(stream)
writer.close()
```

裁边坐标为 PDF 点，以左下为原点；`cropbox` 改变可见范围，不会可靠删除被裁掉区域的信息，不能作为脱敏方式。

```python
from pypdf import PdfReader, PdfWriter
reader = PdfReader(input_pdf)
writer = PdfWriter()
for page in reader.pages:
    page.cropbox.lower_left = (50, 50)
    page.cropbox.upper_right = (550, 750)
    writer.add_page(page)
with open(output_pdf, "xb") as stream:
    writer.write(stream)
writer.close()
```

使用已生成且尺寸匹配的单页水印：

```python
from pypdf import PdfReader, PdfWriter
watermark = PdfReader(watermark_pdf).pages[0]
reader = PdfReader(input_pdf)
writer = PdfWriter()
for page in reader.pages:
    page.merge_page(watermark)
    writer.add_page(page)
with open(output_pdf, "xb") as stream:
    writer.write(stream)
writer.close()
```

水印、旋转、裁边都要核对页面方向、透明度、文字和注释。不要宣称数字签名在重写后仍有效。

## 加密、解密与结构修复

只处理用户有权限访问且已提供有效密码的文件。密码从环境变量或安全输入取得，不放到示例常量、日志或交付说明。

```python
import os
from pypdf import PdfReader, PdfWriter
reader = PdfReader(input_pdf)
if reader.is_encrypted:
    if not reader.decrypt(os.environ["PDF_INPUT_PASSWORD"]):
        raise ValueError("输入密码不正确")
writer = PdfWriter(clone_from=reader)
writer.encrypt(user_password=os.environ["PDF_OUTPUT_PASSWORD"], algorithm="AES-256")
with open(output_pdf, "xb") as stream:
    writer.write(stream)
writer.close()
```

已部署 `qpdf` 时可检查、线性化、压缩和尝试修复。修复不能保证恢复全部内容，完成后对照原始页数与图像。

```bash
qpdf --check "$INPUT_PDF"
qpdf --show-encryption "$INPUT_PDF"
qpdf --show-object=trailer "$INPUT_PDF"
qpdf --linearize "$INPUT_PDF" "$WEKNORA_SKILL_OUTPUT_DIR/便于网络阅读.pdf"
qpdf --object-streams=generate --compress-streams=y "$INPUT_PDF" "$WEKNORA_SKILL_OUTPUT_DIR/优化.pdf"
qpdf "$INPUT_PDF" "$WEKNORA_SKILL_OUTPUT_DIR/尝试修复.pdf"
qpdf "$INPUT_PDF" --rotate=+90:1 -- "$WEKNORA_SKILL_OUTPUT_DIR/旋转.pdf"
```

需要密码时优先使用工具支持的密码文件或安全输入机制，避免密码直接出现在进程参数中。`qpdf --empty --pages 输入.pdf 1-5 -- 输出.pdf` 可组合页面；它没有本技能拆分清单，交付时仍需自行核对覆盖范围。

已部署 `pdftk` 时，`pdftk 输入1.pdf 输入2.pdf cat output 输出.pdf` 可合并，`pdftk 输入.pdf burst output 分页-%03d.pdf` 可逐页分割；这两条路线同样需要独立校验，不能绕过表单和签名限制。

## JavaScript 创建与复制页面

从本技能根目录执行 Node 或明确配置该目录的 `node_modules`。`pdf-lib` 支持创建、图形、页面复制与合并；中文需要 `@pdf-lib/fontkit` 和实际中文字体时，应在安装阶段纳入依赖，不能假定标准 Helvetica 可绘制汉字。下面例子只复制页面，不引入字体问题：

```javascript
const fs = require('fs');
const { PDFDocument, rgb } = require('pdf-lib');

async function copySelectedPages(inputPath, outputPath) {
  const source = await PDFDocument.load(fs.readFileSync(inputPath));
  if (source.getPageCount() < 3) throw new Error('输入至少需要三页');
  const output = await PDFDocument.create();
  const pages = await output.copyPages(source, [0, 2]);
  pages.forEach(page => output.addPage(page));
  const blank = output.addPage([595, 842]);
  blank.drawRectangle({x: 40, y: 700, width: 515, height: 40,
    color: rgb(0.90, 0.94, 0.96)});
  fs.writeFileSync(outputPath, await output.save(), {flag: 'wx'});
}
```

创建文字或表格时先嵌入覆盖字符的字体，再使用 `drawText`，明确坐标、字号和颜色；表格逐行放置单元格，不能依赖浏览器式自动布局。`copyPages` 使用从 0 开始的下标，和 `page_ops.py` 的用户页码不同。

## 浏览器渲染

`pdfjs-dist` 用于已有浏览器页面中的 PDF 预览。页面与 Worker 必须使用相同版本，并按部署方式解析 Worker 的实际路径；不能硬编码一个不存在的 `pdf.worker.js`。

```javascript
import * as pdfjsLib from 'pdfjs-dist';

// 设置部署实际提供的同版本 Worker 地址。
pdfjsLib.GlobalWorkerOptions.workerSrc = workerUrl;
const loadingTask = pdfjsLib.getDocument(pdfUrl);
const pdf = await loadingTask.promise;
const page = await pdf.getPage(1);
const viewport = page.getViewport({scale: 1.5});
const canvas = document.createElement('canvas');
canvas.width = viewport.width;
canvas.height = viewport.height;
await page.render({canvasContext: canvas.getContext('2d'), viewport}).promise;
const text = await page.getTextContent();
console.log(text.items.map(item => item.str).join(' '));
page.cleanup();
await pdf.destroy();
```

浏览器 DOM 示例不能直接当作普通 Node 脚本运行。服务端批量渲染优先使用 Poppler 或 PDFium，图像结果仍需视觉核对。

## 批处理与异常

- 每个文件单独记录状态、输入摘要、页数、输出和错误。成功与失败分别呈现，批次中有错误时不能笼统报告全部完成。
- 大文件逐页或分段处理，释放 `image`、`bitmap`、页面与文档句柄；避免把全部页面图像常驻内存。
- 文字提取优先已存在的文字层；乱码、缺页、空文本时检查字体和扫描页面，按页决定是否 OCR。
- 损坏文件先保留原件，在新路径尝试修复；对照图像和页数判断恢复程度。
- 任何成功退出、体积阈值或非空文字都不能替代视觉验收与内容完整性检查。
