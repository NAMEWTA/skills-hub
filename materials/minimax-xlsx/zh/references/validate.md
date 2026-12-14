# 公式验证和重新计算指南

确保xlsx文件中的每个公式在交付前都证明正确。 一个没有可见错误打开的文件不是一个通过的文件——只有一个已经清除了两个验证级的文件才是通过的文件。

---

## 基本规则

- **绝不宣布PASS不先运行`formula_check.py`.** 电子表格的视觉检查不是验证。
- **每种情景下必须使用1级(静态).** 级别 2 (动力学)是强制性的，当 LibreOffice 如果无法提供，你必须在报告中明确说明这一点——你不可以默默地跳过它。
- **绝不使用openpyxl和`data_only=True`来检查公式值。** 打开和保存一个 `data_only=True` 模式的工作簿，永久替换所有公式，以它们最后的缓存值。 公式 不能 将在之后恢复 。
- **自动修正只确定错误 。** 任何需要理解商业逻辑的固定方法都必须标出供人类审查。

---

## 双版验证架构

```
Tier 1 — Static Validation (XML scan, no external tools)
  │
  ├── Detect: all 7 Excel error types already cached in <v> elements
  ├── Detect: cross-sheet references pointing to nonexistent sheets
  ├── Detect: formula cells with t="e" attribute (error type marker)
  └── Tool: formula_check.py + manual XML inspection
        │
        ▼ (if LibreOffice is present)
Tier 2 — Dynamic Validation (LibreOffice headless recalculation)
  │
  ├── Executes all formulas via the LibreOffice Calc engine
  ├── Populates <v> cache values with real computed results
  ├── Exposes runtime errors invisible before recalculation
  └── Follow-up: re-run Tier 1 on the recalculated file
```

**为什么是两层?**

openpyxl 和所有项目 Python xlsx 库写公式字符串(例如) `=SUM(B2:B9)`改为: `<f>` 元素但 do not 评估它们。 一个新生成的文件对每个公式单元格都有空的 `<v>` 缓存元素。 这意味着:

- Tier 1只能捕捉已经编码在XML中的错误——要么作为`t="e"`单元格，要么作为结构破碎的交叉表引用。
- 第二级2使用LibreOffice作为实际计算引擎，运行每个公式，以真实结果填充`<v>`,表面运行时间错误(`#DIV/0!`,`#N/A`等)只能在计算后出现。

单靠两层都不够，它们合在一起覆盖了完全可校正的表面。

---

## 1级——静态验证

静态验证不需要外部工具，它直接工作在xlsx文件的ZIP/XML结构上。

### 步骤 1: 运行 formula_check.py

**标准(人可读)输出 :**

```bash
python3 SKILL_DIR/scripts/formula_check.py /path/to/file.xlsx
```

**JSON产出(用于方案处理):**

```bash
python3 SKILL_DIR/scripts/formula_check.py /path/to/file.xlsx --json
```

**单表模式(较易进行定向检查):**

```bash
python3 SKILL_DIR/scripts/formula_check.py /path/to/file.xlsx --sheet Summary
```

**摘要模式( 仅计数，没有每个单元格的细节) :**

```bash
python3 SKILL_DIR/scripts/formula_check.py /path/to/file.xlsx --summary
```

退出代码 :
- `0` — 无硬错误( PASS 或 PASS 带有休眠警告)
- `1` — 检测到硬错误，或打开文件 不能 (FAIL)

#### formula_check.py检查的

脚本在不使用任何Excel库的情况下打开xlsx作为ZIP文件。 它读 `xl/workbook.xml` 以列举工作表名称和命名范围，读 `xl/_rels/workbook.xml.rels` 以将每个工作表映射到它的 XML 文件，然后将每个工作表中的每个 `<c>` 元素都标注在上。

它进行5次检查:

1. **错误值检测**: 如果单元格有 `t="e"` ,则单元格的 `<v>` 元素包含一个 Excel 错误字符串。该单元格将使用其工作表名称、单元格引用(例如 `C5` ) 、 错误值和公式文本来记录。

