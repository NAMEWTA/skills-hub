# 09 在 dev-statechart 中绘制引理图和证明树

**规格条款**　D6，见[当前规格](../spec.md)。**直接依赖**　[08](08-lean-audit.md) 已提供可实跑的公共入口、`format: 1` 事实、结论和发布行为。

## 用户交付

同一条 Lean 命令在文字审计之外生成 `lemmas.mmd`，有 tactic 轨迹时附 `proof.mmd`。读者先辨认定理依赖与未证路径，再按需要查看证明分支。`--tactics` 展示原始 tactic 文本，`--view` 可使用用户的中文领域术语。[图与报告](../design.md#图与报告)

## 实施范围

1. 在同一个 `scripts/lean/` 里将 08 的事实和结论交给引理图、证明树与中文报告后端。显示预算分别为 60 个引理节点和 40 个证明块。先保留目标与疑点路径，折叠多少记入图例和报告。报告保留完整目标、假设与公理。[引理与证明图后端](../../../../../../../../materials/pstack/upstream/claude-code/skills/statechart/scripts/lean/backends) · [展示预算](../../../../../../../../materials/pstack/upstream/claude-code/skills/statechart/scripts/lean/passes/budget.ts)
2. 完成 Lean `--view` 的导出校验和 `--tactics`。隐藏干净引理时桥接依赖并复核公理，保留原生计算、公理和未完成或失败分支。让 `TermMode` 的纯项证明直接落到引理图。[视图契约](../../../../../../../../materials/pstack/upstream/claude-code/skills/statechart/scripts/lean/frontends/view.ts)
3. 沿用本包 [渲染入口](../../../../../../../../skills/dev/dev-statechart/scripts/render.mjs)，扩展 `assets/theme.css` 及 `references/render.md` 的证明图形状、浅深主题与失败示例，补齐 `references/lean-proof.md`。用真实 Pele 确认生成的 SVG 中能辨认错误、开放目标及疑点路径。
4. 扩展现有维护回放，分别统计 TLC 与 Lean 的用例。Lean 固定样本只拷贝并读取登记的事实和预期文件，调用本仓已实现的管线，报告标注“捕获回放”。正式 CLI 的真实运行始终从目标定理重新提取事实。在维护指南写清两类输入、证据和所需工具。[现有回放](../../../../../../../../scripts/check-statechart-replay.mjs) · [固定样本](../../../../../../../../materials/pstack/upstream/claude-code/skills/statechart/scripts/test/lean-corpus) · [验证指南](../../../../../../../../docs/maintenance/validation.md)

## 验收与移交

执行[矩阵 A5–A7](../design.md#验收矩阵)，另回跑 A1 和 08 的两个真实定理。十组 Lean 捕获须得到六组 0、四组 1 和九棵证明树。逐项对照有意义的边、节点类别、完整公理和分支状态。追加超预算但含疑点、视图试图隐藏疑点、非空目录、同时发布与中断的用例。实跑与回放结果分别记录。

有视图和无视图的实际运行已核对相同事实与结论。两种图、固定回放与真实 SVG 已交付 [11](11-routing.md) 做安装验证。[本票验收](../evidences/09-lean-charts.md)
