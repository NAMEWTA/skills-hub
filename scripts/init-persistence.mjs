import fs from 'node:fs';
import path from 'node:path';
import { backupRoot, git, oldTrees, oldBackups, sameGitPath, planSpecialMoves, transfer, verifyMove } from './install-moves.mjs';
import { fileURLToPath } from 'node:url';

const templates = fileURLToPath(new URL('./persistence/', import.meta.url));
const hub = '.agents/skills-hub';
export const targets = [
  ['tools', 'tools', 'tools'],
  ['agents', 'agents', 'agents'],
  ['dev', 'dev', 'dev'],
  ['dev', 'changes', 'dev/changes'],
  ['dev', 'notes', 'dev/notes'],
  ['dev', 'deploy', 'dev/deploy'],
  ['dev', 'archive', 'dev/archive'],
  ['dev', 'implemented', 'dev/archive/changes/implemented'],
  ['dev', 'rejected', 'dev/archive/changes/rejected'],
  ['dev', 'project', 'dev/project'],
  ['dev', 'context', 'dev/context'],
  ['system', 'system', 'system'],
  ['ops', 'ops', 'ops'],
  ['home', 'home', 'home'],
  ['offices', 'offices', 'offices'],
  ['learning', 'learning', 'learning'],
];

// 技术专项、非海报文档技能与独立上游包只共用根入口和版本。确认页和安装计划必须使用同一选择。
export function persistenceDomains(skills) {
  return new Set(skills.filter(({ domain, name }) =>
    domain === 'offices' ? name === 'offices-poster' : targets.some(([owner]) => owner === domain)
  ).map(skill => skill.domain));
}

function inspect(project, relative, fsOps, directory = false) {
  const parts = relative.split('/');
  let stat;
  for (let index = 0; index < parts.length; index += 1) {
    const current = path.join(project, ...parts.slice(0, index + 1));
    stat = fsOps.lstatSync(current, { throwIfNoEntry: false });
    if (!stat) return undefined;
    if (stat.isSymbolicLink()) throw new Error('拒绝符号链接：' + current);
    if (!directory && index === parts.length - 1) {
      if (!stat.isFile()) throw new Error('安装目标不是普通文件：' + current);
    } else if (!stat.isDirectory()) throw new Error('目录路径冲突：' + current);
  }
  return stat;
}

// Git 的工作树注册信息不会随普通目录改名而更新。
function checkWorktrees(project, moves, fsOps, runGit) {
  if (!moves.length) return;
  const planned = moves.filter(m => m.owner);
  function scan(dir) {
    if (planned.some(m => !path.relative(m.source, dir))) return;
    for (const entry of fsOps.readdirSync(dir, { withFileTypes: true })) {
      if (entry.name.toLowerCase() === '.git') throw new Error('无法直接移动嵌套工作树 ' + dir);
      if (entry.isDirectory()) scan(path.join(dir, entry.name));
    }
  }
  for (const move of moves) if (!move.state) scan(move.source);
  if (!fsOps.lstatSync(path.join(project, '.git'), { throwIfNoEntry: false })) return;
  const paths = runGit(project, 'worktree', 'list', '--porcelain', '-z').split('\0')
    .filter(f => f.startsWith('worktree ')).map(f => path.resolve(f.slice(9)));
  for (const registered of paths) {
    if (planned.some(m => sameGitPath(fsOps, m.source, registered))) continue;
    // Git 和 Node 在 Windows 上可能分别返回短路径和长路径。保留已失效登记的原始路径。
    const worktree = fsOps.existsSync(registered) ? fsOps.realpathSync(registered) : registered;
    for (const move of moves) {
      // 先用域内相对后缀定位检出，再核对 .git 文件，避免盘符别名绕过迁移保护。
      const suffix = ('/' + worktree.replaceAll('\\', '/')).toLowerCase();
      const offset = suffix.lastIndexOf('/' + move.from + '/');
      if (offset >= 0) {
        const nested = path.join(move.source, worktree.slice(offset + move.from.length + 1), '.git');
        if (fsOps.lstatSync(nested, { throwIfNoEntry: false })?.isFile()) {
          throw new Error('无法直接移动已登记的 Git 工作树，请先处理：' + worktree);
        }
      }
      const relative = path.relative(fsOps.realpathSync(move.source), worktree);
      if (relative !== '..' && !relative.startsWith('..' + path.sep) && !path.isAbsolute(relative)) {
        throw new Error('无法直接移动已登记的 Git 工作树，请先处理：' + worktree);
      }
    }
  }
}

