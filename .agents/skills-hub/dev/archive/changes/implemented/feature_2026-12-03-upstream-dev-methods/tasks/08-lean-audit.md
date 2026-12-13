# 08 在 dev-statechart 现有入口审计 Lean 定理

**规格条款**　D6，见[当前规格](../spec.md)。**直接依赖**　[01](01-materials.md) 已固定 pstack 的源码、译文、事实格式及样本。

## 用户交付

单装 `dev-statechart` 的使用者可以运行 `statechart.mjs FILE.lean THEOREM --out DIR`，得到由本轮 Lean 生成的 `facts.json` 和中文 `report.md`。报告标明编译器版本、完整定理名、目标源码位置、结论、必要公理及未证依赖。此票独立交付可用的文字审计。图、显示 tactics 和 Lean 视图随 [09](09-lean-charts.md) 开放。TLC 用户继续用原命令和原有视图。[公众接口与运行约定](../design.md#使用入口)

## 实施范围

1. 在现有 [启动器](../../../../../../../../skills/dev/dev-statechart/scripts/statechart.mjs) 与 [worker](../../../../../../../../skills/dev/dev-statechart/scripts/worker.mjs) 增加 `.lean` 分派。复用输出冲突检查、暂存、信号处理和进程清理。`--help` 反映本阶段实际可用参数，缺少定理或非法混用给出针对当前模式的错误。
2. 在包内增设 `scripts/lean/`，用 Node.js 22.14+ 实现工具定位、项目副本、事实解码与报告。通过 `LEAN_SYSROOT` 或 PATH 找到匹配的编译器，核对固定提取器摘要。独立文件与 Lake 项目均需支持。包项目在临时副本执行 `lake setup-file`，缺依赖能定位，原项目不产生新构建物。提取器来源、拟定的配置名及理由见[运行与数据边界](../design.md#运行与数据边界)。
3. 按 pstack 的 `format: 1` 接收声明、公理、目标范围、tactic 与诊断。还原可达依赖，落实 `checkAxioms` 和适用的 `checkTree`，再评定结论。开放目标或失败 tactic 需要在这一阶段的文字报告中体现。将同一批事实交给后续绘图，避免第二次 elaboration。[上游处理顺序](../../../../../../../../materials/pstack/upstream/claude-code/skills/statechart/scripts/lean/pipeline.ts) · [定理与公理提取](../../../../../../../../materials/pstack/upstream/claude-code/skills/statechart/scripts/lean/Extract.lean)
4. 更新本包 `SKILL.md`、`references/runtime.md`，创建 `references/lean-proof.md` 的实际运行部分。在 [运行测试](../../../../../../../../tests/runtime.test.mjs) 所覆盖的入口上补双模式参数和文件发布的针对性回归。共享帮助与映射由 [11](11-routing.md) 汇总。

## 验收与移交

- 执行[矩阵 A1–A4、A7](../design.md#验收矩阵) 的适用项。真实 Lean 须覆盖可信独立文件、Lake 跨文件定理、闭合证明、公理、原生计算、`sorry`、失败 tactic 和开放目标。分别记录 0、1、2 的实际输入、退出与产物。
- 验证参数校验、无效工具版本、提取器摘要、歧义后缀、非定理、损坏事实与信号中断。确认两个模式只查各自的工具，原项目、已有结果和并发写入者的文件完整。真实 TLC 与 33 份捕获回放按各自证据记录。
- 已交付 09 所需的闭合和有发现的真实 `facts.json`、报告、工具版本与执行参数。Windows 的 Lean/Lake 与 TLC 均已实跑。[本票验收](../evidences/08-lean-audit.md)
