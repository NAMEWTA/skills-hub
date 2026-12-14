"""逐页读取 .pptx、.pptm、.potx 或 .ppsx，以 Markdown 输出并标记 `<!-- 页码：N -->`。

读取标题、正文、表格、图表数据、图片替代文字与讲稿备注；按图形从上到下的次序输出。

用法：python slide_text.py 演示文稿.pptx
"""

import os
import re
import sys
import zipfile

from pptx.package import Package


def _position(shape):
    try:
        return (shape.top or 0, shape.left or 0)
    except Exception:
        return (0, 0)


def _one_line(text) -> str:
    return " ".join(str(text).split())


def _table(rows) -> list[str]:
    lines = ["| " + " | ".join(_one_line(c).replace("|", "\\|") for c in r) + " |" for r in rows]
    if lines:
        lines.insert(1, "|" + " --- |" * len(rows[0]))
    return lines


def _chart(chart) -> list[str]:
    heading = "### 图表"
    try:
        if chart.has_title and chart.chart_title.has_text_frame:
            heading += ": " + _one_line(chart.chart_title.text_frame.text)
        categories = [c.label for c in chart.plots[0].categories]
        series = [(s.name, list(s.values)) for s in chart.series]
    except Exception as e:
        return [
            heading,
            f"[图表数据无法读取（{type(e).__name__}），请渲染该页后查看]",
        ]
    rows = [["类别", *(name for name, _ in series)]]
    for i, category in enumerate(categories):
        rows.append([category, *(v[i] if i < len(v) else "" for _, v in series)])
    return [heading, "", *_table(rows)]


def _shape(shape) -> list[str]:
    tag = shape._element.tag
    if tag.endswith("}grpSp"):
        return _shapes(shape.shapes)
    if tag.endswith("}pic"):
        alt = _one_line(shape._element._nvXxPr.cNvPr.get("descr", ""))
        return [f"![{alt}]({shape.name})"]
    if getattr(shape, "has_table", False):
        return ["", *_table([[c.text for c in r.cells] for r in shape.table.rows]), ""]
    if getattr(shape, "has_chart", False):
        return ["", *_chart(shape.chart), ""]
    if shape.has_text_frame and shape.text_frame.text.strip():
        text = shape.text_frame.text.replace("\v", "\n")
        is_title = shape.is_placeholder and shape.placeholder_format.idx == 0
        return ["# " + text.lstrip() if is_title else text]
    return []


def _members(shapes) -> list:
    try:
        return list(shapes)
    except Exception:
        pass
    members = []
    for i in range(len(shapes)):
        try:
            members.append(shapes[i])
        except Exception as e:
            members.append(e)
    return members


def _shapes(shapes) -> list[str]:
    lines = []
    for shape in sorted(_members(shapes), key=_position):
        try:
            if isinstance(shape, Exception):
                raise shape
            lines += _shape(shape)
        except Exception as e:
            lines.append(f"[图形无法读取（{type(e).__name__}），请渲染该页后查看]")
    return lines


def slide_text(slide, number: int) -> str:
    lines = [f"<!-- 页码：{number} -->", *_shapes(slide.shapes)]
    try:
        notes = slide.notes_slide.notes_text_frame if slide.has_notes_slide else None
        if notes is not None and notes.text.strip():
            lines += ["", "### 讲稿备注：", notes.text.replace("\v", "\n")]
    except Exception as e:
        lines += ["", f"[讲稿备注无法读取（{type(e).__name__}）]"]
    return re.sub(r"\n{3,}", "\n\n", "\n".join(lines).strip())


def main() -> None:
    if len(sys.argv) != 2:
        sys.exit("用法：python slide_text.py 演示文稿.pptx")
    if sys.argv[1] in ("-h", "--help"):
        print(__doc__)
        return
    path = sys.argv[1]
    if not os.path.isfile(path):
        sys.exit(f"错误：{path} {'不是普通文件' if os.path.exists(path) else '不存在'}")
    if not zipfile.is_zipfile(path):
        sys.exit(
            f"错误：{path} 可能已损坏、受密码保护或属于旧版 .ppt，无法作为 ZIP 文档包读取。"
        )
    try:
        deck = getattr(Package.open(path).main_document_part, "presentation", None)
    except Exception as e:
        sys.exit(f"错误：无法读取 {path}：{e}")
    if deck is None:
        sys.exit(f"错误：{path} 不是 .pptx、.pptm、.potx 或 .ppsx 文件。")
    sys.stdout.reconfigure(errors="replace")
    try:
        blocks = [slide_text(s, n) for n, s in enumerate(deck.slides, 1)]
        print("\n\n".join(blocks) or "[没有幻灯片；此处不输出布局与母版]", flush=True)
    except BrokenPipeError:
        os.dup2(os.open(os.devnull, os.O_WRONLY), sys.stdout.fileno())


if __name__ == "__main__":
    main()
