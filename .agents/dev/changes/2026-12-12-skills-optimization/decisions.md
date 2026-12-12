# 决策与可选范围

[返回计划](plan.md) · [需求原文](source/request.md) · [现状核对](audit.md)

截至 2026-12-12，用户已在 [S4](source/request.md#s4-实施与发布授权) 确认前两批及补丁发布。以下事项均为建议。没有收到确认时保留原文件原行为，D1–D4、E1–E2 不阻塞前两批。将来选中额外改动时，先补入对应规格、差异与验收范围，记录用户决定及日期。

| 待选事项 | 建议 | 不决定时的处理 |
| --- | --- | --- |
| [D1](#d1) Herdr 启动权限 | 将权限模式与任务授权分开，默认使用满足任务的较小权限 | 维持两份技能现行约定，不启动任何实例 |
| [D2](#d2) Ops 只读与记录 | 将禁止本地写入的历史资料分析和现场操作分开 | 沿用审计要求，冲突时说明不能现场执行 |
| [D3](#d3) 版本发布入口 | 标准发布只走一条入口，明确要求附注标签时保留原路径 | 不调整发布技能或工作流 |
| [D4](#d4) 双轴独立性 | 让审查独立性与环境、授权、风险相称 | 保留现行双轴与执行方式 |
| [E1](#e1) 安装示例 | 保留固定版本以便复现，明确其用途 | 不改 README |
| [E2](#e2) CLI 帮助 | 对齐已有 Home 导航的实际保护逻辑 | 不改安装器 |

## D1

[Core](../../../../skills/system/system-herdr-core/SKILL.md)第 23–36、73 行和[协调技能](../../../../skills/system/system-herdr/SKILL.md)第 226–235 行把部分 CLI 的全权限参数写成启动约定。[版本历史](../../../../CHANGELOG.md)第 90、224 行可追溯到主动选择。直接删参数可能改变无人值守场景的可用性。

候选为保留现状，或让普通任务使用宿主默认隔离，只有明确选定受控环境与权限范围时开启相应模式。推荐后者。若选定，联动核查本地、远程、角色模板和使用说明。模型与推理选项继续按指定值处理。保留终端归属要求，用参数构造样例验证授权不足、显式授权、参数不支持与重复启动。不要通过实际提升权限验证文案。

## D2

[历史查询](../../../../skills/ops/ops-history/SKILL.md)第 14 行、[执行记录](../../../../skills/ops/ops-execute/SKILL.md)第 27、36 行、[运维说明](../../../../docs/operations/overview.md)第 133–135 行要求普通查询也留记录。用户说“只查”可能只限制目标机器，也可能连本地文件都不能写。

建议保留现场调用的 run。仅在用户明确禁止新增本地记录且只分析已取得的材料时，允许离线引用现有资料，交代证据时间和不能推断的现场状态。若需访问现场且没有合规记录入口，停止现场部分。若组织规定所有查询都必须留痕，则继续当前做法。验证时分别检查本地文件差异、远端调用次数和相同主 run 的连续性。

## D3

[本仓发布技能](../../../../.agents/skills/skills-hub-release/SKILL.md)第 16 行要求附注标签和原子推送。[发布指南](../../../../docs/maintenance/release.md)第 20、52 行、[工作流](../../../../.github/workflows/release.yml)与[发布脚本](../../../../scripts/release.mjs)支持 main 上版本变化后验证发布、补标签。两条入口都存在，分支与标签一起推送可能触发两次运行，标签类型也有差异。

建议将明确获准的常规版本发布交给 main 版本变化路径。维护者要求附注标签时保留原子推送路径，并按实际 SHA 跟踪所有触发。继续核实包版本、摘要、标签目标、审批、公开状态与附件。同名异址标签保持停止条件。用离线事件样例检验普通提交、版本变化、同版本重试和既有标签，禁止用一次真实发布试错。单独的 commit 或 push 请求不能当作发布授权。

## D4

[审查入口](../../../../skills/dev/dev-review/SKILL.md)第 52 行及[双轴方法](../../../../skills/dev/dev-review/references/two-axis-review.md)第 8、68 行对独立上下文有既定要求。B03 只改如何交付基线。是否调整独立审查的适用条件需要另行确认。

建议在要求独立复核、影响较大且允许委派时保留不同上下文。其余可顺序分轴审阅，明确标注自查。需要独立性但缺少条件时如实标记未完成。不能把自查当成独立复核。验证应同时包含强制独立、工具不可用和小型文案审查三个场景。

## E1

[README](../../../../README.md)第 31–32 行固定版本的示例仍有复现价值。若目标是避免读者误以为示例代表当前最新版本，可只改注释。发布版安装需求也可另选 `@latest`，届时需确认示例技能仍可用。

~~~diff
--- a/README.md
+++ b/README.md
@@ -31,2 +31,2 @@
-# 从 npm 发布版本安装仪表盘设计中文技能
+# 复现固定版本 0.1.16 的安装示例
 npx @namewta/skills-hub@0.1.16 install --skill zh-dashboard-design
~~~

只核对命令语法及示例定位。没有实际验证历史包时不声称已安装成功。

## E2

[CLI 帮助](../../../../install.mjs)第 423 行称更新 Home 的标记区块。[初始化逻辑](../../../../scripts/init-persistence.mjs)显示 Home 文件存在时直接保留。此项改动涉及运行文件，独立于 A12–A15 的四份文档。

~~~diff
--- a/install.mjs
+++ b/install.mjs
@@ -423,1 +423,1 @@
-Selected dev/system/ops/home domains initialize domain AGENTS.md navigation; Home updates only its marked base block, and business records are preserved.
+Selected dev/system/ops/home domains initialize domain AGENTS.md navigation. Home creates a missing entry and preserves any existing one. Business records are preserved.
~~~

若授权，核对 `node install.mjs --help`、交互确认页及 `tests/cli.test.mjs` 和 `tests/persistence-initialization.test.mjs`。隔离目录覆盖缺失、已有定制、重复运行与路径冲突。不能据此改写持久化算法。

## 按批确认

本次 A、B 两批均已确认。第三批先选试验范围和可用资源，保留或采用结果再决定。第四批把读取对照和实际同步分别确认，写入范围至少包含目标根、包名、兼容入口、定制文件处理方式和恢复位置。所有额外选项均可推迟，未选中的内容不计作已完成。
