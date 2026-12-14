"""Office 包处理共用函数：安全解包、OPC 目标定位、文本处理与原子打包。"""
import os
import posixpath
import re
import stat
import tempfile
import urllib.parse
import zipfile
from pathlib import Path, PureWindowsPath
OOXML_FAMILY = {'.docx': 'docx', '.dotx': 'docx', '.pptx': 'pptx', '.potx': 'pptx', '.xlsx': 'xlsx', '.xltx': 'xlsx'}
_SCHEME_RE = re.compile('^[A-Za-z][A-Za-z0-9+.\\-]*:')
SLIDE_REL_TYPE = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships/slide'

def one_line(text: str, limit: int) -> str:
    return ''.join((c if c.isprintable() else c.encode('unicode_escape').decode() for c in text))[:limit]

def names_another_root(name: str) -> bool:
    return bool(PureWindowsPath(name).anchor)

def opc_target(target: str, source_part: str, target_mode: str='') -> str | None:
    if not target:
        return None
    if target_mode.lower() == 'external':
        return None
    target = urllib.parse.unquote(target)
    if _SCHEME_RE.match(target):
        return None
    if '\\' in target:
        raise ValueError(f'关系目标不是合法 POSIX 部件名：{target!r}')
    if target.startswith('/'):
        joined = target.lstrip('/')
    else:
        joined = posixpath.join(posixpath.dirname(source_part), target)
    parts: list[str] = []
    for segment in posixpath.normpath(joined).split('/'):
        if segment in ('', '.'):
            continue
        if segment == '..':
            if not parts:
                raise ValueError(f'关系目标越出包范围：{target!r}')
            parts.pop()
        else:
            parts.append(segment)
    if not parts:
        raise ValueError(f'关系目标解析为空：{target!r}')
    if names_another_root('/'.join(parts)):
        raise ValueError(f'关系目标不是合法部件名：{target!r}')
    return '/'.join(parts)

def rels_source_part(rels_file: Path, unpacked_dir: Path) -> str:
    owner_dir = rels_file.parent.parent.relative_to(unpacked_dir)
    part = posixpath.join(owner_dir.as_posix(), rels_file.name[:-len('.rels')])
    return part.removeprefix('./')

def part_text(data: bytes) -> str:
    return data.decode('utf-8', 'surrogateescape')
XML_SPACE = ' \t\r\n'

def rendered_text(text: str, preserve: bool) -> str:
    return text if preserve else text.strip(XML_SPACE)

def safe_extract(zf: zipfile.ZipFile, dest: Path) -> None:
    dest = dest.resolve()
    for m in zf.infolist():
        if stat.S_ISLNK(m.external_attr >> 16):
            raise ValueError(f'压缩包不允许包含符号链接：{m.filename!r}')
        if names_another_root(m.filename):
            raise ValueError(f'不安全的压缩包路径：{m.filename!r}')
        target = (dest / m.filename).resolve()
        if not target.is_relative_to(dest):
            raise ValueError(f'不安全的压缩包路径：{m.filename!r}')
        zf.extract(m, dest)

def folder_entries(package: Path) -> list[str]:
    with zipfile.ZipFile(package) as zf:
        return [info.filename for info in zf.infolist() if info.is_dir()]

def rezip(src_dir: Path, out_path: Path) -> None:
    files = sorted((p for p in src_dir.rglob('*') if p.is_file()))
    ct = src_dir / '[Content_Types].xml'
    fd, tmp_name = tempfile.mkstemp(prefix=out_path.name + '.', suffix='.tmp', dir=out_path.parent)
    tmp_out = Path(tmp_name)
    try:
        with os.fdopen(fd, 'wb') as fh:
            with zipfile.ZipFile(fh, 'w', zipfile.ZIP_DEFLATED) as zf:
                if ct.exists():
                    zf.write(ct, ct.relative_to(src_dir), compress_type=zipfile.ZIP_STORED)
                for f in files:
                    if f == ct:
                        continue
                    zf.write(f, f.relative_to(src_dir))
        if out_path.exists():
            mode = out_path.stat().st_mode & 511
        else:
            umask = os.umask(0)
            os.umask(umask)
            mode = 438 & ~umask
        os.chmod(tmp_out, mode)
        os.replace(tmp_out, out_path)
    finally:
        if tmp_out.exists():
            tmp_out.unlink()

import argparse
import sys

def chinese_diagnostic(message):
    """翻译 argparse 的固定句式，保留参数名、类型和原输入。"""
    for old, new in {'usage: ': '用法：', 'positional arguments:': '位置参数：', 'options:': '选项：', 'optional arguments:': '可选参数：', 'show this help message and exit': '显示帮助后退出', 'the following arguments are required: ': '缺少必填参数：', 'unrecognized arguments: ': '无法识别参数：', 'expected one argument': '需要一个参数值', 'expected at least one argument': '至少需要一个参数值', 'invalid choice: ': '无效选项：', 'choose from ': '可选值：', 'invalid int value: ': '整数值无效：', 'invalid float value: ': '数值无效：', 'argument ': '参数 ', 'not allowed with argument ': '不能同时指定参数 '}.items():
        message = message.replace(old, new)
    return message

class ChineseArgumentParser(argparse.ArgumentParser):
    """提供中文帮助分组与参数诊断，保留命令行接口。"""

    def format_help(self):
        return chinese_diagnostic(super().format_help())

    def format_usage(self):
        return chinese_diagnostic(super().format_usage())

    def error(self, message):
        self.print_usage(sys.stderr)
        self.exit(2, f'{self.prog}：参数错误：{chinese_diagnostic(message)}\n')


def diagnostic_zh(text):
    """仅在展示时翻译常见模式诊断句式，原始诊断仍用于比较与规则匹配。"""
    for source, target in {
        "This element is not expected": "当前位置不允许此元素",
        "Missing child element(s)": "缺少子元素",
        "Missing child element": "缺少子元素",
        "The attribute": "属性",
        "The value": "取值",
        "The content": "内容",
        "is not a valid value of the atomic type": "不是此原子类型的有效值",
        "is not a valid value of the local atomic type": "不是此局部原子类型的有效值",
        "is not an element of the set": "不属于允许值集合",
        "is not allowed": "不允许出现",
        "is required but missing": "是必填项但未提供",
        "Expected is": "预期为",
        "Expected one of": "预期为以下之一",
        "Element ": "元素 ",
        "attribute ": "属性 ",
        "element-only": "仅允许元素",
        "Character content other than whitespace is not allowed because the content type is": "不允许非空白文本，因为内容类型为",
        "Opening and ending tag mismatch": "开始与结束标签不匹配",
        "Premature end of data in tag": "标签内容提前结束",
        "Start tag expected": "需要开始标签",
        "not well-formed": "XML 结构不完整",
        "line ": "行 ",
        "column ": "列 ",
    }.items():
        text = text.replace(source, target)
    return text
