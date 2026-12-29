import fs from 'node:fs';
import { createHash } from 'node:crypto';
import path from 'node:path';

const usage = '在项目根运行 node report.mjs save（标准输入为 UTF-8 报告）或 node report.mjs check 文件名.md';
const directory = '.agents/skills-hub/tools/prompt-audit';
const receipt = '## 实施记录';
const template = fs.readFileSync(new URL('../assets/report.md', import.meta.url), 'utf8');
const [title, ...sections] = template.match(/^#{1,2} .+$/gm);

function decode(bytes) {
  return new TextDecoder('utf-8', { fatal: true }).decode(bytes).replaceAll('\r\n', '\n');
}

function validate(text, saved = false) {
  const lines = text.split('\n');
  if (lines[0] !== title || text.includes('\0')) throw new Error('按报告模板填写标题和正文');
  let section = -1, filled = false, fence, boundary;
  for (const [index, line] of lines.entries()) {
    // 拟议差异里面也可能有标题，不能用它们充当报告章节。
    const marker = line.match(/^ {0,3}(`{3,}|~{3,})/)?.[1];
    if (fence) {
      if (marker?.startsWith(fence) && line.trim() === marker) fence = undefined;
    } else if (marker) {
      fence = marker;
    } else if (saved && line === receipt && lines[index - 1] === '') {
      boundary = index - 1;
      break;
    } else if (line.startsWith('## ')) {
      if (section >= 0 && !filled) throw new Error('报告缺少内容 ' + sections[section]);
      if (line !== sections[++section]) throw new Error('按模板依次填写报告章节，实施记录留待确认后追加');
      filled = false;
    } else if (line.trim() && !line.trimStart().startsWith('<!--')) {
      filled = true;
    }
  }
  if (fence || section !== sections.length - 1 || !filled) throw new Error('请补全报告章节并检查代码块是否闭合');
  if (saved && boundary === undefined) throw new Error('报告缺少实施记录章节');
  return saved ? lines.slice(0, boundary).join('\n') : text;
}

function digest(plan) {
  return createHash('sha256').update(plan).digest('hex').slice(0, 16);
}

function locate(create) {
  let current = process.cwd();
  for (const part of directory.split('/')) {
    current = path.join(current, part);
    if (create && !fs.lstatSync(current, { throwIfNoEntry: false })) fs.mkdirSync(current);
    if (!fs.lstatSync(current).isDirectory() || fs.lstatSync(path.join(current, '.git'), { throwIfNoEntry: false })) {
      throw new Error('报告目录必须位于当前项目内，不能经过链接、普通文件或嵌套仓库');
    }
  }
}

function check(name, expected) {
  const id = /^\d{8}T\d{9}Z-([a-f0-9]{16})\.md$/.exec(name);
  if (!id) throw new Error('请使用交付时的报告文件名');
  locate(false);
  const file = directory + '/' + name;
  const before = fs.lstatSync(file);
  if (!before.isFile() || before.nlink !== 1) throw new Error('报告必须是无其他链接的普通文件');
  const fd = fs.openSync(file, fs.constants.O_RDONLY | (fs.constants.O_NOFOLLOW ?? 0));
  try {
    const actual = fs.fstatSync(fd);
    if (actual.ino !== before.ino || actual.dev !== before.dev || actual.nlink !== 1) throw new Error('报告文件已变化');
    const text = decode(fs.readFileSync(fd));
    if (expected !== undefined && text !== expected) throw new Error('报告回读与写入内容不符');
    if (digest(validate(text, true)) !== id[1]) throw new Error('报告方案已变化，请核对原版本');
    console.log(file);
  } finally {
    fs.closeSync(fd);
  }
}

function save() {
  if (process.stdin.isTTY) throw new Error(usage);
  const plan = validate(decode(fs.readFileSync(0)).trim());
  const stamp = new Date().toISOString().replace(/[-:.]/g, '');
  const name = stamp + '-' + digest(plan) + '.md';
  const text = plan + '\n\n' + receipt + '\n\n报告生成时尚未实施改动。\n';
  locate(true);
  fs.writeFileSync(directory + '/' + name, text, { flag: 'wx', mode: 0o600 });
  check(name, text);
}

try {
  const args = process.argv.slice(2);
  if (args.length === 1 && args[0] === '--help') console.log(usage);
  else if (args.length === 1 && args[0] === 'save') save();
  else if (args.length === 2 && args[0] === 'check') check(args[1]);
  else throw new Error(usage);
} catch (error) {
  console.error(error.code ? '无法保存或复核报告 ' + error.code : error.message);
  process.exitCode = 1;
}
