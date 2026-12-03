import { isIP } from 'node:net';
import { createHash } from 'node:crypto';
import { lstatSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const sessionName = 'Whitelist-Session';
const primary = 'Primary-DNS';
const backup = 'Standby-DNS';
const dnsGroup = 'Session-DNS';
const whitelist = 'Domain-Direct';
const domainTypes = ['DOMAIN', 'DOMAIN-SUFFIX', 'DOMAIN-WILDCARD'];
const proxyTypes = ['ss', 'ssr', 'vmess', 'vless', 'trojan', 'socks5', 'http', 'snell', 'hysteria', 'hysteria2', 'tuic', 'anytls', 'ssh'];

function validPort(port) {
  return Number.isInteger(port) && port > 0 && port <= 65535;
}

function domainDecisions(rules) {
  const last = rules.findLastIndex(rule => rule.split(',')[2] === sessionName);
  const decisions = [];
  for (const rule of rules.slice(0, last + 1)) {
    const [type, value, action, ...flags] = rule.split(',');
    if (['IP-CIDR', 'IP-CIDR6'].includes(type) && flags.join(',') === 'no-resolve') continue;
    if (!domainTypes.includes(type) || flags.length || ![sessionName, 'main', 'REJECT'].includes(action)) {
      throw new Error('域名白名单之前出现无法投影的规则，请核对客户端最终规则顺序');
    }
    if (!/^[a-z0-9*?.-]+$/i.test(value) || !value.split('.').slice(-2).every(part => /^[a-z0-9-]+$/i.test(part)) || !value.includes('.')) {
      throw new Error('域名规则缺少固定后缀');
    }
    decisions.push({ type, value, allow: action === sessionName });
  }
  return decisions;
}

function pacFile(decisions, port) {
  const lines = decisions.map(({ type, value, allow }) => {
    const literal = value.replace(/[\\^$.[\]{}()+|]/g, '\\$&');
    const body = type === 'DOMAIN-WILDCARD' ? literal.replace(/\*/g, '.*').replace(/\?/g, '.') : literal;
    const regex = (type === 'DOMAIN-SUFFIX' ? '(^|\\.)' : '^') + body + '$';
    return '  if (new RegExp(' + JSON.stringify(regex) + ').test(host)) return ' +
      JSON.stringify(allow ? 'PROXY 127.0.0.1:' + port : 'DIRECT') + ';';
  });
  return ['function FindProxyForURL(url, host) {', '  host = host.toLowerCase().replace(/\\.$/, "");',
    ...lines, '  return "DIRECT";', '}', ''].join('\n');
}

export function prepareSession(profile, node, physicalInterface, directMark) {
  const helper = profile.proxies?.find(proxy => proxy.name === sessionName);
  const mainPort = profile['socks-port'] || profile['mixed-port'];
  if (!physicalInterface?.trim() || !validPort(mainPort) || helper?.type !== 'socks5' ||
      helper.server !== '127.0.0.1' || !validPort(helper.port) || mainPort === helper.port) {
    throw new Error('需要真实物理接口、主核心 SOCKS/mixed 端口和独立的会话回环端口');
  }
  if (profile.mode !== 'rule' || profile.tun?.enable !== true || profile.rules?.at(-1) !== 'MATCH,main') {
    throw new Error('输入必须是目标订阅加载后的完整规则模式配置');
  }
  const primaryProxy = { name: primary, type: 'socks5', server: '127.0.0.1', port: mainPort };
  if (profile.authentication?.length) {
    const pair = profile.authentication.find(value => typeof value === 'string' && value.indexOf(':') > 0);
    const separator = pair?.indexOf(':');
    const username = pair?.slice(0, separator);
    const password = pair?.slice(separator + 1);
    if (!username || !password || Buffer.byteLength(username) > 255 || Buffer.byteLength(password) > 255) {
      throw new Error('主核心回环 SOCKS 认证无可用凭据，请核对该监听的真实入口');
    }
    Object.assign(primaryProxy, { username, password });
  }
  const [resolverViaMain, ...other] = profile.dns?.nameserver || [];
  if (!resolverViaMain?.endsWith('#main') || other.length) throw new Error('需要绑定 main 的唯一数字地址 DoH');
  const dnsUrl = new URL(resolverViaMain);
  const address = /^https:\/\/(\[[\da-f:.]+\]|[\d.]+)(?=[:/])/i.exec(resolverViaMain);
  const resolverIP = address?.[1].replace(/^\[|\]$/g, '').toLowerCase() || '';
  if (dnsUrl.protocol !== 'https:' || !isIP(resolverIP) || dnsUrl.username || dnsUrl.password || dnsUrl.search) throw new Error('DoH 地址无效');
  const family = isIP(resolverIP);
  if (profile.rules[0] !== 'IP-CIDR' + (family === 6 ? '6' : '') + ',' + resolverIP + '/' + (family === 6 ? 128 : 32) + ',main,no-resolve') {
    throw new Error('主核心的解析器连接必须优先走 main');
  }
  const doh = resolverViaMain.slice(0, -'#main'.length);
  if (!node || !proxyTypes.includes(node.type) || !validPort(node.port) || !node.server ||
      node['dialer-proxy'] || node['skip-cert-verify'] || node.ports) throw new Error('备用节点须为可独立验证的单端点叶节点');
  if (directMark !== undefined && (!Number.isInteger(directMark) || directMark < 1 || directMark > 0xffffffff)) throw new Error('Linux direct mark 无效');
  const hosts = {};
  if (!isIP(node.server)) {
    const pinned = profile.hosts?.[node.server];
    const addresses = Array.isArray(pinned) ? pinned : [pinned];
    if (!addresses.length || !addresses.every(value => typeof value === 'string' && isIP(value))) throw new Error('备用节点域名缺少可信地址映射');
    hosts[node.server] = addresses;
  }
  const decisions = domainDecisions(profile.rules);
  const via = doh + '#' + dnsGroup;
  // 内核测速使用 HEAD。只接受该 DNS 端点的可达响应，真正的查询由 DNS 模块发送。
  const config = {
    mode: 'rule', 'mixed-port': helper.port, 'allow-lan': false, 'bind-address': '127.0.0.1',
    'log-level': 'warning', 'external-controller': '', 'geo-auto-update': false,
    tun: { enable: false }, sniffer: { enable: false }, hosts,
    dns: { enable: true, 'enhanced-mode': 'redir-host', ipv6: profile.dns.ipv6 !== false,
      'use-hosts': true, 'use-system-hosts': false, nameserver: [via], 'direct-nameserver': [via],
      'default-nameserver': [via], 'proxy-server-nameserver': ['rcode://refused'], fallback: [] },
    proxies: [
      primaryProxy,
      { ...node, name: backup, 'interface-name': physicalInterface },
      { name: whitelist, type: 'direct', 'interface-name': physicalInterface, ...(directMark === undefined ? {} : { 'routing-mark': directMark }) }
    ],
    'proxy-groups': [{ name: dnsGroup, type: 'fallback', proxies: [primary, backup], url: doh,
      interval: 30, timeout: 2500, lazy: false, 'expected-status': '200/204/400/405', 'empty-fallback': 'REJECT' }],
    rules: [...decisions.map(d => [d.type, d.value, d.allow ? whitelist : 'REJECT'].join(',')), 'MATCH,REJECT']
  };
  return { config, pac: pacFile(decisions, helper.port) };
}

function readJSON(path) {
  const value = readFileSync(path, 'utf8').replace(/^\uFEFF/, '');
  try { return JSON.parse(value); } catch { throw new Error('输入须为本机导出的完整 JSON，检查格式与编码'); }
}

export const sha256 = bytes => createHash('sha256').update(bytes).digest('hex');

export function writeSession(result, parent, liveFile, expectedDigest, additionalFiles = []) {
  const sources = [liveFile, ...additionalFiles].map(file => {
    const path = resolve(file);
    const target = realpathSync(path);
    return { file: path, target, digest: sha256(readFileSync(target)) };
  });
  if (sources[0].digest !== expectedDigest) throw new Error('导出或准备期间有效配置已变化，请重新读取');
  const directory = resolve(parent);
  mkdirSync(directory, { recursive: true, mode: 0o700 });
  const stat = lstatSync(directory);
  if (!stat.isDirectory() || (process.platform !== 'win32' && (stat.mode & 0o077 || stat.uid !== process.getuid()))) throw new Error('父目录须为专用私有目录');
  const bundle = mkdtempSync(join(directory, 'session-'));
  const configBytes = JSON.stringify(result.config, null, 2);
  const files = { 'config.yaml': configBytes, 'whitelist.pac': result.pac };
  for (const [name, bytes] of Object.entries(files)) writeFileSync(join(bundle, name), bytes, { flag: 'wx', mode: 0o600 });
  // 最后写来源与产物摘要。中途失败的目录无法被启动器加载。
  writeFileSync(join(bundle, 'session.json'), JSON.stringify({ sources, config: sha256(configBytes), pac: sha256(result.pac) }),
    { flag: 'wx', mode: 0o600 });
  return bundle;
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  try {
    const [profilePath, nodePath, iface, parent, live, digest, ...options] = process.argv.slice(2);
    if (!digest) throw new Error('用法：node prepare-session.mjs <有效配置.json> <备用叶节点.json> <物理接口> <私有父目录> <生效原文件> <导出时SHA256> [--watch 路径] [--direct-mark 数值]');
    const watch = [];
    let mark;
    for (let i = 0; i < options.length; i += 2) {
      if (!options[i + 1]) throw new Error('缺少参数值');
      if (options[i] === '--watch') watch.push(options[i + 1]);
      else if (options[i] === '--direct-mark') mark = Number(options[i + 1]);
      else throw new Error('未知参数');
    }
    const result = prepareSession(readJSON(profilePath), readJSON(nodePath), iface, mark);
    console.log(writeSession(result, parent, live, digest.toLowerCase(), watch));
  } catch (error) { console.error(error.message); process.exitCode = 1; }
}
