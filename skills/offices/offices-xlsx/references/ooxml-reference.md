# SpreadsheetML 结构速查

## 包中的主要部件

| 路径 | 含义 |
|---|---|
| `[Content_Types].xml` | 扩展名与各部件的类型声明 |
| `_rels/.rels` | 包到工作簿等根部件的关系 |
| `xl/workbook.xml` | 工作表清单、名称、计算设置 |
| `xl/_rels/workbook.xml.rels` | 工作表、样式、字符串等关系 |
| `xl/worksheets/sheetN.xml` | 单元格、合并、验证与视图 |
| `xl/styles.xml` | 字体、填充、边框、数字格式、组合样式 |
| `xl/sharedStrings.xml` | 可选的共享文本表 |
| `xl/tables/`、`xl/charts/` | 表格对象与图表部件 |
| `xl/pivotCaches/`、`xl/pivotTables/` | 透视缓存与透视表 |
| `xl/vbaProject.bin` | 宏项目二进制，保持原字节 |

默认 SpreadsheetML 命名空间为 `http://schemas.openxmlformats.org/spreadsheetml/2006/main`，关系属性命名空间为 `http://schemas.openxmlformats.org/officeDocument/2006/relationships`。XML 标签、API 和类型值是格式接口，不翻译。

## 单元格与公式

```xml
<c r="A1" t="s" s="4"><v>0</v></c>
<c r="B2" s="5"><v>125000</v></c>
<c r="C2" s="7"><v>0.125</v></c>
<c r="D2" t="b"><v>1</v></c>
<c r="E2" s="6"><f>B2*C2</f></c>
<c r="F2" t="inlineStr"><is><t>备注</t></is></c>
```

`r` 为 A1 地址，`s` 为样式索引；数值可以省略 `t`，`s` 表示共享字符串、`inlineStr` 表示内联文本、`b` 表示布尔、`e` 表示缓存错误。公式结果为字符串时使用对应合法缓存类型，不能把所有公式结果都强制写数值。

Excel 行列从 1 起；`A=1`、`Z=26`、`AA=27`、`AZ=52`。转换可用 `openpyxl.utils.get_column_letter()` 与 `column_index_from_string()`。`$A$1` 全绝对、`A$1` 固定行、`$A1` 固定列；结构插入与复制公式的引用调整规则不同。

共享公式主格必须有正文、`si` 与 `ref`，从格保留相同 `si`；数组公式还需正确范围及对应计算引擎支持。修改时清除旧缓存，不能用旧值掩盖未计算状态。

## 样式与共享字符串

`cellXfs` 的 `<xf>` 数组通过位置索引引用；字体、填充、边框同样按位置索引。追加后更新 `count`，不得重排原项。自定义数字格式从未占用的 164 以上编号选择；`0` 为常规，`1` 为整数，`3` 为千分整数，`9`/`10` 为百分比，日期内置代码可能受地区影响。

共享字符串 `<si>` 可以含 `<t>` 或多个富文本 `<r>`。`uniqueCount` 为字符串项数，`count` 为所有引用次数；新增格复用旧字符串时也要更新引用总数。纯内联文本工作簿可以没有共享字符串部件。

## 关系与工作表同步

通过 `<sheet r:id="...">` 找关系的 `Id`，再按所在部件解析 `Target`。包绝对目标 `/xl/worksheets/sheet1.xml` 仍是包内路径。不能跟随 `TargetMode="External"` 到宿主文件系统。

新增工作表同时更新工作簿清单、关系、内容类型与实际部件。重命名保持内部 ID，另行更新引用。缺少声明部件必须视为失败，而不是静默略过工作表。

## 尺寸、视图与节点次序

```xml
<dimension ref="A1:D20"/>
<sheetViews>
  <sheetView workbookViewId="0">
    <pane xSplit="1" ySplit="1" topLeftCell="B2" activePane="bottomRight" state="frozen"/>
  </sheetView>
</sheetViews>
<cols><col min="1" max="1" width="24" customWidth="1"/></cols>
<sheetData>
  <row r="1" ht="24" customHeight="1"><c r="A1" t="inlineStr"><is><t>标题</t></is></c></row>
</sheetData>
```

`cols` 位于 `sheetData` 前，冻结窗格属于 `sheetViews/sheetView`；合并区域、条件格式与数据验证位于规范规定的位置。保留原节点顺序。一个 XML 能被解析并不表示它符合全部 OOXML 约束。

## 错误与验证

常见错误缓存包括 `#REF!`、`#DIV/0!`、`#VALUE!`、`#NAME?`、`#NULL!`、`#NUM!`、`#N/A`；新版 Excel 还有其他错误类型，应按实际单元格检查。打包前验证 XML 良构性，打包后检查静态引用、实际重算、结果与部件保真。
