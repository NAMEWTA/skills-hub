#!/usr/bin/env python3
"""使用 pypdf 检查、拆分、抽取、重排和合并 PDF。页码从 1 开始；拆分必须覆盖全部页，抽页用 select。拒绝覆盖已有路径及处理表单或签名字段。书签、标签、附件和签名不保证保留，解密输入默认输出未加密文件。"""

from __future__ import annotations

import argparse
import sys as _sys
from pathlib import Path as _Path
_sys.path.insert(0, str(_Path(__file__).resolve().parent))
from _cli_zh import localize_argparse
localize_argparse(argparse)
import hashlib
import io
import json
import os
from pathlib import Path
import re
import sys


class PageOpsError(Exception):
    """面向使用者的校验或文档错误。"""


def read_source(path: Path, password: str | None) -> dict:
    from pypdf import PdfReader

    if not path.is_file():
        raise PageOpsError(f"输入不是普通文件：{path}")
    data = path.read_bytes()
    reader = PdfReader(io.BytesIO(data))
    encrypted = reader.is_encrypted
    if encrypted:
        if password is None:
            raise PageOpsError(
                f"加密 PDF {path.name!r} 需要密码；使用 --password-env NAME 指定环境变量"
            )
        if not reader.decrypt(password):
            raise PageOpsError(f"加密 PDF {path.name!r} 的密码不正确")
    root = reader.trailer["/Root"]
    return {
        "path": path,
        "reader": reader,
        "info": {
            "name": path.name,
            "sha256": hashlib.sha256(data).hexdigest(),
            "total_pages": len(reader.pages),
            "encrypted": encrypted,
            "has_acroform": "/AcroForm" in root,
        },
    }


def check_transformable(source: dict) -> None:
    info = source["info"]
    if info["has_acroform"]:
        raise PageOpsError(
            f"{info['name']!r} 包含 AcroForm、XFA 或签名字段；"
            "请使用表单处理流程，不能使用 page_ops 页面变换"
        )
    if info["total_pages"] == 0:
        raise PageOpsError(f"{info['name']!r} 没有页面")


def parse_ranges(expression: str, total_pages: int) -> list[list[int]]:
    """解析逗号分隔的闭区间，验证边界后再展开页码。"""
    groups = []
    for token in expression.split(","):
        match = re.fullmatch(r"([1-9][0-9]*)(?:-([1-9][0-9]*))?", token.strip())
        if match is None:
            raise PageOpsError(
                f"页码范围 {token!r} 无效；页码从 1 开始，例如 1-3,5,7-9"
            )
        start = int(match.group(1))
        end = int(match.group(2) or match.group(1))
        if end < start:
            raise PageOpsError(f"不支持倒序页码范围：{token!r}")
        if start > total_pages or end > total_pages:
            raise PageOpsError(f"页码范围 {token!r} 超出总页数 {total_pages}")
        groups.append(list(range(start, end + 1)))
    flat = [page for group in groups for page in group]
    if len(set(flat)) != len(flat):
        raise PageOpsError("页码范围重叠或包含重复页面")
    return groups


def ensure_new_output(output: Path, sources: list[dict]) -> None:
    target = output.resolve()
    if any(target == source["path"].resolve() for source in sources):
        raise PageOpsError(f"输出不得覆盖输入：{output}")
    if os.path.lexists(output):
        raise PageOpsError(f"输出已存在，请选择新路径：{output}")


def write_pdf(output: Path, parts: list[tuple[dict, list[int]]]) -> None:
    """只写新文件，失败时清理本次创建的部分文件。"""
    from pypdf import PdfWriter

    sources = [source for source, _ in parts]
    ensure_new_output(output, sources)
    writer = PdfWriter()
    try:
        for source, pages in parts:
            writer.append(
                source["reader"],
                pages=[page - 1 for page in pages],
                import_outline=False,
            )
        output.parent.mkdir(parents=True, exist_ok=True)
        # 独占创建，防止校验后同名文件被其他进程创建。
        created = False
        try:
            with output.open("xb") as stream:
                created = True
                writer.write(stream)
        except BaseException:
            if created:
                output.unlink(missing_ok=True)
            raise
    finally:
        writer.close()


