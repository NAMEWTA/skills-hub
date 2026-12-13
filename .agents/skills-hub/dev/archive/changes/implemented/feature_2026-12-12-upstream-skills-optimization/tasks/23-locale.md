# 23 补齐合并后客户端与地区设置边界

查询地区设置不会写备份，现有代理配置的各入口仍指向有效方法。

[规格 R5](../spec.md) · [逐文件影响](../source/upstream-delta.md) · [计划](../plan.md) · P1 · [已实施](../evidences/23-locale.md)

直接依赖为 [02](02-assessment.md)。使用 02 的来源分析与本地取舍。

## 范围与做法

复核 Speculo 的客户端 7 行与地区 4 行。继续维持已合并入口和按客户端、宿主、用户层区分的可选参考。查询只读，值相同时不写，确需变更才保存必要原值。权限拒绝不绕过系统接口。回退前核实未覆盖用户后续更改。

原文的外部工具、平台例外和跨机照搬不直接引入。保留本地已经验证的适用范围。更新来源说明中仅取用了误判对照的条目，修正 network-performance 的重复词。

## 验收

- 检验只读、无变化、缺少语言包、仅时区、需要重新登录、回退前用户重排语言等情况。账号、语言及其他设置不随时区变动。
- 在隔离夹具运行两份专项测试，检查实际生效层与配置不一致、旧配置残留及工具缺失。引用前次归档的同范围证据。未接入真实订阅和系统设置时不作现场成功结论。

## 核对入口

[skills/system/system-clash-proxy-config/SKILL.md](../../../../../../../../skills/system/system-clash-proxy-config/SKILL.md) · [skills/system/system-clash-proxy-config/references/locale-workflow.md](../../../../../../../../skills/system/system-clash-proxy-config/references/locale-workflow.md) · [skills/system/system-clash-proxy-config/references/network-performance.md](../../../../../../../../skills/system/system-clash-proxy-config/references/network-performance.md) · [skills/system/system-clash-proxy-config/references/dns-workflow.md](../../../../../../../../skills/system/system-clash-proxy-config/references/dns-workflow.md) · [tests/clash-proxy-config.test.mjs](../../../../../../../../tests/clash-proxy-config.test.mjs) · [tests/clash-session-dns.test.mjs](../../../../../../../../tests/clash-session-dns.test.mjs)
