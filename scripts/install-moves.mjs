import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';

export const backupRoot = 'temp/skills-hub/backups';
export const treeRoot = 'temp/skills-hub/worktree';
export const oldTrees = ['.agents/dev/worktree', '.agents/skills-hub/dev/worktree'];
export const oldBackups = '.agents/.skills-hub-backups';

export function identity(stat) {
  return stat && [stat.dev, stat.ino, stat.birthtimeMs].join(':');
}

// 只重试目录移动。文件、链接和 Git 登记操作不继承这个策略。
export function moveEntry(fsOps, project, source, destination, phase, {
  platform = process.platform, wait = ms => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms), onRetry,
} = {}) {
  const delays = [50, 100, 200, 400, 500];
  const stat = fsOps.lstatSync(source);
  const parents = new Map();
  for (const file of [source, destination]) {
    const relative = path.relative(project, file);
    if (!relative || relative.startsWith('..' + path.sep) || path.isAbsolute(relative)) throw new Error('移动越界 ' + file);
    let dir = project;
    for (const part of ['', ...relative.split(path.sep).slice(0, -1)]) {
      dir = path.join(dir, part);
      parents.set(dir, identity(fsOps.lstatSync(dir)));
    }
  }
  let first;
  for (let attempt = 0; ; attempt++) {
    for (const [dir, id] of parents) {
      const current = fsOps.lstatSync(dir);
      if (!current.isDirectory() || current.isSymbolicLink() || identity(current) !== id) throw new Error('移动父目录变化 ' + dir);
    }
    if (identity(fsOps.lstatSync(source)) !== identity(stat) || fsOps.lstatSync(destination, { throwIfNoEntry: false })) {
      throw new Error('移动现场变化 ' + source + ' → ' + destination);
    }
    try { return fsOps.renameSync(source, destination); }
    catch (error) {
      first ??= error;
      if (!stat.isDirectory() || !stat.ino || platform !== 'win32' || !['EPERM', 'EBUSY'].includes(error.code) || attempt >= delays.length) {
        throw new Error([phase, source, '→', destination, attempt + 1 + ' 次', first.code, first.message,
          error === first ? '' : error.code + ' ' + error.message].join(' '), { cause: error });
      }
      onRetry?.({ phase, retry: attempt + 1, delay: delays[attempt], code: error.code });
      wait(delays[attempt]);
    }
  }
}

export function git(cwd, ...args) {
  const env = Object.fromEntries(Object.entries(process.env).filter(([k]) => !/^GIT_/i.test(k)));
  // 仅限只读探测。工作树移动、doctor 写配置等操作不能中途终止。
  const probe = ['rev-parse', 'ls-files', 'status', 'check-ignore'].includes(args[0]) ||
    (args[0] === 'worktree' && args[1] === 'list');
  const result = spawnSync('git', ['--no-optional-locks', '-c', 'core.fsmonitor=false', ...args],
    { cwd, env, encoding: 'utf8', windowsHide: true, maxBuffer: 32 * 1024 * 1024,
      ...(probe && { timeout: args[0] === 'status' ? 120_000 : 60_000 }) });
  if (result.error?.code === 'ETIMEDOUT') {
    throw new Error(`Git ${args[0]} 检查超时，无法确认工作树状态：${cwd}`, { cause: result.error });
  }
  if (result.status !== 0) throw new Error('无法核对 Git 工作树 ' + cwd + ' ' + (result.error ?? result.stderr));
  return result.stdout;
}

function registrations(owner, runGit) {
  return runGit(owner, 'worktree', 'list', '--porcelain', '-z').split('\0\0').filter(Boolean)
    .map(record => {
      const [root, ...fields] = record.split('\0');
      return { root: path.resolve(root.slice(9)), fields };
    });
}

// Git for Windows 展开 8.3 短名，Node 的普通 realpath 可能保留短名。
// 仅在核对 Git 已登记的路径时解析真实位置，不放宽安装目标的逐层链接检查。
export function sameGitPath(fsOps, a, b) {
  if (!path.relative(a, b)) return true;
  if (process.platform !== 'win32') return false;
  const left = fsOps.lstatSync(a, { throwIfNoEntry: false });
  const right = fsOps.lstatSync(b, { throwIfNoEntry: false });
  return Boolean(left?.ino && right && !left.isSymbolicLink() && !right.isSymbolicLink() &&
    left.dev === right.dev && left.ino === right.ino && !path.relative(fsOps.realpathSync.native(a), fsOps.realpathSync.native(b)));
}

export function mainRoot(project, fsOps, runGit = git) {
  const root = fsOps.realpathSync(project);
  if (!fsOps.lstatSync(path.join(root, '.git'), { throwIfNoEntry: false })?.isFile()) return root;
  const trees = registrations(root, runGit);
  if (!trees.slice(1).some(t => sameGitPath(fsOps, t.root, root))) return root;
  return fsOps.realpathSync(trees[0].root);
}

function fingerprint(fsOps, directory, checkout) {
  const hash = createHash('sha256');
  function visit(dir) {
    for (const name of fsOps.readdirSync(dir).sort()) {
      if (name.toLowerCase() === '.git') {
        if (checkout && dir === directory) continue;
        throw new Error('包含嵌套工作树，保留原目录 ' + dir);
      }
      const file = path.join(dir, name);
      const stat = fsOps.lstatSync(file);
      hash.update(JSON.stringify([path.relative(directory, file), stat.mode, stat.size]));
      if (stat.isSymbolicLink()) hash.update(fsOps.readlinkSync(file));
      else if (stat.isDirectory()) visit(file);
      else if (stat.isFile()) hash.update(fsOps.readFileSync(file));
      else throw new Error('无法核对文件 ' + file);
    }
  }
  visit(directory);
  return hash.digest('hex');
}

