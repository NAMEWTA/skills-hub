# 现有 xlsx 的最小入侵编辑

在保存你 不要 触摸的所有内容的同时，对已有的 xlsx 文件进行精确的外科修改: 样式、宏、 数据透视表、 图表、 火花线、 命名范围、 数据验证、 有条件的格式化，以及所有其他嵌入内容。

---

## 1. 何时使用此路径

任务涉及时使用编辑( 解包 ) 路径( XML 编辑 )  **修改已有的 xlsx 文件**:

- 模板填充——以数值或公式填充指定的输入单元格
- 数据更新 - 替换旧的数字，文本，或活文件中的日期
- 内容校正 — 修正错误的值、 断开的公式或打错的标签
- 将新数据行添加到现有表格中
- 重命名一张工作表
- 在特定单元格中应用新样式

不要 从零开始使用此路径创建全新的工作簿。请参见 `create.md` 。

---

## 2. 为什么 openpyxl 回合是禁止对现有文件的

openpyxl `load_workbook()` 后面的`workbook.save()`是一条 **破坏性行动** 在包含高级特性的任何文件上。库默默地将内容降为 不 理解 :

| 特性 | openpyxl 行为 | 后果 |
|---------|-------------------|-------------|
| VBA 宏 (`vbaProject.bin`) (韩语) | 完全丢弃 | 所有自动化都丢失; 文件保存为 `.xlsx` 而非 `.xlsm` |
| 数据透视表 (`xl/pivotTables/`) | 已丢弃 | 交互式分析被销毁 |
| 剪刀游戏 | 已丢弃 | 过滤器 UI 丢失 |
| 火花线( `<sparklineGroups>` ) | 已丢弃 | 单元格内小图消失 |
| 图表格式化细节 | 部分损失 | 序列颜色，自定义轴可能还原 |
| 打印区域/ 分页符 | 有时迷路 | 打印布局变化 |
| 自定义 XML 部件 | 已丢弃 | 第三方数据绑定中断 |
| 主题链接颜色 | 可能取消主题 | 转换为绝对的颜色，断开主题切换 |

即使在一个没有这些特性的"平面"文件中，openpyxl也可能使Excel依赖的XML中的白空间正常化，改变命名空间声明，或者重置`calcMode`旗。

**规则是绝对的:绝不打开一个带有openpyxl的现有文件，以重新保存它。**

XML 直接编辑的方法是安全的，因为它运行在原始字节上。 你只更改你触及的节点，其他的都是字节与原节点的等效 。

---

## 3. 标准作业程序

### 步骤 1 — 解包

```bash
python3 SKILL_DIR/scripts/xlsx_unpack.py input.xlsx /tmp/xlsx_work/
```

脚本解析了 xlsx, 每一份 XML 和 `.rels` 文件的漂亮打印，如果检测到高风险内容( VBA, 数据透视表，图表) , 则打印一个分类的密钥文件目录和警告 。

在进行前仔细阅读打印输出。 如果脚本报告 `xl/vbaProject.bin` 或 `xl/pivotTables/` , 请遵守 7 节的限制 。

### 2步——侦察

在触摸任何东西之前先绘制结构图。

**识别工作表名称及其 XML 文件 :**

```
xl/workbook.xml  →  <sheet name="Revenue" sheetId="1" r:id="rId1"/>
xl/_rels/workbook.xml.rels  →  <Relationship Id="rId1" Target="worksheets/sheet1.xml"/>
```

名为“Revenue”的工作表生活在 `xl/worksheets/sheet1.xml` 中。 总是在编辑工作表之前解决此绘图问题 。

**理解共享字符串表 :**

```bash
# Count existing entries in xl/sharedStrings.xml
grep -c "<si>" /tmp/xlsx_work/xl/sharedStrings.xml
```

每个文本单元格在本表格中使用基于零的索引。在附加前要知道当前数。

**了解样式表 :**

```bash
# Count existing cellXfs entries
grep -c "<xf " /tmp/xlsx_work/xl/styles.xml
```

新样式槽在已有槽之后附加。 第一个新槽的索引 = 当前计数 。

**扫描目标工作表中的高风险XML区域:**

