import { createHash } from 'node:crypto';
import { isDeepStrictEqual } from 'node:util';

export const isObject = value => value !== null && typeof value === 'object' && !Array.isArray(value);
export const isLine = value => typeof value === 'string' && Boolean(value.trim()) && !/[\x00-\x1f\x7f]/u.test(value);
export const isId = value => typeof value === 'string' && /^[a-z0-9][a-z0-9-]*$/u.test(value)
  && !/^(?:con|prn|aux|nul|com[1-9]|lpt[1-9])$/u.test(value);
export const isOid = value => typeof value === 'string' && /^(?:[a-f0-9]{40}|[a-f0-9]{64})$/u.test(value);
export const isDigest = value => typeof value === 'string' && /^[a-f0-9]{64}$/u.test(value);
export const digest = bytes => createHash('sha256').update(bytes).digest('hex');
export const revisionOf = project => project === null ? null : digest(JSON.stringify(project));
export const hasOwn = (object, key) => Object.hasOwn(object, key);
export const isBranchRef = value => isLine(value) && value.startsWith('refs/heads/');
export const isRevisionRef = value => isOid(value) || (isLine(value) && value.startsWith('refs/tags/'));
export const categories = ['功能', '修复', '重构', '优化', '维护'];
export const markers = ['破坏性', '安全', '弃用', '移除', '回退'];
export const lineMetricScope = 'all-git-text-files';

export function requireThat(condition, code, message, details = {}) {
  if (!condition) throw Object.assign(new Error(message), { code, ...details });
}

export function expectId(id) {
  requireThat(isId(id), 'ARGUMENT', '使用 Home 登记的稳定项目 ID。');
}

export function expectKeys(value, keys, code, label) {
  requireThat(isObject(value) && Object.keys(value).every(key => keys.includes(key)), code, label);
}

export function validTracking(value) {
  if (!isObject(value)) return false;
  switch (value.kind) {
    case 'remote-branch': return isLine(value.remote) && isBranchRef(value.ref);
    case 'local-branch': return isBranchRef(value.ref) && !hasOwn(value, 'remote');
    case 'revision': return isRevisionRef(value.ref) && !hasOwn(value, 'remote');
    default: return false;
  }
}

export function sameTracking(a, b) {
  return a.kind === b.kind && a.ref === b.ref && a.remote === b.remote;
}

const formatters = new Map();
export function dateAt(time, timezone) {
  try {
    if (!formatters.has(timezone)) {
      formatters.set(timezone, new Intl.DateTimeFormat('en-CA', {
        timeZone: timezone, year: 'numeric', month: '2-digit', day: '2-digit',
      }));
    }
    const pieces = Object.fromEntries(formatters.get(timezone).formatToParts(new Date(time)).map(part => [part.type, part.value]));
    return `${pieces.year}-${pieces.month}-${pieces.day}`;
  } catch {
    requireThat(false, 'TIMEZONE', '提供有效的 Home 时区与 ISO 8601 时间。');
  }
}

export const isInstant = value => typeof value === 'string'
  && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/u.test(value)
  && Number.isFinite(Date.parse(value));

export function rangeIdFor(id, record) {
  return digest(JSON.stringify([
    id, record.kind, record.sourceIdentity, record.tracking.kind, record.tracking.remote ?? null,
    record.tracking.ref, record.initialization.mode, record.initialization.base, record.previousRangeId,
    record.from?.commit ?? null, record.to.commit,
  ]));
}

export const documentStamp = bytes => ({ exists: bytes !== null, sha256: bytes === null ? null : digest(bytes) });
export const sameStamp = (a, b) => a?.exists === b?.exists && a?.sha256 === b?.sha256;

function validStamp(stamp) {
  return isObject(stamp) && (stamp.exists === true ? isDigest(stamp.sha256) : stamp.exists === false && stamp.sha256 === null);
}

