import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import fs from 'node:fs';
import { createInstaller, main } from '../install.mjs';
import { moveEntry, oldTrees, treeRoot, backupRoot, oldBackups } from '../scripts/install-moves.mjs';
import { command, temporary, write, snapshot, isolatedGitEnvironment } from './helpers.mjs';

function choose(installer, ...names) {
  return installer.catalog().filter(skill => names.includes(skill.name));
}

function run(root, ...args) {
  const lines = [];
  const log = line => lines.push(line);
  const status = main(['install', '--skill', ...args], { project: root, stdout: log, stderr: log, warn: log });
  return { status, text: lines.join('\n') };
}

for (const external of [false, true]) test('Git 登记、索引和工作区迁移与恢复 ' + (external ? '外仓' : '同仓'), t => {
  const project = fs.realpathSync(temporary(t));
  const owner = external ? fs.realpathSync(temporary(t)) : project;
  const env = isolatedGitEnvironment(temporary(t));
  const git = (cwd, ...args) => {
    const result = command('git', args, { cwd, env });
    assert.equal(result.status, 0, result.stderr);
    return result.stdout;
  };
  git(owner, 'init', '-q');
  write(path.join(owner, 'file'), 'base');
  git(owner, 'add', 'file');
  git(owner, '-c', 'user.name=Fixture', '-c', 'user.email=test@example.invalid', 'commit', '-qm', 'init');
  const name = 'cde-branding-upstream';
  const from = path.join(project, oldTrees[Number(external)], name);
  const to = path.join(project, treeRoot, name);
  git(owner, 'worktree', 'add', '-q', ...(external ? ['--detach'] : ['-b', 'topic']), from);
  write(path.join(from, 'file'), 'index');
  git(from, 'add', 'file');
  write(path.join(from, 'file'), 'local');
  write(path.join(from, 'untracked'), 'new');
  const state = dir => [git(dir, 'rev-parse', 'HEAD'), git(dir, 'rev-parse', '--abbrev-ref', 'HEAD'),
    git(dir, 'diff', '--cached'), git(dir, 'diff'), fs.readFileSync(path.join(dir, 'untracked'), 'utf8')];
  const before = state(from);
  const args = ['dev-intake', ...(external ? ['--worktree-owner', owner] : [])];
  git(owner, 'worktree', 'lock', from);
  assert.match(run(project, ...args).text, /锁定/);
  git(owner, 'worktree', 'unlock', from);
  const original = snapshot(project);
  const preview = run(project, ...args, '--dry-run');
  assert.equal(preview.status, 0, preview.text);
  assert.ok(preview.text.includes(owner));
  assert.deepEqual(snapshot(project), original);
  const fault = createInstaller({ owners: [owner], fsOps: { ...fs, openSync(file, ...rest) {
    if (file.endsWith('AGENTS.md')) throw new Error('stop after move');
    return fs.openSync(file, ...rest);
  } } });
  assert.throws(() => fault.apply(choose(fault, 'dev-intake'), project), /rolled back.*stop after move/s);
  assert.deepEqual(state(from), before);
  const result = run(project, ...args);
  assert.equal(result.status, 0, result.text);
  assert.deepEqual(state(to), before);
  assert.ok(!fs.existsSync(from));
  assert.doesNotMatch(run(project, ...args, '--dry-run').text, /would move/);
  const back = path.join(git(to, 'rev-parse', '--absolute-git-dir').trim(), 'gitdir');
  const reverse = path.resolve(path.dirname(back), fs.readFileSync(back, 'utf8').trim());
  assert.equal(fs.realpathSync.native(reverse), fs.realpathSync.native(path.join(to, '.git')));
});