在编辑前在目标 `sheet*.xml` 中查找这些元素 :

- `<mergeCell>` — 合并单元格区域; 行/列插入切换这些
- `<conditionalFormatting>`——条件范围;行/栏插入这些
- `<dataValidations>`——验证范围;行/列插入这些
- `<tableParts>` — 表格定义; 在表格中插入行需要 `<tableColumn>` 更新
- `<sparklineGroups>` — 闪光线; 不修改保存

### 步骤 3 — 地图意向最小的 XML 变化

在写一个单一字符之前，生成一个精确的 XML 节点更改的书面列表 。 这样可以防止瞄准镜的爬升 。

| 用户意图 | 要更改的文件 | 要更改的节点 |
|-------------|----------------|-----------------|
| 更改单元格的数值 | `xl/worksheets/sheetN.xml` | `<v>`在目标`<c>`内 |
| 更改单元格的文本 | `xl/sharedStrings.xml`(附录)+`xl/worksheets/sheetN.xml` | 新建 `<si>`, 更新单元格 `<v>` 索引 |
| 更改单元格的公式 | `xl/worksheets/sheetN.xml` | 目标 `<c>` 内的 `<f>` 文本 |
| 在底部添加新数据行 | `xl/worksheets/sheetN.xml`+可能为`xl/sharedStrings.xml` | 附加 `<row>` 元素 |
| 对单元格应用新样式 | `xl/styles.xml` + `xl/worksheets/sheetN.xml` | 在 `<cellXfs>` 中附加 `<xf>`, 在 `<c>` 上更新 `s` 属性 |
| 重命名工作表 | `xl/workbook.xml` | `<sheet>` 元素上的 `name` 属性 |
| 重命名工作表( 带有交叉工作表公式) | `xl/workbook.xml` + 所有 `xl/worksheets/*.xml` 键 | `name` 属性 + `<f>` 文本引用旧名 |

### 步骤 4 —— 执行更改

使用 Edit 工具。 编辑最小值。 绝不 重写整个文件 。

每种操作类型的精确XML图案见第4节。

### 步骤 5 — 连锁检查

任何变更后，如需变更行或列位置，将审计所有受影响的职位 XML 区域 5.

### 步骤 6 - 包和验证

```bash
python3 SKILL_DIR/scripts/xlsx_pack.py /tmp/xlsx_work/ output.xlsx
python3 SKILL_DIR/scripts/formula_check.py output.xlsx
```

pack 脚本在创建 ZIP 之前验证 XML 良好形状。 在打包前纠正任何已报告的解析错误。 在打包后，运行 `formula_check.py` 以确认没有引入公式错误 。

---

## 4. 通用编辑的精确 XML 模式

### 4.1 更改数字单元格值

在工作表 XML 中查找 `<c r="B5">` 元素并替换 `<v>` 文本 。

**在此之前:**
```xml
<c r="B5">
  <v>1000</v>
</c>
```

**之后( 新值 1500 ) :**
```xml
<c r="B5">
  <v>1500</v>
</c>
```

规则:
- 不要 添加或删除 `s` 属性(样式),除非明确改变样式。
- 不要添加一个`t`属性——数字省略`t`或使用`t="n"`.
- 不要改变`r`属性(单元格参考).

---

### 4.2 更改文本单元格值

文本单元格按索引(`t="s"`)引用共享字符串表。 你 不能 在不影响使用同一索引的其他单元格的情况下，编辑位置上的字符串。 安全的方法是附加一个新的条目。

**在——共享字符串文件(`xl/sharedStrings.xml`)之前 :**
```xml
<sst count="4" uniqueCount="4">
  <si><t>Revenue</t></si>
  <si><t>Cost</t></si>
  <si><t>Margin</t></si>
  <si><t>Old Label</t></si>
</sst>
```

**后 — 附加新字符串，递增计数 :**
```xml
<sst count="5" uniqueCount="5">
  <si><t>Revenue</t></si>
  <si><t>Cost</t></si>
  <si><t>Margin</t></si>
  <si><t>Old Label</t></si>
  <si><t>New Label</t></si>
</sst>
```

