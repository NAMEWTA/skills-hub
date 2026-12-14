# 财务格式和产出标准——完整的代理指南

> 本文是代理商在应用专业财务格式对xlsx文件应用时的完整参考手册。 所有手术都针对`xl/styles.xml`上的直接XML手术，而不使用openpyxl. 每个操作步骤都提供随时可用的XML片段。

---

## 1. 何时使用此路径

本文档(FORMAT路径)适用于以下两种情景: 1：

**设想A——现有文件的专用格式**
用户提供现有的xlsx文件，并要求应用或统一财务模型格式化标准。 起始点是解开文件，审计现有的 `styles.xml` ,然后附加缺失的样式和批量更新的单元格 `s` 属性。 没有修改单元格值或公式。

**情景B——在CREATE/EDIT之后应用格式标准**
在完成数据输入或公式写入后，作为最后步骤应用格式化。 此时，`styles.xml`可能来自minimal_xlsx模板(预定义13样式槽)或用户文件。 在两种情况下，都遵循"仅附加，绝不修改现有xf条目"的原则

**不适用**: 只读或分析文件内容(使用 READ 路径); 修改公式或数据(使用 EDIT 路径).

---

## 2. 财务格式语义系统

### 2.1 字体颜色 = 单元格角色 (颜色 = 角色)

金融模式的主要公约: **字体颜色编码单元格的作用，而不是装饰**. 一个审查者可以浏览颜色，以确定哪些单元格是可调整参数，哪些是模型计算的结果。 这是一个全行业的公约(随后是投资银行、大四集团和公司金融团队)。

| 作用 | 字体颜色 | AARRGGBB | 使用大小写 |
|------|-----------|----------|----------|
| 硬码输入/ 假设 | 蓝色 | `000000FF` | 增长率、贴现率、税率和其他用户可修改的参数 |
| 公式/计算结果 | 黑色 | `00000000` | 所有含有 `<f>` 元素的单元格 |
| 同工本对照表参考 | 绿色 | `00008000` | 公式以 `SheetName!` 开头的单元格 |
| 外部文件链接 | 红色 | `00FF0000` | 公式包含 `[FileName.xlsx]`( 标记为脆弱链接) 的单元格 |
| 标签/ 文本 | 黑色( 默认) | 主题颜色 | 行标签，分类标题 |
| 需要审查的关键假设 | 蓝色字体 + 黄色填充 | 字体 `000000FF` / 填充 `00FFFF00` | 临时值，有待确认的参数 |

**决定树**:
```
Does the cell contain a <f> element?
  +-- Yes -> Does the formula start with [FileName]?
  |           +-- Yes -> Red (external link)
  |           +-- No  -> Does the formula contain SheetName!?
  |                       +-- Yes -> Green (cross-sheet reference)
  |                       +-- No  -> Black (same-sheet formula)
  +-- No  -> Is the value a user-adjustable parameter?
              +-- Yes -> Blue (input/assumption)
              +-- No  -> Black default (label)
```

**严禁**:蓝色字体+`<f>`元素并存(颜色角色矛盾——必须纠正).

### 2.2 数字格式矩阵

| 数据类型 | formatCode | numFmtId | 显示示例 | 适用的设想 |
|-----------|-----------|----------|-----------------|---------------------|
| 标准货币(整美元) | `$#,##0;($#,##0);"-"` | 164 | $1,234 / ($1,234) / - | P & L, 资产负债表金额行 |
| 标准货币(含美分) | `$#,##0.00;($#,##0.00);"-"` | 169 | $1,234.56 / ($1,234.56) / - | 单位价格，详细费用 |
| 千(K) | `#,##0,"K"` | 171 | 1,234K | 管理报告简化显示 |
| 百万(百万) | `#,##0,,"M"` | 172 | 1M | 宏级摘要行 |
| 百分比(1 小数点) | `0.0%` | 165 | 12.5% | 增长率，毛差额 |
| 百分比(2 小数点) | `0.00%` | 170 | 12.50% | IRR, 精确利率 |
| 多重/估值乘数 | `0.0x` | 166 | 8.5x | EV/EBITDA, P/E |
| 整数( 千位分隔符) | `#,##0` | 167 | 12,345 | 雇员人数，单位数量 |
| 年份 | `0` | 1 (内置，不需要申报) | 2024 | 列标题年数，防止 2,024 |
| 日期 | `m/d/yyyy` | 14 (内置，不需要申报) | 3/21/2026 | 时间线 |
| 总则 | A. 概况 | 0 (内置，不需要申报) | — | 标签行，无格式要求的单元格 |

