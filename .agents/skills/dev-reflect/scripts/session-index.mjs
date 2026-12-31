#!/usr/bin/env node
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { randomUUID } from 'node:crypto';
import { parseArgs } from 'node:util';
import { pathToFileURL } from 'node:url';

const fields = ['seq', 'updated_at', 'hostname', 'cwd', 'client', 'session_id', 'path', 'cursor', 'summary'];
const header = fields.join('\t');
const clients = ['claude', 'codex', 'pi', 'agy'];
const plain = value => typeof value === 'string' && value.trim() && !/[\0\t\r\n]/.test(value);
const key = item => item.client + '\t' + (item.session_id ?? item.id);
const versionOf = row => row?.cursor.split('|')[0];
const ctime = version => BigInt(version.split(':')[0]);

function indexPath(root, create) {
  let dir = fs.realpathSync.native(root);
  for (const name of ['temp', 'skills-hub', 'dev', 'dev-reflect']) {
    dir = path.join(dir, name);
    if (create) {
      try { fs.mkdirSync(dir, { mode: 0o700 }); }
      catch (error) { if (error.code !== 'EEXIST') throw error; }
    }
    const info = fs.lstatSync(dir, { throwIfNoEntry: false });
    if (!info && !create) return;
    if (!info?.isDirectory()) throw new Error('索引目录须为项目内的普通目录');
  }
  return path.join(dir, 'sessions.tsv');
}

function read(file, cwd) {
  const rows = new Map();
  const info = file && fs.lstatSync(file, { throwIfNoEntry: false });
  if (!info) return rows;
  if (!info.isFile() || info.nlink !== 1) throw new Error('索引须为独立普通文件');
  const lines = fs.readFileSync(file, 'utf8').replace(/\r?\n$/, '').split(/\r?\n/);
  if (lines.shift() !== header || !lines.length) throw new Error('索引表头不匹配或内容不完整，保留原件');
  const hostname = os.hostname();
  let last = 0;
  for (const line of lines) {
    const values = line.split('\t');
    const seq = Number(values[0]);
    if (values.length !== fields.length || !values.every(plain) || !Number.isSafeInteger(seq) ||
        seq <= last) throw new Error('索引行异常，保留原件');
    const row = Object.fromEntries(fields.map((name, i) => [name, values[i]]));
    if (row.cwd !== cwd || row.hostname !== hostname) throw new Error('索引归属与本机工作区不符，保留原件');
    if (rows.has(key(row))) throw new Error('索引会话重复，保留原件');
    rows.set(key(row), row);
    last = seq;
  }
  return rows;
}

function validate(root, candidates) {
  const cwd = fs.realpathSync.native(root);
  if (!plain(cwd) || !Array.isArray(candidates)) throw new Error('需要本项目的候选列表');
  const ids = new Set();
  const hostname = os.hostname();
  for (const item of candidates) {
    if (!item || item.cwd !== cwd || item.hostname !== hostname || !clients.includes(item.client) ||
        item.client !== candidates[0].client || !plain(item.id) || item.session_id != null || ids.has(item.id) ||
        !plain(item.path) || !path.isAbsolute(item.path) || !item.path.endsWith('.jsonl') ||
        !/^\d+:-?\d+:\d+:\d+:\d+$/.test(item.version)) throw new Error('候选归属、版本或唯一性无法核实');
    ids.add(item.id);
  }
  return cwd;
}

export function next(root, candidates, { id, limit = 10 } = {}) {
  const cwd = validate(root, candidates);
  const rows = read(indexPath(root, false), cwd);
  return candidates.filter(item => id ? item.id === id : versionOf(rows.get(key(item))) !== item.version)
    .sort((a, b) => Number(ctime(b.version) - ctime(a.version)) || a.id.localeCompare(b.id))
    .slice(0, limit).map(item => {
      const old = rows.get(key(item));
      const { hostname, client, id, path, size, modified, version } = item;
      return { hostname, client, id, path, size, modified, version,
        prior: old && { cursor: old.cursor, summary: old.summary, path: old.path } };
    });
}

