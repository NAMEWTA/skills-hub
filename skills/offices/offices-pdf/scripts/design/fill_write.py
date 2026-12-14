#!/usr/bin/env python3
"""将 JSON 对象写入 PDF 表单。先运行 fill_inspect.py 获取字段名与允许值；--data 读取文件，--values 接收内联 JSON。文本使用字符串，复选框使用 true/false 等允许值，选择框和单选组必须匹配字段实际选项。写入临时文件并验证后发布。退出码：0 成功，1 参数错误，2 依赖缺失，3 读写失败，4 校验失败。"""

import argparse
import sys as _sys
from pathlib import Path as _Path
_sys.path.insert(0, str(_Path(__file__).resolve().parents[1]))
from _cli_zh import localize_argparse
localize_argparse(argparse)
import json
import os
import sys
import importlib.util
import tempfile




def ensure_deps():
    """只检查安装阶段准备的依赖；缺少依赖时失败退出，禁止运行时安装。"""
    missing = [name for name in ['pypdf'] if importlib.util.find_spec(name) is None]
    if missing:
        print(
            "缺少依赖：" + ", ".join(missing)
            + "。请在部署阶段根据 requirements.txt 重建本技能环境；"
            "任务运行期间禁止安装依赖。",
            file=sys.stderr,
        )
        raise SystemExit(2)


ensure_deps()
from pypdf import PdfReader, PdfWriter
from pypdf.generic import NameObject, TextStringObject, BooleanObject


# ── 字段辅助函数 ─────────────────────────────────────────────────────────────
def _field_type(field) -> str:
    ft = str(field.get("/FT", ""))
    if ft == "/Tx":  return "text"
    if ft == "/Btn":
        ff = int(field.get("/Ff", 0))
        return "radio" if ff & (1 << 15) else "checkbox"
    if ft == "/Ch":
        ff = int(field.get("/Ff", 0))
        return "dropdown" if ff & (1 << 17) else "listbox"
    return "unknown"


def _get_checkbox_on_value(field) -> str:
    """返回 /AP /N 中表示选中的键，排除 /Off。"""
    ap = field.get("/AP")
    if ap and "/N" in ap:
        for k in ap["/N"]:
            if str(k) != "/Off":
                return str(k)
    return "/Yes"


def _get_dropdown_values(field) -> list[str]:
    opt = field.get("/Opt")
    if not opt:
        return []
    values = []
    for item in opt:
        try:
            from pypdf.generic import ArrayObject
            if isinstance(item, (list, ArrayObject)) and len(item) >= 1:
                values.append(str(item[0]))
            else:
                values.append(str(item))
        except Exception:
            values.append(str(item))
    return values


# ── 递归遍历并填写 ───────────────────────────────────────────────────────────────
def _walk_and_fill(fields, data: dict, filled: list, errors: list, parent: str = ""):
    for field in fields:
        name = str(field.get("/T", ""))
        full = f"{parent}.{name}" if parent else name

        # 递归进入具名字段组
        kids = field.get("/Kids")
        if kids:
            named = [k for k in kids if "/T" in k]
            if named:
                _walk_and_fill(named, data, filled, errors, full)
                continue

        if full not in data:
            continue

        value   = data[full]
        ftype   = _field_type(field)

        if ftype == "text":
            field.update({
                NameObject("/V"):  TextStringObject(str(value)),
                NameObject("/DV"): TextStringObject(str(value)),
            })
            filled.append(full)

        elif ftype == "checkbox":
            normalized = str(value).lower()
            if normalized not in ("true", "1", "yes", "on", "false", "0", "no", "off"):
                errors.append({"field": full, "error": "复选值必须为 true/false、1/0、yes/no 或 on/off"})
                continue
            truthy = normalized in ("true", "1", "yes", "on")
            on_val = _get_checkbox_on_value(field)
            pdf_val = on_val if truthy else "/Off"
            field.update({
                NameObject("/V"):  NameObject(pdf_val),
                NameObject("/AS"): NameObject(pdf_val),
            })
            filled.append(full)

        elif ftype in ("dropdown", "listbox"):
            allowed = _get_dropdown_values(field)
            if allowed and str(value) not in allowed:
                errors.append({
                    "field": full,
                    "error": f"值“{value}”不在允许的选项中：{allowed}"
                })
                continue
            field.update({NameObject("/V"): TextStringObject(str(value))})
            filled.append(full)

        elif ftype == "radio":
            # 单选组值必须以 / 开头
            pdf_val = str(value) if str(value).startswith("/") else f"/{value}"
            widgets = list(field.get("/Kids", [])) or [field]
            allowed = {str(key) for widget in widgets
                       for key in widget.get("/AP", {}).get("/N", {})
                       if str(key) != "/Off"}
            if pdf_val not in allowed:
                errors.append({"field": full,
                               "error": f"单选值“{value}”不在允许的选项中：{sorted(allowed)}"})
                continue
            field.update({
                NameObject("/V"):  NameObject(pdf_val),
                NameObject("/AS"): NameObject(pdf_val),
            })
            for widget in widgets:
                states = widget.get("/AP", {}).get("/N", {})
                widget.update({NameObject("/AS"): NameObject(
                    pdf_val if pdf_val in states else "/Off")})
            filled.append(full)

        else:
            errors.append({"field": full, "error": f"不支持的字段类型：{ftype}"})


