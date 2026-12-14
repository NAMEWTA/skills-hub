import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { runInNewContext } from 'node:vm';
import { build } from '../skills/system/system-clash-proxy-config/scripts/build-verge.mjs';

const path = fileURLToPath(new URL('../skills/system/system-clash-proxy-config/scripts/build-verge.mjs', import.meta.url));
const node = name => ({ name, type: 'socks5', server: '192.0.2.9', port: 1080, password: 'not-a-real-credential' });
const sub = { proxies: ['US 1', 'TW 1', '台北 2', 'SG-B', '東京', 'FR A', '剩余流量'].map(node),
  rules: ['DOMAIN,old.test,DIRECT', 'MATCH,DIRECT'], listeners: [{}], tunnels: [{}], bypass: ['*'],
  dns: { 'nameserver-policy': { '*': 'system' } }, tun: { stack: 'system', mtu: 1350 } };
const settings = { cn: true, networks: ['192.0.2.4'], wildcards: ['*.project.*'], forceSuffixes: ['api.project.test'],
  forceGeo: ['google'], forceHosts: ['control.test'], resolvers: ['192.0.2.1'], bootstrap: ['192.0.2.2'], tun: true };
const render = (script, input) => JSON.parse(JSON.stringify(runInNewContext(script + '\nmain(input)', { input }, { timeout: 2000 })));
const group = (config, name) => config['proxy-groups'].find(g => g.name === name);
const temp = t => {
  const dir = mkdtempSync(join(tmpdir(), 'verge-fixture-'));
  t.after(() => rmSync(dir, { force: true, recursive: true }));
  return dir;
};

test('Verge: one source for direct rules, protected UDP, explicit bootstrap, no legacy bypass', () => {
  const { script, summary, rules } = build(settings, sub);
  assert.equal(summary.direct, 3);
  assert.equal(summary.excluded, 1);
  assert.deepEqual(rules.trim().split(/\r?\n/), ['prepend: []', 'append: []', 'delete: []']);
  assert.ok(!script.includes('not-a-real-credential') && !script.includes('台北 2'));
  const c = render(script, sub);
  assert.deepEqual(c.rules.slice(-6), ['DOMAIN-WILDCARD,*.project.*,DIRECT', 'IP-CIDR,192.0.2.4/32,DIRECT,no-resolve',
    'GEOSITE,cn,DIRECT', 'NETWORK,UDP,main', 'NETWORK,UDP,REJECT', 'MATCH,main']);
  for (const test of ['DOMAIN-SUFFIX,api.project.test','GEOSITE,google','DOMAIN,control.test']) {
    const i = c.rules.indexOf(test + ',main');
    assert.ok(i >= 0 && i < c.rules.length - 6);
    assert.equal(c.rules[i+1], 'AND,((NETWORK,UDP),(' + test + ')),REJECT');
  }
  assert.ok(!c.rules.some(r => r.includes('old.test')));
  assert.ok(!c.listeners && !c.tunnels && !c.bypass && !c.sniffer.enable);
  assert.equal(c.dns['nameserver-policy'], undefined);
  for (const key of ['default-nameserver','nameserver','direct-nameserver']) assert.deepEqual(c.dns[key], ['https://192.0.2.1/dns-query#main']);
  assert.deepEqual(c.dns['proxy-server-nameserver'], ['https://192.0.2.2/dns-query#DIRECT']);
  assert.ok(c.rules.includes('IP-CIDR,192.0.2.2/32,REJECT,no-resolve'));
  assert.equal(c.tun.stack, 'system');
  assert.equal(c.tun.mtu, 1350);
  assert.deepEqual(c.tun['dns-hijack'], ['any:53','tcp://any:53']);
  assert.deepEqual(render(script,c),c);
});

test('Verge: manual and automatic are distinct, reload adapts to a different subscription', () => {
  const { script } = build({}, sub);
  const c = render(script, sub);
  assert.deepEqual(group(c,'main').proxies,['REJECT','美国','台湾','新加坡','日本','其他']);
  assert.deepEqual(group(c,'台湾').proxies,['超时切换 · 台湾','TW 1','台北 2']);
  assert.deepEqual(group(c,'超时切换 · 台湾').proxies,['TW 1','台北 2']);
  assert.equal(group(c,'超时切换 · 台湾').hidden,true);
  assert.equal(group(c,'超时切换 · 台湾').type,'url-test');
  assert.ok(c.profile['store-selected']);
  assert.deepEqual(c.dns,sub.dns);
  assert.deepEqual(c.tun,sub.tun);
  assert.equal(c.rules.some(r=>r.includes(',DIRECT')),false);
  const replacement = render(script,{proxies:[node('JP-new')]});
  assert.deepEqual(group(replacement,'main').proxies,['REJECT','日本']);
  assert.deepEqual(group(replacement,'日本').proxies,['超时切换 · 日本','JP-new']);
});

test('Verge: bad inputs never silently widen direct access or erase a provider', () => {
  for (const bad of [{hosts:['bad,main']}, {networks:['192.0.2.2/24']}, {networks:['0.0.0.0/0']},
    {wildcards:['*.*']}, {cn:'false'}, {tun:true}, {upstreams:[]}, {forceGeo:['cn,DIRECT']}, {bootstrap:['192.0.2.3']}]) {
    assert.throws(()=>build(bad,sub));
  }
  const { script } = build({},sub);
  for (const input of [{proxies:[]},{proxies:[node('main')]},{proxies:[node('JP'),node('JP')]},
    {...sub,'proxy-providers':{other:{type:'http'}}},{proxies:[{...node('SG'),'dialer-proxy':'x'}]}]) {
    assert.throws(()=>build({},input));
    assert.deepEqual(render(script,input).rules,['MATCH,REJECT']);
  }
  const named = {proxies:[{...node('US'), server:'edge.test'}]};
  assert.throws(()=>build({resolvers:settings.resolvers},named));
  assert.ok(build(settings,named));
});

test('Verge CLI outputs only the import pair and refuses to overwrite', t => {
  const cwd = temp(t);
  writeFileSync(join(cwd,'policy.json'),JSON.stringify(settings));
  writeFileSync(join(cwd,'sub.json'),JSON.stringify(sub));
  const run = () => spawnSync(process.execPath,[path,'policy.json','sub.json','out'],{encoding:'utf8',cwd,windowsHide:true});
  const result=run();
  assert.equal(result.status,0,result.stderr);
  assert.equal(JSON.parse(result.stdout).nodes,6);
  assert.equal(readFileSync(join(cwd,'out','extension.js'),'utf8'),build(settings,sub).script);
  assert.ok(readFileSync(join(cwd,'out','rules.yaml'),'utf8'));
  assert.equal(run().status,1);
});

test('Verge: real core parses protected UDP and dual DNS paths offline', {skip:!process.env.CLASH_TEST_MIHOMO}, t => {
  const cwd=temp(t);
  const {script}=build({...settings,cn:false,forceGeo:[]},sub);
  const config=render(script,sub);
  const result=spawnSync(process.env.CLASH_TEST_MIHOMO,['-t','-d',cwd,'-f','-'],{
    cwd,input:JSON.stringify(config),encoding:'utf8',timeout:15000,windowsHide:true,
    env:{...process.env,HTTP_PROXY:'http://127.0.0.1:9',HTTPS_PROXY:'http://127.0.0.1:9'}
  });
  assert.equal(result.status,0,result.stdout+result.stderr);
});
