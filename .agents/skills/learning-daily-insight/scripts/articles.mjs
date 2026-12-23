#!/usr/bin/env node
import fs from 'node:fs';
import { createHash, randomUUID } from 'node:crypto';

const domain = '.agents/skills-hub/learning';
const root = domain + '/learning-daily-insight';
const index = root + '/AGENTS.md';
const article = name => root + '/' + name + '/article.md';
const feedback = name => root + '/' + name + '/feedback.md';
const qaPattern = /^qa-(\d+)-.+\.md$/u;
const now = new Date();
const date = [now.getFullYear(), now.getMonth() + 1, now.getDate()].map(n => String(n).padStart(2, '0')).join('-');

function exists(file, directory = false) {
  const stat = fs.lstatSync(file, { throwIfNoEntry: false });
  if (!stat) return false;
  if (directory ? !stat.isDirectory() : !stat.isFile() || stat.nlink !== 1) {
    throw new Error('路径类型冲突或存在链接 ' + file);
  }
  return true;
}

function entries() {
  for (const folder of ['.agents', '.agents/skills-hub', domain]) {
    if (!exists(folder, true)) throw new Error('请在已安装学习技能的项目根运行');
  }
  if (!exists(domain + '/AGENTS.md')) throw new Error('缺少学习领域入口，请核实安装范围');
  if (!exists(root, true)) return [];
  return fs.readdirSync(root).filter(name => {
    if (!/^\d{4}-\d{2}-\d{2}-.+/u.test(name) || !exists(root + '/' + name, true)) return false;
    if (!exists(article(name))) throw new Error('缺少正文，请核实 ' + article(name));
    return true;
  }).sort().reverse();
}

function parse(text, file) {
  const lines = text.trim().split(/\r?\n/u);
  const title = /^# (.+)$/u.exec(lines[0])?.[1].trim();
  const [field, concepts, next] = ['学科', '核心概念', '后续方向'].map((label, i) => {
    const line = lines.at(i - 3);
    const prefix = '- ' + label + '：';
    return line?.startsWith(prefix) && line.slice(prefix.length).trim();
  });
  const body = lines.slice(1, -3);
  if (!title || !body.some(line => /[\p{L}\p{N}]/u.test(line)) || !field || !concepts || !next) {
    throw new Error('请核对一级标题、正文与文末三行学习线索 ' + file);
  }
  return { title, field, concepts, next, body };
}

function parseQa(text, file) {
  const lines = text.trim().split(/\r?\n/u);
  const title = /^# (.+)$/u.exec(lines[0])?.[1].trim();
  if (!title || !lines.slice(1).some(line => /[\p{L}\p{N}]/u.test(line))) {
    throw new Error('请核对追问草稿的一级标题与正文 ' + file);
  }
  return { title };
}

// 保留中文，去除路径分隔符、Windows 禁用字符和会干扰 Markdown 链接的标点。
function topic(title, max = 60) {
  const name = Array.from(title.normalize('NFC').replace(/[^\p{L}\p{N}\p{M}，。？！、：·《》_-]+/gu, '-'))
    .slice(0, max).join('').replace(/-+/gu, '-').replace(/^-|[-。？！、：，]+$/gu, '');
  if (!/[\p{L}\p{N}]/u.test(name)) throw new Error('标题中缺少可用于目录或文件名的主题');
  return name;
}

// 只检查新稿的格式。重建索引或给旧文追加反馈时不要求改写原文。
function checkNewArticle(body, file) {
  const start = body.findIndex(line => line.trim() === '## 理解自测');
  const questions = body.slice(start + 1).map(line => line.trim()).filter(Boolean);
  if (questions.at(-1) === '---') questions.pop();
  if (start < 0 || questions.length !== 3 || questions.some((line, i) => !line.startsWith(`${i + 1}. `))) {
    throw new Error('请在正文末尾用「## 理解自测」列出三题，每题一行，依次以「1. 」「2. 」「3. 」开头 ' + file);
  }
  const links = body.slice(0, start).join('\n').matchAll(/(?<!!)\[[^\]\n]+\]\((https?:\/\/[^\s)]+)\)/giu);
  if (![...links].some(([, url]) => URL.canParse(url))) {
    throw new Error('请在自测前的正文中补充已核实的 Markdown 来源链接 ' + file);
  }
}

