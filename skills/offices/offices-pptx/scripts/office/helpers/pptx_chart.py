"""检查 PowerPoint 可能拒绝或尝试修复的图表 XML。
检查标签位置、坐标轴引用、数值属性、系列顺序与线条样式，保留诊断所需上下文。"""
from __future__ import annotations
import html
import re
from collections import Counter
from typing import Mapping
from defusedxml import ElementTree
from defusedxml.common import DefusedXmlException
from . import part_text
_CHART_PART_RE = re.compile('ppt/charts/chart\\d+\\.xml')
_GROUPING_RE = re.compile('<c:grouping\\b[^>]*?\\bval=["\'](\\w+)["\']')
_DLBL_POS_RE = re.compile('<c:dLblPos\\b[^>]*?\\bval=["\'](\\w+)["\']')

def _strip_ext_lst(text: str) -> str:
    return _strip_outermost(text, 'c:extLst')

def _strip_outermost(text: str, name: str) -> str:
    out, cursor = ([], 0)
    for lo, hi in _outermost_spans(text, name):
        out.append(text[cursor:lo])
        cursor = hi
    out.append(text[cursor:])
    return ''.join(out)
_BAR_GROUP_RE = re.compile('<c:(bar3DChart|barChart)\\b[^>]*(?<!/)>.*?</c:\\1\\s*>', re.DOTALL)
STACKED_GROUPINGS = frozenset({'stacked', 'percentStacked'})
ILLEGAL_ON_STACKED = frozenset({'outEnd'})
LEGAL_ON_STACKED = ('ctr', 'inEnd', 'inBase')

def _check_stacked_label_positions(part: str, xml: str) -> list[str]:
    problems: list[str] = []
    for match in _BAR_GROUP_RE.finditer(xml):
        block = _strip_ext_lst(match.group(0))
        group = match.group(1)
        grouping = _GROUPING_RE.search(block)
        if grouping is None or grouping.group(1) not in STACKED_GROUPINGS:
            continue
        bad = [p for p in _DLBL_POS_RE.findall(block) if p in ILLEGAL_ON_STACKED]
        for pos in sorted(set(bad)):
            problems.append(f'''{part}: {bad.count(pos)} 个数据标签使用 dLblPos="{pos}"，图表类型为 {grouping.group(1)} {group}；PowerPoint 仅允许 {', '.join(LEGAL_ON_STACKED)} 在此处''')
    return problems
_ANY_CHART_GROUP_RE = re.compile('<c:(\\w+Chart)\\b[^>]*(?<!/)>.*?</c:\\1\\s*>', re.DOTALL)
_AXID_RE = re.compile('\\s*<c:axId\\b[^>]*?\\bval=["\'](-?\\d+)["\']\\s*(?:/>|>\\s*</c:axId\\s*>)')
_AXIS_DECL_RE = re.compile('<c:(catAx|valAx|serAx|dateAx)\\b[^>]*(?<!/)>\\s*<c:axId\\b[^>]*?\\bval=["\'](-?\\d+)["\']')
AXID_LIMIT = {'barChart': 2, 'lineChart': 2, 'areaChart': 2, 'scatterChart': 2, 'bubbleChart': 2, 'radarChart': 2, 'stockChart': 2, 'bar3DChart': 3, 'line3DChart': 3, 'area3DChart': 3, 'surfaceChart': 3, 'surface3DChart': 3}
AXID_MINIMUM = {'barChart': 2, 'lineChart': 2, 'areaChart': 2, 'scatterChart': 2, 'bubbleChart': 2, 'radarChart': 2, 'stockChart': 2, 'bar3DChart': 2, 'area3DChart': 2, 'surfaceChart': 2, 'line3DChart': 3, 'surface3DChart': 3}

def _declared_axes(xml: str) -> dict[str, list[str]]:
    axes: dict[str, list[str]] = {}
    for kind, axid in _AXIS_DECL_RE.findall(xml):
        axes.setdefault(kind, []).append(axid)
    return axes

def _canonical_ids(axes: dict[str, list[str]], limit: int) -> list[str] | None:
    category = axes.get('catAx', []) + axes.get('dateAx', [])
    value = axes.get('valAx', [])
    series = axes.get('serAx', [])
    if len(category) != 1 or len(value) != 1 or len(series) > 1:
        return None
    ids = [category[0], value[0]]
    if limit >= 3 and series:
        ids.append(series[0])
    return ids

def _undeclared_axes(kind: str, block: str, axes: dict[str, list[str]]) -> list[str] | None:
    if kind not in AXID_LIMIT:
        return None
    ids = _AXID_RE.findall(block)
    declared = {i for group in axes.values() for i in group}
    if len([i for i in ids if i in declared]) >= 2:
        return None
    return ids

def _check_chart_axis_references(part: str, xml: str) -> list[str]:
    axes = _declared_axes(xml)
    problems: list[str] = []
    declared = {i for group in axes.values() for i in group}
    for match in _ANY_CHART_GROUP_RE.finditer(xml):
        kind, block = (match.group(1), match.group(0))
        ids = _undeclared_axes(kind, block, axes)
        if ids is None:
            continue
        if not ids:
            problems.append(f'{part}: <c:{kind}> 未声明本部件可解析的 <c:axId>；此图表组需要 {AXID_MINIMUM[kind]}；不足时 PowerPoint 会丢弃该图表组')
            continue
        dead = [i for i in ids if i not in declared]
        canonical = _canonical_ids(axes, AXID_LIMIT[kind])
        if canonical is not None and len(canonical) >= AXID_MINIMUM[kind]:
            hint = f"修复：将引用指向本部件声明的坐标轴（{', '.join(canonical)})"
        else:
            hint = '修复：本部件声明了多组同类轴，须声明系列需要的次坐标轴或移除不适用的引用'
        detail = f"其中 {', '.join(dead)} 未匹配任何已声明坐标轴" if dead else f'仅有 {len(ids)}，本部件声明数量为'
        problems.append(f"{part}: <c:{kind}> 引用 axId {', '.join(ids)}, {detail}，导致可用轴少于两个，PowerPoint 会丢弃图表。{hint}")
    return problems

