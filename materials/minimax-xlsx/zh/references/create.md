# 从剪切中构建新 xlsx

创建新的生产质量 xlsx 使用此选项的文件 XML 办法。 NEVER 使用 openpyxl 写作。 NEVER 硬码 Python- 计算值——每个衍生数字必须是活的 Excel 公式键。

---

## 何时使用此路径

用户需要时使用此文档 :
- 一个全新的 Excel 文件，不 已经存在
- 生成的报告、财务模式或数据表
- 任何“ 创建 / 构建 / 生成 / make” 请求

如果用户提供现有文件进行修改，则切换到`edit.md`.

---

## 不可谈判规则

在接触任何文件之前，将这四项规则内部化:

1. **公式首发**:每个计算值(`SUM`,增长率，比率，小计等)
   MUST 被写成 `<f>SUM(B2:B9)</f>`,而不是硬编码的 `<v>5000</v>` 。 硬编码
   当源数据发生变化时，数字会停止。只有原始输入和假设参数
   可能是硬编码值。

2. **无 openpyxl 用于写入**:整个文件都是通过直接编辑XML构建的。 Python
   只允许阅读/分析( `pandas.read_excel()`) 和运行帮助器
   脚本(`xlsx_pack.py`,`formula_check.py`).

3. **样式编码含义**: 蓝色字体 = 用户输入/假设。 黑色字体 = 公式
   结果。绿色字体 = 交叉表格引用。全色系统请参见 `format.md`
   和样式索引表。

4. **交付前的验证**: 运行 `formula_check.py` 并修正所有错误
   将文件交给用户。

---

## 完整创建工作流程

### 步骤 1 — 写入前的计划

在触摸任何 XML 之前，在纸张上定义完整的结构 :

- **工作表**:名称、顺序、目的(例如假设/模型/摘要)
- **每个工作表的布局**: 哪些行是标题、输入、公式、总计
- **字符串目录**: 收集你在 sharedStrings 中需要的所有文本标签
- **样式选择**: 每一列所需数字格式(货币、%、整数、年份)
- **交叉工作表链接**: 哪一个工作表从其他工作表提取数据

这一规划步骤防止了在sharedStrings中途增加字符串并重算所有指数的昂贵周期。

---

### 步骤 2 — 复制最小模板

```bash
cp -r SKILL_DIR/templates/minimal_xlsx/ /tmp/xlsx_work/
```

模板给出了一个完整，有效的7 - 文件 xlsx骨架:

```
/tmp/xlsx_work/
├── [Content_Types].xml        ← MIME type registry
├── _rels/
│   └── .rels                  ← root relationship (points to workbook.xml)
└── xl/
    ├── workbook.xml            ← sheet list and calc settings
    ├── styles.xml              ← 13 pre-built financial style slots
    ├── sharedStrings.xml       ← text string table (starts empty)
    ├── _rels/
    │   └── workbook.xml.rels  ← maps rId → file paths
    └── worksheets/
        └── sheet1.xml          ← one empty sheet
```

复制后，重命名工作表并添加内容。 不要从零开始创建文件——总是从模板开始。

---

### 步骤 3 — 配置工作表结构

#### 单张工作簿

模板已经有一个工作表名为“ Sheet1 ”。只需更改 `name` 属性在 `xl/workbook.xml`:

```xml
<sheets>
  <sheet name="Revenue Model" sheetId="1" r:id="rId1"/>
</sheets>
```

其他文件不需要更改单表工作簿 。

#### 多面板工作簿

四个文件必须同步。 按此顺序工作 :

**IMPORTANT — rId 碰撞规则**: 在模板的`workbook.xml.rels`中，IDs
`rId1`,`rId2`,和`rId3`已经拍摄:
- `rId1` → `worksheets/sheet1.xml`
- `rId2` → `styles.xml`
- `rId3` → `sharedStrings.xml`

新的工作表条目 MUST从 `rId4` 开始，向上计数。

**文件 1 of 4 - `xl/workbook.xml`** (表单) :

```xml
<sheets>
  <sheet name="Assumptions" sheetId="1" r:id="rId1"/>
  <sheet name="Model"       sheetId="2" r:id="rId4"/>
  <sheet name="Summary"     sheetId="3" r:id="rId5"/>
</sheets>
```

