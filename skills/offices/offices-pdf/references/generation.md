# 生成与重排

## 目录

- [选择处理路线](#选择处理路线)
- [统一设计命令](#统一设计命令)
- [分步生成与字体](#分步生成与字体)
- [重排现有内容](#重排现有内容)
- [直接使用 ReportLab](#直接使用-reportlab)
- [验收与限制](#验收与限制)

## 选择处理路线

新建报告、提案、简历或精美封面时，先读[设计系统](design.md)，准备内容与设计参数，再生成封面、正文并合并。已有文档需要重新排版时先解析成内容块；只需保留原页并切割或合并时使用页面操作。用户提供原文时不能把重排误当作重新创作。

完整脚本保存在 `scripts/design/`：`palette.py` 生成参数，`cover.py` 生成 HTML，`render_cover.js` 渲染封面，`render_body.py` 生成正文，`merge.py` 合并和输出基础质量报告。`fill_inspect.py`、`fill_write.py` 的用法见表单处理。

## 统一设计命令

```bash
bash "$WEKNORA_SKILL_DIR/scripts/design/make.sh" check
bash "$WEKNORA_SKILL_DIR/scripts/design/make.sh" run \
  --title "季度战略回顾" --type proposal --author "战略团队" --date "2026年12月" \
  --subtitle "业务进展与下一阶段计划" --accent '#2D5F8A' \
  --content "$INPUT_CONTENT_JSON" --out "$WEKNORA_SKILL_OUTPUT_DIR/战略回顾.pdf"
```

`--abstract` 设置封面摘要，`--cover-image` 设置图片 URL 或本地路径；只选择当前环境可访问且有权使用的素材。`--accent` 覆盖强调色，`accent_lt` 自动推导浅色；`--cover-bg` 覆盖封面底色。`--content` 可选，正式交付应提供完整中文内容，不把默认占位文案当作报告。

所有脚本参数和 JSON 字段维持英文机器接口，标题、正文、图例、提示及说明采用中文。`check` 为只读依赖检查；`fix` 返回部署说明和非零状态，不安装组件；`demo` 生成中文能力示例。

## 分步生成与字体

需要字体、离线封面或图表细调时使用分步流程：

```bash
PYTHON="$WEKNORA_SKILL_DIR/.venv/bin/python"
DESIGN="$WEKNORA_SKILL_DIR/scripts/design"
"$PYTHON" "$DESIGN/palette.py" --title "年度工作报告" --type report \
  --author "项目团队" --date "2026年12月" --out "$TASK_TEMP_DIR/tokens.json"
```

修改生成的 `tokens.json` 后，再执行以下步骤。不能直接把机器接口名称译成中文。

```python
import json
from pathlib import Path
path = Path(tokens_path)
tokens = json.loads(path.read_text(encoding="utf-8"))
tokens.update({
    "gfonts_import": "",
    "font_display": "Noto Serif CJK SC",
    "font_body": "Noto Sans CJK SC",
    "font_display_rl": "STSong-Light",
    "font_body_rl": "STSong-Light",
    "font_body_b_rl": "STSong-Light",
})
path.write_text(json.dumps(tokens, ensure_ascii=False, indent=2), encoding="utf-8")
```

`STSong-Light` 是 ReportLab 的中文 CID 字体兼容路线，需在目标阅读器与部署渲染器验证。正式要求嵌入字体时，部署可供 ReportLab 加载的中文 TTF，配置 `font_paths`，例如 `{"中文常规":"/实际字体路径/regular.ttf","中文粗体":"/实际字体路径/bold.ttf"}`，再将三个 `*_rl` 字段设为这些注册名。不能假定所有 TTC 或 CFF 字体可直接作为 TTF 注册。渲染器会检查指定路径并报告注册失败。

中文内容使用默认拉丁字体时，正文渲染器切换到内置中文 CID 字体以避免直接产生方框；这不替代目标环境的字体与渲染验收。图表和流程图使用部署中可找到的中文字体；中文缺字时先修复字体，不允许交付占位图。

```bash
"$PYTHON" "$DESIGN/cover.py" --tokens "$TASK_TEMP_DIR/tokens.json" \
  --out "$TASK_TEMP_DIR/封面.html"
node "$DESIGN/render_cover.js" --input "$TASK_TEMP_DIR/封面.html" \
  --out "$TASK_TEMP_DIR/封面.pdf" --wait 1200
"$PYTHON" "$DESIGN/render_body.py" --tokens "$TASK_TEMP_DIR/tokens.json" \
  --content "$INPUT_CONTENT_JSON" --out "$TASK_TEMP_DIR/正文.pdf"
"$PYTHON" "$DESIGN/merge.py" --cover "$TASK_TEMP_DIR/封面.pdf" \
  --body "$TASK_TEMP_DIR/正文.pdf" --out "$WEKNORA_SKILL_OUTPUT_DIR/年度工作报告.pdf" \
  --title "年度工作报告"
```

`--wait` 单位为毫秒。封面尺寸为 794 × 1123 像素，按 A4 比例渲染；预备 Chromium 和系统依赖，不能在任务期间下载浏览器。

## 重排现有内容

```bash
bash "$WEKNORA_SKILL_DIR/scripts/design/make.sh" reformat \
  --input "$INPUT_MARKDOWN" --title "项目回顾" --type report \
  --out "$WEKNORA_SKILL_OUTPUT_DIR/项目回顾.pdf"

# 需要审阅解析结果时分步执行。
"$PYTHON" "$DESIGN/reformat_parse.py" --input "$INPUT_DOCUMENT" \
  --out "$TASK_TEMP_DIR/content.json"
```

输入支持 `.md`、`.txt`、`.pdf`、`.json`。Markdown 可解析标题、列表、代码、表格、引用、图片和公式；纯文本按段落与启发式标题处理；PDF 依赖文字层并用启发式恢复结构，不保留原始排版、图片与复杂表格。扫描 PDF 先走 OCR。检查解析警告与块数量，补齐信息后再生成；无内容时必须失败。

## 直接使用 ReportLab

简单文档无需设计封面时，可用同一环境中的 ReportLab。中文示例使用 CID 字体，最终仍要检查实际渲染：

```python
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.cidfonts import UnicodeCIDFont
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.pagesizes import A4
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, PageBreak, Table, TableStyle
from reportlab.lib import colors
pdfmetrics.registerFont(UnicodeCIDFont("STSong-Light"))
style = ParagraphStyle("正文", fontName="STSong-Light", fontSize=11,
    leading=17, wordWrap="CJK", spaceAfter=8)
doc = SimpleDocTemplate(output_pdf, pagesize=A4,
    leftMargin=79, rightMargin=79, topMargin=79, bottomMargin=71)
story = [Paragraph("工作报告", style), Spacer(1, 12),
    Paragraph("示例正文：水的化学式为 H<sub>2</sub>O，面积单位为 m<super>2</super>。", style)]
table = Table([["项目", "数量"], ["已完成", "12"]], repeatRows=1)
table.setStyle(TableStyle([
    ("FONTNAME", (0,0), (-1,-1), "STSong-Light"),
    ("BACKGROUND", (0,0), (-1,0), colors.HexColor("#E6EFF5")),
    ("BOTTOMPADDING", (0,0), (-1,-1), 8),
]))
story.extend([table, PageBreak(), Paragraph("下一阶段计划", style)])
doc.build(story)
```

上下标使用 `<sub>`、`<super>`，避免把字体不支持的 Unicode 上下标直接写进默认字体。底层画布适合精确定位文字、线条、形状；多页正文使用可自动分页的内容流，明确设置边距。

## 验收与限制

`merge.py` 检查封面页数和输出体积，报告仅为基础异常提示，不能代替逐页视觉验收。完成后核对封面一页、正文分页、标题和页码、图表图例、中文字体、表格跨页、引用和所有占位符。正文图号、参考文献标题等默认文案采用中文；用户自己的内容与专名保持原意。
