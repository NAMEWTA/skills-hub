import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import vm from 'node:vm';
import { createServer, get } from 'node:http';
import { setTimeout as delay } from 'node:timers/promises';
import { spawnSync } from 'node:child_process';
import { prepareSession, sha256, writeSession } from '../skills/system/system-clash-proxy-config/scripts/prepare-session.mjs';
import { runSession } from '../skills/system/system-clash-proxy-config/scripts/run-session.mjs';

const script = readFileSync(new URL('../skills/system/system-clash-proxy-config/assets/clash-override.js', import.meta.url), 'utf8');
const node = name => ({ name, type: 'socks5', server: '192.0.2.1', port: 1080, udp: true });
const base = () => ({ proxies: [node('🇭🇰 01'), node('Tokyo'), node('SG 1')], 'mixed-port': 7780 });
const group = (out, name) => out['proxy-groups'].find(g => g.name === name);
function render(config, settings = {}) {
  const context = vm.createContext({ console: { info() {}, error() {} } });
  const program = script + '\nObject.assign(POLICY,' + JSON.stringify(settings) + ');\nmain(' + JSON.stringify(config) + ')';
  return JSON.parse(JSON.stringify(vm.runInContext(program, context, { timeout: 2000 })));
}

test('actual Party entry recreates the selected DNS path and rejects unbounded subscription DIRECT', () => {
  const source = {
    ...base(), hosts: { 'baidu.com': '223.5.5.5' }, dns: { nameserver: ['system'], fallback: ['system'], 'nameserver-policy': { '*': 'system' } },
    rules: ['GEOSITE,cn,DIRECT', 'IP-CIDR,0.0.0.0/0,DIRECT', 'DOMAIN-WILDCARD,*,DIRECT', 'PROCESS-NAME,example,DIRECT',
      'DOMAIN,api.allowed.test,DIRECT', 'DOMAIN-SUFFIX,allowed.test,DIRECT', 'DOMAIN-WILDCARD,img?.fixed.test,DIRECT',
      'IP-CIDR,192.0.2.40/32,DIRECT,no-resolve', 'IP-CIDR,192.0.2.55/32,DIRECT,src', 'MATCH,DIRECT', 'DOMAIN,late.test,DIRECT']
  };
  const out = render(source, { forceProxy: ['api.allowed.test'] });
  assert.deepEqual(out.hosts, {});
  assert.deepEqual(out.dns.nameserver, ['https://1.1.1.1/dns-query#main']);
  assert.deepEqual(out.dns['direct-nameserver'], out.dns.nameserver);
  assert.deepEqual(out.dns.fallback, []);
  assert.equal(out.dns['nameserver-policy'], undefined);
  assert.deepEqual(out.dns['proxy-server-nameserver'], ['rcode://refused']);
  assert.deepEqual(render(base()).rules.filter(rule => rule.includes(',DIRECT')), []);
  assert.ok(render(base(), { direct: ['approved.test'] }).rules.includes('DOMAIN,approved.test,DIRECT'));
  assert.ok(out.rules.indexOf('DOMAIN,api.allowed.test,main') < out.rules.indexOf('DOMAIN-SUFFIX,allowed.test,DIRECT'));
  assert.ok(out.rules.includes('DOMAIN-WILDCARD,img?.fixed.test,DIRECT'));
  assert.ok(out.rules.includes('IP-CIDR,192.0.2.40/32,DIRECT,no-resolve'));
  assert.ok(!out.rules.some(rule => /GEOSITE|0\.0\.0\.0\/0|,src|PROCESS|late\.test|MATCH,DIRECT|category-ai/.test(rule)));
  assert.equal(out.rules.at(-1), 'MATCH,main');
  assert.deepEqual(render(out, { forceProxy: ['api.allowed.test'] }), out);
});