def fill(pdf_path: str, out_path: str, data: dict) -> dict:
    # 校验失败不得发布部分填写的 PDF。
    if not isinstance(data, dict) or not data or any(not isinstance(k, str) for k in data):
        return {"status": "error", "error": "字段值必须是非空 JSON 对象", "exit_code": 4}
    same_path = os.path.realpath(pdf_path) == os.path.realpath(out_path)
    if os.path.exists(out_path) and os.path.exists(pdf_path):
        same_path = same_path or os.path.samefile(pdf_path, out_path)
    if same_path:
        return {"status": "error", "error": "输出不得覆盖源 PDF", "exit_code": 4}

    try:
        reader = PdfReader(pdf_path)
    except Exception as e:
        return {"status": "error", "error": f"执行失败：{e}"}

    writer = PdfWriter()
    writer.clone_document_from_reader(reader)

    acroform = writer._root_object.get("/AcroForm")  # type: ignore[attr-defined]
    if acroform is None or "/Fields" not in acroform:
        return {
            "status": "error",
            "error":  "此 PDF 没有可填写表单字段。",
            "hint":   "请先运行 fill_inspect.py 确认 PDF 包含字段。",
            "exit_code": 4,
        }

    # 允许阅读器重新生成字段外观以显示新值
    acroform.update({NameObject("/NeedAppearances"): BooleanObject(True)})

    filled: list[str] = []
    errors: list[dict] = []
    _walk_and_fill(list(acroform["/Fields"]), data, filled, errors)

    # 创建输出文件前先验证全部请求字段。
    not_found = [k for k in data if k not in filled and not any(e["field"] == k for e in errors)]
    if errors or not_found:
        return {
            "status": "error",
            "error": "表单校验失败，未发布任何输出文件",
            "validation_errors": errors,
            "not_found": not_found,
            "exit_code": 4,
            "hint": "请运行 fill_inspect.py 核对字段名称和允许值。",
        }

    temporary_path = None
    try:
        output_dir = os.path.dirname(os.path.abspath(out_path))
        os.makedirs(output_dir, exist_ok=True)
        expected_fields = writer.get_fields() or {}
        with tempfile.NamedTemporaryFile(mode="wb", prefix=".pdf-fill-", suffix=".pdf", dir=output_dir, delete=False) as f:
            temporary_path = f.name
            writer.write(f)
        written_fields = PdfReader(temporary_path).get_fields() or {}
        mismatches = [
            name for name in filled
            if name not in written_fields
            or str(written_fields[name].get("/V")) != str(expected_fields[name].get("/V"))
        ]
        if mismatches:
            return {
                "status": "error",
                "error": "写入后的表单值验证失败，未发布任何输出文件",
                "validation_errors": [{"field": name, "error": "保存后的值不匹配"} for name in mismatches],
                "exit_code": 4,
            }
        os.replace(temporary_path, out_path)
        temporary_path = None
    except Exception as e:
        return {"status": "error", "error": f"写入失败：{e}"}
    finally:
        if temporary_path is not None:
            try:
                os.unlink(temporary_path)
            except FileNotFoundError:
                pass

    result = {
        "status":        "ok",
        "out":           out_path,
        "filled_count":  len(filled),
        "filled_fields": filled,
        "size_kb":       os.path.getsize(out_path) // 1024,
    }
    return result


def main():
    parser = argparse.ArgumentParser(description="填写 PDF 表单字段")
    parser.add_argument("--input",  required=True, help="包含表单字段的输入 PDF")
    parser.add_argument("--out",    required=True, help="输出 PDF 路径")
    group = parser.add_mutually_exclusive_group(required=True)
    group.add_argument("--data",   help="包含字段值的 JSON 文件路径")
    group.add_argument("--values", help="包含字段值的内联 JSON 字符串")
    args = parser.parse_args()

    if not os.path.exists(args.input):
        print(json.dumps({"status": "error", "error": f"找不到文件：{args.input}"}, ensure_ascii=False),
              file=sys.stderr)
        sys.exit(1)

    # 读取数据
    try:
        if args.data:
            with open(args.data) as f:
                data = json.load(f)
        else:
            data = json.loads(args.values)
    except Exception as e:
        print(json.dumps({"status": "error", "error": f"JSON 解析失败：{e}"}, ensure_ascii=False),
              file=sys.stderr)
        sys.exit(1)

    result = fill(args.input, args.out, data)
    print(json.dumps(result, indent=2, ensure_ascii=False))

    if result["status"] == "ok":
        print(f"\n── 填写完成 ───────────────────────────────────────",
              file=sys.stderr)
        print(f"  输出： {result['out']}", file=sys.stderr)
        print(f"  已填写：{result['filled_count']} 个字段", file=sys.stderr)
        if result.get("validation_errors"):
            print(f"  错误：", file=sys.stderr)
            for e in result["validation_errors"]:
                print(f"    • {e['field']}: {e['error']}", file=sys.stderr)
        if result.get("not_found"):
            print(f"  未找到： {result['not_found']}", file=sys.stderr)
        print("", file=sys.stderr)
    else:
        sys.exit(result.get("exit_code", 3))


if __name__ == "__main__":
    main()
