"""向 PPTX 添加幻灯片：复制已有页，或根据布局创建新页。

同步完成文档包登记，保持结构有效：
  - 写入 ppt/slides/slideN.xml 及其 .rels；复制时去除 notesSlide 引用，避免共享原讲稿
  - 在 [Content_Types].xml 中登记新页面
  - 在 presentation.xml.rels 中添加使用新 rId 的页面关系
  - 使用新 id 将 <p:sldId id="..." r:id="..."/> 插入 <p:sldIdLst>
    默认追加到末尾，也可通过 --after 指定前一页
  - 更新 docProps/app.xml 的页面数量

支持直接编辑已解包目录，或读取 .pptx/.potx 文件，在临时目录处理后原子打包。
临时目录随后删除；如需继续编辑新页内容，应解包输出文件。
文件模式未指定 -o 时会原地修改输入；项目任务应指定新输出以保留原件。

用法：
    python add_slide.py unpacked/ slide2.xml                 # 复制已有页
    python add_slide.py unpacked/ slideLayout3.xml           # 按布局创建页面
    python add_slide.py unpacked/ slide2.xml --after slide2.xml
    python add_slide.py 演示文稿.pptx slide2.xml -o 新演示文稿.pptx

复制后的页面仍包含原页内容，可编辑成功提示中的 ppt/slides/slideN.xml。
查看可用布局：ls <解包目录>/ppt/slideLayouts/
"""

import argparse
import posixpath
import re
import shutil
import sys
from typing import NoReturn
import tempfile
import zipfile
from pathlib import Path
from xml.parsers.expat import ExpatError

import defusedxml.minidom
from defusedxml.common import DefusedXmlException

from office.helpers import opc_target, rezip, safe_extract

MINIMAL_SLIDE_XML = '''<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<p:sld xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main">
  <p:cSld>
    <p:spTree>
      <p:nvGrpSpPr>
        <p:cNvPr id="1" name=""/>
        <p:cNvGrpSpPr/>
        <p:nvPr/>
      </p:nvGrpSpPr>
      <p:grpSpPr>
        <a:xfrm>
          <a:off x="0" y="0"/>
          <a:ext cx="0" cy="0"/>
          <a:chOff x="0" y="0"/>
          <a:chExt cx="0" cy="0"/>
        </a:xfrm>
      </p:grpSpPr>
    </p:spTree>
  </p:cSld>
  <p:clrMapOvr>
    <a:masterClrMapping/>
  </p:clrMapOvr>
</p:sld>'''

SHARED_PART_TYPES = ("chart", "diagramData", "oleObject", "package")

NOTES_SLIDE_TYPE_RE = re.compile(r"""Type=["'][^"']*/relationships/notesSlide["']""")
TAGS_TYPE_RE = re.compile(r"""Type=["'][^"']*/relationships/tags["']""")
TAGS_CONTENT_TYPE = "application/vnd.openxmlformats-officedocument.presentationml.tags+xml"
RELATIONSHIP_RE = re.compile(r"<Relationship\b[^>]*?(?:/>|>.*?</Relationship\s*>)", re.DOTALL)

SLIDE_ID_MIN = 256
SLIDE_ID_MAX = 2147483647


class ChineseParser(argparse.ArgumentParser):
    """保留命令参数接口，使用中文帮助与参数错误。"""

    def __init__(self, *args, **kwargs):
        super().__init__(*args, add_help=False, **kwargs)
        self._positionals.title = "位置参数"
        self._optionals.title = "可选参数"
        self.add_argument("-h", "--help", action="help", help="显示帮助并退出")

    def format_help(self):
        return super().format_help().replace("usage:", "用法：")

    def format_usage(self):
        return super().format_usage().replace("usage:", "用法：")

    def error(self, message):
        for original, translated in (
            ("the following arguments are required:", "缺少必需参数："),
            ("unrecognized arguments:", "无法识别的参数："),
            ("expected one argument", "需要提供一个值"),
            ("argument ", "参数 "),
        ):
            message = message.replace(original, translated)
        self.exit(2, f"{self.format_usage()}参数错误：{message}\n")


def _die(msg: str) -> NoReturn:
    print(f"错误：{msg}", file=sys.stderr)
    sys.exit(1)


def get_next_slide_number(slides_dir: Path) -> int:
    existing = [int(m.group(1)) for f in slides_dir.glob("slide*.xml")
                if (m := re.match(r"slide(\d+)\.xml", f.name))]
    return max(existing) + 1 if existing else 1


