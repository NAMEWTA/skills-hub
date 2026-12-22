import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { applyScope, initGit, inspectGit } from '../skills/home/home-setup/scripts/git.mjs';
import { inspectRegistry } from '../skills/home/home-setup/scripts/registry.mjs';
import { refreshBranches } from '../skills/home/home-setup/scripts/refresh-branches.mjs';

const installer = fileURLToPath(new URL('../install.mjs', import.meta.url));
const gitTool = fileURLToPath(new URL('../skills/home/home-setup/scripts/git.mjs', import.meta.url));
const topic = '2026-11-26-portable';

function fixture(t) {
  const root = fs.realpathSync.native(fs.mkdtempSync(path.join(os.tmpdir(), 'home-portable-')));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  return root;
}

function run(cwd, executable, args, status = 0, environment = {}) {
  const result = spawnSync(executable, args, { cwd, env: { ...process.env, ...environment }, encoding: 'utf8', timeout: 90_000 });
  assert.ifError(result.error);
  assert.equal(result.status, status, `${args.join(' ')}\n${result.stdout}\n${result.stderr}`);
  return result.stdout;
}

const git = (cwd, ...args) => run(cwd, 'git', args).trim();
const tool = (home, script, args, status = 0, env) => JSON.parse(run(home, process.execPath, [path.join(home, '.agents/skills', script), ...args], status, env));
const homeGit = (home, ...args) => tool(home, 'home-setup/scripts/git.mjs', args);

function write(root, relative, content) {
  const filename = path.join(root, relative);
  fs.mkdirSync(path.dirname(filename), { recursive: true });
  fs.writeFileSync(filename, content);
  return filename;
}

function project(root, name) {
  const cwd = path.join(root, name);
  fs.mkdirSync(cwd);
  git(cwd, 'init', '-b', 'stable');
  write(cwd, 'project.md', `# ${name}\n`);
  git(cwd, 'add', 'project.md');
  git(cwd, '-c', 'user.name=Fixture', '-c', 'user.email=fixture@example.invalid', 'commit', '-m', 'fixture');
  return cwd;
}

test('git initialization preserves custom rules, embedded worktrees and a deliberately empty outer index', t => {
  const home = fixture(t);
  const originalRules = '# 用户规则\r\n/.agents/skills-hub/home/private.md\r\n';
  write(home, '.gitignore', originalRules);
  write(home, 'AGENTS.md', '# Home\n');
  write(home, '.agents/skills-hub/home/notes/plan.md', '# 已核实的计划\n');
  write(home, '.agents/skills-hub/home/private.md', '# 本机手记\n');
  write(home, '.agents/skills-hub/ops/projects/example/env.md', '# 应忽略的本机文件\n');
  write(home, '.agents/skills-hub/ops/projects/example/notes.md', '# 应跟踪的正式文档\n');
  write(home, '.agents/skills/example/assets/illustration.png', 'runtime asset');
  write(home, '.agents/skills-hub/home/capture.png', 'raw capture');
  write(home, '.agents/skills-hub/dev/worktree/feature/private.md', 'checkout only');
  write(home, 'temp/skills-hub/home/run.log', 'raw log');
  write(home, '.agents/skills-hub/home/local.json', '{}');
  const child = project(home, '未登记 项目');
  const worktree = path.join(home, '关联 工作树');
  git(child, 'worktree', 'add', '-b', 'alternate', worktree);
  const childIndex = fs.readFileSync(path.join(child, '.git/index'));
  const childHead = git(child, 'rev-parse', 'HEAD');
  const before = inspectGit(home);
  assert.equal(before.status, 'absent');
  assert.equal(fs.existsSync(path.join(home, '.git')), false);
  assert.throws(() => initGit(home, 'absent'), { code: 'STALE_IGNORE' });
  const initialized = initGit(home, before.ignoreRevision);
  assert.equal(initialized.status, 'ready');
  assert.equal(initialized.head, null);
  assert.deepEqual(initialized.tracked, []);
  assert.deepEqual(initialized.trackable, ['.agents/skills-hub/home/notes/plan.md', '.agents/skills-hub/ops/projects/example/notes.md', '.agents/skills/example/assets/illustration.png', '.gitignore', 'AGENTS.md']);
  assert.equal(initialized.ignoredFiles[0].path, '.agents/skills-hub/home/private.md');
  const rules = fs.readFileSync(path.join(home, '.gitignore'), 'utf8');
  assert.ok(rules.endsWith(originalRules));
  assert.deepEqual(initGit(home, initialized.ignoreRevision), initialized);
  assert.equal(fs.readFileSync(path.join(home, '.gitignore'), 'utf8'), rules);
  assert.equal(git(child, 'rev-parse', 'HEAD'), childHead);
  assert.deepEqual(fs.readFileSync(path.join(child, '.git/index')), childIndex);
  assert.equal(git(worktree, 'branch', '--show-current'), 'alternate');
});