test('an explicitly adopted wide rule carries its referenced resource and its protected download path', () => {
  const office = 'RULE-SET,office,DIRECT';
  const source = { ...base(), rules: [office, 'GEOSITE,cn,DIRECT', 'MATCH,Vendor'],
    'rule-providers': { office: { type: 'http', behavior: 'domain', url: 'https://rules.invalid/list' }, unused: {} } };
  const out = render(source, { approvedDirectRules: [office] });
  assert.deepEqual(Object.keys(out['rule-providers']), ['office']);
  assert.equal(out['rule-providers'].office.proxy, 'main');
  assert.ok(out.rules.includes(office));
  assert.ok(!out.rules.includes('GEOSITE,cn,DIRECT'));
  assert.deepEqual(render({ ...source, 'rule-providers': {} }, { approvedDirectRules: [office] }).rules, ['MATCH,REJECT']);
});

test('region, flag, duplicate, dialer dependency and exclusion semantics survive a second render', () => {
  const source = { proxies: [
    ...['🇭🇰 01','🇹🇼 IEPL','🇸🇬','JP-1','JP-1','JP-1_1','首爾','🇲🇾','美國 LAX','TG 法国','剩余流量 3G','main','All','bad','trial 2','old HK'].map(node),
    { ...node('chain'), 'dialer-proxy': 'main' }, { ...node('orphan'), 'dialer-proxy': 'bad' },
    { ...node('fake'), type: 'direct' }
  ] };
  const settings = { remove: { names: ['bad'], keywords: ['old'], patterns: ['^trial \\d+$'], regions: ['KR'] } };
  const out = render(source, settings);
  const names = out.proxies.map(n => n.name);
  assert.equal(new Set(names).size, names.length);
  for (const missing of ['bad','trial 2','old HK','orphan','首爾','main','All','fake']) assert.ok(!names.includes(missing), missing);
  assert.equal(out.proxies.find(n => n.name === 'chain')['dialer-proxy'], 'main_1');
  for (const [region, member] of Object.entries({ HK: '🇭🇰 01', TW: '🇹🇼 IEPL', SG: '🇸🇬', JP: 'JP-1_2', AS: '🇲🇾', US: '美國 LAX', Other: 'TG 法国' })) {
    assert.ok(group(out, region).proxies.includes(member), region);
  }
  assert.deepEqual(group(out, 'info').proxies, ['剩余流量 3G']);
  assert.deepEqual(group(out, 'tg').proxies, ['main', 'SG']);
  assert.deepEqual(render(out, settings), out);
});

test('provider-only subscriptions apply removal at refresh and all dynamic groups reject emptiness', () => {
  const source = { 'proxy-providers': { live: { type: 'http', url: 'https://sub.invalid/proxies', 'exclude-filter': 'spam',
    override: { 'additional-prefix': 'former ' }, 'health-check': { enable: true, interval: 60 } } } };
  const settings = { remove: { names: ['bad'], keywords: ['trial'], patterns: [], regions: ['HK'] } };
  const out = render(source, settings);
  const provider = out['proxy-providers'].live;
  assert.equal(provider.proxy, 'main');
  assert.ok(provider['exclude-filter'].includes('spam'));
  assert.ok(provider['exclude-filter'].includes('^bad$'));
  assert.ok(provider['exclude-type'].split('|').includes('direct'));
  assert.ok(provider.override['additional-prefix'].endsWith('former '));
  assert.deepEqual(group(out, 'All').use, ['live']);
  assert.ok(!group(out, 'HK'));
  assert.ok(out['proxy-groups'].every(g => g['empty-fallback'] === 'REJECT'));
  assert.deepEqual(render(out, settings), out);
  assert.deepEqual(group(render({ proxies: [node('bad')] }, settings), 'main').proxies, ['REJECT']);
  const onlyDeleted = { 'proxy-providers': { local: { type: 'inline', payload: [node('bad'), node('HK 01')] } } };
  const empty = render(onlyDeleted, settings);
  assert.deepEqual(empty['proxy-providers'], {});
  assert.deepEqual(group(empty, 'main').proxies, ['REJECT']);
  const surviving = render({ ...onlyDeleted, proxies: [node('JP 01')] }, settings);
  assert.ok(group(surviving, 'JP').proxies.includes('JP 01'));
});

