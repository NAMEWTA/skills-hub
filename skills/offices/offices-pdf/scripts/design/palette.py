#!/usr/bin/env python3
"""根据文档元数据生成 tokens.json 设计参数。用法：python palette.py --title "年度报告" --type report --out tokens.json。封面与正文分别配置字体；离线环境使用已准备的本地字体。退出码：0 成功，1 参数错误，3 写入失败。"""

import argparse
import sys as _sys
from pathlib import Path as _Path
_sys.path.insert(0, str(_Path(__file__).resolve().parents[1]))
from _cli_zh import localize_argparse
localize_argparse(argparse)
import json
import re
import sys

# ── 配色库 ────────────────────────────────────────────────────────────
# 每项包括封面配色、封面模式与风格
PALETTES = {
    "report": {
        # 炭蓝灰底配柔和钢蓝强调色
        "cover_bg":   "#1B2A38",
        "accent":     "#3B6D8A",
        "accent_lt":  "#E6EFF5",
        "text_light": "#EDE9E2",
        "page_bg":    "#FAFAF8",
        "dark":       "#1A1E24",
        "body_text":  "#2C2C30",
        "muted":      "#7A7A84",
        "cover_pattern": "fullbleed",
        "mood": "authoritative",
    },
    "proposal": {
        # 深炭灰底配灰蓝强调色
        "cover_bg":   "#22272E",
        "accent":     "#4E6070",
        "accent_lt":  "#EAECEE",
        "text_light": "#EDE9E2",
        "page_bg":    "#FAFAF7",
        "dark":       "#18191E",
        "body_text":  "#28282E",
        "muted":      "#7A7870",
        "cover_pattern": "split",
        "mood": "confident",
    },
    "resume": {
        # 白底配深蓝强调色
        "cover_bg":   "#FFFFFF",
        "accent":     "#1C3557",
        "accent_lt":  "#E8EEF5",
        "text_light": "#FFFFFF",
        "page_bg":    "#FFFFFF",
        "dark":       "#111111",
        "body_text":  "#222222",
        "muted":      "#888888",
        "cover_pattern": "typographic",
        "mood": "clean",
    },
    "portfolio": {
        # 近黑底配冷灰强调色
        "cover_bg":   "#191C20",
        "accent":     "#6A7A88",
        "accent_lt":  "#EAECEE",
        "text_light": "#EDE9E4",
        "page_bg":    "#F8F8F8",
        "dark":       "#18191E",
        "body_text":  "#28282E",
        "muted":      "#8A8A96",
        "cover_pattern": "atmospheric",
        "mood": "expressive",
    },
    "academic": {
        # 暖白底配学术深蓝
        "cover_bg":   "#F5F4F0",
        "accent":     "#2A436A",
        "accent_lt":  "#E6EBF4",
        "text_light": "#FFFFFF",
        "page_bg":    "#F5F4F0",
        "dark":       "#1A1A28",
        "body_text":  "#1E1E2A",
        "muted":      "#686877",
        "cover_pattern": "typographic",
        "mood": "scholarly",
    },
    "general": {
        # 深灰底配柔和钢色
        "cover_bg":   "#1F2329",
        "accent":     "#4A6070",
        "accent_lt":  "#E6EAEC",
        "text_light": "#EEEBE5",
        "page_bg":    "#F8F6F2",
        "dark":       "#1A1A1A",
        "body_text":  "#2C2C2C",
        "muted":      "#888888",
        "cover_pattern": "fullbleed",
        "mood": "neutral",
    },
    # ── 扩展类型分别采用不同封面模式 ─────────────────
    "minimal": {
        # 暖白底配中性深灰
        "cover_bg":   "#F7F6F4",
        "accent":     "#4A4A4A",
        "accent_lt":  "#EBEBEA",
        "text_light": "#F7F6F4",
        "page_bg":    "#F7F6F4",
        "dark":       "#111111",
        "body_text":  "#222222",
        "muted":      "#999999",
        "cover_pattern": "minimal",
        "mood": "restrained",
    },
    "stripe": {
        # 近黑底配炭灰强调色
        "cover_bg":   "#1E222A",
        "accent":     "#4A5568",
        "accent_lt":  "#EAECEE",
        "text_light": "#FFFFFF",
        "page_bg":    "#F8F8F7",
        "dark":       "#0E1117",
        "body_text":  "#262630",
        "muted":      "#888898",
        "cover_pattern": "stripe",
        "mood": "bold",
    },
    "diagonal": {
        # 深蓝底配灰蓝强调色
        "cover_bg":   "#1A2535",
        "accent":     "#3D5A72",
        "accent_lt":  "#E4EBF0",
        "text_light": "#EEF0F5",
        "page_bg":    "#F8FAFC",
        "dark":       "#0F1A2A",
        "body_text":  "#1E2C3A",
        "muted":      "#7A8A96",
        "cover_pattern": "diagonal",
        "mood": "dynamic",
    },
    "frame": {
        # 暖纸色底配深棕强调色
        "cover_bg":   "#F5F2EC",
        "accent":     "#5C4A38",
        "accent_lt":  "#EAE5DE",
        "text_light": "#F5F2EC",
        "page_bg":    "#F5F2EC",
        "dark":       "#2A1E14",
        "body_text":  "#2C2018",
        "muted":      "#9A8A78",
        "cover_pattern": "frame",
        "mood": "classical",
    },
    "editorial": {
        # 白底配深酒红强调色
        "cover_bg":   "#FFFFFF",
        "accent":     "#7A2B36",
        "accent_lt":  "#EEE4E5",
        "text_light": "#FFFFFF",
        "page_bg":    "#FFFFFF",
        "dark":       "#0A0A0A",
        "body_text":  "#1A1A1A",
        "muted":      "#777777",
        "cover_pattern": "editorial",
        "mood": "editorial",
    },
    # ── 第二版扩展封面 ────────────────────────────────────────────────────────
    "magazine": {
        # 暖亚麻色底配深蓝强调色
        "cover_bg":   "#F0EEE9",
        "accent":     "#1C3557",
        "accent_lt":  "#E4EBF3",
        "text_light": "#FFFFFF",
        "page_bg":    "#F0EEE9",
        "dark":       "#0D1A2B",
        "body_text":  "#2A2A2A",
        "muted":      "#888888",
        "cover_pattern": "magazine",
        "mood": "magazine",
    },
    "darkroom": {
        # 深蓝底配柔和钢蓝强调色
        "cover_bg":   "#151C27",
        "accent":     "#3D5A7A",
        "accent_lt":  "#E2EBF2",
        "text_light": "#EDE9E2",
        "page_bg":    "#F7F7F5",
        "dark":       "#0A1018",
        "body_text":  "#2C2C2C",
        "muted":      "#8A9AB0",
        "cover_pattern": "darkroom",
        "mood": "darkroom",
    },
    "terminal": {
        # 近黑底配森林绿强调色
        "cover_bg":   "#0D1117",
        "accent":     "#3D7A5C",
        "accent_lt":  "#E2EEE8",
        "text_light": "#E6EDF3",
        "page_bg":    "#F8F8F6",
        "dark":       "#010409",
        "body_text":  "#2C2C2C",
        "muted":      "#5A7A6A",
        "cover_pattern": "terminal",
        "mood": "terminal",
    },
    "poster": {
        # 白底配近黑侧栏
        "cover_bg":   "#FFFFFF",
        "accent":     "#0A0A0A",
        "accent_lt":  "#EBEBEA",
        "text_light": "#FFFFFF",
        "page_bg":    "#FFFFFF",
        "dark":       "#0A0A0A",
        "body_text":  "#1A1A1A",
        "muted":      "#888888",
        "cover_pattern": "poster",
        "mood": "poster",
    },
}