export function show(root, { query = '', id, limit = 10 } = {}) {
  const rows = read(indexPath(root, false), fs.realpathSync.native(root));
  const needle = query.toLowerCase();
  return [...rows.values()].reverse().filter(row => (!id || row.session_id === id) &&
    (!needle || row.summary.toLowerCase().includes(needle))).slice(0, limit);
}

function save(file, rows) {
  const lines = Array.from(rows.values(), row => fields.map(name => row[name]).join('\t'));
  const tmp = file + '.' + randomUUID() + '.tmp';
  try {
    fs.writeFileSync(tmp, [header, ...lines, ''].join('\n'), { flag: 'wx', mode: 0o600 });
    fs.renameSync(tmp, file);
  } finally { fs.rmSync(tmp, { force: true }); }
}

export function record(root, candidates, { id, summary, event = '', revisit = false }) {
  validate(root, candidates);
  if (!plain(id) || !plain(summary) || (event && !plain(event))) throw new Error('需要会话 ID、单行脱敏摘要和有效位置');
  const item = candidates.find(candidate => candidate.id === id);
  if (!item) throw new Error('清单中没有该会话');
  const file = indexPath(root, true);
  const lock = file + '.lock';
  try { fs.mkdirSync(lock); }
  catch (error) {
    if (error.code === 'EEXIST') throw new Error('索引写入中，稍后重新读取再试');
    throw error;
  }
  try {
    const rows = read(file, item.cwd);
    const previous = versionOf(rows.get(key(item)));
    if (previous === item.version && !revisit) throw new Error('候选已记录，重新总结同一版本请用 --revisit');
    if (previous && ctime(item.version) < ctime(previous)) throw new Error('清单早于已记录版本，请重新核对原件');
    const seq = Number(Array.from(rows.values()).at(-1)?.seq ?? 0) + 1;
    if (!Number.isSafeInteger(seq)) throw new Error('序号超出安全范围');
    const row = {
      seq, updated_at: new Date().toISOString(), hostname: item.hostname, cwd: item.cwd, client: item.client,
      session_id: id, path: item.path, cursor: item.version + (event ? '|' + event : ''), summary: summary.trim(),
    };
    rows.delete(key(item));
    rows.set(key(item), row);
    save(file, rows);
    return row;
  } finally { fs.rmdirSync(lock); }
}

if (process.argv[1] && fs.existsSync(process.argv[1]) && import.meta.url === pathToFileURL(fs.realpathSync(process.argv[1])).href) {
  if (process.argv.includes('--help')) {
    console.log('用法 node session-index.mjs show [--query 主题] [--id 标识] | next [--id 标识] | record --id 标识 --summary 摘要 [--event 位置] [--revisit]\n可加 --root 项目。show 与 next 默认返回 10 条，可用 --limit 指定。next 和 record 从标准输入接收本次需要的会话清单。');
    process.exit(0);
  }
  try {
    const [action, ...args] = process.argv.slice(2);
    const { values } = parseArgs({ args, options: {
      root: { type: 'string', default: '.' }, id: { type: 'string' }, query: { type: 'string' },
      summary: { type: 'string' }, event: { type: 'string' }, revisit: { type: 'boolean' },
      limit: { type: 'string', default: '10' },
    } });
    values.limit = Number(values.limit);
    if (!Number.isSafeInteger(values.limit) || values.limit < 1) throw new Error('请输入正整数条数');
    if (action === 'show') console.log(JSON.stringify(show(values.root, values)));
    else if (action === 'next' || action === 'record') {
      let input;
      try { input = JSON.parse(fs.readFileSync(0, 'utf8').replace(/^\uFEFF/, '')); }
      catch { throw new Error('请提供已确认的本项目会话列表'); }
      console.log(JSON.stringify((action === 'next' ? next : record)(values.root, input, values)));
    } else throw new Error('使用 show、next 或 record');
  } catch (error) { console.error(error.message); process.exitCode = 1; }
}
