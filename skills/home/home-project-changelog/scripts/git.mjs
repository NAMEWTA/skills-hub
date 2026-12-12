import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import {
  digest, expectId, isBranchRef, isInstant, isLine, isOid, isRevisionRef, requireThat, sameTracking, validTracking,
} from './contract.mjs';

const diffOptions = ['--no-ext-diff', '--no-textconv', '--no-color', '--no-relative',
  '--find-renames=50%', '-l0', '--diff-algorithm=myers', '--no-indent-heuristic'];
const readTimeout = 60_000;
const networkTimeout = 180_000;

function gitAt(cwd) {
  const env = { ...process.env, GIT_TERMINAL_PROMPT: '0', GIT_OPTIONAL_LOCKS: '0',
    GIT_NO_LAZY_FETCH: '1', GIT_ATTR_NOSYSTEM: '1', GIT_LITERAL_PATHSPECS: '1' };
  for (const key of ['GIT_DIR', 'GIT_COMMON_DIR', 'GIT_WORK_TREE', 'GIT_INDEX_FILE', 'GIT_NAMESPACE',
    'GIT_PREFIX', 'GIT_OBJECT_DIRECTORY', 'GIT_ALTERNATE_OBJECT_DIRECTORIES', 'GIT_SHALLOW_FILE',
    'GIT_REPLACE_REF_BASE', 'GIT_GRAFT_FILE', 'GIT_CONFIG', 'GIT_CONFIG_COUNT', 'GIT_CONFIG_PARAMETERS',
    'GIT_EXTERNAL_DIFF', 'GIT_ATTR_SOURCE']) delete env[key];
  return (args, { accept = [0], input, network = false, hooks, attributesAt } = {}) => {
    const options = ['--no-replace-objects', '-c', 'core.fsmonitor=false', '-c', 'protocol.ext.allow=never',
      '-c', `core.attributesFile=${os.devNull}`, '-C', cwd];
    if (hooks) options.push('-c', `core.hooksPath=${hooks}`);
    if (attributesAt) options.push(`--attr-source=${attributesAt}`);
    const result = spawnSync('git', [...options, ...args], {
      env, input, maxBuffer: 128 * 1024 * 1024, timeout: network ? networkTimeout : readTimeout, windowsHide: true,
    });
    requireThat(!result.error && accept.includes(result.status), network ? 'REMOTE_UNAVAILABLE' : 'GIT_READ',
      `Git ${args[0]} 失败（${result.error?.code ?? result.status ?? result.signal}）。${network ? '无法确认本次远端节点，保留游标。' : '核对仓库对象与 Git 能力。'}`);
    return { status: result.status, bytes: result.stdout, text: result.stdout.toString('utf8') };
  };
}

const value = (git, args, options) => git(args, options).text.replace(/\r?\n$/u, '');
const lines = text => text.split(/\r?\n/u).filter(Boolean);

function checkRef(git, ref) {
  requireThat(git(['check-ref-format', ref], { accept: [0, 1] }).status === 0, 'ARGUMENT', '引用须使用有效的完整 Git ref 名称。');
}

export function resolveCommit(git, revision) {
  const commit = value(git, ['rev-parse', '--verify', '--quiet', '--end-of-options', `${revision}^{commit}`], { accept: [0, 1] });
  requireThat(isOid(commit), 'COMMIT_UNAVAILABLE', '引用没有可读取的 commit 对象。检查指定引用、对象和历史深度。');
  return commit;
}

function fullCommit(git, commit) {
  requireThat(isOid(commit) && resolveCommit(git, commit) === commit, 'INVALID_COMMIT', '节点须为实际 commit 的完整 OID。');
}

function safeRemoteUrl(url) {
  requireThat(isLine(url) && !url.startsWith('-') && !/^[a-z][a-z0-9+.-]*::/iu.test(url), 'IDENTITY', '有效 fetch 地址不可用。');
  if (/^[a-z][a-z0-9+.-]*:\/\//iu.test(url)) {
    let parsed;
    try { parsed = new URL(url); } catch { requireThat(false, 'IDENTITY', 'fetch 地址无法解析。'); }
    requireThat(['http:', 'https:', 'ssh:', 'git:', 'file:'].includes(parsed.protocol)
      && !parsed.password && !parsed.search && !parsed.hash && (!parsed.username || parsed.protocol === 'ssh:'),
    'IDENTITY', '使用已核实且不含内嵌认证的 Git fetch 地址。');
    return parsed.protocol === 'file:' ? fileURLToPath(parsed) : null;
  }
  if (/^(?:[^@\s/:]+@)?(?:\[[^\]]+\]|[^\s/:]+):.+$/u.test(url) && !/^[a-z]:[\\/]/iu.test(url)) return null;
  return url;
}

