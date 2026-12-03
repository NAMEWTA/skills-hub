// Clash Party / Mihomo Party、Clash Verge Rev 的订阅扩展。复制到目标订阅后编辑此段。
const POLICY = {
  direct: [
    "baidu.com", "www.baidu.com", "bilibili.com", "www.bilibili.com",
    "taobao.com", "www.taobao.com", "jd.com", "www.jd.com", "qq.com", "www.qq.com"
  ],
  forceProxy: [],
  inheritDirect: true,
  approvedDirectRules: [], // 逐字点名订阅中的宽规则，生效范围见订阅指南。
  remove: { names: [], keywords: [], patterns: [], regions: [] },
  regionOrder: ["HK", "TW", "SG", "JP", "KR", "AS", "US"],
  resolver: "https://1.1.1.1/dns-query", // 使用证书覆盖该数字地址的 DoH。
  endpointHosts: {}, // 节点原主机名 -> 通过受保护路径核实的 IP 或 IP 数组。
  sessionPort: 0, // 普通订阅覆写为 0。整机防泄漏激活时填会话助手的回环端口。
  dnsListen: "127.0.0.1:1053",
  testUrl: "https://www.gstatic.com/generate_204"
};

const SESSION = "Whitelist-Session";
const REGION = {
  HK: ["🇭🇰", "香港", "HK", "HKG", "HONG[ ._-]*KONG"],
  TW: ["🇹🇼", "台[湾灣北]", "臺[灣北]", "新北", "TW", "TWN", "TPE", "TAIWAN", "TAIPEI"],
  SG: ["🇸🇬", "新加坡", "[狮獅]城", "SG", "SGP", "SIN", "SINGAPORE"],
  JP: ["🇯🇵", "日本", "东[京阪]", "東京", "大阪", "JP", "JPN", "NRT", "HND", "TYO", "JAPAN", "TOKYO", "OSAKA"],
  KR: ["🇰🇷", "[韩韓][国國]", "首[尔爾]", "KR", "KOR", "ICN", "KOREA", "SEOUL"],
  AS: ["🇻🇳", "🇹🇭", "🇲🇾", "🇮🇩", "🇵🇭", "越南", "泰[国國]", "[马馬][来來]西[亚亞]", "印尼", "菲律[宾賓]",
    "VN", "TH", "MY", "ID", "PH", "VIETNAM", "THAILAND", "MALAYSIA", "INDONESIA", "PHILIPPINES", "MANILA"],
  US: ["🇺🇸", "美[国國]", "[纽紐][约約]", "洛杉[矶磯]", "[旧舊]金山", "[圣聖]何塞", "西雅[图圖]", "芝加哥", "[达達]拉斯", "硅谷",
    "US", "USA", "LAX", "SJC", "SFO", "UNITED[ ._-]*STATES", "NEW[ ._-]*YORK", "LOS[ ._-]*ANGELES",
    "SAN[ ._-]*FRANCISCO", "SAN[ ._-]*JOSE", "SEATTLE", "CHICAGO", "DALLAS"]
};
const INFO = "剩余流量|剩餘流量|订阅到期|訂閱到期|到期时间|到期時間|官网地址|官網地址|邀请返利|邀請返利|客服[:：]|(?:https?://)?t\\.me/";
const BLOCK_TYPES = ["direct", "reject", "reject-drop", "pass", "pass-rule", "compatible", "dns"];
const unique = values => [...new Set(values)];
const regexLiteral = value => value.replace(/[.*+?^\x24{}()|[\]\\]/g, "\\$&");

function ipVersion(value) {
  if (typeof value !== "string") return 0;
  const ipv4 = str => /^(0|[1-9]\d{0,2})(\.(0|[1-9]\d{0,2})){3}$/.test(str) && str.split(".").every(n => Number(n) < 256);
  if (ipv4(value)) return 4;
  if (!value.includes(":")) return 0;
  let address = value;
  if (address.includes(".")) {
    const index = address.lastIndexOf(":");
    if (!ipv4(address.slice(index + 1))) return 0;
    address = address.slice(0, index) + ":0:0";
  }
  const parts = address.split("::");
  const words = parts.flatMap(part => part ? part.split(":") : []);
  if (!words.every(word => /^[a-f\d]{1,4}$/i.test(word))) return 0;
  return (parts.length === 1 && words.length === 8) || (parts.length === 2 && words.length < 8) ? 6 : 0;
}

