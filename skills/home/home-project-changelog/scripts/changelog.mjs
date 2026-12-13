#!/usr/bin/env node
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { isDeepStrictEqual, parseArgs } from 'node:util';
import {
  dateAt, digest, expectId, expectKeys, isDigest, isInstant, isLine, isOid, isRevisionRef,
  lineMetricScope, rangeIdFor, requireThat, revisionOf, sameTracking, validTracking,
} from './contract.mjs';
import {
  commitEvidence, firstCommitAt, headCount, isReachable, listCommits, measureLines, observeTarget, openFrozenSource, openRoutedSource,
  point, resolveInitialBase, shallowBoundaries,
} from './git.mjs';
import { openStore } from './storage.mjs';
import { collectContributions } from './contributions.mjs';
import { candidateEntries } from './summary.mjs';
import { revisionSnapshot, upgradeRange } from './revision.mjs';
import { taskLedger } from './tasks.mjs';

function checkSelection(selection, view) {
  expectKeys(selection, ['tracking', 'mode', 'base', 'timezone', 'offline', 'completeHistory',
    'changeReason', 'rebaselineReason', 'collectionAt'], 'ARGUMENT', '选择文件包含未知字段或格式无效。');
  requireThat(selection.collectionAt === undefined || (isInstant(selection.collectionAt) &&
    new Date(selection.collectionAt).toISOString() === selection.collectionAt),
  'ARGUMENT', 'collectionAt 需要标准 UTC 时间，例如 2026-12-03T07:00:00.000Z。');
  requireThat(selection.tracking === undefined || validTracking(selection.tracking), 'ARGUMENT', '跟踪引用无效。');
  for (const key of ['offline', 'completeHistory']) {
    requireThat(selection[key] === undefined || typeof selection[key] === 'boolean', 'ARGUMENT', `${key} 使用布尔值。`);
  }
  for (const key of ['timezone', 'changeReason', 'rebaselineReason']) {
    requireThat(selection[key] === undefined || isLine(selection[key]), 'ARGUMENT', `${key} 使用单行值。`);
  }
  if (view.previous) {
    requireThat(selection.mode === undefined && selection.base === undefined,
      'ARGUMENT', '此项目已初始化。按既有节点续写，或明确提供重建基线的理由。');
    return;
  }
  const mode = selection.mode ?? 'full-history';
  requireThat(['full-history', 'from', 'baseline'].includes(mode) && (mode === 'from' ? isRevisionRef(selection.base) : selection.base === undefined)
    && selection.changeReason === undefined && selection.rebaselineReason === undefined,
  'ARGUMENT', '首次采用全历史、指定起点或只建基线。');
}

export function freeze(home, route, selection = {}) {
  expectId(route?.repoId);
  const store = openStore(home);
  const view = store.view(route.repoId);
  checkSelection(selection, view);
  const source = openRoutedSource(store.root, route);
  requireThat(!view.previous || view.previous.sourceIdentity === source.binding.sourceIdentity || selection.rebaselineReason,
    'SOURCE_CHANGED', '登记来源已变化，核实身份后明确选择重建基线。');
  const timezone = selection.timezone ?? view.previous?.displayDates.timezone ?? Intl.DateTimeFormat().resolvedOptions().timeZone;
  dateAt(new Date(), timezone);
  const target = observeTarget(source, selection, view.previous);
  const base = selection.mode === 'from' ? resolveInitialBase(source, selection.base, target.freshness) : null;
  return {
    formatVersion: 1, homeRoot: store.root, repoId: route.repoId, binding: source.binding, selection, timezone, base,
    collectionAt: selection.collectionAt ?? new Date(target.observedAt).toISOString(),
    expectedProjectRevision: revisionOf(view.project), ...target,
  };
}

function checkFrozen(frozen, view) {
  requireThat(frozen?.formatVersion === 1 && isOid(frozen.commit) && isInstant(frozen.observedAt)
    && isLine(frozen.timezone) && validTracking(frozen.tracking)
    && (frozen.expectedProjectRevision === null || isDigest(frozen.expectedProjectRevision)),
  'FROZEN', '需要本次 freeze 的完整结果。');
  requireThat(frozen.expectedProjectRevision === revisionOf(view.project), 'STALE_CANDIDATE', '项目的成功状态已变化，重新冻结。');
  checkSelection(frozen.selection, view);
  const { tracking, binding, freshness, selection } = frozen;
  requireThat((selection.mode === 'from' ? isOid(frozen.base) : frozen.base === null)
    && (frozen.collectionAt === undefined ? selection.collectionAt === undefined
      : frozen.collectionAt === (selection.collectionAt ?? new Date(frozen.observedAt).toISOString()))
    && (!selection.tracking || sameTracking(selection.tracking, tracking))
    && (tracking.kind === 'remote-branch' ? tracking.remote === binding?.remote?.name
      && freshness === (selection.offline ? 'remote-cache' : 'remote-observed') : freshness === 'local'),
  'FROZEN', '冻结记录中的初始边界、跟踪引用或观测方式不一致。');
}

