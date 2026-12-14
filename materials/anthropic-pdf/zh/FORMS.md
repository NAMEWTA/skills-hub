**CRITICAL:你MUST按顺序完成这些步骤。 不要 跳过前方写入代码。**

如果你需要填写 PDF 表格，请先检查 PDF 是否有可填表字段。 请从文件目录中运行此脚本 :
 `python scripts/check_fillable_fields.py <file.pdf>`, 并视结果而定，转到“ 可填字段” 或“ 不填字段” 并遵循这些指令 。

# 可填写的字段
如果 PDF 有可填表字段:
- 从此文件的目录中运行此脚本: `python scripts/extract_form_field_info.py <input.pdf> <field_info.json>` 。 它会创建一个带有此格式的字段列表的 JSON 文件 :
```
[
  {
    "field_id": (unique ID for the field),
    "page": (page number, 1-based),
    "rect": ([left, bottom, right, top] bounding box in PDF coordinates, y=0 is the bottom of the page),
    "type": ("text", "checkbox", "radio_group", or "choice"),
  },
  // Checkboxes have "checked_value" and "unchecked_value" properties:
  {
    "field_id": (unique ID for the field),
    "page": (page number, 1-based),
    "type": "checkbox",
    "checked_value": (Set the field to this value to check the checkbox),
    "unchecked_value": (Set the field to this value to uncheck the checkbox),
  },
  // Radio groups have a "radio_options" list with the possible choices.
  {
    "field_id": (unique ID for the field),
    "page": (page number, 1-based),
    "type": "radio_group",
    "radio_options": [
      {
        "value": (set the field to this value to select this radio option),
        "rect": (bounding box for the radio button for this option)
      },
      // Other radio options
    ]
  },
  // Multiple choice fields have a "choice_options" list with the possible choices:
  {
    "field_id": (unique ID for the field),
    "page": (page number, 1-based),
    "type": "choice",
    "choice_options": [
      {
        "value": (set the field to this value to select this option),
        "text": (display text of the option)
      },
      // Other choice options
    ],
  }
]
```
- 用此脚本将 PDF 转换为 PNGs( 每页一个图像) (运行于此文件的目录) :
`python scripts/convert_pdf_to_images.py <file.pdf> <output_directory>`然后分析图像以确定每个窗体字段的目的(确保将绑定的框PDF坐标转换成图像坐标).
- 以此格式创建一个 `field_values.json` 文件，其中包含每个字段要输入的值 :
```
[
  {
    "field_id": "last_name", // Must match the field_id from `extract_form_field_info.py`
    "description": "The user's last name",
    "page": 1, // Must match the "page" value in field_info.json
    "value": "Simpson"
  },
  {
    "field_id": "Checkbox12",
    "description": "Checkbox to be checked if the user is 18 or over",
    "page": 1,
    "value": "/On" // If this is a checkbox, use its "checked_value" value to check it. If it's a radio button group, use one of the "value" values in "radio_options".
  },
  // more fields
]
```
- 从此文件的目录中运行 `fill_fillable_fields.py` 脚本以创建填充的 PDF :
`python scripts/fill_fillable_fields.py <input pdf> <field_values.json> <output pdf>` 此脚本将验证你提供的字段 IDs 和值是否有效; 如果它打印出错误消息，请更正相应的字段并再次尝试 。

# 不可填写的字段
如果 PDF 没有可填表字段，你会添加文本注释。首先尝试从 PDF 结构中提取坐标( 更精确), 然后在需要时返回到视觉估计中 。

## 步骤 1: 先尝试结构提取

运行此脚本以提取文本标签、行和复选框及其精确的PDF坐标:
`python scripts/extract_form_structure.py <input.pdf> form_structure.json`

这创建了一个 JSON 文件，包含 :
- **标签**: 每一个有精确坐标的文本元素( x0, 上，x1, 底部为 PDF 点)
- **线**: 定义行边界的水平线
- **复选框**: 小方形矩形为复选框(带有中心坐标)
- **row_boundaries**: 从水平线计算的行顶/底位置