2. **断开的交叉表引用检测**: 如果单元格有`<f>`元素，则脚本提取公式中引用的所有工作表名称(`SheetName!`和`'Sheet Name'!`语法). 每个名字与`workbook.xml`中的工作表列表作比较。 错配是破损的参考文献。

3. **未知的命名范围检测( 高度)**: 公式中的标识符不是函数名称，不是单元格引用，在`workbook.xml`的`<definedNames>`中找不到的，标记为`unknown_name_ref`警告。 这是一个休眠症——假阳性是可能的;总是用人工核实。

4. **共享公式完整性**: 共享的公式消费单元格(那些只有`<f t="shared" si="N"/>`的)会跳过公式计数和交叉校对检查，因为它们继承了主单元格的公式。 只检查和计算主单元格(带有`ref="..."`属性和公式文本)。

5. **错误单元格**:带有`t="e"`但无`<v>`儿童元素的单元格被标注为结构XML问题。

硬错误( 退出代码) 1): `error_value`, `broken_sheet_ref`, `malformed_error_cell`, `file_error` 软警告( 退出代码) 0): `unknown_name_ref` ——必须人工核实，但 do not 单独块状交付

#### 读取 formula_check.py 人可读输出

一个干净的文件看起来像这样:

```
File   : /tmp/budget_2024.xlsx
Sheets : Summary, Q1, Q2, Q3, Q4, Assumptions
Formulas checked      : 312 distinct formula cells
Shared formula ranges : 4 ranges
Errors found          : 0

PASS — No formula errors detected
```

错误文件看起来像这样 :

```
File   : /tmp/budget_2024.xlsx
Sheets : Summary, Q1, Q2, Q3, Q4, Assumptions
Formulas checked      : 312 distinct formula cells
Shared formula ranges : 4 ranges
Errors found          : 4

── Error Details ──
  [FAIL] [Summary!C12] contains #REF! (formula: Q1!A0/Q1!A1)
  [FAIL] [Summary!D15] references missing sheet 'Q5'
         Formula: Q5!D15
         Valid sheets: ['Assumptions', 'Q1', 'Q2', 'Q3', 'Q4', 'Summary']
  [FAIL] [Q1!F8] contains #DIV/0!
  [WARN] [Q2!B10] uses unknown name 'GrowthAssumptions' (heuristic — verify manually)
         Formula: SUM(GrowthAssumptions)
         Defined names: ['RevenueRange', 'CostRange']

FAIL — 3 error(s) must be fixed before delivery
WARN — 1 heuristic warning(s) require manual review
```

每行的口译:
- '[FAIL] [摘要!C12]包含#REF!. (公式: Q1!A0/Q1!A1)` — The cell has `t="e"` and `<v>#REF!</v>`. 公式引用行0,该行不存在于Excel的1基系统中。 这是生成的引用中一个离线错误 。
- `[FAIL] [Summary!D15] references missing sheet 'Q5'` — 公式包含`Q5!D15`, 但工作簿中没有名为`Q5`的工作表。 提供了有效的工作表列表来进行比较 。
- `[FAIL] [Q1!F8] contains #DIV/0!` — 此单元格的`<v>` 已经是一个错误值( 文件之前已重新计算) 。 公式除以 0 。
- `[WARN] [Q2!B10] uses unknown name 'GrowthAssumptions'`——标识符`GrowthAssumptions`出现在公式中，但不在`<definedNames>`中。 这可能是一个不小心省略的字典或名称。 这是急切的警告——手动核实。 仅警告不阻截交货。

#### 读取 formula_check.py JSON 输出

```json
{
  "file": "/tmp/budget_2024.xlsx",
  "sheets_checked": ["Summary", "Q1", "Q2", "Q3", "Q4", "Assumptions"],
  "formula_count": 312,
  "shared_formula_ranges": 4,
  "error_count": 4,
  "errors": [
    {
      "type": "error_value",
      "error": "#REF!",
      "sheet": "Summary",
      "cell": "C12",
      "formula": "Q1!A0/Q1!A1"
    },
    {
      "type": "broken_sheet_ref",
      "sheet": "Summary",
      "cell": "D15",
      "formula": "Q5!D15",
      "missing_sheet": "Q5",
      "valid_sheets": ["Assumptions", "Q1", "Q2", "Q3", "Q4", "Summary"]
    },
    {
      "type": "error_value",
      "error": "#DIV/0!",
      "sheet": "Q1",
      "cell": "F8",
      "formula": null
    },
    {
      "type": "unknown_name_ref",
      "sheet": "Q2",
      "cell": "B10",
      "formula": "SUM(GrowthAssumptions)",
      "unknown_name": "GrowthAssumptions",
      "defined_names": ["RevenueRange", "CostRange"],
      "note": "Heuristic check — verify manually if this is a false positive"
    }
  ]
}
```