# ── 字体配对：封面使用 CSS 名称，正文使用 ReportLab 注册名 ─────────────
# 封面可通过 @import 使用在线字体；离线部署改用本地字体
# 正文通过 ReportLab 注册与使用字体
FONT_PAIRS = {
    "authoritative": {
        "display_css":  "Playfair Display",
        "body_css":     "IBM Plex Sans",
        "gfonts_import": "https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700;900&family=IBM+Plex+Sans:ital,wght@0,400;0,600;1,400&display=swap",
        "display_rl":   "Times-Bold",
        "body_rl":      "Helvetica",
        "body_b_rl":    "Helvetica-Bold",
    },
    "confident": {
        "display_css":  "Syne",
        "body_css":     "Nunito Sans",
        "gfonts_import": "https://fonts.googleapis.com/css2?family=Syne:wght@600;800&family=Nunito+Sans:wght@400;600;700&display=swap",
        "display_rl":   "Times-Bold",
        "body_rl":      "Helvetica",
        "body_b_rl":    "Helvetica-Bold",
    },
    "clean": {
        "display_css":  "DM Serif Display",
        "body_css":     "DM Sans",
        "gfonts_import": "https://fonts.googleapis.com/css2?family=DM+Serif+Display&family=DM+Sans:wght@300;400;500&display=swap",
        "display_rl":   "Times-Bold",
        "body_rl":      "Helvetica",
        "body_b_rl":    "Helvetica-Bold",
    },
    "expressive": {
        "display_css":  "Fraunces",
        "body_css":     "Inter",
        "gfonts_import": "https://fonts.googleapis.com/css2?family=Fraunces:ital,wght@0,700;0,900;1,900&family=Inter:wght@300;400;500&display=swap",
        "display_rl":   "Times-Bold",
        "body_rl":      "Helvetica",
        "body_b_rl":    "Helvetica-Bold",
    },
    "scholarly": {
        "display_css":  "EB Garamond",
        "body_css":     "Source Sans 3",
        "gfonts_import": "https://fonts.googleapis.com/css2?family=EB+Garamond:ital,wght@0,400;0,700;1,400&family=Source+Sans+3:wght@400;600&display=swap",
        "display_rl":   "Times-Bold",
        "body_rl":      "Helvetica",
        "body_b_rl":    "Helvetica-Bold",
    },
    "neutral": {
        "display_css":  "Outfit",
        "body_css":     "Outfit",
        "gfonts_import": "https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;700;900&display=swap",
        "display_rl":   "Times-Bold",
        "body_rl":      "Helvetica",
        "body_b_rl":    "Helvetica-Bold",
    },
    "restrained": {
        "display_css":  "Cormorant Garamond",
        "body_css":     "Jost",
        "gfonts_import": "https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,600;1,300&family=Jost:wght@300;400;500&display=swap",
        "display_rl":   "Times-Bold",
        "body_rl":      "Helvetica",
        "body_b_rl":    "Helvetica-Bold",
    },
    "bold": {
        "display_css":  "Barlow Condensed",
        "body_css":     "Barlow",
        "gfonts_import": "https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@700;900&family=Barlow:wght@400;500;600&display=swap",
        "display_rl":   "Times-Bold",
        "body_rl":      "Helvetica",
        "body_b_rl":    "Helvetica-Bold",
    },
    "dynamic": {
        "display_css":  "Montserrat",
        "body_css":     "Montserrat",
        "gfonts_import": "https://fonts.googleapis.com/css2?family=Montserrat:ital,wght@0,300;0,700;0,900;1,400&display=swap",
        "display_rl":   "Times-Bold",
        "body_rl":      "Helvetica",
        "body_b_rl":    "Helvetica-Bold",
    },
    "classical": {
        "display_css":  "Cormorant",
        "body_css":     "Crimson Pro",
        "gfonts_import": "https://fonts.googleapis.com/css2?family=Cormorant:ital,wght@0,400;0,700;1,400&family=Crimson+Pro:wght@400;600&display=swap",
        "display_rl":   "Times-Bold",
        "body_rl":      "Helvetica",
        "body_b_rl":    "Helvetica-Bold",
    },
    "editorial": {
        "display_css":  "Bebas Neue",
        "body_css":     "Libre Franklin",
        "gfonts_import": (
            "https://fonts.googleapis.com/css2?family=Bebas+Neue"
            "&family=Libre+Franklin:ital,wght@0,400;0,700;1,400&display=swap"
        ),
        "display_rl":   "Times-Bold",
        "body_rl":      "Helvetica",
        "body_b_rl":    "Helvetica-Bold",
    },
    # ── 第二版扩展风格 ───────────────────────────────────────────────────────────
    "magazine": {
        "display_css":  "Playfair Display",
        "body_css":     "EB Garamond",
        "gfonts_import": (
            "https://fonts.googleapis.com/css2?family=Playfair+Display"
            ":ital,wght@0,700;0,900;1,700"
            "&family=EB+Garamond:ital,wght@0,400;0,600;1,400&display=swap"
        ),
        "display_rl":   "Times-Bold",
        "body_rl":      "Helvetica",
        "body_b_rl":    "Helvetica-Bold",
    },
    "darkroom": {
        "display_css":  "Playfair Display",
        "body_css":     "EB Garamond",
        "gfonts_import": (
            "https://fonts.googleapis.com/css2?family=Playfair+Display"
            ":ital,wght@0,700;0,900;1,700"
            "&family=EB+Garamond:ital,wght@0,400;0,600;1,400&display=swap"
        ),
        "display_rl":   "Times-Bold",
        "body_rl":      "Helvetica",
        "body_b_rl":    "Helvetica-Bold",
    },
    "terminal": {
        "display_css":  "Space Mono",
        "body_css":     "Space Mono",
        "gfonts_import": (
            "https://fonts.googleapis.com/css2?family=Space+Mono"
            ":ital,wght@0,400;0,700;1,400&display=swap"
        ),
        "display_rl":   "Courier-Bold",
        "body_rl":      "Courier",
        "body_b_rl":    "Courier-Bold",
    },
    "poster": {
        "display_css":  "Barlow Condensed",
        "body_css":     "Courier Prime",
        "gfonts_import": (
            "https://fonts.googleapis.com/css2?family=Barlow+Condensed"
            ":wght@700;900"
            "&family=Courier+Prime:ital,wght@0,400;0,700;1,400&display=swap"
        ),
        "display_rl":   "Times-Bold",
        "body_rl":      "Courier",
        "body_b_rl":    "Courier-Bold",
    },
}

