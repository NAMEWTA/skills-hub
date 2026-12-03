# Linux 切换方法

适用于能够控制主机网络、服务和防火墙的 Linux 环境。以下以 systemd、cgroup v2、nftables 和 Clash Verge 服务模式为实现参考。沿用已经交付同样保障的现有实现。

## 1. 查明当前路径和所有者

- 通过已有可信 SSH 主机密钥及登记信息核对身份。以 `SSH_CONNECTION` 和控制端的实际源地址核对回程，使用 `ip -4 route get` 或 `ip -6 route get` 读出接口、源地址和下一跳。找到控制台、带外入口或能脱离 SSH 会话运行的回退机制。
- 读 `ip -br address`、IPv4 和 IPv6 的 `ip rule` 与各路由表、`nft list ruleset`，核对网络管理器、接口绑定、现有标记、VPN、解析器及 Docker 等转发路径。查询 `systemctl show` 和进程所属 cgroup，确定谁启动核心、用哪个配置、是否已有占用的 TUN、controller 及端口。
- 按真实排路确认允许的内网前缀与接口。私网地址可能由旧 VPN 提供。回程经 VPN 的管理入口要先迁移并重新登录验证。按目标用途把 ULA、链路本地地址、DHCP 和邻居发现列入必要例外。公网地址上的管理路径属于额外例外，需与用户的防直连要求核对。

## 2. 建立可回退的出口限制

保存实际会改动的配置、路由、规则与单元状态，配置备份保留原权限。装载前用 `nft -c -f <规则文件>`、内核的配置检查命令和 `systemd-analyze verify <单元>` 验证对应产物。通过现有机制设定独立的定时回退，例如在适用的 systemd 主机上用 `systemd-run --on-active=<时限>` 启动已核对的回退脚本。回退应恢复管理路由和可用的本地服务，并保留已要求的公网封闭。确认定时任务有权限、已启动且时限覆盖验收操作。

优先使用一张独立的 `inet` 表，在 `output` 和适用的 `forward` 基础链上实施默认丢弃。根据实际流量和已有规则选择优先级，一次事务装载本表。保留其他表和既有安全策略。

| 路径 | 放行条件 |
| --- | --- |
| 本机回环和 TUN | 经已核实的回环或指定 TUN 接口。以接口名匹配可在 TUN 尚未创建时装载规则 |
| 内网和管理 | 目标地址属于获准前缀并经对应接口。根据实际链路放行需要的控制报文 |
| 节点传输 | 主机 `output` 经获准物理接口，发送套接字属于核心服务 cgroup，匹配该节点使用的路由标记和远端 IP、协议、端口 |
| 其余物理出口 | 丢弃并计数，覆盖 IPv4 和 IPv6。避免把公网的已建立连接作为通用例外 |

节点匹配可用 `socket cgroupv2` 加 `meta mark`，并用地址和端口组合集合分别描述 TCP、UDP。优先在基础表中留下默认拒绝的节点链，待服务 cgroup 创建后由服务启动前步骤绑定实际规则，每次服务重建 cgroup 时刷新匹配。需要提前回到物理路由的节点套接字使用经核对的独立 `fwmark` 策略。公网应用访问同一节点地址时仍须经 TUN 或被拦截。Docker 的防火墙和 NAT 结合实际 `forward` 路径验证，直接接入物理层的桥接、macvlan、虚拟机或独立命名空间需要沿各自出口检查。

开机应在物理外联前装载规则，核心启动依赖规则加载成功。检查网络管理器与防火墙服务的实际拉起和排序关系，测试守护进程重启与防火墙规则重载。仅有 `enabled` 或 `Before=network-pre.target` 不能单独证明启动顺序或装载失败时的保护。

## 3. 接管路由并收束

