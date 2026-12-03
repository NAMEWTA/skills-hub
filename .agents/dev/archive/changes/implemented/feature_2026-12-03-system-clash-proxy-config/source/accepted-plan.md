# 合并为 `system-clash-proxy-config`

将 `system-proxy`、`system-clash-tun-egress` 和 `system-config` 合并为一个可独立安装的中文技能，覆盖 Windows、macOS 和 Linux。Clash 客户端统一管理订阅、节点和 TUN。主机防火墙负责在核心退出、TUN 消失或路由切换时阻断受保护流量。本次交付技能、脚本和离线验证，真实设备由你激活后应用。

## 技能入口与渐进式披露

`SKILL.md` 只保留任务选择、必要输入和完成条件，直接链接到对应方法。用户说“删掉这份订阅里的几个节点”，只加载订阅脚本方法。说“开启整机防泄漏”，才加载当前平台的防火墙、DNS、停机处理和回滚方法。说“把时区改成东京”，则直接进入地区设置。

保留旧技能中有现场依据的分层诊断、Linux 切换、浏览器 DNS 与 WebRTC、三平台地区设置和配置恢复方法，合并重复正文。移除 AI 分流、AI 策略组和 Codex／Claude CLI 配置教程。同步更新安装示例、`system-inspect` 路由、UI 元数据、来源映射和变更记录，三个旧安装名退出目录。

## 订阅覆写与节点整理

- 以你提供的脚本为底稿，交付可直接导入的 `assets/clash-override.js`，保留 `function main(config)` 入口。激活后，技能按指定订阅定位并写入专属覆写，备份已有内容，重载并读回最终生效配置。Clash Party 的脚本异常会回退到传入配置，因此验收要检查实际规则、DNS 和策略组。Clash Verge Rev 使用其订阅扩展入口。[Clash Party 配置生成源码](https://github.com/mihomo-party-org/clash-party/blob/8cf3515a20c0d73ceb077a9ab831e791fa4b8e6d/src/main/core/factory.ts) · [Clash Verge Rev 脚本文档](https://www.clashverge.dev/guide/script.html)
- 脚本顶部集中放置直连白名单、强制代理、节点删除条件和地区顺序。国内预置采用百度、哔哩哔哩、淘宝、京东和 QQ 的根域及 `www` 主站，可逐项删除。支持精确域名、后缀、带固定域名后缀的 `*`／`?` 通配符、IPv4、IPv6 和 CIDR。明确区分 `*.example.com` 与包含根域的 `+.example.com`。[Mihomo 路由规则](https://wiki.metacubex.one/config/rules/)
- 默认自动继承订阅中指向具体目标的 `DIRECT` 规则，用户指定的强制代理优先。整国、整进程、规则集及全匹配规则单独列出，按点名启用并保留所需依赖。删除原脚本中默认放行整个中国 IP 段、SharePoint 和示例域名的规则，普通流量统一命中 `MATCH,main`。
- 修复旗帜正则损坏、信息节点误判和节点与组重名。保留手选、测速、地区组和 `Other`，Telegram 默认跟随 `main`。节点可按名称、关键词、正则或地区删除，覆盖内联节点与 `proxy-providers` 的刷新结果。节点全部删空或 provider 暂时为空时，生成有效的拒绝策略，封住 Mihomo 空组的默认回退。[Mihomo 代理组配置](https://wiki.metacubex.one/config/proxy-groups/)

## TUN、DNS 与停机行为

| 运行状态 | 白名单 IP／网段 | 白名单域名 | 其他业务 |
| --- | --- | --- | --- |
| 主核心与 TUN 正常 | 直连 | 按域名直连，DNS 经当前节点 | 经 Clash TUN 和所选策略出站 |
| 主核心、TUN 或上游失效，会话辅助代理可用 | 直连 | 支持系统代理或显式代理的应用仍可按域名直连，备用节点仅承担 DNS | 阻断 |
| 主核心与会话辅助代理均不可用 | 仅明确列出的 IP／网段可直连 | 阻断 | 阻断 |

- 分别使用 Windows Defender 防火墙、Linux nftables、macOS PF 编写可部署和回滚的方法。先建立物理网卡默认拒绝，再启用 TUN。节点拨号例外限定到核心身份、实际端点、端口和协议，覆盖 IPv4、IPv6、UDP、已有连接和网卡切换。白名单网站按设计能看到本机公网 IP。
- 公共 DNS 和白名单业务的解析均经当前所选节点。移除原脚本的 `system`、国内直连解析、`#DIRECT` 和可能并行外发的回退路径。节点首次拨号使用已核实的端点 IP 或可信映射，并保留 TLS 主机名校验。验收看真实查询走过的节点和物理接口流量，DNS 检测网站显示的国家只作辅助信息。[Mihomo DNS 配置](https://wiki.metacubex.one/config/dns/)
- 按你选定的方式，激活时复用已安装的 Mihomo，启动一个**仅监听回环、随本次会话运行**的白名单代理，使用独立配置和备用 DNS 节点。客户端继续拥有唯一的 TUN，无需新增开机服务。辅助代理接收带域名的请求，只为命中白名单的目标解析和拨号。这样即使两个网站共用同一 CDN IP，也不会给其他应用开放整条 IP。备用解析失败时，新请求保持阻断。

## 地区设置与验收

地区设置按请求应用一次。可指定城市、时区、显示语言、地区格式、首选语言、浏览器语言及定位权限，也可明确要求按当前代理出口对齐。技能逐项记录原值、作用域、读回结果和恢复方法，并用浏览器实际呈现的时区与语言核对效果。需要重新登录的字段标记为待生效。

仓库内用脱敏订阅离线验证通配符边界、直连继承优先级、重复运行、节点删除、provider 空集、共享 CDN 和停机拒绝，再运行 `npm run check`、`npm run check:full` 与 `npm run check:package`。随技能交付三平台激活后的验收步骤，覆盖正常出口、DNS、核心退出、TUN 消失、备用 DNS 失败及恢复。本次只报告离线验证结果，三平台真机防泄漏状态留待激活后记录。
