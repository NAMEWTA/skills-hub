# Verge 内联订阅的生成与挂载

用于[地区路由剧本](../playbook/clash-routing.md)的完整规则替换。需要 Node.js 22.14+。仅使用 [生成器](../scripts/build-verge.mjs) 输出的文件。[脚本模板](../assets/verge-routing.js)中的空策略会拒绝流量，不能直接导入。动态 provider、依赖其他节点拨号、IPv6 例外、停机保护或需要保留来源规则时按[通用覆写](subscription.md)选择方法。

## 准备两份本地输入

在私有目录用可信 YAML 解析器将目标订阅转为 UTF-8 JSON 对象，禁用自定义执行标签。只传入必要字段，节点的名称、协议、地址类型、端口、拨号依赖与 provider 信息须保真。生成器只处理 JSON 并执行随包模板，不执行订阅内脚本。不得上传含凭据的订阅。

由执行者从用户要求和主机记录生成策略。下面是离线测试数据，示例地址不能用于真实 DNS。未指定的数组默认为空，布尔值默认为 false。仅重建规则及分组时省略 resolvers、bootstrap 和 tun。

```json
{
  "hosts": ["office.example.com"],
  "suffixes": ["internal.example.com"],
  "wildcards": ["*.project.*"],
  "networks": ["192.0.2.41"],
  "cn": true,
  "forceHosts": ["protected.example.com"],
  "forceSuffixes": ["googleapis.com", "google.com", "gstatic.com", "googleusercontent.com", "antigravity.google"],
  "forceGeo": ["google", "google-cn", "openai", "telegram"],
  "forceIPs": ["192.0.2.53"],
  "resolvers": ["192.0.2.54"],
  "bootstrap": ["192.0.2.55"],
  "listenPort": 1053,
  "tun": true
}
```

| 字段 | 判断与影响 |
| --- | --- |
| hosts、suffixes | 分别匹配完整域名、根域及其子域。用小写 ASCII，国际域名先转 Punycode |
| wildcards | 只填以 `*.` 开头的模式。`*.project.*` 含前缀，可覆盖多个后缀和多层子域，裸域需独立决定。遇公共后缀或短标签先核对范围 |
| networks | 精确 IPv4 自动补 /32，CIDR 使用规范网络地址。no-resolve 不为匹配主动解析。共享 IP 会放行同址的其他业务 |
| cn | 明确要求国内域名直连时启用 GEOSITE,cn。核对本机数据版本、分类交集及保护域。不要叠加多份高重合名单。要求逐项批准时关闭 |
| cnTcpApps | 可选的 Windows 程序例外，默认为空数组。每项只含 path 和 ports，独立于 cn。仅指定路径的 TCP 请求在端口匹配且已知目标 IP 属于 CN 时直连。详见[应用 IP 分流](../playbook/app-ip-routing.md) |
| forceHosts、forceSuffixes、forceGeo、forceIPs | 强制代理的精确域名、域名后缀、GeoSite 标签、IPv4。优先于白名单。结合真实 API、认证和静态资源补全，不能单凭首页推断 |
| resolvers | 经证书和连通性验证的数字 IPv4 DoH，使用 HTTPS 443 和 /dns-query。普通、默认和直连业务解析都经 #main。设置后替换原 DNS、hosts 与 fallback，DNS 关闭 IPv6，不改变宿主 IPv6。企业分域、静态映射和内网例外需单独迁移 |
| bootstrap | 只有允许节点引导直连时才填数字 DoH，专用于 proxy-server-nameserver。对域名节点启用新 DNS 时必须有可用引导。纯 IPv4 节点可留空并拒绝额外引导。两类地址都自动加入业务保护 |
| listenPort、tun | 新 DNS 只监听 127.0.0.1，默认 1053。tun 为 true 要求上游，启用自动路由、严格路由、UDP 与 TCP 53 劫持，保留 stack、device 和 MTU。其他 TUN 定制需单独核对。false 表示保留原状 |
| probeHost | 默认 www.gstatic.com，探测 HTTPS 的 /generate_204，预期 204。使用可从目标网络访问的获准探测服务。测的是响应延迟，无法判断带宽或业务资格 |

## 生成与复制

在技能根目录调用，路径替换为本机私有位置。输出父目录需已存在，最后一级目录须为新目录。

```sh
node scripts/build-verge.mjs policy.json subscription.json candidate
```

成功退出 0，打印节点数、公告剔除数、地区分布、规则和直连数量、DNS 与 TUN 变更范围。direct 包含复合直连规则，cnTcpApps 单列程序例外数量。unmatchedProcessRules 统计输入中未原样保留的进程规则，包含拒绝与代理规则。只比较输入规则文本，数量为零也要核对活动扩展和编辑规则。摘要不输出程序路径，生成的扩展脚本会包含所填路径。

退出 1 时不得导入，即使目录里已有部分文件。遇重复名称、保留名、不支持的协议或空订阅先核对来源。生成器验证重复渲染和分组完整性，仍需现场内核检查与真实连接复测。

- `candidate/extension.js` 整份复制到目标订阅的扩展脚本。文件不含节点和凭据，但可能包含私有业务名单。
- `candidate/rules.yaml` 对应同一订阅的编辑规则。只有确认所有需保留的规则已进入脚本时才用[三个空数组](../assets/verge-rules.yaml)整份覆盖。共享编辑规则需先拆分。
- 新模板禁用嗅探，不让裸 IP 因 SNI 获得域名直连。清除原规则集、子规则、自定义入站和 tunnels 等潜在旁路。先核对影响。订阅与客户端的 Geo 更新、系统 DNS、自动启动和防火墙独立管理。原有嗅探、hosts 拦截或 Geo 更新定制不能假定已迁移。

## 操作与验收

main 保留 REJECT 和非空地区。没有有效 main 选择时默认拒绝，避免擅自跨地区。地区按美国、台湾、新加坡、日本、其他的顺序匹配订阅标签，标签不能证明节点的实际地理位置。“其他”组可能跨地区。

地区组默认第一项是自动子组，随后是按订阅顺序排列的可用节点。直接点节点会固定，失效也不自动换。选「超时切换」才会在该组自动选择。同组无测速数据时先看订阅顺序。探测间隔 180 秒、单次超时 4000 毫秒、容差 30000 毫秒，按需探测减少抖动。超时和选点有缓存，不能保证 4 秒切换或旧连接迁移。支持首选的版本可单独读取自动子组的 fixed 和 now，只有明确要求时才改首选。
