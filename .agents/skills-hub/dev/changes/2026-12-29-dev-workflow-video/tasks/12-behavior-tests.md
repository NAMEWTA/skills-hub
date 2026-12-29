# 12 分开行为判据与测试实践

[用户第 9 项](../source/request.md#本轮指令) · [规格](../spec.md#2-至-11-入口与方法归属)

**交付**　通用判据和红绿重构各有归属，保留真实副作用反例。

**直接依赖**　无。

## 实施边界与调用方

保留 `skills/dev/dev-guardrails/references/behavior-tests.md` 对可观察接口、行为损坏能否触发失败、内部重构是否误报的完整判断和反例。`dev-tdd/references/behavior-tests.md` 作为应用案例，配合 `test-doubles.md`、`bug-regression-tdd.md` 与 `tdd-method.md` 演示从失败到修复再到重构。入口、索引与 `dev-build` 使用处沿用同一标准。

两份同名文件可以承担不同用途。逐段核对迁移前后案例，按实际归属调整材料映射与迁移表。禁止为了消除同名而删掉示例。

## 验收

- 用同一结账用例，错误金额、漏扣或重复向外扣款必须使测试失败，单纯重命名私有函数或重排内部步骤应通过。
- 对约定的外部支付只发生一次可断言次数。无契约的私有辅助函数调用次数不能成为成功条件。用同一对照演示测试替身适用边界。
- “帮我判断这组测试靠不靠谱”直接给判断。“按 TDD 修这个错误”有真实失败、修复及重构后的证据。单装任一包都能交付其范围。

## 验证入口

在隔离的本地 JavaScript 例子执行原行为、损坏行为、仅内部重构三种版本。观察失败原因和断言对象。执行 `node --test tests/skill-composition.test.mjs tests/materials.test.mjs` 核对结构与方法映射。

[实施结果与验证边界](../evidences/12-behavior-tests.md)
