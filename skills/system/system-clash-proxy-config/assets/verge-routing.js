// 由 build-verge.mjs 生成后整份替换目标订阅的扩展脚本。只修改开头的名单和选项。
const POLICY = null;

function validDomain(s) {
  return typeof s === "string" && s.length <= 253 && s.indexOf(".") > 0 &&
    !/^[0-9.]+$/.test(s) && s.split(".").every(function (label) {
      return /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/.test(label);
    });
}

function validNetwork(s) {
  if (typeof s !== "string" || !/^\d+(\.\d+){3}(\/([1-9]|[12]\d|3[0-2]))?$/.test(s)) return false;
  const parts = s.split("/");
  const octets = parts[0].split(".");
  if (!octets.every(function (n) { return Number(n) <= 255 && String(Number(n)) === n; })) return false;
  const ip = octets.reduce(function (sum, n) { return sum * 256 + Number(n); }, 0);
  return ip % Math.pow(2, 32 - Number(parts[1] || 32)) === 0;
}


function requireValid(ok) {
  if (!ok) throw new Error("策略或订阅不适用");
}

function ipv4(s) {
  return validNetwork(s) && s.indexOf("/") < 0;
}

// 路径直接进入 AND 规则，拒绝分隔符、相对路径和模糊匹配。
function validApp(app) {
  if (!app || typeof app.path !== "string" || !Array.isArray(app.ports) ||
      Object.keys(app).some(function (k) { return k !== "path" && k !== "ports"; })) return false;
  const parts = app.path.split("\\");
  if (!/^[a-z]:$/i.test(parts.shift()) || !/^.+\.exe$/i.test(parts[parts.length - 1])) return false;
  if (!parts.every(function (part) {
    return part && part.trim() === part && !/[.]$/.test(part) &&
      !/[\x00-\x1f\x7f<>:"/|?*,()]/.test(part);
  })) return false;
  return app.ports.length > 0 && app.ports.every(function (port, i) {
    return Number.isInteger(port) && port > 0 && port <= 65535 && app.ports.indexOf(port) === i;
  });
}

function validate(p) {
  const names = ["hosts", "suffixes", "wildcards", "networks", "cnTcpApps", "forceHosts", "forceSuffixes",
    "forceGeo", "forceIPs", "resolvers", "bootstrap"];
  const allowed = names.concat(["cn", "tun", "listenPort", "probeHost"]);
  requireValid(p && Object.keys(p).every(function (k) { return allowed.indexOf(k) >= 0; }));
  names.forEach(function (key) { requireValid(Array.isArray(p[key])); });
  requireValid(p.cnTcpApps.every(validApp));
  const paths = p.cnTcpApps.map(function (app) { return app.path.toLowerCase(); });
  requireValid(paths.every(function (path, i) { return paths.indexOf(path) === i; }));
  requireValid(typeof p.cn === "boolean" && typeof p.tun === "boolean" && validDomain(p.probeHost));
  requireValid(p.hosts.concat(p.suffixes, p.forceHosts, p.forceSuffixes).every(validDomain));
  requireValid(p.wildcards.every(function (s) {
    return typeof s === "string" && /^\*\./.test(s) && validDomain(s.slice(2).replace(/\.\*$/, ".test")) &&
      !/^\*\.[0-9-]+\.\*$/.test(s);
  }));
  requireValid(p.forceGeo.every(function (s) { return typeof s === "string" && /^[a-z0-9][a-z0-9_-]*$/.test(s); }));
  requireValid(p.networks.every(validNetwork) && p.forceIPs.concat(p.resolvers, p.bootstrap).every(ipv4));
  requireValid(Number.isInteger(p.listenPort) && p.listenPort > 0 && p.listenPort <= 65535);
  requireValid(p.resolvers.length || (!p.bootstrap.length && !p.tun));
}

function buildRules(p) {
  const rules = [];
  function force(test) {
    // 选中节点缺少 UDP 时，保护项不能继续落入后面的直连分类。
    rules.push(test + ",main", "AND,((NETWORK,UDP),(" + test + ")),REJECT");
  }
  p.forceSuffixes.forEach(function (d) { force("DOMAIN-SUFFIX," + d); });
  p.forceGeo.forEach(function (d) { force("GEOSITE," + d); });
  p.forceHosts.forEach(function (d) { force("DOMAIN," + d); });
  const protectedIPs = p.forceIPs.concat(p.resolvers, p.bootstrap);
  protectedIPs.forEach(function (ip, i) {
    if (protectedIPs.indexOf(ip) !== i) return;
    const prefix = "IP-CIDR," + ip + "/32,";
    rules.push(prefix + "main,no-resolve", prefix + "REJECT,no-resolve");
  });
  p.hosts.forEach(function (d) { rules.push("DOMAIN," + d + ",DIRECT"); });
  p.suffixes.forEach(function (d) { rules.push("DOMAIN-SUFFIX," + d + ",DIRECT"); });
  p.wildcards.forEach(function (d) { rules.push("DOMAIN-WILDCARD," + d + ",DIRECT"); });
  p.networks.forEach(function (net) {
    rules.push("IP-CIDR," + (ipv4(net) ? net + "/32" : net) + ",DIRECT,no-resolve");
  });
  if (p.cn) rules.push("GEOSITE,cn,DIRECT");
  // 域名分类覆盖不到纯 IP 连接。仅处理原本会落入兜底的请求。
  p.cnTcpApps.forEach(function (app) {
    rules.push("AND,((NETWORK,TCP),(DST-PORT," + app.ports.join("/") +
      "),(PROCESS-PATH," + app.path + "),(GEOIP,CN,no-resolve)),DIRECT");
  });
  return rules.concat(["NETWORK,UDP,main", "NETWORK,UDP,REJECT", "MATCH,main"]);
}

// 保持订阅原有顺序。节点选择交给用户和客户端，脚本不写入任何节点名或地区偏好。
function selectNodes(input) {
  const protocols = ["http", "socks5", "vmess", "tuic", "anytls", "ss", "ssr",
    "vless", "trojan", "hysteria", "hysteria2", "wireguard", "snell"];
  const reserved = /^(main|global|direct|reject|reject-drop|pass|pass-rule|compatible|dns)$/i;
  const info = /剩余流量|剩餘流量|订阅到期|訂閱到期|到期时间|到期時間|官网地址|官網地址|邀请返利|邀請返利|客服[:：]/;
  const used = [];
  const nodes = [];
  input.forEach(function (p) {
    requireValid(p && typeof p.name === "string" && p.name.trim());
    if (info.test(p.name)) return;
    requireValid(!reserved.test(p.name.trim()) && !REGIONS.some(function (r) {
      return p.name === r[0] || p.name === "超时切换 · " + r[0];
    }));
    requireValid(protocols.indexOf(p.type) >= 0 && typeof p.server === "string" && p.server && p.port &&
      !p["dialer-proxy"] && used.indexOf(p.name) < 0);
    used.push(p.name);
    nodes.push(p);
  });
  return nodes;
}

// 先识别常见的国家代码、旗帜和当地名称，其余归入“其他”。组内维持订阅顺序。
const REGIONS = [
  ["美国", /🇺🇸|美国|美國|洛杉矶|洛杉磯|西雅图|西雅圖|圣何塞|聖何塞|纽约|紐約|硅谷|矽谷|(?:^|[^a-z])(?:US|USA|LAX|SJC|SEA|SFO|NYC|United[ ._-]*States)(?:[^a-z]|$)/i],
  ["台湾", /🇹🇼|[台臺][湾灣北中南]|新北|高雄|(?:^|[^a-z])(?:TW|TWN|TPE|Taiwan|Taipei)(?:[^a-z]|$)/i],
  ["新加坡", /🇸🇬|新加坡|狮城|獅城|(?:^|[^a-z])(?:SG|SGP|SIN|Singapore)(?:[^a-z]|$)/i],
  ["日本", /🇯🇵|日本|东京|東京|大阪|(?:^|[^a-z])(?:JP|JPN|NRT|TYO|KIX|Japan|Tokyo|Osaka)(?:[^a-z]|$)/i],
  ["其他", /.*/]
];

function makeGroups(nodes) {
  const groups = [];
  const choices = ["REJECT"]; // 找不到之前的选择时不自动跨地区
  const buckets = REGIONS.map(function () { return []; });
  nodes.forEach(function (p) {
    for (let i = 0; i < REGIONS.length; i++) {
      if (REGIONS[i][1].test(p.name)) {
        buckets[i].push(p.name);
        break;
      }
    }
  });
  REGIONS.forEach(function (r, i) {
    const members = buckets[i];
    if (!members.length) return;
    const label = r[0];
    const auto = "超时切换 · " + label;
    choices.push(label);
    groups.push({ name: label, type: "select", proxies: [auto].concat(members) });
    // 大容差抑制正常延迟波动导致的切换。探测失败后从可用节点中选低延迟者。
    groups.push({
      name: auto, type: "url-test", proxies: members, hidden: true,
      url: "https://" + POLICY.probeHost + "/generate_204", "expected-status": "204",
      interval: 180, timeout: 4000, tolerance: 30000, lazy: true, "max-failed-times": 1
    });
  });
  groups.unshift({ name: "main", type: "select", proxies: choices, "empty-fallback": "REJECT" });
  groups.push({ name: "GLOBAL", type: "select", proxies: ["main"] });
  return groups;
}


function configureNetwork(result, nodes, p) {
  if (!p.resolvers.length) return;
  requireValid(p.bootstrap.length || nodes.every(function (n) { return ipv4(n.server); }));
  const resolvers = p.resolvers.map(function (ip) { return "https://" + ip + "/dns-query#main"; });
  const bootstrap = p.bootstrap.map(function (ip) { return "https://" + ip + "/dns-query#DIRECT"; });
  result.hosts = {};
  result.dns = {
    enable: true, listen: "127.0.0.1:" + p.listenPort, ipv6: false, "prefer-h3": false,
    "use-hosts": false, "use-system-hosts": false, "respect-rules": false,
    "enhanced-mode": "fake-ip", "fake-ip-range": "198.18.0.1/16",
    "fake-ip-filter": ["localhost", "+.localhost", "+.local", "+.lan", "+.arpa"],
    "default-nameserver": resolvers.slice(), nameserver: resolvers.slice(),
    "direct-nameserver": resolvers.slice(), "direct-nameserver-follow-policy": false,
    "proxy-server-nameserver": bootstrap.length ? bootstrap : ["rcode://refused"], fallback: []
  };
  if (p.tun) {
    const before = result.tun || {};
    result.tun = {
      enable: true, stack: before.stack || "gvisor", "auto-route": true,
      "auto-detect-interface": true, "strict-route": true, "dns-hijack": ["any:53", "tcp://any:53"]
    };
    ["device", "mtu"].forEach(function (k) { if (before[k] !== undefined) result.tun[k] = before[k]; });
  }
}

function main(config) {
  try {
    validate(POLICY);
    requireValid(config && !Object.keys(config["proxy-providers"] || {}).length);
    const nodes = selectNodes(config.proxies);
    requireValid(nodes.length);
    const result = Object.assign({}, config, {
      mode: "rule", proxies: nodes, "proxy-groups": makeGroups(nodes), rules: buildRules(POLICY),
      profile: Object.assign({}, config.profile || {}, { "store-selected": true, "store-fake-ip": false }),
      sniffer: { enable: false }
    });
    ["proxy-providers", "rule-providers", "sub-rules", "bypass", "listeners", "tunnels"].forEach(function (k) {
      delete result[k];
    });
    configureNetwork(result, nodes, POLICY);
    return result;
  } catch (error) {
    // 离线预检必须识别并拦截此结果，不能加载到唯一的管理链路。
    return { mode: "rule", proxies: [], "proxy-groups": [{ name: "main", type: "select", proxies: ["REJECT"] }],
      rules: ["MATCH,REJECT"], dns: { enable: true, nameserver: ["rcode://refused"], "proxy-server-nameserver": ["rcode://refused"] } };
  }
}
