# 创建与排版

## 选择工具

新建 DOCX 优先使用本包安装的 Node 库 `docx`；简单段落、表格和样式也可使用
`python-docx`。已有文档的复杂结构编辑按[读取与编辑](edit.md)处理。
Node 库不提供任意已有 DOCX 的完整编辑能力。DOTX 模板要保持正确的模板内容类型，
不能仅修改文件扩展名冒充模板。

## 容易影响成品的设置

- 明确设置纸张、边距、页眉页脚。库的默认页面为 A4；若使用美式信纸，DXA 尺寸为 `12240 × 15840`，每英寸为 `1440` DXA。
- 横向页面传入纵向尺寸，再设置 `PageOrientation.LANDSCAPE`，避免重复交换宽高。
- 表格同时设置表格的 `columnWidths` 与每个单元格的 `width`，都使用 `WidthType.DXA`；列宽之和必须等于表格宽度。百分比宽度在不同阅读器中可能出现偏差。
- 表格底色使用 `ShadingType.CLEAR`；误用 `SOLID` 可能显示为黑色。
- 列表通过 `numbering` 和 `LevelFormat.BULLET` 定义，不能把圆点字符当作正式列表。
- `ImageRun` 必须提供 `type`，例如 `png` 或 `jpg`；检查图片比例、清晰度与替代文字。
- `PageBreak` 必须放在 `Paragraph` 内。段落间换行使用独立的 `Paragraph`，不要以 `\n` 代替段落结构。
- 每级标题都设置字体、字号、段前段后距和 `keepNext`，避免只配置正文默认字体。
- 自动目录使用内置 `HeadingLevel.*`；自定义标题样式需要设置 `outlineLevel`。
- 分隔线使用段落底边框，不用空表格模拟。
- 同行右对齐或点引导线使用 `PositionalTab`，设置 `PositionalTabAlignment.RIGHT` 与 `PositionalTabLeader.DOT`，不要堆叠空格或句点。

## 中文文档

先检查部署环境的中文字体，再选择与交付环境一致的字体。中文标题、正文、表格与页码
分别设置样式；需要中西文混排时检查字体替换。不要把某个字体名写入文件就视作已安装字体。
金额、日期、条款编号和单位在生成后与源材料逐项核对。

完成后执行[转换与验收](verify.md)，尤其检查跨页表格、孤立标题、图片裁切及目录页码。
