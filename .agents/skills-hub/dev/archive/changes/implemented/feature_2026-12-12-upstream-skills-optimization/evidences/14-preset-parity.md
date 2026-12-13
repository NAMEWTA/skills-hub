# 14 逐预设核对

[任务](../tasks/14-preset-parity.md) · [规格](../spec.md) · [逐文件依据](../source/upstream-delta.md)

[双宿主对照](../../../../../../../../skills/dev/dev-review/references/host-parity.md)按已承诺能力列出配置并集，补齐生成前提和单端证据。

`temp/dev/opt-main/practice.mjs` 以同一输入生成两份模拟配置。默认档相同，旧的工具次序例外已失效。第二档删去 `second.query`，即使默认档通过仍能定位缺项。调转 `second.tools` 时检测到顺序差异。

只保留一端回执时，已验证范围仅为这一端，另一端标未知。独立契约不强求对齐。这里测试的是配置差异判据，实际技能发现结果另见 [26](26-host-discovery.md)。