test('numeric families, refuse-all settings failures and missing bootstrap never introduce a physical resolver', () => {
  const out = render(base(), { direct: ['2001:db8::5', '2001:db8::/48', '198.51.100.55', '+.host.test'] });
  assert.ok(out.rules.includes('IP-CIDR6,2001:db8::5/128,DIRECT,no-resolve'));
  assert.ok(out.rules.includes('IP-CIDR6,2001:db8::/48,DIRECT,no-resolve'));
  assert.ok(out.rules.includes('IP-CIDR,198.51.100.55/32,DIRECT,no-resolve'));
  for (const invalid of [{direct:['2001:::ffff']},{direct:['*']},{resolver:'https://resolver.invalid/dns-query'},{dnsListen:'0.0.0.0:1053'},{sessionPort: -1}]) {
    const bad = render(base(), invalid);
    assert.deepEqual(bad.rules, ['MATCH,REJECT']);
    assert.deepEqual(bad.dns.nameserver, ['rcode://refused']);
  }
});

const sessionPolicy = { direct: ['+.shared.test', '*.sub.allowed.test', 'asset?.fixed.test', '192.0.2.115'], forceProxy: ['private.shared.test'], sessionPort: 17783 };
test('session PAC and independent core enforce the same name boundary when two hosts share an address', () => {
  const profile = render(base(), sessionPolicy);
  assert.deepEqual(render(profile, sessionPolicy), profile);
  const { config, pac } = prepareSession(profile, node('backup'), 'physical-test');
  const decide = host => vm.runInNewContext(pac + '\nFindProxyForURL("",' + JSON.stringify(host) + ')');
  for (const host of ['shared.test','a.b.shared.test','X.SUB.ALLOWED.TEST.','asset7.fixed.test']) {
    assert.equal(decide(host), 'PROXY 127.0.0.1:17783', host);
  }
  for (const host of ['private.shared.test','unlisted.test','sub.allowed.test','assets27.fixed.test','192.0.2.115','notshared.test']) {
    assert.equal(decide(host), 'DIRECT', host);
  }
  assert.equal(config.tun.enable, false);
  assert.equal(config['allow-lan'], false);
  assert.equal(config.rules[0], 'DOMAIN,private.shared.test,REJECT');
  assert.ok(config.rules.includes('DOMAIN-SUFFIX,shared.test,Domain-Direct'));
  assert.equal(config.rules.at(-1), 'MATCH,REJECT');
  assert.ok(config.rules.every(rule => !/Standby-DNS|IP-CIDR/.test(rule)));
  assert.deepEqual(config.dns.nameserver, ['https://1.1.1.1/dns-query#Session-DNS']);
  assert.deepEqual(config['proxy-groups'][0].proxies, ['Primary-DNS', 'Standby-DNS']);
  assert.ok(!pac.includes('dnsResolve'));
  // The main core is the sole TUN owner; its DNS upstream is explicitly protected ahead of every exemption.
  assert.equal(profile.rules[0], 'IP-CIDR,1.1.1.1/32,main,no-resolve');
  assert.ok(!group(profile, 'All').proxies.includes('Whitelist-Session'));
});

test('preparation rejects incomplete client output, unpinned standby and unrepresentable higher-priority rules', async () => {
  const profile = render(base(), sessionPolicy);
  assert.throws(() => prepareSession({ ...profile, tun: {} }, node('x'), 'wan'));
  assert.throws(() => prepareSession({ ...profile, authentication: ['malformed'] }, node('x'), 'wan'));
  const auth = prepareSession({ ...profile, authentication: ['local:synthetic'] }, node('x'), 'wan').config.proxies[0];
  assert.deepEqual([auth.username, auth.password], ['local', 'synthetic']);
  assert.throws(() => prepareSession(profile, { ...node('x'), server: 'node.test' }, 'wan'));
  assert.throws(() => prepareSession(profile, { ...node('x'), 'dialer-proxy': 'main' }, 'wan'));
  assert.throws(() => prepareSession({ ...profile, rules: [profile.rules[0], 'PROCESS-NAME,a,main', ...profile.rules.slice(1)] }, node('x'), 'wan'));
  await assert.rejects(runSession('missing', 'missing', 0), /端口/);
});