test('ancestor and embedded Git roots are refused, while existing scope conflicts are reported without index or rule writes', t => {
  const root = fixture(t);
  const parent = project(root, 'ancestor');
  const nested = path.join(parent, 'home');
  fs.mkdirSync(nested);
  assert.equal(inspectGit(nested).status, 'ancestor');
  assert.throws(() => initGit(nested, 'absent'), { code: 'ANCESTOR_REPO' });
  assert.throws(() => applyScope(nested, 'absent'), { code: 'ANCESTOR_REPO' });
  assert.equal(fs.existsSync(path.join(nested, '.git')), false);
  const boundary = path.join(root, 'boundary');
  write(boundary, '.agents/skills-hub/home/notes.md', '# Home\n');
  project(path.join(boundary, '.agents/skills-hub/home'), 'subrepo');
  assert.throws(() => initGit(boundary, 'absent'), { code: 'HOME_BOUNDARY' });
  assert.throws(() => applyScope(boundary, 'absent'), { code: 'GIT_REQUIRED' });
  assert.equal(fs.existsSync(path.join(boundary, '.gitignore')), false);

  const home = path.join(root, 'scope');
  write(home, '.gitignore', '!/temp/\n!/temp/skills-hub/\n');
  write(home, 'temp/skills-hub/home/log.md', 'transient\n');
  const initialized = initGit(home, inspectGit(home).ignoreRevision);
  assert.equal(initialized.status, 'conflict');
  assert.deepEqual(initialized.exposed, ['temp/']);
  git(home, 'add', 'temp/skills-hub/home/log.md');
  const index = fs.readFileSync(path.join(home, '.git/index'));
  const ignore = fs.readFileSync(path.join(home, '.gitignore'));
  const checked = initGit(home, initialized.ignoreRevision);
  assert.deepEqual(checked.trackedOutside.map(item => item.path), ['temp/skills-hub/home/log.md']);
  assert.deepEqual(fs.readFileSync(path.join(home, '.git/index')), index);
  assert.deepEqual(fs.readFileSync(path.join(home, '.gitignore')), ignore);
});

test('apply-scope hides embedded projects in an existing Home with an empty index', t => {
  const home = fixture(t);
  git(home, 'init', '-b', 'existing-home');
  const originalRules = '# 用户规则\r\n/temp/\r\n';
  const ignoreFile = write(home, '.gitignore', originalRules);
  const registryPath = '.agents/skills-hub/home/repos.json';
  write(home, registryPath, '{"formatVersion":2,"repos":[]}\n');
  const projects = ['alpha', 'beta'].map(name => {
    const cwd = project(home, name);
    const indexFile = path.join(cwd, '.git/index');
    return { name, cwd, head: git(cwd, 'rev-parse', 'HEAD'), indexFile, index: fs.readFileSync(indexFile) };
  });
  write(projects[1].cwd, '.gitignore', '*\n');
  const before = inspectGit(home);
  assert.equal(before.ignoreState, 'unmanaged');
  const status = () => git(home, 'status', '--porcelain', '--untracked-files=normal').split('\n');
  const beforeStatus = status();
  for (const { name } of projects) {
    assert.ok(beforeStatus.includes(`?? ${name}/`));
    assert.ok(before.exposed.includes(`${name}/`));
  }
  assert.deepEqual(initGit(home, before.ignoreRevision), before);
  assert.equal(fs.readFileSync(ignoreFile, 'utf8'), originalRules);

  const applied = JSON.parse(run(home, process.execPath, [gitTool, 'apply-scope', '--home', '.', '--expect-ignore', before.ignoreRevision]));
  assert.equal(applied.status, 'ready');
  assert.equal(applied.ignoreState, 'managed');
  assert.deepEqual(applied.tracked, []);
  assert.deepEqual(applied.staged, []);
  assert.equal(applied.head, null);
  assert.ok(applied.trackable.includes(registryPath));
  assert.deepEqual(status(), ['?? .agents/', '?? .gitignore']);
  assert.equal(git(home, 'symbolic-ref', '--short', 'HEAD'), 'existing-home');
  for (const { cwd, head, indexFile, index } of projects) {
    assert.equal(git(cwd, 'rev-parse', 'HEAD'), head);
    assert.deepEqual(fs.readFileSync(indexFile), index);
  }
  const rules = fs.readFileSync(ignoreFile, 'utf8');
  assert.ok(rules.endsWith(originalRules));
  assert.throws(() => applyScope(home, before.ignoreRevision), { code: 'STALE_IGNORE' });
  assert.deepEqual(applyScope(home, applied.ignoreRevision), applied);
  assert.equal(fs.readFileSync(ignoreFile, 'utf8'), rules);
});

