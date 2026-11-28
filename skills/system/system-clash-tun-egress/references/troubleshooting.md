# 已部署 TUN 后的连通故障

## 找到出问题的执行路径

1. 复现用户的原应用、页面和网络环境，记录实际报错。以 Orca 为例，客户端窗口可能在本机，浏览器流量却来自配对服务器或 SSH 工作区。用工作区或浏览器的执行位置和出口信息确认目标。若 Orca CLI 可用，使用 `orca tab list --environment <环境> --json` 识别原标签和 `loadError`。在 Linux 上先核对 CLI 路径，避免调用同名的 GNOME 屏幕阅读器。
2. 在实际出口主机上，用同一 URL 对比无显式代理的请求。尽可能沿用应用的用户和网络命名空间。记录 DNS、路由、TLS、HTTP 状态和下载是否完整。收到 HTTP `200` 后传输超时仍算失败。例如用以下命令核对 IPv4 HTTPS。

   ```sh
   curl -4 --noproxy '*' -sS --connect-timeout 5 --max-time 20 \
     -o /dev/null -w 'HTTP %{http_code} bytes=%{size_download} total=%{time_total}\n' "$url"
   ```

## 处理浏览器代理错误

如果同机探测成功而浏览器返回 `ERR_PROXY_CONNECTION_FAILED`，优先检查浏览器实际使用的代理地址、端口和监听状态。检查应用代理、环境变量和桌面用户的系统代理。GNOME 上以登录桌面的用户读取 `gsettings get org.gnome.system.proxy mode`，再核对 `org.gnome.system.proxy.http`、`https`、`socks` 子 schema 的 `host` 和 `port`。从 SSH 查询时使用已核实的桌面用户和会话总线。手动模式指向回环、对应端口为 `0` 且没有可用监听时，先核实该设置是否仍服务于其他应用。

整机已使用 TUN 且获准关闭失效的桌面代理时，保存旧值，以该桌面会话用户执行 `gsettings set org.gnome.system.proxy mode none`，再次读取确认。重载原失败标签页，检查实际文档及用户所需的控件是否加载。Orca 可用 `orca reload --environment <环境> --page <页面ID> --json`。若页面出现新的错误，记录新现象并继续按对应路径排查。复验使用原浏览器配置和会话数据。

## 确定剩余故障的位置

| 现象 | 下一步 |
| --- | --- |
| 普通请求可用，绑定物理 IPv4 地址的请求超时 | 比较带源地址和默认源地址的路由，按 [Linux 切换方法](linux-cutover.md#3-接管路由并收束)验证本机路由回退。保留强制物理直连的封闭 |
| 少数站点超时 | 在同一主机分别测试 TUN 路径和已有的 Clash 回环代理，确认两次使用同一节点。显式代理仅用于对照。两条路径均失败时，检查共同的解析、上游和目标站点。另一台机器成功只能证明它的出口可达 |
| 返回 HTTP `403`、挑战页或资源加载失败 | 核对响应来源、实际失败的资源和浏览器错误。用真实页面完成验收，并按证据记录出口、站点策略或子资源故障。HTTP 状态本身无法定位防火墙 |
| DNS 有应答，非 DNS UDP 无响应 | 按[节点与 DNS](nodes-and-dns.md)核对实际选中节点的能力。按[验收方法](verification.md)观察请求是否进入 TUN、能否往返、物理网卡有无旁路。DNS 接管只说明 DNS 路径可用 |
| IPv6 查路由返回不可达 | 查核心 IPv6 设置、TUN 路由和物理网卡防火墙。保留现有防直连并在结果里注明公网 IPv6 覆盖缺口 |

记录原应用的复验结果、实际修改项及回退值，并逐项注明仍受当前节点能力、地址族或站点影响的请求。