function statistics(git, to, shallow, count, lines) {
  const totalCommitCountAtHead = headCount(git, to, shallow);
  const unavailable = {};
  if (totalCommitCountAtHead === null) unavailable.totalCommitCountAtHead = '可达历史存在未补全的浅边界。';
  if (lines.linesAdded === null) {
    unavailable.linesAdded = lines.reason;
    unavailable.linesDeleted = lines.reason;
  }
  return { totalCommitCountAtHead, rangeCommitCount: count, linesAdded: lines.linesAdded, linesDeleted: lines.linesDeleted,
    lineMetricScope, unavailable };
}

function collect(frozen, view, git) {
  const { previous } = view;
  const { repoId, timezone, selection, tracking, freshness, observedAt } = frozen;
  const { sourceIdentity } = frozen.binding;
  const to = point(git, frozen.commit, observedAt);
  const shallow = shallowBoundaries(git);
  const sameSource = !previous || previous.sourceIdentity === sourceIdentity;
  const movedTracking = previous && !sameTracking(tracking, previous.tracking);
  requireThat(sameSource || selection.rebaselineReason, 'SOURCE_CHANGED', '核实新登记身份并明确重建基线。');
  requireThat(!movedTracking || (selection.tracking && selection.changeReason) || selection.rebaselineReason,
    'TRACKING_CHANGED', '更换已保存的引用需要明确目标和理由。');
  if (previous && sameSource && !movedTracking && previous.to.commit === to.commit && !selection.rebaselineReason) {
    return { status: 'no-changes', repoId, tracking, freshness, to, stats: statistics(git, to.commit, shallow, 0, { linesAdded: 0, linesDeleted: 0 }) };
  }

  const initialization = view.project?.initialization ?? { mode: selection.mode ?? 'full-history', base: frozen.base };
  let kind, from = null, changeReason;
  if (previous) {
    if (selection.rebaselineReason || movedTracking && previous.to.commit === to.commit) {
      kind = 'rebaseline';
      changeReason = selection.rebaselineReason ?? selection.changeReason;
    } else {
      kind = 'delta';
      from = previous.to;
      if (movedTracking) changeReason = selection.changeReason;
    }
  } else if (initialization.mode === 'from' && initialization.base !== to.commit) {
    kind = 'delta';
    from = point(git, initialization.base, observedAt);
  } else kind = initialization.mode === 'full-history' ? 'full-history' : 'baseline';

  const complete = kind === 'full-history' || kind === 'delta';
  const commits = complete ? listCommits(git, from?.commit, to.commit, shallow) : [];
  const historyStart = kind === 'full-history' ? firstCommitAt(git, to.commit) : null;
  const startTime = historyStart ?? (previous ? from?.observedAt : from?.committedAt);
  const metrics = complete ? measureLines(git, from?.commit, to.commit)
    : { linesAdded: null, linesDeleted: null, reason: '本次只保存基线，历史未回填。' };
  const record = {
    kind, sourceIdentity, tracking, initialization, previousRangeId: previous?.rangeId ?? null,
    from, to, freshness,
    ...(frozen.collectionAt && {collectionAt:frozen.collectionAt}),
    ...(historyStart ? { firstCommitAt: historyStart } : {}),
    ...(changeReason ? { changeReason, previousSourceIdentity: previous.sourceIdentity } : {}),
    displayDates: { from: startTime ? dateAt(startTime, timezone) : null, to: dateAt(to.observedAt, timezone), timezone },
    coverage: complete ? 'complete' : 'not-backfilled',
    stats: statistics(git, to.commit, shallow, commits.length, metrics),
  };
  return { status: 'ready', repoId, frozen, record: { ...record, rangeId: rangeIdFor(repoId, record) }, commits,
    expected: { projectRevision: frozen.expectedProjectRevision } };
}

export function snapshot(home, frozen) {
  const store = openStore(home);
  requireThat(frozen?.homeRoot === store.root, 'IDENTITY', '冻结节点来自另一 Home。');
  const view = store.view(frozen?.repoId);
  checkFrozen(frozen, view);
  return collect(frozen, view, openFrozenSource(frozen));
}

export function reopen(home, route, rangeId) {
  expectId(route?.repoId);
  requireThat(isDigest(rangeId), 'ARGUMENT', '提供完整的成功区间 ID。');
  const store = openStore(home);
  const view = store.view(route.repoId);
  const { binding, git } = openRoutedSource(store.root, route);
  return revisionSnapshot(view, { homeRoot: store.root, repoId: route.repoId, binding }, git, rangeId);
}