test('apply-scope reports custom rule and index conflicts in an existing Home', t => {
  const home = fixture(t);
  git(home, 'init', '-b', 'main');
  const ignoreFile = write(home, '.gitignore', '!/visible-project/\n');
  project(home, 'visible-project');
  project(home, 'staged-project');
  git(home, '-c', 'advice.addEmbeddedRepo=false', 'add', '--', 'staged-project');
  const indexFile = path.join(home, '.git/index');
  const index = fs.readFileSync(indexFile);
  const before = inspectGit(home);
  const applied = JSON.parse(run(home, process.execPath, [gitTool, 'apply-scope', '--home', '.', '--expect-ignore', before.ignoreRevision], 1));

  assert.equal(applied.status, 'conflict');
  assert.deepEqual(applied.exposed, ['visible-project/']);
  assert.equal(applied.exposedRules[0].rule, '!/visible-project/');
  assert.deepEqual(applied.trackedOutside, [{ mode: '160000', path: 'staged-project' }]);
  assert.ok(fs.readFileSync(ignoreFile, 'utf8').endsWith('!/visible-project/\n'));
  assert.deepEqual(fs.readFileSync(indexFile), index);
  assert.deepEqual(applyScope(home, applied.ignoreRevision), applied);
});

test('an init failure after writing ignore rules can be retried from the actual persisted revision', t => {
  const home = fixture(t);
  const failure = spawnSync(process.execPath, [gitTool, 'init', '--home', home, '--expect-ignore', 'absent'], {
    encoding: 'utf8', env: { ...process.env, GIT_DEFAULT_HASH: 'unsupported-fixture-hash' },
  });
  assert.ifError(failure.error);
  assert.equal(failure.status, 2, failure.stderr);
  assert.match(JSON.parse(failure.stderr).message, /忽略规则已落盘/u);
  const partial = inspectGit(home);
  assert.equal(partial.status, 'absent');
  assert.equal(partial.ignoreState, 'managed');
  const result = initGit(home, partial.ignoreRevision);
  assert.equal(result.status, 'ready');
  assert.equal(result.ignoreRevision, partial.ignoreRevision);
  assert.deepEqual(result.staged, []);
});

