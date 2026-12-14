"""检查 PDF 是否具有可填写表单字段。"""

import sys
from pypdf import PdfReader


def main():
    if len(sys.argv) != 2 or sys.argv[1] in ("--help", "-h"):
        print("用法：check_fillable_fields.py <输入.pdf>")
        return 0 if len(sys.argv) == 2 else 1
    try:
        reader = PdfReader(sys.argv[1])
        if reader.get_fields():
            print("此 PDF 包含可填写表单字段")
        else:
            print("此 PDF 没有可填写表单字段，请通过结构提取与图片检查确定填写位置")
    except Exception as exc:
        print(f"错误：无法检查 PDF 表单：{exc}", file=sys.stderr)
        return 1
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