function destination(value, kind) {
  if (typeof value !== "string") return null;
  const raw = value.trim().toLowerCase();
  const [address, length, ...rest] = raw.split("/");
  const family = ipVersion(address);
  if (family) {
    const bits = family === 4 ? 32 : 128;
    if (rest.length || (length !== undefined && (!/^[1-9]\d{0,2}$/.test(length) || +length > bits))) return null;
    if (kind && kind !== "IP-CIDR" && kind !== "IP-CIDR6") return null;
    return [family === 4 ? "IP-CIDR" : "IP-CIDR6", address + "/" + (length || bits)];
  }
  const suffix = !kind && raw.startsWith("+.");
  const name = (suffix ? raw.slice(2) : raw).replace(/\.$/, "");
  const type = kind || (suffix ? "DOMAIN-SUFFIX" : /[*?]/.test(name) ? "DOMAIN-WILDCARD" : "DOMAIN");
  if (!["DOMAIN", "DOMAIN-SUFFIX", "DOMAIN-WILDCARD"].includes(type) || name.length > 253) return null;
  const labels = name.split(".");
  const valid = type === "DOMAIN-WILDCARD" ? /^[a-z0-9*?](?:[a-z0-9*?-]*[a-z0-9*?])?$/ : /^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?$/;
  if (labels.length < 2 || !labels.every(l => l.length <= 63 && valid.test(l))) return null;
  if (labels.slice(-2).some(l => /[*?]/.test(l)) || !/[a-z]/.test(labels[labels.length - 1])) return null;
  return [type, name];
}

function route(target, action) {
  return target.concat(action, target[0].startsWith("IP-CIDR") ? ["no-resolve"] : []).join(",");
}

function isSessionNode(node, port) {
  return port && node && node.name === SESSION && node.type === "socks5" && node.server === "127.0.0.1" && node.port === port;
}

function collectRules(config, policy, resolverIP) {
  const forced = [];
  const allowed = [];
  const inherited = [];
  const earlierExceptions = [];
  const skipped = [];
  const providers = Object.create(null);
  const generatedSession = (config.proxies || []).some(node => isSessionNode(node, policy.sessionPort)) &&
    config.rules?.[0] === route(destination(resolverIP), "main");
  function addTarget(list, value) {
    const target = destination(value);
    if (!target) throw new Error("白名单或强制代理目标格式无效");
    list.push(target);
  }
  policy.forceProxy.forEach(value => addTarget(forced, value));
  policy.direct.forEach(value => addTarget(allowed, value));
  function inherit(rule) {
    for (const exception of earlierExceptions) inherited.push(exception);
    earlierExceptions.length = 0;
    inherited.push(rule);
  }
  for (const raw of config.rules || []) {
    if (typeof raw !== "string") continue;
    const parts = raw.split(",").map(part => part.trim());
    const kind = parts[0].toUpperCase();
    let actionIndex = parts.length - 1;
    while (actionIndex > 1 && ["no-resolve", "src"].includes(parts[actionIndex])) actionIndex--;
    const action = parts[actionIndex];
    const direct = action === "DIRECT" || (action === SESSION && generatedSession);
    const flags = parts.slice(actionIndex + 1);
    const flagsOK = flags.length === 0 || (kind.startsWith("IP-CIDR") && flags.length === 1 && flags[0] === "no-resolve");
    const target = actionIndex === 2 && flagsOK && destination(parts[1], kind);
    if (direct) {
      if (target && policy.inheritDirect) inherit(directRoute(target));
      else if (policy.approvedDirectRules.includes(raw) && action === "DIRECT") {
        for (const match of raw.matchAll(/(?:^|\()\s*RULE-SET\s*,\s*([^,)]+)/gi)) {
          const key = match[1].trim();
          const source = (config["rule-providers"] || {})[key];
          if (!source || typeof source !== "object") throw new Error("已点名规则集缺少来源");
          providers[key] = { ...source, proxy: "main" };
        }
        inherit(raw);
      } else if (!target) skipped.push(raw);
    } else if (target && action && !["PASS", "PASS-RULE"].includes(action)) {
      // 原订阅先保护某个主机、再放行其后缀时，保留前者在继承条目中的优先级。
      earlierExceptions.push(route(target, ["REJECT", "REJECT-DROP"].includes(action) ? "REJECT" : "main"));
    }
    if (kind === "MATCH") break;
  }
  function directRoute(target) {
    return route(target, policy.sessionPort && target[0].startsWith("DOMAIN") ? SESSION : "DIRECT");
  }
  const rules = unique([
    route(destination(resolverIP), "main"), ...forced.map(target => route(target, "main")),
    ...allowed.map(directRoute), ...inherited,
    "DOMAIN-SUFFIX,t.me,tg", "DOMAIN-SUFFIX,telegram.org,tg", "MATCH,main"
  ]);
  return { rules, providers, skipped: unique(skipped) };
}