test('a clean Home clone directly reads all three record types and restores registered projects without installation', t => {
  const root = fixture(t);
  const old = path.join(root, 'old');
  const upstream = project(root, '远端 仓库');
  const remote = pathToFileURL(upstream).href;
  git(upstream, 'switch', '-c', 'dev/work');
  write(upstream, 'dev.md', '# dev branch\n');
  git(upstream, 'add', '--', 'dev.md');
  git(upstream, '-c', 'user.name=Fixture', '-c', 'user.email=fixture@example.invalid', 'commit', '-m', 'dev content');
  git(upstream, 'switch', 'stable');
  git(upstream, 'tag', 'dev/work'); // A branch with the same name must win, not this tag at stable.
  git(upstream, 'tag', 'tag-only');
  const missingRemote = pathToFileURL(path.join(root, 'missing')).href;
  write(old, 'AGENTS.md', '# Home\n');
  run(old, process.execPath, [installer, 'install', '--domain', 'home']);
  for (const folder of ['.agents/skills', '.claude/skills']) {
    assert.deepEqual(fs.readdirSync(path.join(old, folder)).filter(name => name.endsWith('-doctor')), []);
  }
  assert.equal(fs.existsSync(path.join(old, '.git')), false);
  assert.equal(homeGit(old, 'inspect', '--home', '.').status, 'absent');
  const registry = { formatVersion: 2, repos: [
    { id: 'offline', purpose: '不可达远端', localPath: './offline', primaryRemote: 'origin', remotes: [{ name: 'origin', urls: [missingRemote], pushUrls: [] }], intent: 'work' },
    { id: 'collision', purpose: '目标占用', localPath: './collision', primaryRemote: 'origin', remotes: [{ name: 'origin', urls: [remote], pushUrls: [] }], intent: 'work' },
    { id: 'missing-branch', purpose: '主远端缺分支', localPath: './missing-branch', activeBranch: 'gone', primaryRemote: 'origin', remotes: [{ name: 'origin', urls: [remote], pushUrls: [] }], intent: 'work' },
    { id: 'tag-only', purpose: '远端只有同名标签', localPath: './tag-only', activeBranch: 'tag-only', primaryRemote: 'origin', remotes: [{ name: 'origin', urls: [remote], pushUrls: [] }], intent: 'work' },
    { id: 'no-branch', purpose: '已知不可恢复分支', localPath: './no-branch', activeBranch: null, primaryRemote: 'origin', remotes: [{ name: 'origin', urls: [remote], pushUrls: [] }], intent: 'work' },
    { id: 'alpha', purpose: '内嵌项目', localPath: './项目 甲', activeBranch: 'dev/work', primaryRemote: 'central', remotes: [{ name: 'central', urls: [remote, 'https://example.invalid/backup'], pushUrls: ['ssh://git@example.invalid/alpha'] }, { name: 'mirror', urls: ['https://example.invalid/mirror'], pushUrls: [] }], intent: 'work' },
    { id: 'beta', purpose: '平级项目', localPath: '../项目 乙', primaryRemote: 'origin', remotes: [{ name: 'origin', urls: [remote], pushUrls: [] }], intent: 'reference' },
    { id: 'local', purpose: '旧机本地项目', localPath: './local-only', primaryRemote: null, remotes: [], intent: 'work' },
  ] };
  write(old, '.agents/skills-hub/home/repos.json', JSON.stringify(registry));
  write(old, '.agents/skills-hub/home/local.json', JSON.stringify({ formatVersion: 1, paths: { alpha: './old-only' } }));
  write(old, 'temp/skills-hub/home/original.log', '旧机原件不得进入新克隆');
  write(old, '.agents/skills-hub/dev/notes/rules.md', '# 跨领域正式资料\n');
  const history = write(old, 'temp/skills-hub/home/event.md', '---\nevent_key: "fixture:event"\nscope: "home"\nsources: ["fixture:old-run"]\noccurred_at: "2026-11-26T00:00:00Z"\nstatus: "verified"\n---\n# 接口回顾\n\n选择稳定分支以减少部署变动，验证了三条读取路径，写入路径未覆盖。\n');
  tool(old, 'home-history/scripts/history.mjs', ['record', '--home', '.', '--input', history]);
  const knowledge = write(old, 'temp/skills-hub/home/knowledge.md', '---\nscope: "home"\nsources: ["fixture:old-run"]\nstatus: "active"\n---\n# 验收约定\n\n发布前必须核查写入路径，因为上次仅覆盖三条读取路径。\n');
  tool(old, 'home-knowledge/scripts/knowledge.mjs', ['put', '--home', '.', '--path', 'notes/acceptance.md', '--input', knowledge, '--expect', 'missing']);
  const taskInput = write(old, 'temp/skills-hub/home/task.md', '# 下一项验收\n\n在稳定分支运行写入测试，观察记录能否重新读取。\n');
  const reportInput = write(old, 'temp/skills-hub/home/report.md', '# 结果\n\n三条读取通过，待核对写入。接续者应使用空白数据先试一次。\n');
  const task = (command, ...args) => tool(old, 'home-tasks/scripts/tasks.mjs', [command, '--home', '.', '--topic', topic, ...args]);
  task('init', '--title', '写入验收', '--input', taskInput);
  task('task', '--repos', 'alpha', '--input', taskInput);
  task('reserve', '--task', 'task_01.md', '--repo', 'alpha', '--evidence', '隔离测试准备投递');
  task('report', '--task', 'task_01.md', '--repo', 'alpha', '--kind', 'progress', '--input', reportInput);

  const init = homeGit(old, 'init', '--home', '.', '--expect-ignore', homeGit(old, 'inspect', '--home', '.').ignoreRevision);
  assert.equal(init.status, 'ready');
  assert.deepEqual(init.missingSkills, []);
  git(old, 'add', '--', '.gitignore', 'AGENTS.md', '.agents');
  git(old, '-c', 'user.name=Fixture', '-c', 'user.email=fixture@example.invalid', 'commit', '-m', 'portable home');
  const home = path.join(root, '新机 Home');
  git(root, 'clone', '--no-local', old, home);
  assert.equal(fs.existsSync(path.join(home, 'temp')), false);
  assert.equal(fs.existsSync(path.join(home, '.agents/skills-hub/home/local.json')), false);
  assert.equal(fs.existsSync(path.join(home, '.claude')), false);
  assert.equal(fs.existsSync(path.join(home, '.agents/skills-hub/dev/notes/rules.md')), true);
  const search = (kind, script, text) => tool(home, `home-${kind}/scripts/${script}.mjs`, ['query', '--home', '.', '--text', text]);
  const event = search('history', 'history', '接口回顾').entries[0];
  const note = search('knowledge', 'knowledge', '验收约定').entries[0];
  const reports = tool(home, 'home-tasks/scripts/tasks.mjs', ['show', '--home', '.', '--topic', topic]);
  const read = relative => fs.readFileSync(path.join(home, '.agents/skills-hub/home', relative), 'utf8');
  assert.match(read(event.path), /减少部署变动.*写入路径未覆盖/u);
  assert.match(read(note.path), /发布前必须核查写入路径/u);
  assert.equal(reports.messages[0].reports[0].name, 'report_01.md');
  assert.match(read(`coordination/${topic}/task_01.md`), /运行写入测试/u);
  assert.match(read(`coordination/${topic}/report_01.md`), /使用空白数据先试一次/u);

  write(home, 'collision/occupied.txt', '已有数据');
  const restore = (...args) => tool(home, 'home-setup/scripts/restore.mjs', ['--home', '.', ...args], 1);
  const planned = restore().projects.find(entry => entry.id === 'alpha');
  assert.equal(planned.status, 'planned');
  assert.equal(planned.requestedBranch, 'dev/work');
  assert.equal(fs.existsSync(path.join(home, '项目 甲')), false);
  const applied = restore('--apply');
  assert.deepEqual(applied.projects.map(({ id, status }) => [id, status]), [['offline', 'blocked'], ['collision', 'blocked'], ['missing-branch', 'blocked'], ['tag-only', 'blocked'], ['no-branch', 'blocked'], ['alpha', 'cloned'], ['beta', 'cloned'], ['local', 'blocked']]);
  assert.equal(applied.projects.find(entry => entry.id === 'offline').code, 'CLONE_FAILED');
  for (const [id, code] of [['missing-branch', 'REMOTE_BRANCH_MISSING'], ['tag-only', 'REMOTE_BRANCH_MISSING'], ['no-branch', 'NO_RECORDED_BRANCH']]) {
    assert.equal(applied.projects.find(entry => entry.id === id).code, code);
    assert.equal(fs.existsSync(path.join(home, id)), false);
  }
  const alpha = path.join(home, '项目 甲');
  assert.equal(git(alpha, 'branch', '--show-current'), 'dev/work');
  assert.equal(git(alpha, 'rev-parse', 'HEAD'), git(upstream, 'rev-parse', 'refs/heads/dev/work'));
  assert.equal(git(alpha, 'rev-parse', '--symbolic-full-name', '@{upstream}'), 'refs/remotes/central/dev/work');
  assert.equal(applied.projects.find(entry => entry.id === 'alpha').branchMatches, true);
  assert.equal(git(path.join(root, '项目 乙'), 'branch', '--show-current'), 'stable');
  assert.equal(git(alpha, 'config', '--get-all', 'remote.central.url'), `${remote}\nhttps://example.invalid/backup`);
  assert.equal(git(alpha, 'config', '--get', 'remote.central.pushurl'), 'ssh://git@example.invalid/alpha');
  assert.equal(git(alpha, 'config', '--get', 'remote.mirror.url'), 'https://example.invalid/mirror');
  git(alpha, 'switch', 'stable');
  write(alpha, 'project.md', '# 未提交工作\n');
  git(alpha, 'add', 'project.md');
  const index = fs.readFileSync(path.join(alpha, '.git/index'));
  const reused = tool(home, 'home-setup/scripts/restore.mjs', ['--home', '.', '--repo', 'alpha', '--apply']).projects[0];
  assert.equal(reused.status, 'reused');
  assert.equal(reused.branch, 'stable');
  assert.equal(reused.branchMatches, false);
  assert.equal(reused.dirty, true);
  assert.deepEqual(fs.readFileSync(path.join(alpha, '.git/index')), index);
  assert.equal(git(home, 'status', '--short'), '');
  assert.equal(fs.readFileSync(path.join(home, 'collision/occupied.txt'), 'utf8'), '已有数据');
  assert.deepEqual(JSON.parse(fs.readFileSync(path.join(home, '.agents/skills-hub/home/repos.json'), 'utf8')), registry);
});

