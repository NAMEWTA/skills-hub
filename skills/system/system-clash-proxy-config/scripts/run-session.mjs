import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { createConnection, createServer as tcpServer } from 'node:net';
import { readFileSync, realpathSync, statSync } from 'node:fs';
import { setTimeout as delay } from 'node:timers/promises';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { sha256 } from './prepare-session.mjs';

const fingerprint = path => sha256(readFileSync(path));

function listen(server, port) {
  return new Promise((ok, fail) => {
    server.once('error', fail);
    server.listen(port, '127.0.0.1', () => { server.removeListener('error', fail); ok(); });
  });
}

async function waitForMixedPort(port, signal) {
  const deadline = Date.now() + 30000;
  while (!signal.aborted && Date.now() < deadline) {
    const ready = await new Promise(resolve => {
      const socket = createConnection({ host: '127.0.0.1', port });
      let reply = Buffer.alloc(0);
      socket.setTimeout(400);
      socket.once('connect', () => socket.write(Buffer.from([5, 1, 0])));
      socket.on('data', chunk => {
        reply = Buffer.concat([reply, chunk]);
        if (reply.length >= 2) socket.destroy();
      });
      socket.on('error', () => socket.destroy());
      socket.once('timeout', () => socket.destroy());
      socket.once('close', () => resolve(reply[0] === 5 && reply[1] === 0));
    });
    if (ready) return;
    await delay(100, undefined, { signal });
  }
  throw new Error('助手的回环 SOCKS 监听未就绪');
}

export async function runSession(core, bundle, port) {
  if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error('需要有效的 PAC 端口');
  const binary = realpathSync(core);
  const directory = realpathSync(bundle);
  const configPath = join(directory, 'config.yaml');
  const manifest = JSON.parse(readFileSync(join(directory, 'session.json'), 'utf8'));
  const configBytes = readFileSync(configPath);
  const pac = readFileSync(join(directory, 'whitelist.pac'));
  if (sha256(configBytes) !== manifest.config || sha256(pac) !== manifest.pac || !manifest.sources?.length) {
    throw new Error('会话产物与准备时的摘要不符，请重新生成');
  }
  const config = JSON.parse(configBytes.toString('utf8'));
  if (config.tun?.enable !== false || config['allow-lan'] !== false || config.rules?.at(-1) !== 'MATCH,REJECT') {
    throw new Error('需要本技能生成的回环白名单配置');
  }
  const sources = manifest.sources.map(source => {
    const last = statSync(source.file);
    if (realpathSync(source.file) !== source.target || fingerprint(source.file) !== source.digest) throw new Error('订阅已变化，请重新准备');
    return { ...source, last };
  });
  if (port === config['mixed-port']) throw new Error('PAC 与代理监听端口冲突');
  const checkPort = tcpServer();
  await listen(checkPort, config['mixed-port']);
  await new Promise(resolve => checkPort.close(resolve));
  let ready = false;
  const server = createServer((req, res) => {
    if (req.headers.host !== '127.0.0.1:' + port || req.url !== '/whitelist.pac' || !['GET', 'HEAD'].includes(req.method)) {
      res.writeHead(404).end(); return;
    }
    if (!ready) { res.writeHead(503).end(); return; }
    res.writeHead(200, { 'Content-Type': 'application/x-ns-proxy-autoconfig', 'Cache-Control': 'no-store' });
    res.end(req.method === 'HEAD' ? undefined : pac);
  });
  // 先占用 PAC 端口。失败时不启动另一个核心。
  await listen(server, port);
  const child = spawn(binary, ['-d', directory, '-f', configPath], {
    cwd: directory, windowsHide: true, stdio: 'ignore'
  });
  let stopping = false;
  let changed = false;
  const controller = new AbortController();
  const stop = () => {
    if (stopping) return;
    stopping = true;
    ready = false;
    server.close();
    child.kill();
  };
  function checkSource() {
    try {
      if (sources.every(source => {
        if (realpathSync(source.file) !== source.target) return false;
        const current = statSync(source.file);
        const { last } = source;
        if (current.ino === last.ino && current.ctimeMs === last.ctimeMs && current.mtimeMs === last.mtimeMs && current.size === last.size) return true;
        source.last = current;
        return fingerprint(source.file) === source.digest;
      })) return;
    } catch { /* 文件缺失同样撤销会话。 */ }
    changed = true;
    stop();
  }
  const monitor = setInterval(checkSource, 1000);
  process.once('SIGINT', stop);
  process.once('SIGTERM', stop);
  try {
    const ended = new Promise((ok, fail) => {
      child.once('error', fail);
      child.once('exit', (code, signal) => ok({ code, signal }));
    });
    checkSource();
    const running = waitForMixedPort(config['mixed-port'], controller.signal).then(() => {
      if (!stopping) {
        ready = true;
        console.log('会话 PAC http://127.0.0.1:' + port + '/whitelist.pac');
      }
      return ended;
    });
    const { code } = await Promise.race([ended, running]);
    if (changed) throw new Error('有效配置已变化，会话已撤下；核对新版本并重新生成。');
    if (!stopping && code !== 0) throw new Error('会话核心未正常运行，请检查本机端口、权限和内核配置。');
  } finally {
    controller.abort();
    if (child.exitCode === null && child.signalCode === null) child.kill();
    clearInterval(monitor);
    process.removeListener('SIGINT', stop);
    process.removeListener('SIGTERM', stop);
    server.close();
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  try {
    const [core, bundle, port, ...extra] = process.argv.slice(2);
    if (!port || extra.length) throw new Error('用法：node run-session.mjs <mihomo> <会话目录> <PAC端口>');
    await runSession(core, bundle, Number(port));
  } catch (error) { console.error(error.message); process.exitCode = 1; }
}