字段参考:

| 字段 | 含义 |
|-------|---------|
| `type: "error_value"` | 单元格有 `t="e"` —— Excel 错误存储在 `<v>` 元素中 |
| `type: "broken_sheet_ref"` | 公式引用一个工作表名称，不在 workbook.xml 中 |
| `type: "unknown_name_ref"` | 公式引用一个不在 `<definedNames>` 中的标识符( 厚度、 软度警告) |
| `type: "malformed_error_cell"` | 单元格有 `t="e"` 但没有 `<v>` 子——结构 XML 问题 |
| `type: "file_error"` | 无法打开文件( bad ZIP, 未找到等) |
| `sheet` | 找到错误的页 |
| `cell` | A1 标记中的单元格引用 |
| `formula` | `<f>` 元素的完整公式文本( 如果不存在则无效) |
| `error` | `<v>` 的错误字符串( 对于 `error_value` 类型) |
| `missing_sheet` | 从 不 存在的公式中提取的表名 |
| `valid_sheets` | workbook.xml 中所有工作表名称 |
| `unknown_name` | `<definedNames>` 中找不到的标识符 |
| `defined_names` | workbook.xml 中实际存在的所有命名范围 |
| `shared_formula_ranges` | 共享公式定义的计算(顶级`<f t="shared" ref="...">`元素) |

### 2步:手动检查XML

当 formula_check.py 报告错误时，打开文件检查原始 XML :

```bash
python3 SKILL_DIR/scripts/xlsx_unpack.py /path/to/file.xlsx /tmp/xlsx_inspect/
```

导航到所报工作表文件。 工作表对文件的映射为 `xl/_rels/workbook.xml.rels` 。 例如，如果`rId1`映射到`worksheets/sheet1.xml`,那么sheet1.xml就是工作表的文件，其中`xl/workbook.xml`中为`r:id="rId1"`.

对于每个报告的错误单元格，请找到 `<c r="CELLREF">` 元素并检查:

**对于 `error_value` 错误 :**
```xml
<!-- This is what an error cell looks like in XML -->
<c r="C12" t="e">
  <f>Q1!C10/Q1!C11</f>
  <v>#DIV/0!</v>
</c>
```

问:
- `<f>`公式在战术上是否正确?
- 公式中的单元格是否指向存在的行/列?
- 如果是除法，分母单元格是空的还是零的?

**对于 `broken_sheet_ref` 错误 :**

检查 `xl/workbook.xml` 实际工作表列表 :

```xml
<sheets>
  <sheet name="Summary" sheetId="1" r:id="rId1"/>
  <sheet name="Q1"      sheetId="2" r:id="rId2"/>
  <sheet name="Q2"      sheetId="3" r:id="rId3"/>
</sheets>
```

工作表名称是区分大小写。 `q1` 和 `Q1` 是不同的工作表。 将公式中的名称与这里的名称完全比较 。

### 步骤3:交叉表格参考审计(多表格工作簿)

对于工作簿中包含3或更多工作单，在解包后进行更广泛的交叉引用审计:

```bash
# Extract all formulas containing cross-sheet references
grep -h "<f>" /tmp/xlsx_inspect/xl/worksheets/*.xml | grep "!"

# List all actual sheet names from workbook.xml
grep -o 'name="[^"]*"' /tmp/xlsx_inspect/xl/workbook.xml | grep -v sheetId
```

公式中(在表态为`SheetName!`或`'Sheet Name'!`)显示的每个工作表名称必须出现在工作表列表中。 如果有任何不要匹配，那么即使formula_check.py没有抓住它，也是一种破损的引用(这可以通过只有主单元格被检查的共享公式发生).