def parse_source(source: str) -> tuple[str, str | None]:
    if source.startswith("slideLayout") and source.endswith(".xml"):
        return ("layout", source)

    return ("slide", None)


def create_slide_from_layout(unpacked_dir: Path, layout_file: str, after: str | None = None) -> str:
    slides_dir = unpacked_dir / "ppt" / "slides"
    rels_dir = slides_dir / "_rels"
    layout_path = unpacked_dir / "ppt" / "slideLayouts" / layout_file

    if not layout_path.exists():
        _die(f"找不到布局文件：{layout_path}")

    next_num = get_next_slide_number(slides_dir)
    dest = f"slide{next_num}.xml"
    after_rid = _precheck_registration(unpacked_dir, after, dest)
    slides_dir.mkdir(parents=True, exist_ok=True)

    (slides_dir / dest).write_text(MINIMAL_SLIDE_XML, encoding="utf-8")

    rels_dir.mkdir(exist_ok=True)
    rels_xml = f'''<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slideLayout" Target="../slideLayouts/{layout_file}"/>
</Relationships>'''
    (rels_dir / f"{dest}.rels").write_text(rels_xml, encoding="utf-8")

    _register_slide(unpacked_dir, dest, layout_file, after_rid)
    return dest


def duplicate_slide(unpacked_dir: Path, source: str, after: str | None = None) -> str:
    slides_dir = unpacked_dir / "ppt" / "slides"
    rels_dir = slides_dir / "_rels"
    source_slide = slides_dir / source

    if not source_slide.exists():
        _die(f"找不到源页面：{source_slide}")

    next_num = get_next_slide_number(slides_dir)
    dest = f"slide{next_num}.xml"
    after_rid = _precheck_registration(unpacked_dir, after, dest)

    shutil.copy2(source_slide, slides_dir / dest)

    source_rels = rels_dir / f"{source}.rels"
    shared_parts: list[str] = []
    if source_rels.exists():
        dest_rels = rels_dir / f"{dest}.rels"
        shutil.copy2(source_rels, dest_rels)
        rels_content = dest_rels.read_text(encoding="utf-8")
        rels_content = RELATIONSHIP_RE.sub(
            lambda m: "" if NOTES_SLIDE_TYPE_RE.search(m.group(0)) else m.group(0),
            rels_content,
        )
        rels_content = RELATIONSHIP_RE.sub(
            lambda m: _with_own_tags_part(unpacked_dir, m.group(0), f"ppt/slides/{dest}")
            if TAGS_TYPE_RE.search(m.group(0)) else m.group(0),
            rels_content,
        )
        dest_rels.write_text(rels_content, encoding="utf-8")
        shared_parts = sorted({
            t for t in re.findall(r'Type="[^"]*/relationships/(\w+)"', rels_content)
            if t in SHARED_PART_TYPES
        })

    _register_slide(unpacked_dir, dest, source, after_rid)
    if shared_parts:
        print(
            f"说明：{dest} 与 {source} 共用 {', '.join(shared_parts)} 部件；"
            f"复制过程保留了对这些部件的引用，修改部件会同时影响两个页面。"
        )
    return dest


def _with_own_tags_part(unpacked_dir: Path, relationship: str, slide_part: str) -> str:
    target = re.search(r"""Target=["']([^"']*)["']""", relationship)
    try:
        source = opc_target(target.group(1), slide_part) if target else None
    except ValueError:
        source = None
    if source is None or not (unpacked_dir / source).is_file():
        return relationship

    tags_dir = (unpacked_dir / source).parent
    content_types_path = unpacked_dir / "[Content_Types].xml"
    content_types = content_types_path.read_text(encoding="utf-8")
    names = [f.name for f in tags_dir.iterdir()] + re.findall(r"""PartName=["'][^"']*/([^/"']+)["']""", content_types)
    taken = [int(m.group(1)) for name in names if (m := re.fullmatch(r"tag(\d{1,9})\.xml", name, re.I))]
    copy = tags_dir / f"tag{max(taken, default=0) + 1}.xml"
    shutil.copy2(unpacked_dir / source, copy)

    part = copy.relative_to(unpacked_dir).as_posix()
    override = f'<Override PartName="/{part}" ContentType="{TAGS_CONTENT_TYPE}"/>'
    content_types_path.write_text(
        content_types.replace("</Types>", f"  {override}\n</Types>"), encoding="utf-8"
    )
    relative = posixpath.relpath(part, posixpath.dirname(slide_part))
    return relationship.replace(target.group(0), f'Target="{relative}"')


