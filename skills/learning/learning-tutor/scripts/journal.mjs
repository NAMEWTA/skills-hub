#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { randomUUID } from 'node:crypto';
import { parse, summarize } from './progress.mjs';
import {
  validId, marked, embedNodes, parseNode, renderMapText, normalizeNewlines,
} from './network.mjs';
import { analyzeDrift } from './drift.mjs';

const domain = '.agents/skills-hub/learning';
const root = domain + '/learning-tutor';
const index = root + '/AGENTS.md';
const lock = domain + '/.learning-tutor.lock';
const now = new Date();
const today = [now.getFullYear(), now.getMonth() + 1, now.getDate()].map(n => String(n).padStart(2, '0')).join('-');
const usage = [
  'journal.mjs status [目标ID]',
  'journal.mjs map <目标ID> [--check]',
  'journal.mjs drift <目标ID> [--repo 别名=路径]... [--to 别名=提交]...',
  'journal.mjs start <目标ID> <首份记录.md> [--node 节点稿.md]...',
  'journal.mjs save <目标ID> <已有记录数> <草稿.md> [--node 节点稿.md]...',
  'journal.mjs rebuild',
].join('\n');

// macOS 临时目录可经 /var 进入，子进程 cwd 却在 /private/var。
// 只解析到项目根。根以下保留原路径段，交给 check 逐级检查，读取也用同一相对路径。
function projectDraft(file) {
  if (!path.isAbsolute(file) && !/^[a-zA-Z]:/.test(file)) return file;
  const cwd = process.cwd();
  const resolved = path.resolve(file);
  const rel = path.relative(cwd, resolved);
  if (rel !== '..' && !rel.startsWith('..' + path.sep) && !path.isAbsolute(rel)) return rel;
  const root = path.parse(resolved).root;
  const parts = resolved.slice(root.length).split(path.sep);
  const project = fs.realpathSync.native(cwd);
  let prefix = root;
  for (let i = 0; i < parts.length - 1; i++) {
    prefix = path.join(prefix, parts[i]);
    if (!fs.existsSync(prefix)) break;
    if (path.relative(project, fs.realpathSync.native(prefix)) === '') {
      return parts.slice(i + 1).join(path.sep);
    }
  }
  throw Error('草稿或记录路径必须位于当前项目内 ' + file);
}

// 从 base 开始逐段检查，拒绝任何符号链接、目录联接或硬链接文件。
function checkSegmentPath(baseDir, relativePosix, { dir = false, mustExist = false } = {}) {
  const parts = relativePosix.split('/').filter(Boolean);
  let current = baseDir;
  for (let i = 0; i < parts.length; i++) {
    const part = parts[i];
    if (part === '.' || part === '..') throw Error('路径不能包含越界段 ' + relativePosix);
    current = path.join(current, part);
    const stat = fs.lstatSync(current, { throwIfNoEntry: false });
    if (!stat) {
      if (mustExist) throw Error('缺少必需路径 ' + relativePosix);
      return false;
    }
    if (stat.isSymbolicLink()) throw Error('路径冲突或存在链接 ' + relativePosix);
    const isLast = i === parts.length - 1;
    if (isLast ? (dir ? !stat.isDirectory() : !stat.isFile() || stat.nlink !== 1) : !stat.isDirectory()) {
      throw Error('路径冲突或存在链接 ' + relativePosix);
    }
  }
  return true;
}

function check(file, dir = false) {
  const cwd = process.cwd();
  const normalized = file.replaceAll('\\', '/');
  // 仅允许规范化前导当前目录标记 ./，路径中间仍禁止 . 或 .. 段。
  const trimmed = normalized.replace(/^(?:\.\/)+/, '');
  return checkSegmentPath(cwd, trimmed, { dir });
}

function ids() {
  if (!check(root, true)) return [];
  return fs.readdirSync(root).filter(name => {
    if (name === 'AGENTS.md') return false;
    validId(name);
    return check(root + '/' + name, true);
  }).sort();
}

function read(id) {
  const dir = root + '/' + id;
  if (!check(dir, true)) throw Error('没有这个目标 ' + id);
  const entries = fs.readdirSync(dir).sort();
  const files = [];
  for (const name of entries) {
    if (name === 'AGENTS.md') continue;
    if (name === 'nodes') {
      check(dir + '/nodes', true);
      continue;
    }
    files.push(name);
  }
  if (!files.length) throw Error('空目标目录，请核对中断写入 ' + dir);
  return files.map((file, i) => {
    const match = /^(\d{6})-(\d{4}-\d\d-\d\d)-(.+)\.md$/.exec(file);
    const source = dir + '/' + file;
    if (!match || Number(match[1]) !== i + 1 || !check(source)) throw Error('课次缺失或有额外文件 ' + source);
    // 旧版以计划开课，作答只保存在正文。兼容读取，不放宽新写入。
    const record = parse(fs.readFileSync(source, 'utf8'), { legacy: files[0].endsWith('-计划.md') });
    if (record.kind !== match[3]) throw Error('类型与文件名不同 ' + source);
    return { ...record, date: match[2], file };
  });
}

