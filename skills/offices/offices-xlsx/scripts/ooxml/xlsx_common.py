#!/usr/bin/env python3
"""Excel 脚本共用的中文命令行与包内关系辅助函数。"""

import argparse
import os
from pathlib import Path
import posixpath
import re
import sys
import xml.etree.ElementTree as ET

NS_SS = "http://schemas.openxmlformats.org/spreadsheetml/2006/main"
NS_REL = "http://schemas.openxmlformats.org/officeDocument/2006/relationships"
NS_PACKAGE = "http://schemas.openxmlformats.org/package/2006/relationships"
NS_TYPES = "http://schemas.openxmlformats.org/package/2006/content-types"


def chinese_diagnostic(message):
    """翻译 argparse 的固定句式，保留参数名、类型和原输入。"""
    for old, new in {
        "usage: ": "用法：",
        "positional arguments:": "位置参数：",
        "options:": "选项：",
        "optional arguments:": "可选参数：",
        "show this help message and exit": "显示帮助后退出",
        "the following arguments are required: ": "缺少必填参数：",
        "unrecognized arguments: ": "无法识别参数：",
        "expected one argument": "需要一个参数值",
        "expected at least one argument": "至少需要一个参数值",
        "invalid choice: ": "无效选项：",
        "choose from ": "可选值：",
        "invalid int value: ": "整数值无效：",
        "invalid float value: ": "数值无效：",
        "argument ": "参数 ",
        "not allowed with argument ": "不能同时指定参数 ",
    }.items():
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
        self.exit(2, f"{self.prog}：参数错误：{chinese_diagnostic(message)}\n")


def worksheet_path(work_dir, sheet_name=None):
    """从工作表名解析真实 OPC 部件，拒绝包外目标及缺失部件。"""
    root = Path(work_dir).resolve()
    workbook = ET.parse(root / "xl/workbook.xml")
    selected = None
    for sheet in workbook.getroot().iter(f"{{{NS_SS}}}sheet"):
        if sheet_name is None or sheet.get("name") == sheet_name:
            selected = sheet
            break
    if selected is None:
        raise ValueError(f"找不到工作表：{sheet_name}")
    rid = selected.get(f"{{{NS_REL}}}id")
    relationships = ET.parse(root / "xl/_rels/workbook.xml.rels")
    for relationship in relationships.getroot():
        if relationship.get("Id") != rid:
            continue
        if relationship.get("TargetMode") == "External":
            raise ValueError("工作表关系指向外部目标，不能作为包内工作表编辑")
        target = relationship.get("Target", "")
        if not target:
            raise ValueError(f"工作表关系缺少目标：{rid}")
        if target.startswith("/"):
            part = target.lstrip("/")
        elif target.startswith("xl/"):
            part = target
        else:
            part = posixpath.join("xl", target)
        part = posixpath.normpath(part)
        path = (root / part).resolve()
        if not path.is_relative_to(root):
            raise ValueError(f"工作表目标越出包目录：{target}")
        if not path.is_file():
            raise ValueError(f"工作表目标部件不存在：{part}")
        if relationship.get("Type", "").rsplit("/", 1)[-1] != "worksheet":
            raise ValueError("目标不是普通工作表，不能用增列或插行脚本编辑")
        return str(path)
    raise ValueError(f"找不到工作表关系：{rid}")


def add_shared_string(work_dir, text):
    """追加或复用一个简单共享字符串，缺少字符串部件时补齐关系与类型。"""
    root = Path(work_dir)
    path = root / "xl/sharedStrings.xml"
    tag = lambda local: f"{{{NS_SS}}}{local}"
    if path.exists():
        tree = ET.parse(path)
        strings = tree.getroot()
    else:
        strings = ET.Element(tag("sst"), {"count": "0", "uniqueCount": "0"})
        tree = ET.ElementTree(strings)
        rels_path = root / "xl/_rels/workbook.xml.rels"
        rels = ET.parse(rels_path)
        if any(rel.get("Type", "").endswith("/sharedStrings") for rel in rels.getroot()):
            raise ValueError("工作簿已有共享字符串关系，但对应部件缺失；请先修复原结构")
        ids = {rel.get("Id") for rel in rels.getroot()}
        number = 1
        while f"rId{number}" in ids:
            number += 1
        ET.SubElement(rels.getroot(), f"{{{NS_PACKAGE}}}Relationship", {
            "Id": f"rId{number}", "Type": f"{NS_REL}/sharedStrings", "Target": "sharedStrings.xml"})
        rels.write(rels_path, encoding="utf-8", xml_declaration=True)
        types_path = root / "[Content_Types].xml"
        types = ET.parse(types_path)
        if not any(item.get("PartName") == "/xl/sharedStrings.xml" for item in types.getroot()):
            ET.SubElement(types.getroot(), f"{{{NS_TYPES}}}Override", {
                "PartName": "/xl/sharedStrings.xml",
                "ContentType": "application/vnd.openxmlformats-officedocument.spreadsheetml.sharedStrings+xml"})
            types.write(types_path, encoding="utf-8", xml_declaration=True)
    existing = strings.findall(tag("si"))
    index = next((i for i, item in enumerate(existing)
                  if item.find(tag("t")) is not None and item.find(tag("t")).text == text), None)
    if index is None:
        index = len(existing)
        item = ET.SubElement(strings, tag("si"))
        value = ET.SubElement(item, tag("t"), {"{http://www.w3.org/XML/1998/namespace}space": "preserve"})
        value.text = text
    count = strings.get("count")
    if count is None:
        count = sum(1 for sheet in (root / "xl/worksheets").glob("*.xml")
                    for cell in ET.parse(sheet).getroot().iter(tag("c")) if cell.get("t") == "s")
    strings.set("count", str(int(count) + 1))
    strings.set("uniqueCount", str(len(strings.findall(tag("si")))))
    tree.write(path, encoding="utf-8", xml_declaration=True)
    return index
