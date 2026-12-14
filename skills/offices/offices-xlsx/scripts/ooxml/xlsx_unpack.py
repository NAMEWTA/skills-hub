#!/usr/bin/env python3
# SPDX-License-Identifier: MIT
"""解包工作簿供精细 XML 编辑，默认保持所有部件原字节。"""

import json
import os
from pathlib import Path
import stat
import sys
import xml.dom.minidom
import zipfile

sys.path.insert(0, str(Path(__file__).resolve().parent))
from xlsx_common import ChineseArgumentParser

ORIGIN_FILE = ".cde-xlsx-origin.json"


def pretty_print_xml(content: bytes) -> str:
    """格式化 XML 供可读副本使用；解析失败时保留原文本。"""
    try:
        dom = xml.dom.minidom.parseString(content)
        pretty = dom.toprettyxml(indent="  ", encoding="utf-8").decode("utf-8")
        return "\n".join(line for line in pretty.splitlines() if line.strip()) + "\n"
    except Exception:
        return content.decode("utf-8", errors="replace")


def unpack(xlsx_path: str, output_dir: str, pretty: bool = False) -> None:
    """向空目录解包；不删除既有内容，不跟随包内链接或越界路径。"""
    source = Path(xlsx_path).resolve()
    target = Path(output_dir).resolve()
    if not source.is_file():
        raise ValueError(f"找不到输入文件：{source}")
    if target.exists() and (not target.is_dir() or any(target.iterdir())):
        raise ValueError(f"工作目录必须为空，已有内容保持不变：{target}")
    try:
        with zipfile.ZipFile(source) as archive:
            members = archive.infolist()
            names = [item.filename for item in members]
            if len(names) != len(set(names)):
                raise ValueError("ZIP 包含重复部件名称，需先修复包结构")
            for item in members:
                name = item.filename
                destination = (target / name).resolve()
                if "\\" in name or not destination.is_relative_to(target) or name == ORIGIN_FILE:
                    raise ValueError(f"拒绝不安全或保留的包内路径：{name}")
                if stat.S_ISLNK(item.external_attr >> 16):
                    raise ValueError(f"拒绝包内符号链接：{name}")
            target.mkdir(parents=True, exist_ok=True)
            archive.extractall(target)
    except zipfile.BadZipFile as error:
        raise ValueError("输入不是有效 ZIP/OOXML 工作簿") from error
    if pretty:
        for path in target.rglob("*"):
            if path.is_file() and path.suffix in (".xml", ".rels"):
                path.write_text(pretty_print_xml(path.read_bytes()), encoding="utf-8")
    (target / ORIGIN_FILE).write_text(json.dumps({"source": str(source)}, ensure_ascii=False), encoding="utf-8")
    print(f"已解包：{source} → {target}")
    print("XML 已格式化，部件字节可能变化。" if pretty else "全部部件保持原字节，等待按需编辑。")
    print("重点检查：xl/workbook.xml、xl/_rels/workbook.xml.rels、xl/worksheets/、xl/styles.xml。")
    for part, reason in {
        "xl/vbaProject.bin": "含 VBA，保留二进制原内容",
        "xl/pivotTables": "含透视表，结构调整须核对缓存与源范围",
        "xl/charts": "含图表，结构调整须核对数据源范围",
        "xl/slicers": "含切片器，须保留缓存及字段关联",
        "xl/externalLinks": "含外部链接，须核对依赖及旧缓存",
    }.items():
        if (target / part).exists():
            print(f"提示：{part}，{reason}。")


def main():
    parser = ChineseArgumentParser(description=__doc__)
    parser.add_argument("input", help="输入 .xlsx 或 .xlsm 路径")
    parser.add_argument("output_dir", help="新的空工作目录")
    parser.add_argument("--pretty", action="store_true", help="格式化 XML 便于阅读；保真编辑通常不启用")
    args = parser.parse_args()
    try:
        unpack(args.input, args.output_dir, args.pretty)
    except (OSError, ValueError) as error:
        print(f"错误：{error}", file=sys.stderr)
        raise SystemExit(1)


if __name__ == "__main__":
    main()
