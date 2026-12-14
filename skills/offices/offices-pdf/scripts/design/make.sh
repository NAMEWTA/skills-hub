#!/usr/bin/env bash
# PDF 设计生成与表单统一命令；用法：bash make.sh <命令> [参数]。
# check 只读检查依赖，fix 仅报告部署要求，run 生成文档，fill 填写表单，
# reformat 解析并重排原文，demo 生成中文能力示例。
# 返回码：0 成功，1 参数错误，2 依赖缺失，3 执行失败，4 表单校验失败。

set -euo pipefail
SCRIPTS="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
# 使用安装器为本技能准备的独立环境。
SKILL_ROOT="${WEKNORA_SKILL_DIR:-$(cd "$SCRIPTS/../.." && pwd)}"
PY="$SKILL_ROOT/.venv/bin/python"
NODE="node"

# ── 颜色提示辅助函数 ─────────────────────────────────────────────────────────────
red()    { printf '\033[0;31m%s\033[0m\n' "$*"; }
green()  { printf '\033[0;32m%s\033[0m\n' "$*"; }
yellow() { printf '\033[0;33m%s\033[0m\n' "$*"; }
bold()   { printf '\033[1m%s\033[0m\n' "$*"; }

# ── 依赖检查 ──────────────────────────────────────────────────────────────────────
cmd_check() {
  local ok=true
  bold "正在检查依赖……"

  # Python
  if command -v "$PY" &>/dev/null; then
    green "  ✓ python3 $("$PY" --version 2>&1 | awk '{print $2}')"
  else
    red   "  ✗ 未找到本技能 .venv 中的 Python"
    ok=false
  fi

  # reportlab
  if "$PY" -c "import reportlab" 2>/dev/null; then
    green "  ✓ reportlab"
  else
    yellow "  ⚠ 未安装 reportlab，请在部署阶段准备 requirements.txt"
    ok=false
  fi

  # pypdf
  if "$PY" -c "import pypdf" 2>/dev/null; then
    green "  ✓ pypdf"
  else
    yellow "  ⚠ 未安装 pypdf，请在部署阶段准备 requirements.txt"
    ok=false
  fi

  # Node.js
  if command -v node &>/dev/null; then
    green "  ✓ node $(node --version)"
  else
    red   "  ✗ 未找到 Node，无法渲染封面"
    ok=false
  fi

  # Playwright
  if node -e "const {chromium}=require(require.resolve('playwright', {paths:[process.argv[1]]})); const executable=process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH || chromium.executablePath(); (async()=>{if(!require('fs').existsSync(executable)) process.exit(1); const browser=await chromium.launch({executablePath:executable,timeout:10000}); await browser.close();})().catch(()=>process.exit(1));" "$SKILL_ROOT" 2>/dev/null; then
    green "  ✓ playwright"
  else
    yellow "  ⚠ Playwright 或 Chromium 不可用，请在部署阶段准备依赖、浏览器及系统库"
    ok=false
  fi

  # matplotlib 用于公式、图表和流程图，缺少时需修复后交付
  if "$PY" -c "import matplotlib" 2>/dev/null; then
    green "  ✓ matplotlib（公式、图表与流程图可用）"
  else
    yellow "  ⚠ 未安装 matplotlib，公式、图表与流程图将降级；请在部署阶段准备 requirements.txt"
  fi

  if $ok; then
    green "\n依赖检查通过。"
    exit 0
  else
    yellow "\n部分依赖缺失，请在部署阶段准备 requirements.txt、package.json 和 Chromium。"
    exit 2
  fi
}

# ── 部署说明 ────────────────────────────────────────────────────────────────────────
cmd_fix() {
  # 会话任务不能修改宿主依赖。
  red "用户任务期间禁止安装依赖。"
  echo "请在部署镜像中根据 requirements.txt 准备本技能 .venv，"
  echo "并准备 package.json 中的 Node 依赖及 Playwright Chromium。"
  exit 2
}

