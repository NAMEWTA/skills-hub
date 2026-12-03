# Windows 原生出站保护

使用管理员原生 PowerShell 和正在运行的 Windows Defender 防火墙。检查管理策略来源、Domain／Private／Public 三类配置文件、Hyper-V／WSL 的边界和 Windows 服务模式下实际拨号的核心映像。识别物理网卡与 TUN 的 InterfaceIndex、接口别名及路由，记录即将变化的网卡和网络类别。

```powershell
Get-NetAdapter -IncludeHidden
Get-NetRoute -AddressFamily IPv4
Get-NetRoute -AddressFamily IPv6
Get-NetFirewallProfile -PolicyStore ActiveStore | Select-Object Name,Enabled,DefaultOutboundAction,AllowLocalFirewallRules
$outbound = Get-NetFirewallRule -PolicyStore ActiveStore -Direction Outbound -Enabled True -Action Allow
$outbound | Get-NetFirewallApplicationFilter
$outbound | Get-NetFirewallAddressFilter
$outbound | Get-NetFirewallPortFilter
$outbound | Get-NetFirewallInterfaceFilter
```

对每条可走物理接口的规则按实例关联应用、服务、地址、端口、接口、配置文件及策略来源。`DefaultOutboundAction Block` 仍允许现有显式 Allow；覆盖整个物理接口的显式 Block 又优先于与它冲突的 Allow。先调整确有冲突且属于本机的宽 Allow；GPO/MDM 强制放行或禁止本地规则时，在其真实所有者处理。检查 IPsec 绕过和其他 WFP 提供者。无法约束的接口留作未覆盖。

## 切换

1. 在本机私有位置保存 `Get-NetFirewallProfile -PolicyStore PersistentStore` 的三项原值、将动到的具名规则状态及系统 DNS／代理设置。准备只恢复这些值的本地回退；隔离切换期间的外部业务，准备救援控制台。
2. 建立本次唯一命名的规则组。下例变量从目标机填入，节点用实际物理传输协议。一个节点仅放行自己的地址端口组合，多个节点分别建规则。仅给核实的 TUN 网卡添加传输许可；TUN 尚未创建时保持默认拒绝，待创建、核对再放行。

```powershell
$groupName = 'SkillsHub Clash Egress'
New-NetFirewallRule -DisplayName "$groupName TUN" -Group $groupName -Direction Outbound -Action Allow -Profile Any -InterfaceAlias $tunAlias
New-NetFirewallRule -DisplayName "$groupName node" -Group $groupName -Direction Outbound -Action Allow -Profile Any -InterfaceAlias $uplink -Program $coreExe -RemoteAddress $nodeIP -Protocol $outerProtocol -RemotePort $nodePort
Set-NetFirewallProfile -Profile Domain,Private,Public -Enabled True -DefaultOutboundAction Block
```

3. 为核实的回环、DHCP 客户端服务、IPv6 链路控制和远程管理分别建立狭窄许可。为固定业务地址用 `-RemoteAddress`、`-InterfaceAlias` 及相应协议／端口创建 Allow。DNS 端口及已知 DoH 目的地址优先留给代理；不要给整个系统 DNS 服务放行任意远端。检查 DNS Client、多网卡查询、浏览器安全 DNS 及 WinHTTP。系统 DNS 使用能接收标准 53 的已验证入口，不能把带 `:1053` 的字符串填进网卡 DNS。
4. 会话助手的白名单业务拨号需要与 GUI 核心分别识别。用独立受控映像路径、NTFS ACL 和专用运行身份隔离同款 Mihomo，核对有效的应用／用户条件。节点程序、助手配置和启动参数只允许该身份及管理员控制；普通应用不能借同一授权映像加载另一份配置。助手 DNS 备用拨号按其单一批准端点放行，助手的业务许可只给受控域名转发器和实际需要的服务端口。不要给所有 `node.exe`、所有用户或整个 GUI 安装目录放开物理外联。不能隔离身份时，保持物理拒绝，标出停机域名功能受限。
5. 用另一条连接核实管理路径，检查实际 ActiveStore 及防火墙丢弃日志，结合 pktmon／网络抓包确认物理接口。覆盖换网导致的 Public 配置文件、已建立连接、关闭核心、TUN 消失及睡眠恢复。WSL2／Hyper-V 转发按对应虚拟交换机或 Hyper-V 防火墙策略另测。

## 恢复

保留独立管理路径，先停止本轮助手、还原 PAC／DNS 和客户端挂载。需要继续封闭时保留默认拒绝，重建原有受保护出口再切换。明确解除保护后，逐一还原三类配置文件原先的 DefaultOutboundAction、Enabled 值和本轮禁用的规则，检查活动规则后精确删除本轮组 (`Get-NetFirewallRule -Group $groupName | Remove-NetFirewallRule`)。并发修改的字段先核实，恢复后验证原应用。