function planMoves(project, fsOps, domains, owners, runGit) {
  const pending = new Set();
  const moves = planSpecialMoves(project, fsOps, domains.has('dev'), inspect, owners, oldTrees, runGit);
  const existing = new Set();
  for (const root of ['.agents', 'temp']) {
    for (const domain of ['dev', 'home', 'ops', 'system']) {
      const from = root + '/' + domain;
      const to = root + '/skills-hub/' + domain;
      // 未选领域只检查是否已有需要保护的资料，不进入联接或校验其内部结构。
      if (!domains.has(domain)) {
        for (const relative of [from, to]) {
          let present;
          try { present = inspect(project, relative, fsOps, true); }
          catch { continue; } // 无权读写这个未选择的目录，保持原状
          if (!present) continue;
          if (root === 'temp') existing.add('temp');
          else if (relative === from) pending.add(domain);
          else existing.add(domain);
        }
        continue;
      }
      const stat = inspect(project, from, fsOps, true);
      const target = inspect(project, to, fsOps, true);
      if (stat || target) existing.add(root === 'temp' ? 'temp' : domain);
      const topics = stat && domain === 'system' && ['herdr', 'herdr-core'].filter(name =>
          fsOps.lstatSync(path.join(project, from, name), { throwIfNoEntry: false }));
      if (topics?.length) {
        throw new Error('旧 system 含 Herdr 记录，请核对派发、回执和交接：' + topics.map(name => path.join(project, from, name)).join('、'));
      }
      if (!stat) continue;
      if (target && from === '.agents/dev' && fsOps.readdirSync(path.join(project, from)).every(n => n === 'worktree')) continue;
      if (target) throw new Error('新旧目录同时存在，未合并或覆盖：' + from + ' 和 ' + to);
      moves.push({ action: 'move', path: to, from, source: path.join(project, from),
        destination: path.join(project, to), stat });
    }
  }
  checkWorktrees(project, moves, fsOps, runGit);
  return { moves, existing, pending };
}

function validVersion(value) {
  if (typeof value !== 'string') return false;
  const match = /^(?:0|[1-9]\d*)\.(?:0|[1-9]\d*)\.(?:0|[1-9]\d*)(?:-([a-zA-Z0-9-]+(?:\.[a-zA-Z0-9-]+)*))?(?:\+[a-zA-Z0-9-]+(?:\.[a-zA-Z0-9-]+)*)?$/.exec(value);
  return Boolean(match) && !match[1]?.split('.').some(part => /^0\d+$/.test(part));
}

function requireSingleLink(stat, filename) {
  if (stat.nlink > 1) throw new Error('拒绝通过硬链接更新文件：' + filename);
}

function versionEntry(project, version, fsOps) {
  if (!validVersion(version)) throw new Error('安装包版本无效，请检查 package.json。');
  const relative = hub + '/version.json';
  const destination = path.join(project, relative);
  const stat = inspect(project, relative, fsOps);
  const previous = stat ? fsOps.readFileSync(destination) : null;
  let installed;
  if (previous) {
    let data;
    try { data = JSON.parse(previous.toString('utf8')); } catch { /* 无法确认归属时保留原件 */ }
    if (!data || Object.keys(data).length !== 1 || !Object.hasOwn(data, 'version')) {
      throw new Error('无法确认项目版本记录，保留原文件：' + destination);
    }
    if (validVersion(data.version)) installed = data.version;
    if (installed !== version) requireSingleLink(stat, destination);
  }
  return { path: relative, destination, previous, version, installed,
    action: !previous ? 'create' : installed === version ? 'preserve' : 'update',
    content: Buffer.from(JSON.stringify({ version }) + '\n') };
}