numFmtId 169–172 属于自定义格式，需要附加到 4 格式 (单位:千美元)164–167)预定义在 minimal_xlsx 模板。 附加时，根据规则指定IDs(参见3.4节。

**内建格式 IDs 不要 需要以 `<numFmts>` 宣布** (IDs 0–163 已纳入 Excel/LibreOffice; 仅参考 numFmtId 在 `<xf>`):

| numFmtId | formatCode | 说明 |
|----------|-----------|-------------|
| 0 | A. 概况 | 常规格式 |
| 1 | `0` | 整数，无千位分隔符( 多年使用此 ID) |
| 3 | `#,##0` | 千位分隔整数( 无小数) |
| 9 | `0%` | 百分比整数 |
| 10 | `0.00%` | 有两个小数的百分比 |
| 14 | `m/d/yyyy` | 短日期 |

### 2.3 负数显示标准

财务报告有两种关于负数的主流惯例——选择一种和 **保持一致性** 在整个工作簿中:

**家长式风格(投资银行标准，建议外部交付品)**

```
Positive: $1,234    Negative: ($1,234)    Zero: -
formatCode: $#,##0;($#,##0);"-"
```

**红色减号样式(适用于内部业务分析报告)**

```
Positive: $1,234    Negative: -$1,234 (red)
formatCode: $#,##0;[Red]-$#,##0;"-"
```

规则:一个样式确定后，在整个工作本中保持。 不要在同一工作本中混合了两个负数显示样式。

### 2.4 0 值显示标准

在金融模型中，"0"和"无数据"有不同的语义，应当具有视觉特征:

| 假设 | 建议显示 | formatCode 第三部分 |
|----------|-------------------|--------------------------|
| Sparse 矩阵( 大多数行都有零值周期) | 达什 `-` | `"-"` |
| 数量计数(0本身有意义) | `0` | `0` 或省略 |
| 占位符行( 显式为空) | 留空( X) | 不要 写入单元格 |

四段格式语法: `positive format;negative format;zero value format;text format`

0作为破折号: `$#,##0;($#,##0);"-"` 零保留为 0 : `#,##0;(#,##0);0`

---

## 3. styles.xml 手术

### 3.1 审计现有样式:理解 cellXfs 间接参考链

一个牢房的 `s` 属性指向位置索引( Q)0-基于) 内 `cellXfs`,每个 `<xf>` 输入 `cellXfs` 引用其定义库 `fontId`, `fillId`, `borderId`,以及 `numFmtId`.

参考链图 :

```
Cell <c s="6">
    | Look up cellXfs by 0-based index
cellXfs[6] -> numFmtId="164" fontId="2" fillId="0" borderId="0"
    |            |               |          |
numFmts         fonts[2]      fills[0]   borders[0]
id=164          color=00000000  (no fill)  (no border)
$#,##0...       black
```

审计步骤:

**步骤 1**: 读 `<numFmts>` 并记录所有已声明的自定义格式及其 IDs :
```xml
<numFmts count="4">
  <numFmt numFmtId="164" formatCode="$#,##0;($#,##0);&quot;-&quot;"/>
  <numFmt numFmtId="165" formatCode="0.0%"/>
  <numFmt numFmtId="166" formatCode="0.0x"/>
  <numFmt numFmtId="167" formatCode="#,##0"/>
</numFmts>
```
记录:当前最大自定义 numFmtId = 167,下一张可用的 ID = 168.

**步骤 2**: 读 `<fonts>` 并按 0 列出每个 `<font>` , 并按其颜色和样式列出索引 :
```
fontId=0 -> No explicit color (theme default black)
fontId=1 -> color rgb="000000FF" (blue, input role)
fontId=2 -> color rgb="00000000" (black, formula role)
fontId=3 -> color rgb="00008000" (green, cross-sheet reference role)
fontId=4 -> <b/> + color rgb="00000000" (bold black, header)
```

**步骤 3**:读 `<fills>`,确认填充[0]和填充[1]是Spec授权的保留条目(绝不删除):
```
fillId=0 -> patternType="none" (spec-mandated)
fillId=1 -> patternType="gray125" (spec-mandated)
fillId=2 -> Yellow highlight (if present)
```

**步骤 4**: 读 `<cellXfs>`,按0 - 基于索引的组合列出每个 `<xf>` 条目:
```
index 0 -> numFmtId=0,   fontId=0, fillId=0 -> Default style
index 1 -> numFmtId=0,   fontId=1, fillId=0 -> Blue font general (input)
index 5 -> numFmtId=164, fontId=1, fillId=0 -> Blue font currency (currency input)
index 6 -> numFmtId=164, fontId=2, fillId=0 -> Black font currency (currency formula)
...
```

**步骤 5**: 验证所有计数属性与元素的实际数量相符(计数不匹配会导致Excel拒绝打开文件).

### 3.2 安全配置新样式( 金规则: 仅附加，绝不 修改现有 xf)