test('旧批次有冲突则零写入，失败时恢复，重跑只保存一次新备份', t => {
  const root = temporary(t);
  const local = '.agents/skills/ops-history/custom';
  write(path.join(root, local), 'keep');
  for (const batch of ['a', 'b']) write(path.join(root, oldBackups, batch, 'custom'), batch);
  const occupied = path.join(root, backupRoot, 'b');
  fs.mkdirSync(occupied, { recursive: true });
  const before = snapshot(root);
  assert.match(run(root, 'ops-history').text, /重名/);
  assert.deepEqual(snapshot(root), before);
  fs.rmdirSync(occupied);
  const delays = [], calls = new Map();
  let fail = true;
  const installer = createInstaller({ platform: 'win32', wait: ms => delays.push(ms), fsOps: { ...fs,
    renameSync(from, to) {
      const key = from + '>' + to;
      const attempt = (calls.get(key) ?? 0) + 1;
      calls.set(key, attempt);
      if (attempt < 3) throw Object.assign(new Error('busy'), { code: attempt === 1 ? 'EBUSY' : 'EPERM' });
      if (fail && from.includes('stage-')) throw new Error('stop publish');
      return fs.renameSync(from, to);
    },
  } });
  const selected = choose(installer, 'ops-history');
  const previous = snapshot(root);
  assert.throws(() => installer.apply(selected, root), /rolled back.*stop publish/s);
  assert.deepEqual(snapshot(root), previous);
  assert.ok(calls.size >= 7);
  assert.deepEqual(delays, [...calls].flatMap(() => [50, 100]));
  fail = false;
  calls.clear();
  const result = installer.apply(selected, root);
  assert.equal(fs.readFileSync(path.join(result.backup, 'ops-history/custom'), 'utf8'), 'keep');
  for (const batch of ['a', 'b']) assert.equal(fs.readFileSync(path.join(root, backupRoot, batch, 'custom'), 'utf8'), batch);
  assert.equal(installer.apply(selected, root).backup, null);
});

test('目录重试限时并拒绝并发变化', t => {
  for (const mode of ['busy', 'race', 'swap', 'linux', 'EACCES']) {
    const project = temporary(t), from = path.join(project, 'a'), to = path.join(project, 'b');
    fs.mkdirSync(from);
    const delays = [];
    let calls = 0;
    const ops = { ...fs, renameSync() {
      calls++;
      throw Object.assign(new Error('busy'), { code: mode === 'EACCES' ? mode : 'EPERM' });
    } };
    assert.throws(() => moveEntry(ops, project, from, to, '测试', {
      platform: mode === 'linux' ? mode : 'win32', wait(ms) {
        delays.push(ms);
        if (mode === 'race') write(to, 'keep');
        if (mode === 'swap') { fs.renameSync(from, from + '-old'); fs.mkdirSync(from); }
      },
    }), mode === 'busy' ? /6 次 EPERM/ : /变化|1 次/);
    assert.equal(calls, mode === 'busy' ? 6 : 1);
    if (mode === 'busy') assert.deepEqual(delays, [50, 100, 200, 400, 500]);
    if (mode === 'race') assert.equal(fs.readFileSync(to, 'utf8'), 'keep');
  }
});

test('旧主题、未知包与退役名不写入，历史 TUI 保留', t => {
  const root = temporary(t);
  for (const name of ['herdr', 'herdr-core']) write(path.join(root, '.agents/system', name, 'manifest.tsv'), 'done');
  write(path.join(root, '.agents/skills/system-herdr-core/custom'), 'keep');
  const original = snapshot(root);
  const result = run(root, 'tools-herdr-core', 'system-inspect');
  assert.equal(result.status, 1);
  for (const part of ['herdr-core', 'herdr', '保存差异', 'tools-doctor']) assert.ok(result.text.includes(part));
  assert.equal(run(root, 'tools-herdr').status, 1);
  assert.deepEqual(snapshot(root), original);
  assert.equal(run(root, 'tools-doctor').status, 0);
  const clean = temporary(t);
  for (const file of ['.agents/skills/tools-herdr/SKILL.md', '.agents/skills-hub/tools/herdr/report01.md']) write(path.join(clean, file), 'legacy');
  for (let i = 0; i < 2; i++) assert.equal(run(clean, 'tools-herdr-core').status, 0);
  assert.equal(fs.readFileSync(path.join(clean, '.agents/skills/tools-herdr/SKILL.md'), 'utf8'), 'legacy');
  assert.equal(fs.readFileSync(path.join(clean, '.agents/skills-hub/tools/herdr/report01.md'), 'utf8'), 'legacy');
});