# ── 生成文档 ────────────────────────────────────────────────────────────────────────
cmd_run() {
  local title="未命名文档"
  local type="general"
  local author=""
  local date=""
  local subtitle=""
  local abstract=""
  local cover_image=""
  local accent=""
  local cover_bg=""
  local content_file=""
  local out="${WEKNORA_SKILL_OUTPUT_DIR:-.}/output.pdf"
  local workdir
  workdir="$(mktemp -d)"

  # 解析参数
  while [[ $# -gt 0 ]]; do
    case "$1" in
      --title)        title="$2";        shift 2 ;;
      --type)         type="$2";         shift 2 ;;
      --author)       author="$2";       shift 2 ;;
      --date)         date="$2";         shift 2 ;;
      --subtitle)     subtitle="$2";     shift 2 ;;
      --abstract)     abstract="$2";     shift 2 ;;
      --cover-image)  cover_image="$2";  shift 2 ;;
      --accent)       accent="$2";       shift 2 ;;
      --cover-bg)     cover_bg="$2";     shift 2 ;;
      --content)      content_file="$2"; shift 2 ;;
      --out)          out="$2";          shift 2 ;;
      *) echo "未知选项： $1"; exit 1 ;;
    esac
  done

  bold "正在生成： $title"
  echo "  类型： $type"
  echo "  输出： $out"

  # 第1步：设计参数
  echo ""
  bold "第1/4步：生成设计参数……"
  local accent_args=()
  [[ -n "$accent"   ]] && accent_args+=(--accent   "$accent")
  [[ -n "$cover_bg" ]] && accent_args+=(--cover-bg "$cover_bg")
  "$PY" "$SCRIPTS/palette.py" \
    --title "$title" --type "$type" \
    --author "$author" --date "$date" \
    --out "$workdir/tokens.json" \
    "${accent_args[@]+"${accent_args[@]}"}"

  # 将可选封面字段写入设计参数
  if [[ -n "$abstract" || -n "$cover_image" ]]; then
    PDF_ABSTRACT="$abstract" PDF_COVER_IMAGE="$cover_image" PDF_TOKENS="$workdir/tokens.json" \
    "$PY" - <<'PYEOF'
import json, os
with open(os.environ["PDF_TOKENS"]) as f:
    t = json.load(f)
abstract = os.environ.get("PDF_ABSTRACT", "")
cover_image = os.environ.get("PDF_COVER_IMAGE", "")
if abstract:
    t["abstract"] = abstract
if cover_image:
    t["cover_image"] = cover_image
with open(os.environ["PDF_TOKENS"], "w") as f:
    json.dump(t, f, indent=2)
PYEOF
  fi

  cat "$workdir/tokens.json" | "$PY" -c "
import json,sys
t=json.load(sys.stdin)
print(f'  风格： {t[\"mood\"]}')
print(f'  模式： {t[\"cover_pattern\"]}')
print(f'  字体： {t[\"font_display\"]} / {t[\"font_body\"]}')"

  # 第2步：生成封面 HTML 并渲染
  echo ""
  bold "第2/4步：渲染封面……"
  local subtitle_args=()
  [[ -n "$subtitle" ]] && subtitle_args=(--subtitle "$subtitle")
  "$PY" "$SCRIPTS/cover.py" \
    --tokens "$workdir/tokens.json" \
    --out "$workdir/cover.html" \
    "${subtitle_args[@]+"${subtitle_args[@]}"}"

  $NODE "$SCRIPTS/render_cover.js" \
    --input "$workdir/cover.html" \
    --out   "$workdir/cover.pdf"
  green "  ✓ 封面渲染完成"

  # 第3步：正文
  echo ""
  bold "第3/4步：渲染正文……"
  if [[ -z "$content_file" ]]; then
    # 生成最小占位正文，正式交付必须替换
    cat > "$workdir/content.json" <<'JSON'
[
  {"type":"h1",   "text":"文档正文"},
  {"type":"body", "text":"请通过 --content 参数提供完整 content.json 文件，替换本示例正文。"},
  {"type":"body", "text":"支持的内容块与字段见 references/content-schema.md。正式交付前必须替换所有占位文字。"}
]
JSON
    content_file="$workdir/content.json"
    yellow "  未提供内容文件，当前使用占位正文，不能作为正式文档交付。"
  fi

  "$PY" "$SCRIPTS/render_body.py" \
    --tokens  "$workdir/tokens.json" \
    --content "$content_file" \
    --out     "$workdir/body.pdf"
  green "  ✓ 正文渲染完成"

  # 第4步：合并
  echo ""
  bold "第4/4步：合并并执行基础检查……"
  "$PY" "$SCRIPTS/merge.py" \
    --cover "$workdir/cover.pdf" \
    --body  "$workdir/body.pdf" \
    --out   "$out" \
    --title "$title"

  # 清理本次临时文件
  rm -rf "$workdir"
}

