import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { createServer as http, get } from 'node:http';
import { createServer as https } from 'node:https';
import { connect } from 'node:net';
import { readFileSync, writeFileSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import vm from 'node:vm';
import { prepareSession, sha256, writeSession } from '../skills/system/system-clash-proxy-config/scripts/prepare-session.mjs';
import { runSession } from '../skills/system/system-clash-proxy-config/scripts/run-session.mjs';

const override = readFileSync(new URL('../skills/system/system-clash-proxy-config/assets/clash-override.js', import.meta.url), 'utf8');
const native = process.env.CLASH_TEST_MIHOMO;
const openssl = process.env.CLASH_TEST_OPENSSL;

function bind(server) {
  return new Promise((ok, fail) => {
    server.once('error', fail);
    server.listen(0, '127.0.0.1', () => ok(server.address().port));
  });
}

function close(server) {
  server.closeAllConnections();
  return new Promise(ok => server.close(ok));
}

function lookupThroughProxy(port, domain, originPort) {
  const host = domain + ':' + originPort;
  return new Promise(resolve => {
    const req = get({ hostname: '127.0.0.1', port, path: 'http://' + host + '/', headers: { Host: host }, agent: false }, res => {
      let body = '';
      res.on('data', chunk => { body += chunk; });
      res.on('end', () => resolve(body));
      res.on('error', () => resolve(''));
    });
    req.setTimeout(1700, () => req.destroy());
    req.on('error', () => resolve(''));
  });
}

test('with the main proxy offline only DNS traverses the standby and approved HTTP still reaches the origin',
  { skip: !(native && openssl), timeout: 60000 }, async t => {
    const work = mkdtempSync(join(tmpdir(), 'clash-standby-dns-'));
    t.after(() => rmSync(work, { force: true, recursive: true }));
    // The ephemeral issuer is private to this fixture and is never installed on the host.
    const cert = spawnSync(openssl, ['req', '-x509', '-newkey', 'ec', '-pkeyopt', 'ec_paramgen_curve:P-256',
      '-sha256', '-nodes', '-subj', '/CN=loopback-dns', '-addext', 'subjectAltName=IP:127.0.0.1', '-days', '1',
      '-keyout', 'key.pem', '-out', 'ca.pem'], { cwd: work, encoding: 'utf8', windowsHide: true });
    assert.equal(cert.status, 0, cert.error?.message || cert.stderr);
    const ca = readFileSync(join(work, 'ca.pem'), 'utf8');
    const key = readFileSync(join(work, 'key.pem'));
    const fromStandby = new Map();
    const queries = [];
    const doh = https({ key, cert: ca }, async (req, res) => {
      if (req.method === 'HEAD') { res.writeHead(405).end(); return; }
      const chunks = [];
      for await (const chunk of req) chunks.push(chunk);
      const raw = req.method === 'GET' ? Buffer.from(new URL(req.url, 'https://localhost').searchParams.get('dns') || '', 'base64url') : Buffer.concat(chunks);
      let offset = 12;
      const labels = [];
      while (offset < raw.length && raw[offset] > 0 && raw[offset] <= 63) {
        const size = raw[offset++];
        labels.push(raw.subarray(offset, offset + size).toString('ascii'));
        offset += size;
      }
      if (offset + 5 > raw.length) { res.writeHead(400).end(); return; }
      const question = raw.subarray(12, offset + 5);
      const family = raw.readUInt16BE(offset + 1);
      const answer = family === 1 ? Buffer.from('c00c000100010000000100047f000001', 'hex') : Buffer.alloc(0);
      const header = Buffer.from('000081800001000000000000', 'hex');
      raw.copy(header, 0, 0, 2);
      header.writeUInt16BE(answer.length ? 1 : 0, 6);
      queries.push({ host: labels.join('.'), standby: fromStandby.has(req.socket.remotePort) });
      res.writeHead(200, { 'Content-Type': 'application/dns-message' }).end(Buffer.concat([header, question, answer]));
    });
    const dohPort = await bind(doh);
    t.after(() => close(doh));
    const targets = new Set();
    const standby = http();
    standby.on('connect', (req, client, extra) => {
      targets.add(req.url);
      if (req.url !== '127.0.0.1:' + dohPort) { client.end('HTTP/1.1 403 Forbidden\r\n\r\n'); return; }
      const socket = connect(dohPort, '127.0.0.1', () => {
        fromStandby.set(socket.localPort, true);
        client.write('HTTP/1.1 200 Connection Established\r\n\r\n');
        if (extra.length) socket.write(extra);
        client.pipe(socket).pipe(client);
      });
      client.on('error', () => socket.destroy());
      socket.on('error', () => client.destroy());
      client.on('close', () => socket.destroy());
      socket.on('close', () => client.destroy());
    });
    const standbyPort = await bind(standby);
    t.after(() => close(standby));
    const origin = http((req, res) => res.end('fixture-origin'));
    const originPort = await bind(origin);
    t.after(() => close(origin));
    const reservations = [http(), http(), http()];
    const [primaryPort, mixed, pacPort] = await Promise.all(reservations.map(bind));
    await Promise.all(reservations.map(close));

    const options = { direct: ['+.fixture.test'], resolver: 'https://127.0.0.1:' + dohPort + '/dns-query', sessionPort: mixed };
    const original = { 'mixed-port': primaryPort, proxies: [] };
    const profile = vm.runInNewContext(override + '\nObject.assign(POLICY, options); main(original)', { options, original });
    const standbyNode = { name: 'local-standby', type: 'http', server: '127.0.0.1', port: standbyPort };
    const prepared = prepareSession(profile, standbyNode, 'loopback-fixture');
    for (const outbound of prepared.config.proxies) delete outbound['interface-name'];
    prepared.config.tls = { 'custom-certifactes': [ca] }; // Literal field spelling used by Mihomo v1.19.33.
    prepared.config['proxy-groups'][0].interval = 1;
    const live = join(work, 'profile.json');
    const raw = JSON.stringify(profile);
    writeFileSync(live, raw);
    const bundle = writeSession(prepared, work, live, sha256(raw));
    const ended = runSession(native, bundle, pacPort).then(() => null, err => err);
    try {
      let body;
      const deadline = Date.now() + 30000;
      do {
        body = await lookupThroughProxy(mixed, 'approved.fixture.test', originPort);
        if (body === 'fixture-origin') break;
        const early = await Promise.race([ended, delay(200).then(() => undefined)]);
        assert.equal(early, undefined, early?.message);
      } while (Date.now() < deadline);
      assert.equal(body, 'fixture-origin');
      assert.deepEqual([...targets], ['127.0.0.1:' + dohPort]);
      assert.ok(queries.some(q => q.host === 'approved.fixture.test'));
      assert.ok(queries.every(q => q.standby));
      assert.notEqual(await lookupThroughProxy(mixed, 'unlisted.test', originPort), 'fixture-origin');
      assert.ok(!queries.some(q => q.host === 'unlisted.test'));
    } finally {
      writeFileSync(live, '{}');
      await ended;
    }
  });
