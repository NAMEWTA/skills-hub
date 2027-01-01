# 现有技能能解决到哪一步

基线为 `2e9ec9fd92f95554b015299f2c14ca948d15ff6c`，包版本 `0.1.103`。这是调研时的快照，仅作事实依据。实施时按最新代码核实。本次读了源码、模板、既有验收与测试定义，未在使用者项目执行这些流程。下文的缺口指默认方法和交接，不能推断每个 Agent 都会漏做。仓库链接从本目录指向该检出的工作树。

## 同一个反例如何穿过现有流程

把「用户看到安装预览后尽量复用结果」交给 Agent。若只要求最终命令成功，直接重用过期预览和按锁内结果写入都可能交出绿色报告。让另一进程在拿锁时创建先前不存在的目标目录，两个方案才会有不同结果。

| 阶段 | 已有能力与定位 | 交接时还会丢掉什么 |
| --- | --- | --- |
| 需求和规格 | [上一项 Change 的验收](../../feature_2026-12-31-requirement-to-change/evidence.md)已经验证先定契约、反例与可接手票据。[工作流第 3 至 4 步](../../../../../../../../skills/dev/dev-workflow/references/workflow-routing.md)允许明确的单项直接交接 | 新行为也可能只有一句话。若只按票数分流，预览到底能否驱动写入就留到了编码时 |
| 架构 | [架构方法](../../../../../../../../skills/dev/dev-architecture/references/architecture-method.md)追到状态写入者，[状态归属](../../../../../../../../skills/dev/dev-architecture/references/state-ownership.md)已含回填、重复和晚到。[规格模板](../../../../../../../../skills/dev/dev-spec/references/spec-template.md)能写影响关系 | [设计理由模板](../../../../../../../../skills/dev/dev-architecture/references/rationale-template.md)没有把图上的读写方向、失效点和失败终态交给审核人核对。笼统写「缓存预览」看不出跨越了用户确认和锁两道边界 |
| 计划与复核 | [计划核对](../../../../../../../../skills/dev/dev-plan/references/plan-review.md)会回读覆盖与依赖。[两轴审查](../../../../../../../../skills/dev/dev-review/references/two-axis-review.md)有统一比较点和独立判断 | 两个人分别看一半，仍可能都没从规格追到同一张票的反例。大任务要在实现前对同一输入各自走完全程 |
| 工程约束 | [防错方法](../../../../../../../../skills/dev/dev-guardrails/references/recurring-corrections.md)从发现错误开始。[路径规则](../../../../../../../../scripts/check-persistence-roots.mjs)与[合法交接对照](../../../../../../../../tests/persistence-roots.test.mjs)已有样板 | 设计刚决定谁能写，便可提取可判定的依赖限制。静态规则能查引用，无法保证拿锁后的文件状态 |
| 测试 | [行为判据](../../../../../../../../skills/dev/dev-guardrails/references/behavior-tests.md)检查能否发现真实损坏。[替身契约](../../../../../../../../skills/dev/dev-tdd/references/test-doubles.md)优先测试库并要求校准 | [依赖设计第 2 至 4 类](../../../../../../../../skills/dev/dev-architecture/references/dependency-design.md)直接推荐替身、内存适配器和模拟。[缺陷回归第 2 步](../../../../../../../../skills/dev/dev-tdd/references/bug-regression-tdd.md)倾向最近的窄检查。单测可能根本没有第二个写入者 |
| 发布核验 | [巡检方法](../../../../../../../../skills/ops/ops-inspect/references/inspection-method.md)已限定目标、时间和未知项。[发布记录](../../../../../../../../skills/ops/ops-deploy/assets/release.md)已经分列版本、健康和业务 | 需要用混版材料验证现有方法能否拒绝误判。例如 B2 已部署，附上的成功回执却属于 A1。现阶段没有证明现有技能一定会选错 |

另有两条可以绕开工作流的直达路径。[按请求实现](../../../../../../../../skills/dev/dev-build/references/implement-request.md)允许没有独立规格的明确工单直接实施，[测试先行](../../../../../../../../skills/dev/dev-tdd/SKILL.md#明确当前切片)允许小切片仅用几句话说明。两者对恢复原约定都有价值。对新增行为，01 需验证是否先把业务承诺落到同一 Change 的目标或规格。已有充分目标时直接沿用。入口索引见[构建方法](../../../../../../../../skills/dev/dev-build/references/method-index.md)。

## 三种证据保护不同承诺

- [安装事务集成检查](../../../../../../../../tests/install-progress.test.mjs)从 `createInstaller` 操作临时文件。在获取锁时创建原先不存在的本地技能，断言计划变化后保留新文件。取消时断言恢复快照和恢复期间不再响应取消。
- [交互集成检查](../../../../../../../../tests/interactive-progress.test.mjs)向 `interactive` 传入 `ui`、`choose` 和输出对象，能检查确认次数、进度、落盘。它不能证明真实终端的按键和信号行为。
- [真实页面旅程](../example.md#一次能否决错误方案的走查)是合成需求的测试设计。它通过等待期间和迟到后的页面状态识别旧订单闪现，尚未实际执行。

## 尚待实测的判断

以上为代码和文档核对。没有测量本仓测试层级占比、运行成本或计划复核收益。外部研究及其适用边界见[方法依据](sources.md)，技能格式与写作要求见[验收标准](standards.md)。实施时以[同题比较](../plan.md#如何判定技能变好了)验证有无改进。
