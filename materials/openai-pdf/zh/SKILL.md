---
name: "pdf"
description: "读取、创建或审查重视渲染效果与版式的 PDF 文件时使用。优先用 Poppler 渲染页面并目视检查，用 `reportlab`、`pdfplumber`、`pypdf` 等 Python 工具生成和提取内容。"
---

# PDF 处理

## 何时使用
- 阅读或审查对版式与视觉效果有要求的 PDF。
- 通过程序生成格式稳定的 PDF。
- 交付前检查最终渲染。

## 工作流程
1. 优先进行视觉检查。将 PDF 页面渲染为 PNG 并查看图片。
   - 有 `pdftoppm` 时优先用它。
   - 若没有，安装 Poppler，或请用户在本地检查结果。
2. 新建 PDF 使用 `reportlab`。
3. 使用 `pdfplumber`（或 `pypdf`）提取文本并快速检查。版面保真度需要另外核对。
4. 每次实质性更新后重新渲染，检查对齐、间距与可读性。

## 临时文件与交付目录
- 中间文件存放在 `tmp/pdfs/`，完成后清理。
- 在本仓库工作时，将成品写入 `output/pdf/`。
- 文件名应稳定并说明内容。

## 依赖（缺失时安装）
优先用 `uv` 管理依赖。

Python 包
```
uv pip install reportlab pdfplumber pypdf
```
若没有 `uv`
```
python3 -m pip install reportlab pdfplumber pypdf
```
系统渲染工具
```
# macOS (Homebrew)
brew install poppler

# Ubuntu/Debian
sudo apt-get install -y poppler-utils
```

如果当前环境无法安装，告诉用户缺少哪项依赖及本地安装方法。

## 环境
无需设置环境变量。

## 渲染命令
```
pdftoppm -png $INPUT_PDF $OUTPUT_PREFIX
```

## 质量要求
- 保持字体排版、间距、边距和章节层级一致。
- 防止文字被裁切、元素重叠、表格破损、黑方块和无法辨认的字符。
- 图表、表格与图片须清晰、对齐、标注明确。
- 仅用 ASCII 连字符，避免 U+2011（不换行连字符）及其他 Unicode 破折号。
- 引文和参考资料应便于人阅读，不能留下工具标记或占位字符串。

## 最终检查
- 最新一次 PNG 检查确认没有视觉或格式缺陷后才能交付。
- 确认页眉、页脚、页码和章节过渡排版妥当。
- 整理中间文件，或在最终确认后删除。
