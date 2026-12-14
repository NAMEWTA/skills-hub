# offices 文档处理

在目标项目根运行以下命令，将安装器路径换成本地检出的位置。只需一种格式时，使用最后一条命令单装。

```sh
node /path/to/skills-hub/install.mjs list --domain offices
node /path/to/skills-hub/install.mjs install --domain offices --dry-run
node /path/to/skills-hub/install.mjs install --domain offices
node /path/to/skills-hub/install.mjs install --skill offices-pdf
```

## 按任务选择

| 任务 | 技能 | 运行前核对 |
| --- | --- | --- |
| 修改 Word 模板、批注或修订，核对分页 | [offices-docx](../../skills/offices/offices-docx/SKILL.md) | [Word 环境](../../skills/offices/offices-docx/references/runtime.md)中的 Node 依赖、字体、LibreOffice 和宏能力 |
| 扫描件转文字、提取表格或按语义切块 | [offices-ocr](../../skills/offices/offices-ocr/SKILL.md) | [OCR 环境](../../skills/offices/offices-ocr/references/runtime.md)中的语言数据、Poppler 和可选 Docling 模型 |
| 拆分、合并、填写 PDF，生成报告或逐页检查 | [offices-pdf](../../skills/offices/offices-pdf/SKILL.md) | 按[PDF 环境](../../skills/offices/offices-pdf/references/runtime.md)选择页面工具或设计工具，封面渲染另需浏览器 |
| 编辑演示文稿、复用主题、调整顺序或检查版式 | [offices-pptx](../../skills/offices/offices-pptx/SKILL.md) | [演示环境](../../skills/offices/offices-pptx/references/runtime.md)中的 Node 依赖、转换工具和字体 |
| 分析表格、修改工作簿、校验公式或重算 | [offices-xlsx](../../skills/offices/offices-xlsx/SKILL.md) | [表格环境](../../skills/offices/offices-xlsx/references/runtime.md)中的 Python 库和重算引擎 |

例如，要把扫描合同按每 25 页拆卷并转成文字，先用 `offices-pdf` 的[页面操作](../../skills/offices/offices-pdf/references/page-operations.md)生成分卷和原页映射，再用 `offices-ocr` 的[本地识别](../../skills/offices/offices-ocr/references/local-ocr.md)逐页处理。交付时按原页号列出空白、失败和待复核页。缺少本地模型或语言数据时说明缺口。仅在用户或既有工作流明确选择并授权相应服务和文件时才使用云端。

## 准备环境

安装器将每个包复制到 `.agents/skills/offices-<类别>/`。宿主可按名称调用，也可直接读该目录的 `SKILL.md`。单装某项不会自动安装其他类别。成品和临时副本放在技能包外，保留输入原件。

部署时按所需能力准备 Python 3.10+ 和包内 `requirements.txt`。Word、PDF、PPT 另有各自的 `package.json`。系统程序、字体、语言数据、浏览器和模型按上表准备。安装器不会运行这些工具或下载依赖。升级替换技能目录时需重新核对包内虚拟环境、依赖和模型，原目录的备份规则见[安装契约](installation.md#更新与冲突)。

各包环境说明给出 Bash 示例。没有 WeKnora 的宿主也可在终端中将 `WEKNORA_SKILL_DIR` 设为当前技能的绝对路径，将 `WEKNORA_SKILL_OUTPUT_DIR` 设为本次输出目录。切换类别时同步切换环境。PDF 设计脚本使用 Bash 和 `.venv/bin/python`，在 Windows 上应使用配置好这些路径的环境。

## 更新

维护者从[九个上游清单](../../materials/README.md#办公文档来源)追溯原始文件和运行映射，许可见[第三方声明](../../THIRD_PARTY_NOTICES.md#办公文档技能)。使用者更新后按任务检查输入、输出和渲染结果。
