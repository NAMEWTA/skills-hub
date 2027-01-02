---
name: system-clash-proxy-config
description: 配置 Clash Verge Rev、Clash Party 或 Mihomo Party 的订阅扩展脚本、编辑规则、直连白名单、地区分组与超时切换。排查加了白名单仍打不开网站、连接被关闭、网页空白或一直转圈。排查 Windows 切换节点后 DNS 泄露、严格路由重启后失效，核对 TUN 持久化与断网风险。验证 Codex、AGY 出口差异及微信图片发送超时等应用直连 IP 问题。按需设置整机停机保护、会话代理或系统地区偏好。
---

# Clash 订阅与整机出口配置

先核实目标主机、实例和任务范围。当前 shell、WSL、容器或 SSH 工作区可能与用户桌面不同。复用已有授权和名单，区分只读、方案、生成、应用。不要从报错摘录执行用户原本发给别的应用的命令。

## 指定剧本

- [clash-routing](playbook/clash-routing.md) 识别 Clash 订阅，配置直连白名单、地区分组、DNS 与 TUN，验证应用路由并按需回退。
- [windows-dns-leak](playbook/windows-dns-leak.md) 排查切换节点后仍显示运营商 DNS 的原因，核对 Verge 虚拟网卡设置、退出回写和重新加载结果。
- [app-ip-routing](playbook/app-ip-routing.md) 排查应用直连 IP 时的超时，按程序路径、国内 IP 和 TCP 端口配置并验证例外。

## 单项任务

| 用户要做的事 | 从这里开始 | 完成依据 |
| --- | --- | --- |
| 加了直连仍打不开网站，或页面一直转圈 | [单站访问故障](references/diagnosis.md#单站访问故障)，先查实际出站，再决定是否改名单 | 在原浏览器复验原链接，核对关键资源、接口与用户要看的内容 |
| 整理订阅、删除节点、修改白名单 | [指定订阅的覆写](references/subscription.md)和[可导入脚本](assets/clash-override.js) | 该订阅已挂载，刷新后可选节点、首命中规则和最终配置符合请求 |
| 开 TUN，异常时封住公网 | [整机切换](references/egress.md)，再读实际平台的方法 | 物理接口仅承载获准业务和核实的节点外层传输，故障时受保护请求失败 |
| DNS 随节点出站或排查泄漏 | [DNS 路径与验证](references/dns-workflow.md) | 观察到真实上游查询、所选叶节点和物理出口；分别核对系统与应用解析 |
| 客户端退出后仍要使用白名单网站 | [会话白名单代理](references/session.md) | 真实应用提交域名，备用代理仅承担解析，访问共享 IP 上的其他域名仍受阻 |
| 查询时区或按授权调整地区、语言及浏览器偏好 | [一次性地区设置](references/locale-workflow.md) | 查询只返回指定字段。修改后按实际作用域读回，涉及浏览器时核实可见结果，并说明待登录项 |
| 代理报错、慢、IPv6 或 UDP 路径异常 | [分层诊断](references/diagnosis.md)；按症状查[诊断资料](references/index.md) | 在原应用、主机和会话中复现并复验 |

只生成时交付可导入文件和挂载位置。激活时记录差异、私有备份和恢复办法，分别验证持久来源与活动连接。先保护现用管理路径，不停止唯一的 TUN 做故障演示。只有明确需要整机保护才走防火墙和会话代理分支。直连业务可看到本机公网出口。

主机约定归 `.agents/skills-hub/system/<host>/`，脱敏运行原件按需放在 `temp/skills-hub/system/hosts/<host>/<主题>/<run-id>/`。系统 Change 使用[网络记录](assets/network.md)或[配置记录](assets/configuration.md)更新 `evidences/` 下与 task 同名的报告。订阅、节点凭据、控制密钥、完整有效配置和恢复副本存放在主机私有位置。
