import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { command, isolatedGitEnvironment, temporary, write } from './helpers.mjs';
import { routeRepo, selectRepos } from '../skills/home/home-route/scripts/route.mjs';
import { apply, evidence, freeze, reopen, revise, snapshot } from '../skills/home/home-project-changelog/scripts/changelog.mjs';
import { openStore } from '../skills/home/home-project-changelog/scripts/storage.mjs';

const cli = fileURLToPath(new URL('../skills/home/home-project-changelog/scripts/changelog.mjs', import.meta.url));
const projectPath = (home, id) => path.join(home, '.agents/skills-hub/home/website/changelogs', id + '.json');
const oldPath = home => path.join(home, '.agents/skills-hub/home/changelogs');

function fixture(t) {
  const root = temporary(t, 'home-changelog-');
  const home = path.join(root, 'Home 项目');
  fs.mkdirSync(home);
  const env = isolatedGitEnvironment(path.join(root, 'git-config'));
  const git = (cwd, args, { status = 0, ...additionalEnv } = {}) => {
    const result = command('git', ['-C', cwd, ...args], { env: { ...env, ...additionalEnv } });
    assert.equal(result.status, status, result.stderr || result.stdout);
    return result.stdout.trim();
  };
  function init(id, extra = []) {
    const checkout = path.join(root, id);
    git(root, ['init', '-q', '-b', 'local', ...extra, checkout]);
    configure(checkout);
    return checkout;
  }
  function configure(checkout) {
    git(checkout, ['config', 'user.name', 'Fixture']);
    git(checkout, ['config', 'user.email', 'fixture@example.invalid']);
    git(checkout, ['config', 'core.autocrlf', 'false']);
  }
  function commit(checkout, files, subject = 'change', time = '2026-11-29T13:00:00+08:00') {
    for (const [name, contents] of Object.entries(files)) write(path.join(checkout, name), contents);
    git(checkout, ['add', '-A']);
    git(checkout, ['commit', '-qm', subject], { GIT_AUTHOR_DATE: time, GIT_COMMITTER_DATE: time });
    return git(checkout, ['rev-parse', 'HEAD']);
  }
  function registration(id, checkout, remotes = [], primaryRemote = null) {
    return { id, localPath: path.relative(home, checkout).replaceAll('\\', '/'), remotes, primaryRemote, intent: 'reference' };
  }
  const route = (id, checkout, ...args) => routeRepo(home, registration(id, checkout, ...args), { branchOnly: true });
  const readProject = id => JSON.parse(fs.readFileSync(projectPath(home, id)));
  return { root, home, git, init, configure, commit, route, registration, readProject };
}

function planned(home, route, selection) {
  return snapshot(home, freeze(home, route, selection));
}

function candidate(plan, entries) {
  const first = evidence(plan, { limit: 1 });
  const second = first.nextOffset === null ? null : evidence(plan, { offset: first.nextOffset, limit: plan.commits.length });
  const batches = [first, second].filter(Boolean).map(result => result.evidence.map(commit => commit.commit)).filter(batch => batch.length);
  return { repoId: plan.repoId, rangeId: plan.record.rangeId, batches, entries,
    ...(entries.length ? {} : { noSignificantChanges: true }) };
}

function finding(plan, text = '整理了项目中的已提交变更。', category = '维护') {
  return [{ category, text, commits: plan.commits, deliveredBy: plan.commits.at(-1) }];
}