工作表名称中的特殊字符 :
- `&` → `&amp;` in XML : `<sheet name="P&amp;L" .../>`
- 最大 31 字符
- 禁止使用: `/ \ ? * [ ] :`
- 有空格的工作表名称在公式引用中需要单引号: `'Q1 Data'!B5`

**文件 2 of 4 - `xl/_rels/workbook.xml.rels`** (ID – 文件映射) :

```xml
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1"
    Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet"
    Target="worksheets/sheet1.xml"/>
  <Relationship Id="rId2"
    Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles"
    Target="styles.xml"/>
  <Relationship Id="rId3"
    Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/sharedStrings"
    Target="sharedStrings.xml"/>
  <Relationship Id="rId4"
    Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet"
    Target="worksheets/sheet2.xml"/>
  <Relationship Id="rId5"
    Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet"
    Target="worksheets/sheet3.xml"/>
</Relationships>
```

**文件 3 of 4 - `[Content_Types].xml`** (MIME类声明):

```xml
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml"  ContentType="application/xml"/>
  <Override PartName="/xl/workbook.xml"
    ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>
  <Override PartName="/xl/worksheets/sheet1.xml"
    ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>
  <Override PartName="/xl/worksheets/sheet2.xml"
    ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>
  <Override PartName="/xl/worksheets/sheet3.xml"
    ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>
  <Override PartName="/xl/styles.xml"
    ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>
  <Override PartName="/xl/sharedStrings.xml"
    ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sharedStrings+xml"/>
</Types>
```

**4的文件 4 — 创建新的工作表 XML 文件**

复制 `sheet1.xml` 到 `sheet2.xml` 和 `sheet3.xml`, 然后清除 `<sheetData>` 的内容 :

```xml
<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<worksheet
  xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"
  xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  <sheetViews>
    <sheetView workbookViewId="0"/>
  </sheetViews>
  <sheetFormatPr defaultRowHeight="15" x14ac:dyDescent="0.25"
    xmlns:x14ac="http://schemas.microsoft.com/office/spreadsheetml/2009/9/ac"/>
  <sheetData>
    <!-- Data rows go here -->
  </sheetData>
  <pageMargins left="0.7" right="0.7" top="0.75" bottom="0.75" header="0.3" footer="0.3"/>
</worksheet>
```

**同步核对表** ——每次增加一张工作表，验证全部四张一致: 1：

| 检查 | 核实什么 |
|-------|---------------|
| `workbook.xml` | 新建 `<sheet name="..." sheetId="N" r:id="rIdX"/>` 存在 |
| `workbook.xml.rels` | 新建 `<Relationship Id="rIdX" ... Target="worksheets/sheetN.xml"/>` 存在 |
| `[Content_Types].xml` | 新建 `<Override PartName="/xl/worksheets/sheetN.xml" .../>` 存在 |
| 文件系统 | `xl/worksheets/sheetN.xml` 文件实际存在 |

---

### 步骤 4 — 流行 sharedStrings

所有文本值(标题、行标签、类别名称、用户将读取的任何字符串)都必须以 `xl/sharedStrings.xml` 存储。单元格以 0 索引来引用它们。

**建议的工作流程**: 收集你需要的 ALL 文本，写完整表一次，
然后在写工作表 XML 时填入索引。这避免了在中途重新计算索引。

```xml
<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<sst xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"
     count="10" uniqueCount="10">
  <si><t>Item</t></si>                  <!-- index 0 -->
  <si><t>FY2023A</t></si>               <!-- index 1 -->
  <si><t>FY2024E</t></si>               <!-- index 2 -->
  <si><t>FY2025E</t></si>               <!-- index 3 -->
  <si><t>YoY Growth</t></si>            <!-- index 4 -->
  <si><t>Revenue</t></si>               <!-- index 5 -->
  <si><t>Cost of Goods Sold</t></si>    <!-- index 6 -->
  <si><t>Gross Profit</t></si>          <!-- index 7 -->
  <si><t>EBITDA</t></si>                <!-- index 8 -->
  <si><t>Net Income</t></si>            <!-- index 9 -->
</sst>
```

**属性规则**:
- `uniqueCount` = `<si>` 元素的数量(表格中唯一的字符串)
- `count` = 整个工作簿中字符串的单元格引用总数
  (如果"Revenue"出现在3工作表中，则计数为`uniqueCount + 2`)