const validPoint = value => isObject(value) && isOid(value.commit) && isInstant(value.committedAt) && isInstant(value.observedAt);
const nonnegative = value => Number.isSafeInteger(value) && value >= 0;
function validDay(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/u.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return Number.isFinite(date.valueOf()) && date.toISOString().slice(0, 10) === value;
}

function validLedger(ledger, count) {
  if (!isObject(ledger) || ledger.version !== 1 || !isObject(ledger.commitMonths) || !Array.isArray(ledger.tasks)) return false;
  const months = Object.entries(ledger.commitMonths);
  if (!months.every(([month, value]) => /^\d{4}-(?:0[1-9]|1[0-2])$/u.test(month) && nonnegative(value) && value > 0)
      || months.reduce((total, [, value]) => total + value, 0) !== count) return false;
  const oidList = values => Array.isArray(values) && values.every(isOid) && new Set(values).size === values.length;
  return new Set(ledger.tasks.map(task => task?.id)).size === ledger.tasks.length
    && (count > 0 || ledger.tasks.length === 0)
    && ledger.tasks.every(task => isObject(task) && typeof task.id === 'string' && /^task-[a-f0-9]{16}$/u.test(task.id)
      && categories.includes(task.category) && isLine(task.text) && (task.area === null || isLine(task.area))
      && validDay(task.date) && hasOwn(ledger.commitMonths, task.date.slice(0, 7))
      && oidList(task.commits) && task.commits.includes(task.deliveredBy)
      && Array.isArray(task.markers) && task.markers.every(marker => markers.includes(marker))
      && (!hasOwn(task, 'added') || task.category === '功能' && typeof task.added === 'boolean')
      && (!hasOwn(task, 'relatedCommits') || oidList(task.relatedCommits)));
}

function validStats(stats, coverage) {
  if (!isObject(stats) || stats.lineMetricScope !== lineMetricScope || !nonnegative(stats.rangeCommitCount)) return false;
  if (!isObject(stats.unavailable) || Object.keys(stats.unavailable).some(key => !['totalCommitCountAtHead', 'linesAdded', 'linesDeleted'].includes(key))) return false;
  const optional = ['totalCommitCountAtHead', 'linesAdded', 'linesDeleted'];
  if (!optional.every(key => stats[key] === null ? isLine(stats.unavailable[key]) : nonnegative(stats[key]) && !hasOwn(stats.unavailable, key))) return false;
  if ((stats.linesAdded === null) !== (stats.linesDeleted === null) || stats.totalCommitCountAtHead !== null && stats.totalCommitCountAtHead < stats.rangeCommitCount) return false;
  return coverage === 'complete' ? stats.rangeCommitCount > 0 : stats.rangeCommitCount === 0 && stats.linesAdded === null;
}

function validInitialization(value) {
  return isObject(value) && (value.mode === 'from' ? isOid(value.base) : ['full-history', 'baseline'].includes(value.mode) && value.base === null);
}