要检查共享公式，请查找 `<f t="shared" ref="...">` 元素 :

```xml
<!-- Shared formula: defined on D2, applied to D2:D100 -->
<c r="D2"><f t="shared" ref="D2:D100" si="0">Q1!B2*C2</f><v></v></c>

<!-- Shared formula consumers: only si is present, no formula text -->
<c r="D3"><f t="shared" si="0"/><v></v></c>
```

formula_check.py从主单元格读取公式文本(以上`D2`). 该公式中引用的表`Q1`适用于整个范围`D2:D100`。 如果工作表被打破，则所有99行即使作为空的`<f>`元素出现，也会被打破。

---

## 2级 — 动态验证( LibreOffice 无头)

### 检查 LibreOffice 可用性

```bash
# Check macOS (typical install location)
which soffice
/Applications/LibreOffice.app/Contents/MacOS/soffice --version

# Check Linux
which libreoffice || which soffice
libreoffice --version
```

如果两个命令都没有返回路径，则LibreOffice没有安装。 记录"Tier 2: SKIPPED - LibreOffice不可用",并仅用Tier 1结果继续发送。

### 安装 LibreOffice( 如果环境允许)

macOS:
```bash
brew install --cask libreoffice
```

乌邦图/德比安:
```bash
sudo apt-get install -y libreoffice
```

### 运行无头重新计算

使用专用的重新计算脚本。 它处理跨macOS和Linux的二进制发现，通过输入的临时副本(保留原件)工作，并提供与验证管道兼容的结构化输出和退出代码。

```bash
# Check LibreOffice availability first
python3 SKILL_DIR/scripts/libreoffice_recalc.py --check

# Run recalculation (default timeout: 60s)
python3 SKILL_DIR/scripts/libreoffice_recalc.py /path/to/input.xlsx /tmp/recalculated.xlsx

# For large or complex files, extend the timeout
python3 SKILL_DIR/scripts/libreoffice_recalc.py /path/to/input.xlsx /tmp/recalculated.xlsx --timeout 120
```

`libreoffice_recalc.py`的退出代码 :
- `0` — 重新计算成功，输出文件已写入
- `2` — LibreOffice 未找到( 报告注为 SKIPPED; 不是硬失败)
- `1` — LibreOffice 找到但失败( 超时、 崩溃、 错误的文件)

**脚本的内部作用:**

LibreOffice的`--convert-to xlsx`命令使用全 Calc 引擎打开文件，使用`--infilter="Calc MS Excel 2007 XML"` 过滤器，执行每个公式，将计算值写入`<v>`缓存元素，并保存输出。 这是最接近的服务器侧等效“ 在 Excel 中打开并按 Save” 。 脚本也通过 `--norestore` , 以防止 LibreOffice 尝试恢复以前的会话，这会导致在自动化环境中挂起 。

**如果 LibreOffice 未安装 :**

macOS:
```bash
brew install --cask libreoffice
```

乌邦图/德比安:
```bash
sudo apt-get install -y libreoffice
```

**如果脚本出错( libreoffice_recalc.py 退出时带有代码 1 和 "超时" 消息):**

记录"Tier 2 : TIMEOUT-LibreOffice没有在 Ns 内完成" . 不要 重试一个循环，调查文件是否有循环引用或极大的数据范围。

### 重新计算后重新运行 Tier 1

LibreOffice重新计算后，`<v>`元素包含真实计算值。 以前隐形的错误(因为 `<v>` 在新生成的文件里是空的) 现在以 `t="e"` 单元格的形式出现，并带有实际错误字符串 。

```bash
python3 SKILL_DIR/scripts/formula_check.py /tmp/recalculated.xlsx
```

此第二个 Tier 1 通关是最终的运行时间错误检查。 它发现的任何错误都是真实的计算失败，必须修正 。

---

## 所有 7 错误类型- 原因和固定策略

### # REF! — 无效的单元格引用

**这是什么意思:** 公式引用一个已不存在或绝不存在的单元格、范围或工作表。