# ── 填写表单 ──────────────────────────────────────────────────────────────────────
cmd_fill() {
  local input="" out="" values="" data_file="" inspect_only=false

  while [[ $# -gt 0 ]]; do
    case "$1" in
      --input)   input="$2";     shift 2 ;;
      --out)     out="$2";       shift 2 ;;
      --values)  values="$2";    shift 2 ;;
      --data)    data_file="$2"; shift 2 ;;
      --inspect) inspect_only=true; shift ;;
      *) echo "未知选项： $1"; exit 1 ;;
    esac
  done

  if [[ -z "$input" ]]; then
    echo "用法：make.sh fill --input form.pdf [--out filled.pdf] [--values '{...}'] [--data values.json] [--inspect]"
    exit 1
  fi

  if $inspect_only || [[ -z "$out" && -z "$values" && -z "$data_file" ]]; then
    bold "正在检查表单字段： $input"
    "$PY" "$SCRIPTS/fill_inspect.py" --input "$input"
    return
  fi

  bold "正在填写表单： $input → $out"

  # 使用数组保留含空格的 JSON 和路径参数。
  local val_args=()
  if [[ -n "$values" ]];    then val_args=(--values "$values"); fi
  if [[ -n "$data_file" ]]; then val_args=(--data "$data_file"); fi

  "$PY" "$SCRIPTS/fill_write.py" --input "$input" --out "$out" "${val_args[@]}"
}

# ── 重排文档 ───────────────────────────────────────────────────────────────────
cmd_reformat() {
  local input="" title="重排文档" type="general"
  local author="" date="" out="${WEKNORA_SKILL_OUTPUT_DIR:-.}/output.pdf" subtitle=""
  local tmpdir
  tmpdir="$(mktemp -d)"

  while [[ $# -gt 0 ]]; do
    case "$1" in
      --input)    input="$2";    shift 2 ;;
      --title)    title="$2";    shift 2 ;;
      --type)     type="$2";     shift 2 ;;
      --author)   author="$2";   shift 2 ;;
      --date)     date="$2";     shift 2 ;;
      --subtitle) subtitle="$2"; shift 2 ;;
      --out)      out="$2";      shift 2 ;;
      *) echo "未知选项： $1"; exit 1 ;;
    esac
  done

  if [[ -z "$input" ]]; then
    echo "用法：make.sh reformat --input source.md --title T --type TYPE --out output.pdf"
    exit 1
  fi

  bold "正在解析： $input"
  "$PY" "$SCRIPTS/reformat_parse.py" --input "$input" --out "$tmpdir/content.json"
  green "  ✓ 已解析为 content.json"

  bold "正在应用设计并生成 PDF……"
  local sub_args=()
  [[ -n "$subtitle" ]] && sub_args=(--subtitle "$subtitle")

  cmd_run \
    --title "$title" --type "$type" \
    --author "$author" --date "$date" \
    --content "$tmpdir/content.json" \
    --out "$out" \
    "${sub_args[@]+"${sub_args[@]}"}"

  rm -rf "$tmpdir"
}