**检查结果**: 如果 `form_structure.json` 具有有意义的标签( 文本元素与窗体字段相对应) , 使用 **方法A:基于结构的坐标**如果 PDF 以扫描/图像为基础，且标签很少或没有标签，则使用 **方法B:视觉估计**.

---

## 方法A:基于结构的坐标(首选)

当 `extract_form_structure.py` 在 PDF 中找到文本标签时使用此选项 。

### A. 1: 结构分析

读 form_structure.json 并识别 :

1. **标签组**: 构成单一标签的相邻文本元素(例如“最后”+“名称”)
2. **行结构**: 具有类似 `top` 值的标签在同一行
3. **外地栏**: 标签结束后开始的条目区域 (x0 = 标签.x1 + 间隙)
4. **复选框**: 从结构直接使用复选框坐标

**坐标系统**: PDF坐标，其中y=0位于页面的TOP,y向下递增。

### A. 2: 检查失踪要件

结构提取可能无法检测所有的形式元素。 常见情况 :
- **圆形复选框**: 仅检测到正方形矩形为复选框
- **复杂图形**: 装饰性元素或非标准形式控制
- **变色或浅色元素**: 无法提取

如果你看到窗体字段 PDF 图像没有在 form_structure.json,你需要使用 **视觉分析** 用于这些具体领域(见下文“黑布里德方法”)。

### A. 3 : 以 PDF坐标创建 fields.json

对于每个字段，从提取的结构计算条目坐标:

**文本字段 :**
- 条目 x0 = 标签 x1 + 5(标签后的小缺口)
- 条目 x1 = 下一个标签的 x0, 或行边界
- 条目顶部 = 与标签顶部相同
- 输入底线 = 下面的行边界线，或标签底线 + row_height

**复选框 :**
- 直接使用 form_structure.json 的复选框矩形坐标
- entry_bounding_box = [checkbox.x0, checkbox.top, checkbox.x1, checkbox.bottom] (中文(简体) )

使用 `pdf_width` 和 `pdf_height` 创建 fields.json(信号 PDF 坐标):
```json
{
  "pages": [
    {"page_number": 1, "pdf_width": 612, "pdf_height": 792}
  ],
  "form_fields": [
    {
      "page_number": 1,
      "description": "Last name entry field",
      "field_label": "Last Name",
      "label_bounding_box": [43, 63, 87, 73],
      "entry_bounding_box": [92, 63, 260, 79],
      "entry_text": {"text": "Smith", "font_size": 10}
    },
    {
      "page_number": 1,
      "description": "US Citizen Yes checkbox",
      "field_label": "Yes",
      "label_bounding_box": [260, 200, 280, 210],
      "entry_bounding_box": [285, 197, 292, 205],
      "entry_text": {"text": "X"}
    }
  ]
}
```

**重要**:使用`pdf_width` / `pdf_height`,并直接从form_structure.json坐标。

### A. 4: 验证箱

填充前，请检查你的边框中是否有错误 :
`python scripts/check_bounding_boxes.py fields.json`

此检查用于交叉绑定的框和输入框，这些框对字体大小来说太小。 在填充前将任何已报告的错误进行校正 。

---

## 方法B:视觉估计(反射)

当PDF被扫描/基于图像，结构提取发现没有可用的文本标签(例如，所有文本都显示为"(cid:X)"图案)时使用此功能。

### B. 1: 将 PDF 转换为图像

`python scripts/convert_pdf_to_images.py <input.pdf> <images_dir/>`

### B. 2: 初步实地鉴定

检查每个页面图像以识别窗体区域并获取 **粗略估计数** 外地地点:
- 表格字段标签及其大致位置
- 条目区域(行、框或文字输入的空格)
- 复选框及其大致位置

对于每个字段，注释大致的像素坐标(它们尚不需要精确).

### B. 3 : 缩放精度(准确性为CRITICAL)

对于每个田地，在估计位置周围种植一个区域，精确地改进坐标。