function verifyManaged(file) {
  if (!check(file)) return false;
  const text = normalizeNewlines(fs.readFileSync(file, 'utf8'));
  const firstBreak = text.indexOf('\n');
  if (firstBreak < 0 || text !== marked(text.slice(firstBreak + 1))) {
    throw Error('索引或节点页有手改，请先另存并核对 ' + file);
  }
  return true;
}

// 严格核对 nodes/ 目录，拒绝任何不属于本目标原件发布/移出历史的未登记文件。
function inspectNodesDir(id, allowedNodeIds = null) {
  const nodesDir = root + '/' + id + '/nodes';
  if (!check(nodesDir, true)) return new Map();
  const existing = new Map();
  for (const name of fs.readdirSync(nodesDir).sort()) {
    const file = nodesDir + '/' + name;
    if (!name.endsWith('.md') || !check(file)) throw Error('nodes 目录存在非法或链接文件 ' + file);
    const nodeId = name.slice(0, -3);
    validId(nodeId, '节点ID');
    if (allowedNodeIds && !allowedNodeIds.has(nodeId)) {
      throw Error('nodes 目录存在未登记的节点文件，请先核实归属，工具不会静默删除：' + file);
    }
    verifyManaged(file);
    existing.set('nodes/' + name, file);
  }
  return existing;
}

function replace(file, content) {
  const text = marked(content);
  if (check(file) && normalizeNewlines(fs.readFileSync(file, 'utf8')) === text) return;
  const tmp = file + '.' + randomUUID() + '.tmp';
  try {
    fs.writeFileSync(tmp, text, { flag: 'wx' });
    fs.renameSync(tmp, file);
  } finally {
    fs.rmSync(tmp, { force: true });
  }
}

// 在不读取无关目标原件的前提下，核对学习总览索引是否与顶层目标目录集合一致。
function loadRootIndexForWrite(action, targetId) {
  const existingDirs = ids();
  const map = new Map();
  const hasIndex = verifyManaged(index);
  if (hasIndex) {
    const text = normalizeNewlines(fs.readFileSync(index, 'utf8'));
    for (const line of text.split('\n')) {
      const match = /^- \[[^\]]+\]\(\.\/([a-z0-9]+(?:-[a-z0-9]+)*)\/AGENTS\.md\) /.exec(line);
      if (match) map.set(match[1], line);
    }
  }
  const otherDirs = existingDirs.filter(name => name !== targetId);
  if (!hasIndex) {
    if (existingDirs.length > 0) {
      throw Error('学习总览索引缺失但已有目标目录（' + existingDirs.join('、') + '），请先运行 rebuild 恢复总览后再写入');
    }
    return map;
  }
  for (const dirName of existingDirs) {
    if (!map.has(dirName)) {
      throw Error('学习总览缺少已有目标条目（' + dirName + '），请先运行 rebuild 恢复总览后再写入');
    }
  }
  for (const key of map.keys()) {
    if (key !== targetId && !otherDirs.includes(key)) {
      throw Error('学习总览包含不存在的目标条目（' + key + '），请先核对目录后运行 rebuild');
    }
  }
  return map;
}

function parseFlags(args, { allowNodes = false, allowCheck = false, allowDrift = false } = {}) {
  const positional = [];
  const nodePaths = [];
  let checkFlag = false;
  const repos = new Map();
  const targets = new Map();
  for (let i = 0; i < args.length; i++) {
    const token = args[i];
    if (allowNodes && token === '--node') {
      const next = args[++i];
      if (!next) throw Error('--node 需要指定节点草稿路径');
      nodePaths.push(next);
    } else if (allowCheck && token === '--check') {
      checkFlag = true;
    } else if (allowDrift && (token === '--repo' || token === '--to')) {
      const next = args[++i];
      const eq = next ? next.indexOf('=') : -1;
      if (!next || eq <= 0 || eq === next.length - 1) throw Error(token + ' 参数格式为 别名=值');
      const alias = next.slice(0, eq).trim();
      const val = next.slice(eq + 1).trim();
      validId(alias, '来源别名');
      if (token === '--repo') {
        if (repos.has(alias)) throw Error('重复指定 --repo 别名：' + alias);
        repos.set(alias, path.resolve(val));
      } else {
        if (targets.has(alias)) throw Error('重复指定 --to 别名：' + alias);
        targets.set(alias, val);
      }
    } else if (token.startsWith('--')) {
      throw Error('未知选项 ' + token);
    } else {
      positional.push(token);
    }
  }
  return { positional, nodePaths, checkFlag, repos, targets };
}