test('starts at the root, continues two frozen increments, preserves edited bytes and produces no writes on repeat', t => {
  t.mock.timers.enable({ apis: ['Date'], now: new Date('2026-12-01T00:15:00+08:00') });
  const { home, init, commit, route, readProject, git } = fixture(t);
  const checkout = init('alpha');
  const root = commit(checkout, { 'guide.txt': 'one\n', 'defaults.txt': 'mode=local\n' }, 'init', '2025-01-01T20:03:04-04:00');
  let plan = planned(home, route('alpha', checkout), { timezone: 'Asia/Taipei' });
  assert.deepEqual(plan.commits, [root]);
  assert.deepEqual(plan.record.stats, { totalCommitCountAtHead: 1, rangeCommitCount: 1, linesAdded: 2, linesDeleted: 0,
    lineMetricScope: 'all-git-text-files', unavailable: {} });
  assert.equal(plan.record.kind, 'full-history');
  assert.equal(plan.record.to.committedAt, '2025-01-01T20:03:04-04:00');
  assert.equal(plan.record.firstCommitAt, plan.record.to.committedAt);
  assert.deepEqual(evidence(plan).evidence[0].parents, []);
  const initialEntries = [...finding(plan, '新增使用指南。'), ...finding(plan, '提供默认运行模式。', '功能')];
  assert.equal(apply(home, plan, candidate(plan, initialEntries)).status, 'saved');
  assert.equal(readProject('alpha').ranges[0].ledger.tasks.length, 2);
  const note = '人工备注及 [本地资料](./notes.md)。';
  const edited = readProject('alpha');
  edited.notes = [note];
  edited.ranges[0].ledger.tasks[0].text = '人工重写默认运行模式。';
  write(projectPath(home, 'alpha'), JSON.stringify(edited));

  const second = commit(checkout, { 'guide.txt': 'two\nthree\n' }, 'docs: extend');
  const frozen = freeze(home, route('alpha', checkout));
  const third = commit(checkout, { 'settings.txt': 'configured\n' }, 'feat: add settings');
  write(path.join(checkout, 'guide.txt'), 'unstaged\n');
  write(path.join(checkout, 'staged.txt'), 'index\n');
  git(checkout, ['add', 'staged.txt']);
  const gitBefore = [git(checkout, ['status', '--porcelain=v1']), git(checkout, ['write-tree']), git(checkout, ['rev-parse', 'HEAD'])];
  plan = snapshot(home, frozen);
  assert.deepEqual(plan.commits, [second]);
  assert.equal(plan.record.from.commit, root);
  assert.equal(plan.record.to.commit, second);
  assert.equal(plan.record.stats.linesAdded, 2);
  assert.equal(plan.record.stats.linesDeleted, 1);
  const secondCandidate = candidate(plan, finding(plan, '补充使用指南的配置步骤。'));
  assert.equal(apply(home, plan, secondCandidate).status, 'saved');
  assert.equal(apply(home, plan, secondCandidate).status, 'already-saved');

  t.mock.timers.setTime(Date.parse('2026-12-02T00:15:00+08:00'));
  const thirdPlan = planned(home, route('alpha', checkout));
  assert.deepEqual(thirdPlan.commits, [third]);
  assert.equal(thirdPlan.record.from.commit, second);
  assert.deepEqual(thirdPlan.record.displayDates, { from: '2026-12-01', to: '2026-12-02', timezone: 'Asia/Taipei' });
  apply(home, thirdPlan, candidate(thirdPlan, finding(thirdPlan, '提供项目设置。', '功能')));
  const project = readProject('alpha');
  const bytes = fs.readFileSync(projectPath(home, 'alpha'));
  assert.deepEqual(project.notes, [note]);
  assert.deepEqual(project.ranges.map(range => range.displayDates.from), ['2025-01-02', '2026-12-01', '2026-12-01']);
  assert.equal(project.ranges[0].ledger.tasks[0].text, '人工重写默认运行模式。');
  assert.equal(project.ranges[2].ledger.tasks[0].text, '提供项目设置。');
  assert.equal(project.lastSuccessfulRangeId, thirdPlan.record.rangeId);
  assert.equal(fs.existsSync(oldPath(home)), false);
  assert.deepEqual(fs.readdirSync(path.dirname(projectPath(home, 'alpha'))), ['alpha.json']);
  const shown = command(process.execPath, [cli, 'show', '--home', home, '--repo', 'alpha']);
  assert.equal(shown.status, 0, shown.stderr);
  assert.deepEqual(JSON.parse(shown.stdout), project);
  assert.equal(apply(home, plan, secondCandidate).status, 'already-saved');
  const noChanges = planned(home, route('alpha', checkout));
  assert.equal(noChanges.status, 'no-changes');
  assert.deepEqual(noChanges.stats, { totalCommitCountAtHead: 3, rangeCommitCount: 0, linesAdded: 0, linesDeleted: 0,
    lineMetricScope: 'all-git-text-files', unavailable: {} });
  assert.deepEqual(fs.readFileSync(projectPath(home, 'alpha')), bytes);
  assert.deepEqual([git(checkout, ['status', '--porcelain=v1']), git(checkout, ['write-tree']), git(checkout, ['rev-parse', 'HEAD'])], gitBefore);
  t.diagnostic(JSON.stringify({ source: 'refs/heads/local', nodes: [root, second, third],
    ranges: readProject('alpha').ranges.map(range => range.stats), repeat: noChanges.stats }));
});