**使用 ImageMagick 创建缩放的裁剪 :**
```bash
magick <page_image> -crop <width>x<height>+<x>+<y> +repage <crop_output.png>
```

在下列地点:
- `<x>, <y>` = 作物区域左上角(使用粗略估计值减去补丁)
- `<width>, <height>` = 作物面积(田间面积加~50px 铺设在两侧)

**示例：** 细化一个“ 名称” 字段( 100, 150 ) :
```bash
magick images_dir/page_1.png -crop 300x80+50+120 +repage crops/name_field.png
```

(注:如果`magick`命令不可用，用相同的参数尝试`convert`).

**检查剪切的图像** 确定准确坐标:
1. 识别进入区域开始的确切像素(在标签之后)
2. 识别进入区域结束之处(在下一个字段或边缘之前)
3. 识别条目行/框的上下方

**将裁剪坐标转换为完整的图像坐标 :**
- full_x = crop_x + crop_offset_x
- full_y = crop_y + crop_offset_y

示例:如果作物始于(50, 120)和输入框起始于(52, 18作物内:
- entry_x0 = 52 + 50 = 102
- entry_top = 18 + 120 = 138

**重复每个字段**尽可能将附近的田地组合成单一作物

### B. 4 : 以精细坐标创建 fields.json

使用 `image_width` 和 `image_height` 创建 fields.json(信号图像坐标):
```json
{
  "pages": [
    {"page_number": 1, "image_width": 1700, "image_height": 2200}
  ],
  "form_fields": [
    {
      "page_number": 1,
      "description": "Last name entry field",
      "field_label": "Last Name",
      "label_bounding_box": [120, 175, 242, 198],
      "entry_bounding_box": [255, 175, 720, 218],
      "entry_text": {"text": "Smith", "font_size": 10}
    }
  ]
}
```

**重要**:使用`image_width` / `image_height`,以及从缩放分析得到的精细像素坐标。

### B. 5:验证箱

填充前，请检查你的边框中是否有错误 :
`python scripts/check_bounding_boxes.py fields.json`

此检查用于交叉绑定的框和输入框，这些框对字体大小来说太小。 在填充前将任何已报告的错误进行校正 。

---

## 混合方法:结构+视觉

当结构提取对大多数字段有效但漏掉了一些元素(如圆形复选框，异常的窗体控制)时使用此功能。

1. **使用办法A** form_structure.json中检测到的字段
2. **将 PDF 转换为图像** 用于对缺失字段进行视觉分析
3. **使用缩放改进** (来自方法B)用于缺失的字段
4. **组合坐标**: 对于结构提取的字段，请使用 `pdf_width` / `pdf_height` 。对于可视估计字段，你必须将图像坐标转换为 PDF 坐标:
   - pdf_x = image_x * (pdf_width / image_width)
   - pdf_y = image_y * (pdf_height / image_height)
5. **使用单一坐标系统** 单位 fields.json - 将全部转换为 PDF 坐标为 `pdf_width` / `pdf_height`

---

## 步骤 2: 填充前验证

**填充前总是验证边框 :**
`python scripts/check_bounding_boxes.py fields.json`

检查对象为:
- 相互交错的边框(这会造成文本重叠)
- 对于指定的字体大小来说太小的条目框

在继续前先解决fields.json中的任何报告错误。

## 步骤 3 : 填充表单

填充脚本自动检测坐标系统并处理转换:
`python scripts/fill_pdf_form_with_annotations.py <input.pdf> fields.json <output.pdf>`

## 步骤 4: 校验输出

将填充的 PDF 转换为图像并验证文本位置 :
`python scripts/convert_pdf_to_images.py <output.pdf> <verify_images/>`

如果文本位置错误:
- **办法A**: 请检查access-date=中的日期值 (帮助) form_structure.json 使用 PDF 坐标与 `pdf_width` / `pdf_height`
- **办法B**: 检查图像尺寸匹配和坐标是准确的像素
- **混合**:确保视距估计字段的坐标转换正确