function loadNodeDrafts(nodePaths) {
  const drafts = [];
  for (const input of nodePaths) {
    const file = projectDraft(input);
    if (!check(file) || !file.endsWith('.md')) throw Error('节点稿需要项目内普通 Markdown 文件：' + file);
    const raw = fs.readFileSync(file, 'utf8');
    const parsed = parseNode(raw);
    drafts.push(parsed);
  }
  return drafts;
}

function status(id) {
  console.log('本地日期 ' + today);
  if (id) {
    validId(id);
    const summary = summarize(id, read(id), today);
    console.log(summary.overview);
    if (summary.retestList.length) console.log('待重测：' + summary.retestList.join('、'));
    console.log('到期复习：' + (summary.due.join('、') || '无'));
    return;
  }
  const names = ids();
  if (!names.length) console.log('尚无学习目标');
  for (const name of names) {
    const summary = summarize(name, read(name), today);
    console.log(summary.line);
    if (summary.retestList.length) console.log('待重测：' + summary.retestList.join('、'));
    console.log('到期复习：' + (summary.due.join('、') || '无'));
  }
}

function showMap(id, checkDisk) {
  validId(id);
  const records = read(id);
  const summary = summarize(id, records, today);
  console.log(renderMapText(id, records[0].title, summary.network));
  if (!checkDisk) return;

  const targetDir = root + '/' + id;
  const targetIndex = targetDir + '/AGENTS.md';
  if (!verifyManaged(targetIndex)) throw Error('缺少目标索引 ' + targetIndex);
  if (normalizeNewlines(fs.readFileSync(targetIndex, 'utf8')) !== marked(summary.content)) {
    throw Error('目标索引与原件回放不一致，请运行 rebuild ' + targetIndex);
  }
  const activePublishedIds = new Set([...summary.nodePages.keys()].map(rel => rel.slice('nodes/'.length, -3)));
  const existingNodes = inspectNodesDir(id, activePublishedIds);
  for (const [rel, expectedBody] of summary.nodePages) {
    const diskPath = targetDir + '/' + rel;
    if (!existingNodes.has(rel)) throw Error('已发布节点文件缺失（并非骨架未展开），请运行 rebuild ' + diskPath);
    if (normalizeNewlines(fs.readFileSync(diskPath, 'utf8')) !== marked(expectedBody)) {
      throw Error('节点文件与原件回放不一致，请运行 rebuild ' + diskPath);
    }
  }
  console.log('校验通过：目标索引与 ' + summary.nodePages.size + ' 份节点页均与原件一致。');
}

function runDrift(id, { repos, targets }) {
  validId(id);
  const records = read(id);
  const summary = summarize(id, records, today);
  const result = analyzeDrift(id, records[0].title, summary.network, { repos, targets, cwd: process.cwd() });
  console.log(result.text);
  if (result.exitCode) process.exitCode = result.exitCode;
}

function syncGoalOutputs(id, summary, existingNodes) {
  const targetDir = root + '/' + id;
  const nodesDir = targetDir + '/nodes';
  if (summary.nodePages.size) {
    if (!check(nodesDir, true)) fs.mkdirSync(nodesDir);
    for (const [rel, body] of summary.nodePages) {
      replace(targetDir + '/' + rel, body);
    }
  }
  // 仅清理原件证明已正式移出的旧投影文件，绝不删除未知文件。
  for (const [rel, diskPath] of existingNodes) {
    const nodeId = rel.slice('nodes/'.length, -3);
    if (!summary.nodePages.has(rel) && summary.network.removedPublished.has(nodeId)) {
      fs.unlinkSync(diskPath);
    }
  }
  if (!summary.nodePages.size && check(nodesDir, true) && fs.readdirSync(nodesDir).length === 0) {
    fs.rmdirSync(nodesDir);
  }
  replace(targetDir + '/AGENTS.md', summary.content);
}