def _precheck_registration(unpacked_dir: Path, after: str | None, dest: str) -> str | None:
    pres_path = unpacked_dir / "ppt" / "presentation.xml"
    if not pres_path.exists():
        _die(f"找不到 {pres_path}，请核对输入是否为已解包的 PPTX。")
    xml = pres_path.read_text(encoding="utf-8")

    has_slot = (
        "</p:sldIdLst>" in xml
        or re.search(r"<p:sldIdLst\s*/>", xml)
        or "</p:sldMasterIdLst>" in xml
    )
    if not has_slot:
        _die("presentation.xml 缺少 <p:sldIdLst>，也没有可用于插入页面列表的 <p:sldMasterIdLst>。")

    stale = []
    content_types = unpacked_dir / "[Content_Types].xml"
    if content_types.exists() and f'PartName="/ppt/slides/{dest}"' in content_types.read_text(encoding="utf-8"):
        stale.append("[Content_Types].xml")
    pres_rels = unpacked_dir / "ppt" / "_rels" / "presentation.xml.rels"
    if pres_rels.exists() and _find_slide_relationship(
        pres_rels.read_text(encoding="utf-8"), dest
    ):
        stale.append("presentation.xml.rels")
    if stale:
        _die(
            f"{dest} 仍登记在 {' 与 '.join(stale)}，但 ppt/slides/ 中没有对应文件；"
            f"请先运行 clean.py。"
        )

    if not after:
        return None
    after_rid = _rid_for_slide(unpacked_dir, after)
    if not re.search(rf'<p:sldId\b[^>]*r:id="{re.escape(after_rid)}"[^>]*>', xml):
        _die(f"{after}（{after_rid}）未列入 <p:sldIdLst>。")
    return after_rid


def _register_slide(unpacked_dir: Path, dest: str, source_desc: str, after_rid: str | None) -> None:
    _add_to_content_types(unpacked_dir, dest)
    rid = _add_to_presentation_rels(unpacked_dir, dest)
    slide_id = _get_next_slide_id(unpacked_dir)
    pos, total = _insert_into_sld_id_lst(unpacked_dir, slide_id, rid, after_rid)

    _count_slide_in_app_properties(unpacked_dir, pos)

    print(f"已根据 {source_desc} 创建 ppt/slides/{dest}")
    print(
        f'已将 <p:sldId id="{slide_id}" r:id="{rid}"/> 插入 <p:sldIdLst>；'
        f"位于第 {pos} 页，共 {total} 页。"
    )


def _count_slide_in_app_properties(unpacked_dir: Path, position: int) -> None:
    path = unpacked_dir / "docProps" / "app.xml"
    if not path.is_file():
        return
    try:
        dom = defusedxml.minidom.parse(str(path))
        slides = _only_child(dom.documentElement, "Slides")
        was = int(slides.firstChild.data)
        if not _add_slide_title(dom, was, position):
            return
    except (AttributeError, LookupError, ValueError, TypeError, OSError, ExpatError, DefusedXmlException):
        return  
    slides.firstChild.data = str(was + 1)
    path.write_bytes(dom.toxml(encoding="UTF-8", standalone=dom.standalone))


def _add_slide_title(dom, was: int, position: int) -> bool:
    heading_pairs = _only_child(dom.documentElement, "HeadingPairs")
    titles_of_parts = _only_child(dom.documentElement, "TitlesOfParts")
    if heading_pairs is None and titles_of_parts is None:
        return True
    headings, titles = _only_child(heading_pairs, "vector"), _only_child(titles_of_parts, "vector")
    pairs = [v.getElementsByTagName("*")[0] for v in _elements(headings)]
    names = [n.firstChild.data if n.firstChild else "" for n in pairs[0::2]]
    counts = pairs[1::2]
    sizes = [int(c.firstChild.data) for c in counts]
    entries = _elements(titles)
    consistent = (
        int(headings.getAttribute("size")) == 2 * len(counts) == len(_elements(headings))
        and int(titles.getAttribute("size")) == len(entries) == sum(sizes)
    )
    # 此处匹配现有 Office 应用属性分组名称，保留其兼容标识。
    titled = [i for i, name in enumerate(names) if name == "Slide Titles"]
    as_long = [i for i in titled or range(len(sizes)) if sizes[i] == was > 0]
    if not consistent or len(as_long) != 1:
        return False
    (group,) = as_long

    title = entries[0].cloneNode(False)
    title.appendChild(dom.createTextNode(f"第 {was + 1} 页"))
    at = sum(sizes[:group]) + min(position - 1, was)
    titles.insertBefore(title, entries[at] if at < len(entries) else None)
    titles.setAttribute("size", str(len(entries) + 1))
    counts[group].firstChild.data = str(was + 1)
    return True


