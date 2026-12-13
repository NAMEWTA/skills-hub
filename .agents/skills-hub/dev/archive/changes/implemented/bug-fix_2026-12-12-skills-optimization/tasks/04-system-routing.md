# 04 System 的查询入口与跨平台清理

已完成获选范围的本地验收，见[结果与限制](../evidences/04-system-routing.md)。承担[规格 R2](../spec.md#r2-修正决定行动的冲突) 的 System 部分。直接依赖为无。

交付后，查询时区仅需核实主机与所需字段。处理缓存时按实际操作系统进入对应方法。仅查看资源占用时不触发清理。

## 实施范围

按[共同约定](../plan.md#备份与恢复)备份 [A08–A11](../proposals/01-corrections.md#a08) 四个文件。只改地区入口、默认提示及 Linux、Windows 清理策略的例子。沿用[地区参考](../../../../../../../../skills/system/system-clash-proxy-config/references/locale-workflow.md)和[清理主入口](../../../../../../../../skills/system/system-cleanup/SKILL.md)规定的验证、恢复与授权条件。

查询不要求提供订阅。确实修改时分辨用户、系统和浏览器的作用域，核实需要重登的项。清理前先分辨 WSL、容器、远程会话和实际桌面。保留删除候选、明确授权、不可逆风险和结果核实。

## 验收

- [x] [V09](../validation.md#场景) 的只读时区输入不触发索取订阅、调整系统、修改代理或发起无关网络验证。浏览器变更仍要求核实实际效果。
- [x] [V10](../validation.md#场景) 覆盖 Windows、macOS 和 Linux 的正反例，纯进程观察转 system-inspect。每个分支均可追到具体方法。
- [x] 本票用静态样例和入口对读证明路由。不删除文件、不提升权限、不改本机时间或网络。没有实机验证时明确其限制。