**绝不 修改现有的 `<xf>` 条目**。修改将影响所有已经引用该索引的单元格，打破现有格式。只在结尾处附加新条目。

附加新样式的完整原子操作序列( 所有 5 步骤必须执行) :

**步骤 1**: 确定是否需要新的 `<numFmt>`

内建格式( ID 0 – 163) 跳过此步骤。 自定义格式附加到 `<numFmts>` 的末尾 :
```xml
<numFmts count="5">  <!-- count +1 -->
  <!-- Keep existing entries unchanged -->
  <numFmt numFmtId="164" formatCode="$#,##0;($#,##0);&quot;-&quot;"/>
  <numFmt numFmtId="165" formatCode="0.0%"/>
  <numFmt numFmtId="166" formatCode="0.0x"/>
  <numFmt numFmtId="167" formatCode="#,##0"/>
  <!-- Newly appended -->
  <numFmt numFmtId="168" formatCode="$#,##0.00;($#,##0.00);&quot;-&quot;"/>
</numFmts>
```

**步骤 2**: 确定是否需要新的 `<font>`

检查现有字体是否已经包含匹配的颜色+样式组合。 如果不是，请附加到 `<fonts>` 的末尾 :
```xml
<fonts count="6">  <!-- count +1 -->
  <!-- Keep existing entries unchanged -->
  ...
  <!-- Newly appended: red font (external link role), new fontId = 5 -->
  <font>
    <sz val="11"/>
    <name val="Calibri"/>
    <color rgb="00FF0000"/>
  </font>
</fonts>
```
新增 fontId = 附加前的计数值(当原始计数= 5,新fontId = 5).

**步骤 3**: 确定是否需要新的 `<fill>`

如果需要新的背景颜色，则在 `<fills>` 结尾处附加(注:填 [0] 并填 [1] 必须修改 绝不 ):
```xml
<fills count="4">  <!-- count +1 -->
  <fill><patternFill patternType="none"/></fill>       <!-- 0: spec-mandated -->
  <fill><patternFill patternType="gray125"/></fill>    <!-- 1: spec-mandated -->
  <fill>                                               <!-- 2: yellow highlight -->
    <patternFill patternType="solid">
      <fgColor rgb="00FFFF00"/>
      <bgColor indexed="64"/>
    </patternFill>
  </fill>
  <!-- Newly appended: light gray fill (projection period distinction), new fillId = 3 -->
  <fill>
    <patternFill patternType="solid">
      <fgColor rgb="00D3D3D3"/>
      <bgColor indexed="64"/>
    </patternFill>
  </fill>
</fills>
```

**步骤 4**: 在 `<cellXfs>` 结尾添加一个新的 `<xf>` 组合
```xml
<cellXfs count="14">  <!-- count +1 -->
  <!-- Keep existing entries 0-12 unchanged -->
  ...
  <!-- Newly appended index=13: currency with cents formula (black font + numFmtId=168) -->
  <xf numFmtId="168" fontId="2" fillId="0" borderId="0" xfId="0"
      applyFont="1" applyNumberFormat="1"/>
</cellXfs>
```
新样式索引 = 附加前的计数值(当原数=13,新索引=13).

**步骤 5**:记录新样式索引;随后将工作表 XML中相应单元格的`s`属性设置为此值。

### 3.3 AARRGGBB 颜色格式解释

OOXML的 `rgb` 属性使用 **8 - 数字十六进制 AARRGGBB** 格式( 不为 HTML 的 6 - 数字 RRGGBB ) :

```
AA  RR  GG  BB
|   |   |   |
Alpha Red Green Blue
```

- 阿尔法通道:`00`=完全不透明(正常使用值);`FF`=完全透明(隐形，绝不使用此)
- 财务颜色标准总是使用 `00` 作为 Alpha 前缀

| 颜色 | AARRGGBB | 相应角色 |
|-------|----------|-------------------|
| 蓝色( 输入) | `000000FF` | 硬码假设 |
| 黑色( 公式) | `00000000` | 计算结果 |
| 绿色( 交叉表格引用) | `00008000` | 同工本对照表 |
| 红色( 外部链接) | `00FF0000` | 参考其他文件 |
| 黄色( 需要审查的填充) | `00FFFF00` | 主要假设突出 |
| 浅灰色( 预测期填充) | `00D3D3D3` | 区分历史时期与预测时期 |
| 白色 | `00FFFFFF` | 纯白填充 |

**常见错误**:错误地将HTML格式的`#0000FF`写成`FF0000FF`(Alpha=FF使颜色完全透明且不可见). 正确格式:`000000FF` .

### 3.4 numFmtId 转让规则

```
ID 0-163    -> Excel/LibreOffice built-in formats, no declaration needed in <numFmts>, reference directly in <xf>
ID 164+     -> Custom formats, must be explicitly declared as <numFmt> elements in <numFmts>
```