export function evidence(input, { offset = 0, limit = 25, commit, related, patch = false } = {}) {
  requireThat(input?.status === 'ready' && Array.isArray(input.commits) && input.record?.rangeId === rangeIdFor(input.repoId, input.record),
    'SNAPSHOT', '取证需要完整的 snapshot 结果。');
  requireThat(Number.isSafeInteger(offset) && offset >= 0 && offset <= input.commits.length
    && Number.isSafeInteger(limit) && limit > 0 && ![commit, related].every(Boolean), 'ARGUMENT', '批次偏移、数量或单提交参数无效。');
  const git = openFrozenSource(input.frozen);
  if (commit) requireThat(input.commits.includes(commit), 'COVERAGE', '指定提交不属于冻结范围。');
  if (related) requireThat(isOid(related) && !input.commits.includes(related) && isReachable(git, related, input.record.from?.commit),
    'COVERAGE', '关联提交不属于起点历史。');
  const batch = commit || related ? [commit ?? related] : input.commits.slice(offset, offset + limit);
  requireThat(batch.every(isOid) && (!patch || batch.length === 1), 'ARGUMENT', '一次读取一个提交的补丁。');
  const nextOffset = offset + batch.length;
  return {
    repoId: input.repoId, rangeId: input.record.rangeId, related: Boolean(related),
    evidence: batch.map(oid => commitEvidence(git, oid, { patch })),
    nextOffset: commit || related || nextOffset >= input.commits.length ? null : nextOffset,
  };
}

export function apply(home, input, candidate, { filesystem } = {}) {
  requireThat(input?.status === 'ready' && input.purpose === undefined && input.repoId === input.frozen?.repoId
    && isDigest(input.record?.rangeId), 'SNAPSHOT', '写入需要待保存的完整 snapshot。');
  const store = openStore(home, filesystem);
  requireThat(input.frozen.homeRoot === store.root, 'IDENTITY', '冻结节点来自另一 Home。');
  const view = store.view(input.repoId);
  const prior = view.project?.ranges.find(range => range.rangeId === input.record.rangeId);
  if (prior) return { status: 'already-saved', record: prior };
  checkFrozen(input.frozen, view);
  const git = openFrozenSource(input.frozen);
  const actual = collect(input.frozen, view, git);
  requireThat(isDeepStrictEqual(input, actual), 'SNAPSHOT', '实际范围、统计或写入基线与 snapshot 不一致。');
  const entries = candidateEntries(candidate, actual, git);
  const ledger = taskLedger(actual, entries, git);
  const record = { ...actual.record, ledger, generatedAt: new Date().toISOString(), savedAt: null };
  return store.commit(actual.repoId, actual.expected, record, { displayName: candidate?.displayName });
}

function revisionRequest(input, candidate, ledger) {
  return digest(JSON.stringify([input, candidate, ledger]));
}

export function revise(home, input, candidate, { filesystem } = {}) {
  requireThat(input?.status === 'ready' && input.purpose === 'revision' && input.repoId === input.frozen?.repoId
    && isDigest(input.record?.rangeId), 'SNAPSHOT', '提供 reopen 生成的历史区间快照。');
  const store = openStore(home, filesystem);
  requireThat(input.frozen.homeRoot === store.root, 'IDENTITY', '冻结结果来自另一个 Home。');
  const view = store.view(input.repoId);
  const prior = view.project?.ranges.find(range => range.rangeId === input.record.rangeId);
  if (prior?.revisionRequest && prior.revisionRequest === revisionRequest(input, candidate, prior.ledger)) {
    return { status: 'already-saved', record: prior };
  }
  requireThat(input.expected?.projectRevision === revisionOf(view.project),
    'STALE_CANDIDATE', '项目 JSON 已变化，重新打开区间后再处理。');
  const git = openFrozenSource(input.frozen);
  const actual = revisionSnapshot(view, input.frozen, git, input.record.rangeId);
  requireThat(isDeepStrictEqual(input, actual), 'SNAPSHOT', '实际历史区间与输入快照不同。');
  const entries = candidateEntries(candidate, actual, git);
  const ledger = taskLedger(actual, entries, git);
  const { legacy, ...upgraded } = upgradeRange(actual.record, actual.historyStart);
  if (isDeepStrictEqual(upgraded, actual.record) && isDeepStrictEqual(ledger, prior.ledger)) {
    return { status: 'already-saved', record: prior };
  }
  const record = { ...upgraded, ledger, revisionRequest: revisionRequest(input, candidate, ledger),
    generatedAt: new Date().toISOString(), savedAt: null };
  return store.commit(actual.repoId, actual.expected, record, { revision: true });
}