新字符串位于指数4(零基).

**工作表 XML 中的单元格 :**
```xml
<c r="A7" t="s">
  <v>3</v>
</c>
```

**后——指新指数:**
```xml
<c r="A7" t="s">
  <v>4</v>
</c>
```

规则:
- 绝不 修改或删除现有的 `<si>` 项。仅是附件 。
- `count`和`uniqueCount`必须同时递增。
- 如果新字符串包含 `&`, `<`,或 `>`,逃离他们: `&amp;`, `&lt;`, `&gt;`.
- 如果字符串有前导或后导空格，请在 `<t>` 中添加 `xml:space="preserve"` :
  ```xml
  <si><t xml:space="preserve">  indented text  </t></si>
  ```

---

### 4.3 修改公式

公式存储在 `<f>` 元素中 **没有主音 `=`** (不同于你在 Excel 的 UI 中键入的).

**在此之前:**
```xml
<c r="C10">
  <f>SUM(C2:C9)</f>
  <v>4800</v>
</c>
```

**在( 扩展范围) 之后 :**
```xml
<c r="C10">
  <f>SUM(C2:C11)</f>
  <v></v>
</c>
```

规则:
- 更改公式时将 `<v>` 清除为空字符串。 缓存值现在已停止 。
- 不要在公式单元格中添加`t="s"`或任何类型属性。 `t`属性缺失或使用一个结果类型值，而不是公式标记。
- 交叉表格引用使用 `SheetName!CellRef` 。如果工作表名称包含空格，则用单引号包: `'Q1 Data'!B5` 。
- `<f>`文本的不得包括领先的`=`.

**之前( 将硬编码值转换为活式) :**
```xml
<c r="D15">
  <v>95000</v>
</c>
```

**后为:**
```xml
<c r="D15">
  <f>SUM(D2:D14)</f>
  <v></v>
</c>
```

---

### 4.4 添加新数据行

在 `<sheetData>` 内最后一个 `<row>` 元素之后追加。 OOXML 中的行号是 1 - 基数，必须按顺序排列 。

**在(最后一行为10行)之前 :**
```xml
  <row r="10">
    <c r="A10" t="s"><v>3</v></c>
    <c r="B10"><v>2023</v></c>
    <c r="C10"><v>88000</v></c>
    <c r="D10"><f>C10*1.1</f><v></v></c>
  </row>
</sheetData>
```

**之后(附上新行11):**
```xml
  <row r="10">
    <c r="A10" t="s"><v>3</v></c>
    <c r="B10"><v>2023</v></c>
    <c r="C10"><v>88000</v></c>
    <c r="D10"><f>C10*1.1</f><v></v></c>
  </row>
  <row r="11">
    <c r="A11" t="s"><v>4</v></c>
    <c r="B11"><v>2024</v></c>
    <c r="C11"><v>96000</v></c>
    <c r="D11"><f>C11*1.1</f><v></v></c>
  </row>
</sheetData>
```

规则:
- 行内的每个`<c>`都必须有`r`设置到正确的单元格地址(如`A11`).
- 文本单元格需要 `t="s"` 和 `<v>` 中的一个 sharedStrings 索引。数字单元格省略 `t` 。
- 公式单元格使用`<f>`和一个空的`<v>`.
- 如果你想要匹配样式，请从上行复制 `s` 属性。 不要 创建了 不 在 `styles.xml` 中存在的样式索引 。
- 如果工作表包含一个`<dimension>`元素(例如`<dimension ref="A1:D10"/>`),则更新它以包含新行:`<dimension ref="A1:D11"/>` .
- 如果工作表包含一个 `<tableparts>` 引用一个表格，则更新该表格对应的 `xl/tables/tableN.xml` 文件的 `ref` 属性。

---

### 4.5 添加新列

将新的`<c>`元素添加到每个现有的`<row>`中，如果存在，则更新`<cols>`部分。

