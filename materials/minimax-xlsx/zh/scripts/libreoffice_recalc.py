#!/usr/bin/env python3
# SPDX-License-Identifier: MIT
"""
libreoffice_recalc.py——通过LibreOffice无头重排进行Tier 2动态公式的重新计算。

用 LibreOffice Calc 引擎打开 xlsx 文件，执行所有公式，写入
将计算值输入到 <v> 缓存元素中，并保存结果。这是
最接近的服务器侧等效为"打开在 Excel 中并保存"

重新计算后，在输出文件中运行 formula_check.py 以检测运行时间错误
(# DIV / 0 !,# N/A 等),该表层只经过实际计算。

用法 :
    python3 libreoffice_recalc.py input.xlsx output.xlsx
    python3 libreoffice_recalc.py input.xlsx output.xlsx --timeout 90
    python3 libreoffice_recalc.py --check          # check LibreOffice availability only

退出代码 :
    0 — 重新计算成功，输出文件已写入
    2 找不到 LibreOffice( Tier 2 无法找到 ) — 不是硬故障，报告注解)
    1 — LibreOffice 找到但重新计算失败( 超时、 崩溃、 错误文件)
"""

import subprocess
import sys
import shutil
import os
import tempfile
import argparse


# LibreOffice发现 \ \ \ \

def find_soffice() -> str | None:
    """
    定位办公室( LibreOffice) 二进制 。

    搜索顺序 :
      1. macOS 应用程序捆绑( 默认安装位置)
      2. PATH 搜索“ 办公室 ”
      3. PATH 搜索“ libreoffice ” (常见于 Linux )
    """
    candidates = [
        "/Applications/LibreOffice.app/Contents/MacOS/soffice",  # macOS
        "soffice",     # Linux/ macOS 如果在 PATH 上的话
        "libreoffice", # 选项 Linux 名称
    ]
    for c in candidates:
        # shutil. 处理 PATH 搜索; 同时直接检查绝对路径
        found = shutil.which(c)
        if found:
            return found
        if os.path.isfile(c) and os.access(c, os.X_OK):
            return c
    return None


def get_libreoffice_version(soffice: str) -> str:
    """返回 LibreOffice 版本字符串，或失败时的“ 未知 ” 。"""
    try:
        result = subprocess.run(
            [soffice, "--version"],
            capture_output=True,
            timeout=10,
        )
        return result.stdout.decode(errors="replace").strip()
    except Exception:
        return "unknown"


# ________________________________________

def recalculate(
    input_path: str,
    output_path: str,
    timeout: int = 60,
) -> tuple[bool, str]:
    """
    在 input_path 上运行 LibreOffice 无头重排，写入结果为 output_path 。

    回返情况:
        (成功:布尔，消息:str)

    消息解释了发生的事情(成功或失败的原因).
    """
    soffice = find_soffice()
    if not soffice:
        return False, (
            "LibreOffice not found. Tier 2 validation is unavailable in this environment. "
            "Install LibreOffice to enable dynamic formula recalculation.\n"
            "  macOS:  brew install --cask libreoffice\n"
            "  Linux:  sudo apt-get install -y libreoffice"
        )

    version = get_libreoffice_version(soffice)

    # 在临时目录中进行复制，以避免对源文件产生副作用。
    # LibreOffice使用相同的文件名干在--outdir中写入输出 。
    with tempfile.TemporaryDirectory(prefix="xlsx_recalc_") as tmpdir:
        tmp_input = os.path.join(tmpdir, os.path.basename(input_path))
        shutil.copy(input_path, tmp_input)

        cmd = [
            soffice,
            "--headless",
            "--norestore",           # 不要 试图恢复崩溃的会话
            "--infilter=Calc MS Excel 2007 XML",
            "--convert-to", "xlsx",
            "--outdir", tmpdir,
            tmp_input,
        ]

        try:
            result = subprocess.run(
                cmd,
                capture_output=True,
                timeout=timeout,
            )
        except subprocess.TimeoutExpired:
            return False, (
                f"LibreOffice timed out after {timeout}s. "
                "The file may be too large or contain constructs that cause LibreOffice to hang. "
                "Try increasing --timeout or simplify the file."
            )
        except FileNotFoundError:
            return False, f"LibreOffice binary not executable: {soffice}"

        if result.returncode != 0:
            stderr = result.stderr.decode(errors="replace").strip()
            stdout = result.stdout.decode(errors="replace").strip()
            return False, (
                f"LibreOffice exited with code {result.returncode}.\n"
                f"stderr: {stderr}\n"
                f"stdout: {stdout}"
            )

        # LibreOffice 写道: <tmpdir>/<stem>.xlsx
        stem = os.path.splitext(os.path.basename(tmp_input))[0]
        tmp_output = os.path.join(tmpdir, stem + ".xlsx")

        if not os.path.isfile(tmp_output):
            # 尝试在 tmpdir 中找到任何 . xlsx 文件( LibreOffice 可能行为不同)
            xlsx_files = [f for f in os.listdir(tmpdir) if f.endswith(".xlsx") and f != os.path.basename(tmp_input)]
            if xlsx_files:
                tmp_output = os.path.join(tmpdir, xlsx_files[0])
            else:
                stdout = result.stdout.decode(errors="replace").strip()
                return False, (
                    f"LibreOffice succeeded (exit 0) but output file not found in {tmpdir}.\n"
                    f"stdout: {stdout}\n"
                    f"Files in tmpdir: {os.listdir(tmpdir)}"
                )

        # 复制重新计算的文件到最终目的地
        os.makedirs(os.path.dirname(os.path.abspath(output_path)), exist_ok=True)
        shutil.copy(tmp_output, output_path)

    return True, f"Recalculation complete. LibreOffice {version}. Output: {output_path}"