test('validates initial tag and SHA, same-node tracking change and detached or unborn HEAD', t => {
  t.mock.timers.enable({ apis: ['Date'], now: new Date('2026-12-01T15:00:00+08:00') });
  const { home, init, commit, route, git, readProject } = fixture(t);
  const checkout = init('project');
  assert.throws(() => freeze(home, route('project', checkout)), { code: 'NO_COMMITS' });
  const base = commit(checkout, { 'a': 'a\n' });
  git(checkout, ['tag', '-a', 'start', '-m', 'start', base]);
  const head = commit(checkout, { 'b': 'b\n' });
  const explicit = planned(home, route('project', checkout), { mode: 'from', base: 'refs/tags/start', timezone: 'Asia/Taipei' });
  assert.deepEqual(explicit.commits, [head]);
  assert.equal(explicit.record.from.commit, base);
  apply(home, explicit, candidate(explicit, finding(explicit)));
  assert.equal(readProject('project').ranges[0].displayDates.from, '2026-11-29');
  git(checkout, ['branch', 'other', head]);
  const tracking = { kind: 'local-branch', ref: 'refs/heads/other' };
  assert.throws(() => planned(home, route('project', checkout), { tracking }), { code: 'TRACKING_CHANGED' });
  const change = planned(home, route('project', checkout), { tracking, changeReason: '明确跟踪另一分支。' });
  assert.equal(change.record.kind, 'rebaseline');
  apply(home, change);
  const records = readProject('project').ranges;
  assert.equal(records.length, 2);
  assert.equal(records[1].previousRangeId, records[0].rangeId);
  assert.equal(records[1].previousSourceIdentity, records[0].sourceIdentity);

  git(checkout, ['switch', '--detach', head]);
  assert.throws(() => freeze(home, route('detached', checkout)), { code: 'DETACHED_HEAD' });
  const same = planned(home, route('detached', checkout), { mode: 'from', base: head, tracking: { kind: 'revision', ref: head } });
  assert.equal(same.record.kind, 'baseline');
  assert.equal(same.record.initialization.base, head);
  assert.equal(same.record.stats.linesAdded, null);
  apply(home, same);
  assert.deepEqual(readProject('detached').ranges[0].ledger, { version: 1, commitMonths: {}, tasks: [] });
});

test('uses the oldest reachable root time and continues from a format v1 cursor without it', t => {
  t.mock.timers.enable({ apis: ['Date'], now: new Date('2026-12-01T10:00:00+08:00') });
  const { home, init, commit, route, git, readProject } = fixture(t);
  const checkout = init('multiple-roots');
  commit(checkout, { 'current.txt': 'current\n' }, 'current root', '2024-05-01T00:00:00Z');
  git(checkout, ['switch', '--orphan', 'archived']);
  const oldest = '2021-08-09T23:00:00Z';
  commit(checkout, { 'archived.txt': 'one\n' }, 'archived root', oldest);
  commit(checkout, { 'archived.txt': 'two\n' }, 'clock skew', '2020-08-09T23:00:00Z');
  git(checkout, ['switch', 'local']);
  git(checkout, ['merge', '--allow-unrelated-histories', '--no-ff', 'archived', '-m', 'merge roots']);
  const locate = () => route('multiple-roots', checkout);
  const plan = planned(home, locate(), { timezone: 'Asia/Taipei' });
  assert.equal(plan.record.firstCommitAt, oldest);
  apply(home, plan, candidate(plan, []));
  const legacy = readProject('multiple-roots');
  const [previous] = legacy.ranges;
  assert.equal(previous.displayDates.from, '2021-08-10');
  assert.equal(previous.stats.rangeCommitCount, 4);
  delete previous.firstCommitAt;
  previous.displayDates.from = null;
  delete previous.ledger;
  previous.legacy = { entries: [] };
  write(projectPath(home, 'multiple-roots'), JSON.stringify(legacy));
  const next = commit(checkout, { 'next.txt': 'next\n' });
  t.mock.timers.setTime(Date.parse('2026-12-03T10:00:00+08:00'));
  const delta = planned(home, locate());
  assert.deepEqual(delta.commits, [next]);
  assert.deepEqual(delta.record.displayDates, { from: '2026-12-01', to: '2026-12-03', timezone: 'Asia/Taipei' });
  assert.equal(apply(home, delta, candidate(delta, finding(delta))).status, 'saved');
});