function ensureIgnoreRules(previous, rules, domains) {
  // 仅迁移旧的安装默认规则和 Home 托管块。按字节保留用户注释、例外和换行。
  const bytes = previous.toString('latin1');
  const migrated = (domains.has('dev') ? bytes.replace(/^(\xEF\xBB\xBF)?\/\.agents\/(?:skills-hub\/)?dev\/worktree\/ *(?:\r?\n|$)/gm, '$1') : bytes)
    .replace(/^(\xEF\xBB\xBF)?(!?\/?)\.agents\/(dev\/worktree\/|home\/local\.json|ops\/\*\*\/env\.md)(?= *\r?$)/gm,
      (line, bom, prefix, suffix) => domains.has(suffix.split('/')[0]) ? line.replace('.agents/', '.agents/skills-hub/') : line)
    .replace(/^(?:\xEF\xBB\xBF)?# BEGIN home-setup Git scope\r?\n[\s\S]*?^# END home-setup Git scope\r?$/gm,
      block => block.replace(/^(!?\/)\.agents\/(?=(home|dev|ops|system)\/)/gm,
        (line, prefix, domain) => domains.has(domain) ? prefix + '.agents/skills-hub/' : line));
  if (bytes !== migrated) previous = Buffer.from(migrated, 'latin1');
  const text = previous.toString('utf8');
  const original = text.replace(/^\uFEFF/, '');
  const patterns = new Set(original.split(/\r?\n/).map(line => line.replace(/ +$/, '')));
  const missing = [...new Set(rules)].filter(rule => !patterns.has(rule) && !patterns.has(rule.slice(1)));
  if (missing.length === 0) return previous;

  const eol = original.match(/\r?\n/)?.[0] ?? '\n';
  let content = previous;
  const defaults = missing.filter(rule => ['/temp/skills-hub/', '/.agents/skills-hub/home/local.json'].includes(rule) ||
    patterns.has('!' + rule) || patterns.has('!' + rule.slice(1)));
  if (original && defaults.length) {
    // 新默认规则先于用户规则，保留用户对运行原件和本机映射的明确例外。
    const bom = text.startsWith('\uFEFF') ? 3 : 0;
    content = Buffer.concat([previous.subarray(0, bom), Buffer.from(defaults.join(eol) + eol), previous.subarray(bom)]);
    for (const rule of defaults) missing.splice(missing.indexOf(rule), 1);
  }
  if (!missing.length) return content;
  const separator = original && !original.endsWith('\n') ? eol : '';
  return Buffer.concat([content, Buffer.from(separator + missing.join(eol) + eol)]);
}