分配新 IDs 的规则 :
1. 在当前 `<numFmts>` 中读取所有 `numFmtId` 属性值
2. 以最大值 + 1 作为下一个自定义格式 ID
3. 不要 现有 IDs 复用; 不要 跳过数字

 minimal_xlsx 模板预定义 IDs: 164, 165, 166, 167。下一个可用的 ID 是 168.

---

## 4. 预定义样式索引完整参考表( 13 槽)

以下是: 13 样式插槽( E)cellXfs 指数 0–12)预定义在 minimal_xlsx 模板的 `styles.xml`,可以在单元格中直接引用 `s` 工作表中的属性 XML:

| 指数 | 语义作用 | 字体颜色 | 填充 | numFmtId | 格式显示 | 典型使用 |
|-------|--------------|------------|------|----------|---------------|-------------|
| **0** | 默认样式 | 主题黑色 | 无 | 0 | A. 概况 | 不需要特殊格式化的单元格 |
| **1** | 投入/假设(一般) | 蓝色 `000000FF` | 无 | 0 | A. 概况 | 文本类型假设、选项 |
| **2** | 公式/计算结果(一般) | 黑色 `00000000` | 无 | 0 | A. 概况 | 文本连接公式，非数字计算 |
| **3** | 交叉表格参考(一般) | 绿色 `00008000` | 无 | 0 | A. 概况 | 从交叉表格中提取的值(一般格式) |
| **4** | 页眉( 粗体) | 粗体黑色( B) | 无 | 0 | A. 概况 | 行/列标题 |
| **5** | 货币投入 | 蓝色 `000000FF` | 无 | 164 | $1,234 / ($1,234) / - | 假设领域投入的数额 |
| **6** | 货币公式 | 黑色 `00000000` | 无 | 164 | $1,234 / ($1,234) / - | 模型区域(收益，EBITDA)的金额计算 |
| **7** | 投入百分比 | 蓝色 `000000FF` | 无 | 165 | 12.5% | 假设领域的比率投入(增长率、毛额差值假设) |
| **8** | 百分比公式 | 黑色 `00000000` | 无 | 165 | 12.5% | 模型区利率计算(实际毛差) |
| **9** | 整数( comma) 输入 | 蓝色 `000000FF` | 无 | 167 | 12,345 | 假设领域投入的数量(雇员人数) |
| **10** | 整数(comma)公式 | 黑色 `00000000` | 无 | 167 | 12,345 | 模型区域的数量计算 |
| **11** | 年度投入 | 蓝色 `000000FF` | 无 | 1 | 2024 | 列标题年数( 无千位分隔符) |
| **12** | 主要假设突出 | 蓝色 `000000FF` | 黄色 `00FFFF00` | 0 | A. 概况 | 有待审查或确认的关键参数 |