test('counts merged DAG, root, same-title commits, renames, binary and SHA-256 objects', t => {
  const { home, init, commit, route, git, readProject } = fixture(t);
  const checkout = init('dag', ['--object-format=sha256']);
  const base = commit(checkout, { 'old name.txt': 'a\nb\nc\nd\n', 'shared.txt': 'base\n' });
  assert.equal(base.length, 64);
  apply(home, planned(home, route('dag', checkout), { mode: 'baseline' }));
  git(checkout, ['switch', '-c', 'early']);
  const early = commit(checkout, { 'early.txt': 'feature\n', 'shared.txt': 'early\n' }, 'same title', '2002-01-02T00:00:00+00:00');
  git(checkout, ['switch', 'local']);
  git(checkout, ['mv', 'old name.txt', '新 文件.txt']);
  const names = { 'shared.txt': 'local\n', 'blob.bin': Buffer.from([0, 1, 0, 2]) };
  if (process.platform !== 'win32') names['line\nbreak.txt'] = 'file with newline in name\n';
  const local = commit(checkout, names, 'same title');
  git(checkout, ['merge', '--no-ff', 'early', '-m', 'merge'], { status: 1 });
  const merged = commit(checkout, { 'shared.txt': 'resolved\n' }, 'resolve branch conflict');
  const plan = planned(home, route('dag', checkout));
  assert.deepEqual(new Set(plan.commits), new Set([early, local, merged]));
  assert.equal(plan.record.stats.totalCommitCountAtHead, 4);
  assert.equal(plan.record.stats.rangeCommitCount, 3);
  assert.equal(plan.record.stats.linesAdded, process.platform === 'win32' ? 2 : 3);
  assert.equal(plan.record.stats.linesDeleted, 1);
  const files = evidence(plan, { commit: local }).evidence[0].differences[0].files;
  assert.ok(files.some(file => file.status === 'R100' && file.from === 'old name.txt' && file.path === '新 文件.txt'));
  if (process.platform !== 'win32') assert.ok(files.some(file => file.path === 'line\nbreak.txt'));
  const merge = evidence(plan, { commit: merged, patch: true }).evidence[0];
  assert.deepEqual(merge.parents, [local, early]);
  assert.ok(merge.differences.every(diff => diff.patch.includes('+resolved')));
  apply(home, plan, candidate(plan, [
    { category: '功能', text: '合入独立的功能配置。', commits: [early] },
    { category: '修复', text: '统一两个分支采用的共享值。', commits: [merged] },
    { category: '重构', text: '调整文档文件名。', commits: [local] },
  ]));
  assert.equal(readProject('dag').ranges.at(-1).ledger.tasks.find(task => task.deliveredBy === local)?.category, '重构');
});

test('retains complete coverage for add and revert, and keeps cross-range links internal', t => {
  const { home, init, commit, route, git, readProject } = fixture(t);
  const checkout = init('reverts');
  commit(checkout, { 'readme.txt': 'initial\n' });
  apply(home, planned(home, route('reverts', checkout), { mode: 'baseline' }));
  const transient = commit(checkout, { 'flag.txt': 'transient\n' }, 'feat: transient flag');
  git(checkout, ['revert', '--no-edit', transient]);
  let plan = planned(home, route('reverts', checkout));
  assert.equal(plan.commits.length, 2);
  assert.equal(plan.record.stats.linesAdded, 0);
  assert.equal(plan.record.stats.linesDeleted, 0);
  apply(home, plan, candidate(plan, []));
  assert.deepEqual(readProject('reverts').ranges.at(-1).ledger.tasks, []);
  const feature = commit(checkout, { 'flag.txt': 'change\n' }, 'feat: opt-in setting');
  plan = planned(home, route('reverts', checkout));
  apply(home, plan, candidate(plan, [{ category: '功能', text: '新增配置开关。', commits: [feature] }]));
  git(checkout, ['revert', '--no-edit', feature]);
  plan = planned(home, route('reverts', checkout));
  const reversal = plan.commits[0];
  assert.match(evidence(plan, { commit: reversal }).evidence[0].message, new RegExp(feature));
  assert.equal(evidence(plan, { related: feature, patch: true }).evidence[0].commit, feature);
  apply(home, plan, candidate(plan, [{
    category: '修复', text: '撤回新增的配置开关。', markers: ['回退'], commits: [reversal], relatedCommits: [feature],
  }]));
  const [task] = readProject('reverts').ranges.at(-1).ledger.tasks;
  assert.deepEqual(task.markers, ['回退']);
  assert.deepEqual(task.relatedCommits, [feature]);
  assert.doesNotMatch(task.text, new RegExp(feature));
});

