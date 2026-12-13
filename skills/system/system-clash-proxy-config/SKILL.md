---
name: system-clash-proxy-config
description: 配置 Clash Party、Mihomo Party 或 Clash Verge Rev 的指定订阅覆写，整理或删除节点、继承具体直连白名单。按需在 Windows、macOS、Linux 建立 TUN 公网防直连、代理 DNS 和停机保护，排查应用出口差异，只读查询当前时区，或一次性调整宿主时区、语言及定位权限。
---

# Clash 订阅与整机出口配置

先区分查询与修改，核实目标主机。只查地区设置时按对应平台只读返回。涉及客户端或订阅时再核对相应目标。沿用已经给出的授权、白名单、节点和地区偏好。订阅可独立整理；只有启用整机保护才配置防火墙和会话代理。当前 shell、WSL、容器或 SSH 工作区可能与用户桌面位于不同主机。

| 用户要做的事 | 从这里开始 | 完成依据 |
| --- | --- | --- |
| 整理订阅、删除节点、修改白名单 | [指定订阅的覆写](references/subscription.md)和[可导入脚本](assets/clash-override.js) | 该订阅已挂载，刷新后可选节点、首命中规则和最终配置符合请求 |
| 开 TUN，异常时封住公网 | [整机切换](references/egress.md)，再读实际平台的方法 | 物理接口仅承载获准业务和核实的节点外层传输，故障时受保护请求失败 |
| DNS 随节点出站或排查泄漏 | [DNS 路径与验证](references/dns-workflow.md) | 观察到真实上游查询、所选叶节点和物理出口；分别核对系统与应用解析 |
| 客户端退出后仍要使用白名单网站 | [会话白名单代理](references/session.md) | 真实应用提交域名，备用代理仅承担解析，访问共享 IP 上的其他域名仍受阻 |
| 查询时区或按授权调整地区、语言及浏览器偏好 | [一次性地区设置](references/locale-workflow.md) | 查询只返回指定字段。修改后按实际作用域读回，涉及浏览器时核实可见结果，并说明待登录项 |
| 代理报错、慢、IPv6 或 UDP 路径异常 | [分层诊断](references/diagnosis.md)；按症状查[诊断资料](references/index.md) | 在原应用、主机和会话中复现并复验 |

用户只要求生成脚本时，交付可导入的文件和目标订阅挂载位置。已要求激活时，保存差异、备份和恢复入口，应用到真实持久来源并读回；只报告亲自核对的行为。公网白名单目标会看到本机出口。远程切换前保住独立管理路径，先装主机出口限制，再允许核心接管。

主机约定归 `.agents/skills-hub/system/<host>/`，脱敏运行原件按需放在 `temp/skills-hub/system/hosts/<host>/<主题>/<run-id>/`。系统 Change 使用[网络记录](assets/network.md)或[配置记录](assets/configuration.md)更新 `evidences/` 下与 task 同名的报告。订阅、节点凭据、控制密钥、完整有效配置和恢复副本存放在主机私有位置。