# ── 能力示例 ──────────────────────────────────────────────────────────────────────
cmd_demo() {
  local tmpdir
  tmpdir="$(mktemp -d)"

  cat > "$tmpdir/content.json" <<'JSON'
[
  {
    "type": "h1",
    "text": "文档处理能力示例"
  },
  {
    "type": "body",
    "text": "本示例展示统一 PDF 技能的设计参数、分页、图表、公式、流程图和参考文献能力。"
  },
  {
    "type": "callout",
    "text": "封面与正文共享设计参数；正式交付前逐页检查中文字体和版式。"
  },
  {
    "type": "h2",
    "text": "生成步骤"
  },
  {
    "type": "numbered",
    "text": "根据内容确定配色、字体和封面模式。"
  },
  {
    "type": "numbered",
    "text": "生成封面与正文，合并后检查完整性。"
  },
  {
    "type": "h3",
    "text": "内容核对"
  },
  {
    "type": "bullet",
    "text": "核对页数、标题、图表与引用。"
  },
  {
    "type": "table",
    "headers": [
      "模式",
      "适用内容",
      "特点"
    ],
    "rows": [
      [
        "fullbleed",
        "报告",
        "深色满版与点阵"
      ],
      [
        "split",
        "提案",
        "左右分区"
      ],
      [
        "typographic",
        "简历或学术",
        "大标题与浅底"
      ],
      [
        "magazine",
        "出版物",
        "居中主图与摘要"
      ],
      [
        "terminal",
        "技术报告",
        "网格与状态栏"
      ]
    ]
  },
  {
    "type": "h1",
    "text": "数据可视化"
  },
  {
    "type": "chart",
    "chart_type": "bar",
    "title": "季度处理量",
    "labels": [
      "第一季",
      "第二季",
      "第三季",
      "第四季"
    ],
    "datasets": [
      {
        "label": "自动处理",
        "values": [
          120,
          145,
          132,
          178
        ]
      },
      {
        "label": "人工复核",
        "values": [
          95,
          108,
          99,
          122
        ]
      }
    ],
    "y_label": "份",
    "caption": "季度文档处理与复核数量"
  },
  {
    "type": "chart",
    "chart_type": "pie",
    "labels": [
      "合同",
      "报告",
      "表格",
      "其他"
    ],
    "datasets": [
      {
        "values": [
          42,
          28,
          18,
          12
        ]
      }
    ],
    "caption": "文档类型分布"
  },
  {
    "type": "pagebreak"
  },
  {
    "type": "h1",
    "text": "数学公式"
  },
  {
    "type": "math",
    "text": "E = mc^2",
    "label": "(1)"
  },
  {
    "type": "math",
    "text": "\\int_0^\\infty e^{-x^2}\\,dx = \\frac{\\sqrt{\\pi}}{2}",
    "label": "(2)"
  },
  {
    "type": "math",
    "text": "\\sum_{n=1}^{\\infty} \\frac{1}{n^2} = \\frac{\\pi^2}{6}",
    "caption": "无穷级数示例"
  },
  {
    "type": "h1",
    "text": "处理流程"
  },
  {
    "type": "flowchart",
    "nodes": [
      {
        "id": "s",
        "label": "开始",
        "shape": "oval"
      },
      {
        "id": "i",
        "label": "读取文件",
        "shape": "parallelogram"
      },
      {
        "id": "v",
        "label": "校验通过",
        "shape": "diamond"
      },
      {
        "id": "p",
        "label": "处理文档",
        "shape": "rect"
      },
      {
        "id": "e",
        "label": "完成",
        "shape": "oval"
      }
    ],
    "edges": [
      {
        "from": "s",
        "to": "i"
      },
      {
        "from": "i",
        "to": "v"
      },
      {
        "from": "v",
        "to": "p",
        "label": "是"
      },
      {
        "from": "v",
        "to": "i",
        "label": "否"
      },
      {
        "from": "p",
        "to": "e"
      }
    ],
    "caption": "读取、校验与处理流程"
  },
  {
    "type": "h2",
    "text": "代码示例"
  },
  {
    "type": "code",
    "language": "python",
    "text": "# 根据文档内容生成统一设计参数\ntokens = palette.build_tokens(\n    title=\"年度报告\",\n    doc_type=\"report\",\n    author=\"项目团队\",\n    date=\"2026年12月\",\n)"
  },
  {
    "type": "divider"
  },
  {
    "type": "caption",
    "text": "此文件为能力演示，数值均为示例。"
  },
  {
    "type": "spacer",
    "pt": 12
  },
  {
    "type": "bibliography",
    "title": "参考资料",
    "items": [
      {
        "id": "1",
        "text": "统一 PDF 技能：设计系统与内容块接口。"
      }
    ]
  }
]
JSON

  cmd_run \
    --title   "PDF 文档能力示例" \
    --type    "report" \
    --author  "项目文档团队" \
    --date    "$(date '+%Y年%m月')" \
    --subtitle "设计、图表、公式和流程图的统一生成" \
    --content "$tmpdir/content.json" \
    --out     "${WEKNORA_SKILL_OUTPUT_DIR:-.}/demo.pdf"

  rm -rf "$tmpdir"
}

# ── 命令分派 ───────────────────────────────────────────────────────────────────
main() {
  if [[ $# -lt 1 || "${1:-}" == "--help" || "${1:-}" == "-h" ]]; then
    bold "PDF 文档设计 — make.sh"
    echo ""
    echo "用法：bash make.sh <命令> [参数]"
    echo ""
    echo "命令："
    echo "  check                             检查全部依赖"
    echo "  fix                               报告部署依赖要求，不执行安装"
    echo "  run    --title T --type TYPE      生成：完整设计流程 → PDF"
    echo "         [--author A] [--date D] [--subtitle S]"
    echo "         [--abstract A] [--cover-image URL]"
    echo "         [--accent #HEX] [--cover-bg #HEX]"
    echo "         [--content content.json] [--out output.pdf]"
    echo "  fill   --input f.pdf              表单：检查或填写字段"
    echo "  reformat --input doc.md           重排：解析文档 → 应用设计 → PDF"
    echo "  demo                              生成包含多种内容块的中文示例 PDF"
    exit 0
  fi

  case "$1" in
    run|fill|reformat|demo)
      : "${WEKNORA_SKILL_OUTPUT_DIR:?请将 WEKNORA_SKILL_OUTPUT_DIR 设置为本次任务输出目录}"
      mkdir -p "$WEKNORA_SKILL_OUTPUT_DIR"
      ;;
  esac

  case "$1" in
    check)    cmd_check ;;
    fix)      cmd_fix   ;;
    run)      shift; cmd_run      "$@" ;;
    fill)     shift; cmd_fill     "$@" ;;
    reformat) shift; cmd_reformat "$@" ;;
    demo)     cmd_demo  ;;
    *)        echo "未知命令： $1"; exit 1 ;;
  esac
}

main "$@"
