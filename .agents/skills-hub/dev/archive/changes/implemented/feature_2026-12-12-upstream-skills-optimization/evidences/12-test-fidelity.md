# 12 替身与日期边界

[任务](../tasks/12-test-fidelity.md) · [规格](../spec.md) · [逐文件依据](../source/upstream-delta.md)

[边界替身](../../../../../../../../skills/dev/dev-tdd/references/test-doubles.md)增加契约校准。[验证方法](../../../../../../../../skills/dev/dev-verify/references/verification-authoring.md)明确时钟来源、时区、语言和异常恢复。

运行 `node temp/dev/opt-main/practice.mjs`，独立合约拒绝成功却缺回执、把取消换成普通错误、成功后没有写入三个替身。采用合成边界，未连接支付、邮件等外部系统。

在 Node.js 24.21.0 用 Date 模拟时钟和真实 Intl，覆盖元旦、纽约夏令时跳时前后、月末的 UTC 瞬间。纽约与台北、en-US 与 zh-TW，各重复 2 次，共 32 个年月日及小时断言。首次主动抛错后及其余轮次均恢复原时钟。结果见 `temp/dev/opt-main/practice.log`。