const commands = {
  freeze: { strings: ['home', 'route', 'selection', 'output'], required: ['home', 'route'] },
  snapshot: { strings: ['home', 'frozen', 'output'], required: ['home', 'frozen'] },
  evidence: { strings: ['snapshot', 'offset', 'limit', 'commit', 'related', 'output'], bools: ['patch'], required: ['snapshot'] },
  apply: { strings: ['home', 'snapshot', 'candidate'], required: ['home', 'snapshot'] },
  reopen: { strings: ['home', 'route', 'range', 'output'], required: ['home', 'route', 'range'] },
  revise: { strings: ['home', 'snapshot', 'candidate'], required: ['home', 'snapshot', 'candidate'] },
  contributions: { strings: ['home', 'route'], required: ['home', 'route'], bools: ['rebuild'] },
  recover: { strings: ['home', 'repo'], required: ['home', 'repo'] },
  show: { strings: ['home', 'repo'], required: ['home'] },
};

function json(filename) {
  try { return JSON.parse(fs.readFileSync(filename, 'utf8').replace(/^\uFEFF/u, '')); }
  catch (error) { requireThat(false, 'INPUT', `无法读取 UTF-8 JSON（${error.code ?? '语法错误'}）。`); }
}

export function main(argv = process.argv.slice(2)) {
  try {
    if (argv.length === 1 && argv[0] === '--help') {
      console.log('用法：node changelog.mjs freeze | snapshot | evidence | apply | reopen | revise | contributions | recover | show\n各命令使用 --help 查看参数。正式资料在指定 Home 的 .agents/skills-hub/home/website/changelogs/。');
      return 0;
    }
    const [command, ...args] = argv;
    requireThat(Object.hasOwn(commands, command), 'ARGUMENT', '用 --help 查看项目变更日志命令。');
    const { strings, required, bools = [] } = commands[command];
    if (args.length === 1 && args[0] === '--help') {
      console.log([`node changelog.mjs ${command}`,
        ...strings.map(name => required.includes(name) ? `--${name} VALUE` : `[--${name} VALUE]`),
        ...bools.map(name => `[--${name}]`)].join(' '));
      return 0;
    }
    const { values } = parseArgs({ args, options: Object.fromEntries([
      ...strings.map(name => [name, { type: 'string' }]), ...bools.map(name => [name, { type: 'boolean' }]),
    ]) });
    requireThat(required.every(name => isLine(values[name])), 'ARGUMENT', '缺少必需参数，按命令的 --help 核对。');
    let result;
    switch (command) {
      case 'freeze': result = freeze(values.home, json(values.route), values.selection ? json(values.selection) : {}); break;
      case 'snapshot': result = snapshot(values.home, json(values.frozen)); break;
      case 'evidence': result = evidence(json(values.snapshot), {
        offset: Number(values.offset ?? 0), limit: Number(values.limit ?? 25),
        commit: values.commit, related: values.related, patch: values.patch,
      }); break;
      case 'apply': result = apply(values.home, json(values.snapshot), values.candidate ? json(values.candidate) : undefined); break;
      case 'reopen': result = reopen(values.home, json(values.route), values.range); break;
      case 'revise': result = revise(values.home, json(values.snapshot), json(values.candidate)); break;
      case 'contributions': result = collectContributions(values.home, json(values.route), { rebuild: values.rebuild }); break;
      case 'recover': {
        const store = openStore(values.home);
        result = store.recover(store.resolveId(values.repo));
        break;
      }
      case 'show': {
        const store = openStore(values.home);
        if (values.repo === undefined) { result = { projects: store.list() }; break; }
        const bytes = store.show(store.resolveId(values.repo));
        requireThat(bytes !== null, 'PROJECT_MISSING', '未找到此项目的 JSON。');
        process.stdout.write(bytes);
        return 0;
      }
    }
    const output = `${JSON.stringify(result, null, 2)}\n`;
    if (values.output) fs.writeFileSync(values.output, output, { flag: 'wx', mode: 0o600 });
    else process.stdout.write(output);
    return 0;
  } catch (error) {
    console.error(JSON.stringify({ status: 'blocked', code: error.code ?? 'FAILED', message: error.message,
      ...(error.code === 'LOCK_BUSY' ? { lock: error.lock } : {}) }));
    return 2;
  }
}

function isDirectInvocation() {
  if (!process.argv[1]) return false;
  try { return fs.realpathSync.native(process.argv[1]) === fs.realpathSync.native(fileURLToPath(import.meta.url)); }
  catch { return false; }
}

if (isDirectInvocation()) process.exitCode = main();
