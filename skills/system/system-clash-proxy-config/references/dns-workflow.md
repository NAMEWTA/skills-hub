# DNS 与节点出口

保护路径从应用实际使用的解析器开始。记录系统 stub、网卡或 TUN、内核 DNS、加密 resolver 的连接、策略组和最终叶节点。直连业务的目的站会看到本机公网地址；其 DNS 查询仍应从所选节点发出。递归服务商、anycast 和转发会影响检测站显示的国家。分开验证真实查询和传输路径。

## 两种节点引导边界

先核对节点地址。数字地址或已核实映射可以使用下文的拒绝式引导。若只有域名节点，又要求所有启动解析依赖尚未建立的 main，冷启动会形成循环。允许单独的节点解析例外时，按[地区剧本参数](verge-policy.md)设置数字 DoH，仅节点引导使用 `#DIRECT`。递归服务商会看到节点查询。既不允许直连解析也没有已验证引导路径时，保留原可用链路，先解决引导条件。

## 通用模板及冷启动

- [订阅脚本](../assets/clash-override.js)将 `nameserver`、`direct-nameserver` 和 `default-nameserver` 绑定到同一个数字 DoH 和 `#main`。使用服务证书覆盖的地址。保留数字 resolver 到 main 的优先规则。终端选择固定地区时确认 main 的最终叶子；All 的自动测速可能跨地区切换。测试时使用新的域名、连接和时间窗口。
- `proxy-server-nameserver: ["rcode://refused"]` 让意外的节点域名解析失败。冷启动需要至少一个真实的数字端点，或经受保护路径验证的节点名到 IP 映射。核对有效 hosts、节点原主机名、SNI、证书、TTL 和刷新时间；发生变化按[节点轮换](nodes-and-dns.md)切换。无法安全取得首个节点时保留封闭。首次 provider、订阅、Geo 文件以及 GUI 更新和图标等下载也受物理防火墙约束，可使用已验证的受保护路径或本地缓存。
- 生成配置中检查 `nameserver-policy`、`proxy-server-nameserver-policy`、`direct-nameserver`、`fallback`、`hosts`、ECS 参数和每个 `#组名`。GUI 或缓存的编辑表单可能重新引入 `system`、DHCP 或物理直连的解析器；递归合并的空 map 可能保留旧键。仅在精确的受信范围处理企业 split DNS。普通业务解析、DIRECT 业务解析、节点引导各自有取证点，见[字段表](dns-fields.md)。
- 本地回环监听和 UDP／TCP 53 劫持同时核查。系统 DNS 的标准网卡设置通常只接受 IP；如要把它指向 `127.0.0.1`，需有真实 53 端口的本地 stub 转发到内核，或使用已验证的原生 TUN DNS 配置。按[平台 DNS](platform-dns.md)核对同网段路由器、IPv6、多网卡和容器。浏览器单独启用的 DoH、QUIC、DoT／DoQ 不经过普通 53 劫持，其外层连接也必须经 TUN。白名单业务不得开放物理公共 DNS；审阅白名单内同时提供 DoH 的服务，必要时把该主机强制走 main。
- 停机时只允许[白名单助手](session.md)为能识别的域名通过独立代理访问核准 DoH。将备用服务器填入 Mihomo 的 `dns.fallback` 可能导致并行发送；会话助手用的是 DNS 专用的代理组。缓存命中与新查询分别记录。

## 检查一次真实回答

Windows 切换节点后仍出现本地运营商 DNS 时，先做[系统、虚拟网卡、代理与加密上游对照](../playbook/windows-dns-leak.md#2-用互不重复的测试名做对照)。系统返回 Fake-IP 和 TXT 通过 DoH 都可能与另一份查询外泄同时发生。

激活时用获准的唯一测试名通过系统和原应用查询，核对核心日志与物理接口。收到 fake-ip 只说明映射成功，可另查无缓存的 TXT、A 或 AAAA 并观察真实上游。当需要隔离 TLS、HTTP 和 DNS wire 各层时，在本机私有运行目录生成一个 DNS 请求。以下 Node.js 示例仅写入新文件，示例域名换为获准的测试名；`type=28` 为 AAAA。

```js
import { writeFileSync } from "node:fs";
const labels = "example.com".split(".");
const type = 1;
const header = Buffer.from("4a3101000001000000000000", "hex");
const qname = labels.flatMap(label => {
  const bytes = Buffer.from(label, "ascii");
  if (!bytes.length || bytes.length > 63) throw Error("域名标签无效");
  return [Buffer.from([bytes.length]), bytes];
});
writeFileSync("dns-request.bin", Buffer.concat([header, ...qname, Buffer.from([0, 0, type, 0, 1])]), { flag: "wx", mode: 0o600 });
```

通过已验证的本地代理手工探测实际 DoH，替换示例端口及端点。PowerShell 用 `curl.exe` 及原生续行语法。

```sh
curl -q --proxy http://127.0.0.1:7890 --noproxy '' \
  --connect-timeout 10 --max-time 20 \
  --header 'Content-Type: application/dns-message' --header 'Accept: application/dns-message' \
  --data-binary @dns-request.bin --dump-header dns-response.headers --output dns-response.bin \
  --write-out '%{http_code} %{content_type}\n' https://resolver.example/dns-query
```

核对证书、HTTP 200、DNS MIME、事务 ID、question、压缩指针、长度及响应码。区分正常答案、NODATA、NXDOMAIN 和失败。TCP 握手或已上传且下载 0 字节的连接仍没有 DNS 回答。这个显式代理探测检验特定路径，系统 DNS 接管要用系统原生查询另验。DoH 与 DoT 各自取证，AAAA 回答与 IPv6 传输各自取证。

如果某节点不能连当前 DoH，先确定失败发生在哪一跳。用同一节点验证获准的候选 resolver 或具有正确 SNI 的端点；严格模板用经验证的数字 DoH。等待期间保持拒绝，恢复后复测原应用和[物理出口](verification.md)。公开结果只记录脱敏域名、节点标签、状态和范围。