def _shown(value: str) -> str:
    return '"' + repr(value[:20])[1:-1] + '"'
DECIMAL_SETTINGS = ('crossesAt', 'max', 'min', 'majorUnit', 'minorUnit', 'logBase', 'forward', 'backward', 'intercept', 'x', 'y', 'w', 'h', 'splitPos', 'custUnit', 'pictureStackUnit')
_DECIMAL_SETTING_RE = re.compile(f"""<c:({'|'.join(DECIMAL_SETTINGS)})\\b[^<>]*?\\bval=["']([^"'<>]*)["']""")
_DECIMAL_RE = re.compile('[+-]?(\\d+(\\.\\d*)?|\\.\\d+)([eE][+-]?\\d+)?|[+-]?(inf|infinity|nan(\\(\\w*\\))?|\\u221e|1\\.#(inf|qnan|snan|ind)\\d*)', re.IGNORECASE)

def _check_decimal_settings(part: str, xml: str) -> list[str]:
    problems = []
    for name, raw in sorted(set(_DECIMAL_SETTING_RE.findall(_strip_ext_lst(xml)))):
        value = html.unescape(raw)
        if _DECIMAL_RE.fullmatch(value.strip()):
            continue
        fix = '修复：写入普通数值或移除此元素'
        if name == 'crossesAt' and value.strip() == 'autoZero':
            fix = '修复：从 pptxgenjs 选项中移除 valAxisCrossesAt: 0；XML 中使用 <c:crosses val="autoZero"/> 或合法数值'
        problems.append(f'{part}: <c:{name} val={_shown(value)}> 不是数值，PowerPoint 可能提示修复演示文稿。{fix}')
    return problems

def _local(tag: str) -> str:
    return tag.rsplit('}', 1)[-1]

def _drawn_series(root) -> list:
    found, to_visit = ([], [root])
    while to_visit:
        for child in to_visit.pop():
            name = _local(child.tag)
            if name == 'ser':
                found.append(child)
            elif name == 'AlternateContent':
                to_visit.extend(child[:1])
            elif name != 'extLst':
                to_visit.append(child)
    return found

def _check_series_order(part: str, xml: str) -> list[str]:
    try:
        root = ElementTree.fromstring(xml.encode('utf-8', 'surrogateescape'))
    except (ElementTree.ParseError, DefusedXmlException, LookupError, ValueError):
        return []
    orders = Counter()
    for series in _drawn_series(root):
        own = [c.get('val', '') for c in series if _local(c.tag) == 'order']
        if own and own[0].isascii() and own[0].isdigit():
            orders[own[0]] += 1
    repeated = sorted((o for o, n in orders.items() if n > 1), key=lambda o: (len(o), o))
    if not repeated:
        return []
    return [f"{part}: 多个系列共用了 <c:order> 值 {', '.join((o[:12] for o in repeated))}，PowerPoint 可能提示修复。修复：全图所有系列的 <c:order> 与 <c:idx> 按 0、1、2 连续编号，组合图的折线系列接在柱形系列之后"]
PRESET_DASHES = frozenset({'solid', 'dot', 'dash', 'lgDash', 'dashDot', 'lgDashDot', 'lgDashDotDot', 'sysDash', 'sysDot', 'sysDashDot', 'sysDashDotDot'})
_PRESET_DASH_RE = re.compile('<a:prstDash\\b[^<>]*?\\bval=["\']([^"\'<>]*)["\']')

def _check_preset_dashes(part: str, xml: str) -> list[str]:
    values = {html.unescape(v) for v in _PRESET_DASH_RE.findall(_strip_ext_lst(xml))}
    return [f"{part}: <a:prstDash val={_shown(value)}> 不是合法虚线样式，PowerPoint 可能提示修复；请选择 {', '.join(sorted(PRESET_DASHES))}。pptxgenjs 的 lineDash 使用一个样式值控制全图，不接受数组" for value in sorted(values) if value.strip() not in PRESET_DASHES]

def _outermost_spans(text: str, name: str) -> list[tuple[int, int]]:
    spans: list[tuple[int, int]] = []
    depth = 0
    start = 0
    for match in re.finditer(f'<(/?){name}\\b[^<>]*?(/?)>', text):
        closing, self_closing = (match.group(1), match.group(2))
        if self_closing:
            continue
        if closing:
            if depth:
                depth -= 1
                if depth == 0:
                    spans.append((start, match.end()))
        else:
            if depth == 0:
                start = match.start()
            depth += 1
    return spans
CHART_CHECKS = (_check_stacked_label_positions, _check_chart_axis_references, _check_decimal_settings, _check_series_order, _check_preset_dashes)
_COMMENT_OR_PI_RE = re.compile('<!--.*?(?:-->|\\Z)|<\\?(?!xml\\s).*?(?:\\?>|\\Z)', re.DOTALL)

def find_chart_problems(files: Mapping[str, bytes]) -> list[str]:
    problems: list[str] = []
    for part in sorted((n for n in files if _CHART_PART_RE.fullmatch(n))):
        xml = _strip_outermost(_COMMENT_OR_PI_RE.sub('', part_text(files[part])), 'mc:Fallback')
        for check in CHART_CHECKS:
            problems.extend(check(part, xml))
    return problems