function inspectTree(fsOps, directory, owners, runGit) {
  const marker = path.join(directory, '.git');
  const fail = reason => { throw new Error('工作树 ' + directory + ' ' + reason + '，请核对所属仓与登记后重试'); };
  if (!fsOps.lstatSync(marker, { throwIfNoEntry: false })?.isFile()) fail('缺少普通 .git 指针');
  const pointer = /^gitdir: (.+)$/.exec(fsOps.readFileSync(marker, 'utf8').trimEnd());
  if (!pointer) fail('指针无效');
  const pointed = path.resolve(directory, pointer[1]);
  if (!fsOps.lstatSync(pointed, { throwIfNoEntry: false })?.isDirectory()) fail('失效指针 ' + pointed);
  const admin = fsOps.realpathSync(pointed);
  const owner = owners.find(root => sameGitPath(fsOps, path.dirname(admin), path.join(root, '.git/worktrees')));
  if (!owner) fail('未授权 ' + admin + '，外仓需 --worktree-owner <主检出>');
  const reverse = path.join(admin, 'gitdir');
  if (!fsOps.lstatSync(reverse).isFile() ||
      !sameGitPath(fsOps, path.resolve(admin, fsOps.readFileSync(reverse, 'utf8').trimEnd()), marker) ||
      !sameGitPath(fsOps, runGit(directory, 'rev-parse', '--path-format=absolute', '--git-common-dir').trimEnd(), path.join(owner, '.git'))) fail('登记不一致 ' + owner);
  const trees = registrations(owner, runGit);
  if (!sameGitPath(fsOps, trees[0].root, owner)) fail('主检出不匹配 ' + owner);
  const tree = trees.find(t => sameGitPath(fsOps, t.root, directory));
  if (!tree || tree.fields.some(f => /^(locked|prunable|bare)/.test(f))) fail('锁定或登记异常 ' + owner);
  const index = runGit(directory, 'ls-files', '--stage', '-z');
  if (/(^|\0)160000 /.test(index)) fail('含子模块 ' + owner);
  const status = runGit(directory, 'status', '--porcelain=v1', '-zuall');
  return { owner, state: JSON.stringify([admin, tree.fields, index, status, fingerprint(fsOps, directory, true)]) };
}

export function planSpecialMoves(project, fsOps, dev, inspect, allowed = [], trees = oldTrees, runGit = git) {
  const moves = [];
  const roots = [[oldBackups, backupRoot]];
  if (dev) for (const root of trees) roots.push([root, treeRoot]);
  for (const [parent, target] of roots) {
    if (!inspect(project, parent, fsOps, true)) continue;
    for (const name of fsOps.readdirSync(path.join(project, parent))) {
      const from = parent + '/' + name, to = target + '/' + name;
      const stat = inspect(project, from, fsOps, true);
      const source = path.join(project, from), destination = path.join(project, to);
      if (inspect(project, to, fsOps, true) || moves.some(m => !path.relative(m.destination, destination))) {
        throw new Error('迁移目标重名，保留原件 ' + source + ' → ' + destination);
      }
      const data = target === treeRoot
        ? inspectTree(fsOps, source, [project, ...allowed.map(dir => fsOps.realpathSync(dir))], runGit)
        : { state: fingerprint(fsOps, source, false) };
      if (data.owner && registrations(data.owner, runGit).some(t => sameGitPath(fsOps, t.root, destination))) {
        throw new Error('工作树目标已登记，请核对 ' + data.owner + ' ' + destination);
      }
      moves.push({ action: 'move', path: to, from, source, destination, stat, ...data });
    }
  }
  return moves;
}

export function verifyMove(fsOps, item, dir, runGit = git) {
  if (!item.state) return;
  const state = item.owner ? inspectTree(fsOps, dir, [item.owner], runGit).state : fingerprint(fsOps, dir, false);
  if (state !== item.state) throw new Error('迁移内容或 Git 登记变化，请人工核对 ' + dir);
}

export function transfer(fsOps, project, item, reverse, options = {}) {
  const [from, to] = reverse ? [item.destination, item.source] : [item.source, item.destination];
  const runGit = options.runGit ?? git;
  verifyMove(fsOps, item, from, runGit);
  if (item.from === '.agents/dev') {
    const nested = path.join(from, 'worktree');
    const stat = fsOps.lstatSync(nested, { throwIfNoEntry: false });
    if (stat && (!stat.isDirectory() || fsOps.readdirSync(nested).length)) throw new Error('工作树目录已变化 ' + nested);
  }
  if (item.owner) {
    if (fsOps.lstatSync(to, { throwIfNoEntry: false })) throw new Error('工作树目标被占用 ' + to);
    const native = process.platform === 'win32' ? fsOps.realpathSync.native : fsOps.realpathSync;
    runGit(item.owner, 'worktree', 'move', native(from), path.join(native(path.dirname(to)), path.basename(to)));
  }
  else moveEntry(fsOps, project, from, to, reverse ? '恢复资料' : '迁移资料', options);
}