# ── CLI ─────────────────────────────────────────────────────────────────────

def main() -> None:
    parser = argparse.ArgumentParser(
        description="LibreOffice headless formula recalculation for xlsx files.",
        formatter_class=argparse.RawDescriptionHelpFormatter,
        epilog="""
Examples:
  # Basic recalculation
  python3 libreoffice_recalc.py report.xlsx report_recalc.xlsx

  # With extended timeout for large files
  python3 libreoffice_recalc.py big_model.xlsx big_model_recalc.xlsx --timeout 120

  # Check if LibreOffice is available (useful in CI)
  python3 libreoffice_recalc.py --check

  # Full validation pipeline
  python3 libreoffice_recalc.py input.xlsx /tmp/recalc.xlsx && \\
    python3 formula_check.py /tmp/recalc.xlsx
""",
    )
    parser.add_argument("input", nargs="?", help="Input xlsx file path")
    parser.add_argument("output", nargs="?", help="Output xlsx file path (recalculated)")
    parser.add_argument(
        "--timeout",
        type=int,
        default=60,
        metavar="SECONDS",
        help="Maximum time to wait for LibreOffice (default: 60)",
    )
    parser.add_argument(
        "--check",
        action="store_true",
        help="Only check if LibreOffice is available, then exit",
    )

    args = parser.parse_args()

    # QQ --check 模式 QQ 模式
    if args.check:
        soffice = find_soffice()
        if soffice:
            version = get_libreoffice_version(soffice)
            print(f"LibreOffice available: {soffice}")
            print(f"Version: {version}")
            sys.exit(0)
        else:
            print("LibreOffice NOT available.")
            print("Tier 2 dynamic validation requires LibreOffice.")
            print("  macOS:  brew install --cask libreoffice")
            print("  Linux:  sudo apt-get install -y libreoffice")
            sys.exit(2)

    # ++ 重新计算模式 ++
    if not args.input or not args.output:
        parser.print_help()
        sys.exit(1)

    if not os.path.isfile(args.input):
        print(f"ERROR: Input file not found: {args.input}")
        sys.exit(1)

    print(f"Input  : {args.input}")
    print(f"Output : {args.output}")
    print(f"Timeout: {args.timeout}s")
    print()

    success, message = recalculate(args.input, args.output, timeout=args.timeout)

    if success:
        print(f"OK: {message}")
        print()
        print("Next step: run formula_check.py on the recalculated file to detect runtime errors:")
        print(f"  python3 formula_check.py {args.output}")
        sys.exit(0)
    else:
        # 区分"未安装"(退出2)与"故障"(退出1)
        if "not found" in message.lower() or "not available" in message.lower():
            print(f"SKIP (Tier 2 unavailable): {message}")
            sys.exit(2)
        else:
            print(f"ERROR: {message}")
            sys.exit(1)


if __name__ == "__main__":
    main()