function draft(file) {
  const text = fs.readFileSync(file, 'utf8');
  const { title, body } = parse(text, file);
  checkNewArticle(body, file);
  const name = date + '-' + topic(title);
  return { name, text };
}

function qaDraft(file) {
  const text = fs.readFileSync(file, 'utf8');
  const { title } = parseQa(text, file);
  return { slug: topic(title, 50), text };
}

function qaFiles(name) {
  const folder = root + '/' + name;
  return fs.readdirSync(folder).filter(file => {
    if (!qaPattern.test(file)) return false;
    exists(folder + '/' + file);
    return true;
  }).sort((a, b) => Number(qaPattern.exec(a)[1]) - Number(qaPattern.exec(b)[1]) || a.localeCompare(b));
}

const cell = text => text.replace(/[&<>|[\]\\*_\x60]/gu, c => '&#' + c.codePointAt(0) + ';');

function qaLinks(name) {
  const files = qaFiles(name);
  if (!files.length) return '无';
  return files.map(file => {
    const num = Number(qaPattern.exec(file)[1]);
    const filePath = root + '/' + name + '/' + file;
    const { title } = parseQa(fs.readFileSync(filePath, 'utf8'), filePath);
    return '[' + num + '. ' + cell(title) + '](./' + name + '/' + file + ')';
  }).join('；');
}

function row(name) {
  const { title, field, concepts, next } = parse(fs.readFileSync(article(name), 'utf8'), article(name));
  const notes = exists(feedback(name)) && fs.readFileSync(feedback(name), 'utf8').trim();
  const latest = notes ? '[' + cell(notes.split(/\r?\n/u).at(-1).replace(/^- /u, '')) + '](./' + name + '/feedback.md)' : '已生成，待反馈';
  return '| ' + [name.slice(0, 10), '[' + cell(title) + '](./' + name + '/article.md)', cell(field),
    cell(concepts), qaLinks(name), latest, cell(next)].join(' | ') + ' |';
}

const heading = [
  '# 每日认知拓展', '', '## 长期学习线索', '',
  '按证据更新下面的笔记，注明日期和对应文章。自动表格由正文、追问和读后反馈生成。', '',
  '- 已有知识与兴趣', '- 接触过、尚待验证的概念', '- 实际反馈、困难与独立运用', '- 下一步探索方向',
  '', '## 文章索引', '',
].join('\n') + '\n';
const start = '<!-- learning-daily-insight:articles ';
const end = '<!-- learning-daily-insight:end -->';
const digest = text => createHash('sha256').update(text.replaceAll('\r\n', '\n')).digest('hex');

function readIndex() {
  if (!exists(index)) return { before: heading, after: '\n' };
  const original = fs.readFileSync(index, 'utf8');
  // 仅在用户已复制旧档案时识别旧表头。验证原摘要后，重建只改自动区。
  const legacy = '<!-- personal-daily-insight:';
  const begin = original.includes(legacy) ? legacy + 'articles ' : start;
  const finish = original.includes(legacy) ? legacy + 'end -->' : end;
  const left = original.indexOf(begin);
  const right = original.indexOf(finish);
  const body = original.indexOf('\n', left);
  if ((begin !== start && (original.includes(start) || original.includes(end))) ||
    left < 0 || body < 0 || right < body || left !== original.lastIndexOf(begin) || right !== original.lastIndexOf(finish)
    || original.slice(left, body).trimEnd() !== begin + digest(original.slice(body + 1, right)) + ' -->') {
    throw new Error('索引标记或自动表格有手工改动，请先保留笔记并核对 ' + index);
  }
  return { before: original.slice(0, left), after: original.slice(right + finish.length) };
}

