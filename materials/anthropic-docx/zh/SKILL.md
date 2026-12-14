---
name: docx
description: "创建、阅读、编辑或处理 Word 文档（.docx）或模板（.dotx）时使用。用户提到“Word doc”“word document”、.docx、.dotx，或要求制作带目录、标题、页码、信头等格式的专业文档时触发。也适用于提取或重组内容、插入或替换图片、查找替换、处理修订或批注、将现有内容排版为正式 Word 文档。要求以 Word 或 .docx 交付报告、备忘录、信函、模板等时使用。不适用于 PDF、电子表格、Google Docs 或与生成文档无关的通用编程任务。"
license: 完整条款见 LICENSE.txt
---

# 创建、编辑与分析 DOCX

`.docx` 是由 XML 文件组成的 ZIP 压缩包。按任务选择方法。

| 任务 | 方法 |
|---|---|
| **创建**新文档 | 编写 `docx`（npm）脚本，注意下列常见问题 |
| **编辑**已有文档 | 解包 → 编辑 `word/document.xml` → `zip` 打包。docx-js 无法打开已有文档 |
| **读取**内容 | `pandoc -t markdown file.docx` |

> 下文的脚本路径均相对于本技能目录。

## 使用 docx-js 创建文档的注意事项

`docx` 已预装。不要先运行 `npm install`，直接编写脚本并调用 `require('docx')`。仅当加载失败时才执行 `npm install docx`。模型已经了解 API，以下是容易出错的细节。

- **纸张默认为 A4。** 美式 Letter 纸设为 `page: { size: { width: 12240, height: 15840 } }`（DXA，1440 为 1 英寸）。
- **横向页面**传入纵向尺寸及 `orientation: PageOrientation.LANDSCAPE`，docx-js 会在内部交换宽高。
- **表格需同时设置两种宽度。** 在表格设置 `columnWidths`，在每个单元格设置 `width`，均使用 `WidthType.DXA`（PERCENTAGE 在 Google Docs 中会出错）。列宽之和必须等于表宽。
- **表格底纹**使用 `ShadingType.CLEAR`，不要使用会渲染为黑色的 `SOLID`。
- **列表**不要直接插入 `•`，在 `numbering` 中配置 `LevelFormat.BULLET`。
- **`ImageRun` 必须提供 `type:`**（`"png"`、`"jpg"` 等）。
- **`PageBreak` 必须放在 `Paragraph` 内。**
- **不要使用 `\n`**，用独立的 `Paragraph` 元素分段。
- **标题**需要在 `styles.default` 为用到的每级标题（`title`、`heading1`、`heading2` 等）定义样式。例如 `heading1: { run: { font: "Arial", size: 32, bold: true }, paragraph: { spacing: { before: 240, after: 120 }, keepNext: true } }`。即使有文档默认字体，每级也要分别指定字体、`before` 和 `after`（即使为 0）及 `keepNext`。内置样式未设这些值。
- **目录**使用内置 `HeadingLevel.*`。自定义标题样式必须设置 `outlineLevel` 才会出现在目录中。
- **分隔线**用段落下边框绘制，不要用表格代替。
- **点状前导符或同一行右对齐**在 `TextRun` 中使用 `PositionalTab`（`alignment: PositionalTabAlignment.RIGHT`、`leader: PositionalTabLeader.DOT`），不要用 `.` 或空格填充。

## 验证输出

写出 `.docx` 后渲染并查看。

```bash
zip -d output.docx '*/' >/dev/null || true   # drop the ZIP's folder entries: Word has refused a file that has them when opened through a cloud co-editing service
python scripts/office/soffice.py --headless --convert-to pdf output.docx
pdftoppm -jpeg -r 100 output.pdf page
ls page-*.jpg   # then Read the images
```

`pdftoppm` 将页码补零至总页数的位数（`page-01.jpg` 到 `page-12.jpg`）。

## 编辑现有文档

先转换旧式 `.doc` 文件，执行 `python scripts/office/soffice.py --headless --convert-to docx file.doc`。

```bash
python3 -c "import sys,zipfile; zipfile.ZipFile(sys.argv[1]).extractall('unpacked')" doc.docx   # not unzip, which restores symlinks — docx from external parties is untrusted
python scripts/merge_runs.py unpacked/   # coalesce fragmented runs so text is findable
# edit unpacked/word/document.xml in place — do NOT reformat or pretty-print
(cd unpacked && rm -f ../out.docx && zip -XrDy ../out.docx .)
python scripts/office/validate.py out.docx --original doc.docx   # XSD checks; --auto-repair fixes common issues
# redlining? add --author "<the name you redlined under>" to check every edit is tracked
```

Word 会因修订标识和拼写标记等将文字拆成多个 `<w:r>`，所以文档中可见的短语在 XML 中往往不是连续字符串。`merge_runs.py` 合并 `word/document.xml` 中相邻且格式相同的文本片段，保持内容和渲染不变。也能直接输入 `.docx`（`python scripts/merge_runs.py doc.docx -o merged.docx`）。

**跟踪修订。** 校验时加上 `--author "<the name you redlined under>"`（需 `--original`）。它会报告修改过却未用 `<w:ins>` 或 `<w:del>` 包裹的文字。这类遗漏很常见，在接受修订视图中看不出来。用带 `w:id`、`w:author`、`w:date` 属性的 `<w:ins>` 或 `<w:del>` 包裹文本片段。`<w:del>` 内用 `<w:delText>` 代替 `<w:t>`。删除段落标记（`<w:pPr><w:rPr><w:del w:id=".." w:author=".." w:date=".."/></w:rPr></w:pPr>`）表示合并到下一段。删除整段还要把每个文本片段放进 `<w:del>` 中。模式规定 `<w:del/>` 必须排在 rPr 的其他子元素之前。

要生成接受所有修订的干净副本，执行 `python scripts/accept_changes.py in.docx out.docx`。

接受已删除的段落标记后，该段应并入下一段，所有文本片段都删除的段落应消失。Word 会这样处理，但 `accept_changes.py` 和 `pandoc --track-changes=accept` 有时只删除文字，留下空段落。自动编号时就会看到多余的空列表项。

- `pandoc --track-changes=accept` 从不合并段落。
- `accept_changes.py`（LibreOffice）通常会正确合并，例外是被删段落后面紧跟一个空白间隔段落。

这两种视图中的空列表项可能只是显示差异。请在 XML 中核对段落删除情况。

## 批注

批注需要六个交叉关联的文件。使用辅助脚本。如果还要编辑 `document.xml`，使用目录模式省去一次解压与打包，否则直接处理 `.docx`。

```bash
# Against an already-unpacked directory (preferred when also placing markers)
python scripts/comment.py unpacked/ "Fees & expenses cap is too low"
python scripts/comment.py unpacked/ "Agreed" --parent 0

# Against a .docx directly
python scripts/comment.py contract.docx "This cap is too low" -o annotated.docx
```

脚本写入 `comments.xml`、`commentsExtended.xml`、`commentsIds.xml`、`commentsExtensible.xml`、关系和内容类型覆盖项，自动分配批注 ID。随后打印应插入 `word/document.xml` 的 `<w:commentRangeStart>`、`<w:commentRangeEnd>` 和 `<w:commentReference>` 片段。加入标记后，批注才会锚定到对应文字并显示。

## 依赖

`docx`（npm，已预装，仅在 `require('docx')` 失败时安装）、`pandoc`、LibreOffice（`soffice`）、`pdftoppm`（Poppler）。