**生成文件中的常见原因 :**
- 行/列计算中逐一出错(例如引用行) 0 哪个 does not 存在于 Excel's 1- 基于系统的)
- 列字母计算不正确(例如，列64地图到`BL`,而不是`BK`)
- 公式引用创建或重命名的 绝不 工作表

**XML 签名 :**
```xml
<c r="D5" t="e">
  <f>Sheet2!A0</f>
  <v>#REF!</v>
</c>
```

**修正——纠正引用:**
```xml
<c r="D5">
  <f>Sheet2!A1</f>
  <v></v>
</c>
```

注意: 在修正公式后删除 `t="e"` 并清除 `<v>` 。 错误类型标记属于缓存状态，而不是公式。

**可自动修复?** 只有当正确的目标能够从周围背景中确定，否则会给人类带来审查的选项。

---

### #DIV/0!——由零分队

**这是什么意思:** 公式除以0或空单元格的值(空单元格在算术上下文评价为0).

**生成文件中的常见原因 :**
- `B1`空或零的改变公式 `=(B2-B1)/B1`的百分比
- 比率公式`=Value/Total`,其中总行尚未有人居住

**XML 签名 :**
```xml
<c r="C8" t="e">
  <f>B8/B7</f>
  <v>#DIV/0!</v>
</c>
```

**固定- 用 IFERROR 包扎 :**
```xml
<c r="C8">
  <f>IFERROR(B8/B7,0)</f>
  <v></v>
</c>
```

备选——明确零检查:
```xml
<c r="C8">
  <f>IF(B7=0,0,B8/B7)</f>
  <v></v>
</c>
```

**可自动修复?** 是。 对大多数财务公式来说，与 `IFERROR(...,0)` 相包装是安全的。 如果业务期望结果显示为空白而不是零，请使用 `IFERROR(...,"")` 代替 。

---

### # VALUE! — 数据类型错误

**这是什么意思:** 公式试图在错误类型的值上进行算术或逻辑操作(例如，在数字中添加文本字符串).

**生成文件中的常见原因 :**
- 用于持有数字的单元格被写成字符串类型( `t="s"` 或 `t="inlineStr"` ) 而不是数字类型
- 公式引用包含文本的单元格(例如“千”等单位标签),并将其作为数字处理

**XML 签名 :**
```xml
<c r="F3" t="e">
  <f>E3+D3</f>
  <v>#VALUE!</v>
</c>
```

**Fix —— 检查源单元格是否不正确类型 :**

如果 `D3` 被错误地写成字符串 :
```xml
<!-- Wrong: numeric value stored as string -->
<c r="D3" t="inlineStr"><is><t>1000</t></is></c>

<!-- Correct: numeric value stored as number (t attribute omitted or "n") -->
<c r="D3"><v>1000</v></c>
```

或者，用 `VALUE()` 转换来包扎公式 :
```xml
<c r="F3">
  <f>VALUE(E3)+VALUE(D3)</f>
  <v></v>
</c>
```

**可自动修复?** 部分。如果源单元格类型明显错误(一个数字作为字符串存储),请固定类型。如果原因模糊(单元格中应该包含文本),请标出用于人文审查的选项。

---

### - NAME 未知名称

**这是什么意思:** 公式包含一个Excel 不识别的标识符——要么是一个拼错的函数名称，一个未定义的命名范围，要么是一个在目标Excel版本中没有的函数。

**生成文件中的常见原因 :**
- LLM 写一个带有打字符的函数名 : `SUMIF` 写为 `SUMIFS` 仅当 3 提供论据，或 `XLOOKUP` 用于上下文目标 Excel 2010
- 公式 不 中引用的命名范围存在于 `xl/workbook.xml` 中

**XML 签名 :**
```xml
<c r="B2" t="e">
  <f>SUMSQ(A2:A10)</f>
  <v>#NAME?</v>
</c>
```

**Fix — 校验函数名称和命名范围 :**

请检查date=中的日期值 (帮助) `xl/workbook.xml`:
```xml
<definedNames>
  <definedName name="RevenueRange">Sheet1!$B$2:$B$13</definedName>
</definedNames>
```

如果公式中提及 `RevenuRange`(typo),则将其更正为 `RevenueRange` :
```xml
<c r="B2">
  <f>SUM(RevenueRange)</f>
  <v></v>
</c>
```