- 确保只有预期核心接管 TUN。遇到设备占用先查接口所有者，处理授权范围内的旧实例，或使用一个空闲且持久的接口名，并同步防火墙。配置自动路由，版本支持时开启严格路由，按核实的私网 CIDR 做排除。选择优先级、表号和标记前核对现场占用。
- 从真实客户端设置和有效的订阅扩展或覆写维护获准变更的持久配置。生成文件只可作为首次启用或恢复服务时的暂存输入，变更后要验证客户端重新生成的结果。要验证 TUN 接管，先用无显式代理的探测确认路径。桌面应用仍报代理错误时，检查实际登录用户的系统代理和应用代理。
- 比较 `ip -4 route get <公网地址>` 与 `ip -4 route get <公网地址> from <物理IPv4地址>`。若后者落到物理默认路由，且防直连规则使请求失败，试加一条本机流量的 TUN 路由回退规则，例如 `ip -4 rule add pref <空闲优先级> iif lo lookup <TUN表>`。按实际规则选择优先级，保留内网查表、核心已标记的节点拨号及 TUN 已有规则的优先顺序。确认此规则在主路由表的最终默认查找之前命中，且优先级由现有开机入口管理。
- 在可回退的试验中验证绑定源地址的 HTTPS、内网 SSH 和核心上游拨号。通过后将规则并入现有的开机路由加载入口，保存原配置及精准删除该条规则的回退命令。TUN 表缺失时仍由防火墙封闭公网。显式绑定物理设备的旁路继续按[验收方法](verification.md)测试。
- 先验收 TUN、DNS、SSH 和业务路径，再停用用户要求退役的 VPN。识别 `wg-quick`、NetworkManager 或其他真正的启动者，移除相应启动定义及活动配置，把需要回退的配置存到受保护位置。检查旧接口、路由、策略规则和软件内排除项。清理后复验新 SSH 和公网路径，避免把旧 VPN 的前缀默认判为已废弃。

## 会话域名和固定地址

激活[会话助手](session.md)时，将其置于独立的短期 cgroup 或专用 UID。给具名 direct 出站与备用叶设置本机未占用的 routing-mark，物理查表只服务于相应身份和标记，主核心回环 SOCKS 依旧走 lo。用 `ip rule` 与 `ip route get <目标> mark <标记>` 核对；设置标记需要的能力只赋给对应受控实例。

在独立 inet 表的 output 默认丢弃链中，用 `oifname`、`socket cgroupv2 level <层> "<实际组>"`、`meta mark` 与节点地址／L4 协议／端口限制主核心及助手备用叶。白名单助手具名 direct 标记另匹配助手身份及已核准业务端口，普通进程不能获得该许可。固定业务地址由 v4／v6 区间集合放行，并扣除强制代理和公共 DNS 端点；对 localhost 和 TUN 单独放行。在 forward 链只允许约定的容器进入 TUN 及获准的固定例外。`nft -c -f <候选>` 后用单笔 `nft -f <候选>` 发布本表，复核出口计数和已有连接，不添加通用 established 放行。结束助手时先撤销对应物理规则，再释放其身份。

以下是 output 链的匹配顺序示例。接口名、专用 UID、标记和文档地址均需替换；这里以 TCP 外层与 IPv4 例外演示，一条端点规则只授权一个组合。补上现场管理、链路控制、IPv6 例外及所需 forward 规则后，再用上面的候选检查与回退流程。

```nft
table inet clash_egress {
    set protected4 { type ipv4_addr; flags interval; elements = { 1.1.1.1 }; }
    set fixed4 { type ipv4_addr; flags interval; elements = { 192.0.2.40 }; }
    chain output {
        type filter hook output priority filter; policy drop;
        oifname "lo" accept
        oifname "clash-tun" accept
        oifname "eth0" meta skuid 970 meta mark 0x4101 ip daddr 192.0.2.10 tcp dport 443 accept
        oifname "eth0" meta skuid 971 meta mark 0x4102 ip daddr 192.0.2.11 tcp dport 443 accept
        oifname "eth0" ip daddr @protected4 counter drop
        oifname "eth0" meta l4proto { tcp, udp } th dport { 53, 853 } counter drop
        oifname "eth0" meta skuid 971 meta mark 0x4103 meta nfproto ipv4 tcp dport { 80, 443 } accept
        oifname "eth0" ip daddr @fixed4 tcp dport { 80, 443 } accept
        counter drop
    }
}
```

只在服务确实有独立 UID 时使用 `meta skuid`。共用身份时采用前述实际 cgroup 匹配。助手的广地址业务许可必须位于相应地址族的保护目的及 DNS 拒绝规则之后。主备节点真实使用 UDP 时为其外层单列身份与 UDP 端点。