- 对于每个字符串一次出现的新文件，`count == uniqueCount`
- 两种属性MUST都准确——一些Excel版本错误的值触发警告

**特殊字符逃逸**:

```xml
<si><t>R&amp;D Expenses</t></si>          <!-- & must be &amp; -->
<si><t>Revenue &lt; Target</t></si>        <!-- < must be &lt; -->
<si><t xml:space="preserve">  (note)  </t></si>  <!-- preserve leading/trailing spaces -->
```

**帮助脚本**: 使用 `shared_strings_builder.py` 生成完整
`sharedStrings.xml` 从简单的字符串列表中 :

```bash
python3 SKILL_DIR/scripts/shared_strings_builder.py \
  "Item" "FY2024" "FY2025" "Revenue" "Gross Profit" \
  > /tmp/xlsx_work/xl/sharedStrings.xml
```

或从列出每行一个字符串的文件交互:

```bash
python3 SKILL_DIR/scripts/shared_strings_builder.py --file strings.txt \
  > /tmp/xlsx_work/xl/sharedStrings.xml
```

---

### 步骤 5 — 写入工作表数据

编辑每个 `xl/worksheets/sheetN.xml`。用行和单元格替换空的 `<sheetData>` 。

#### 单元格 XML 解剖学

```
<c r="B5" t="s" s="4">
      ↑     ↑    ↑
   address  type  style index (from cellXfs in styles.xml)

  <v>3</v>
     ↑
  value (for t="s": sharedStrings index; for numbers: the number itself)
```

#### 数据类型参考

| 数据 | `t` 位点 | XML 示例 | 注意事项 |
|------|---------|-------------|-------|
| 共享字符串( 文本) | `s` | `<c r="A1" t="s" s="4"><v>0</v></c>` | `<v>`=sharedStrings指数 |
| 数目 | 省略 | `<c r="B2" s="5"><v>1000000</v></c>` | 默认类型，`t` 省略 |
| 百分比(按小数计算) | 省略 | `<c r="C2" s="7"><v>0.125</v></c>` | 12.5% 存储为 0.125 |
| 布尔 | `b` | `<c r="D1" t="b"><v>1</v></c>` | 1=TRUE, 0=FALSE |
| 公式 | 省略 | `<c r="B4" s="2"><f>SUM(B2:B3)</f><v></v></c>` | `<v>` 空闲 |
| 交叉工作表公式 | 省略 | `<c r="C1" s="3"><f>Assumptions!B2</f><v></v></c>` | 使用s=3(绿色) |

#### 完整工作表数据示例

```xml
<cols>
  <col min="1" max="1" width="26" customWidth="1"/>   <!-- A: label column -->
  <col min="2" max="5" width="14" customWidth="1"/>   <!-- B-E: data columns -->
</cols>
<sheetData>

  <!-- Row 1: headers (style 4 = bold header) -->
  <row r="1" ht="18" customHeight="1">
    <c r="A1" t="s" s="4"><v>0</v></c>   <!-- "Item" -->
    <c r="B1" t="s" s="4"><v>1</v></c>   <!-- "FY2023A" -->
    <c r="C1" t="s" s="4"><v>2</v></c>   <!-- "FY2024E" -->
    <c r="D1" t="s" s="4"><v>3</v></c>   <!-- "FY2025E" -->
    <c r="E1" t="s" s="4"><v>4</v></c>   <!-- "YoY Growth" -->
  </row>

  <!-- Row 2: Revenue — actual value (input) + formula (computed) -->
  <row r="2">
    <c r="A2" t="s" s="1"><v>5</v></c>    <!-- "Revenue", blue input label -->
    <c r="B2" s="5"><v>85000000</v></c>   <!-- FY2023A actual: $85M, currency input -->
    <c r="C2" s="6"><f>B2*(1+Assumptions!C3)</f><v></v></c>   <!-- formula, currency -->
    <c r="D2" s="6"><f>C2*(1+Assumptions!D3)</f><v></v></c>
    <c r="E2" s="8"><f>D2/C2-1</f><v></v></c>   <!-- YoY growth, percentage formula -->
  </row>

  <!-- Row 3: Gross Profit -->
  <row r="3">
    <c r="A3" t="s" s="2"><v>7</v></c>    <!-- "Gross Profit", black formula label -->
    <c r="B3" s="6"><f>B2*Assumptions!B4</f><v></v></c>
    <c r="C3" s="6"><f>C2*Assumptions!C4</f><v></v></c>
    <c r="D3" s="6"><f>D2*Assumptions!D4</f><v></v></c>
    <c r="E3" s="8"><f>D3/C3-1</f><v></v></c>
  </row>

  <!-- Row 5: SUM total row -->
  <row r="5">
    <c r="A5" t="s" s="4"><v>8</v></c>    <!-- "EBITDA" -->
    <c r="B5" s="6"><f>SUM(B2:B4)</f><v></v></c>
    <c r="C5" s="6"><f>SUM(C2:C4)</f><v></v></c>
    <c r="D5" s="6"><f>SUM(D2:D4)</f><v></v></c>
    <c r="E5" s="8"><f>D5/C5-1</f><v></v></c>
  </row>

</sheetData>
```

