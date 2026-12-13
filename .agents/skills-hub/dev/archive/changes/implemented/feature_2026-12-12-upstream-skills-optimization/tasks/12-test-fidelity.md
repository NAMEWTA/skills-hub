# 12 检查边界替身与日期用例失真

测试中模拟的返回值、异常、写入及时间与真实边界契约相容。

[规格 R3](../spec.md) · [逐文件影响](../source/upstream-delta.md) · [计划](../plan.md) · P1 · [已实施](../evidences/12-test-fidelity.md)

直接依赖为 [02](02-assessment.md)。使用 02 的来源分析与本地取舍。

## 范围与做法

dev-tdd 补充边界替身漂移反例。用经授权的脱敏实录、类型、官方文档或契约测试校准，保留独立预期值。日期稳定性归 dev-verify 的应用验证方法，补时钟来源、时区、语言与恢复，避免用同一误算逻辑产生预期。

只提炼上游可靠性方法，不移植来源专有命令和项目流程。

## 验收

- 构造真实 API 不可能返回的成功、取消错误、缺少写入三个替身。错误样例必须被契约检查识别。
- 跨月、跨年、夏令时、两种时区及语言重复运行，固定基线不漂移。异常结束后恢复时钟与环境。

## 核对入口

[materials/mattpocock-skills/zh/engineering/tdd/SKILL.md](../../../../../../../../materials/mattpocock-skills/zh/engineering/tdd/SKILL.md) · [materials/deepseek-harness/zh/dsh-ci-test-reliability/SKILL.md](../../../../../../../../materials/deepseek-harness/zh/dsh-ci-test-reliability/SKILL.md) · [skills/dev/dev-tdd/references/test-doubles.md](../../../../../../../../skills/dev/dev-tdd/references/test-doubles.md) · [skills/dev/dev-tdd/references/tdd-method.md](../../../../../../../../skills/dev/dev-tdd/references/tdd-method.md) · [skills/dev/dev-verify/references/verification-authoring.md](../../../../../../../../skills/dev/dev-verify/references/verification-authoring.md)