// Home 已有入口由用户维护。计划只检查路径，缺少文件时才读取模板。
export function planPersistence(skills, project, fsOps = fs, version, { owners, needsBackup, doctor, runGit = git, hasPrompts = false } = {}) {
  const domains = persistenceDomains(skills);
  if (!domains.size && !hasPrompts && !skills.some(({ domain }) => ['upstream-skills', 'offices', 'tech'].includes(domain))) return [];
  // doctor 逐文件合并普通资料，工作树和备份仍由安装事务移动。
  for (const domain of doctor?.domains ?? []) domains.add(domain);
  const { moves, existing, pending } = doctor
    ? { moves: planSpecialMoves(project, fsOps, domains.has('dev'), inspect, owners, [...oldTrees, '.agents/worktrees'], runGit),
        existing: new Set(), pending: new Set() }
    : planMoves(project, fsOps, domains, owners, runGit);
  if (doctor) checkWorktrees(project, moves, fsOps, runGit);
  const selected = targets.filter(([domain]) => domains.has(domain));
  const entries = [['', 'skills-hub', ''], ...selected]
    .map(([domain, template, directory]) => [
      path.posix.join(hub, directory, 'AGENTS.md'),
      () => fsOps.readFileSync(path.join(templates, template + '.md')),
      domain === 'home',
    ]);
  const ignoreRules = [];
  // 中断后即使没有待移动的目录，已到达新根的资料仍须保护。导航只看选择。
  if (hasPrompts || selected.length || existing.size || pending.size || moves.length || needsBackup || inspect(project, backupRoot, fsOps, true)) ignoreRules.push('/temp/skills-hub/');
  if (!domains.has('dev')) {
    for (const root of oldTrees) {
      try { if (inspect(project, root, fsOps, true) && fsOps.readdirSync(path.join(project, root)).length) ignoreRules.push('/' + root + '/'); }
      catch { /* 未选的目录不跟随链接 */ }
    }
  }
  for (const domain of ['dev', 'ops', 'system', 'home']) {
    if (!domains.has(domain) && fsOps.lstatSync(path.join(project, 'temp', domain), { throwIfNoEntry: false })) ignoreRules.push('/temp/' + domain + '/');
  }
  if (domains.has('home') || existing.has('home')) ignoreRules.push('/.agents/skills-hub/home/local.json');
  if (domains.has('ops') || existing.has('ops')) ignoreRules.push('/.agents/skills-hub/ops/**/env.md');
  if (pending.has('home')) ignoreRules.push('/.agents/home/local.json');
  if (pending.has('ops')) ignoreRules.push('/.agents/ops/**/env.md');
  if (ignoreRules.length) {
    entries.push(['.gitignore', previous => ensureIgnoreRules(previous ?? Buffer.alloc(0), ignoreRules, domains)]);
  }
  const warnings = [];
  const protectedPaths = moves.filter(m => m.state).map(m => m.path);
  if (needsBackup) protectedPaths.push(backupRoot + '/new');
  const gitProject = fsOps.lstatSync(path.join(project, '.git'), { throwIfNoEntry: false });
  if (ignoreRules.length && gitProject) {
    if (gitProject.isSymbolicLink()) throw new Error('无法核对 Git 归属 ' + project);
    const tracked = runGit(project, 'ls-files', '-z', '--', 'temp/skills-hub', ...oldTrees, oldBackups,
      '.agents/home/local.json', ':(glob).agents/ops/**/env.md', hub + '/home/local.json', ':(glob)' + hub + '/ops/**/env.md').split('\0').filter(Boolean);
    if (tracked.length) {
      if (tracked.some(file => moves.some(m => m.state && (file === m.from || file.startsWith(m.from + '/') || file.startsWith(m.path + '/'))))) {
        throw new Error('迁移范围含已跟踪文件，请先核对索引 ' + tracked.join('、'));
      }
      warnings.push('已跟踪文件仍在索引中，请核对 ' + tracked.join('、'));
    }
  }
  const files = entries.map(([relative, contentFor, createOnly]) => {
    // 尚未移动时，依据源目录的真实内容预览将来的写入。
    const move = moves.find(item => relative.startsWith(item.path + '/'));
    const current = move ? move.from + relative.slice(move.path.length) : relative;
    const exists = inspect(project, current, fsOps);
    const destination = path.join(project, relative);
    if (exists && (createOnly || doctor?.preserve.has(relative))) return { path: relative, destination, action: 'preserve' };
    const previous = exists ? fsOps.readFileSync(path.join(project, current)) : null;
    if (relative === '.gitignore' && /^\/?temp\/ *\r?$/m.test(previous?.toString() ?? '')) {
      warnings.push('保留既有 temp/ 规则，避免暴露其他内容。请核对后自行收窄。');
    }
    const content = relative === '.gitignore' && doctor?.protect
      ? ensureIgnoreRules(previous ?? Buffer.alloc(0), [...ignoreRules, ...doctor.protect], new Set())
      : contentFor(previous);
    if (relative === '.gitignore' && gitProject && protectedPaths.length &&
        /^!\/?temp\/skills-hub\/? *\r?$/m.test(content.toString())) {
      throw new Error('项目例外可能暴露工作树或备份，请先核对 .gitignore 中的 temp/skills-hub 规则');
    }
    const action = !exists ? 'create' : previous.equals(content) ? 'preserve' : 'update';
    if (action === 'update') requireSingleLink(exists, path.join(project, current));
    return {
      path: relative,
      destination,
      action,
      content,
      previous,
      ...(relative === '.gitignore' && { ignoreRules, warnings, protectedPaths: gitProject ? protectedPaths : [] }),
    };
  });
  if (version !== undefined) files.push(versionEntry(project, version, fsOps));
  return [...moves, ...files];
}

