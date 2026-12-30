#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { repositoryRoot } from '../install.mjs';

const readable = /\.(?:md|ya?ml|json|[cm]?[jt]s|py|sh|ps1)$/i;

// Installed navigation belongs to its destination. The doctor inspects Home
// only in its dedicated adapter. Neither exception applies to generic prompts.
function recordOwner(filename) {
  const file = filename.replaceAll('\\', '/');
  const navigation = /^skills\/tools\/tools-doctor\/assets\/navigation\/([\w-]+)[./]/.exec(file);
  if (navigation) return navigation[1];
  if (file === 'skills/tools/tools-doctor/scripts/home.mjs') return 'home';
  return /^skills\/([\w-]+)\//.exec(file)?.[1];
}

function foreignRoot(file, owner, text) {
  // Limit structural exceptions to migration mappings and protected ignore patterns.
  if (file === 'skills/home/home-setup/scripts/git.mjs') {
    text = text.replaceAll("'/.agents/skills-hub/ops/**/env.md'", "''").replaceAll("'.agents/skills-hub/ops/env.md'", "''");
  }
  if (file === 'skills/tools/tools-doctor/scripts/paths.mjs' && (
    text.trim() === "for (const parent of ['system', 'skills-hub/system']) {" ||
    text.trim() === "roots.push([earlyRoot + '/' + name, '.agents/skills-hub/dev/' + name]);" ||
    text.trim() === "roots.push([earlyRoot + '/system', '.agents/skills-hub/system']);"
  )) return;
  if (file === 'skills/tools/tools-doctor/scripts/inspect.mjs' && text.trim() === "const relative = base + '/skills-hub/system/' + name;") return;
  const normalized = text.replace(/['"]\s*,\s*['"]/g, '/').replace(/\\+/g, '/');
  for (const match of normalized.matchAll(/(?:\bskills-hub\/|(?:\.\.\/)+)(agents|home|dev|ops|tools|system|tech|learning|offices)(?![\w-])/g)) {
    if (match[1] !== owner) return match[1];
  }
}

export function persistenceIssues(filename, content) {
  const errors = [];
  const owner = recordOwner(filename);
  const lines = content.split(/\r?\n/);
  for (let index = 0; index < lines.length; index += 1) {
    const before = errors.length;
    const text = lines[index];
    const oldRoot = /(?:\.agents|\btemp)(?:[\\/]+|['"],\s*['"])(?:agents|dev|home|ops|system|tools|offices|personal|learning)(?![\w-])/.exec(text);
    if (oldRoot) errors.push(filename + ':' + (index + 1) + ': 旧领域路径 ' + oldRoot[0] + '，请使用 .agents/skills-hub/<domain>/ 或 temp/skills-hub/<domain>/');
    if (/(?:\.agents|temp)[\\/]skills-hub[\\/]system[\\/]herdr(?:-core)?(?:[\\/]|$)/.test(text)) {
      errors.push(filename + ':' + (index + 1) + ': Herdr 派发与运行资料归 tools。');
    }
    if (/(?:\.agents|\btemp)[\\/](?:skills-hub[\\/])?tech(?![\w-])/.test(text)) {
      errors.push(filename + ':' + (index + 1) + ': 技术专项不单独建立资料或运行目录，请沿用项目已有位置。');
    }
    if (text.includes('.agents/wtadev')) {
      errors.push(filename + ':' + (index + 1) + ': 运行技能仍引用弃用的 .agents/wtadev/；改用 .agents/skills-hub/<domain>/');
    }
    if (text.includes('.agents/skills-hub/dev/system/')) {
      errors.push(filename + ':' + (index + 1) + ': 系统领域资料不能嵌入 dev；应使用 .agents/skills-hub/system/<host>/');
    }
    if (text.includes('.agents/skills-hub/system/ignore/')) {
      errors.push(filename + ':' + (index + 1) + ': 系统运行取证应使用项目根 temp/skills-hub/system/');
    }
    if (owner && errors.length === before) {
      const other = foreignRoot(filename.replaceAll('\\', '/'), owner, text);
      if (other) errors.push(filename + ':' + (index + 1) + ': ' + owner + ' 不得引用 ' + other + ' 的持久化路径，按任务输入和回执交接。');
    }
  }
  return errors;
}

export function check(root = repositoryRoot) {
  const errors = [];
  const source = path.join(root, 'skills');
  const stat = fs.lstatSync(source, { throwIfNoEntry: false });
  if (!stat) return ['skills/: 未找到技能目录'];
  if (!stat.isDirectory()) return ['skills/: 技能运行目录必须是常规目录，不得包含符号链接'];
  function visit(parent) {
    for (const child of fs.readdirSync(parent, { withFileTypes: true })) {
      const absolute = path.join(parent, child.name);
      if (child.isDirectory()) { visit(absolute); continue; }
      if (!child.isSymbolicLink() && (!child.isFile() || !readable.test(child.name))) continue;
      const relative = path.relative(root, absolute).split(path.sep).join('/');
      if (child.isSymbolicLink()) { errors.push(relative + ': 技能运行目录不得包含符号链接'); continue; }
      errors.push(...persistenceIssues(relative, fs.readFileSync(absolute, 'utf8')));
    }
  }
  visit(source);
  return errors;
}

export function main(args = process.argv.slice(2)) {
  let root = repositoryRoot;
  if (args.length === 2 && args[0] === '--root') root = path.resolve(args[1]);
  else if (args.length) { console.error('Usage: node scripts/check-persistence-roots.mjs [--root DIRECTORY]'); return 2; }
  const problems = check(root);
  if (problems.length) { for (const problem of problems) console.error(problem); return 1; }
  console.log('Domain persistence paths passed: records use .agents/skills-hub/<domain>/ (home/agents/dev/system/ops/tools/offices/learning); runtime artifacts use temp/skills-hub/<domain>/.');
  return 0;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) process.exitCode = main();