SYSTEM_FALLBACK = {
    "display_css":  "Georgia",
    "body_css":     "Arial",
    "gfonts_import": "",
    "display_rl":   "Times-Bold",
    "body_rl":      "Helvetica",
    "body_b_rl":    "Helvetica-Bold",
}


# ── 颜色辅助函数 ──────────────────────────────────────────────────────────────
def _hex_to_rgb(h: str) -> tuple:
    h = h.lstrip("#")
    return int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16)


def _lighten(hex_color: str, factor: float = 0.09) -> str:
    """将颜色与白色混合；factor 为原色权重，0 为纯白，1 为原色。"""
    r, g, b = _hex_to_rgb(hex_color)
    return "#{:02X}{:02X}{:02X}".format(
        round(r * factor + 255 * (1 - factor)),
        round(g * factor + 255 * (1 - factor)),
        round(b * factor + 255 * (1 - factor)),
    )


# ── 组装设计参数 ─────────────────────────────────────────────────────────────
def build_tokens(
    title: str,
    doc_type: str,
    author: str = "",
    date: str = "",
    accent_override: str = "",
    cover_bg_override: str = "",
) -> dict:
    palette   = PALETTES.get(doc_type, PALETTES["general"]).copy()
    mood      = palette["mood"]
    font_pair = FONT_PAIRS.get(mood, SYSTEM_FALLBACK)

    # 组装参数前应用调用者提供的覆盖值
    if accent_override:
        palette["accent"]    = accent_override
        palette["accent_lt"] = _lighten(accent_override, 0.09)
    if cover_bg_override:
        palette["cover_bg"] = cover_bg_override

    tokens = {
        # 文档标识
        "title":    title,
        "author":   author,
        "date":     date,
        "doc_type": doc_type,

        # 配色
        "cover_bg":      palette["cover_bg"],
        "accent":        palette["accent"],
        "accent_lt":     palette["accent_lt"],
        "text_light":    palette["text_light"],
        "page_bg":       palette["page_bg"],
        "dark":          palette["dark"],
        "body_text":     palette["body_text"],
        "muted":         palette["muted"],
        "cover_pattern": palette["cover_pattern"],
        "mood":          mood,

        # 封面字体 CSS 名称及可选导入地址
        "font_display":     font_pair["display_css"],
        "font_body":        font_pair["body_css"],
        "gfonts_import":    font_pair["gfonts_import"],

        # 正文 ReportLab 字体名称
        "font_display_rl":  font_pair["display_rl"],
        "font_body_rl":     font_pair["body_rl"],
        "font_body_b_rl":   font_pair["body_b_rl"],

        # 保留旧接口字段，font_paths 用于自定义字体
        "font_heading":  font_pair["display_rl"],
        "font_body_b":   font_pair["body_b_rl"],
        "font_paths":    {},

        # 字号梯度，单位为点
        "size_display": 54,
        "size_h1":      22,
        "size_h2":      15,
        "size_h3":      11.5,
        "size_body":    10.5,
        "size_caption": 8.5,
        "size_meta":    8,

        # 版式尺寸，单位为点，1 厘米约为 28.35 点
        "margin_left":   79,   # 2.8cm
        "margin_right":  79,
        "margin_top":    79,
        "margin_bottom": 71,   # 2.5cm
        "section_gap":   26,
        "para_gap":      8,
        "line_gap":      17,
    }
    if re.search(r"[\u3400-\u9fff\uf900-\ufaff]", title + author):
        # 中文元数据默认使用预装中文字体，避免无效的在线西文字体导入。
        tokens.update({
            "font_display": "Noto Serif CJK SC",
            "font_body": "Noto Sans CJK SC",
            "gfonts_import": "",
            "font_display_rl": "STSong-Light",
            "font_body_rl": "STSong-Light",
            "font_body_b_rl": "STSong-Light",
            "font_heading": "STSong-Light",
            "font_body_b": "STSong-Light",
        })
    return tokens