function sameDirectory(a, b) {
  return a && b && a.dev === b.dev && a.ino === b.ino;
}

export function verifyPersistence(plan, project, fsOps = fs, runGit = git) {
  for (const item of plan) {
    if (item.version) continue;
    const current = inspect(project, item.path, fsOps, item.action === 'move');
    if (item.action === 'move') {
      verifyMove(fsOps, item, item.destination, runGit);
      if (!sameDirectory(item.stat, current) || inspect(project, item.from, fsOps, true)) {
        throw new Error('迁移目录核对失败：' + item.destination);
      }
    } else if (!current || (item.content && !fsOps.readFileSync(item.destination).equals(item.content))) {
      throw new Error('安装内容核对失败：' + item.destination);
    }
  }
}

// journal 保存本次创建项及被更新文件的原字节，失败时恢复。
export function applyPersistence(plan, project, fsOps = fs, journal = [], options = {}) {
  const { runGit = git, checkpoint } = options;
  // 分批搬迁时先保护两端。中断后保留的旧规则可由后续安装按域收敛。
  const ignore = plan.find(item => item.ignoreRules);
  if (ignore && plan.some(item => item.action === 'move')) {
    const rules = [...ignore.ignoreRules];
    for (const item of plan) {
      if (item.owner || item.state) rules.push('/' + path.posix.dirname(item.from) + '/');
      else if (item.from?.startsWith('temp/')) rules.push('/' + item.from + '/');
    }
    for (const move of plan) {
      const target = '/' + move.path + '/';
      for (const rule of ignore.ignoreRules) {
        if (rule.startsWith(target)) rules.push('/' + move.from + '/' + rule.slice(target.length));
      }
    }
    const before = ignore.previous ?? Buffer.alloc(0);
    const guard = ensureIgnoreRules(before, rules, new Set());
    if (!guard.equals(before)) {
      applyPersistence([{ ...ignore, protectedPaths: [], content: guard, action: ignore.previous ? 'update' : 'create' }], project, fsOps, journal);
      plan = plan.map(item => item === ignore ? { ...item, previous: guard,
        action: guard.equals(item.content) ? 'preserve' : 'update' } : item);
    }
  }
  function checkProtection() {
    for (const target of ignore?.protectedPaths ?? []) {
      try { runGit(project, 'check-ignore', '-q', '--no-index', '--', target); }
      catch (error) {
        if (error.cause?.code === 'ETIMEDOUT') throw error;
        throw new Error('目标未受 Git 忽略保护，请核对项目规则 ' + target, { cause: error });
      }
    }
  }
  if (plan.some(item => item.action === 'move')) checkProtection();
  for (const item of plan) {
    if (item.action === 'preserve') continue;
    checkpoint?.({ phase: item.action === 'move' ? '正在迁移项目资料' : '正在初始化项目资料' });
    const exists = inspect(project, item.path, fsOps, item.action === 'move');
    if ((item.action === 'move' && (exists || !sameDirectory(item.stat, inspect(project, item.from, fsOps, true)))) ||
        (item.action === 'create' && exists) || (item.action === 'update' &&
        (!exists || !fsOps.readFileSync(item.destination).equals(item.previous)))) {
      throw new Error('安装目标在安装期间变化，请重新检查：' + item.destination);
    }
    const parts = item.path.split('/').slice(0, -1);
    for (let index = 0; index < parts.length; index += 1) {
      const directory = path.join(project, ...parts.slice(0, index + 1));
      if (!fsOps.lstatSync(directory, { throwIfNoEntry: false })) {
        fsOps.mkdirSync(directory);
        journal.push({ project, path: directory, directory: true });
      }
    }
    if (item.action === 'move') {
      transfer(fsOps, project, item, false, options);
      journal.push({ project, path: item.destination, directory: true, move: item, options });
      verifyMove(fsOps, item, item.destination, runGit);
      continue;
    }
    const descriptor = fsOps.openSync(item.destination, item.action === 'update' ? 'r+' : 'wx');
    try {
      if (item.action === 'update') requireSingleLink(fsOps.fstatSync(descriptor), item.destination);
      const entry = { project, path: item.destination, directory: false, previous: item.previous,
        expected: item.content, identity: fsOps.fstatSync(descriptor) };
      journal.push(entry);
      fsOps.writeFileSync(descriptor, item.content);
      fsOps.ftruncateSync(descriptor, item.content.length);
      entry.written = item.content;
    }
    finally { fsOps.closeSync(descriptor); }
  }
  checkProtection();
}