**可自动修复?** 只有当正确的名字是明确无误的(例如，存在单一的近似匹配),否则要进行人类审查的选项——功能名称的修补需要理解预期的计算。

---

### #N/A — 数值不详

**这是什么意思:** 查询功能( A)VLOOKUP, HLOOKUP, MATCH, INDEX/MATCH, XLOOKUP搜索一个值，该值 does not 存在于查找表格中。

**生成文件中的常见原因 :**
- 查找密钥存在于公式中，但查找表为空或尚未填入
- 密钥格式不匹配( 文本 " 2024 " 对数字 2024)

**XML 签名 :**
```xml
<c r="G5" t="e">
  <f>VLOOKUP(F5,Assumptions!$A$2:$B$20,2,0)</f>
  <v>#N/A</v>
</c>
```

**修补 — 用 IFERROR 包扎缺失匹配容忍度 :**
```xml
<c r="G5">
  <f>IFERROR(VLOOKUP(F5,Assumptions!$A$2:$B$20,2,0),0)</f>
  <v></v>
</c>
```

**可自动修复?** 如果零默认可以接受，添加`IFERROR`是安全的。 如果搜索失败表明存在数据完整性问题(密钥应当始终存在),不要自动固定——用于人文审查的选项。

---

### # NULL! - 空切开

**这是什么意思:** 空间操作员(计算两个射程的交点)被应用到两个射程不要交叉。

**生成文件中的常见原因 :**
- 两个范围之间的意外空格: `=SUM(A1:A5 C1:C5)` 而不是 `=SUM(A1:A5,C1:C5)`
- 在典型金融模型中很少见到;通常表示公式生成错误

**XML 签名 :**
```xml
<c r="H10" t="e">
  <f>SUM(A1:A5 C1:C5)</f>
  <v>#NULL!</v>
</c>
```

**fix – 将空间替换为逗号( union) 或冒号( 范围 ):**
```xml
<!-- Union of two separate ranges -->
<c r="H10">
  <f>SUM(A1:A5,C1:C5)</f>
  <v></v>
</c>
```

**可自动修复?** 是的，空间操作员在生成的公式中几乎是绝不,用逗号替换是安全的。

---

### # NUM! - 数字错误

**这是什么意思:** 一种公式生成了一个Excel 不能代表的数字(过量，下流)或一个没有实际数字结果的数学操作(负数的平方根，零或负数的LOG).

**生成文件中的常见原因 :**
- IRR或NPV公式，其中现金流量系列没有趋同解决方案
- `SQRT()` 应用到可以为负的单元格
- 非常大的责任

**XML 签名 :**
```xml
<c r="J15" t="e">
  <f>IRR(B5:B15)</f>
  <v>#NUM!</v>
</c>
```

**固定- 增加一个有条件的守卫:**
```xml
<c r="J15">
  <f>IFERROR(IRR(B5:B15),"")</f>
  <v></v>
</c>
```

SQRT :
```xml
<c r="K5">
  <f>IF(A5>=0,SQRT(A5),"")</f>
  <v></v>
</c>
```

**可自动修复?** 部分。 使用 `IFERROR` 包抄会抑制错误显示，但 不 将基本的计算问题固定下来。 即使在应用 IFERROR 包抄后，仍要标记单元格供人类审查 。

---

## Auto-Fix vs. 人类审查决定矩阵

| 错误类型 | 自动Fix安全? | 条件 | 操作 |
|------------|---------------|-----------|--------|
| `#DIV/0!` | 是 | 始终 | 用 `IFERROR(formula,0)` 环绕 |
| `#NULL!` | 是 | 始终 | 将空间操作员替换为逗号 |
| `#REF!` | 是 | 只有在上下文中明确无误的正确目标时 | 正确引用;否则会标出标记 |
| `#NAME?` | 是 | 只要打字有一条合理的修正 | 固定名称; 否则会标 |
| `#N/A` | 有条件的 | 如果零/空白的默认值为企业可接受 | 添加 IFERROR 包装; 文档假设 |
| `#VALUE!` | 有条件的 | 只有在源单元格类型明显错误时 | 固定类型; 否则会标 |
| `#NUM!` | 否 | 始终 | 添加 IFERROR 以压制显示，然后是旗 |
| 破损工作表参考 | 是 | 只有在从 workbook.xml 中识别到已重新命名的工作表时 | 正确名称 |
| 商业逻辑错误 | 绝不 | 任何案件 | 仅限人力审查 |