#### 列宽和冻结

列宽度走 **在此之前** `<sheetData>`,冷冻窗帘进入`<sheetView>`内部:

```xml
<!-- Inside <sheetViews><sheetView ...> — freeze the header row -->
<pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/>

<!-- Before <sheetData> — set column widths -->
<cols>
  <col min="1" max="1" width="28" customWidth="1"/>
  <col min="2" max="8" width="14" customWidth="1"/>
</cols>
```

---

### 步骤 6 - 应用样式

模板的`xl/styles.xml`有13预建的语义风格槽(indices 0 – 12).
**读 `format.md` ,用于完整样式索引表，颜色系统，以及如何添加新样式。**

常见时段的速查表 :

| `s` | 作用 | 示例 |
|-----|------|---------|
| 4 | 页眉( 粗体) | 列/行标题 |
| 5 / 6 | 货币投入(蓝色)/公式(黑色) | `$#,##0` |
| 7 / 8 | 投入/公式百分比 | `0.0%` |
| 11 | 年份( 无逗号) | 2024 不是2,024,而是说 |

设计原理: 蓝色 = 人设置此，黑色 = Excel 计算此，绿色 = 交叉表 。

如果你需要在 13 预建的插槽中不需要样式，请遵循 `format.md` 节3.2 中仅附加的程序。

---

### 步骤 7 — 公式烹饪本

#### XML 公式语法提醒

XML中的公式有: **无线索 `=`**:

```xml
<!-- Excel UI: =SUM(B2:B9)   →   XML: -->
<c r="B10" s="6"><f>SUM(B2:B9)</f><v></v></c>
```

#### 基本合计数

```xml
<c r="B10" s="6"><f>SUM(B2:B9)</f><v></v></c>
<c r="B11" s="6"><f>AVERAGE(B2:B9)</f><v></v></c>
<c r="B12" s="10"><f>COUNT(B2:B9)</f><v></v></c>
<c r="B13" s="10"><f>COUNTA(A2:A100)</f><v></v></c>
<c r="B14" s="6"><f>MAX(B2:B9)</f><v></v></c>
<c r="B15" s="6"><f>MIN(B2:B9)</f><v></v></c>
```

#### 财务计算

```xml
<!-- YoY growth rate: current / prior - 1 -->
<c r="E5" s="8"><f>D5/C5-1</f><v></v></c>

<!-- Gross profit: revenue × gross margin -->
<c r="B6" s="6"><f>B4*B3</f><v></v></c>

<!-- EBITDA margin: EBITDA / Revenue -->
<c r="B9" s="8"><f>B8/B4</f><v></v></c>

<!-- Suppress #DIV/0! when denominator may be zero -->
<c r="E5" s="8"><f>IF(C5=0,0,D5/C5-1)</f><v></v></c>

<!-- NPV and IRR (cash flows in B2:B7, discount rate in B1) -->
<c r="C1" s="6"><f>NPV(B1,B3:B7)+B2</f><v></v></c>
<c r="C2" s="8"><f>IRR(B2:B7)</f><v></v></c>
```

#### 双盖参考文献