function verifyBinding(binding) {
  requireThat(binding?.executionHost === os.hostname() && isLine(binding.checkout) && isLine(binding.commonDir)
    && isLine(binding.sourceIdentity), 'IDENTITY', '需要当前主机的实际 checkout、common directory 与来源依据。');
  const checkout = fs.realpathSync.native(binding.checkout);
  const git = gitAt(checkout);
  const gitRoot = fs.realpathSync.native(value(git, ['rev-parse', '--show-toplevel']));
  const commonDir = fs.realpathSync.native(value(git, ['rev-parse', '--path-format=absolute', '--git-common-dir']));
  requireThat(gitRoot === checkout && commonDir === binding.commonDir, 'IDENTITY', 'checkout 或 Git common directory 已变更，重新运行路由。');
  const graftPath = value(git, ['rev-parse', '--path-format=absolute', '--git-path', 'info/grafts']);
  requireThat(!fs.statSync(graftPath, { throwIfNoEntry: false })?.size, 'GIT_GRAPH', '仓库有 grafts，需从未改写的历史取证。');
  if (binding.remote === null) {
    requireThat(!value(git, ['remote']), 'IDENTITY', '本地独有登记与实际远端不符。');
  } else {
    const { name, url } = binding.remote;
    requireThat(isLine(name) && !name.startsWith('-') && !/\s/u.test(name), 'IDENTITY', '主远端名称无效。');
    safeRemoteUrl(url);
    requireThat(value(git, ['remote', 'get-url', '--', name], { accept: [0, 2, 128] }) === url, 'IDENTITY', '实际主 fetch 地址已变化，重新核实登记。');
  }
  return git;
}

