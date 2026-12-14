---
name: offices-pdf
description: "统一处理 PDF 的读取、文字与表格提取、按页切割、抽页与重排、合并、旋转、裁边、水印、加密、表单填写、报告与封面生成、文档重排和逐页视觉检查。用户提到 PDF、拆分、合并、填写 PDF、制作报告、修复排版、检查分页或准备扫描件识别时使用。只按当前任务加载对应中文参考资料。"
---

# PDF 文档处理

本类别只有这一个技能入口。基础操作、设计生成、表单处理和视觉检查共享本目录的依赖与脚本，按任务逐层加载，不再按来源选择多个技能。

## 执行约定

1. 在本技能的终端环境中执行；首次操作先读[运行环境](references/runtime.md)。
2. 从实际附件路径读取输入；`WEKNORA_SKILL_DIR` 指向本技能，`WEKNORA_SKILL_OUTPUT_DIR` 指向本次交付目录。保留源文件，使用新的输出路径。
3. 安装阶段准备依赖、中文字体、浏览器和系统工具。用户文档任务中禁止执行安装或下载修复。
4. 先核对页数、加密、表单和输入类型，再选择下表中最少的参考资料。涉及文本与扫描混排时逐页判断，不能把少量文本当作全篇可读。
5. 修改后重新打开输出，核对页数、字段或内容，并按[视觉检查](references/visual-review.md)检查实际渲染。说明检查覆盖页码和未完成事项。

## 按需加载

| 当前任务 | 需要读取 | 执行入口 |
|---|---|---|
| 页数、整篇拆分、抽页、重排、合并 | [页面操作](references/page-operations.md) | `scripts/page_ops.py` |
| 文字、表格、图片、元数据、扫描件准备 | [提取与转换](references/extraction.md) | `pdfplumber`、Poppler、`scripts/convert_pdf_to_images.py` |
| 可填写表单、普通表格坐标填写 | [表单处理](references/forms.md) | 字段检查与填写脚本；`scripts/design/fill_inspect.py`、`fill_write.py` |
| 新建报告、封面、简历、论文、文档重排 | [生成与重排](references/generation.md)，再读[设计系统](references/design.md) | `scripts/design/make.sh` |
| 自定义字体、复杂内容块、图表、公式、流程图 | [内容块接口](references/content-schema.md) | `scripts/design/render_body.py` |
| 旋转、裁边、水印、加密、修复、优化或 JavaScript 接口 | [高级操作](references/advanced.md) | `pypdf`、`qpdf`、`pdf-lib`、`pdfjs-dist` |
| 最终质量检查或定位布局问题 | [视觉检查](references/visual-review.md) | 逐页渲染和图片核对 |

## 最小执行示例

```bash
PYTHON="$WEKNORA_SKILL_DIR/.venv/bin/python"
mkdir -p "$WEKNORA_SKILL_OUTPUT_DIR"

# 查看源文件摘要、页数、加密与表单标记。
"$PYTHON" "$WEKNORA_SKILL_DIR/scripts/page_ops.py" info "$INPUT_PDF"

# 完整拆分，每份25页；输出目录必须尚不存在。
"$PYTHON" "$WEKNORA_SKILL_DIR/scripts/page_ops.py" split "$INPUT_PDF" \
  --every 25 --output-dir "$WEKNORA_SKILL_OUTPUT_DIR/分卷"

# 渲染指定范围，每次只加载一页，保留源页码。
"$PYTHON" "$WEKNORA_SKILL_DIR/scripts/convert_pdf_to_images.py" \
  "$INPUT_PDF" "$WEKNORA_SKILL_OUTPUT_DIR/页面预览" --first-page 1 --last-page 5
```

## 必须保留的限制

- `page_ops.py` 页码从 1 开始；`split` 必须恰好覆盖所有页，部分抽取或重排使用 `select`。拆分清单记录原文 SHA256 和页码映射。
- 页面变换拒绝含 AcroForm、XFA 或签名字段的文档；改走表单流程。书签、标签、附件、签名与 PDF/A 状态不承诺保留，解密后输出默认不加密。
- 表单先检查字段或坐标，再验证再写入；失败时不得交付部分填写的文件。签名、动态 XFA 和复杂表单需明确验证支持范围。
- 重排会重建版式，PDF 文本解析不能恢复原始表格、图片与阅读顺序；无损切割与合并使用页面操作。
- 原生文字提取不能替代视觉检查；长文档分批检查，抽样结果必须注明抽样范围。
- 扫描识别的完整流程统一调用 `offices-ocr` 类别；本技能只负责页面选择、渲染、输入准备与结果验收，不能假设另一技能与本包同目录。
