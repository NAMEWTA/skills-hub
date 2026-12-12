import { isDeepStrictEqual } from 'node:util';
import { digest, expectId, isInstant, isOid, requireThat } from './contract.mjs';
import { compatibleAttributes, contributionRows, listCommits, openRoutedSource, shallowBoundaries } from './git.mjs';
import { openStore } from './storage.mjs';

const defaults = ['materials', 'node_modules', 'vendor', 'third_party', 'dist', 'build', 'coverage'];
const decode = bytes => JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(bytes));

function settings(bytes, id) {
  const options = bytes ? decode(bytes).overrides?.[id] ?? {} : {};
  const { excludePaths = null, publishCommits = false } = options;
  requireThat(typeof publishCommits === 'boolean' && (excludePaths === null || Array.isArray(excludePaths)
    && excludePaths.every(p => typeof p === 'string' && p.length && !/[\\\x00-\x1f]/u.test(p)
      && p.replace(/\/$/u, '').split('/').every(part => part && part !== '..' && part !== '.'))),
  'CONFIG', 'excludePaths 需要仓库内的相对路径数组，publishCommits 使用布尔值。');
  return { excludePaths, publishCommits };
}

function checkRows(rows, count, head, publishCommits) {
  const ids = new Set();
  requireThat(Array.isArray(rows) && rows.length === count && rows.every(row => {
    if (!isOid(row?.oid) || ids.has(row.oid) || !isInstant(row.committedAt)
      || typeof row.name !== 'string' || typeof row.email !== 'string' || typeof row.merge !== 'boolean'
      || (publishCommits ? typeof row.subject !== 'string' : Object.hasOwn(row, 'subject'))
      || !(row.additions === null || Number.isSafeInteger(row.additions) && row.additions >= 0)
      || (row.merge && row.additions !== 0)) return false;
    ids.add(row.oid);
    return true;
  }) && (!count || ids.has(head)), 'CONTRIBUTIONS', '贡献明细有缺项或重复，请核对原件并用 --rebuild 重采。');
}

// Bind to the last successful point, never to the checkout's moving HEAD. A new
// baseline cuts off the old history, including when it belongs to a different source.
export function collectContributions(home, route, { rebuild = false } = {}) {
  const id = route?.repoId;
  expectId(id);
  const store = openStore(home);
  const inputs = store.activityInputs(id);
  const { project, previous } = inputs.log;
  requireThat(previous, 'PROJECT_MISSING', '先保存项目日志，再按成功节点采集贡献。');
  const { binding, git } = openRoutedSource(store.root, route);
  requireThat(previous.sourceIdentity === binding.sourceIdentity, 'SOURCE_CHANGED', '登记来源与最新日志不一致。');
  const policy = settings(inputs.config, id);
  const lastBase = project.ranges.findLastIndex(r => r.coverage === 'not-backfilled');
  const start = lastBase >= 0 ? project.ranges[lastBase].to.commit : project.ranges[0].from?.commit ?? null;
  const ranges = project.ranges.slice(lastBase + 1);
  const head = previous.to.commit;
  const count = ranges.reduce((sum, r) => sum + r.stats.rangeCommitCount, 0);
  const base = { schemaVersion: 1, repoId: id, start, head, rangeId: previous.rangeId, policy };
  const old = !rebuild && inputs.before ? decode(inputs.before) : null;
  let rows = [], from = start;
  if (old) {
    const { checksum, ...body } = old;
    requireThat(old.schemaVersion === 1 && old.repoId === id && digest(JSON.stringify(body)) === checksum,
      'CONTRIBUTIONS', '贡献文件已损坏或项目不匹配，请核对备份并用 --rebuild 重采。');
    const prefix = ranges.findIndex(r => r.rangeId === old.rangeId && r.to.commit === old.head);
    if (old.start === start && isDeepStrictEqual(old.policy, policy) && (prefix >= 0 || old.head === head && old.rangeId === previous.rangeId)) {
      checkRows(old.rows, ranges.slice(0, prefix + 1).reduce((n, r) => n + r.stats.rangeCommitCount, 0), old.head, policy.publishCommits);
      if (compatibleAttributes(git, old, head)) {
        if (old.head === head && old.rangeId === previous.rangeId) return { id, status: 'unchanged', count, collected: 0 };
        rows = old.rows;
        from = old.head;
      }
    }
  }
  const commits = from === head ? [] : listCommits(git, from, head, shallowBoundaries(git));
  requireThat(rows.length + commits.length === count, 'COVERAGE', '贡献提交数与已记录区间不符，保留旧原件。');
  const paths = (policy.excludePaths ?? defaults).map(p => p.replace(/\/$/u, ''));
  const exclude = file => paths.some(p => file === p || file.startsWith(p + '/'));
  const delta = contributionRows(git, commits, head, { exclude, publishCommits: policy.publishCommits });
  const body = { ...base, rows: rows.concat(delta) };
  checkRows(body.rows, count, head, policy.publishCommits);
  store.saveActivity(id, { ...body, checksum: digest(JSON.stringify(body)) }, inputs);
  return { id, status: 'saved', count, collected: delta.length };
}