**之前( 列 A- C ):**
```xml
<cols>
  <col min="1" max="3" width="14" customWidth="1"/>
</cols>
<sheetData>
  <row r="1">
    <c r="A1" t="s"><v>0</v></c>
    <c r="B1" t="s"><v>1</v></c>
    <c r="C1" t="s"><v>2</v></c>
  </row>
  <row r="2">
    <c r="A2"><v>100</v></c>
    <c r="B2"><v>200</v></c>
    <c r="C2"><v>300</v></c>
  </row>
</sheetData>
```

**之后(添加D栏):**
```xml
<cols>
  <col min="1" max="3" width="14" customWidth="1"/>
  <col min="4" max="4" width="14" customWidth="1"/>
</cols>
<sheetData>
  <row r="1">
    <c r="A1" t="s"><v>0</v></c>
    <c r="B1" t="s"><v>1</v></c>
    <c r="C1" t="s"><v>2</v></c>
    <c r="D1" t="s"><v>5</v></c>
  </row>
  <row r="2">
    <c r="A2"><v>100</v></c>
    <c r="B2"><v>200</v></c>
    <c r="C2"><v>300</v></c>
    <c r="D2"><f>A2+B2+C2</f><v></v></c>
  </row>
</sheetData>
```

规则:
- 结尾处(在最后一列之后)添加一列是安全的——没有现有的公式引用移位。
- 在中间插入一列将所有列向右移动，这需要与行插入相同的级联更新(参见5节。
- 如果存在的话，更新 `<dimension>` 元素 。

---

### 4.6 修改或添加样式

样式使用多级间接参考链。 全链读 `ooxml-cheatsheet.md`。 密钥规则 : **只附加新条目，绝不 修改已有条目**.

**假设情况:** 添加一个尚未存在的蓝色-font样式(对于硬码输入单元格).

**步骤 1 – 检查`xl/styles.xml`中是否存在匹配字体 :**
```xml
<!-- Look inside <fonts> for an existing blue font -->
<font>
  <color rgb="000000FF"/>
  <!-- other attributes -->
</font>
```

如果找到，请注意其索引(`<fonts>`列表中的零位)。如果没有找到，请附加。

**步骤 2 - 需要时添加新字体 :**

在此之前:
```xml
<fonts count="3">
  <font>...</font>   <!-- index 0 -->
  <font>...</font>   <!-- index 1 -->
  <font>...</font>   <!-- index 2 -->
</fonts>
```

后为:
```xml
<fonts count="4">
  <font>...</font>   <!-- index 0 -->
  <font>...</font>   <!-- index 1 -->
  <font>...</font>   <!-- index 2 -->
  <font>
    <b/>
    <sz val="11"/>
    <color rgb="000000FF"/>
    <name val="Calibri"/>
  </font>             <!-- index 3 (new) -->
</fonts>
```

**步骤 3 — 在 `<cellXfs>` 中添加一个新的 `<xf>` :**

在此之前:
```xml
<cellXfs count="5">
  <xf .../>   <!-- index 0 -->
  <xf .../>   <!-- index 1 -->
  <xf .../>   <!-- index 2 -->
  <xf .../>   <!-- index 3 -->
  <xf .../>   <!-- index 4 -->
</cellXfs>
```

后为:
```xml
<cellXfs count="6">
  <xf .../>   <!-- index 0 -->
  <xf .../>   <!-- index 1 -->
  <xf .../>   <!-- index 2 -->
  <xf .../>   <!-- index 3 -->
  <xf .../>   <!-- index 4 -->
  <xf numFmtId="0" fontId="3" fillId="0" borderId="0" xfId="0"
      applyFont="1"/>   <!-- index 5 (new) -->
</cellXfs>
```

**步骤 4 – 应用到目标单元格 :**

在此之前:
```xml
<c r="B3">
  <v>0.08</v>
</c>
```

后为:
```xml
<c r="B3" s="5">
  <v>0.08</v>
</c>
```

规则:
- 绝不删除或重排`<fonts>`,`<fills>`,`<borders>`,`<cellXfs>`中已有条目。
- 附加时总是更新 `count` 属性 。
- 新`cellXfs`指数=附件前的旧`count`值(零:如果计数为5,新指数为5).
- 自定义 `numFmt` IDs 一定是，我必须.. 164 或以上，或以上，或以上，或以上，或以上，或以上，或以上。 IDs 0–163 内置和 must not 重宣释。
- 如果想要的样式已经存在于文件的其他地方(在类似单元格上),则重新使用其`s`指数而不是创建重复。

---

### 4.7 重命名工作表

**只有`xl/workbook.xml`需要改变** ——除非交叉表格公式引用了旧名称。

**在此之前( `xl/workbook.xml` ):**
```xml
<sheet name="Sheet1" sheetId="1" r:id="rId1"/>
```

**后为:**
```xml
<sheet name="Revenue" sheetId="1" r:id="rId1"/>
```

**如果工作表中有任何公式引用旧名称，请同时更新:**

在此之前( `xl/worksheets/sheet2.xml` ):
```xml
<c r="B5"><f>Sheet1!C10</f><v></v></c>
```

后为:
```xml
<c r="B5"><f>Revenue!C10</f><v></v></c>
```

如果新名称包含空格 :
```xml
<c r="B5"><f>'Q1 Revenue'!C10</f><v></v></c>
```

为旧名扫描所有工作表 XML 文件 :
```bash
grep -r "Sheet1!" /tmp/xlsx_work/xl/worksheets/
```

规则:
- `.rels`文件和`[Content_Types].xml` do NOT需要更改——它们引用的是XML文件路径，而不是工作表名称。
- `sheetId` 不得变化;是一个稳定的内部标识符。
- 工作表名称在公式引用中具有大小写敏感性。

---

## 5. 高风险操作——连带效应

### 5.1 在中间插入一行

在 N 位位置插入一行从 N 向下移动所有行。 每个 XML 文件里所有引用这些行的条目都必须更新 。

**要检查和更新的文件 :**

| XML区域 | 更新内容 | 示例变化 |
|------------|---------------|---------------|
| 工作表 `<row r="...">` 属性 | Increment row number for all rows >= N | `r="7"` → `r="8"` |
| 这些行里所有`<c r="...">` | 单元格地址中增加行号 | `r="A7"` → `r="A8"` |
| 任意工作表中的全部 `<f>` 公式文本 | 移动绝对行引用QQ N | `B7` → `B8` |
| `<mergeCell ref="...">` | 移动开始和结束行 | `A7:C7` → `A8:C8` |
| `<conditionalFormatting sqref="...">` | 移动范围 | `A5:D20` → `A5:D21` |
| `<dataValidations sqref="...">` | 移动范围 | `B6:B50` → `B7:B51` |
| `xl/charts/chartN.xml` 数据源范围 | Shift 序列范围 | `Sheet1!$B$5:$B$20` → `Sheet1!$B$6:$B$21` |
| `xl/pivotTables/*.xml` 源范围 | 移动源数据范围 | 极为谨慎地处理——见7节 |
| `<dimension ref="...">` | 扩大以包括新的范围 | `A1:D20` → `A1:D21` |
| `xl/tables/tableN.xml` `ref` 属性 | 扩展表格边界 | `A1:D20` → `A1:D21` |

**不要 尝试行手动插入大型或公式重的文件。** 使用专用的换行脚本 :

```bash
# Insert 1 row at row 5: all rows 5 and below shift down by 1
python3 SKILL_DIR/scripts/xlsx_shift_rows.py /tmp/xlsx_work/ insert 5 1

# Delete 1 row at row 8: all rows 9 and above shift up by 1
python3 SKILL_DIR/scripts/xlsx_shift_rows.py /tmp/xlsx_work/ delete 8 1
```

脚本更新为一传: `<row r="...">` 属性， `<c r="...">` 单元格地址，全部 `<f>` 每个工作表的公式文本， `<mergeCell>` 范围， `<conditionalFormatting sqref="...">`, `<dataValidation sqref="...">`, `<dimension ref="...">`列表 `ref` 属性在 `xl/tables/`中，图表序列范围 `xl/charts/`中，并显示缓存源区域 `xl/pivotCaches/`.

**在运行了换行脚本后，总是重新包装和验证:**
```bash
python3 SKILL_DIR/scripts/xlsx_pack.py /tmp/xlsx_work/ output.xlsx
python3 SKILL_DIR/scripts/formula_check.py output.xlsx
```

**脚本是做什么的 NOT 更新( 手动审查 ) :**
- 以 `xl/workbook.xml` `<definedNames>` 命名范围——如果引用了移位行，则检查和更新 。
- 公式内结构化的表格参考文献(`Table[@Column]`).
- `xl/externalLinks/`的外部工作簿链接。

### 5.2 在中间插入一列

与插入行相同级联逻辑，但用于列 。 在公式(`B`,`$C`等)和合并单元格区域，有条件格式化区域，图表数据源中的列引用均需要更新。

列字母移位更难于安全自动化 **结尾附加列** 尽可能

### 5.3 删除行或列

删除比插入更危险，因为任何引用已删除的行或列的公式都会变成`#REF!`。删除前:

1. 搜索所有 `<f>` 元素以查找已删除范围的引用 。
2. 如果任何公式引用删除行/栏中的单元格，则不要删除——相反，要么清除行的数据，要么查询用户。
3. 删除后，将所有引用的行/列移到删除点向下/向左移。

---

## 6. 模板填充——识别和输入单元格

模板指定某些单元格为输入区。识别这些单元格的共同模式 :

### 6.1 模板信号输入区

| 信号 | XML 表达式 | 寻找什么? |
|--------|-------------------|-----------------|
| 蓝色字体颜色 | `s` 属性指向带有 `fontId` 的 `cellXfs` 条目 ~ `<color rgb="000000FF"/>` | 检查 `styles.xml` 以解码 `s` 值 |
| 黄色填充( 高亮) | `s` → `fillId` → `<fill><patternFill><fgColor rgb="00FFFF00"/>` | |
| 空 `<v>` 元素 | `<c r="B5"><v></v></c>` 或 `<row>` 完全没有单元格 | 单元格还没有值 |
| 单元格附近的注释/注释 | `xl/comments1.xml` 与 `ref="B5"` | 注释经常标签输入字段 |
| 命名范围 | `xl/workbook.xml` `<definedName>` 元素 | 模板可能定义 `InputRevenue` 等 。 |

### 6.2 正在填充模板单元格

Do not 变动 `s` 属性。 Do not 变动 `t` 属性，除非你必须从空改为输入。只有更改 `<v>` 或添加 `<f>`.

**前( 保留样式的空输入单元格) :**
```xml
<c r="C5" s="3">
  <v></v>
</c>
```

**后面( 以数字填充，样式不变 ) :**
```xml
<c r="C5" s="3">
  <v>125000</v>
</c>
```

**之后( 以文字填充 —— 需要共享字符串条目优先):**
```xml
<!-- 1. Append to sharedStrings.xml: <si><t>North Region</t></si> at index 7 -->
<c r="C5" t="s" s="3">
  <v>7</v>
</c>
```

**后面( 内有公式，保留样式) :**
```xml
<c r="C5" s="3">
  <f>Assumptions!D12</f>
  <v></v>
</c>
```

### 6.3 不打开文件的 Excel 输入区

解开后，解码可疑输入单元格上的样式索引，以确定它们是否有模板的输入颜色 :

1. 注意单元格上的`s`值(如`s="4"`).
2. 在`xl/styles.xml`中，查找`<cellXfs>`并查看5th条目(index 4 .).
3. 注意其`fontId`(如`fontId="2"`).
4. 在`<fonts>`中，查看3rd条目(index 2),并检查`<color rgb="000000FF"/>`(蓝色)或其他输入标记。

如果模板使用命名区域作为输入字段，请从 `xl/workbook.xml` 读取:
```xml
<definedNames>
  <definedName name="InputGrowthRate">Assumptions!$B$5</definedName>
  <definedName name="InputDiscountRate">Assumptions!$B$6</definedName>
</definedNames>
```

直接填充目标单元格(`Assumptions!B5`,`Assumptions!B6`).

### 6.4 模板填充规则

- 仅填充指定为输入的模板。不要 填充公式驱动的单元格。
- 不要在填充时应用新样式。模板的格式是可交付的。
- 不要 在模板的数据区域内添加或删除行，除非模板明确有"此处附录"区域。
- 填充后，验证没有引入公式错误:一些模板有输入-验证公式，如果输入错误的数据类型，则生成`#VALUE!`.

---

## 7. 你必须修改 绝不 的文件

### 7.1 绝对无触摸列表

| 文件/ 位置 | 原因 |
|-----------------|-----|
| `xl/vbaProject.bin` | 二进制 VBA 字节代码。 任何字节修改都会损坏宏项目。 编辑甚至一个字节都会使宏无法加载 。 |
| `xl/pivotCaches/pivotCacheDefinition*.xml` | 缓存定义将数据透视表与其源数据联系起来。 不更新相应的 `pivotTable*.xml` 则会腐蚀枢轴 。 |
| `xl/pivotTables/*.xml` | 数据透视表XML与缓存定义和内态Excel在负载上重建紧密结合。 不要编辑。 如果你现在将行和枢轴的源范围转换为错误的数据，则只更新缓存定义中的`<cacheSource>`范围，并且仅更新数据透视表中的`ref`属性——没有其它变化。|
| `xl/slicers/*.xml` | 切换器连接到特定的缓存 IDs 和 volt 字段。 打破这些连接会无声地损坏文件 。 |
| `xl/connections.xml` | 外部数据连接。 编辑断开实时数据刷新 。 |
| `xl/externalLinks/` | 外部工作簿链接。 二进制 `.bin` 这里的文件 must not 将修改。 |

### 7.2 有条件的安全文件( 仅更新特定属性)

| 文件 | 需要更新的内容 | 何以独行独行 |
|------|--------------------|--------------------|
| `xl/charts/chartN.xml` | 行/列转后的数据序列参考(`<numRef><f>`) | 图表类型、格式、布局 |
| `xl/tables/tableN.xml` | 添加行后 `ref` 属性于 `<table>` | 列定义、样式信息 |
| `xl/pivotCaches/pivotCacheDefinition*.xml` | `<cacheSource><worksheetSource>`上移出源数据后的 `ref` 属性 | 所有其他内容 |

---

## 8. 每次编辑后验证

绝不 跳过验证。 即使公式中的单字符变化也会导致连带错误 。

```bash
# Pack
python3 SKILL_DIR/scripts/xlsx_pack.py /tmp/xlsx_work/ output.xlsx

# Static formula validation (always run)
python3 SKILL_DIR/scripts/formula_check.py output.xlsx

# Dynamic validation (if LibreOffice available)
python3 SKILL_DIR/scripts/libreoffice_recalc.py output.xlsx /tmp/recalc.xlsx
python3 SKILL_DIR/scripts/formula_check.py /tmp/recalc.xlsx
```

如果 `formula_check.py` 报告任何错误 :
1. 再次解包输出文件( 它是已打包的版本) 。
2. 在工作表 XML 中查找所报单元格 。
3. 修复 `<f>` 元素 。
4. 重新包装和重新验证。

不要发送文件直到`formula_check.py`报告零错误。

---

## 9. 绝对规则摘要

| 规则 | 理由 |
|------|-----------|
| 绝不 在已有文件中使用 openpyxl `load_workbook` + `save` | 圆桌会破坏数据透视表，VBA,火花线，切片机 |
| 绝不 删除或重排 sharedStrings 中已有的 `<si>` 条目 | 打破每个引用该索引的单元格 |
| 绝不 删除或重排 `<cellXfs>` 中已有的 `<xf>` 条目 | 使用该样式索引打破每个单元格 |
| 绝不 修改 `vbaProject.bin` | 二进制文件; 任何更改都会损坏 VBA |
| 重命名工作表时的 绝不 更改 `sheetId` | 内部 ID 稳定; 更改它断开关系 |
| 绝不 跳过编辑后验证 | 未发现的断开的引用 |
| 绝不 编辑多于需要的 XML 节点 | 额外的变革有可能带来微妙的腐败 |
| 更改公式时将 `<v>` 清除为空字符串 | 防止低调缓存值误导下游消费者 |
| 仅追加到 sharedStrings | 现有指数必须仍然有效 |
| 只添加到样式收藏 | 现有样式索引必须保持有效 |