**何谓商业逻辑错误( 绝不 自动修正) :**
- 一个生成错误数字但没有 Excel 错误的公式(例如，当意图是 `=SUM(B2:B9)` 时为 `=SUM(B2:B8)`)
- IFERROR 默认值有意义的公式(例如，是使用 0 、空白值，还是上期值)
- 任何需要知道公式应计算什么的公式校正错误

---

## 交付标准——审定报告

每项验证任务都必须产生一份结构化报告。 无论是否发现错误，该报告都是可交付的。

### 规定的报告格式

```markdown
## Formula Validation Report

**File**: /path/to/filename.xlsx
**Date**: YYYY-MM-DD
**Sheets checked**: Sheet1, Sheet2, Sheet3
**Total formulas scanned**: N

---

### Tier 1 — Static Validation

**Status**: PASS / FAIL
**Tool**: formula_check.py (direct XML scan)

| Sheet | Cell | Error Type | Detail | Fix Applied |
|-------|------|-----------|--------|-------------|
| Summary | C12 | #REF! | Formula: Q1!A0 | Corrected to Q1!A1 |
| Summary | D15 | broken_sheet_ref | References missing sheet 'Q5' | Renamed to Q4 |

_(If no errors: "No errors detected.")_

---

### Tier 2 — Dynamic Validation

**Status**: PASS / FAIL / SKIPPED
**Tool**: LibreOffice headless (version X.Y.Z) / Not available

_(If SKIPPED: state the reason — LibreOffice not installed, timeout, etc.)_

| Sheet | Cell | Error Type | Detail | Fix Applied |
|-------|------|-----------|--------|-------------|
| Q1 | F8 | #DIV/0! | Formula: C8/C7 | Wrapped with IFERROR |

_(If no errors: "No runtime errors detected after recalculation.")_

---

### Summary

- **Total errors found**: N
- **Auto-fixed**: N (list types)
- **Flagged for human review**: N (list cells and reason)
- **Final status**: PASS (ready for delivery) / FAIL (blocked)

### Human Review Required

| Cell | Error | Reason Auto-Fix Not Applied |
|------|-------|----------------------------|
| Q2!B15 | #NUM! | IRR formula — business must confirm cash flow inputs |
```

### 最低要求字段

报告无效(如果缺少的话，则无法提供):
- 文件路径和日期
- 检查了哪些工作表
- 公式计数共计
- 1级状态，明确 PASS / FAIL
- 2级状态，有明确的PASS / FAIL / SKIPPED ,如果 SKIPPED 则说明理由
- 对于每个错误:工作表、单元格、错误类型和处置(固定或标记)
- 最后交付状况

---

## 常见情况

### 情景 1: 创建新文件后立即验证

当`create.md`工作流程产生新的xlsx时，在任何发送响应之前运行验证。

```bash
# Step 1: Static check on the freshly written file
python3 SKILL_DIR/scripts/formula_check.py /path/to/output.xlsx

# Step 2: Dynamic check (if LibreOffice available)
python3 SKILL_DIR/scripts/libreoffice_recalc.py /path/to/output.xlsx /tmp/recalculated.xlsx
python3 SKILL_DIR/scripts/formula_check.py /tmp/recalculated.xlsx
```

新建文件中的预期行为 : 第一级 1 将发现零个 `error_value` 错误(因为 `<v>` 元素是空的，而不是错误值). 如果工作表名称拼写错误，它会找到任何断开的交叉表格引用 。 2级将填充`<v>`,并显示像`#DIV/0!`这样的运行时间错误。

如果 Tier 2 显示错误，请在源 XML (而不是重新计算的复制) 中修正错误，重新包装，并重运行两个层次 。

### 情景 2 : 编辑现有文件后验证