function validRecord(id, entry, previous, initialization, saved) {
  if (!isObject(entry) || !validInitialization(initialization)
      || !validInitialization(entry.initialization)
      || initialization.mode !== entry.initialization.mode || initialization.base !== entry.initialization.base
      || !validPoint(entry.to) || !isLine(entry.sourceIdentity) || !validTracking(entry.tracking)
      || entry.rangeId !== rangeIdFor(id, entry) || entry.previousRangeId !== (previous?.rangeId ?? null)
      || !isInstant(entry.generatedAt) || (saved ? !isInstant(entry.savedAt) : entry.savedAt !== null)
      || (hasOwn(entry, 'collectionAt') && !(isInstant(entry.collectionAt) && new Date(entry.collectionAt).toISOString() === entry.collectionAt))
      || !['remote-observed', 'remote-cache', 'local'].includes(entry.freshness)) return false;
  if (entry.tracking.kind === 'remote-branch' ? entry.freshness === 'local' : entry.freshness !== 'local') return false;
  const complete = ['delta', 'full-history'].includes(entry.kind);
  if (entry.coverage !== (complete ? 'complete' : 'not-backfilled') || !validStats(entry.stats, entry.coverage)) return false;
  if (hasOwn(entry, 'ledger') && !validLedger(entry.ledger, entry.stats.rangeCommitCount)) return false;
  if (hasOwn(entry, 'revisionRequest') && !isDigest(entry.revisionRequest)) return false;
  if (hasOwn(entry, 'revisionDocument') && (!isDigest(entry.revisionDocument) || !isDigest(entry.revisionRequest))) return false;
  if (entry.kind === 'delta') {
    if (!validPoint(entry.from) || entry.from.commit === entry.to.commit) return false;
    if (previous) {
      if (entry.from.commit !== previous.to.commit || entry.sourceIdentity !== previous.sourceIdentity
          || entry.from.observedAt !== previous.to.observedAt || entry.from.committedAt !== previous.to.committedAt
          || (!sameTracking(entry.tracking, previous.tracking) && (!isLine(entry.changeReason) || entry.previousSourceIdentity !== previous.sourceIdentity))) return false;
    } else if (initialization.mode !== 'from' || entry.from.commit !== initialization.base) return false;
  } else if (entry.from !== null) return false;
  if (entry.kind === 'full-history' && (previous || initialization.mode !== entry.kind || entry.stats.rangeCommitCount !== entry.stats.totalCommitCountAtHead)) return false;
  if (entry.kind === 'baseline' && (previous || (initialization.mode !== 'baseline' && initialization.base !== entry.to.commit))) return false;
  if (entry.kind === 'rebaseline' && (!previous || !isLine(entry.changeReason) || entry.previousSourceIdentity !== previous.sourceIdentity)) return false;
  if (!['full-history', 'delta', 'baseline', 'rebaseline'].includes(entry.kind) || !isObject(entry.displayDates) || !isLine(entry.displayDates.timezone)) return false;
  if (hasOwn(entry, 'firstCommitAt') && (entry.kind !== 'full-history' || !isInstant(entry.firstCommitAt))) return false;
  try {
    const { from, to, timezone } = entry.displayDates;
    const startTime = entry.firstCommitAt ?? entry.from?.observedAt;
    const savedStart = startTime ? dateAt(startTime, timezone) : null;
    const explicitStart = !previous && entry.kind === 'delta' && from === dateAt(entry.from.committedAt, timezone);
    return (from === savedStart || explicitStart) && to === dateAt(entry.to.observedAt, timezone);
  } catch { return false; }
}

function sameRevisionRange(before, after) {
  const stable = entry => {
    const { ledger, generatedAt, savedAt, revisionRequest, revisionDocument, ...range } = entry;
    if (range.kind === 'full-history' && !before.firstCommitAt) {
      const { firstCommitAt, ...legacy } = range;
      return { ...legacy, displayDates: { ...legacy.displayDates, from: null } };
    }
    return range;
  };
  return isDeepStrictEqual(stable(before), stable(after));
}

