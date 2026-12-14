# 新建工作簿

目录：结构规划、普通表格、XML 模板、多工作表、共享字符串、公式模式、验收。

## 结构规划

先确定工作表名称与顺序、标题和数据区、输入区、公式区、总计行、单位、样式、跨表引用和来源。用户要求可更新模型时，派生值必须保留为公式；原始输入和假设才写固定值。

新建给人填写的模板，提供简短填表说明与一行合理示例；示例行不得混入真实数据统计。编辑已有文件不添加示例行。将税率、增长率、折现率等假设集中到有标签的输入格，通过绝对引用使用。

## 普通新文件：使用 openpyxl

```python
from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill

book = Workbook()
sheet = book.active
sheet.title = "预算"
sheet.append(["项目", "数量", "单价（元）", "金额（元）"])
sheet.append(["办公用品", 10, 25, "=B2*C2"])
sheet.append(["合计", None, None, "=SUM(D2:D2)"])
sheet.freeze_panes = "B2"
sheet.column_dimensions["A"].width = 24
for row in sheet:
    for cell in row:
        cell.font = Font(name="Arial", size=11)
for row_number in (2, 3):
    sheet[f"D{row_number}"].number_format = '#,##0.00;(#,##0.00);"-"'
for cell in sheet[1]:
    cell.font = Font(name="Arial", size=11, bold=True)
book.save(output_path)
```

用户指定中文字体时先确认运行环境可用；否则选择能完整显示中文的字体并保持一致。新增公式逐格设置数值、日期或百分比格式。合并区域只写左上角锚点。保存后公式没有可靠缓存，应按公式参考实际重算。

使用图表时设置 `roundedCorners=False`，图例与各标题的 `overlay=False`；带坐标轴的图表设置两轴 `delete=False`。`DateAxis` 场景核对 `chart.y_axis.crossAx=500`。饼图和圆环图没有普通坐标轴，不套用轴设置。生成后检查真实渲染是否遮挡标题、图例或数据。

## 精细结构：复制 XML 模板

```bash
cp -R "$WEKNORA_SKILL_DIR/templates/minimal_xlsx" "$XLSX_WORK"
```

模板已有根关系、内容类型、工作簿关系、样式、共享字符串及一张空工作表。不得只复制可见文件而遗漏 `_rels/.rels`。用 XML 工具修改复制后的部件，最终打包。

最小模板预留 13 个样式索引，详见格式参考。新建简单表可复用；用户原件的索引含义须重新读取，不能套用模板索引。

## 多工作表必须同步四处

| 部件 | 新增内容 |
|---|---|
| `xl/workbook.xml` | `<sheet name="汇总" sheetId="2" r:id="rId4"/>` |
| `xl/_rels/workbook.xml.rels` | 对应 `Id="rId4"` 与 `Target="worksheets/sheet2.xml"` 的工作表关系 |
| `[Content_Types].xml` | `/xl/worksheets/sheet2.xml` 的工作表类型声明 |
| `xl/worksheets/sheet2.xml` | 实际工作表 XML 文件 |

模板的 `rId1` 已用于第一张工作表，`rId2`、`rId3` 用于样式和共享字符串，因此新增工作表从未占用的 `rId4` 起。原工作簿须先扫描已有关系，不假定编号空闲。

工作表名称最长 31 字符，不含 `/ \\ ? * [ ] :`；名称必须唯一。XML 属性中的 `&` 写成 `&amp;`。公式里用带单引号的工作表引用，例如 `'销售 明细'!B2`；名称本身包含单引号时，公式内需写成两个单引号。

## 文本与共享字符串

```xml
<sst xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"
     count="2" uniqueCount="2">
  <si><t>项目</t></si>
  <si><t>收入</t></si>
</sst>
```

单元格 `<c r="A1" t="s"><v>0</v></c>` 指向第 0 个 `<si>`。`uniqueCount` 是字符串项数；`count` 是全工作簿共享字符串引用次数，不能总是把两者设成同一个数。已有索引不能重排或删除。

```bash
"$XLSX_PYTHON" "$XLSX_SCRIPTS/shared_strings_builder.py" --file "$TEXT_LIST" > "$XLSX_WORK/xl/sharedStrings.xml"
```

生成后按实际引用次数核对 `count`。少量新增文本可使用 `t="inlineStr"` 与 `<is><t>中文文本</t></is>`，无须为纯内联字符串另建共享字符串表。保留前后空格时加 `xml:space="preserve"`。XML 中的 `&`、`<` 等使用合法转义。

## 公式与单元格示例

```xml
<row r="2">
  <c r="A2" t="inlineStr"><is><t>收入</t></is></c>
  <c r="B2" s="5"><v>1000000</v></c>
  <c r="C2" s="7"><v>0.08</v></c>
  <c r="D2" s="6"><f>B2*(1+$C$2)</f></c>
</row>
```

XML 的 `<f>` 不写开头 `=`；`openpyxl` 单元格值则需要 `=`。新增或修改公式时删除旧 `<v>`，实际重算后再获得缓存。

| 计算目标 | XML 公式正文 |
|---|---|
| 小计 | `SUM(B2:B9)` |
| 毛利 | `B2-B3` |
| 利润率 | `IF(B2=0,0,B4/B2)`，默认值须符合业务口径 |
| 增长率 | `IF(B2=0,0,C2/B2-1)` |
| 跨表引用 | `'假设'!$B$2` |
| 查找 | `INDEX('映射'!$B$2:$B$100,MATCH(A2,'映射'!$A$2:$A$100,0))` |
| 部门汇总 | `SUM('研发'!B2,'销售'!B2,'运营'!B2)` |

重复公式可逐格生成；如使用共享公式，主格写 `<f t="shared" si="0" ref="D2:D100">B2*C2</f>`，其余格写 `<f t="shared" si="0"/>`。保证主格存在、组号唯一、范围完整；静态计数只统计主公式，不能当作实际计算格数。

## 打包与验收

```bash
"$XLSX_PYTHON" "$XLSX_SCRIPTS/xlsx_pack.py" "$XLSX_WORK" "$OUTPUT_XLSX"
"$XLSX_PYTHON" "$XLSX_SCRIPTS/formula_check.py" "$OUTPUT_XLSX" --report
```

打包只检查 XML 可解析与基本包入口，不能证明所有 OOXML 关系或公式正确。核对共享字符串引用、样式索引、四处工作表声明、数据类型、公式与数字格式，再按公式参考重算。先写 2—3 个代表性公式验证逻辑后，再扩展整片区域。
