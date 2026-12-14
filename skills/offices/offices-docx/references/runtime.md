# Word 运行环境

Skills Hub 只复制技能文件。部署时另行准备依赖，处理文件时使用宿主提供的终端。示例采用 Bash 和 Python 3.10+。从目标项目根目录执行，按任务设置新的交付目录和实际输入路径。

```bash
export WEKNORA_SKILL_DIR="$PWD/.agents/skills/offices-docx"
export WEKNORA_SKILL_OUTPUT_DIR="$PWD/output/docx-001"
export PATH="$WEKNORA_SKILL_DIR/.venv/bin:$PATH"
```

若宿主已提供这些路径，核对后沿用。切换技能时重新设置路径。Windows 原生虚拟环境使用 `.venv/Scripts/python.exe`，依赖 Bash 和 Unix 路径的工具请在相应环境中运行。

## 安装阶段

使用 Python 3.10 或更新版本，将 `requirements.txt` 安装到本技能的 `.venv`，将
`package.json` 安装到本技能的 `node_modules`。沙箱镜像另行准备 LibreOffice、Pandoc、
Poppler 与所需中文字体；Python 或 Node 依赖安装不会提供这些系统组件。

处理附件时不安装软件。缺少组件时说明受影响能力，交付仍可完成的结果。

## 执行路径

脚本位于 `WEKNORA_SKILL_DIR`；产物写入
`WEKNORA_SKILL_OUTPUT_DIR`。输入使用附件工具返回的实际路径；只有宿主确实注入
`WEKNORA_SESSION_INPUT_DIR` 时才使用该变量，不能假定它总是存在。

```bash
SKILL_PYTHON="$WEKNORA_SKILL_DIR/.venv/bin/python"
"$SKILL_PYTHON" "$WEKNORA_SKILL_DIR/scripts/accept_changes.py" \
  "$INPUT_DOCX" "$WEKNORA_SKILL_OUTPUT_DIR/合同-无修订副本.docx" --timeout 60
```

`INPUT_DOCX` 由实际附件路径赋值，文件名按任务替换。生成的 Node 脚本位于其他目录时，
设置 `NODE_PATH="$WEKNORA_SKILL_DIR/node_modules"` 后加载 `require("docx")`。
Python 辅助脚本使用绝对路径直接执行，以便加载本包模块。

## 运行能力验收

- 普通格式转换成功，不代表 LibreOffice Basic 宏可执行。部署时需要使用含插入与删除修订的文档实测。
- 用带修订的样例文件实际验收宏执行结果；失败时该环境不得承诺接受修订能力。
- `accept_changes.py` 每次使用独立 LibreOffice 配置。超时、转换失败、副本没有改写、OOXML 无效或仍含修订标记时，不发布输出。
- 无修订的有效文档直接复制，不启动 LibreOffice。失败时保留已有目标文件。
- 字体缺失会改变换行和分页；部署时记录实际字体，不沿用其他运行环境的字体保证。

## 包内资源

`scripts/office/helpers/__init__.py` 提供 `safe_extract`、`rezip`。
不要引用不存在的 `unpack.py` 或 `pack.py`。保留当前包的验证器、模板与所需 schemas。
每个类别独立打包；不能通过 `../` 调用另一类别的私有文件。