export function openRoutedSource(home, route) {
  expectId(route?.repoId);
  requireThat(route.status === 'resolved' && isInstant(route.observedAt) && isLine(route.homeRoot)
    && fs.realpathSync.native(route.homeRoot) === home, 'IDENTITY', '提供本次 Home 的已核实定位结果。');
  const evidence = route.identityEvidence;
  const binding = {
    checkout: route.actualCheckout, commonDir: route.commonDir, executionHost: route.executionHost,
    sourceIdentity: `local:${route.repoId}`, remote: null,
  };
  if (evidence?.type === 'remote') {
    const name = evidence.primaryRemote ?? evidence.matchedRemoteNames?.[0];
    const effective = route.effectiveFetchUrls?.find(item => item.name === name);
    requireThat(effective && ['network', 'opaque'].includes(evidence.expected?.kind) && isLine(evidence.expected.identity)
      && (!evidence.actual || (evidence.actual.identity === evidence.expected.identity && evidence.actual.kind === evidence.expected.kind)),
    'IDENTITY', '定位结果缺少已核实的登记主远端与实际 fetch 地址。');
    const file = safeRemoteUrl(effective.url);
    requireThat((file === null) === (evidence.expected.kind === 'network'), 'IDENTITY', '登记的来源类型与实际 fetch 不同。');
    if (file === null) {
      requireThat(!/[?#\\]/u.test(evidence.expected.identity) && !/^[a-z]+:\/\/[^/]*:[^/@]*@/iu.test(evidence.expected.identity),
        'IDENTITY', '使用无凭据的仓库身份。');
      binding.sourceIdentity = evidence.expected.identity;
    } else {
      // A filesystem remote is bound to its resolved location without storing the absolute name.
      binding.sourceIdentity = `file:sha256:${digest(path.resolve(binding.checkout, file))}`;
    }
    binding.remote = { name, url: effective.url };
  } else {
    requireThat(evidence?.type === 'local-only' && evidence.commonDir === binding.commonDir, 'IDENTITY', '缺少本地独有仓库的 common directory 依据。');
  }
  return { binding, git: verifyBinding(binding) };
}

export function openFrozenSource(frozen) {
  return verifyBinding(frozen.binding);
}

function observeRemote(git, remote, ref, hooks) {
  const options = { network: true, hooks };
  const output = git(['ls-remote', '--symref', '--exit-code', '--upload-pack=git-upload-pack', '--', remote, ref], options);
  const entries = lines(output.text).map(line => line.split('\t')).filter(parts => parts.length === 2 && parts[1] === ref);
  const symbolic = entries.filter(([entry]) => entry.startsWith('ref: '));
  const objects = entries.filter(([entry]) => isOid(entry));
  requireThat(objects.length === 1 && (ref !== 'HEAD' || symbolic.length === 1 && isBranchRef(symbolic[0][0].slice(5))),
    'REMOTE_REF', '无法从主远端确认指定引用或默认分支。');
  return {
    ref: ref === 'HEAD' ? symbolic[0][0].slice(5) : ref,
    object: objects[0][0],
    observedAt: new Date().toISOString(),
  };
}

function fetchObject(git, remote, object, hooks, completeHistory) {
  const args = ['fetch', '--upload-pack=git-upload-pack', '--no-tags', '--no-write-fetch-head', '--no-auto-maintenance',
    '--no-prune', '--no-prune-tags', '--no-recurse-submodules', '--refmap='];
  if (completeHistory && value(git, ['rev-parse', '--is-shallow-repository']) === 'true') args.push('--unshallow');
  git([...args, '--', remote, object], { network: true, hooks });
}

function mappedRef(pattern, candidate) {
  const [prefix, suffix] = pattern.split('*');
  if (suffix === undefined) return pattern === candidate ? '' : null;
  if (!candidate.startsWith(prefix) || !candidate.endsWith(suffix) || candidate.length < prefix.length + suffix.length) return null;
  return candidate.slice(prefix.length, candidate.length - suffix.length);
}

function cachedCommit(git, tracking) {
  const fetchRules = lines(git(['config', '--get-all', `remote.${tracking.remote}.fetch`], { accept: [0, 1] }).text);
  const excluded = fetchRules.some(rule => rule.startsWith('^') && mappedRef(rule.slice(1), tracking.ref) !== null);
  const references = new Set(fetchRules.filter(rule => !rule.startsWith('^')).flatMap(rule => {
    const [source, destination] = rule.replace(/^\+/u, '').split(':');
    const match = mappedRef(source, tracking.ref);
    return match === null || !destination?.startsWith('refs/remotes/') ? [] : [destination.replace('*', match)];
  }));
  requireThat(!excluded && references.size === 1, 'OFFLINE_REF', '未找到与同一远端跟踪来源唯一对应的缓存引用。');
  const [ref] = references;
  checkRef(git, ref);
  return resolveCommit(git, ref);
}

export function observeTarget(source, selection, previous) {
  const { git, binding } = source;
  const configured = selection.tracking ?? previous?.tracking;
  if (configured) requireThat(validTracking(configured), 'ARGUMENT', '提供有效的跟踪类型与完整引用。');
  if (configured && configured.kind !== 'remote-branch' || !binding.remote) {
    requireThat(configured?.kind !== 'remote-branch' && !selection.offline && !selection.completeHistory,
      'ARGUMENT', '本地引用使用现场对象，远端缓存及补全仅用于远端分支。');
    let tracking = configured;
    if (!tracking) {
      const ref = value(git, ['symbolic-ref', '--quiet', 'HEAD'], { accept: [0, 1] });
      requireThat(isBranchRef(ref), 'DETACHED_HEAD', '分离 HEAD 需要显式指定本次节点。');
      const head = git(['rev-parse', '--verify', '--quiet', '--end-of-options', 'HEAD^{commit}'], { accept: [0, 1] });
      requireThat(head.status === 0, 'NO_COMMITS', '仓库尚无提交。');
      tracking = { kind: 'local-branch', ref };
    }
    if (!isOid(tracking.ref)) checkRef(git, tracking.ref);
    return { tracking, commit: resolveCommit(git, tracking.ref), observedAt: new Date().toISOString(), freshness: 'local' };
  }
  const remote = binding.remote.name;
  requireThat(!configured || configured.remote === remote, 'IDENTITY', '跟踪的远端须是已核实的登记主远端。');
  if (configured) checkRef(git, configured.ref);
  if (selection.offline) {
    requireThat(previous && configured && sameTracking(previous.tracking, configured) && previous.sourceIdentity === binding.sourceIdentity
      && !selection.completeHistory, 'OFFLINE_REF', '离线需要已经成功保存的同源远端引用。');
    return { tracking: configured, commit: cachedCommit(git, configured), observedAt: new Date().toISOString(), freshness: 'remote-cache' };
  }
  const hooks = fs.mkdtempSync(path.join(os.tmpdir(), 'home-changelog-hooks-'));
  try {
    const target = observeRemote(git, remote, configured?.ref ?? 'HEAD', hooks);
    checkRef(git, target.ref);
    fetchObject(git, remote, target.object, hooks, selection.completeHistory);
    fullCommit(git, target.object);
    verifyBinding(binding);
    return { tracking: { kind: 'remote-branch', remote, ref: target.ref }, commit: target.object,
      observedAt: target.observedAt, freshness: 'remote-observed' };
  } finally { fs.rmdirSync(hooks); }
}

export function resolveInitialBase(source, ref, freshness) {
  requireThat(isRevisionRef(ref), 'ARGUMENT', '起点使用完整 tag 引用或完整 commit OID。');
  if (!isOid(ref)) checkRef(source.git, ref);
  try { return resolveCommit(source.git, ref); }
  catch (error) {
    if (error.code !== 'COMMIT_UNAVAILABLE' || freshness !== 'remote-observed') throw error;
  }
  const { git, binding } = source;
  const hooks = fs.mkdtempSync(path.join(os.tmpdir(), 'home-changelog-hooks-'));
  try {
    const remote = binding.remote.name;
    const object = isOid(ref) ? ref : observeRemote(git, remote, ref, hooks).object;
    fetchObject(git, remote, object, hooks, false);
    return resolveCommit(git, object);
  } finally { fs.rmdirSync(hooks); }
}

export function point(git, commit, observedAt) {
  fullCommit(git, commit);
  const committedAt = value(git, ['show', '-s', '--no-notes', '--no-show-signature', '--format=%cI', commit, '--']);
  requireThat(isInstant(committedAt) && isInstant(observedAt), 'GIT_DATE', '无法确认提交或来源观测时间。');
  return { commit, committedAt, observedAt };
}

export function firstCommitAt(git, head) {
  const dates = lines(value(git, ['log', '--max-parents=0', '--no-notes', '--no-show-signature', '--format=%cI', head, '--']));
  requireThat(dates.length && dates.every(isInstant), 'GIT_DATE', '无法确认完整历史的首个提交时间。');
  return dates.reduce((earliest, time) => Date.parse(time) < Date.parse(earliest) ? time : earliest);
}

export function shallowBoundaries(git) {
  if (value(git, ['rev-parse', '--is-shallow-repository']) === 'false') return new Set();
  const filename = value(git, ['rev-parse', '--path-format=absolute', '--git-path', 'shallow']);
  const ids = lines(fs.readFileSync(filename, 'utf8'));
  requireThat(ids.length && ids.every(isOid), 'SHALLOW_HISTORY', '无法核对 Git 浅历史边界。');
  return new Set(ids);
}

export function listCommits(git, from, to, shallow) {
  if (from) {
    fullCommit(git, from);
    const ancestor = git(['merge-base', '--is-ancestor', from, to], { accept: [0, 1] }).status === 0;
    if (!ancestor) {
      const truncated = shallow.size && lines(value(git, ['rev-list', to])).some(commit => shallow.has(commit));
      requireThat(false, truncated ? 'SHALLOW_HISTORY' : 'DIVERGED',
        truncated ? '浅历史无法证明祖先关系，获取完整的来源历史后重试。' : '上次成功节点不在目标历史中，需核实回退、重写或换源。');
    }
  }
  const revision = from ? `${from}..${to}` : to;
  const commits = lines(value(git, ['rev-list', '--topo-order', '--reverse', revision, '--']));
  requireThat(commits.every(isOid) && commits.length === new Set(commits).size, 'GIT_GRAPH', '提交集合无法完整解析。');
  requireThat(!commits.some(commit => shallow.has(commit)), 'SHALLOW_HISTORY', '完整范围跨越浅边界，补齐对象或改用完整 checkout。');
  return commits;
}

export function headCount(git, to, shallow) {
  if (shallow.size && lines(value(git, ['rev-list', to, '--'])).some(commit => shallow.has(commit))) return null;
  const count = Number(value(git, ['rev-list', '--count', to, '--']));
  requireThat(Number.isSafeInteger(count) && count > 0, 'GIT_GRAPH', '无法核实累计提交数。');
  return count;
}

// Read dates for the entire frozen set in one Git call, including commits with no reportable task.
export function commitDates(git, record) {
  if (record.coverage !== 'complete') return new Map();
  const revision = record.from ? `${record.from.commit}..${record.to.commit}` : record.to.commit;
  const rows = lines(value(git, ['log', '--topo-order', '--reverse', '--no-notes', '--no-show-signature',
    '--format=%H%x09%cI', revision, '--']));
  const dates = new Map();
  for (const row of rows) {
    const [oid, time] = row.split('\t');
    requireThat(isOid(oid) && isInstant(time) && !dates.has(oid), 'GIT_DATE', '无法核对区间的提交日期。');
    dates.set(oid, time);
  }
  return dates;
}

function emptyTree(git) {
  const oid = value(git, ['hash-object', '-t', 'tree', '--stdin'], { input: '' });
  requireThat(isOid(oid), 'GIT_READ', '无法取得当前对象格式的空树。');
  return oid;
}

function diff(git, a, b, options, attributesAt = b) {
  return git(['diff', ...diffOptions, ...options, a ?? emptyTree(git), b, '--'], { attributesAt }).text;
}

function nulFields(output) {
  if (!output) return [];
  requireThat(output.endsWith('\0'), 'GIT_DIFF', 'Git 差异的 NUL 记录不完整。');
  return output.slice(0, -1).split('\0');
}

export function parseNumstat(output) {
  return sumNumstat(nulFields(output));
}

function sumNumstat(fields, exclude = () => false) {
  let linesAdded = 0, linesDeleted = 0;
  for (let index = 0; index < fields.length; index += 1) {
    const row = /^(\d+|-)\t(\d+|-)\t([\s\S]*)$/u.exec(fields[index]);
    requireThat(row && (row[1] === '-') === (row[2] === '-'), 'GIT_DIFF', '无法解析文本行统计。');
    let file = row[3];
    if (!file) {
      requireThat(fields[index + 1] && fields[index + 2], 'GIT_DIFF', '重命名统计缺少路径。');
      file = fields[index + 2];
      index += 2;
    }
    if (row[1] === '-' || exclude(file)) continue;
    linesAdded += Number(row[1]);
    linesDeleted += Number(row[2]);
    requireThat(Number.isSafeInteger(linesAdded) && Number.isSafeInteger(linesDeleted), 'GIT_DIFF', '文本行统计超出精确整数范围。');
  }
  return { linesAdded, linesDeleted };
}

function localAttributes(git) {
  const file = value(git, ['rev-parse', '--path-format=absolute', '--git-path', 'info/attributes']);
  return Boolean(fs.statSync(file, { throwIfNoEntry: false })?.size);
}

// A rebuild and an incremental sample must apply the same text/binary rules.
export function compatibleAttributes(git, previous, head) {
  const sample = previous.rows.find(row => !row.merge);
  if (!sample) return true;
  if ((sample.additions === null) !== localAttributes(git)) return false;
  if (previous.head === head) return true;
  const changed = diff(git, previous.head, head, ['--name-only', '-z', '--no-renames', '--ignore-submodules=all']);
  return !nulFields(changed).some(name => name === '.gitattributes' || name.endsWith('/.gitattributes'));
}

// Each NUL-terminated commit header is followed by zero or more numstat rows.
// Consume both paths for renames, even when a filename itself looks like an OID.
export function contributionRows(git, commits, head, { exclude, publishCommits }) {
  const measurable = !localAttributes(git);
  const rows = [];
  for (let offset = 0; offset < commits.length; offset += 128) {
    const batch = commits.slice(offset, offset + 128);
    const format = '%H%x00%an%x00%ae%x00%cI%x00%P' + (publishCommits ? '%x00%s' : '');
    const fields = nulFields(git(['log', '--no-walk=unsorted', '--stdin', '--root', '--no-notes',
      '--no-show-signature', '--encoding=UTF-8', '--no-use-mailmap', '--no-diff-merges', '--ignore-submodules=all', ...diffOptions,
      '--format=' + format, '--numstat', '-z'], { attributesAt: head, input: batch.join('\n') + '\n' }).text);
    let pos = 0;
    for (const oid of batch) {
      requireThat(fields[pos++] === oid, 'GIT_GRAPH', '贡献明细与冻结提交集合不符。');
      const name = fields[pos++], email = fields[pos++], committedAt = fields[pos++], parents = fields[pos++];
      requireThat(isInstant(committedAt) && (parents === '' || parents?.split(' ').every(isOid)), 'GIT_DATE', '贡献日期或父节点无效。');
      const merge = parents.includes(' ');
      const subject = publishCommits ? fields[pos++] : undefined;
      const start = pos;
      while (pos < fields.length && !isOid(fields[pos])) {
        const field = fields[pos++].replace(/^\n/u, '');
        fields[pos - 1] = field;
        if (/^(?:\d+|-)\t(?:\d+|-)\t$/u.test(field)) pos += 2;
      }
      const { linesAdded } = sumNumstat(fields.slice(start, pos), exclude);
      rows.push({ oid, name, email, committedAt, merge, additions: merge ? 0 : measurable ? linesAdded : null,
        ...(publishCommits && { subject }) });
    }
    requireThat(pos === fields.length, 'GIT_GRAPH', '贡献明细包含非预期提交。');
  }
  return rows;
}

export function measureLines(git, from, to) {
  if (localAttributes(git)) {
    return { linesAdded: null, linesDeleted: null, reason: 'Git info/attributes 会覆盖目标提交的文本属性。' };
  }
  return parseNumstat(diff(git, from, to, ['--numstat', '-z', '--ignore-submodules=all']));
}

function changedFiles(output) {
  const fields = nulFields(output);
  const files = [];
  for (let index = 0; index < fields.length;) {
    const status = fields[index++];
    const from = fields[index++];
    requireThat(/^[A-Z][0-9]*$/u.test(status) && from, 'GIT_DIFF', '无法解析文件变更。');
    if (/^[RC]/u.test(status)) {
      const to = fields[index++];
      requireThat(to, 'GIT_DIFF', '重命名缺少目标路径。');
      files.push({ status, from, path: to });
    } else files.push({ status, path: from });
  }
  return files;
}

export function commitEvidence(git, commit, { patch = false, includeFiles = true } = {}) {
  const log = git(['show', '-s', '--no-notes', '--no-show-signature', '--encoding=UTF-8',
    '--format=%H%x00%P%x00%aI%x00%cI%x00%s%x00%B', commit, '--']).text.split('\0');
  const [oid, rawParents, authoredAt, committedAt, subject, message] = log;
  const parents = rawParents?.split(' ').filter(Boolean);
  requireThat(log.length === 6 && oid === commit && parents?.every(isOid) && isInstant(authoredAt) && isInstant(committedAt),
    'GIT_READ', '提交元数据不完整。');
  // Git hides parents at shallow boundaries. For a selected range those commits
  // were already excluded, so every displayed merge can be compared to each parent.
  const differences = includeFiles ? (parents.length ? parents : [null]).map(parent => ({
    parent,
    files: changedFiles(diff(git, parent, commit, ['--name-status', '-z', '--ignore-submodules=none'])),
    ...(patch ? { patch: diff(git, parent, commit, ['--patch', '--ignore-submodules=dirty', '--submodule=short']) } : {}),
  })) : [];
  return { commit, parents, authoredAt, committedAt, subject, message, differences };
}

export function isReachable(git, commit, from) {
  if (!from) return false;
  fullCommit(git, commit);
  return git(['merge-base', '--is-ancestor', commit, from], { accept: [0, 1] }).status === 0;
}