function nodeGroups(config, policy) {
  const regions = unique(policy.regionOrder.concat(Object.keys(REGION)));
  const patterns = {};
  for (const region of regions) {
    if (!REGION[region]) throw new Error("未知地区代码");
    patterns[region] = REGION[region].map(word => /^[A-Z]{2,3}$/.test(word)
      ? "(?:^|[^A-Z]|IEPL|IPLC|BGP|RELAY|PRO|V\\d+)" + word + "(?:$|[^A-Z]|IEPL|IPLC|BGP|RELAY|PRO|V\\d+)" : word).join("|");
  }
  const regionTests = new Map(regions.map(region => [region, new RegExp(patterns[region], "i")]));
  const regionOf = name => regions.find(region => regionTests.get(region).test(name)) || "Other";
  const remove = { names: [], keywords: [], patterns: [], regions: [], ...policy.remove };
  const excluded = [
    ...remove.names.map(name => "^" + regexLiteral(name) + "$"),
    ...remove.keywords.map(regexLiteral), ...remove.patterns
  ];
  if (excluded.some(part => !part || part.includes("`"))) throw new Error("节点过滤式为空或含有保留分隔符");
  const excludedRegex = excluded.map(part => new RegExp(part, "i"));
  for (const region of remove.regions) {
    if (region !== "Other" && !REGION[region]) throw new Error("删除条件含未知地区");
    // 与界面分组使用相同的首个地区匹配，重叠名称只归一次。
    const previous = region === "Other" ? regions : regions.slice(0, regions.indexOf(region));
    const negative = previous.length ? "(?!.*(?:" + previous.map(r => patterns[r]).join("|") + "))" : "";
    excluded.push("^" + negative + (region === "Other" ? ".*$" : ".*(?:" + patterns[region] + ")"));
  }
  const info = new RegExp(INFO, "i");
  function acceptsNode(node) {
    return node && typeof node.name === "string" && node.name.length > 0 &&
      typeof node.type === "string" && !BLOCK_TYPES.includes(node.type.toLowerCase()) &&
      !excludedRegex.some(re => re.test(node.name)) && !remove.regions.includes(regionOf(node.name));
  }
  const proxies = [];
  const originalToName = new Map();
  const groupNames = ["All", ...regions, "Other"];
  const occupied = new Set(["DIRECT", "REJECT", "REJECT-DROP", "PASS", "PASS-RULE", "COMPATIBLE", "GLOBAL", "main", "tg", "info", SESSION,
    ...groupNames, ...groupNames.flatMap(name => ["URL Test - " + name, "BetterFB - " + name])]);
  const originalNames = new Set((config.proxies || []).map(p => p && p.name));
  for (const node of config.proxies || []) {
    if (!acceptsNode(node) || isSessionNode(node, policy.sessionPort)) continue;
    let name = node.name;
    if (/^\[#[\d.]+\] /.test(name)) name = "节点 " + name;
    const base = name;
    let index = 0;
    while (occupied.has(name)) {
      name = base + "_" + ++index;
      while (originalNames.has(name)) name = base + "_" + ++index;
    }
    occupied.add(name);
    if (!originalToName.has(node.name)) originalToName.set(node.name, name);
    proxies.push({ ...node, name });
  }
  // 订阅组会被重建。移除断链或成环的拨号依赖，避免把链式节点变成独立拨号。
  const byName = new Map(proxies.map(node => [node.name, node]));
  const viable = new Map();
  function canDial(node) {
    if (viable.has(node.name)) return viable.get(node.name);
    viable.set(node.name, false);
    const via = node["dialer-proxy"];
    if (via) {
      const parent = byName.get(originalToName.get(via));
      if (!parent || !canDial(parent)) return false;
      node["dialer-proxy"] = parent.name;
    }
    viable.set(node.name, true);
    return true;
  }
  const leaves = proxies.filter(canDial);
  const providers = Object.create(null);
  const providerEntries = Object.entries(config["proxy-providers"] || {}).sort(([a], [b]) => a < b ? -1 : a > b ? 1 : 0);
  for (const [key, value] of providerEntries) {
    if (!value || !["http", "file", "inline"].includes(value.type)) continue;
    const payload = Array.isArray(value.payload) ? value.payload.filter(acceptsNode) : [];
    // 内核会拒绝成员全部被过滤的 inline provider，其余可用组仍应正常加载。
    if (value.type === "inline" && !payload.length) continue;
    const via = value["dialer-proxy"] || (value.override || {})["dialer-proxy"];
    if (via && !viable.get(originalToName.get(via))) continue;
    const override = { ...value.override };
    const prefix = "[#" + Array.from(key, ch => ch.codePointAt(0)).join(".") + "] ";
    const oldPrefix = override["additional-prefix"] || "";
    override["additional-prefix"] = oldPrefix.startsWith(prefix) ? oldPrefix : prefix + oldPrefix;
    if (via && override["dialer-proxy"]) override["dialer-proxy"] = originalToName.get(via);
    const excludeFilters = (value["exclude-filter"] || "").split("`").filter(Boolean);
    if (excluded.length) excludeFilters.push("(?i:" + excluded.map(part => "(?:" + part + ")").join("|") + ")");
    const provider = { ...value, override, "exclude-type": unique((value["exclude-type"] || "").split("|").filter(Boolean).concat(BLOCK_TYPES)).join("|"),
      "exclude-filter": unique(excludeFilters).join("`") };
    if (Array.isArray(value.payload)) provider.payload = payload;
    if (value["dialer-proxy"]) provider["dialer-proxy"] = originalToName.get(via);
    if (value.type === "http") provider.proxy = "main";
    if (provider["health-check"] && provider["health-check"].enable) {
      provider["health-check"] = { ...provider["health-check"], url: policy.testUrl };
    }
    providers[key] = provider;
  }
  const use = Object.keys(providers);
  const normal = [];
  const infoNames = [];
  const regional = new Map(regions.concat("Other").map(name => [name, []]));
  for (const node of leaves) {
    if (info.test(node.name)) infoNames.push(node.name);
    else {
      normal.push(node);
      regional.get(regionOf(node.name)).push(node);
    }
  }
  const groups = [];
  const ready = [];
  function group(name, type, names, extra) {
    groups.push({ name, type, proxies: names, "empty-fallback": "REJECT", ...extra });
  }
  function collection(name, nodes, filter, exclude) {
    const names = nodes.map(p => p.name);
    if (!use.length && !names.length) return false;
    const dynamic = use.length ? { use, filter: filter ? "(?i:" + filter + ")" : "",
      "exclude-filter": "(?i:" + exclude.join("|") + ")" } : {};
    const common = { ...dynamic, url: policy.testUrl, interval: 900, lazy: true, timeout: 3000, hidden: true };
    group("URL Test - " + name, "url-test", names, { ...common, tolerance: 50 });
    group("BetterFB - " + name, "url-test", names, { ...common, tolerance: 750, "max-failed-times": 1 });
    group(name, "select", ["BetterFB - " + name, "URL Test - " + name, ...names], dynamic);
    return true;
  }
  if (collection("All", normal, "", [INFO])) ready.push("All");
  const previous = [];
  for (const name of regions.concat("Other")) {
    if (!remove.regions.includes(name) && collection(name, regional.get(name),
      patterns[name] || "", [INFO, ...previous])) ready.push(name);
    if (patterns[name]) previous.push(patterns[name]);
  }
  group("main", "select", ready.length ? ready : ["REJECT"]);
  group("tg", "select", ready.includes("SG") ? ["main", "SG"] : ["main"]);
  if (infoNames.length || use.length) group("info", "select", infoNames, use.length ? { use, filter: "(?i:" + INFO + ")" } : {});
  group("GLOBAL", "select", ["main", ...ready, "tg"]);
  if (leaves.length < proxies.length && typeof console !== "undefined") console.info("已排除不能独立验证拨号链的节点");
  if (policy.sessionPort) leaves.push({ name: SESSION, type: "socks5", server: "127.0.0.1", port: policy.sessionPort, udp: true });
  return { proxies: leaves, "proxy-groups": groups, "proxy-providers": providers };
}

function localDNS(config, policy) {
  const match = /^https:\/\/(\[[0-9a-f:]+\]|[0-9.]+)(?::\d+)?\/[a-z0-9/_.-]+$/i.exec(policy.resolver);
  const resolverIP = match && match[1].replace(/^\[|\]$/g, "");
  const listen = /^127\.0\.0\.1:([1-9]\d{0,4})$/.exec(policy.dnsListen);
  if (!ipVersion(resolverIP) || !listen || Number(listen[1]) > 65535) throw new Error("需要回环监听和数字地址 DoH");
  const endpoint = match[1].startsWith("[") && policy.resolver.includes("]/")
    ? policy.resolver.replace("]/", "]:443/") : policy.resolver;
  const resolverViaMain = endpoint + "#main";
  const hosts = {};
  for (const [hostname, addresses] of Object.entries(policy.endpointHosts)) {
    const values = Array.isArray(addresses) ? addresses : [addresses];
    if (!destination(hostname, "DOMAIN") || !values.length || !values.every(ipVersion)) throw new Error("节点地址映射无效");
    hosts[hostname] = values;
  }
  const dns = {
    enable: true, listen: policy.dnsListen, ipv6: config.ipv6 !== false,
    "enhanced-mode": "fake-ip", "use-hosts": true, "use-system-hosts": false, "respect-rules": false,
    "default-nameserver": [resolverViaMain], nameserver: [resolverViaMain], "direct-nameserver": [resolverViaMain],
    "proxy-server-nameserver": ["rcode://refused"], fallback: []
  };
  return { dns, hosts, resolverIP };
}

function main(config) {
  try {
    if (!config || typeof config !== "object" || !Number.isInteger(POLICY.sessionPort) ||
        POLICY.sessionPort < 0 || POLICY.sessionPort > 65535) throw new Error("覆写输入无效");
    const { dns, hosts, resolverIP } = localDNS(config, POLICY);
    const policy = collectRules(config, POLICY, resolverIP);
    if (policy.skipped.length && typeof console !== "undefined") console.info("待点名的订阅直连规则（仅在本地覆写日志查看）\n" + policy.skipped.join("\n"));
    const result = { ...config, ...nodeGroups(config, POLICY), mode: "rule", rules: policy.rules,
      "rule-providers": policy.providers, dns, hosts, "geo-auto-update": false,
      profile: { ...config.profile, "store-selected": true, "store-fake-ip": false } };
    const tun = config.tun || {};
    result.tun = { enable: true, stack: tun.stack || "system", "auto-route": true, "strict-route": true,
      "auto-detect-interface": true, "dns-hijack": ["any:53", "tcp://any:53"] };
    for (const key of ["device", "mtu"]) if (tun[key] !== undefined) result.tun[key] = tun[key];
    // 仅信任 fake-ip 映射或显式代理提交的名称，裸 IP 不因嗅探到的 SNI 获得域名例外。
    result.sniffer = { enable: false };
    // 订阅自定义入站、转发和子规则可能直接指定其他出口。
    for (const key of ["listeners", "tunnels", "sub-rules"]) delete result[key];
    return result;
  } catch {
    // Party 会在未捕获异常时沿用旧配置。返回合法的封闭配置，并由独立防火墙兜底。
    if (typeof console !== "undefined") console.error("覆写输入或策略无效，已封闭此配置；请在私有副本核对。");
    return { mode: "rule", proxies: [], "proxy-groups": [{ name: "main", type: "select", proxies: ["REJECT"] }],
      rules: ["MATCH,REJECT"], tun: { enable: true, "auto-route": true, "strict-route": true, "dns-hijack": ["any:53", "tcp://any:53"] },
      dns: { enable: true, listen: "127.0.0.1:1053", "default-nameserver": ["127.0.0.1:9"], nameserver: ["rcode://refused"], "proxy-server-nameserver": ["rcode://refused"] } };
  }
}