```xml
<!-- No spaces in name: no quotes needed -->
<c r="B3" s="3"><f>Assumptions!B5</f><v></v></c>

<!-- Space in sheet name: single quotes required -->
<c r="B3" s="3"><f>'Q1 Data'!B5</f><v></v></c>

<!-- Ampersand in sheet name (XML-escaped in workbook.xml, but in formula: literal &) -->
<c r="B3" s="3"><f>'R&amp;D'!B5</f><v></v></c>

<!-- Cross-sheet range: SUM of a range in another sheet -->
<c r="B10" s="6"><f>SUM(Data!C2:C1000)</f><v></v></c>

<!-- 3D reference: sum same cell across multiple sheets -->
<c r="B5" s="6"><f>SUM(Jan:Dec!B5)</f><v></v></c>
```

交叉工作表公式单元格应当使用`s="3"`(绿色)表示数据来源。

#### 共享公式( 相同的模式在列下重复)

当许多连续的单元格共享相同的公式结构，只有行数变化时，使用共享的公式来保持XML紧凑:

```xml
<!-- D2: defines the shared group (si="0", ref="D2:D11") -->
<c r="D2" s="8"><f t="shared" ref="D2:D11" si="0">C2/B2-1</f><v></v></c>

<!-- D3 through D11: reference the same group, no formula text needed -->
<c r="D3" s="8"><f t="shared" si="0"/><v></v></c>
<c r="D4" s="8"><f t="shared" si="0"/><v></v></c>
<c r="D5" s="8"><f t="shared" si="0"/><v></v></c>
<c r="D6" s="8"><f t="shared" si="0"/><v></v></c>
<c r="D7" s="8"><f t="shared" si="0"/><v></v></c>
<c r="D8" s="8"><f t="shared" si="0"/><v></v></c>
<c r="D9" s="8"><f t="shared" si="0"/><v></v></c>
<c r="D10" s="8"><f t="shared" si="0"/><v></v></c>
<c r="D11" s="8"><f t="shared" si="0"/><v></v></c>
```

Excel自动调整相对引用(D3计算`C3/B3-1`等).
如果有多个共享公式组，则指定顺序的`si`值(0,1,2,...).

#### 绝对参考文献

```xml
<!-- $B$2 locks to that cell when the formula is copied -->
<c r="C5" s="8"><f>B5/$B$2</f><v></v></c>
```

`$`字符不需要XML逃跑——按字面写。

#### 查找公式

```xml
<!-- VLOOKUP: exact match (last arg 0) -->
<c r="C5" s="6"><f>VLOOKUP(A5,Assumptions!A:C,2,0)</f><v></v></c>

<!-- INDEX/MATCH: more flexible -->
<c r="C5" s="6"><f>INDEX(B:B,MATCH(A5,A:A,0))</f><v></v></c>

<!-- XLOOKUP (Excel 2019+) -->
<c r="C5" s="6"><f>XLOOKUP(A5,A:A,B:B)</f><v></v></c>
```

---

### 步骤 8 - 包和验证

**包装**:

```bash
python3 SKILL_DIR/scripts/xlsx_pack.py /tmp/xlsx_work/ /path/to/output.xlsx
```

`xlsx_pack.py`将:
1. 检查 `[Content_Types].xml` 是否存在于根位
2. 解析每个 `.xml` 和 `.rels` 文件，以求其造型良好 —— 如果失败，则中止
3. 以正确的压缩创建 ZIP 归档

**校验**:

```bash
python3 SKILL_DIR/scripts/formula_check.py /path/to/output.xlsx
```

`formula_check.py`将:
1. 扫描每个单元格的 `<c t="e">` 项( 刻度错误值) — 所有 7 错误类型
2. 从每个 `<f>` 公式中提取工作表名称引用
3. 校验每个引用的工作表以 `workbook.xml` 存在

处理所有报告的错误，退出代码 0 = 安全交付 。

---

## 交付前核对表

在将文件交给用户之前先通过此列表 :

- [ ] `formula_check.py` 报告 0 错误
- [ ]每个计算出来的单元格都有 `<f>` —— 不仅仅是 `<v>` 和数字
- [ ] `sharedStrings.xml` `count` 和 `uniqueCount` 匹配实际的 `<si>` 计数
- [ ] 每个单元格 `s` 属性值在 `0` 到 `cellXfs count - 1` 之间
- [ ] `workbook.xml` 中的每个工作表都有对应的 `workbook.xml.rels` 条目
- [ ] 每个 `worksheets/sheetN.xml` 文件都有匹配的 `<Override>` 的 `[Content_Types].xml`
- [ ] 年份栏使用 `s="11"`(格式 `0`, 无千分隔符)
- [ ] 交叉工作表参考公式使用 `s="3"`(绿色字体)
- [ ]假定输入使用 `s="1"` 或 `s="5"` 或 `s="7"`(蓝色字体)

