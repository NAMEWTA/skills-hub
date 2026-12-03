# macOS PF 出站保护

由主机管理员通过此版本自带的 `pfctl` 和 `man pf.conf` 管理。先查 `sudo pfctl -s info`、`sudo pfctl -sr -v`、`sudo pfctl -s Anchors`、`sudo pfctl -ss`、`scutil --nwi`、`scutil --dns`、`route -n get default` 及 IPv6 路由。定位当前 PF 所有者、Apple／VPN 既有 anchors、跳过的接口、实际 utun 编号和所有可上网接口。保存实际会改的规则文件、加载入口、权限和 PF 初始启用状态。

在现有主规则的过滤区、其他可能提前放行流量的 quick 规则前接入命名 anchor，并在原所有者的持久入口加载它。主规则须确实调用该 anchor。安装前分别用 `sudo pfctl -nf <主配置候选>` 与 `sudo pfctl -a skills_hub_clash -nf <anchor候选>` 检查。以下示例说明顺序；在私有副本中替换变量和表内容，补齐现场所需链路控制。PF 表项用经核实的数值地址。

```pf
wan = "en0"
tun = "utun6"
node_uid = "_mihomocore"
helper_uid = "_mihomoallow"
table <fixed_business> persist
table <node_tcp_443> persist
table <protected_destinations> persist
pass out quick on lo0 all
pass out quick on $tun all keep state (if-bound)
pass out quick on $wan proto tcp to <node_tcp_443> port 443 user $node_uid keep state (if-bound)
block drop out quick on $wan to <protected_destinations>
block drop out quick on $wan proto { tcp, udp } to any port { 53, 853 }
pass out quick on $wan proto tcp to port { 80, 443 } user $helper_uid keep state (if-bound)
pass out quick on $wan proto tcp to <fixed_business> port { 80, 443 } keep state (if-bound)
block drop out quick all
```

- 装载时将实际强制代理地址、数字 DoH 和其他已知公共解析器填入 `protected_destinations`，填入核实的固定业务和节点集合。给主核心和助手备用叶的每个获准端点在显式丢弃前添加专属身份、地址、端口、协议许可。按实际网卡加入必要的 DHCP、NDP、管理会话。底部默认丢弃涵盖新出现的物理接口。
- PF 的 user 匹配用于能归属本地套接字的 TCP／UDP。主核心与域名助手使用可区分的专用运行身份，仅该助手的受控配置能从物理接口连接获准域名；普通用户不能用此身份启动自选配置。用户桌面 UID 或所有 root 进程不能作为通用业务例外。现场客户端若与其他服务共享 root，先落实独立身份或已部署的原生过滤能力，再启用对应许可。GUI 管理订阅与 TUN。
- 经原 PF 所有者加载一次主配置，后续只替换本 anchor，例如 `sudo pfctl -a skills_hub_clash -f <候选>`。如由本轮取得 PF 启用引用，用 `pfctl -E` 保存它返回的 token。核对 `pfctl -a skills_hub_clash -vvs rules` 及 counters。原有浮动 state 可能绕过新规则；先停止相应业务，在切换窗口用 `pfctl -k <源> -k <目的>` 只撤销对应状态，重新测试既有和新连接。
- utun 编号会重用。换网、客户端重建 TUN 或其他 VPN 启动前，先从保护规则撤下旧接口许可，由现有管理入口识别新接口再更新。不可直接放行所有 utun。重启时核实当前 PF 所有者是否在外联前加载并启用规则；若该主机的启动链无法达到此条件，就单独记录开机窗口。
- 检查当前网络服务的系统 DNS、浏览器安全 DNS 和 PAC。用物理接口抓包和 PF 计数验收，特别覆盖同一 CDN 上未列入白名单的主机、DNS 查询与绑定 en0 的普通进程。

恢复时保住管理和封闭路径，撤下 PAC／助手，恢复原 DNS 及本轮修改的主规则调用点；由原所有者加载先前版本并核对其他 anchors。只移除本轮规则和状态。若本轮持有 PF 启用 token，用 `pfctl -X <token>` 释放自己的引用。其他管理者的规则、PF 启用引用及全局 states 由原所有者管理。
