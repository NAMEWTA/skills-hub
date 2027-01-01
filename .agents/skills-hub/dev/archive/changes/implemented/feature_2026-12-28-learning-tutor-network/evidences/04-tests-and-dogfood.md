# Evidence：Task 04 隔离测试与端到端演练

- 票据：[04-tests-and-dogfood.md](../tasks/04-tests-and-dogfood.md)
- 状态：已完成实施与对抗审查复修，全部断言通过

## 自动化隔离测试
- `tests/learning-tutor.test.mjs`：19/19 通过（退出码 0），涵盖既有全部回归用例、纵横学习网全生命周期、拓扑与安全反例、单目标隔离、未登记页保护、根索引缺失保护、同题号防重、同标准失误保留已用题号、待答继承题号、跨会话 `- 引用` 结业、多来源独立待复核、换序迁址、代码跨度不转义、重测禁同日升级、真实隔离 Git 仓库 `drift`（含 `.git/index` 字节与 mtime 只读零改写校验、浮动基线与错别名拦截、目录移出不误报新增）及非 Git / 缺 `--repo` 退出码 `2` 优雅降级。
- `tests/doctor.test.mjs`：11/11 通过，含 `v0.1.91` 旧版 `learning.md` 升级识别与人工自写学习导航保护。

## 隔离项目端到端演练（复修后实跑）
- 执行脚本：`node temp/skills-hub/dev/2026-12-28-learning-tutor-network/dogfood.mjs`（隔离临时目录经 `install.mjs` 真实安装 `learning-tutor`，结束后自动清理；退出码 0）。
- 实测轨迹（全部节点正文均与真实源码逐项一致，且每步 CLI 退出码与关键输出均有 `assert` 断言）：
  1. 代码项目目标 `queue-proj`：基于真实实现的内存幂等队列 `JobStore` / `enqueue` / `runNext` 完成 `L0 (overview)` → `L1 (enqueue-flow)` → 途中插问（挂靠 `enqueue-flow`）→ `L2 (worker-loop)` → 建能力与无提示独立作答 → 仓库演进 `v2`（重命名 `enqueue.mjs -> ingest.mjs`、将 `worker.mjs` 改为首次失败回队列重试/二次入 `dead`、新增 `dlq.mjs`）→ 只读 `drift`（命中重命名、改义文件与未认领新增 `dlq.mjs`）→ `演进复核`（`overview` 不变、`enqueue-flow` 迁址、`worker-loop` 改义附新版稿 + 触发能力重测）→ 二次 `drift` 无直接命中 → `map --check` 校验 3 份节点页一致。
  2. 非代码主题目标 `llm-infer`：完成 `L0 (overview)` → `L1 (kv-cache)` 互链发布 → `map --check` 通过 → 非 Git `drift` 退出码 `2` → 跨日不同题号无提示回忆达到 4 级。