当 `edit.md` 工作流程修改了已有的 xlsx 时，如果编辑是外科的，只验证受影响的工作表。 如果编辑触及了共享公式或交叉工作表引用，则验证所有工作表 。

```bash
# Targeted static check — look at specific sheet
# (formula_check.py checks all sheets; examine only the relevant section of output)
python3 SKILL_DIR/scripts/formula_check.py /path/to/edited.xlsx --json \
  | python3 -c "
import json, sys
r = json.load(sys.stdin)
for e in r['errors']:
    if e.get('sheet') in ['Summary', 'Q1']:
        print(e)
"
```

编辑修改公式后，总是运行 Tier 2 。 即使 Tier 1 通过了。 编辑到数据区域会导致先前有效的公式产生运行时错误 。

### 假想 3 : 用户提供有疑似公式错误的文件

当用户提交文件并报告错误值或可见错误时:

```bash
# Step 1: Static scan — find all error cells
python3 SKILL_DIR/scripts/formula_check.py /path/to/user_file.xlsx --json > /tmp/validation_results.json

# Step 2: Unpack for manual inspection
python3 SKILL_DIR/scripts/xlsx_unpack.py /path/to/user_file.xlsx /tmp/xlsx_inspect/

# Step 3: Dynamic recalculation
python3 SKILL_DIR/scripts/libreoffice_recalc.py /path/to/user_file.xlsx /tmp/user_file_recalc.xlsx

# Step 4: Re-validate recalculated file
python3 SKILL_DIR/scripts/formula_check.py /tmp/user_file_recalc.xlsx --json > /tmp/validation_after_recalc.json

# Step 5: Compare before and after
python3 - <<'EOF'
import json
before = json.load(open("/tmp/validation_results.json"))
after  = json.load(open("/tmp/validation_after_recalc.json"))
print(f"Before recalc: {before['error_count']} errors")
print(f"After  recalc: {after['error_count']} errors")
EOF
```

如果错误仅在重新计算后出现(而不是在原始的静态扫描中),则公式在策略上是正确的，但在运行时会产生错误的结果。 这些是运行时错误，需要公式级修正，而不是XML - 结构修正。

如果两次扫描中都出现错误，在重新计算前它们已经缓存到`<v>`中——文件之前由Excel / LibreOffice打开，错误持续。

---

## 关键陷阱

**坑1:openpyxl`data_only=True`摧毁公式。**
打开使用 `data_only=True` 的工作簿读取缓存值而不是公式 。 如果你再保存工作簿，则所有 `<f>` 元素将被永久删除并替换为它们最后的标记值 。 绝不使用这个模式进行验证工作流程。

**Pitfall 2 :空的`<v>`与流过的公式不同。**
一个新生成的文件对所有公式单元格都有空的 `<v>` 元素。 formula_check.py 不会 将这些元素报告为错误 —— 它们还不是错误 。 只有在计算出的数值为错误类型时，它们才成为错误。 因此，第二级2级是强制性的。

**Pitfall 3:共享公式错误影响整个范围。**
如果一个共享公式的主单元格存在一个断开的引用，则共享范围内的每个单元格(`ref="D2:D100"`)都会继承那个断开的引用。 逻辑错误的计数可以比formula_check.py输出中明显错误条目的计数大得多。 固定断裂的共享公式时，将主单元格的`<f t="shared" ref="...">`元素固定;消费者(`<f t="shared" si="N"/>`)自动继承修正后的公式。

**坑 4 : 工作表名称对大小写敏感 。**
`=q1!B5`和`=Q1!B5`是不同的参考文献。 Excel在内部对它们的处理相同，但formula_check.py的字符串比较是区分大小写。 如果公式使用一个小写工作表名称，与工作簿中的大写工作表相匹配，则会被标记为破损的引用。 修复是符合`workbook.xml`中的具体病例。

**坑5:`--convert-to xlsx` 不保证公式保存。**
LibreOffice的转换偶尔可以改变某些公式类型(阵列公式，动态数组函数如`SORT`,`UNIQUE`). 在Tier 2之后，如果重新计算的文件显示与修正错误无关的公式变化，不要直接交付重新计算的文件——取而代之的是使用目标XML修正的原始文件。