test('prepared artifacts are bound to their source and currently selected subscription', async t => {
  const work = mkdtempSync(join(tmpdir(), 'skills-clash-binding-'));
  t.after(() => rmSync(work, { recursive: true, force: true }));
  const live = join(work, 'effective.json');
  const selection = join(work, 'current');
  const profile = render(base(), sessionPolicy);
  const raw = JSON.stringify(profile);
  writeFileSync(live, raw);
  writeFileSync(selection, 'one');
  const prepared = prepareSession(profile, node('backup'), 'wan', 65);
  assert.equal(prepared.config.proxies.find(p => p.name === 'Domain-Direct')['routing-mark'], 65);
  assert.throws(() => writeSession(prepared, work, live, sha256('old')), /已变化/);
  const bundle = writeSession(prepared, work, live, sha256(raw), [selection]);
  writeFileSync(selection, 'two');
  await assert.rejects(runSession(process.execPath, bundle, 17784), /订阅已变化/);
  writeFileSync(join(bundle, 'whitelist.pac'), 'changed');
  await assert.rejects(runSession(process.execPath, bundle, 17784), /摘要不符/);
});

test('Mihomo offline parser accepts actual inline, provider-only, empty, denied and independent-session artifacts',
  { skip: !process.env.CLASH_TEST_MIHOMO }, t => {
    const work = mkdtempSync(join(tmpdir(), 'skills-clash-parse-'));
    t.after(() => rmSync(work, { recursive: true, force: true }));
    const session = render(base(), sessionPolicy);
    const providerOnly = render({ 'proxy-providers': { local: { type: 'inline', payload: [node('JP 01')] } } });
    const filteredInline = render({ 'proxy-providers': { local: { type: 'inline', payload: [node('HK 01')] } } }, { remove: { regions: ['HK'] } });
    const v6 = render(base(), { ...sessionPolicy, resolver: 'https://[2001:db8::53]/dns-query' });
    assert.deepEqual(v6.dns.nameserver, ['https://[2001:db8::53]:443/dns-query#main']);
    for (const [index, config] of [session, providerOnly, filteredInline, render({}), render(base(), { direct: ['*'] }),
      prepareSession(session, node('backup'), 'test-interface').config, v6,
      prepareSession(v6, node('backup'), 'test-interface').config].entries()) {
      const file = join(work, 'fixture-' + index + '.json');
      writeFileSync(file, JSON.stringify(config));
      const result = spawnSync(process.env.CLASH_TEST_MIHOMO, ['-t', '-d', work, '-f', file], { cwd: work, encoding: 'utf8', timeout: 45000, windowsHide: true,
        env: { ...process.env, HTTP_PROXY: 'http://127.0.0.1:9', HTTPS_PROXY: 'http://127.0.0.1:9' } });
      assert.equal(result.status, 0, 'fixture ' + index + '\n' + (result.error || '') + result.stdout + result.stderr);
    }
  });

test('specific source exceptions still precede inherited suffixes; a vendor group name cannot grant a domain exemption', () => {
  const source = { ...base(), rules: ['DOMAIN,private.shared.test,Vendor', 'DOMAIN,denied.shared.test,REJECT',
    'DOMAIN,vendor.test,Whitelist-Session', 'DOMAIN-SUFFIX,shared.test,DIRECT', 'MATCH,Vendor'] };
  const out = render(source, { direct: [], sessionPort: 17783 });
  assert.ok(out.rules.indexOf('DOMAIN,private.shared.test,main') < out.rules.indexOf('DOMAIN-SUFFIX,shared.test,Whitelist-Session'));
  assert.ok(out.rules.includes('DOMAIN,denied.shared.test,REJECT'));
  assert.ok(!out.rules.includes('DOMAIN,vendor.test,Whitelist-Session'));
  assert.deepEqual(render(out, { direct: [], sessionPort: 17783 }), out);
});