test('Home Git tracks a single project JSON that resumes the Git interval and hydrates the website after cloning', t => {
  const root = fixture(t);
  const old = path.join(root, 'old');
  const upstream = project(root, 'source');
  const remote = pathToFileURL(upstream).href;
  const filename = '.agents/skills-hub/home/website/changelogs/alpha.json';
  const fixtureLock = '.agents/skills-hub/home/website/changelogs/.alpha.lock';
  const fixtureTemp = '.agents/skills-hub/home/website/changelogs/.alpha-fixture.tmp';
  write(old, 'AGENTS.md', '# Home\n');
  const installed = run(old, process.execPath, [installer, 'install', '--domain', 'home']);
  git(old, 'clone', '-q', remote, 'alpha');
  write(old, '.agents/skills-hub/home/repos.json', JSON.stringify({ formatVersion: 2, repos: [{
    id: 'alpha', localPath: './alpha', primaryRemote: 'origin', intent: 'reference', purpose: 'Fixture',
    remotes: [{ name: 'origin', urls: [remote], pushUrls: [] }],
  }] }));
  const changelog = 'home-project-changelog/scripts/changelog.mjs';
  function capture(home, selection = []) {
    const route = tool(home, 'home-route/scripts/route.mjs', ['--home', '.', '--repo', 'alpha', '--branch-only']);
    const location = write(home, 'temp/skills-hub/home/route.json', JSON.stringify(route));
    const frozen = tool(home, changelog, ['freeze', '--home', '.', '--route', location, ...selection]);
    const frozenFile = write(home, 'temp/skills-hub/home/frozen.json', JSON.stringify(frozen));
    const plan = tool(home, changelog, ['snapshot', '--home', '.', '--frozen', frozenFile]);
    const file = write(home, 'temp/skills-hub/home/snapshot.json', JSON.stringify(plan));
    return { plan, file };
  }
  const selection = write(old, 'temp/skills-hub/home/selection.json', '{"mode":"baseline"}');
  const { plan: first, file: firstFile } = capture(old, ['--selection', selection]);
  assert.equal(tool(old, changelog, ['apply', '--home', '.', '--snapshot', firstFile]).status, 'saved');
  const sourceDocument = fs.readFileSync(path.join(old, filename), 'utf8');
  const alias = path.join(old, '.claude/skills', changelog);
  if (process.platform !== 'win32' || !/skip\S*\s+.*home-project-changelog/u.test(installed)) {
    assert.equal(run(old, process.execPath, [alias, 'show', '--home', '.', '--repo', 'alpha']), sourceDocument);
  } else t.diagnostic('Windows EPERM limited this installation to the canonical entry.');
  write(old, fixtureLock, 'interrupted fixture');
  write(old, fixtureTemp, 'temporary fixture');
  const initialized = homeGit(old, 'init', '--home', '.', '--expect-ignore', homeGit(old, 'inspect', '--home', '.').ignoreRevision);
  assert.equal(initialized.status, 'ready');
  assert.deepEqual(initialized.missingSkills, []);
  assert.deepEqual(initialized.trackable.filter(relative => relative.startsWith('.agents/skills-hub/home/website/')), [filename]);
  assert.deepEqual(git(old, 'check-ignore', '--', fixtureLock, fixtureTemp).split(/\r?\n/u), [fixtureLock, fixtureTemp]);
  fs.appendFileSync(path.join(old, '.gitignore'), `\n/${filename}\n`);
  const ignored = homeGit(old, 'inspect', '--home', '.').ignoredFiles.find(item => item.path === filename);
  assert.equal(ignored.tracked, false);
  fs.writeFileSync(path.join(old, '.gitignore'), fs.readFileSync(path.join(old, '.gitignore'), 'utf8').replace(`\n/${filename}\n`, ''));
  git(old, 'add', '--', 'AGENTS.md', '.gitignore', '.agents');
  git(old, '-c', 'user.name=Fixture', '-c', 'user.email=fixture@example.invalid', 'commit', '-m', 'save Home');
  const home = path.join(root, 'new Home');
  git(root, 'clone', '-q', old, home);
  for (const excluded of [fixtureTemp, fixtureLock, 'alpha', 'temp']) assert.ok(!fs.existsSync(path.join(home, excluded)), excluded);
  const show = run(home, process.execPath, [path.join(home, '.agents/skills', changelog), 'show', '--home', '.', '--repo', 'alpha']);
  assert.equal(show, fs.readFileSync(path.join(home, filename), 'utf8'));
  assert.equal(show.replaceAll('\r\n', '\n'), sourceDocument.replaceAll('\r\n', '\n'));
  const website = '.agents/skills-hub/home/website';
  assert.deepEqual(fs.readdirSync(path.join(home, website)), ['changelogs']);
  const initializedSite = tool(home, 'home-website/scripts/init.mjs', ['--home', '.', '--title', '克隆后的 Home']);
  assert.equal(initializedSite.status,'initialized');
  assert.equal(JSON.parse(fs.readFileSync(path.join(home, website, 'site.config.json'))).title,'克隆后的 Home');
  assert.equal(fs.readFileSync(path.join(home, filename),'utf8'),show);
  const sources = JSON.parse(run(home,process.execPath,[path.join(home,website,'scripts/site.mjs'),'sources']));
  assert.deepEqual(sources.eligible,[{id:'alpha',source:filename,status:'saved'}]);
  write(upstream, 'new.txt', 'new\n');
  git(upstream, 'add', 'new.txt');
  git(upstream, '-c', 'user.name=Fixture', '-c', 'user.email=fixture@example.invalid', 'commit', '-m', 'new content');
  git(home, 'clone', '-q', remote, 'alpha');
  const { plan: next, file: nextFile } = capture(home);
  assert.equal(next.record.from.commit, first.record.to.commit);
  assert.deepEqual(next.commits, [git(upstream, 'rev-parse', 'HEAD')]);
  const batch = tool(home, changelog, ['evidence', '--snapshot', nextFile]);
  const input = write(home, 'temp/skills-hub/home/candidate.json', JSON.stringify({
    repoId: 'alpha', rangeId: next.record.rangeId, batches: [batch.evidence.map(item => item.commit)],
    entries: [{ category: '维护', text: '补充新文档。', commits: next.commits }],
  }));
  assert.equal(tool(home, changelog, ['apply', '--home', '.', '--snapshot', nextFile, '--candidate', input]).status, 'saved');
  const updated = fs.readFileSync(path.join(home, filename), 'utf8');
  const projectLog = JSON.parse(updated);
  assert.equal(projectLog.ranges.length, 2);
  assert.deepEqual(projectLog.ranges[0],JSON.parse(show).ranges[0]);
  assert.equal(projectLog.ranges[1].ledger.tasks[0].text, '补充新文档。');
  assert.equal(projectLog.lastSuccessfulRangeId, next.record.rangeId);
});

