"""按页渲染指定范围，避免一次加载整份 PDF。创建输出目录、校验页码并保留源页码；每次仅渲染一页。"""

import argparse
import sys as _sys
from pathlib import Path as _Path
_sys.path.insert(0, str(_Path(__file__).resolve().parent))
from _cli_zh import localize_argparse
localize_argparse(argparse)
from pathlib import Path

from pdf2image import convert_from_path, pdfinfo_from_path


def convert(pdf_path, output_dir, max_dim=1000, *, first_page=1,
            last_page=None, dpi=200, timeout=120, overwrite=False):
    if min(max_dim, dpi, timeout) <= 0:
        raise ValueError("max_dim、dpi 和 timeout 必须为正数")
    page_count = int(pdfinfo_from_path(str(pdf_path), timeout=timeout)["Pages"])
    last_page = page_count if last_page is None else last_page
    if not 1 <= first_page <= last_page <= page_count:
        raise ValueError(f"页码范围必须满足 1 <= first <= last <= {page_count}")

    output_dir = Path(output_dir)
    output_dir.mkdir(parents=True, exist_ok=True)
    paths = [output_dir / f"page_{page}.png"
             for page in range(first_page, last_page + 1)]
    if not overwrite:
        for path in paths:
            if path.exists():
                raise FileExistsError(f"输出已存在：{path}；确认需要覆盖时使用 --overwrite")

    for page, image_path in zip(range(first_page, last_page + 1), paths):
        images = convert_from_path(str(pdf_path), dpi=dpi, first_page=page,
                                   last_page=page, thread_count=1, timeout=timeout)
        if len(images) != 1:
            for image in images:
                image.close()
            raise RuntimeError(f"第 {page} 页应渲染出一张图片，实际得到 {len(images)} 张")
        image = images[0]
        try:
            width, height = image.size
            if max(width, height) > max_dim:
                scale = max_dim / max(width, height)
                resized = image.resize((max(1, int(width * scale)),
                                        max(1, int(height * scale))))
                image.close()
                image = resized
            image.save(image_path)
            print(f"第 {page} 页已保存为 {image_path}（尺寸：{image.size}）")
        finally:
            image.close()

    print(f"已将 {page_count} 页中的 {len(paths)} 页转换为 PNG 图片"
          f"（源页码 {first_page}-{last_page}）")
    return paths


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("input_pdf")
    parser.add_argument("output_directory")
    parser.add_argument("--first-page", type=int, default=1)
    parser.add_argument("--last-page", type=int)
    parser.add_argument("--dpi", type=int, default=200)
    parser.add_argument("--max-dim", type=int, default=1000)
    parser.add_argument("--timeout", type=int, default=120, help="每次 Poppler 操作的超时秒数")
    parser.add_argument("--overwrite", action="store_true")
    args = parser.parse_args()
    try:
        convert(args.input_pdf, args.output_directory, args.max_dim,
                first_page=args.first_page, last_page=args.last_page,
                dpi=args.dpi, timeout=args.timeout, overwrite=args.overwrite)
    except (OSError, ValueError, RuntimeError) as exc:
        parser.exit(1, f"错误：{exc}\n")