---

## 常见的错误和纠正

| 错误 | 症状 | 修复 |
|---------|---------|-----|
| 公式领先于 `=` | 单元格将 `=SUM(...)` 显示为文本 | 从 `<f>` 内容中删除 `=` |
| 未更新的 sharedStrings `count` | Excel 警告或空白单元格 | 计算 `<si>` 元素，更新 `count` 和 `uniqueCount` |
| 样式索引超出范围 | 文件腐败 / Excel 修复 | 确保 `s` < `cellXfs count`; 需要时附加新的 `<xf>` |
| 新建工作表 rId 与样式/ sharedStrings rId 冲突 | 缺少工作表或样式 | 新工作表使用 rId4, rId5, ... (rId1- 3 保留在模板中) |
| 工作表名称在 XML 中有 `&` 未脱逃 | XML 解析错误 | 在 `workbook.xml` 名称属性中使用 `&amp;` |
| 交叉表对工作表的空格，没有引用 | `#REF!` 错误 | 单引文中的包装页名称: `'Sheet Name'!B5` |
| 对照已不存在的表格的交叉表格 | `#REF!` 错误 | 检查 `workbook.xml` 工作表列表对公式 |
| 以文字存储的数字 (`t="s"`) | 左联，不能总和 | 从数字单元格中删除 `t` 属性 |
| 以 `2,024` 显示的年份 | 可读性问题 | 使用`s="11"`(numFmtId=1,格式为`0`) |
| 硬编码的 Python 结果而不是公式 | "死亡表"——不会更新 | 将 `<v>N</v>` 替换为 `<f>formula</f><v></v>` |

---

## 列字母引用

| 科尔# | 信件 | 科尔# | 信件 | 科尔# | 信件 |
|-------|--------|-------|--------|-------|--------|
| 1 | A | 26 | Z | 27 | AA |
| 28 | AB | 52 | AZ | 53 | BA |
| 54 | BB | 78 | BZ | 79 | CA |

Python 转换( 在程序构建公式时使用) :

```python
def col_letter(n: int) -> str:
    """Convert 1-based column number to Excel letter (A, B, ..., Z, AA, AB, ...)."""
    result = ""
    while n > 0:
        n, rem = divmod(n - 1, 26)
        result = chr(65 + rem) + result
    return result

def col_number(s: str) -> int:
    """Convert Excel column letter to 1-based number."""
    n = 0
    for c in s.upper():
        n = n * 26 + (ord(c) - 64)
    return n
```

---

## 典型的情景

### 设想A——三年金融模式(单一表)

布局:行1 - 12 =假设(蓝色输入)/行14 - 30 =模型(黑色公式).