def _elements(node) -> list:
    return [c for c in node.childNodes if c.nodeType == c.ELEMENT_NODE]


def _only_child(node, local_name: str):
    found = [c for c in _elements(node) if c.localName == local_name] if node else []
    return found[0] if len(found) == 1 else None


def _add_to_content_types(unpacked_dir: Path, dest: str) -> None:
    content_types_path = unpacked_dir / "[Content_Types].xml"
    content_types = content_types_path.read_text(encoding="utf-8")

    new_override = f'<Override PartName="/ppt/slides/{dest}" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slide+xml"/>'

    if f'PartName="/ppt/slides/{dest}"' not in content_types:
        content_types = content_types.replace("</Types>", f"  {new_override}\n</Types>")
        content_types_path.write_text(content_types, encoding="utf-8")


def _add_to_presentation_rels(unpacked_dir: Path, dest: str) -> str:
    pres_rels_path = unpacked_dir / "ppt" / "_rels" / "presentation.xml.rels"
    pres_rels = pres_rels_path.read_text(encoding="utf-8")

    existing = _find_slide_relationship(pres_rels, dest)
    if existing:
        return existing

    pres_xml = (unpacked_dir / "ppt" / "presentation.xml").read_text(encoding="utf-8")
    used = {int(n) for n in re.findall(r'\bId="rId(\d+)"', pres_rels)}
    used |= {int(n) for n in re.findall(r'\br:id="rId(\d+)"', pres_xml)}
    rid = f"rId{max(used) + 1 if used else 1}"

    new_rel = f'<Relationship Id="{rid}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slide" Target="slides/{dest}"/>'
    pres_rels = pres_rels.replace("</Relationships>", f"  {new_rel}\n</Relationships>")
    pres_rels_path.write_text(pres_rels, encoding="utf-8")

    return rid


def _find_slide_relationship(pres_rels: str, slide_name: str) -> str | None:
    for m in re.finditer(r"<Relationship\b[^>]*>", pres_rels):
        element = m.group(0)
        if re.search(rf'Target="(?:/ppt/)?slides/{re.escape(slide_name)}"', element):
            id_match = re.search(r'\bId="([^"]+)"', element)
            if id_match:
                return id_match.group(1)
    return None


def _get_next_slide_id(unpacked_dir: Path) -> int:
    pres_content = (unpacked_dir / "ppt" / "presentation.xml").read_text(encoding="utf-8")
    used = {int(m) for m in re.findall(r'<p:sldId[^>]*\bid="(\d+)"', pres_content)}

    candidate = max((i for i in used if i >= SLIDE_ID_MIN), default=SLIDE_ID_MIN - 1) + 1
    if candidate <= SLIDE_ID_MAX and candidate not in used:
        return candidate
    for i in range(SLIDE_ID_MIN, SLIDE_ID_MAX + 1):
        if i not in used:
            return i
    _die("[256, 2147483647] 范围内没有可用页面标识，文稿已达到容量上限。")