test('branch refresh uses the registered worktree, never writes on preview or no-op and protects failed observations', t => {
  const root = fixture(t);
  const home = path.join(root, 'home');
  fs.mkdirSync(home);
  git(home, 'init', '-b', 'home');
  run(home, process.execPath, [installer, 'install', '--skill', 'home-setup', 'home-route']);
  const source = pathToFileURL(project(root, 'primary upstream')).href;
  const main = project(home, 'main');
  git(main, 'remote', 'add', 'origin', source);
  const worktree = path.join(home, '当前 工作树');
  git(main, 'worktree', 'add', '-b', 'dev/current', worktree);
  git(main, 'tag', 'dev/current');
  const detached = project(home, 'detached');
  git(detached, 'switch', '--detach');
  const unborn = path.join(home, 'unborn');
  fs.mkdirSync(unborn);
  git(unborn, 'init', '-b', 'not-yet');
  const definition = (id, activeBranch, remotes = []) => ({ id, activeBranch, purpose: id, localPath: `./${id}`, intent: 'work', remotes, primaryRemote: remotes.length ? 'origin' : null });
  const origin = [{ name: 'origin', urls: [source], pushUrls: [] }];
  const registry = { formatVersion: 2, repos: [definition('main', 'stable', origin), definition('detached', 'stable'), definition('unborn', 'stable'), definition('lost', 'preserve', origin), { ...definition('wrong', 'preserve', origin), localPath: './detached' }] };
  const filename = write(home, '.agents/skills-hub/home/repos.json', JSON.stringify(registry));
  const local = write(home, '.agents/skills-hub/home/local.json', JSON.stringify({ formatVersion: 1, paths: { main: './当前 工作树' } }));
  const map = write(home, '.agents/skills-hub/home/repos.md', '# 不修改\n');
  const original = fs.readFileSync(filename, 'utf8');
  const localText = fs.readFileSync(local, 'utf8');
  const refresh = (status, ...args) => tool(home, 'home-setup/scripts/refresh-branches.mjs', ['--home', '.', ...args], status);
  const start = refresh(1);
  assert.equal(start.status, 'partial');
  assert.deepEqual(start.files, []);
  assert.deepEqual(start.projects.map(p => [p.status, p.activeBranch, p.checkoutState]), [['changed', 'dev/current', 'branch'], ['changed', null, 'detached'], ['changed', null, 'unborn'], ['blocked', undefined, undefined], ['blocked', undefined, undefined]]);
  assert.equal(start.projects[0].pathSource, 'local-path-override');
  assert.equal(start.projects[0].isLinkedWorktree, true);
  assert.equal(start.projects[0].primaryBranchCached, false);
  assert.equal(start.projects[4].code, 'IDENTITY_CONFLICT');
  assert.equal(fs.readFileSync(filename, 'utf8'), original);
  const saved = refresh(1, '--write', '--expect', start.registryRevision);
  assert.equal(saved.files.length, 1);
  assert.deepEqual(inspectRegistry(home).registry.repos.map(repo => repo.activeBranch), ['dev/current', null, null, 'preserve', 'preserve']);
  assert.deepEqual(inspectRegistry(home).registry.repos.map(({ activeBranch, ...rest }) => rest), registry.repos.map(({ activeBranch, ...rest }) => rest));
  assert.throws(() => refreshBranches(home, { write: true, expectedRevision: start.registryRevision }), { code: 'STALE_WRITE' });
  const mtime = fs.statSync(filename).mtimeMs;
  const repeated = refresh(0, '--repo', 'main', '--write', '--expect', saved.registryRevision);
  assert.equal(repeated.status, 'unchanged');
  assert.deepEqual(repeated.files, []);
  assert.equal(fs.statSync(filename).mtimeMs, mtime);
  assert.equal(fs.readFileSync(local, 'utf8'), localText);
  assert.equal(fs.readFileSync(map, 'utf8'), '# 不修改\n');
  assert.equal(git(main, 'branch', '--show-current'), 'stable');
  assert.equal(git(worktree, 'branch', '--show-current'), 'dev/current');
});