```xml
<!-- sharedStrings.xml (excerpt) -->
<sst count="8" uniqueCount="8">
  <si><t>Metric</t></si>           <!-- 0 -->
  <si><t>FY2023A</t></si>          <!-- 1 -->
  <si><t>FY2024E</t></si>          <!-- 2 -->
  <si><t>FY2025E</t></si>          <!-- 3 -->
  <si><t>Revenue Growth</t></si>   <!-- 4 -->
  <si><t>Gross Margin</t></si>     <!-- 5 -->
  <si><t>Revenue</t></si>          <!-- 6 -->
  <si><t>Gross Profit</t></si>     <!-- 7 -->
</sst>

<!-- sheet1.xml (excerpt) -->
<sheetData>
  <!-- Header -->
  <row r="1">
    <c r="A1" t="s" s="4"><v>0</v></c>
    <c r="B1" t="s" s="4"><v>1</v></c>
    <c r="C1" t="s" s="4"><v>2</v></c>
    <c r="D1" t="s" s="4"><v>3</v></c>
  </row>
  <!-- Assumptions (rows 2-3) -->
  <row r="2">
    <c r="A2" t="s" s="1"><v>4</v></c>    <!-- "Revenue Growth", blue -->
    <c r="B2" s="7"><v>0</v></c>          <!-- FY2023A: n/a, 0% placeholder -->
    <c r="C2" s="7"><v>0.12</v></c>       <!-- FY2024E: 12.0% input -->
    <c r="D2" s="7"><v>0.15</v></c>       <!-- FY2025E: 15.0% input -->
  </row>
  <row r="3">
    <c r="A3" t="s" s="1"><v>5</v></c>    <!-- "Gross Margin", blue -->
    <c r="B3" s="7"><v>0.45</v></c>
    <c r="C3" s="7"><v>0.46</v></c>
    <c r="D3" s="7"><v>0.47</v></c>
  </row>
  <!-- Model (rows 14-15) -->
  <row r="14">
    <c r="A14" t="s" s="2"><v>6</v></c>      <!-- "Revenue", black -->
    <c r="B14" s="5"><v>85000000</v></c>     <!-- actual, currency input -->
    <c r="C14" s="6"><f>B14*(1+C2)</f><v></v></c>
    <c r="D14" s="6"><f>C14*(1+D2)</f><v></v></c>
  </row>
  <row r="15">
    <c r="A15" t="s" s="2"><v>7</v></c>      <!-- "Gross Profit", black -->
    <c r="B15" s="6"><f>B14*B3</f><v></v></c>
    <c r="C15" s="6"><f>C14*C3</f><v></v></c>
    <c r="D15" s="6"><f>D14*D3</f><v></v></c>
  </row>
</sheetData>
```

### 方案B——数据+摘要(两个工作表)

`Summary`工作表使用交叉工作表公式(绿色，`s="3"`)从`Data`中拉出:

```xml
<!-- Summary/sheet2.xml sheetData excerpt -->
<sheetData>
  <row r="1">
    <c r="A1" t="s" s="4"><v>0</v></c>   <!-- "Metric" -->
    <c r="B1" t="s" s="4"><v>1</v></c>   <!-- "Value" -->
  </row>
  <row r="2">
    <c r="A2" t="s" s="0"><v>2</v></c>   <!-- "Total Revenue" -->
    <c r="B2" s="3"><f>SUM(Data!C2:C10000)</f><v></v></c>
  </row>
  <row r="3">
    <c r="A3" t="s" s="0"><v>3</v></c>   <!-- "Deal Count" -->
    <c r="B3" s="3"><f>COUNTA(Data!A2:A10000)</f><v></v></c>
  </row>
  <row r="4">
    <c r="A4" t="s" s="0"><v>4</v></c>   <!-- "Avg Deal Size" -->
    <c r="B4" s="3"><f>IF(B3=0,0,B2/B3)</f><v></v></c>
  </row>
</sheetData>
```

### 设想C——多部合并

`Consolidated` 工作表从多个部门工作表汇总相同的单元格 :

```xml
<!-- Consolidated/sheet4.xml — summing across Dept_Eng and Dept_Mkt -->
<sheetData>
  <row r="5">
    <c r="A5" t="s" s="2"><v>0</v></c>
    <!-- No spaces in sheet names → no quotes needed -->
    <c r="B5" s="3"><f>Dept_Engineering!B5+Dept_Marketing!B5</f><v></v></c>
  </row>
  <row r="6">
    <c r="A6" t="s" s="2"><v>1</v></c>
    <c r="B6" s="3"><f>SUM(Dept_Engineering!B6,Dept_Marketing!B6)</f><v></v></c>
  </row>
</sheetData>
```

---

## 你必须要做的事 NOT 执行( D)

- 不要 使用 openpyxl 或任何 Python 库来写入最终的 xlsx 文件
- 不要 硬码任意计算值 – 对每个派生数字使用 `<f>` 公式
- 不要 不先运行 `formula_check.py` 发送
- 不要 设置单元格的 `s` 属性为 QQ `cellXfs count`
- 不要 修改 `styles.xml` 中已有的 `<xf>` 条目—— 只附加新条目
- 不要 不更新全部四个同步点( workbook.xml, ) 添加新工作表
  workbook.xml.rels, [Content_Types].xml, 实际的.xml文件)
- 不要 指定与 rId1, rId2 或 rId3 重叠的新工作表 rIds(保留)
  用于工作表1,样式，模板中的sharedStrings)
