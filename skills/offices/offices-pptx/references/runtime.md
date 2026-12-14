# PPT 运行环境

Skills Hub 只复制技能文件。部署时另行准备依赖，处理文件时使用宿主提供的终端。示例采用 Bash 和 Python 3.10+。从目标项目根目录执行，按任务设置新的交付目录和实际输入路径。

```bash
export WEKNORA_SKILL_DIR="$PWD/.agents/skills/offices-pptx"
export WEKNORA_SKILL_OUTPUT_DIR="$PWD/output/pptx-001"
export PATH="$WEKNORA_SKILL_DIR/.venv/bin:$PATH"
```

若宿主已提供这些路径，核对后沿用。切换技能时重新设置路径。Windows 原生虚拟环境使用 `.venv/Scripts/python.exe`，依赖 Bash 和 Unix 路径的工具请在相应环境中运行。

## 安装与执行

使用 Python 3.10 或更新版本，在本技能的 `.venv` 安装 `requirements.txt`，在本技能的
`node_modules` 安装 `package.json`。沙箱镜像另行提供 LibreOffice、Poppler 与所需字体。
Node 依赖包括 `pptxgenjs`、`jszip`、`react`、`react-dom`、`react-icons` 和 `sharp`。
任务执行期间不临时安装这些组件。

脚本从 `WEKNORA_SKILL_DIR` 解析，产物写入
`WEKNORA_SKILL_OUTPUT_DIR`。输入使用附件工具返回的实际路径；只有宿主注入时才使用
`WEKNORA_SESSION_INPUT_DIR`。

```bash
SKILL_PYTHON="$WEKNORA_SKILL_DIR/.venv/bin/python"
"$SKILL_PYTHON" "$WEKNORA_SKILL_DIR/scripts/slide_text.py" "$INPUT_PPTX"
"$SKILL_PYTHON" "$WEKNORA_SKILL_DIR/scripts/office/validate.py" \
  "$OUTPUT_PPTX" --original "$INPUT_PPTX"
```

对本包之外的 Node 生成脚本设置 `NODE_PATH="$WEKNORA_SKILL_DIR/node_modules"`。
`apply_theme.js` 从技能目录解析 `pptxgenjs` 与 `jszip`，不依赖调用者当前目录。

## 包内资源与能力

`scripts/office/helpers/__init__.py` 提供 `safe_extract`、`rezip`；本版本没有独立的
`unpack.py` 或 `pack.py`。保留本包实际使用的验证器和 schemas，保证单包可以安装。

调用 LibreOffice 包装器时明确给出输出目录：
`scripts/office/soffice.py --headless --convert-to pdf --outdir "$WEKNORA_SKILL_OUTPUT_DIR" "$INPUT_PPTX"`。
输出同名文件已存在时先选择新目录，不覆盖用户文件。

先核对实际字体与转换结果。Python 库能打开、LibreOffice 能渲染、模式验证通过，均不能
单独证明目标 PowerPoint 版本不会要求修复；需要特定版本兼容性时执行实际打开验收。