test('uses the actual selected history for squash merges and cherry-picks', t => {
  const { home, init, commit, route, git, readProject } = fixture(t);
  const checkout = init('integration');
  const base = commit(checkout, { 'content.txt': 'start\n' });
  apply(home, planned(home, route('integration', checkout), { mode: 'baseline' }));
  git(checkout, ['switch', '-c', 'feature']);
  const first = commit(checkout, { 'feature.txt': 'first\n' }, 'feature part');
  const second = commit(checkout, { 'feature.txt': 'first\nsecond\n' }, 'feature part');
  git(checkout, ['switch', '-c', 'fix', base]);
  const original = commit(checkout, { 'fix.txt': 'use configured value\n' }, 'fix: use configured value');
  git(checkout, ['switch', 'local']);
  git(checkout, ['merge', '--squash', 'feature']);
  const squash = commit(checkout, {}, 'squash feature');
  git(checkout, ['cherry-pick', original], { GIT_COMMITTER_DATE: '2026-12-01T12:00:00+08:00' });
  const cherry = git(checkout, ['rev-parse', 'HEAD']);
  const plan = planned(home, route('integration', checkout));
  assert.deepEqual(plan.commits, [squash, cherry]);
  assert.ok([first, second, original].every(commit => !plan.commits.includes(commit)));
  apply(home, plan, candidate(plan, [
    { category: '功能', text: '合入新功能的两部分行为。', commits: [squash] },
    { category: '修复', text: '恢复使用项目配置的取值。', commits: [cherry] },
  ]));
  assert.equal(readProject('integration').ranges.flatMap(range => range.ledger.tasks).length, 2);
});

test('rejects incomplete batches, foreign candidates, edited statistics and disallowed display evidence', t => {
  const { home, init, commit, route } = fixture(t);
  const checkout = init('alpha');
  const first = commit(checkout, { 'a': '1\n' });
  const second = commit(checkout, { 'b': '2\n' });
  const plan = planned(home, route('alpha', checkout));
  const valid = candidate(plan, finding(plan));
  assert.throws(() => apply(home, plan, { ...valid, batches: [[first]] }), { code: 'COVERAGE' });
  assert.throws(() => apply(home, plan, { ...valid, batches: [[first, second, 'f'.repeat(40)]] }), { code: 'COVERAGE' });
  assert.throws(() => apply(home, plan, { ...valid, repoId: 'other' }), { code: 'CANDIDATE' });
  assert.throws(() => apply(home, plan, { ...valid, entries: finding(plan, `更新日志 ${first}`) }), { code: 'DISPLAY' });
  assert.throws(() => apply(home, plan, { ...valid, entries: finding(plan, '修复[对应问题](https://example.invalid/issues/2)。') }), { code: 'DISPLAY' });
  assert.throws(() => apply(home, { ...plan, record: { ...plan.record, stats: { ...plan.record.stats, linesAdded: 99 } } }, valid), { code: 'SNAPSHOT' });
  assert.equal(fs.existsSync(oldPath(home)), false);
  assert.equal(fs.existsSync(projectPath(home, 'alpha')), false);
});

function remoteFixture(t) {
  const data = fixture(t);
  const { git, root, init, commit } = data;
  const seed = init('seed');
  git(seed, ['branch', '-m', 'development']);
  const bare = path.join(root, 'remote.git');
  git(root, ['init', '-q', '--bare', '-b', 'development', bare]);
  const url = pathToFileURL(bare).href;
  git(seed, ['remote', 'add', 'board', url]);
  const push = () => git(seed, ['push', '-q', 'board', 'development']);
  const remote = { name: 'board', urls: [url], pushUrls: [] };
  return { ...data, bare, seed, url, remote, push, initial: commit(seed, { 'seed.txt': 'root\n' }) };
}