test('v1 restores without rewriting the registry, and a cross-identity rewrite is rejected before clone', t => {
  const root = fixture(t);
  const home = path.join(root, 'home');
  fs.mkdirSync(home);
  run(home, process.execPath, [installer, 'install', '--skill', 'home-setup', 'home-route']);
  const remote = pathToFileURL(project(root, 'legacy remote')).href;
  const changed = 'https://source.example.invalid/project.git';
  const contents = JSON.stringify({ formatVersion: 1, repos: [
    { id: 'legacy', purpose: '旧登记', localPath: 'legacy', remote, intent: 'work' },
    { id: 'rewritten', purpose: '错向地址', localPath: './rewritten', remote: changed, intent: 'work' },
  ] });
  const registry = write(home, '.agents/skills-hub/home/repos.json', contents);
  homeGit(home, 'init', '--home', '.', '--expect-ignore', homeGit(home, 'inspect', '--home', '.').ignoreRevision);
  git(home, 'config', 'url.https://another.example.invalid/project.git.insteadOf', changed);
  const applied = tool(home, 'home-setup/scripts/restore.mjs', ['--home', '.', '--apply'], 1);
  assert.deepEqual(applied.projects.map(({ id, status, code }) => [id, status, code]), [['legacy', 'cloned', undefined], ['rewritten', 'blocked', 'IDENTITY_CONFLICT']]);
  assert.equal(fs.existsSync(path.join(home, 'rewritten')), false);
  assert.equal(git(path.join(home, 'legacy'), 'remote'), 'origin');
  const selected = tool(home, 'home-setup/scripts/restore.mjs', ['--home', '.', '--repo', 'legacy', '--apply']);
  assert.equal(selected.projects[0].status, 'reused');
  assert.equal(selected.projects.length, 1);
  assert.equal(fs.readFileSync(registry, 'utf8'), contents);
  assert.throws(() => refreshBranches(home), { code: 'MIGRATION_REQUIRED' });
});