function replaceFile(file, text) {
  const tmp = file + '.' + randomUUID() + '.tmp';
  try {
    fs.writeFileSync(tmp, text, { flag: 'wx' });
    fs.renameSync(tmp, file);
  } finally {
    fs.rmSync(tmp, { force: true });
  }
}

function updateIndex(names, { before, after }) {
  const table = ['| 日期 | 文章 | 学科 | 核心概念 | 追问记录 | 学习反馈 | 后续方向 |',
    '| --- | --- | --- | --- | --- | --- | --- |', ...names.map(row), ''].join('\n');
  const text = before + start + digest(table) + ' -->\n' + table + end + after;
  if (!exists(index) || fs.readFileSync(index, 'utf8') !== text) replaceFile(index, text);
}

function run([command, value, option, ...rest]) {
  const save = command === 'save' && value && (option === undefined || option === '--extra');
  const qa = command === 'qa' && value && option;
  const note = command === 'feedback' && value && option?.trim() && !/[\r\n]/u.test(option);
  if (rest.length || !(save || qa || note || (['today', 'rebuild'].includes(command) && !value))) {
    throw new Error('用法：articles.mjs today | save <草稿.md> [--extra] | qa <目录名> <追问草稿.md> | feedback <目录名> <一行反馈> | rebuild');
  }
  const names = entries();
  const today = names.filter(name => name.startsWith(date + '-'));
  if (command === 'today') {
    console.log(date, ...today.map(article));
    const text = exists(index) ? fs.readFileSync(index, 'utf8') : '';
    const missing = names.some(name =>
      !text.includes('](./' + name + '/article.md)') ||
      qaFiles(name).some(file => !text.includes('](./' + name + '/' + file + ')'))
    );
    if (missing) console.log('有正文或追问未入索引，请运行 rebuild');
    return;
  }
  if ((qa || note) && !names.includes(value)) throw new Error('找不到对应的文章目录');
  if (command === 'rebuild' && !names.length) throw new Error('没有可重建的文章');
  const pending = save && (!today.length || option === '--extra') && draft(value);
  const pendingQa = qa && qaDraft(option);
  if (pending && !exists(root, true)) fs.mkdirSync(root);
  const lock = root + '/.articles.lock';
  fs.writeFileSync(lock, String(process.pid), { flag: 'wx' });
  try {
    const state = readIndex();
    const current = entries();
    const existing = current.filter(name => name.startsWith(date + '-'));
    if (save && !option && existing.length) {
      updateIndex(current, state);
      console.log('沿用', ...existing.map(article));
      return;
    }
    let result = index;
    if (save) {
      const { name, text } = pending || draft(value);
      const folder = root + '/' + name;
      if (exists(folder, true)) throw new Error('主题目录已存在，请选择不同的主题');
      fs.mkdirSync(folder);
      result = article(name);
      fs.writeFileSync(result, text, { flag: 'wx' });
      current.push(name);
      current.sort().reverse();
    }
    if (qa) {
      const { slug, text } = pendingQa;
      const existingQa = qaFiles(value);
      const maxNum = existingQa.reduce((max, file) => Math.max(max, Number(qaPattern.exec(file)[1])), 0);
      const nextNum = String(maxNum + 1).padStart(2, '0');
      result = root + '/' + value + '/qa-' + nextNum + '-' + slug + '.md';
      fs.writeFileSync(result, text, { flag: 'wx' });
    }
    if (note) {
      result = feedback(value);
      const old = exists(result) ? fs.readFileSync(result, 'utf8') : '# 读后反馈\n\n';
      replaceFile(result, old + (old.endsWith('\n') ? '' : '\n') + '- ' + date + ' ' + option.trim() + '\n');
    }
    updateIndex(current, state);
    console.log(result);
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