// 写入或截断中断时，仅撤销可由本次顺序写入产生的前缀和原尾部。
function matchesPartialWrite(item, bytes) {
  if (bytes.equals(item.expected)) return true;
  const previous = item.previous ?? Buffer.alloc(0);
  let i = 0;
  while (i < bytes.length && i < item.expected.length && bytes[i] === item.expected[i]) i++;
  return bytes.length === Math.max(i, previous.length) && bytes.subarray(i).equals(previous.subarray(i));
}

export function rollbackPersistence(journal, fsOps = fs, keepIgnore = false) {
  const errors = [];
  for (const item of [...journal].reverse()) {
    try {
      // 回滚也不跟随安装期间被替换的父目录或文件链接。
      const relative = path.relative(item.project, item.path);
      if (!relative || relative === '..' || relative.startsWith(`..${path.sep}`) || path.isAbsolute(relative)) {
        throw new Error('回滚路径不在原项目内：' + item.path);
      }
      let current = item.project;
      const parts = relative.split(path.sep);
      for (let index = -1; index < parts.length; index += 1) {
        if (index >= 0) current = path.join(current, parts[index]);
        const stat = fsOps.lstatSync(current, { throwIfNoEntry: false });
        if (!stat) continue;
        if (stat.isSymbolicLink()) throw new Error('回滚拒绝符号链接：' + current);
        const directory = index < parts.length - 1 || item.directory;
        if (directory ? !stat.isDirectory() : !stat.isFile()) {
          throw new Error('回滚路径类型已变化：' + current);
        }
        if (!directory && item.previous) requireSingleLink(stat, current);
      }
      if ((keepIgnore || errors.length) && relative === '.gitignore') continue;
      if (item.expected) {
        const current = inspect(item.project, relative.split(path.sep).join('/'), fsOps);
        if (!sameDirectory(item.identity, current) || current.nlink > 1) throw new Error('文件身份已变化：' + item.path);
        const bytes = fsOps.readFileSync(item.path);
        if (item.written ? !bytes.equals(item.written) : !matchesPartialWrite(item, bytes)) {
          throw new Error('文件已被并发修改，保留当前内容：' + item.path);
        }
      }
      if (item.move) {
        const move = item.move;
        if (!sameDirectory(move.stat, inspect(item.project, move.path, fsOps, true)) ||
            inspect(item.project, move.from, fsOps, true)) throw new Error('迁移路径已变化，请人工恢复：' + move.from);
        transfer(fsOps, item.project, move, true, item.options);
        verifyMove(fsOps, move, move.source, item.options?.runGit);
      }
      else if (item.previous) fsOps.writeFileSync(item.path, item.previous);
      else if (item.directory) fsOps.rmdirSync(item.path);
      else fsOps.unlinkSync(item.path);
    } catch (error) {
      if (!item.move && (error.code === 'ENOENT' || (item.directory && error.code === 'ENOTEMPTY'))) continue;
      errors.push(item.path + ': ' + error.message);
    }
  }
  return errors;
}
