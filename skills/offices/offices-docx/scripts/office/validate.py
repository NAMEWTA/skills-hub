"""校验 Office 文件 XML、关系、模式与可选修订记录。
用法：validate.py 文件或解包目录 [--original 原件] [--auto-repair] [--author 修订者]。
--auto-repair 会原地修改输入：修复超界十六进制标识与缺少的空白保留属性。
只对输出副本启用修复；Word 与 PPT 提供模式检查，Excel 须交给统一 xlsx 技能。"""
import argparse
import shlex
import sys
import tempfile
import zipfile
from pathlib import Path
import defusedxml.ElementTree as ET
from defusedxml.common import DefusedXmlException
from helpers import OOXML_FAMILY, folder_entries, rezip, safe_extract, ChineseArgumentParser
from validators import DOCXSchemaValidator, PPTXSchemaValidator, RedliningValidator
WORD_NS = 'http://schemas.openxmlformats.org/wordprocessingml/2006/main'

def _as_argument(path: Path) -> str:
    name = str(path)
    return shlex.quote('./' + name if name.startswith('-') else name)

def _count(folders: list[str]) -> str:
    return '1 个目录条目' if len(folders) == 1 else f'{len(folders)} 个目录条目'

def _fail(message: str):
    print(f'错误：{message}', file=sys.stderr)
    sys.exit(2)

def _unpack(package: Path, dest: Path):
    try:
        with zipfile.ZipFile(package, 'r') as zf:
            safe_extract(zf, dest)
    except Exception as e:
        _fail(f'无法解包 {package}: {e}')

def _has_tracked_changes(unpacked_dir: Path) -> bool:
    document = unpacked_dir / 'word' / 'document.xml'
    if not document.is_file():
        return False
    try:
        root = ET.parse(document).getroot()
    except (ET.ParseError, DefusedXmlException):
        return False
    tracked = {f'{{{WORD_NS}}}ins', f'{{{WORD_NS}}}del'}
    return any((elem.tag in tracked for elem in root.iter()))

def main():
    parser = ChineseArgumentParser(description='检查 Office 文档 XML、模式与关系')
    parser.add_argument('path', help='解包目录或 Office 文件路径（.docx/.pptx/.xlsx 或相应模板）')
    parser.add_argument('--original', required=False, default=None, help='原件路径；省略时报告全部 XSD 错误，并跳过修订差异比较')
    parser.add_argument('-v', '--verbose', action='store_true', help='输出详细检查记录')
    parser.add_argument('--auto-repair', action='store_true', help='自动修复常见标识和空白保留问题；会原地修改输入文件，须传入输出副本')
    parser.add_argument('--author', default=None, help='修订者姓名；提供后检查所有未用 <w:ins>/<w:del> 正确记录的文本差异，不按作者筛选。仅适用于 Word，必须同时提供 --original')
    args = parser.parse_args()
    if args.author is not None and (not args.original):
        _fail('--author 必须与 --original 一起使用')
    path = Path(args.path)
    if not path.exists():
        _fail(f'{path} 不存在')
    original_file = None
    if args.original:
        original_file = Path(args.original)
        if not original_file.is_file():
            _fail(f'{original_file} 不是文件')
        if original_file.suffix.lower() not in OOXML_FAMILY:
            _fail(f"{original_file} 的扩展名必须为：{', '.join(sorted(OOXML_FAMILY))}")
        with tempfile.TemporaryDirectory() as scratch:
            _unpack(original_file, Path(scratch))
    family = OOXML_FAMILY.get((original_file or path).suffix.lower())
    if family is None:
        _fail(f"无法判断文件类型：{path}；请用 --original 指定原件，或提供以下格式：{', '.join(sorted(OOXML_FAMILY))}.")
    if args.author is not None and family != 'docx':
        _fail(f'--author 仅适用于 Word，当前类型为 {family}')
    packed_file = None
    temp_dir_ctx = None
    if path.is_file() and path.suffix.lower() in OOXML_FAMILY:
        packed_file = path
        temp_dir_ctx = tempfile.TemporaryDirectory()
        unpacked_dir = Path(temp_dir_ctx.name)
        _unpack(path, unpacked_dir)
    else:
        if not path.is_dir():
            _fail(f'{path} 不是目录或支持的 Office 文件')
        unpacked_dir = path
    match family:
        case 'docx':
            validators = [DOCXSchemaValidator(unpacked_dir, original_file, verbose=args.verbose)]
            if args.author is not None:
                validators.append(RedliningValidator(unpacked_dir, original_file, verbose=args.verbose))
            elif original_file and _has_tracked_changes(unpacked_dir):
                print('提示：此文档含修订，但尚未与原件比较；提供 --author 可启用修订检查。')
        case 'pptx':
            validators = [PPTXSchemaValidator(unpacked_dir, original_file, verbose=args.verbose)]
        case 'xlsx':
            exts = ', '.join((k for k, v in sorted(OOXML_FAMILY.items()) if v == 'xlsx'))
            print(f'此入口不对 Excel 系列执行 XSD 检查（{exts}）。公式检查与重算请使用统一 xlsx 技能的对应脚本。')
            sys.exit(0)
        case _:
            print(f'错误：不支持验证此文件类型：{family}')
            sys.exit(1)
    folders = folder_entries(packed_file) if packed_file is not None else []
    unsaved_repairs = 0
    if args.auto_repair:
        total_repairs = sum((v.repair() for v in validators))
        if total_repairs:
            print(f'已自动修复 {total_repairs} 项问题')
        if packed_file is not None and (total_repairs or folders):
            try:
                rezip(unpacked_dir, packed_file)
            except OSError as e:
                unsaved_repairs = total_repairs
                left = []
                if total_repairs:
                    left.append(f'{total_repairs} 项修复尚未保存')
                if folders:
                    left.append(f'{_count(folders)} 仍在 ZIP 包中')
                print(f"无法写入 {packed_file} ({e.strerror or e})；原文件保持不变，仍有 {' 和 '.join(left)}。请在可写目录中的副本上运行 --auto-repair。")
            else:
                if folders:
                    print(f'已移除 {_count(folders)} 个 ZIP 内目录条目')
                print(f'已写入修复文件：{packed_file}')
    elif folders:
        print(f"提示：{_count(folders)} 位于 ZIP 中，这类目录条目曾导致云端打开或协作失败。可移除：zip -dq {_as_argument(packed_file)} '*/'")
    success = all([v.validate() for v in validators])
    if unsaved_repairs:
        print(f'未通过：{packed_file} 未被重写，仍存在 {unsaved_repairs} 项上述问题；本次检查运行在已修复副本上')
        success = False
    if temp_dir_ctx is not None:
        temp_dir_ctx.cleanup()
    if success:
        print('全部已执行检查通过。')
    sys.exit(0 if success else 1)
if __name__ == '__main__':
    main()