def _insert_into_sld_id_lst(
    unpacked_dir: Path, slide_id: int, rid: str, after_rid: str | None = None
) -> tuple[int, int]:
    pres_path = unpacked_dir / "ppt" / "presentation.xml"
    xml = pres_path.read_text(encoding="utf-8")
    entry = f'<p:sldId id="{slide_id}" r:id="{rid}"/>'

    if f'r:id="{rid}"' in xml:
        _die(f"presentation.xml 已引用 {rid}，不能重复添加。")

    if after_rid:
        open_tag = re.search(rf'<p:sldId\b[^>]*r:id="{re.escape(after_rid)}"[^>]*>', xml)
        if not open_tag:
            _die(f"{after_rid} 未列入 <p:sldIdLst>。")
        end = open_tag.end()
        if not open_tag.group(0).endswith("/>"):
            close = xml.find("</p:sldId>", end)
            if close == -1:
                _die(f"presentation.xml 中 {after_rid} 对应的 <p:sldId> 未闭合。")
            end = close + len("</p:sldId>")
        xml = xml[:end] + entry + xml[end:]
    elif "</p:sldIdLst>" in xml:
        xml = xml.replace("</p:sldIdLst>", f"{entry}</p:sldIdLst>", 1)
    elif re.search(r"<p:sldIdLst\s*/>", xml):
        xml = re.sub(r"<p:sldIdLst\s*/>", f"<p:sldIdLst>{entry}</p:sldIdLst>", xml, count=1)
    elif "</p:sldMasterIdLst>" in xml:
        xml = xml.replace(
            "</p:sldMasterIdLst>", f"</p:sldMasterIdLst><p:sldIdLst>{entry}</p:sldIdLst>", 1
        )
    else:
        _die("presentation.xml 缺少 <p:sldIdLst>，也没有可用于插入页面列表的 <p:sldMasterIdLst>。")

    pres_path.write_text(xml, encoding="utf-8")

    lst = re.search(r"<p:sldIdLst>(.*)</p:sldIdLst>", xml, re.DOTALL)
    entries = re.findall(r"<p:sldId\b[^>]*>", lst.group(1)) if lst else []
    position = next(
        (i for i, e in enumerate(entries, 1) if f'r:id="{rid}"' in e), len(entries)
    )
    return position, len(entries)


def _rid_for_slide(unpacked_dir: Path, slide_name: str) -> str:
    pres_rels_path = unpacked_dir / "ppt" / "_rels" / "presentation.xml.rels"
    rid = _find_slide_relationship(pres_rels_path.read_text(encoding="utf-8"), slide_name)
    if not rid:
        _die(f"presentation.xml.rels 中没有 {slide_name} 的关系记录。")
    return rid


def add_slide(unpacked_dir: Path, source: str, after: str | None = None) -> str:
    source_type, layout_file = parse_source(source)
    if source_type == "layout" and layout_file is not None:
        return create_slide_from_layout(unpacked_dir, layout_file, after)
    return duplicate_slide(unpacked_dir, source, after)


def add_slide_to_package(
    package: Path, source: str, after: str | None = None, output: Path | None = None
) -> str:
    out = output or package
    with tempfile.TemporaryDirectory() as tmp:
        tmp_path = Path(tmp)
        with zipfile.ZipFile(package) as zf:
            safe_extract(zf, tmp_path)
        dest = add_slide(tmp_path, source, after)
        rezip(tmp_path, out)
    print(f"已写入 {out}；新页面位于包内 ppt/slides/{dest}，解包后可继续编辑内容。")
    return dest


def main() -> None:
    parser = ChineseParser(
        description="向 PPTX 添加页面：复制已有页或根据布局创建新页，"
        "并同步登记内容类型、关系和 <p:sldIdLst>。"
    )
    parser.add_argument("target", metavar="目标", help="已解包 PPTX 目录或 .pptx/.potx 文件")
    parser.add_argument(
        "source",
        metavar="源页面或布局",
        help="提供 slideN.xml 以复制页面，或 slideLayoutN.xml 以按布局创建；"
        "可查看 <解包目录>/ppt/slideLayouts/ 中的布局。",
    )
    parser.add_argument(
        "--after",
        metavar="前一页",
        help="插入到指定页之后，例如 slide2.xml；默认追加到末尾",
    )
    parser.add_argument(
        "-o",
        "--output",
        metavar="输出文件",
        help="输出文件，仅适用于 .pptx/.potx 输入；省略时会原地修改输入",
    )
    args = parser.parse_args()

    target = Path(args.target)
    if target.is_dir():
        if args.output:
            parser.error("--output 仅适用于 .pptx/.potx 输入；目录模式直接修改该目录。")
        add_slide(target, args.source, args.after)
    elif target.is_file() and target.suffix.lower() in (".pptx", ".potx"):
        try:
            add_slide_to_package(target, args.source, args.after, Path(args.output) if args.output else None)
        except (OSError, ValueError, zipfile.BadZipFile) as e:
            _die(str(e))
    else:
        _die(f"{target} 不是目录，也不是 .pptx/.potx 文件。")


if __name__ == "__main__":
    main()
