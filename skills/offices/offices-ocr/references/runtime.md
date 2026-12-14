# 运行、安装与能力边界

Skills Hub 只复制技能文件。部署时另行准备依赖，处理文件时使用宿主提供的终端。示例采用 Bash 和 Python 3.10+。从目标项目根目录执行，按任务设置新的交付目录和实际输入路径。

```bash
export WEKNORA_SKILL_DIR="$PWD/.agents/skills/offices-ocr"
export WEKNORA_SKILL_OUTPUT_DIR="$PWD/output/ocr-001"
export PATH="$WEKNORA_SKILL_DIR/.venv/bin:$PATH"
```

若宿主已提供这些路径，核对后沿用。切换技能时重新设置路径。Windows 原生虚拟环境使用 `.venv/Scripts/python.exe`，依赖 Bash 和 Unix 路径的工具请在相应环境中运行。

## 运行目录

按实际输入和输出位置设置下列变量。

| 变量 | 用途 |
|---|---|
| `WEKNORA_SKILL_DIR` | 当前技能包、脚本、依赖与预置模型目录 |
| `WEKNORA_SESSION_INPUT_DIR` | 当前会话输入；优先使用附件工具返回的实际绝对路径 |
| `WEKNORA_SKILL_OUTPUT_DIR` | 当前执行产物；每次处理使用独立子目录 |
| `WEKNORA_SKILL_HISTORY_ROOT` | 历史技能产物根目录；仅在需要已有产物时读取 |

保留源文件；不要假设 `/mnt/` 等宿主路径。临时栅格图放临时目录，正式文字、
结构化结果、切块和页覆盖记录写入输出目录。技能打包目录本身不能作为处理结果目录。

## 部署配置

下列步骤仅由安装 Agent 或部署过程执行，文档处理阶段不得补装依赖或下载模型。
技能分别打包安装，不能假设其他技能目录的 Python 包或系统程序自动可见。

| 配置 | 必需条件 | 可承诺的能力 |
|---|---|---|
| 本地基础识别 | Python、Pillow、Tesseract；PDF 另需 Poppler；预装相应语言数据 | 图片和 PDF 逐页文字识别，不承诺结构化表格、公式或手写准确率 |
| 原生结构读取 | `docling-slim[format-pdf,cli]`；明确使用 `native` 流水线 | 读取 PDF 原有文字和图片，不运行 OCR、版面或表格模型 |
| 完整本地解析 | 根 `requirements.txt`、已下载的 Docling 模型、实际 OCR 引擎和语言资源 | 标准文档转换、已验收的 OCR、表格解析、结构化导出 |
| 语义切块 | 完整解析或 `feat-chunking`，匹配检索模型的本地分词器 | 按标题与词元边界切块并保留来源 |
| GLM 云识别 | `requests`、部署注入 `ZHIPU_API_KEY`，所选文件的既有授权 | 调用指定 GLM 服务；与本地模型无关 |
| Docling 远程服务 | `service-client`，已配置且获授权的服务端点 | 远程转换或切块；不代表本地模型就绪 |

根依赖文件融合了原 Docling 与 GLM 依赖，适合准备完整能力的安装流程：

```bash
# 仅安装阶段执行
python3 -m venv "$WEKNORA_SKILL_DIR/.venv"
"$WEKNORA_SKILL_DIR/.venv/bin/python" -m pip install -r "$WEKNORA_SKILL_DIR/requirements.txt"
"$WEKNORA_SKILL_DIR/.venv/bin/docling-tools" models download --help
```

按固定安装版本的帮助下载实际使用的模型到可持久化的
`WEKNORA_SKILL_DIR/models`，在运行命令中使用 `--artifacts-path` 或
`PdfPipelineOptions(artifacts_path=...)` 指向它。分词器也需下载到持久化目录。
第三方库仍可能尝试访问默认缓存；部署时必须断网重放实际流水线，确认没有隐式下载。

Tesseract 的 `chi_sim`、`chi_tra` 和 `eng` 是独立语言数据。用
`tesseract --list-langs` 核对实际安装语言，再分别验收简体、繁体与中英混排。
本地脚本会在处理前检查 `--lang` 的每一项，缺失时停止，不降级成英文。

如果资源预算只允许基础识别，可以在安装配置中只准备 Pillow 与系统工具；
如果只需要云端，则准备 `requests` 与部署环境。必须同步记录已启用路径和缺失能力，
不可仅安装根依赖的子集后仍向 Agent 宣称全部能力可用。

## 精简 Docling 安装

`docling` 是完整依赖入口；`docling-slim` 使用相同代码，按附加依赖裁剪安装范围。
固定版本为 `2.158.0`，具体附加依赖以该版本的 `pyproject.toml` 为准。

| 附加依赖 | 用途 |
|---|---|
| `format-pdf`、`cli` | PDF 后端与命令行；原生流水线可以不加载模型 |
| `format-office` | DOCX、PPTX、XLSX 内容转换 |
| `format-web` | HTML、Markdown 等内容转换 |
| `models-local` | 本地版面、表格等模型，安装体积较大 |
| `feat-ocr-rapidocr`、`feat-ocr-easyocr`、`feat-ocr-tesserocr` | 对应的可选 OCR 引擎 |
| `feat-chunking` | 标题和语义切块 |
| `service-client` | 远程服务客户端 |
| `extract-core` | 实验性字段提取接口，仍需配置实际模型 |
| `standard` | 与完整包对应的标准文档依赖组合 |

附加依赖可以组合。只安装 OCR 引擎不等于已经安装标准 PDF 流水线所需的版面和表格模型。
自动 OCR 选择不会自动挑选 Tesseract；采用系统引擎时明确使用
`TesseractCliOcrOptions(lang=["chi_sim", "eng"])` 或
`--ocr-engine tesseract --ocr-lang chi_sim,eng`。移除 RapidOCR 后，表格模型可能需要显式保留
`opencv-python-headless`，不能因缺少该间接依赖而把表格能力误标为可用。

## 发布前验收

1. 对原生 PDF、扫描 PDF、多页图片和 Office 文档各做真实处理，保留样例结果。
2. 记录 Python/Docling/引擎版本、模型目录、语言列表、输入总页数、成功和失败页。
3. 断网重放本地路径；用损坏文件、缺语言、无权限输出目录验证非成功退出。
4. 逐页核对文字、表格和阅读顺序；云端接口测试与本地测试分别记录。

仓库中的脚本回归不等于 Docling 模型已安装，也不代表云服务已调用。
音视频转写、未配置的本地或远程视觉语言模型、第三方框架加载器均不在基础验收范围。
依赖缺失时说明具体能力缺口，保留任务未完成状态；不在处理期间自行安装或自动改用云端。
