#!/usr/bin/env python3
# SPDX-License-Identifier: MIT
"""使用隔离的 LibreOffice 配置、输入副本与输出目录重算 .xlsx。
用法：libreoffice_recalc.py 输入.xlsx 输出.xlsx [--timeout 90]；--check 检查引擎。
返回码 0 表示产生结果，1 表示失败，2 表示引擎缺失；转换可能影响高级特性。"""
import sys
import subprocess
import sys
import shutil
import os
import tempfile
import argparse
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))
from xlsx_common import ChineseArgumentParser
from pathlib import Path

def find_soffice() -> str | None:
    """依次查找 macOS 标准安装位置和 PATH 中的 soffice、libreoffice。"""
    candidates = ['/Applications/LibreOffice.app/Contents/MacOS/soffice', 'soffice', 'libreoffice']
    for c in candidates:
        found = shutil.which(c)
        if found:
            return found
        if os.path.isfile(c) and os.access(c, os.X_OK):
            return c
    return None

def get_libreoffice_version(soffice: str) -> str:
    """获取 LibreOffice 版本；失败返回未知。"""
    try:
        result = subprocess.run([soffice, '--version'], capture_output=True, timeout=10)
        return result.stdout.decode(errors='replace').strip()
    except Exception:
        return '未知'

def recalculate(input_path: str, output_path: str, timeout: int=60) -> tuple[bool, str]:
    """使用隔离副本回算到不同的输出路径，返回成功标志与中文说明。"""
    soffice = find_soffice()
    if not soffice:
        return (False, '未找到 LibreOffice，当前环境不能进行动态重算。请由部署流程配置 LibreOffice。')
    if Path(input_path).resolve() == Path(output_path).resolve():
        return (False, '请使用单独的输出文件，源工作簿必须保持不变。')
    if Path(input_path).suffix.lower() != '.xlsx' or Path(output_path).suffix.lower() != '.xlsx':
        return (False, '此重算路径仅接受 .xlsx；.xlsm 须由兼容的原生引擎处理以保留宏。')
    version = get_libreoffice_version(soffice)
    with tempfile.TemporaryDirectory(prefix='xlsx_recalc_') as tmpdir:
        tmp_input = os.path.join(tmpdir, os.path.basename(input_path))
        shutil.copy(input_path, tmp_input)
        converted_dir = os.path.join(tmpdir, 'converted')
        os.makedirs(converted_dir)
        profile_uri = Path(tmpdir, 'profile').as_uri()
        cmd = [soffice, '--headless', f'-env:UserInstallation={profile_uri}', '--norestore', '--infilter=Calc MS Excel 2007 XML', '--convert-to', 'xlsx', '--outdir', converted_dir, tmp_input]
        try:
            result = subprocess.run(cmd, capture_output=True, timeout=timeout)
        except subprocess.TimeoutExpired:
            return (False, f'LibreOffice 等待超时：{timeout} 秒。文件可能过大或包含不兼容结构；检查原因后再调整 --timeout。')
        except FileNotFoundError:
            return (False, f'LibreOffice 程序无法执行：{soffice}')
        if result.returncode != 0:
            stderr = result.stderr.decode(errors='replace').strip()
            stdout = result.stdout.decode(errors='replace').strip()
            return (False, f'LibreOffice 退出码：{result.returncode}.\nstderr: {stderr}\nstdout: {stdout}')
        stem = os.path.splitext(os.path.basename(tmp_input))[0]
        tmp_output = os.path.join(converted_dir, stem + '.xlsx')
        if not os.path.isfile(tmp_output):
            stdout = result.stdout.decode(errors='replace').strip()
            stderr = result.stderr.decode(errors='replace').strip()
            return (False, f'LibreOffice 已返回，但未产生重算工作簿。\nstdout: {stdout}\nstderr: {stderr}')
        os.makedirs(os.path.dirname(os.path.abspath(output_path)), exist_ok=True)
        shutil.copy(tmp_output, output_path)
    return (True, f'重算完成。LibreOffice {version}；输出：{output_path}')

def main() -> None:
    parser = ChineseArgumentParser(description='通过 LibreOffice 无界面模式重算 .xlsx 公式。', formatter_class=argparse.RawDescriptionHelpFormatter, epilog='示例：\n  python3 libreoffice_recalc.py 输入.xlsx 重算结果.xlsx --timeout 120\n  python3 libreoffice_recalc.py --check\n重算后运行 formula_check.py 检查缓存错误，并核对业务结果。')
    parser.add_argument('input', nargs='?', help='输入 .xlsx 文件路径')
    parser.add_argument('output', nargs='?', help='重算后的输出 .xlsx 文件路径')
    parser.add_argument('--timeout', type=int, default=60, metavar='SECONDS', help='等待 LibreOffice 的最长秒数（默认 60）')
    parser.add_argument('--check', action='store_true', help='仅检查 LibreOffice 是否可用后退出')
    args = parser.parse_args()
    if args.check:
        soffice = find_soffice()
        if soffice:
            version = get_libreoffice_version(soffice)
            print(f'LibreOffice 可用：{soffice}')
            print(f'版本：{version}')
            sys.exit(0)
        else:
            print('LibreOffice 不可用。')
            print('动态重算需要部署环境提供 LibreOffice。')
            print('请由部署流程配置 LibreOffice，任务期间不临时安装。')
            sys.exit(2)
    if not args.input or not args.output:
        parser.print_help()
        sys.exit(1)
    if not os.path.isfile(args.input):
        print(f'错误：找不到输入文件：{args.input}')
        sys.exit(1)
    print(f'输入：{args.input}')
    print(f'输出：{args.output}')
    print(f'超时秒数：{args.timeout}s')
    print()
    success, message = recalculate(args.input, args.output, timeout=args.timeout)
    if success:
        print(f'完成：{message}')
        print()
        print('下一步：对重算文件运行 formula_check.py 检查实际错误：')
        print(f'  python3 formula_check.py {args.output}')
        sys.exit(0)
    elif not find_soffice():
        print(f'跳过动态重算：{message}')
        sys.exit(2)
    else:
        print(f'错误：{message}')
        sys.exit(1)
if __name__ == '__main__':
    main()
