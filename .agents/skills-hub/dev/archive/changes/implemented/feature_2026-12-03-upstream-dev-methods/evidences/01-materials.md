# 01 材料同步验收

2026-12-03，在 Windows、Node.js 24.21.0 和 Git 2.47.1 上完成 [01 票](../tasks/01-materials.md)。[来源差异表](../source/upstream-delta.md)保存了每个选定根、旧新提交、树号、增量及受影响的 dev 映射。

## 实际来源与译文

| 观察 | 实际结果 |
| --- | --- |
| 查远端 | 13 个仓库、15 个登记单元。按跟踪分支查询，Speculo 解析远端 HEAD |
| 检查树与原件 | 对照完整 Git 树的文件清单，逐文件核对路径、模式、blob 和源字节，并重建 15 个选定树的 Git 对象。全部相符。Windows 的可执行位依据 Git 模式核对 |
| 差异 | 7 个提交前移，5 个选定根有内容变化。2196 → 2299 个原件，新增 103、修改 112。没有删除、改名或已有文件模式变化 |
| 中文对照 | 1861 份同路径中文或字节对照，438 份直接读取中文源件。pstack 的 Lean 方法新增译文，捕获事实、机器输出和程序依其内容分类。Matt 的 5 份修改、8 份新增与 DeepSeek 的 3 处变动逐项核对 |
| 运行依据 | 10 份变动的 dev 映射有 6 个现行负责包，保留先前的 `runtime_reviewed_blob`。独立包的 101 份变动另见 [02 验收](02-independent-zh.md) |
| 代码运行边界 | 来源树只用于取字节和比较。33 份既有 TLC 捕获通过 `npm run check:statechart` 回放，使用的是本仓状态图工具及已登记的视图夹具。Lean 资料仅作研究 |

## 准备、应用与复核

对前移来源使用 `node scripts/sync-materials.mjs --project <project> --prepare <temp-dir>`，补齐对照和子清单后，以相同项目和准备目录执行 `--apply --from <temp-dir>`。GitHub 的独立分支查询与树清单复核使用相同固定 SHA。提交变化但目录树不变的 Herdr Core 与 nanobot memory 保留原有文件及映射。所有项目均通过 `node scripts/validate-materials.mjs` 及 `npm run check`。本次原始树比对记录为 `temp/dev/upstream-refresh-20261203/root/final-metrics.json`。[父清单](../../../../../../../../materials/manifest.tsv)

已逐份核对 7 棵准备树中的 3,298 个文件与应用后的项目文件，SHA-256 均相符。同步报告及对应父清单另存于 `temp/dev/upstream-refresh-20261203/root/preparation-reports/`。自动审批以策略限制为由拒绝批量清理临时准备树，副本仍存放在 Git 忽略的 `temp/dev/`。

同步时，仓库脚本格式及 Markdown 链接检查遍历了项目根的临时准备树。回归夹具在根 `temp/dev/prepare/` 和技能包内 `temp/` 各放一份 TypeScript 及一份失效 Markdown，修改前报告 4 项。限定根目录扫描后仅报告包内 2 项。验证专项 18/18 通过，主工作区检查通过 73 个技能及 2299 个原件。[回归用例](../../../../../../../../tests/validation.test.mjs) · [扫描范围](../../../../../../../../docs/maintenance/skill-quality.md)

完整测试在此 Windows 主机的限制及分发验证见[运行包验收](02-independent-zh.md)。未来 dev 实施票按[计划](../plan.md)单独验收。
