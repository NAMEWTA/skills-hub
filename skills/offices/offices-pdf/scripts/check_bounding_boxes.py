from dataclasses import dataclass
import json
import sys




@dataclass
class RectAndField:
    rect: list[float]
    rect_type: str
    field: dict


def rect_type_label(value):
    return {"label": "标签", "entry": "输入"}.get(value, value)

def get_bounding_box_messages(fields_json_stream) -> list[str]:
    messages = []
    fields = json.load(fields_json_stream)
    messages.append(f"已读取 {len(fields['form_fields'])} 个字段")

    def rects_intersect(r1, r2):
        disjoint_horizontal = r1[0] >= r2[2] or r1[2] <= r2[0]
        disjoint_vertical = r1[1] >= r2[3] or r1[3] <= r2[1]
        return not (disjoint_horizontal or disjoint_vertical)

    rects_and_fields = []
    for f in fields["form_fields"]:
        rects_and_fields.append(RectAndField(f["label_bounding_box"], "label", f))
        rects_and_fields.append(RectAndField(f["entry_bounding_box"], "entry", f))

    has_error = False
    for i, ri in enumerate(rects_and_fields):
        for j in range(i + 1, len(rects_and_fields)):
            rj = rects_and_fields[j]
            if ri.field["page_number"] == rj.field["page_number"] and rects_intersect(ri.rect, rj.rect):
                has_error = True
                if ri.field is rj.field:
                    messages.append(f"失败：字段 `{ri.field['description']}` 的标签框与输入框相交（{ri.rect}，{rj.rect}）")
                else:
                    messages.append(f"失败：字段 `{ri.field['description']}` 的{rect_type_label(ri.rect_type)}框（{ri.rect}）与字段 `{rj.field['description']}` 的{rect_type_label(rj.rect_type)}框（{rj.rect}）相交")
                if len(messages) >= 20:
                    messages.append("已停止后续检查，请修正坐标框后重试")
                    return messages
        if ri.rect_type == "entry":
            if "entry_text" in ri.field:
                font_size = ri.field["entry_text"].get("font_size", 14)
                entry_height = ri.rect[3] - ri.rect[1]
                if entry_height < font_size:
                    has_error = True
                    messages.append(f"失败：字段 `{ri.field['description']}` 的输入框高度（{entry_height}）小于字号（{font_size}），请增大输入框或减小字号。")
                    if len(messages) >= 20:
                        messages.append("已停止后续检查，请修正坐标框后重试")
                        return messages

    if not has_error:
        messages.append("成功：所有坐标框均有效")
    return messages

if __name__ == "__main__":
    if len(sys.argv) != 2 or sys.argv[1] in ("--help", "-h"):
        print("用法：check_bounding_boxes.py [字段.json]")
        sys.exit(0 if len(sys.argv) == 2 else 1)
    with open(sys.argv[1]) as f:
        messages = get_bounding_box_messages(f)
    for msg in messages:
        print(msg)
    # 布局被拒绝时，命令行与智能体流水线也必须失败。
    sys.exit(1 if any(msg.startswith("失败：") for msg in messages) else 0)
