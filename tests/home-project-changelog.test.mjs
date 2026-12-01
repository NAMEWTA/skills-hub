import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { command, isolatedGitEnvironment, temporary, write } from './helpers.mjs';
import { routeRepo, selectRepos } from '../skills/home/home-route/scripts/route.mjs';
import { apply, evidence, freeze, snapshot } from '../skills/home/home-project-changelog/scripts/changelog.mjs';
import { openStore } from '../skills/home/home-project-changelog/scripts/storage.mjs';

const cli = fileURLToPath(new URL('../skills/home/home-project-changelog/scripts/changelog.mjs', import.meta.url));
const statePath = home => path.join(home, '.agents/home/changelogs/state.json');
const documentPath = (home, id) => path.join(home, '.agents/home/changelogs', `${id}.md`);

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
  const readState = () => JSON.parse(fs.readFileSync(statePath(home)));
  const readDoc = id => fs.readFileSync(documentPath(home, id), 'utf8');
  return { root, home, git, init, configure, commit, route, registration, readState, readDoc };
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
  return [{ category, text, commits: plan.commits }];
}

test('starts at the root, continues two frozen increments, preserves edited bytes and produces no writes on repeat', t => {
  t.mock.timers.enable({ apis: ['Date'], now: new Date('2026-12-01T00:15:00+08:00') });
  const { home, init, commit, route, readDoc, readState, git } = fixture(t);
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
  assert.match(readDoc('alpha'), /\| 2 \| 1 \| 0 \| 0 \| 0 \| 1 \| 1 \|/u);
  const note = '\r\n人工备注及 [本地资料](./notes.md)。\r\n';
  fs.appendFileSync(documentPath(home, 'alpha'), note);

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
  const document = readDoc('alpha');
  assert.ok(document.endsWith(note));
  assert.ok(document.indexOf('提供项目设置') < document.indexOf('补充使用指南'));
  assert.deepEqual(document.match(/^## .*$/gmu), [
    '## 2026-12-01 至 2026-12-02', '## 2026-12-01 至 2026-12-01', '## 2025-01-02 至 2026-12-01',
  ]);
  assert.match(document, /\| 1 \| 1 \| 0 \| 0 \| 0 \| 0 \| 1 \|/u);
  assert.doesNotMatch(document, /项目累计提交|新增文本行|删除文本行/u);
  assert.doesNotMatch(document, /[a-f0-9]{40}|<!--|rangeId|https?:\/\//u);
  const state = fs.readFileSync(statePath(home));
  assert.equal(readState().projects.alpha.ranges.length, 3);
  const noChanges = planned(home, route('alpha', checkout));
  assert.equal(noChanges.status, 'no-changes');
  assert.deepEqual(noChanges.stats, { totalCommitCountAtHead: 3, rangeCommitCount: 0, linesAdded: 0, linesDeleted: 0,
    lineMetricScope: 'all-git-text-files', unavailable: {} });
  assert.deepEqual(fs.readFileSync(statePath(home)), state);
  assert.equal(readDoc('alpha'), document);
  assert.deepEqual([git(checkout, ['status', '--porcelain=v1']), git(checkout, ['write-tree']), git(checkout, ['rev-parse', 'HEAD'])], gitBefore);
  t.diagnostic(JSON.stringify({ source: 'refs/heads/local', nodes: [root, second, third],
    ranges: readState().projects.alpha.ranges.map(range => range.stats), repeat: noChanges.stats }));
});

test('validates initial tag and SHA, same-node tracking change and detached or unborn HEAD', t => {
  t.mock.timers.enable({ apis: ['Date'], now: new Date('2026-12-01T15:00:00+08:00') });
  const { home, init, commit, route, git, readDoc, readState } = fixture(t);
  const checkout = init('project');
  assert.throws(() => freeze(home, route('project', checkout)), { code: 'NO_COMMITS' });
  const base = commit(checkout, { 'a': 'a\n' });
  git(checkout, ['tag', '-a', 'start', '-m', 'start', base]);
  const head = commit(checkout, { 'b': 'b\n' });
  const explicit = planned(home, route('project', checkout), { mode: 'from', base: 'refs/tags/start', timezone: 'Asia/Taipei' });
  assert.deepEqual(explicit.commits, [head]);
  assert.equal(explicit.record.from.commit, base);
  apply(home, explicit, candidate(explicit, finding(explicit)));
  assert.match(readDoc('project'), /^## 2026-11-29 至 2026-12-01$/mu);
  assert.match(readDoc('project'), /指定起点之前的变更未回填/u);
  git(checkout, ['branch', 'other', head]);
  const tracking = { kind: 'local-branch', ref: 'refs/heads/other' };
  assert.throws(() => planned(home, route('project', checkout), { tracking }), { code: 'TRACKING_CHANGED' });
  const change = planned(home, route('project', checkout), { tracking, changeReason: '明确跟踪另一分支。' });
  assert.equal(change.record.kind, 'rebaseline');
  apply(home, change);
  const records = readState().projects.project.ranges;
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
  assert.match(readDoc('detached'), /所选初始区间为空/u);
  assert.match(readDoc('detached'), /\| 0 \| 0 \| 0 \| 0 \| 0 \| 0 \| 0 \|/u);
});

test('uses the oldest reachable root time and continues from a format v1 cursor without it', t => {
  t.mock.timers.enable({ apis: ['Date'], now: new Date('2026-12-01T10:00:00+08:00') });
  const { home, init, commit, route, git, readDoc, readState } = fixture(t);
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
  assert.match(readDoc('multiple-roots'), /^## 2021-08-10 至 2026-12-01$/mu);
  assert.match(readDoc('multiple-roots'), /\| 0 \| 0 \| 0 \| 0 \| 0 \| 0 \| 4 \|/u);

  const legacy = readState();
  const [previous] = legacy.projects['multiple-roots'].ranges;
  delete previous.firstCommitAt;
  previous.displayDates.from = null;
  write(statePath(home), JSON.stringify(legacy));
  const next = commit(checkout, { 'next.txt': 'next\n' });
  t.mock.timers.setTime(Date.parse('2026-12-03T10:00:00+08:00'));
  const delta = planned(home, locate());
  assert.deepEqual(delta.commits, [next]);
  assert.deepEqual(delta.record.displayDates, { from: '2026-12-01', to: '2026-12-03', timezone: 'Asia/Taipei' });
  assert.equal(apply(home, delta, candidate(delta, finding(delta))).status, 'saved');
});

test('counts merged DAG, root, same-title commits, renames, binary and SHA-256 objects', t => {
  const { home, init, commit, route, git, readDoc } = fixture(t);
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
  assert.match(readDoc('dag'), /### 重构/u);
});

test('retains complete coverage for add and revert, and keeps cross-range links internal', t => {
  const { home, init, commit, route, git, readDoc } = fixture(t);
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
  assert.match(readDoc('reverts'), /本次没有需单列的变更/u);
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
  assert.match(readDoc('reverts'), /\*\*\[回退\]\*\* 撤回新增的配置开关/u);
  assert.doesNotMatch(readDoc('reverts'), new RegExp(feature));
});

test('uses the actual selected history for squash merges and cherry-picks', t => {
  const { home, init, commit, route, git, readDoc } = fixture(t);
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
  assert.equal(readDoc('integration').match(/^- /gmu).length, 2);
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
  assert.equal(fs.existsSync(statePath(home)), false);
  assert.equal(fs.existsSync(documentPath(home, 'alpha')), false);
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
  const { root, home, bare, seed, url, remote, push, initial, git, commit, route, configure, readState } = remoteFixture(t);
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
  assert.equal(readState().projects.client.ranges.at(-1).to.commit, next);
  const cached = planned(home, locate(), { offline: true });
  assert.deepEqual(cached.commits, [later]);
  assert.equal(cached.record.freshness, 'remote-cache');
  const saved = apply(home, cached, candidate(cached, finding(cached)));
  assert.match(fs.readFileSync(documentPath(home, 'client'), 'utf8'), /远端新鲜度未验证/u);
  assert.doesNotMatch(saved.record.sourceIdentity, /remote\.git|file:\/\//u);

  const stale = locate();
  git(checkout, ['remote', 'set-url', 'board', mirror.urls[0]]);
  assert.throws(() => freeze(home, stale), { code: 'IDENTITY' });
  assert.equal(readState().projects.client.ranges.at(-1).to.commit, later);
});

test('rejects incomplete shallow history, retains optional total as unknown, and detects a forced rewind', t => {
  const { root, home, bare, seed, url, remote, push, initial, git, commit, route, readState } = remoteFixture(t);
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
  assert.equal(readState().projects.shallow.ranges.at(-1).to.commit, head);
  const reset = planned(home, locate(), { rebaselineReason: '已核实并接受跟踪分支回退。' });
  assert.equal(reset.record.kind, 'rebaseline');
  apply(home, reset);
  assert.equal(readState().projects.shallow.ranges.at(-1).to.commit, initial);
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

function interruptAt(count, after = false) {
  let writes = 0;
  return {
    ...fs,
    renameSync(from, to) {
      if (++writes !== count) return fs.renameSync(from, to);
      if (after) fs.renameSync(from, to);
      throw Object.assign(new Error('fixture interruption'), { code: 'INTERRUPTED' });
    },
  };
}

test('recovers all four interruptions without guessing a cursor or appending a section twice', async t => {
  for (const scenario of [
    { name: 'before pending', step: 1, recovery: 'no-pending' },
    { name: 'after pending', step: 2, recovery: 'cleared' },
    { name: 'after Markdown replacement', step: 3, recovery: 'confirmed', replaced: true },
    { name: 'after state confirmation', step: 3, after: true, recovery: 'no-pending', replaced: true },
  ]) {
    await t.test(scenario.name, sub => {
      const { home, init, commit, route, readDoc, readState } = fixture(sub);
      const checkout = init('alpha');
      const initial = commit(checkout, { 'one': 'initial\n' });
      apply(home, planned(home, route('alpha', checkout), { mode: 'baseline' }));
      const original = readDoc('alpha');
      const oldState = fs.readFileSync(statePath(home));
      const tip = commit(checkout, { 'two': 'change\n' });
      const frozen = freeze(home, route('alpha', checkout));
      const plan = snapshot(home, frozen);
      const response = candidate(plan, finding(plan, '保存当前范围。'));
      assert.throws(() => apply(home, plan, response, { filesystem: interruptAt(scenario.step, scenario.after) }), { code: 'INTERRUPTED' });
      const state = readState().projects.alpha;
      assert.equal(state.ranges.at(-1).to.commit, scenario.after ? tip : initial);
      assert.equal(readDoc('alpha') !== original, Boolean(scenario.replaced));
      if (scenario.step === 1) assert.deepEqual(fs.readFileSync(statePath(home)), oldState);
      if (state.pending) {
        assert.throws(() => freeze(home, route('alpha', checkout)), { code: 'PENDING' });
        assert.throws(() => snapshot(home, frozen), { code: 'PENDING' });
        assert.throws(() => apply(home, plan, response), { code: 'PENDING' });
      }
      assert.equal(openStore(home).recover('alpha').status, scenario.recovery);
      if (!scenario.replaced) assert.equal(apply(home, plan, response).status, 'saved');
      else assert.equal(apply(home, plan, response).status, 'already-saved');
      assert.equal(readDoc('alpha').match(/保存当前范围/g).length, 1);
      assert.equal(readState().projects.alpha.ranges.at(-1).to.commit, tip);
    });
  }
});

test('compares actual bytes at write and isolates pending conflict from another project', t => {
  const { home, init, commit, route, readState, readDoc } = fixture(t);
  const a = init('alpha');
  const b = init('beta');
  commit(a, { 'a': 'a\n' });
  commit(b, { 'b': 'b\n' });
  const stale = planned(home, route('alpha', a));
  const nextB = planned(home, route('beta', b));
  const aCandidate = candidate(stale, finding(stale));
  assert.throws(() => apply(home, stale, aCandidate, { filesystem: interruptAt(3) }), { code: 'INTERRUPTED' });
  write(documentPath(home, 'alpha'), '# Manual edit\n');
  assert.throws(() => openStore(home).recover('alpha'), { code: 'RECOVERY_CONFLICT' });
  assert.equal(apply(home, nextB, candidate(nextB, finding(nextB))).status, 'saved');
  assert.ok(readState().projects.alpha.pending);
  assert.equal(readState().projects.beta.ranges.length, 1);
  assert.equal(readDoc('alpha'), '# Manual edit\n');

  commit(b, { 'c': 'c\n' });
  const fresh = planned(home, route('beta', b));
  const other = snapshot(home, fresh.frozen);
  fs.appendFileSync(documentPath(home, 'beta'), '\nManual edit.\n');
  assert.throws(() => apply(home, other, candidate(other, finding(other))), { code: 'STALE_CANDIDATE' });
  commit(b, { 'd': 'd\n' });
  const corrected = planned(home, route('beta', b));
  apply(home, corrected, candidate(corrected, finding(corrected, '本次只写这个项目。')));
  assert.throws(() => apply(home, fresh, candidate(fresh, finding(fresh, '旧候选。'))), { code: 'STALE_CANDIDATE' });
  assert.match(readDoc('beta'), /Manual edit/u);
  assert.ok(readState().projects.alpha.pending);
});

test('handles missing, malformed, locked, symlinked and orphaned Home files', t => {
  const { home, root, init, commit, route, readDoc, readState } = fixture(t);
  const checkout = init('alpha');
  const head = commit(checkout, { 'r': 'first\n' });
  const localRoute = route('alpha', checkout);
  write(documentPath(home, 'alpha'), '');
  assert.throws(() => freeze(home, localRoute), { code: 'ORPHAN_DOCUMENT' });
  const adopted = planned(home, localRoute, { mode: 'baseline', adoptExisting: true });
  assert.deepEqual(adopted.expected.document, { exists: true, sha256: 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855' });
  const lock = path.join(path.dirname(statePath(home)), '.state.lock');
  write(lock, JSON.stringify({ token: 'another-writer' }));
  assert.throws(() => apply(home, adopted), { code: 'LOCK_BUSY' });
  assert.equal(fs.readFileSync(lock, 'utf8'), '{"token":"another-writer"}');
  fs.unlinkSync(lock);
  apply(home, adopted);
  const document = readDoc('alpha');
  const state = fs.readFileSync(statePath(home));
  write(statePath(home), '<<<<<<< HEAD\n');
  assert.throws(() => freeze(home, localRoute), { code: 'STATE_FORMAT' });
  const result = command(process.execPath, [cli, 'show', '--home', home, '--repo', 'alpha']);
  assert.equal(result.status, 0, result.stderr);
  assert.equal(result.stdout, document);
  write(statePath(home), state);
  fs.unlinkSync(documentPath(home, 'alpha'));
  assert.throws(() => freeze(home, localRoute), { code: 'DOCUMENT_MISSING' });
  assert.equal(readState().projects.alpha.ranges.at(-1).to.commit, head);
  const outside = write(path.join(root, 'outside.txt'), 'outside');
  try { fs.symlinkSync(outside, documentPath(home, 'alpha'), 'file'); }
  catch (error) {
    if (!['EPERM', 'EACCES', 'ENOSYS'].includes(error.code)) throw error;
    t.diagnostic('The host did not allow a file symlink.');
    return;
  }
  assert.throws(() => openStore(home).show('alpha'), { code: 'UNSAFE_PATH' });
  assert.throws(() => freeze(home, localRoute), { code: 'UNSAFE_PATH' });
  assert.equal(fs.readFileSync(outside, 'utf8'), 'outside');
});

test('refuses redirected Home changelog directories', t => {
  const { root, home } = fixture(t);
  const outside = path.join(root, 'outside');
  const logs = path.dirname(statePath(home));
  write(path.join(outside, 'alpha.md'), 'private fixture\n');
  fs.mkdirSync(path.dirname(logs), { recursive: true });
  fs.symlinkSync(outside, logs, process.platform === 'win32' ? 'junction' : 'dir');
  assert.throws(() => openStore(home).show('alpha'), { code: 'UNSAFE_PATH' });
  assert.throws(() => openStore(home).recover('alpha'), { code: 'UNSAFE_PATH' });
  assert.equal(fs.readFileSync(path.join(outside, 'alpha.md'), 'utf8'), 'private fixture\n');
});
