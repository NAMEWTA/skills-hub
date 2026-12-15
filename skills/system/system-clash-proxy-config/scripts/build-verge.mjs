// 仅生成文件。使用经过审阅的内置模板，订阅以 JSON 数据传入，不执行用户脚本。
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { resolve, join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { runInNewContext } from 'node:vm';
import { isDeepStrictEqual } from 'node:util';

const asset = name => readFileSync(new URL('../assets/' + name, import.meta.url), 'utf8');
const defaults = {
  hosts: [], suffixes: [], wildcards: [], networks: [], cn: false, cnTcpApps: [],
  forceHosts: [], forceSuffixes: [], forceGeo: [], forceIPs: [],
  resolvers: [], bootstrap: [], listenPort: 1053, tun: false, probeHost: 'www.gstatic.com'
};

function ensure(ok, message) {
  if (!ok) throw new Error(message);
}

export function build(policy, subscription) {
  ensure(policy && typeof policy === 'object' && !Array.isArray(policy), '需要策略对象');
  ensure(Array.isArray(subscription?.proxies) && subscription.proxies.length, '需要非空内联节点');
  ensure(!Object.keys(subscription['proxy-providers'] || {}).length &&
    !subscription.proxies.some(n => n?.['dialer-proxy']), '含 provider 或拨号链，请改用通用模板');
  const p = { ...defaults, ...policy };
  ensure(Object.keys(policy).every(k => Object.hasOwn(defaults, k)), '存在未知策略字段');
  ensure(Array.isArray(p.cnTcpApps), 'cnTcpApps 需要数组');
  ensure(!p.cnTcpApps.length || subscription['find-process-mode'] !== 'off',
    '输入配置关闭了进程识别，无法验证程序例外。请先核对客户端实际模式');
  const script = asset('verge-routing.js').replace('const POLICY = null;', () =>
    'const POLICY = ' + JSON.stringify(p, null, 2) + ';');
  const render = input => JSON.parse(JSON.stringify(runInNewContext(script + '\nmain(input)', { input }, { timeout: 3000 })));
  const candidate = render(subscription);
  ensure(candidate.rules.at(-1) === 'MATCH,main' && candidate.proxies.length,
    '策略被拒绝。核对域名、网段、程序路径及端口、节点重名或协议、节点引导及 DNS/TUN 组合');
  ensure(isDeepStrictEqual(render(candidate), candidate), '二次应用结果变化');
  const groups = candidate['proxy-groups'];
  const members = groups.filter(g => g.type === 'url-test').flatMap(g => g.proxies);
  ensure(isDeepStrictEqual(members.sort(), candidate.proxies.map(n => n.name).sort()), '分组有遗漏或重复');
  const direct = candidate.rules.filter(r => /,DIRECT(?:,no-resolve)?$/.test(r)).length;
  // 只提示需要复核的旧进程规则数量，绝不从订阅自动导入程序白名单。
  const unmatchedProcessRules = (subscription.rules || []).filter(r =>
    typeof r === 'string' && /(?:^|\()\s*PROCESS-(?:NAME|PATH)/i.test(r) && !candidate.rules.includes(r)).length;
  const summary = {
    nodes: members.length, excluded: subscription.proxies.length - members.length,
    regions: groups.filter(g => g.type === 'url-test').map(g => [g.name, g.proxies.length]),
    rules: candidate.rules.length, direct, cnTcpApps: p.cnTcpApps.length, unmatchedProcessRules,
    dns: p.resolvers.length ? 'replace' : 'keep',
    bootstrapDirect: p.bootstrap.length, tun: p.tun ? 'replace' : 'keep'
  };
  return { script, rules: asset('verge-rules.yaml'), summary };
}

function run(args) {
  ensure(args.length === 3, '用法 node build-verge.mjs 策略.json 私有订阅.json 新输出目录');
  const read = file => JSON.parse(readFileSync(file, 'utf8').replace(/^\uFEFF/, ''));
  const { script, rules, summary } = build(read(args[0]), read(args[1]));
  const dir = resolve(args[2]);
  mkdirSync(dir, { mode: 0o700 });
  writeFileSync(join(dir, 'extension.js'), script, { flag: 'wx', mode: 0o600 });
  writeFileSync(join(dir, 'rules.yaml'), rules, { flag: 'wx', mode: 0o600 });
  console.log(JSON.stringify(summary));
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  try { run(process.argv.slice(2)); }
  catch (error) {
    const reason = error instanceof SyntaxError ? 'JSON 无效' : error.code || error.message;
    console.error('生成失败，请勿导入不完整产物。', reason);
    process.exitCode = 1;
  }
}
