# Home Atlas 实施计划

同一次合格快照生成时间线、项目目录及各级统计。用户确认 D1–D3 的 v1 原型，追加 D4 的统计。实施和本机隔离联验的结果见逐票证据。Home Lead 接手独立验收、真实 Home 模板更新和发布。[授权](source/implementation-request.md) · [规格](spec.md) · [决策](decisions.md) · [原型版本](prototype-review.md)

当前基线为 `main` 的 `02a203a8bb08578f7c399b40992b00b13ef7126b` 加已有离线修复。四票复用真实只读快照和带前缀的隔离站点。

| 顺序 | 票据 | 调用者看到的结果 | 直接依赖 | 覆盖 |
| --- | --- | --- | --- | --- |
| 01 | [统一项目发布资格](tasks/01-public-projects.md) | 所有入口取同一批已登记且有成功日志的项目，输入异常可定位并保留上次产物 | D2、D3 | A3、A4，[实测](evidences/01-public-projects.md) |
| 02 | [按观测窗口浏览并定位原文](tasks/02-observation-windows.md) | 时间线由窗口进入项目组和原文，目录由项目进入倒序区间和原文 | 01 的合格模型、D1 | A1、A2、A5，[实测](evidences/02-observation-windows.md) |
| 04 | [公开变更统计](tasks/04-public-statistics.md) | 全站、项目、窗口与原段的统计一致，新增明确显示可用性 | 01、02、D4 | A7，[实测](evidences/04-public-statistics.md) |
| 03 | [校验并交付完整静态制品](tasks/03-artifact-acceptance.md) | 根路径、前缀与离线读同一批数据，制品校验覆盖撤项、重试、统计和深链 | 01、02、04 | A3–A7，[实测](evidences/03-artifact-acceptance.md) |

## 联验与证据

先在隔离工程完整构建，核对公开 ID 全集、统计和每条正文锚点，再打开 HTTP 根路径、带前缀地址和 `file://` 下的成品，走通目录与时间线。真实快照作 5 仓、5 段、641 条的只读输入对照。隔离样例覆盖补录、撤项、输入冲突及恢复。发布接续验证实际 npm 包与目标站点。[A1–A7](spec.md#验收) · [整合证据](evidences/03-artifact-acceptance.md)

构建日志、浏览器截图与真实对照留 `temp/dev/2026-12-02-home-atlas-timeline/`。Home Lead 完成本机更新和发布验收后汇总 Change 根 `evidence.md`。
