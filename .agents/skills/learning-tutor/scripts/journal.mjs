#!/usr/bin/env node
import fs from 'node:fs';
import { createHash, randomUUID } from 'node:crypto';
import { parse, summarize } from './progress.mjs';

const domain = '.agents/skills-hub/learning';
const root = domain + '/learning-tutor';
const index = root + '/AGENTS.md';
const lock = domain + '/.learning-tutor.lock';
const now = new Date();
const today = [now.getFullYear(), now.getMonth() + 1, now.getDate()].map(n => String(n).padStart(2, '0')).join('-');
const usage = 'journal.mjs status [目标ID] | start <目标ID> <首份记录.md> | save <目标ID> <已有记录数> <草稿.md> | rebuild';

function check(file, dir = false) {
  const stat = fs.lstatSync(file, { throwIfNoEntry: false });
  if (!stat) return false;
  if (dir ? !stat.isDirectory() : !stat.isFile() || stat.nlink !== 1) throw Error('路径冲突或存在链接 ' + file);
  return true;
}

function valid(id) {
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id) || id.length > 48 || /^(con|prn|aux|nul|com\d|lpt\d)$/.test(id)) {
    throw Error('目标ID 请用小写英文、数字和连字符，最多 48 字符，避开保留名称');
  }
}

function ids() {
  if (!check(root, true)) return [];
  return fs.readdirSync(root).filter(name => {
    if (name === 'AGENTS.md') return false;
    valid(name);
    return check(root + '/' + name, true);
  }).sort();
}

function read(id) {
  const path = root + '/' + id;
  const files = fs.readdirSync(path).filter(file => file !== 'AGENTS.md').sort();
  if (!files.length) throw Error('空目标目录，请核对中断写入 ' + path);
  return files.map((file, i) => {
    const match = /^(\d{6})-(\d{4}-\d\d-\d\d)-(.+)\.md$/.exec(file);
    const source = path + '/' + file;
    if (!match || Number(match[1]) !== i + 1 || !check(source)) throw Error('课次缺失或有额外文件 ' + source);
    // 旧版以计划开课，作答只保存在正文。兼容读取，不放宽新写入。
    const record = parse(fs.readFileSync(source, 'utf8'), { legacy: files[0].endsWith('-计划.md') });
    if (record.kind !== match[3]) throw Error('类型与文件名不同 ' + source);
    return { ...record, date: match[2], file };
  });
}

const digest = text => createHash('sha256').update(text.replaceAll('\r\n', '\n')).digest('hex');
const marked = content => '<!-- learning-tutor ' + digest(content) + ' -->\n' + content;

function verifyIndex(file) {
  if (!check(file)) return;
  const text = fs.readFileSync(file, 'utf8').replaceAll('\r\n', '\n');
  if (text !== marked(text.slice(text.indexOf('\n') + 1))) throw Error('索引有手改，请先另存并核对 ' + file);
}

function replace(file, content) {
  const text = marked(content);
  if (check(file) && fs.readFileSync(file, 'utf8') === text) return;
  const tmp = file + '.' + randomUUID() + '.tmp';
  try {
    fs.writeFileSync(tmp, text, { flag: 'wx' });
    fs.renameSync(tmp, file);
  } finally {
    fs.rmSync(tmp, { force: true });
  }
}

function status(id) {
  const names = ids();
  if (id && !names.includes(id)) throw Error('没有这个目标 ' + id);
  console.log('本地日期 ' + today);
  if (!names.length) console.log('尚无学习目标');
  for (const name of id ? [id] : names) {
    const summary = summarize(name, read(name), today);
    console.log(id ? summary.overview : summary.line);
    console.log('到期复习：' + (summary.due.join('、') || '无'));
  }
}

// 先验证完整的拟写结果。原文只新增，索引即使在写入后中断也能由原文重建。
function update(action, id, count, draft) {
  const names = ids();
  if (action === 'start' && names.includes(id)) throw Error('目标已存在，请先查看进度');
  if (action === 'save' && !names.includes(id)) throw Error('没有这个目标 ' + id);
  if (action === 'rebuild' && !names.length) throw Error('没有可重建的记录');
  verifyIndex(index);
  const goals = new Map(names.map(name => [name, read(name)]));
  let result = index;
  let text;
  if (id) {
    const rows = goals.get(id) || [];
    if (String(rows.length) !== count) throw Error('记录数已变化，请先运行 status 核对');
    if (!check(draft) || !draft.endsWith('.md')) throw Error('需要普通 Markdown 草稿文件');
    text = fs.readFileSync(draft, 'utf8');
    const record = parse(text);
    const file = String(rows.length + 1).padStart(6, '0') + '-' + today + '-' + record.kind + '.md';
    result = root + '/' + id + '/' + file;
    goals.set(id, [...rows, { ...record, file, date: today }]);
  }
  const pages = new Map();
  const lines = ['# 学习目标', ''];
  for (const name of [...goals.keys()].sort()) {
    const file = root + '/' + name + '/AGENTS.md';
    verifyIndex(file);
    const summary = summarize(name, goals.get(name), today);
    lines.push(summary.line);
    pages.set(file, summary.content);
  }
  if (!check(root, true)) fs.mkdirSync(root);
  if (action === 'start') fs.mkdirSync(root + '/' + id);
  if (id) fs.writeFileSync(result, text, { flag: 'wx' });
  for (const [file, content] of pages) replace(file, content);
  replace(index, lines.join('\n') + '\n');
  console.log(result);
}

function run([action, ...args]) {
  for (const path of ['.agents', '.agents/skills-hub', domain]) {
    if (!check(path, true)) throw Error('请在已安装学习技能的项目根运行');
  }
  if (!check(domain + '/AGENTS.md')) throw Error('缺少学习领域导航');
  if (args.length) valid(args[0]);
  if (action === 'status' && args.length <= 1) return status(args[0]);
  if (!((action === 'start' && args.length === 2) || (action === 'save' && args.length === 3) ||
    (action === 'rebuild' && !args.length))) throw Error(usage);
  fs.writeFileSync(lock, String(process.pid), { flag: 'wx' });
  try {
    update(action, args[0], action === 'start' ? '0' : args[1], args.at(-1));
  } finally {
    fs.unlinkSync(lock);
  }
}

try {
  run(process.argv.slice(2));
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