test('offline session forwards an approved hostname, refuses its IP and a shared-IP neighbour, and stops on policy change',
  { skip: !process.env.CLASH_TEST_MIHOMO, timeout: 60000 }, async t => {
    const work = mkdtempSync(join(tmpdir(), 'skills-clash-session-'));
    t.after(() => rmSync(work, { recursive: true, force: true }));
    const origin = createServer((req, res) => res.end('loopback-origin'));
    function open(server) {
      return new Promise((ok, fail) => {
        server.once('error', fail);
        server.listen(0, '127.0.0.1', () => ok(server.address().port));
      });
    }
    const originPort = await open(origin);
    t.after(() => new Promise(resolve => origin.close(resolve)));
    const reservations = [createServer(), createServer(), createServer(), createServer()];
    const [mixed, pacPort, deadPrimary, deadStandby] = await Promise.all(reservations.map(open));
    await Promise.all(reservations.map(server => new Promise(ok => server.close(ok))));
    const profile = render({ ...base(), 'mixed-port': deadPrimary },
      { direct: ['allowed.shared.test', 'unresolved.shared.test'], sessionPort: mixed, resolver: 'https://127.0.0.1/dns-query' });
    const { config, pac } = prepareSession(profile, { ...node('standby'), server: '127.0.0.1', port: deadStandby }, 'loopback-test');
    // Both hostnames share the same loopback origin. All DNS and health paths also terminate on loopback.
    // The deployment interface constraint is checked on real hosts at activation.
    for (const outbound of config.proxies) delete outbound['interface-name'];
    config.hosts = { 'allowed.shared.test': '127.0.0.1', 'other.shared.test': '127.0.0.1' };
    const live = join(work, 'effective.json');
    const raw = JSON.stringify(profile);
    writeFileSync(live, raw);
    const bundle = writeSession({ config, pac }, work, live, sha256(raw));
    const result = runSession(process.env.CLASH_TEST_MIHOMO, bundle, pacPort)
      .then(() => null, error => error);
    function request(port, path) {
      return new Promise(resolve => {
        const headers = path.startsWith('http://') ? { Host: new URL(path).host } : {};
        const req = get({ hostname: '127.0.0.1', port, path, headers, agent: false }, res => {
          let body = ''; res.setEncoding('utf8'); res.on('data', data => body += data);
          res.on('end', () => resolve({ status: res.statusCode, body }));
          res.on('error', () => resolve({ status: 0 }));
        });
        req.setTimeout(1200, () => req.destroy());
        req.on('error', () => resolve({ status: 0 }));
      });
    }
    try {
      let served;
      const until = Date.now() + 35000;
      do {
        served = await request(pacPort, '/whitelist.pac');
        if (served.status === 200) break;
        const early = await Promise.race([result, delay(150).then(() => undefined)]);
        assert.equal(early, undefined, early?.message);
      } while (Date.now() < until);
      assert.equal(served.body, pac);
      const hit = host => request(mixed, 'http://' + host + ':' + originPort + '/check');
      // Listeners can answer the SOCKS greeting before the newly started core's DNS hosts are ready.
      const readyBy = Date.now() + 8000;
      let first;
      do {
        first = await hit('allowed.shared.test');
        if (first.body === 'loopback-origin') break;
        await delay(120);
      } while (Date.now() < readyBy);
      assert.equal(first.body, 'loopback-origin', 'allowed hostname via the fresh core, HTTP ' + first.status);
      assert.notEqual((await hit('other.shared.test')).body, 'loopback-origin');
      assert.notEqual((await hit('127.0.0.1')).body, 'loopback-origin');
      assert.notEqual((await hit('unresolved.shared.test')).body, 'loopback-origin');
      assert.equal((await hit('allowed.shared.test')).body, 'loopback-origin');
      writeFileSync(live, '{"changed":true}');
      assert.match((await result).message, /有效配置已变化/);
      assert.equal((await request(pacPort, '/whitelist.pac')).status, 0);
    } finally {
      writeFileSync(live, '{}');
      await result;
    }
  });