test('tracks custom remote default rather than checkout, freezes an observed ref and revalidates live identity', t => {
  const { root, home, bare, seed, url, remote, push, initial, git, commit, route, configure, readProject } = remoteFixture(t);
  push();
  const checkout = path.join(root, 'client');
  git(root, ['clone', '-q', '--origin', 'board', url, checkout]);
  configure(checkout);
  const mirror = { name: 'origin', urls: ['https://example.invalid/mirror.git'], pushUrls: [] };
  git(checkout, ['remote', 'add', mirror.name, mirror.urls[0]]);
  const linked = path.join(root, '联动 worktree');
  git(checkout, ['worktree', 'add', '-q', '-b', 'local-review', linked]);
  const locate = () => route('client', linked, [remote, mirror], 'board');
  const first = planned(home, locate(), { mode: 'baseline' });
  assert.equal(first.frozen.binding.commonDir, fs.realpathSync.native(path.join(checkout, '.git')));
  assert.equal(first.record.tracking.ref, 'refs/heads/development');
  assert.equal(first.record.to.commit, initial);
  apply(home, first);
  const next = commit(seed, { 'seed.txt': 'change\nmore\n' });
  push();
  const frozen = freeze(home, locate());
  const later = commit(seed, { 'later.txt': 'later\n' });
  push();
  const plan = snapshot(home, frozen);
  assert.deepEqual(plan.commits, [next]);
  assert.equal(git(linked, ['branch', '--show-current']), 'local-review');
  assert.equal(git(linked, ['rev-parse', 'HEAD']), initial);
  assert.equal(git(linked, ['rev-parse', 'refs/remotes/board/development']), initial);
  apply(home, plan, candidate(plan, finding(plan)));
  git(checkout, ['fetch', '-q', 'board']);
  fs.renameSync(bare, path.join(root, 'offline.git'));
  assert.throws(() => freeze(home, locate()), { code: 'REMOTE_UNAVAILABLE' });
  assert.equal(readProject('client').ranges.at(-1).to.commit, next);
  const cached = planned(home, locate(), { offline: true });
  assert.deepEqual(cached.commits, [later]);
  assert.equal(cached.record.freshness, 'remote-cache');
  const saved = apply(home, cached, candidate(cached, finding(cached)));
  assert.equal(readProject('client').ranges.at(-1).freshness, 'remote-cache');
  assert.doesNotMatch(saved.record.sourceIdentity, /remote\.git|file:\/\//u);

  const stale = locate();
  git(checkout, ['remote', 'set-url', 'board', mirror.urls[0]]);
  assert.throws(() => freeze(home, stale), { code: 'IDENTITY' });
  assert.equal(readProject('client').ranges.at(-1).to.commit, later);
});

test('rejects incomplete shallow history, retains optional total as unknown, and detects a forced rewind', t => {
  const { root, home, bare, seed, url, remote, push, initial, git, commit, route, readProject } = remoteFixture(t);
  const boundary = commit(seed, { 'b': 'b\n' });
  push();
  const checkout = path.join(root, 'shallow');
  git(root, ['clone', '-q', '--depth=1', '--origin', 'board', url, checkout]);
  const locate = (id = 'shallow') => route(id, checkout, [remote], 'board');
  assert.throws(() => planned(home, locate()), { code: 'SHALLOW_HISTORY' });
  const baseline = planned(home, locate(), { mode: 'baseline' });
  assert.equal(baseline.record.to.commit, boundary);
  assert.equal(baseline.record.stats.totalCommitCountAtHead, null);
  apply(home, baseline);
  const head = commit(seed, { 'c': 'c\n' });
  push();
  const delta = planned(home, locate());
  assert.deepEqual(delta.commits, [head]);
  assert.equal(delta.record.stats.totalCommitCountAtHead, null);
  assert.equal(delta.record.stats.linesAdded, 1);
  apply(home, delta, candidate(delta, finding(delta)));
  const complete = planned(home, locate('complete'), { completeHistory: true });
  assert.deepEqual(complete.commits, [initial, boundary, head]);
  assert.equal(complete.record.stats.totalCommitCountAtHead, 3);
  git(bare, ['update-ref', 'refs/heads/development', initial]);
  assert.throws(() => planned(home, locate()), { code: 'DIVERGED' });
  assert.equal(readProject('shallow').ranges.at(-1).to.commit, head);
  const reset = planned(home, locate(), { rebaselineReason: '已核实并接受跟踪分支回退。' });
  assert.equal(reset.record.kind, 'rebaseline');
  apply(home, reset);
  assert.equal(readProject('shallow').ranges.at(-1).to.commit, initial);
});

test('disambiguates aliases with existing registry semantics and protects Home identity', t => {
  const { home, root, init, commit, route, registration } = fixture(t);
  const a = init('alpha');
  const b = init('beta');
  commit(a, { 'a': 'a\n' });
  commit(b, { 'b': 'b\n' });
  const alpha = { ...registration('alpha', a), aliases: ['same'], groups: ['pair'] };
  const beta = { ...registration('beta', b), aliases: ['same', 'alpha'], groups: ['pair'] };
  const registry = { repos: [alpha, beta] };
  assert.deepEqual(selectRepos(registry, 'alpha').map(item => item.id), ['alpha']);
  assert.deepEqual(selectRepos(registry, 'same').map(item => item.id), ['alpha', 'beta']);
  assert.deepEqual(selectRepos(registry, 'pair', { group: true }).map(item => item.id), ['alpha', 'beta']);
  assert.throws(() => snapshot(root, freeze(home, route('alpha', a))), { code: 'IDENTITY' });
});


test('revises one same-day range and preserves the cursor, notes and edited JSON', t => {
  t.mock.timers.enable({ apis: ['Date'], now: new Date('2026-12-01T10:00:00+08:00') });
  const { home, init, commit, route, readProject } = fixture(t);
  const checkout = init('alpha');
  const locate = () => route('alpha', checkout);
  commit(checkout, { a: 'root\n' });
  apply(home, planned(home, locate(), { mode: 'baseline', timezone: 'Asia/Taipei' }));
  const middleCommit = commit(checkout, { a: 'middle\n' });
  let plan = planned(home, locate());
  const middle = apply(home, plan, candidate(plan, finding(plan, 'Original range.'))).record;
  commit(checkout, { a: 'latest\n' });
  plan = planned(home, locate());
  const latest = apply(home, plan, candidate(plan, finding(plan, 'Latest range.'))).record;
  assert.deepEqual(middle.displayDates, latest.displayDates);

  const project = readProject('alpha');
  project.notes = ['Project note'];
  project.ranges[1].notes = ['Range note'];
  write(projectPath(home, 'alpha'), JSON.stringify(project));
  const historical = reopen(home, locate(), middle.rangeId);
  assert.deepEqual(historical.commits, [middleCommit]);
  const replacement = candidate(historical, finding(historical, 'Revised range.', '功能'));
  assert.equal(revise(home, historical, replacement).status, 'saved');
  const revised = readProject('alpha');
  assert.deepEqual(revised.notes, ['Project note']);
  assert.deepEqual(revised.ranges[1].notes, ['Range note']);
  assert.equal(revised.ranges[1].ledger.tasks[0].text, 'Revised range.');
  assert.deepEqual(revised.ranges[2], latest);
  assert.equal(revised.lastSuccessfulRangeId, latest.rangeId);
  const bytes = fs.readFileSync(projectPath(home, 'alpha'));
  assert.equal(revise(home, historical, replacement).status, 'already-saved');
  assert.deepEqual(fs.readFileSync(projectPath(home, 'alpha')), bytes);

  const stale = reopen(home, locate(), middle.rangeId);
  revised.ranges[1].ledger.tasks[0].text = 'Manually edited revision.';
  write(projectPath(home, 'alpha'), JSON.stringify(revised));
  assert.throws(() => revise(home, stale, replacement), { code: 'STALE_CANDIDATE' });
  assert.throws(() => revise(home, historical, replacement), { code: 'STALE_CANDIDATE' });
  const fresh = reopen(home, locate(), middle.rangeId);
  assert.equal(fresh.record.ledger.tasks[0].text, 'Manually edited revision.');
  assert.deepEqual(fresh.commits, [middleCommit]);
});

test('reopens migrated legacy evidence, upgrades to a ledger and keeps the current cursor', t => {
  const { home, init, commit, route, readProject } = fixture(t);
  const checkout = init('alpha');
  const locate = () => route('alpha', checkout);
  const root = commit(checkout, { a: 'first\n' });
  let plan = planned(home, locate(), { timezone: 'Asia/Taipei' });
  const first = apply(home, plan, candidate(plan, finding(plan))).record;
  commit(checkout, { a: 'second\n' });
  plan = planned(home, locate());
  const latest = apply(home, plan, candidate(plan, finding(plan))).record;
  const project = readProject('alpha');
  const legacy = project.ranges[0];
  delete legacy.ledger;
  delete legacy.firstCommitAt;
  legacy.displayDates.from = null;
  legacy.legacy = { entries: [{ category: '维护', text: 'Imported entry.', markers: [] }] };
  legacy.notes = ['Imported range note'];
  write(projectPath(home, 'alpha'), JSON.stringify(project));

  const historical = reopen(home, locate(), first.rangeId);
  assert.deepEqual(historical.commits, [root]);
  const result = revise(home, historical, candidate(historical, finding(historical, 'Rebuilt tasks.')));
  assert.equal(result.status, 'saved');
  assert.deepEqual(result.record.notes, legacy.notes);
  assert.equal(result.record.legacy, undefined);
  assert.equal(result.record.firstCommitAt, first.firstCommitAt);
  assert.deepEqual(readProject('alpha').ranges.at(-1), latest);
});

test('keeps the complete previous or new JSON on either side of atomic replacement', async t => {
  for (const after of [false, true]) {
    await t.test(after ? 'after replacement' : 'before replacement', sub => {
      const { home, init, commit, route, readProject } = fixture(sub);
      const checkout = init('alpha');
      const locate = () => route('alpha', checkout);
      const first = commit(checkout, { a: 'first\n' });
      apply(home, planned(home, locate(), { mode: 'baseline' }));
      const bytes = fs.readFileSync(projectPath(home, 'alpha'));
      const tip = commit(checkout, { a: 'next\n' });
      const plan = planned(home, locate());
      const entries = candidate(plan, finding(plan));
      const filesystem = {
        ...fs,
        renameSync(from, to) {
          if (after) fs.renameSync(from, to);
          throw new Error('interrupted');
        },
      };
      assert.throws(() => apply(home, plan, entries, { filesystem }), /interrupted/u);
      assert.equal(readProject('alpha').ranges.at(-1).to.commit, after ? tip : first);
      if (!after) assert.deepEqual(fs.readFileSync(projectPath(home, 'alpha')), bytes);
      assert.equal(openStore(home).recover('alpha').status, 'no-pending');
      assert.equal(apply(home, plan, entries).status, after ? 'already-saved' : 'saved');
      assert.equal(readProject('alpha').ranges.length, 2);
      assert.deepEqual(fs.readdirSync(path.dirname(projectPath(home, 'alpha'))), ['alpha.json']);
    });
  }
});

test('rejects stale JSON snapshots before or during writes and allows other projects through a lock', t => {
  const { home, init, commit, route, readProject } = fixture(t);
  const alpha = init('alpha');
  const beta = init('beta');
  commit(alpha, { a: 'first\n' });
  commit(beta, { a: 'second\n' });
  const loc = () => route('alpha', alpha);
  apply(home, planned(home, loc(), { mode: 'baseline' }));
  commit(alpha, { a: 'new\n' });
  const alphaPlan = planned(home, loc());
  const betaPlan = planned(home, route('beta', beta), { mode: 'baseline' });
  const entries = candidate(alphaPlan, finding(alphaPlan));
  const edited = readProject('alpha');
  edited.notes = ['Edit during write'];
  let flushes = 0;
  const filesystem = {
    ...fs,
    fsyncSync(fd) {
      fs.fsyncSync(fd);
      if (++flushes !== 2) return;
      assert.throws(() => apply(home, alphaPlan, entries), { code: 'LOCK_BUSY' });
      assert.equal(openStore(home).recover('alpha').lockPresent, true);
      assert.equal(apply(home, betaPlan).status, 'saved');
      write(projectPath(home, 'alpha'), JSON.stringify(edited));
    },
  };
  assert.throws(() => apply(home, alphaPlan, entries, { filesystem }), { code: 'STALE_CANDIDATE' });
  assert.throws(() => apply(home, alphaPlan, entries), { code: 'STALE_CANDIDATE' });
  assert.deepEqual(readProject('alpha'), edited);
  assert.equal(readProject('beta').ranges.length, 1);
});

test('handles missing, malformed, mismatched and symlinked projects', t => {
  const { home, root } = fixture(t);
  const store = openStore(home);
  assert.equal(store.recover('alpha').status, 'missing');
  const target = projectPath(home, 'alpha');
  write(target, '<<<<<<< HEAD\n');
  assert.throws(() => store.show('alpha'), { code: 'PROJECT_FORMAT' });
  write(target, JSON.stringify({ schemaVersion: 1, repoId: 'wrong', ranges: [] }));
  assert.throws(() => store.recover('alpha'), { code: 'PROJECT_FORMAT' });
  const outside = path.join(root, 'outside.json');
  write(outside, 'outside');
  fs.unlinkSync(target);
  try { fs.symlinkSync(outside, target, 'file'); }
  catch (error) {
    if (error.code !== 'EPERM') throw error;
    t.diagnostic('File symlinks require a Windows privilege.');
    return;
  }
  assert.throws(() => store.show('alpha'), { code: 'UNSAFE_PATH' });
  assert.equal(fs.readFileSync(outside, 'utf8'), 'outside');
});

test('refuses redirected Home changelog directories', t => {
  const { home, root } = fixture(t);
  const logs = path.dirname(projectPath(home, 'alpha'));
  const outside = path.join(root, 'outside');
  fs.mkdirSync(outside);
  fs.mkdirSync(path.dirname(logs), { recursive: true });
  fs.symlinkSync(outside, logs, process.platform === 'win32' ? 'junction' : 'dir');
  assert.throws(() => openStore(home).show('alpha'), { code: 'UNSAFE_PATH' });
  assert.throws(() => openStore(home).recover('alpha'), { code: 'UNSAFE_PATH' });
});