**选择指南**:
- 确定“ 输入” 对“ 公式 ” - > 选择奇数( 输入/ 蓝色) 或偶数( 公式/ 黑色) 配对槽
- 确定数据类型 - > 选择相应的货币(5/6)/ 百分比 (单位:千美元)7/8)/整数(9/10)/年份(11( 插槽 )
- 交叉表引用需要编号格式 - > 附加新的绿色+数字格式组合(参见5.4节)
- 有待审查参数 - > 指数12

---

## 5. 假定分离原则:XML - 级别执行

### 5.1 结构设计

假定分离原则: **输入假设集中在一个专用区域(表格或块);模型计算区域只包含公式，没有硬编码值**.

建议的结构:
```
Workbook sheet layout
  sheet 1 "Assumptions"  -> All blue-font cells (style 1/5/7/9/11/12)
  sheet 2 "Model"        -> All black or green-font cells (style 2/3/4/6/8/10)
```

简单模型的同桌分区方法 :
```
Rows 1-5:   [Assumptions block - blue font]
Row 6:      [Empty row separator]
Rows 7+:    [Model block - black/green font formulas referencing assumptions area]
```

### 5.2 假设区域 XML 示例

```xml
<!-- Assumptions sheet (sheet1.xml) example -->

<!-- Row 1: Block title -->
<row r="1">
  <c r="A1" s="4" t="inlineStr"><is><t>Model Assumptions</t></is></c>
</row>

<!-- Row 2: Growth rate assumption - blue font percentage input, s="7" -->
<row r="2">
  <c r="A2" t="inlineStr"><is><t>Revenue Growth Rate</t></is></c>
  <c r="B2" s="7"><v>0.08</v></c>
</row>

<!-- Row 3: Gross margin assumption - blue font percentage input, s="7" -->
<row r="3">
  <c r="A3" t="inlineStr"><is><t>Gross Margin</t></is></c>
  <c r="B3" s="7"><v>0.65</v></c>
</row>

<!-- Row 4: Base revenue - blue font currency input, s="5" -->
<row r="4">
  <c r="A4" t="inlineStr"><is><t>Base Revenue (Year 0)</t></is></c>
  <c r="B4" s="5"><v>1000000</v></c>
</row>

<!-- Row 5: Key assumption (pending review) - blue font yellow fill, s="12" -->
<row r="5">
  <c r="A5" t="inlineStr"><is><t>Terminal Growth Rate</t></is></c>
  <c r="B5" s="12"><v>0.03</v></c>
</row>
```

### 5.3 模型区域 XML 示例(参考假设区域)

```xml
<!-- Model sheet (sheet2.xml) example -->

<!-- Row 1: Column headers (years) - bold header, s="4"; year cells, s="11" -->
<row r="1">
  <c r="A1" s="4" t="inlineStr"><is><t>Metric</t></is></c>
  <c r="B1" s="11"><v>2024</v></c>
  <c r="C1" s="11"><v>2025</v></c>
  <c r="D1" s="11"><v>2026</v></c>
</row>

<!-- Row 2: Revenue row -->
<row r="2">
  <c r="A2" t="inlineStr"><is><t>Revenue</t></is></c>
  <!-- B2: Base year revenue, cross-sheet reference from Assumptions, green, s="3" (general format) -->
  <!-- If currency format is needed, append new style s="13" (see Section 5.4) -->
  <c r="B2" s="3"><f>Assumptions!B4</f><v></v></c>
  <!-- C2, D2: Next year revenue = prior year * (1 + growth rate), black font currency formula, s="6" -->
  <c r="C2" s="6"><f>B2*(1+Assumptions!B2)</f><v></v></c>
  <c r="D2" s="6"><f>C2*(1+Assumptions!B2)</f><v></v></c>
</row>

<!-- Row 3: Gross profit row - black font currency formula, s="6" -->
<row r="3">
  <c r="A3" t="inlineStr"><is><t>Gross Profit</t></is></c>
  <c r="B3" s="6"><f>B2*Assumptions!B3</f><v></v></c>
  <c r="C3" s="6"><f>C2*Assumptions!B3</f><v></v></c>
  <c r="D3" s="6"><f>D2*Assumptions!B3</f><v></v></c>
</row>

<!-- Row 4: Gross margin row - black font percentage formula, s="8" -->
<row r="4">
  <c r="A4" t="inlineStr"><is><t>Gross Margin %</t></is></c>
  <c r="B4" s="8"><f>B3/B2</f><v></v></c>
  <c r="C4" s="8"><f>C3/C2</f><v></v></c>
  <c r="D4" s="8"><f>D3/D2</f><v></v></c>
</row>
```

### 5.4 附加“ 绿色+数字格式” 组合

预定义的索引 3 是绿色字体 + 一般格式。如果交叉表格引用涉及货币金额，则必须附加带有数字格式的绿色样式:

```xml
<!-- Append at the end of <cellXfs> in styles.xml (assuming current count=13, new index=13) -->
<!-- index 13: cross-sheet reference + currency format (green font + $#,##0) -->
<xf numFmtId="164" fontId="3" fillId="0" borderId="0" xfId="0"
    applyFont="1" applyNumberFormat="1"/>
<!-- Update count to 14 -->
```

附加后，交叉表格引用货币单元格使用`s="13"`.

---

## 6. 完成业务工作流程

### 6.1 工作流程概览

```
[Existing xlsx or file after CREATE/EDIT]
        |
  Step 1: Unpack (extract to temporary directory)
        |
  Step 2: Audit styles.xml (review existing styles, build index mapping table)
        |
  Step 3: Audit sheet XML (identify cells needing formatting and their semantic roles)
        |
  Step 4: Append missing styles (numFmt -> font -> fill -> xf, update counts)
        |
  Step 5: Batch-update the s attribute of each cell in the sheet XML
        |
  Step 6: XML validity + style reference integrity verification
        |
  Step 7: Pack (recompress as xlsx)
```

### 6.2 步骤 1 — 解包

```bash
python3 SKILL_DIR/scripts/xlsx_unpack.py input.xlsx /tmp/xlsx_fmt/
```

如果没有脚本，请手动解开:
```bash
mkdir -p /tmp/xlsx_fmt && cp input.xlsx /tmp/xlsx_fmt/input.xlsx
cd /tmp/xlsx_fmt && unzip input.xlsx -d unpacked/
```

### 6.3 步骤2——审计styles.xml

按照 3.1 节中的方法执行。 快速检查 minimal_xlsx 模板初始状态:
- `<cellXfs count="13">`和`<numFmts count="4">` - > 模板初始状态，所有13预定义的槽都可以直接使用
- 否则 - > 需要对现有索引映射进行全面审查

### 6.4 步骤 3 — 审计表 XML, 构建格式计划

读取 `xl/worksheets/sheet*.xml` 并评价每个单元格 :
1. 它是否包含 `<f>` 元素( 公式) ? - > 需要黑色/ 绿色/ 红色样式
2. 是硬编码的数字参数吗? - > 需要蓝色样式
3. 数据类型是货币/百分比/整数/年吗? - > 选择相应的数字格式槽
4. - > 粗体样式( 索引 4 )

构建格式化映射表: `{cell coordinate: target style index}`

### 6.5 步骤 4 — 附加样式

根据3.2节中的原子操作序列执行。在附加每个组件后立即更新相应的计数属性。

### 6.6 步骤 5 — 批次更新单元格属性

```xml
<!-- Before formatting: no style -->
<c r="B5"><v>0.08</v></c>

<!-- After formatting: growth rate assumption, blue font percentage, s="7" -->
<c r="B5" s="7"><v>0.08</v></c>
```

```xml
<!-- Before formatting: formula without style -->
<c r="C10"><f>B10*(1+Assumptions!B2)</f><v></v></c>

<!-- After formatting: currency formula, black font, s="6" -->
<c r="C10" s="6"><f>B10*(1+Assumptions!B2)</f><v></v></c>
```

对于同一类型的连续行，可以使用行级默认样式来减少重复:
```xml
<!-- Entire row uses style=6, only override for exception cells -->
<row r="5" s="6" customFormat="1">
  <c r="A5" s="0" t="inlineStr"><is><t>Operating Income</t></is></c>  <!-- Text overridden to default -->
  <c r="B5"><f>B3-B4</f><v></v></c>   <!-- Inherits row-level s=6 -->
  <c r="C5"><f>C3-C4</f><v></v></c>
</row>
```

### 6.7 步骤6——核查

```bash
# XML validity verification is handled automatically by xlsx_pack.py, no need to manually run xmllint
# The pack script validates styles.xml and sheet XML legality before packaging; it aborts and reports on errors

# Style audit (optional, audit the entire unpacked directory after formatting is complete)
python3 SKILL_DIR/scripts/style_audit.py /tmp/xlsx_fmt/unpacked/

# Formula error static scan (must specify a single .xlsx file, does not accept directories)
# Pack first, then scan:
python3 SKILL_DIR/scripts/xlsx_pack.py /tmp/xlsx_fmt/unpacked/ /tmp/output.xlsx
python3 SKILL_DIR/scripts/formula_check.py /tmp/output.xlsx
```

手动样式参考完整性检查 :
```bash
# Find the maximum s attribute value in the sheet XML
grep -o 's="[0-9]*"' /tmp/xlsx_fmt/unpacked/xl/worksheets/sheet1.xml \
  | grep -o '[0-9]*' | sort -n | tail -1

# Compare with the cellXfs count attribute (max s value must be < count)
grep 'cellXfs count' /tmp/xlsx_fmt/unpacked/xl/styles.xml
```

### 6.8 步骤 7 — 包装

```bash
python3 SKILL_DIR/scripts/xlsx_pack.py /tmp/xlsx_fmt/unpacked/ output.xlsx
```

如果没有脚本，请手动打包:
```bash
cd /tmp/xlsx_fmt/unpacked/
zip -r ../output.xlsx . -x "*.DS_Store"
```

---

## 7. 格式化完整性核对表

交付前对每件物品进行核查:

### 颜色角色一致性
- [ ]所有含有 `<f>` 元素的数值单元格: fontId 对应黑色(公式)或绿色(交叉表格引用)
- [ ]所有硬编码的数字值均为用户可调整参数: fontId 对应蓝色(输入)
- [ ] 交叉表引用(公式包含 `SheetName!` ): fontId 对应绿色
- [ ] 外部文件引用( 公式包含 `[FileName.xlsx]` ): fontId 对应红色
- [ ] 没有单元格同时包含一个 `<f>` 元素并使用蓝色字体( 颜色角色矛盾)

### 数字格式正确性
- [ ] 年份列: numFmtId = " 1" (`0`格式),显示为 2024 而非 2,024
- [ ] 货币行 : numFmtId="164" 或变体，负数显示为(美元)1,234(不是 -$( $) )1,234
- [ ]百分比行:以小数(0.08=8%),格式numFmtId="165",显示为8.0%的数值
- [ ]零值:在稀疏的矩阵中显示为`-`,而不是`0`(formatCode第三段包含`"-"`)
- [ ]多行(EV/EBITDA等):numFmtId="166"(`0.0x`格式)
- [ ] 负数显示样式在整个工作簿中一致(亲和或红色减号)

### styles.xml 结构完整性
- [ ] `<numFmts count>` = `<numFmt>` 元素的实际数量
- [ ] `<fonts count>` = `<font>` 元素的实际数量
- [ ]`<fills count>` = `<fill>` 元素的实际数量(包括 spec 授权填充 [0] 并填充 [1])
- [ ] `<cellXfs count>` = `<xf>` 元素的实际数量
- [ ]填[0]为`patternType="none"`,填[1]为`patternType="gray125"`(spec-profession)
- [ ]所有参考的`<xf>` fontId / fillId / borderId 都在它们各自收藏的有效范围内
- [ ] 所有单元格 `s` 属性值 < `cellXfs count`(无条目引用)

### 假定分离核查
- [ ]假设区域/表格中没有黑-font数字单元格(黑数=公式，不应为假设)
- [ ] 模型区域/表格中无蓝-font非年份数字单元格(蓝-数=硬编码，应在假设中)
- [ ] 模型区域中的输入参数通过公式而不是直接复制值来参考假设区域

### 公式和格式链接
- [ ]所有具有`<f>`元素的单元格都有明显的`s`属性(不得使用默认样式=0,其字体颜色不明显为黑色)
- [ ]SUM摘要行:样式使用黑色字体+相应的数字格式(如S="6"用于货币摘要)
- [ ] 百分比公式:在应用百分比格式之前，以小数存储的数值，格式为`0.0%`;不要乘以100

### 视觉等级
- [ ] 标题行( 年/ 计量名称): 样式= 4( 粗黑色)
- [ ]摘要行(总/EBITDA/Net 收入):粗体 + 相应数字格式(如有需要，则附加样式)
- [ ]单位描述行(如"千元"):使用样式=0或样式=2(不需要蓝色)

---

## 8. 被禁止的行动( 你必须采取的行动) NOT 开始)

- **不要 修改现有的 `<xf>` 条目**: 这将批次改变所有引用该索引的单元格的样式
- **不要 删除填 [0] 并填 [1]**: 按 OOXML 规格要求; 删除导致文件腐败
- **不要 修改单元格值或公式**: FORMAT 路径只改变样式，而不改变内容
- **不要 格式化使用 openpyxl 格式化**: openpyxl 重写整个保存上的 styles.xml, 丢失不支持的特性
- **不要 应用全局覆盖样式**: 不要 以单一样式覆盖整个工作本; 精确地按语义角色指定
- **不要 在 Alpha 频道中写入 FF**: `rgb="FF0000FF"` 使颜色完全透明; 正确的格式是 `rgb="000000FF"`

---

## 9. 常见错误和修正

### 错误 1: 年份显示为 2,024

原因:该年单元格的`s`属性使用带有千位分隔符的格式(如numFmtId="3"或numFmtId="167").

```xml
<!-- Incorrect -->
<c r="B1" s="9"><v>2024</v></c>

<!-- Fix: Change to s="11" (numFmtId="1", format 0) -->
<c r="B1" s="11"><v>2024</v></c>
```

### 错误 2: 显示百分比为 800%(值乘以 100)

原因: 8% 被存储为 `<v>8</v>` 改为 `<v>0.08</v>`. Excel's `%` 格式自动乘以值 100 用于显示。

```xml
<!-- Incorrect -->
<c r="B2" s="7"><v>8</v></c>

<!-- Fix: Value must be stored in decimal form -->
<c r="B2" s="7"><v>0.08</v></c>
```

### 错误 3 : 在不更新计数的情况下附加样式后的文件腐败

原因: 附加了一个 `<font>` 或 `<xf>` 元素，但计数属性没有更新; Excel 使用旧的计数读取到超出界限 。

Fix: 附加每个元素后立即更新相应的计数 :
```xml
<!-- After appending the 6th font, count must be changed from 5 to 6 -->
<fonts count="6">
  ...
</fonts>
```

### 错误 4: 蓝色字体+公式( 颜色角色矛盾)

原因:一个公式单元格错误地使用输入样式(如s="5"用于货币输入).

```xml
<!-- Incorrect: Formula cell uses blue input style -->
<c r="C5" s="5"><f>B5*1.08</f><v></v></c>

<!-- Fix: Change formula cell to corresponding black formula style (5->6, 7->8, 9->10) -->
<c r="C5" s="6"><f>B5*1.08</f><v></v></c>
```

### 错误 5 : AARRGGBB 颜色缺少 Alpha( 只差 6 位数)

```xml
<!-- Incorrect: 6-digit format, behavior depends on implementation, usually causes wrong color -->
<color rgb="0000FF"/>

<!-- Fix: Always use 8-digit AARRGGBB, Alpha fixed at 00 -->
<color rgb="000000FF"/>
```

### 错误 6 : 修改现有的 xf( 影响所有引用该索引的单元格)

原因:直接修改cellXfs中Nth `<xf>`的属性，导致所有带有`s="N"`的单元格发生批量改变。

修正: 保持现有条目不变，结尾处附加新条目，只需将需要新样式的单元格的 `s` 属性更改为新索引 :
```xml
<!-- Incorrect: Modified the existing xf at index=6 -->
<xf numFmtId="164" fontId="2" fillId="0" borderId="0" xfId="0"
    applyFont="1" applyNumberFormat="1" applyAlignment="1">
  <alignment horizontal="right"/>  <!-- New attribute added, affects ALL cells already using s="6" -->
</xf>

<!-- Fix: Append new index (when original count=13, new index=13), only change the s attribute of cells needing right alignment -->
<!-- Keep index=6 as-is -->
<xf numFmtId="164" fontId="2" fillId="0" borderId="0" xfId="0"
    applyFont="1" applyNumberFormat="1" applyAlignment="1">
  <alignment horizontal="right"/>
</xf>  <!-- New index=13 -->
```

---

## 10. 金融示范结构公约

### 10.1 标题行

- 粗体字体( 对应此技能模板中的样式索引 4)
- 年份列:使用编号格式`0`(numFmtId="1",无千分隔符),防止2024显示为2,024
- 单位描述行可添加在标题下:灰色或斜体文字，如"千美元"或"收入的%"

### 10.2 行类型标准

| 行类型 | 样式建议 | 示例 |
|----------|---------------------|---------|
| 类别标题行 | 粗体，可选的填充颜色 | "文艺评论" |
| 线性项目行 | 普通样式 | "生产A","生产B" |
| 行小计 | 粗体 + 顶边框 | "总收入" |
| 运行参数行 | 普通样式 | "Gross 边际%" |
| 分隔行 | 空行 | (空虚) |

### 10.3 多年期模型列布局

```
Col A: Label column          (width 28, left-aligned text, s="4" for headers or s="0" for labels)
Col B: FY2022 Actual         (width 12, year header s="11", data cells styled by semantic role)
Col C: FY2023 Actual
Col D: FY2024E               (forecast period - can use light gray fill fillId=3 to differentiate)
Col E: FY2025E
Col F: FY2026E
```

### 10.4 双面参考模式

完整的 XML 参数实例从假设工作表传递到模型工作表 :

```xml
<!-- Assumptions sheet, cell B5: 8% growth rate, blue percentage input -->
<c r="B5" s="7"><v>0.08</v></c>

<!-- Model sheet, cell C10: references assumption area growth rate, green percentage formula -->
<!-- Requires appending index=13: green + percentage format (fontId=3, numFmtId=165) -->
<c r="C10" s="13"><f>Assumptions!B5</f><v></v></c>
```

---

## 11. 假设类别

在假设领域(假设表或假设块),按下列标准顺序排列假设，以便于审查和维护:

1. **收入假设**: 增长率、定价、销售量
2. **费用假设**: 毛额差值，固定/可变费用比率
3. **周转金**: DSO(未销售日数)、DPO(未付款日数),库存日
4. **基本建设支出(CapEx)**: 占收入或绝对数额的百分比
5. **筹资假设**利率、偿还债务时间表
6. **税收和其他**: 有效税率、折旧和摊销(D&A)

---

## 12. 审计跟踪最佳做法

- 使用 `s="12"`( 蓝色字体 + 黄色填充亮度) 标记需要审查或待修改的单元格，使其立即为审查者可见
- 在敏感性分析行或单独的敏感性标签中，显示关键假设的+/-1%变化对结果的影响
- **不要 隐藏包含假设的行**: 假设行必须可见于审查者; 不要 使用 `hidden="1"` 属性
- 注意在假设区域顶端或专用单元格中“最后更新”日期，记录模型的最后修改时间

---

## 13. 交付前核对表(共同金融模式核对表)

在输出最终文件前，请确认每个项目 :

- [ ] 公式行没有硬编码值( 可以使用 `formula_check.py` 扫描已包装的 `.xlsx` 文件)
- [ ] 年份列显示为 2024 而非 2,024 (numFmtId = " 1",格式为 `0`)
- [ ]负数显示为( 1,234 ) 而不是 - 1,234(外部提交的财务报告使用括号样式)
- [ ]零值在稀疏行中显示为`-`,而不是`0`(formatCode第三段是`"-"`)
- [ ] 增长率和百分比作为小数(0.08=8%)存储，格式为`0.0%`
- [ ] 所有交叉表格参考单元格都使用绿色字体(样式索引3或附加的绿色+数字格式组合)
- [ ]假设块和模型块是明确分开的(不同的工作表或由同一工作表内的空行分隔)
- [ ] 摘要行使用 `SUM()` 公式，而不是手动硬编码的总计
- [ ] 余额校验:摘要行=各自行项之和(可在模型结尾处添加一个检查行进行校验)