// 先验证完整的拟写结果。单目标保存不回读其他无关目标，避免坏目标阻塞当前学习。
function writeSingle(action, id, count, draft, nodePaths) {
  validId(id);
  const targetDir = root + '/' + id;
  const exists = check(targetDir, true);
  if (action === 'start' && exists) throw Error('目标已存在，请先查看进度');
  if (action === 'save' && !exists) throw Error('没有这个目标 ' + id);

  const rootLines = loadRootIndexForWrite(action, id);
  const rows = action === 'save' ? read(id) : [];
  if (String(rows.length) !== count) throw Error('记录数已变化，请先运行 status 核对');
  draft = projectDraft(draft);
  if (!check(draft) || !draft.endsWith('.md')) throw Error('需要项目内普通 Markdown 草稿文件');
  const targetIndex = targetDir + '/AGENTS.md';
  let existingNodes = new Map();
  if (action === 'save') {
    verifyManaged(targetIndex);
    const prevSummary = summarize(id, rows, today);
    const allowedExisting = new Set([...prevSummary.nodePages.keys()].map(rel => rel.slice('nodes/'.length, -3)));
    existingNodes = inspectNodesDir(id, allowedExisting);
  }

  const nodeDrafts = loadNodeDrafts(nodePaths);
  const rawDraft = fs.readFileSync(draft, 'utf8');
  const combined = embedNodes(rawDraft, nodeDrafts);
  const record = parse(combined);
  const file = String(rows.length + 1).padStart(6, '0') + '-' + today + '-' + record.kind + '.md';
  const result = targetDir + '/' + file;
  const nextRows = [...rows, { ...record, file, date: today }];
  const summary = summarize(id, nextRows, today);

  if (!check(root, true)) fs.mkdirSync(root);
  if (action === 'start') fs.mkdirSync(targetDir);
  fs.writeFileSync(result, combined, { flag: 'wx' });
  try {
    syncGoalOutputs(id, summary, existingNodes);
    rootLines.set(id, summary.line);
    const sortedRoot = ['# 学习目标', '', ...[...rootLines.keys()].sort().map(k => rootLines.get(k)), ''].join('\n');
    replace(index, sortedRoot);
  } catch (error) {
    throw Error('原件已保存（' + result + '），但派生节点页或索引更新中断：' + error.message +
      '。请勿重发原件，先运行 status 核对记录数后用 rebuild 修复。');
  }
  console.log(result);
}

function rebuildAll() {
  const names = ids();
  if (!names.length) throw Error('没有可重建的记录');
  verifyManaged(index);
  const planned = new Map();
  const lines = ['# 学习目标', ''];
  for (const name of names) {
    verifyManaged(root + '/' + name + '/AGENTS.md');
    const summary = summarize(name, read(name), today);
    const allowedExisting = new Set([...summary.network.publishedHistory]);
    const existingNodes = inspectNodesDir(name, allowedExisting);
    lines.push(summary.line);
    planned.set(name, { summary, existingNodes });
  }
  for (const [name, { summary, existingNodes }] of planned) {
    syncGoalOutputs(name, summary, existingNodes);
  }
  replace(index, lines.join('\n') + '\n');
  console.log(index);
}

function withLock(fn) {
  if (fs.lstatSync(lock, { throwIfNoEntry: false })?.isSymbolicLink()) throw Error('写锁路径存在符号链接 ' + lock);
  fs.writeFileSync(lock, String(process.pid), { flag: 'wx' });
  try { return fn(); }
  finally { fs.unlinkSync(lock); }
}

function run([action, ...args]) {
  for (const dir of ['.agents', '.agents/skills-hub', domain]) {
    if (!check(dir, true)) throw Error('请在已安装学习技能的项目根运行');
  }
  if (!check(domain + '/AGENTS.md')) throw Error('缺少学习领域导航');

  if (action === 'status') {
    const { positional } = parseFlags(args);
    if (positional.length > 1) throw Error(usage);
    return status(positional[0]);
  }
  if (action === 'map') {
    const { positional, checkFlag } = parseFlags(args, { allowCheck: true });
    if (positional.length !== 1) throw Error(usage);
    return showMap(positional[0], checkFlag);
  }
  if (action === 'drift') {
    const { positional, repos, targets } = parseFlags(args, { allowDrift: true });
    if (positional.length !== 1) throw Error(usage);
    return runDrift(positional[0], { repos, targets });
  }
  if (action === 'start') {
    const { positional, nodePaths } = parseFlags(args, { allowNodes: true });
    if (positional.length !== 2) throw Error(usage);
    return withLock(() => writeSingle('start', positional[0], '0', positional[1], nodePaths));
  }
  if (action === 'save') {
    const { positional, nodePaths } = parseFlags(args, { allowNodes: true });
    if (positional.length !== 3) throw Error(usage);
    return withLock(() => writeSingle('save', positional[0], positional[1], positional[2], nodePaths));
  }
  if (action === 'rebuild') {
    const { positional } = parseFlags(args);
    if (positional.length !== 0) throw Error(usage);
    return withLock(() => rebuildAll());
  }
  throw Error(usage);
}

try {
  run(process.argv.slice(2));
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