export function validateProjectFile(project, id) {
  const message = `${id} 的项目 JSON 版本、身份或区间无法核对。`;
  const validNotes = notes => Array.isArray(notes) && notes.every(note => typeof note === 'string' && note.trim());
  expectKeys(project, ['schemaVersion', 'repoId', 'initialization', 'lastSuccessfulRangeId', 'ranges', 'notes', 'displayName'],
    'PROJECT_FORMAT', message);
  requireThat(isId(id) && project.repoId === id && project.schemaVersion === 1
    && validInitialization(project.initialization) && Array.isArray(project.ranges)
    && (!hasOwn(project, 'notes') || validNotes(project.notes))
    && (!hasOwn(project, 'displayName') || isLine(project.displayName)), 'PROJECT_FORMAT', message);
  const ids = new Set();
  let previous = null;
  for (const range of project.ranges) {
    expectKeys(range, ['kind', 'sourceIdentity', 'tracking', 'initialization', 'previousRangeId', 'from', 'to',
      'freshness', 'firstCommitAt', 'collectionAt', 'changeReason', 'previousSourceIdentity', 'displayDates', 'coverage', 'stats',
      'rangeId', 'ledger', 'legacy', 'generatedAt', 'savedAt', 'notes', 'revisionRequest'], 'PROJECT_FORMAT', message);
    requireThat(validRecord(id, range, previous, project.initialization, true)
      && !ids.has(range.rangeId)
      && (!hasOwn(range, 'notes') || validNotes(range.notes)), 'PROJECT_FORMAT', message);
    const { legacy } = range;
    requireThat(hasOwn(range, 'ledger') !== hasOwn(range, 'legacy'), 'PROJECT_FORMAT', message);
    if (hasOwn(range, 'legacy')) {
      expectKeys(legacy, ['entries', 'added'], 'PROJECT_FORMAT', message);
      requireThat(Array.isArray(legacy.entries) && legacy.entries.every(entry => isObject(entry)
        && categories.includes(entry.category) && isLine(entry.text) && Array.isArray(entry.markers)
        && entry.markers.every(marker => markers.includes(marker)))
        && (!hasOwn(legacy, 'added') || legacy.added === null || nonnegative(legacy.added)
          && legacy.added <= legacy.entries.filter(entry => entry.category === '功能').length), 'PROJECT_FORMAT', message);
    }
    ids.add(range.rangeId);
    previous = range;
  }
  requireThat(previous !== null && project.lastSuccessfulRangeId === previous.rangeId, 'PROJECT_FORMAT', message);
  return project;
}

export function validateState(state) {
  requireThat(isObject(state) && state.formatVersion === 1 && isObject(state.projects), 'STATE_FORMAT', 'state.json 的版本或 projects 无法核对。');
  for (const [id, project] of Object.entries(state.projects)) {
    const message = `${id} 的成功记录或 pending 无法核对。`;
    requireThat(isId(id) && isObject(project) && validInitialization(project.initialization) && Array.isArray(project.ranges), 'STATE_FORMAT', message);
    let previous = null;
    for (const range of project.ranges) {
      requireThat(validRecord(id, range, previous, project.initialization, true)
        && hasOwn(range, 'revisionRequest') === hasOwn(range, 'revisionDocument'), 'STATE_FORMAT', message);
      previous = range;
    }
    requireThat(project.lastSuccessfulRangeId === (previous?.rangeId ?? null)
      && new Set(project.ranges.map(range => range.rangeId)).size === project.ranges.length, 'STATE_FORMAT', message);
    if (!hasOwn(project, 'pending')) {
      requireThat(previous !== null, 'STATE_FORMAT', message);
      continue;
    }
    const pending = project.pending;
    const { pending: ignored, ...success } = project;
    const revision = pending?.operation === 'revision';
    const target = revision && project.ranges.findIndex(range => range.rangeId === pending.rangeId);
    requireThat(isObject(pending) && isLine(pending.transactionId)
      && (revision || !hasOwn(pending, 'operation'))
      && pending.expectedProjectRevision === revisionOf(previous ? success : null)
      && validStamp(pending.beforeDocument) && validStamp(pending.afterDocument)
      && pending.afterDocument.exists && (revision ? pending.beforeDocument.exists : !sameStamp(pending.beforeDocument, pending.afterDocument))
      && (!revision || target >= 0)
      && validRecord(id, pending.nextRecord, revision ? project.ranges[target - 1] ?? null : previous, project.initialization, false)
      && (!revision || (sameRevisionRange(project.ranges[target], pending.nextRecord)
        && pending.nextRecord.revisionDocument === pending.afterDocument.sha256))
      && pending.rangeId === pending.nextRecord.rangeId, 'STATE_FORMAT', message);
  }
  return state;
}
