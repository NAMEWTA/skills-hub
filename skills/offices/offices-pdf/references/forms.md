# 表单处理

## 目录

- [先判定表单类型](#先判定表单类型)
- [填写交互字段](#填写交互字段)
- [兼容按页字段列表](#兼容按页字段列表)
- [普通表格与扫描表格](#普通表格与扫描表格)
- [坐标验证与最终检查](#坐标验证与最终检查)

## 先判定表单类型

必须按顺序执行检查、字段映射、验证、写入与复检。保留源文件，不猜测字段名、选项值、页码或坐标。

```bash
PYTHON="$WEKNORA_SKILL_DIR/.venv/bin/python"
"$PYTHON" "$WEKNORA_SKILL_DIR/scripts/check_fillable_fields.py" "$INPUT_PDF"
"$PYTHON" "$WEKNORA_SKILL_DIR/scripts/design/fill_inspect.py" \
  --input "$INPUT_PDF" --out "$TASK_TEMP_DIR/字段.json"
```

`has_fields` 为真时填写交互字段；为假时执行结构提取和坐标填写。签名域、动态 XFA、只有父字段而没有可写控件的文件，不应自动视为普通文本框。数字签名不通过输入姓名代签。

## 填写交互字段

优先采用设计脚本的完整字段对象接口。检查结果包含 `name`、`type`、`value`、`page`，复选框带 `states` 与 `checked_value`，选择框带 `choices`，单选组带 `radio_values`。

```bash
"$PYTHON" "$WEKNORA_SKILL_DIR/scripts/design/fill_write.py" \
  --input "$INPUT_PDF" --data "$INPUT_VALUES_JSON" \
  --out "$WEKNORA_SKILL_OUTPUT_DIR/填写完成.pdf"

# 内联 JSON 和文件路径可以含空格，必须保持外层引号。
bash "$WEKNORA_SKILL_DIR/scripts/design/make.sh" fill \
  --input "$INPUT_PDF" \
  --values '{"FirstName":"张 三","Agree":"true"}' \
  --out "$WEKNORA_SKILL_OUTPUT_DIR/填写完成.pdf"
```

JSON 对象的键必须与检查得到的完整字段名一致。文本值是字符串；复选框使用 `true/false`、`1/0`、`yes/no`、`on/off` 的字符串或对应布尔值；选择框必须匹配实际选项的 `value`；单选值采用实际导出值，通常以 `/` 开头。不得把中文展示标签当作协议值。

输入必须是非空对象。未知字段、错误选项、非法复选值、无表单、覆盖源文件均返回校验失败；成功文件先写临时文件、重新读取验证值，再原子发布。退出码 `4` 表示校验失败，不能把 stdout 中的 JSON 解析成功当作填写成功。

表单可能依赖阅读器生成外观，必须渲染检查已填文字是否真正出现。中文字段显示还依赖表单内可用字体；发现缺字应采用明确的字体嵌入或经授权的叠加流程，不能只校验 `/V` 值。

## 兼容按页字段列表

现有按页填写流程仍可使用：

```bash
"$PYTHON" "$WEKNORA_SKILL_DIR/scripts/extract_form_field_info.py" \
  "$INPUT_PDF" "$TASK_TEMP_DIR/字段位置.json"
"$PYTHON" "$WEKNORA_SKILL_DIR/scripts/fill_fillable_fields.py" \
  "$INPUT_PDF" "$INPUT_FIELD_VALUES_JSON" "$WEKNORA_SKILL_OUTPUT_DIR/按页填写.pdf"
```

字段列表包含 `field_id`、从 1 开始的 `page`、`rect`、`type`；`rect` 为 `[left,bottom,right,top]`，原点在左下。类型为 `text`、`checkbox`、`radio_group`、`choice`。复选框使用 `checked_value` 或 `unchecked_value`；单选组从 `radio_options` 取值；选择框从 `choice_options` 取值。

```json
[
  {"field_id":"last_name","description":"申请人姓氏","page":1,"value":"张"},
  {"field_id":"Checkbox12","description":"已阅读确认","page":1,"value":"/On"}
]
```

`/On` 只是结构示例，实际必须使用检查结果中的值。渲染原件对照字段用途，将左下原点坐标转换到图片左上原点后再定位。遇到无效 ID、页码或选项时先修正，不能忽略错误继续交付。

## 普通表格与扫描表格

先从结构提取坐标，再用图片补充。不要直接凭整页缩略图估算所有字段。

```bash
"$PYTHON" "$WEKNORA_SKILL_DIR/scripts/extract_form_structure.py" \
  "$INPUT_PDF" "$TASK_TEMP_DIR/结构.json"
```

输出 `labels` 是文字及坐标，`lines` 是横线，`checkboxes` 是小方框，`row_boundaries` 是推算行区间；这组坐标原点在左上，单位是 PDF 点。文字层可用时，按相邻词组合标签，按 `top` 归并行，填写框从标签末端加约 5 点开始，到下一标签或行边界结束。方框可直接用提取坐标。圆形选项、浅色线条、复杂图形可能遗漏，必须查看图片补齐。

```json
{
  "pages":[{"page_number":1,"pdf_width":612,"pdf_height":792}],
  "form_fields":[{
    "page_number":1,"description":"申请人姓名","field_label":"姓名",
    "label_bounding_box":[43,63,87,73],
    "entry_bounding_box":[92,63,260,79],
    "entry_text":{"text":"张三","font_size":10,"font":"Arial"}
  }]
}
```

示例字体名只是接口示例，中文必须使用目标阅读器可用字体并实测。若原件是扫描图片、标签为空或只有 `(cid:X)`，使用逐页图片、局部裁图精确定位：

```bash
"$PYTHON" "$WEKNORA_SKILL_DIR/scripts/convert_pdf_to_images.py" \
  "$INPUT_PDF" "$TASK_TEMP_DIR/页面" --first-page 1 --last-page 1
magick "$TASK_TEMP_DIR/页面/page_1.png" -crop 300x80+50+120 +repage "$TASK_TEMP_DIR/姓名区域.png"
```

工具只有旧版 ImageMagick 时可使用同参数的 `convert`。裁图局部坐标必须加回偏移，例如裁图起点 `(50,120)`、局部填写框起点 `(52,18)`，则整页起点为 `(102,138)`。图像坐标 JSON 的页面项使用 `image_width`、`image_height`，不用 `pdf_width`、`pdf_height`；所有字段均填精确像素坐标。

混合结构与图片定位时先统一到左上原点 PDF 点：`pdf_x=image_x*pdf_width/image_width`，`pdf_y=image_y*pdf_height/image_height`。同一页面不能混用坐标单位。填写脚本负责将左上原点换为 PDF 注释的左下原点。

## 坐标验证与最终检查

```bash
"$PYTHON" "$WEKNORA_SKILL_DIR/scripts/check_bounding_boxes.py" "$INPUT_FIELDS_JSON"
"$PYTHON" "$WEKNORA_SKILL_DIR/scripts/fill_pdf_form_with_annotations.py" \
  "$INPUT_PDF" "$INPUT_FIELDS_JSON" "$WEKNORA_SKILL_OUTPUT_DIR/填写完成.pdf"
"$PYTHON" "$WEKNORA_SKILL_DIR/scripts/convert_pdf_to_images.py" \
  "$WEKNORA_SKILL_OUTPUT_DIR/填写完成.pdf" "$TASK_TEMP_DIR/填写复检"
```

验证器检查标签与输入框相交、不同字段互相覆盖、字体高度超出输入框；任何失败均为非零退出。完成验证后才可填写。需要可视化坐标时运行 `create_validation_image.py 页码 字段JSON 原页图片 验证图片`：红框表示输入区，蓝框表示标签区。这个辅助脚本使用像素坐标，PDF 点坐标必须先缩放成与原页图片相同的单位。

若位置错误，核对坐标来源、图片实际尺寸、旋转和缩放；若填值正确而画面空白，核对字体和外观流。只交付最后一次渲染确认的文件，并说明没有支持的字段类型。
