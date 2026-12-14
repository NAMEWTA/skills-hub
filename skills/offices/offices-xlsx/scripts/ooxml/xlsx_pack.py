#!/usr/bin/env python3
# SPDX-License-Identifier: MIT
"""检查 XML 良构性后打包工作簿，保护原件并排除内部工作记录。"""

import json
import os
from pathlib import Path
import sys
import tempfile
import xml.etree.ElementTree as ET
import zipfile

sys.path.insert(0, str(Path(__file__).resolve().parent))
from xlsx_common import ChineseArgumentParser

ORIGIN_FILE = ".cde-xlsx-origin.json"


def validate_xml_files(source_dir: str) -> list[str]:
    """返回 XML 解析失败的部件路径、位置与诊断代码。"""
    bad = []
    root = Path(source_dir)
    for path in sorted(root.rglob("*")):
        if path.is_file() and path.suffix in (".xml", ".rels"):
            try:
                ET.parse(path)
            except ET.ParseError as error:
                bad.append(f"{path.relative_to(root)}：XML 解析失败，行列 {error.position}，代码 {error.code}")
    return bad


def pack(source_dir: str, xlsx_path: str) -> None:
    """原子写入新 ZIP；XML 可解析并不等于完整 OOXML 或公式验证通过。"""
    source = Path(source_dir).resolve()
    output = Path(xlsx_path).resolve()
    if not source.is_dir():
        raise ValueError(f"找不到工作目录：{source}")
    if output.is_relative_to(source):
        raise ValueError("输出必须位于工作目录之外，避免把输出文件自身打入包内")
    origin = source / ORIGIN_FILE
    if origin.exists():
        original = Path(json.loads(origin.read_text(encoding="utf-8"))["source"]).resolve()
        same_file = output == original or (output.exists() and original.exists() and os.path.samefile(output, original))
        if same_file:
            raise ValueError("禁止覆盖原始输入，请使用单独的输出文件")
    for required in ("[Content_Types].xml", "_rels/.rels", "xl/workbook.xml", "xl/_rels/workbook.xml.rels"):
        if not (source / required).is_file():
            raise ValueError(f"缺少工作簿入口部件：{required}")
    files = []
    for path in sorted(source.rglob("*")):
        if path.is_symlink():
            raise ValueError(f"工作目录不能包含符号链接：{path.relative_to(source)}")
        if path.is_file() and path != origin:
            files.append(path)
    bad = validate_xml_files(str(source))
    if bad:
        raise ValueError("打包前须修复 XML 错误：\n" + "\n".join(bad))
    output.parent.mkdir(parents=True, exist_ok=True)
    handle, temporary_name = tempfile.mkstemp(prefix="xlsx_pack_", suffix=".xlsx", dir=output.parent)
    os.close(handle)
    try:
        with zipfile.ZipFile(temporary_name, "w", compression=zipfile.ZIP_DEFLATED) as archive:
            for path in files:
                archive.write(path, path.relative_to(source).as_posix())
        os.replace(temporary_name, output)
    finally:
        if os.path.exists(temporary_name):
            os.unlink(temporary_name)
    print(f"已打包 {len(files)} 个部件：{output}（{output.stat().st_size:,} 字节）")
    print("XML 均可解析；请继续静态检查公式、实际重算并核对原文件保真。")


def main():
    parser = ChineseArgumentParser(description=__doc__)
    parser.add_argument("source_dir", help="解包并编辑后的工作目录")
    parser.add_argument("output", help="工作目录以外的输出 .xlsx 或 .xlsm 路径")
    args = parser.parse_args()
    try:
        pack(args.source_dir, args.output)
    except (OSError, ValueError, KeyError) as error:
        print(f"错误：{error}", file=sys.stderr)
        raise SystemExit(1)


if __name__ == "__main__":
    main()
