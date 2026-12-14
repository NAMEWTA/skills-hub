"""检查 PowerPoint 可能拒绝或尝试修复的幻灯片部件。
保留 lxml 原始诊断模式用于识别已知缺陷，未知错误类别仍需另行审阅。
动画引用通过读取部件检查，发现目标形状已移除时报告。"""
from __future__ import annotations
import re
SLIDE_PART_RE = re.compile('ppt/(slides|slideLayouts|slideMasters|notesSlides|notesMasters|handoutMasters)/[^/]+\\.xml')
FATAL_SLIDE_ERRORS: tuple[tuple[re.Pattern[str], str], ...] = ((re.compile("\\}tableStyleId': This element is not expected"), '一个 <a:tblPr> 中有两个 <a:tableStyleId>，规范只允许一个'), (re.compile("\\}srgbClr', attribute 'val'"), '颜色值不是六位十六进制数'), (re.compile("\\}txBody': Missing child element"), '<p:txBody> 缺少子节点'), (re.compile("\\}miter', attribute 'lim'"), '线条连接的 lim="NaN" 不是合法数值'), (re.compile("\\}uLnTx': This element is not expected"), '<a:uLnTx> 出现在模式不允许的位置'), (re.compile("\\}overrideClrMapping': This element is not expected"), '<p:overrideClrMapping> 出现在模式不允许的位置'), (re.compile("\\}nvGrpSpPr': Missing child element"), '<p:nvGrpSpPr> 缺少子节点'), (re.compile("\\}(?:off|ext|chOff|chExt)', attribute '\\w+': '-?(?:Infinity|NaN)'"), '位置或尺寸不是合法数值，请核对计算得到的 x、y、w、h'), (re.compile("\\}prstDash', attribute 'val'"), '未知线条虚线样式；line.dashType 可按需使用 dash、sysDash 或 solid'))

def is_schema_verdict(error: str) -> bool:
    return error.startswith('Element ')
_PML = '{http://schemas.openxmlformats.org/presentationml/2006/main}'
_MC = '{http://schemas.openxmlformats.org/markup-compatibility/2006}'
_NAMES_A_SHAPE = frozenset({f'{_PML}spTgt', f'{_PML}bldP', f'{_PML}bldGraphic'})

def _shape_id(value: str | None) -> int | str | None:
    text = (value or '').strip()
    if text.isascii() and text.isdigit() and (len(text) <= 18):
        return int(text)
    return text or None

def stranded_animation_targets(root) -> list[str]:
    timing = root.find(f'{_PML}timing')
    if timing is None:
        timing = root.find(f'{_MC}AlternateContent/{_MC}Choice/{_PML}timing')
    if timing is None:
        return []
    on_slide = {_shape_id(e.get('id')) for e in root.iter('{*}cNvPr')}
    named = {_shape_id(e.get('spid')) for e in timing.iter(*_NAMES_A_SHAPE)} - {None}
    stranded = named - on_slide
    return [f'<p:timing> 引用动画形状编号 {(spid if isinstance(spid, int) else repr(spid[:16]))}，但该形状已经不存在，PowerPoint 可能提示修复。修复：恢复形状，或删除该页整个 <p:timing>（会移除该页动画）' for spid in sorted(stranded, key=str)]

def fatal_slide_errors(errors: set[str]) -> list[str]:
    out = []
    for error in sorted(errors):
        for pattern, meaning in FATAL_SLIDE_ERRORS:
            if pattern.search(error):
                out.append(f'{meaning}: {error}')
                break
    return out
