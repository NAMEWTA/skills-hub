# 运行环境与依赖

Skills Hub 只复制技能文件。部署时另行准备依赖，处理文件时使用宿主提供的终端。示例采用 Bash 和 Python 3.10+。从目标项目根目录执行，按任务设置新的交付目录和实际输入路径。

```bash
export WEKNORA_SKILL_DIR="$PWD/.agents/skills/offices-pdf"
export WEKNORA_SKILL_OUTPUT_DIR="$PWD/output/pdf-001"
export PATH="$WEKNORA_SKILL_DIR/.venv/bin:$PATH"
```

若宿主已提供这些路径，核对后沿用。切换技能时重新设置路径。Windows 原生虚拟环境使用 `.venv/Scripts/python.exe`，依赖 Bash 和 Unix 路径的工具请在相应环境中运行。

## 路径与执行

- `WEKNORA_SKILL_DIR` 是已安装技能根目录；Python 使用其中 `.venv/bin/python`，Node 依赖位于其中 `node_modules`。
- `WEKNORA_SKILL_OUTPUT_DIR` 是本次任务的交付目录。输入优先采用附件工具返回的真实路径；只有运行器实际提供时才使用 `WEKNORA_SESSION_INPUT_DIR`。
- 会话历史输入按运行器提供的 `WEKNORA_SKILL_HISTORY_ROOT` 访问，不猜测目录；不同类别的安装包互相独立。
- 中间文件写入本任务临时目录。保留原件，只清理本次创建的临时文件，最终文件写入交付目录。

```bash
PYTHON="$WEKNORA_SKILL_DIR/.venv/bin/python"
mkdir -p "$WEKNORA_SKILL_OUTPUT_DIR"
"$PYTHON" "$WEKNORA_SKILL_DIR/scripts/page_ops.py" --help
bash "$WEKNORA_SKILL_DIR/scripts/design/make.sh" check
```

## 安装阶段准备

Python 3.10 及以上；Node 版本遵循根 `package.json` 的 `engines`。统一安装根 `requirements.txt` 和 `package.json`，不要依赖其他包的环境。

| 依赖 | 使用场景 |
|---|---|
| `pypdf[crypto]` | 页面、表单、合并、密码保护 |
| `pdfplumber`、`pandas`、`openpyxl` | 文字与表格提取、导出表格 |
| `pdf2image`、Pillow、Poppler | 逐页渲染、裁图、坐标验证 |
| `reportlab`、`matplotlib`、`numpy` | 正文、图表、公式、流程图 |
| `pypdfium2` | PDFium 渲染与文字读取 |
| `pytesseract`、Tesseract 及语言数据 | 简单扫描文字读取；完整识别可按需交给已安装的 `offices-ocr` |
| `pdf-lib`、`pdfjs-dist` | JavaScript 创建、修改和浏览器渲染 |
| Playwright、匹配版本的 Chromium、浏览器系统库 | HTML 封面转 PDF |
| `qpdf`、`pdftk`、ImageMagick | 可选高级处理工具；仅使用已安装的工具 |

部署验收须运行 `pdftoppm -v`、真实 PDF 渲染和 `make.sh check`。`check` 只读，`fix` 只提示部署准备事项并失败退出。用户任务期间禁止 `pip install`、`npm install`、浏览器下载或字体网络安装。

默认使用 Playwright 管理的浏览器路径，可由 `PLAYWRIGHT_BROWSERS_PATH` 指定安装位置。部署选择系统已有的 Chromium 时，显式设置 `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH` 为经过验证的可执行文件绝对路径；脚本不会搜索全局浏览器或自动下载。

## 中文字体与离线环境

封面支持 Google Fonts 导入能力；标题或作者含中文时，参数生成器默认切换到本地中文字体并关闭在线导入。其他离线场景也要将 `tokens.json` 的 `gfonts_import` 设为空，并把 `font_display`、`font_body` 指向预装字体，例如 `Noto Serif CJK SC`、`Noto Sans CJK SC`。不允许将联网字体加载失败当作成功。

正文可通过 `font_paths` 提供 ReportLab 可加载的 TTF 字体，再设置 `font_display_rl`、`font_body_rl`、`font_body_b_rl`；字体名称必须与注册名一致。中文字体注册失败必须处理后再生成，不能默默使用 Helvetica 导致方框。示例与字体设置见[生成与重排](generation.md)。图表另外使用预装中文字体，不因正文正常就假设图表正常。

Tesseract 的简体、繁体、英文数据分别为 `chi_sim`、`chi_tra`、`eng`，部署时按业务需要准备。检查字体、字号、换行和特殊符号必须查看渲染图。

## 依赖缺失时

报告缺少的具体组件和受影响操作；保留已经验证的结果，不启动运行时安装、不把未运行的检查写成成功。只需拆分时不要求启动 Chromium，只需文字提取时不要求执行设计流程。
