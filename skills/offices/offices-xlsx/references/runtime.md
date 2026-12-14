# Excel 运行约定

Skills Hub 只复制技能文件。部署时另行准备依赖，处理文件时使用宿主提供的终端。示例采用 Bash 和 Python 3.10+。从目标项目根目录执行，按任务设置新的交付目录和实际输入路径。

```bash
export WEKNORA_SKILL_DIR="$PWD/.agents/skills/offices-xlsx"
export WEKNORA_SKILL_OUTPUT_DIR="$PWD/output/xlsx-001"
export PATH="$WEKNORA_SKILL_DIR/.venv/bin:$PATH"
```

若宿主已提供这些路径，核对后沿用。切换技能时重新设置路径。Windows 原生虚拟环境使用 `.venv/Scripts/python.exe`，依赖 Bash 和 Unix 路径的工具请在相应环境中运行。

## 路径与依赖

部署时根据根目录 `requirements.txt` 创建本技能的 `.venv`；任务执行时不临时安装软件。需要 Python 3.10 以上；动态重算还需要运行镜像提供 LibreOffice。

| 变量 | 用途 |
|---|---|
| `WEKNORA_SKILL_DIR` | 本技能安装目录，包含脚本、模板与 `.venv` |
| `WEKNORA_SESSION_INPUT_DIR` | 会话输入文件目录；原件保留 |
| `WEKNORA_SKILL_OUTPUT_DIR` | 输出文件与任务工作副本目录 |

```bash
XLSX_PYTHON="$WEKNORA_SKILL_DIR/.venv/bin/python"
XLSX_SCRIPTS="$WEKNORA_SKILL_DIR/scripts/ooxml"
XLSX_WORK="$WEKNORA_SKILL_OUTPUT_DIR/xlsx-work"
mkdir -p "$WEKNORA_SKILL_OUTPUT_DIR"
"$XLSX_PYTHON" "$XLSX_SCRIPTS/libreoffice_recalc.py" --check
```

本技能没有 Node 依赖。`openpyxl` 用于新建普通表格和读取；`pandas` 用于数据分析；`markitdown` 用于快速文本预览；`xlrd` 读取旧 `.xls`。`defusedxml`、`lxml` 支持保留的 Office 兼容层。依赖缺失时报告具体安装前提，由部署流程处理。

## 脚本位置

- `scripts/ooxml/`：探查、解包、打包、共享字符串、样式审计、增列、插行、公式静态检查及隔离转换回算。
- `scripts/recalc.py`：高级的仅缓存写回路径，内部通过 LibreOffice Basic 宏计算。
- `scripts/office/soffice.py`：高级路径的 LibreOffice 沙箱兼容层。
- `templates/minimal_xlsx/`：新建 XML 工作簿的最小完整模板；复制到工作副本后修改。

全部相对路径以本技能目录为根。工作目录必须是本次任务新建的空目录；不把输入文件或其他任务产物混入解包目录。

## 默认重算与限制

普通 `.xlsx` 默认采用隔离转换路径。脚本为输入副本、输出与 LibreOffice 用户配置分别建立隔离路径；只有产生新的工作簿才算转换成功，禁止把输出设成源文件。

```bash
"$XLSX_PYTHON" "$XLSX_SCRIPTS/libreoffice_recalc.py" \
  "$WEKNORA_SKILL_OUTPUT_DIR/result.xlsx" "$WEKNORA_SKILL_OUTPUT_DIR/recalculated.xlsx"
"$XLSX_PYTHON" "$XLSX_SCRIPTS/formula_check.py" \
  "$WEKNORA_SKILL_OUTPUT_DIR/recalculated.xlsx" --report
```

此路径已在导入验证环境用实际公式验证，但 LibreOffice 导出可能改变高级 Excel 特性。复杂原件可以仅在可丢弃副本上验算，最终保真文件使用精细 XML 编辑或适配的原生应用。

仅缓存写回路径保留于 `scripts/recalc.py`，适合已经确认宏可运行的部署。当前导入验证环境中 Basic 宏超时，脚本返回错误且未修改工作簿；不能因为 `--convert-to` 可用就宣称宏路径已验证。部署时用实际小公式文件测试，失败时不得把输出当成已重算。

## 结果检查

- `formula_check.py` 是启发式静态检查器，不是完整公式解析器或 XLSX 模式验证器；空缓存不构成正确性证据。
- `libreoffice_recalc.py` 返回 0 表示产生转换结果，1 表示失败，2 表示引擎缺失；仍须复查公式、缓存与保真情况。
- `recalc.py` 返回 JSON。存在 `error`、`status="errors_found"` 或 `total_errors>0` 时未通过；同时查看 `not_computed`。不能只看进程退出码。
- 所有输出用公式模式和 `data_only=True` 分别重新读取，验证预期值与显示格式；仅值文件检查行数、编码、分隔符、日期与标识符。