# ── 命令行入口 ───────────────────────────────────────────────────────────────────────
def main():
    parser = argparse.ArgumentParser(description="根据文档元数据生成设计参数")
    parser.add_argument("--title",  default="未命名文档")
    parser.add_argument("--type",   default="general",
                        choices=list(PALETTES.keys()),
                        help="文档类型：" + ", ".join(PALETTES.keys()))
    parser.add_argument("--author", default="")
    parser.add_argument("--date",   default="")
    parser.add_argument("--meta",     help="包含 title/type/author/date 字段的 JSON 文件")
    parser.add_argument("--accent",   default="",
                        help="覆盖强调色，使用十六进制值，例如 #2D6A8F。"
                             "accent_lt 自动向白色混合生成。")
    parser.add_argument("--cover-bg", default="",
                        help="覆盖封面背景色，使用十六进制值。")
    parser.add_argument("--out",    default="tokens.json")
    args = parser.parse_args()

    if args.meta:
        try:
            with open(args.meta) as f:
                meta = json.load(f)
            args.title  = meta.get("title",  args.title)
            args.type   = meta.get("type",   args.type)
            args.author = meta.get("author", args.author)
            args.date   = meta.get("date",   args.date)
        except Exception as e:
            print(json.dumps({"status": "error", "error": f"执行失败：{e}"}, ensure_ascii=False), file=sys.stderr)
            sys.exit(1)

    tokens = build_tokens(
        args.title, args.type, args.author, args.date,
        accent_override=args.accent,
        cover_bg_override=getattr(args, "cover_bg", ""),
    )

    try:
        with open(args.out, "w") as f:
            json.dump(tokens, f, indent=2, ensure_ascii=False)
    except Exception as e:
        print(json.dumps({"status": "error", "error": f"执行失败：{e}"}, ensure_ascii=False), file=sys.stderr)
        sys.exit(3)

    print(json.dumps({
        "status":  "ok",
        "out":     args.out,
        "mood":    tokens["mood"],
        "pattern": tokens["cover_pattern"],
        "fonts":   f'{tokens["font_display"]} / {tokens["font_body"]}',
    }, ensure_ascii=False))


if __name__ == "__main__":
    main()