def split_pdf(source: dict, output_dir: Path, groups: list[list[int]]) -> dict:
    ensure_new_output(output_dir, [source])
    flattened = [page for group in groups for page in group]
    expected = list(range(1, source["info"]["total_pages"] + 1))
    if sorted(flattened) != expected:
        raise PageOpsError(
            "拆分范围必须恰好覆盖输入的每一页；"
            "部分抽取请使用 select"
        )
    output_dir.mkdir(parents=True, exist_ok=False)
    created = []
    manifest = {
        "schema_version": 1,
        "operation": "split",
        "page_numbering": "1-based",
        "source": source["info"],
        "complete_coverage": True,
        "outputs": [],
    }
    try:
        for number, pages in enumerate(groups, 1):
            output = output_dir / f"part-{number:04d}.pdf"
            write_pdf(output, [(source, pages)])
            created.append(output)
            manifest["outputs"].append(
                {"file": output.name, "page_count": len(pages), "original_pages": pages}
            )
        manifest_path = output_dir / "manifest.json"
        with manifest_path.open("x", encoding="utf-8") as stream:
            created.append(manifest_path)
            json.dump(manifest, stream, ensure_ascii=False, indent=2)
            stream.write("\n")
    except BaseException:
        for output in reversed(created):
            output.unlink(missing_ok=True)
        try:
            output_dir.rmdir()
        except OSError:
            pass  # 不删除其他进程创建的无关文件。
        raise
    return {"manifest": str(manifest_path), "parts": len(groups), "pages": len(expected)}


def positive_int(value: str) -> int:
    try:
        number = int(value)
    except ValueError as exc:
        raise argparse.ArgumentTypeError("必须为正整数") from exc
    if number < 1:
        raise argparse.ArgumentTypeError("必须为正整数")
    return number


def parser() -> argparse.ArgumentParser:
    root = argparse.ArgumentParser(description=__doc__)
    commands = root.add_subparsers(dest="operation", required=True)
    info = commands.add_parser("info", help="显示源文件 SHA256、页数和表单标记")
    split = commands.add_parser("split", help="完整拆分所有页面并生成 manifest.json")
    select = commands.add_parser("select", help="抽取或重排指定页并生成新 PDF")
    merge = commands.add_parser("merge", help="按指定输入顺序合并 PDF")
    for command in (info, split, select):
        command.add_argument("input", type=Path)
    merge.add_argument("inputs", type=Path, nargs="+")
    for command in (info, split, select, merge):
        command.add_argument(
            "--password-env",
            metavar="NAME",
            help="保存输入密码的环境变量名称，合并时用于所有输入",
        )
    mode = split.add_mutually_exclusive_group(required=True)
    mode.add_argument("--every", type=positive_int, metavar="N", help="每份输出的页数")
    mode.add_argument(
        "--ranges", help="完整且不重叠的闭区间，例如 1-10,11-20,21"
    )
    split.add_argument("--output-dir", type=Path, required=True, help="尚不存在的输出目录")
    select.add_argument("--pages", required=True, help="按输出顺序给出页码，例如 3,1-2")
    for command in (select, merge):
        command.add_argument("--output", type=Path, required=True)
    return root


def run(args: argparse.Namespace) -> dict:
    password = None
    if args.password_env:
        if args.password_env not in os.environ:
            raise PageOpsError(f"未设置密码环境变量：{args.password_env}")
        password = os.environ[args.password_env]
    if args.operation == "merge":
        sources = [read_source(path, password) for path in args.inputs]
        for source in sources:
            check_transformable(source)
        parts = [
            (source, list(range(1, source["info"]["total_pages"] + 1)))
            for source in sources
        ]
        write_pdf(args.output, parts)
        return {"output": str(args.output), "pages": sum(len(pages) for _, pages in parts)}
    source = read_source(args.input, password)
    if args.operation == "info":
        return source["info"]
    check_transformable(source)
    total = source["info"]["total_pages"]
    if args.operation == "split":
        groups = (
            [list(range(start, min(start + args.every, total + 1)))
             for start in range(1, total + 1, args.every)]
            if args.every
            else parse_ranges(args.ranges, total)
        )
        return split_pdf(source, args.output_dir, groups)
    pages = [page for group in parse_ranges(args.pages, total) for page in group]
    write_pdf(args.output, [(source, pages)])
    return {"output": str(args.output), "pages": len(pages)}


def main(argv: list[str] | None = None) -> int:
    args = parser().parse_args(argv)
    try:
        result = run(args)
    except ImportError as exc:
        print(f"错误：缺少依赖（{exc}）；请在部署阶段为本技能准备 pypdf", file=sys.stderr)
        return 1
    except Exception as exc:
        print(f"错误：{exc}", file=sys.stderr)
        return 1
    print(json.dumps(result, ensure_ascii=False, indent=2))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
