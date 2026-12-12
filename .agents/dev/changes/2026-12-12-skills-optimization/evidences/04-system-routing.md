# 04 System 查询与跨平台分流

2026-12-12 · [任务票](../tasks/04-system-routing.md) · [场景 V09–V10](../validation.md#场景) · [联合验收](../evidence.md)

在 `b522880d` 基线上核对 A08–A11。本票在所述范围内通过。

入口、界面提示和地区参考对读确认，查询时区只核目标主机和字段，不先找订阅。实际修改才核授权、恢复与可见结果。

复核 Ubuntu 只审计、Windows C 盘候选、macOS 缓存和只查进程 CPU 四种输入。前两份平台政策保留各自边界，跨平台仍归本技能，单查 CPU 转 system-inspect。两份技能包重装后与源码完全一致。

文案和安装检查通过。本次没有修改时区、网络、代理或缓存。Mihomo 的三项集成测试在当前环境跳过。

组合检查原件位于本地 `temp/dev/2026-12-12-skills-optimization/integration/local/`。