test('Core 孤立链接还原原文，未选时保留，选中后备份', t => {
  const root = fs.realpathSync(temporary(t));
  const link = path.join(root, '.claude/skills/system-herdr-core');
  const target = path.relative(path.dirname(link), path.join(root, '.agents/skills/system-herdr-core'));
  fs.mkdirSync(path.dirname(link), { recursive: true });
  try { fs.symlinkSync(target, link, 'dir'); }
  catch (e) { if (e.code === 'EPERM') return t.skip('无相对目录链接权限'); throw e; }
  assert.equal(run(root, 'tools-doctor').status, 0);
  const before = snapshot(root);
  assert.match(run(root, 'tools-herdr-core', '--dry-run').text, /拟备份失效链接/);
  assert.deepEqual(snapshot(root), before);
  const installer = createInstaller({ fsOps: { ...fs, symlinkSync() { throw new Error('stop link'); } } });
  const selected = choose(installer, 'tools-herdr-core');
  assert.throws(() => installer.apply(selected, root), /rolled back.*stop link/s);
  assert.deepEqual(snapshot(root), before);
  const { backup } = createInstaller().apply(selected, root);
  assert.equal(fs.readlinkSync(path.join(backup, 'system-herdr-core.link')), target);
  assert.equal(fs.realpathSync(path.join(root, '.claude/skills/tools-herdr-core')), path.join(root, '.agents/skills/tools-herdr-core'));
});

test('错误、不可读及并发替换的 Core 入口保持原状', t => {
  const root = fs.realpathSync(temporary(t));
  const link = path.join(root, '.claude/skills/system-herdr-core');
  const original = path.relative(path.dirname(link), path.join(root, '.agents/skills/system-herdr-core'));
  fs.mkdirSync(link, { recursive: true });
  assert.equal(run(root, 'tools-herdr-core').status, 1);
  fs.rmdirSync(link);
  fs.symlinkSync(root, link, 'junction');
  const before = snapshot(root);
  assert.equal(run(root, 'tools-herdr-core').status, 1);
  assert.deepEqual(snapshot(root), before);
  for (const mode of ['unreadable', 'changed', 'skip']) {
    let changed = false;
    const installer = createInstaller({ platform: 'win32', fsOps: { ...fs,
      readlinkSync(file) {
        if (mode === 'unreadable') throw new Error('EACCES ' + file);
        if (file === link && changed) return 'wrong';
        if (file === link || file.endsWith('.link')) return original;
        return fs.readlinkSync(file);
      },
      cpSync(...args) { changed = mode === 'changed'; fs.cpSync(...args); },
      symlinkSync() { throw Object.assign(new Error('EPERM'), { code: 'EPERM' }); },
    } });
    const skills = choose(installer, 'tools-herdr-core');
    if (mode === 'skip') {
      const result = installer.apply(skills, root);
      assert.equal(result.actions[0].link.kind, 'skipped');
      const data = JSON.parse(fs.readFileSync(path.join(result.backup, 'system-herdr-core.link.json')));
      assert.deepEqual(data, { path: '.claude/skills/system-herdr-core', target: original });
    } else {
      assert.throws(() => installer.apply(skills, root), /EACCES|conflict/);
      assert.deepEqual(snapshot(root), before);
    }
  }
});

test('Git 例外、已跟踪内容和旧备份链接', t => {
  const root = fs.realpathSync(temporary(t));
  const env = isolatedGitEnvironment(temporary(t));
  const git = (...args) => command('git', args, { cwd: root, env });
  assert.equal(git('init', '-q').status, 0);
  write(path.join(root, 'temp/skills-hub/old.txt'), 'tracked');
  assert.equal(git('add', 'temp/skills-hub/old.txt').status, 0);
  const index = fs.readFileSync(path.join(root, '.git/index'));
  const batch = path.join(root, oldBackups, 'one');
  write(path.join(batch, 'custom'), 'keep');
  let linked = false;
  try { fs.symlinkSync('custom', path.join(batch, 'local')); linked = true; }
  catch (e) { if (e.code !== 'EPERM') throw e; }
  const ignore = write(path.join(root, '.gitignore'), '!/temp/skills-hub/\n');
  const before = snapshot(root);
  assert.equal(run(root, 'tools-doctor').status, 1);
  assert.deepEqual(snapshot(root), before);
  fs.writeFileSync(ignore, '# project\n');
  const result = run(root, 'tools-doctor');
  assert.equal(result.status, 0, result.text);
  assert.match(result.text, /已跟踪文件.*old.txt/);
  assert.deepEqual(fs.readFileSync(path.join(root, '.git/index')), index);
  if (linked) assert.equal(fs.readlinkSync(path.join(root, backupRoot, 'one/local')), 'custom');
  for (const [sample, status] of [['temp/skills-hub/backups/a', 0], ['temp/other', 1], ['.agents/skills/a', 1], ['.agents/skills-hub/dev/note', 1]]) {
    assert.equal(git('check-ignore', '-v', '--no-index', sample).status, status);
  }
});
