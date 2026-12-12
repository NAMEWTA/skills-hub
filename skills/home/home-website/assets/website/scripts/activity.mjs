import { createHash } from 'node:crypto';
import { isDeepStrictEqual } from 'node:util';

const hash = input => createHash('sha256').update(input).digest('hex');
const word = value => typeof value === 'string' && value.trim() === value && value && !/[\x00-\x1f\x7f]/u.test(value);
const mail = value => value.trim().toLowerCase();
const oid = value => typeof value === 'string' && /^(?:[a-f0-9]{40}|[a-f0-9]{64})$/u.test(value);

function checkShape(obj, keys) {
  if (!obj || typeof obj !== 'object' || Array.isArray(obj) || Object.keys(obj).some(key => !keys.includes(key))) {
    throw Error('contributors.json 含未知字段或格式错误。');
  }
}

// The directory and identities stay local. Only the matched public profile leaves this function.
export function identityMap(config, { validId, text, image }) {
  checkShape(config, ['contributors']);
  if (!Array.isArray(config.contributors)) throw Error('contributors.json 需要 contributors 数组。');
  const known = new Map(), rules = new Map(), pending = new Map();
  for (const person of config.contributors) {
    checkShape(person, ['id', 'displayName', 'identities', 'avatar']);
    const { id, displayName, identities } = person;
    if (!validId(id) || id.startsWith('guest-') || known.has(id) || !word(displayName) || displayName.includes('@')
      || !Array.isArray(identities) || !identities.length) throw Error('贡献者需要唯一稳定 ID、公开名称和非空 identities。');
    known.set(id, person);
    for (const rule of identities) {
      checkShape(rule, ['name', 'email', 'repoId']);
      if (rule.repoId !== undefined && !validId(rule.repoId) || rule.name !== undefined && !word(rule.name)
        || rule.email !== undefined && !word(rule.email) || !rule.email && !(rule.repoId && rule.name)) {
        throw Error(id + ' 的身份需提供邮箱，或同时提供项目 ID 和作者名。');
      }
      const email = rule.email ? mail(rule.email) : '';
      const scope = rule.repoId ?? '';
      const list = rules.get(scope) ?? [];
      for (const other of list) {
        if ((!other.email || !email || email === other.email) && (!rule.name || !other.name || rule.name === other.name)) {
          throw Error('贡献者身份规则重叠，请核对 ' + other.id + ' 和 ' + id + ' 的映射。');
        }
      }
      list.push({ id, email, name: rule.name });
      rules.set(scope, list);
    }
  }
  const resolved = new Map();
  function resolve(repoId, row) {
    const name = row.name.trim(), email = mail(row.email);
    const key = JSON.stringify([repoId, name, email]);
    if (pending.has(key)) pending.get(key).commits++;
    if (resolved.has(key)) return resolved.get(key);
    const find = scope => rules.get(scope)?.find(r => (!r.name || r.name === name) && (!r.email || r.email === email));
    const matched = find(repoId) ?? find('');
    let profile;
    if (matched) {
      const { id, displayName, avatar } = known.get(matched.id);
      profile = { id, name: text(displayName), ...(avatar && { avatar: image(avatar, 'contributors') }) };
    } else {
      // Never infer that two unverified "admin" users from different repositories are the same person.
      // An opaque commit anchor avoids making a public fingerprint of an email address.
      const id = 'guest-' + hash(repoId + '/' + row.oid + '/author').slice(0, 16);
      profile = { id, name: '贡献者 ' + id.slice(-5).toUpperCase(), pending: true };
      pending.set(key, { id, repoId, name, email, commits: 1 });
    }
    resolved.set(key, profile);
    return profile;
  }
  return { resolve, pending };
}

export function calendar(zone) {
  let formatter;
  try {
    formatter = new Intl.DateTimeFormat('en-CA', { timeZone: zone, year: 'numeric', month: '2-digit', day: '2-digit' });
  } catch { throw Error('网站 timezone 需要有效的 IANA 时区。'); }
  return time => {
    const parts = Object.fromEntries(formatter.formatToParts(new Date(time)).map(p => [p.type, p.value]));
    return [parts.year, parts.month, parts.day].join('-');
  };
}

export function activityFor(saved, data, options, { resolve, text, day, warnings }) {
  const id = saved.repoId, latest = saved.ranges.at(-1);
  const empty = reason => {
    warnings.push(id + ' ' + reason);
    return { coverage: 'missing', commits: [], people: [] };
  };
  if (!data) return empty('尚无贡献明细，可激活网站补采。');
  const { checksum, ...body } = data;
  if (data.schemaVersion !== 1 || data.repoId !== id || !Array.isArray(data.rows)
    || hash(JSON.stringify(body)) !== checksum) throw Error(id + ' 贡献文件损坏，请核对后重新采集。');
  const policy = { excludePaths: options.excludePaths ?? null, publishCommits: options.publishCommits ?? false };
  if (latest.to?.commit !== data.head || data.rangeId !== latest.rangeId || !isDeepStrictEqual(data.policy, policy)) {
    return empty('贡献节点或统计设置有变动，重新激活后再计入榜单。');
  }
  const baseline = saved.ranges.findLastIndex(range => range.coverage === 'not-backfilled');
  const ranges = saved.ranges.slice(baseline + 1);
  const start = baseline >= 0 ? saved.ranges[baseline].to.commit : saved.ranges[0].from?.commit ?? null;
  const total = ranges.reduce((sum, r) => sum + r.stats.rangeCommitCount, 0);
  if (data.start !== start || data.rows.length !== total) throw Error(id + ' 的贡献覆盖范围与日志不符。');
  const tasks = new Map();
  for (const range of ranges) for (const task of range.ledger?.tasks ?? []) {
    for (const commit of new Set([...task.commits, ...(task.relatedCommits ?? [])])) {
      if (!tasks.has(commit)) tasks.set(commit, []);
      tasks.get(commit).push({ id: task.id, text: text(task.text) });
    }
  }
  const seen = new Set(), people = new Map();
  const commits = data.rows.map(row => {
    if (!oid(row?.oid) || seen.has(row.oid) || typeof row.name !== 'string' || typeof row.email !== 'string'
      || typeof row.committedAt !== 'string' || !Number.isFinite(Date.parse(row.committedAt)) || typeof row.merge !== 'boolean'
      || row.merge && row.additions !== 0 || !(row.additions === null || Number.isSafeInteger(row.additions) && row.additions >= 0)
      || policy.publishCommits && typeof row.subject !== 'string') throw Error(id + ' 的提交信息不完整或重复。');
    seen.add(row.oid);
    const person = resolve(id, row);
    people.set(person.id, person);
    const related = tasks.get(row.oid) ?? [];
    const title = policy.publishCommits && row.subject ? text(row.subject)
      : related[0]?.text ?? (row.merge ? '合并分支' : '代码提交');
    return {
      instant: Date.parse(row.committedAt), key: 'commit-' + hash(id + '/' + row.oid).slice(0, 16), author: person.id, date: day(row.committedAt),
      title, additions: row.additions, merge: row.merge, tasks: related.map(t => t.id),
      ...(policy.publishCommits && { short: row.oid.slice(0, 12) }),
    };
  });
  if (total && !seen.has(data.head)) throw Error(id + ' 的贡献明细缺少最新提交。');
  for (const range of ranges) for (const task of range.ledger?.tasks ?? []) {
    if (!task.commits.every(c => seen.has(c))) throw Error(id + ' 的任务提交与贡献覆盖不符。');
  }
  commits.reverse().sort((a, b) => b.instant - a.instant);
  for (const commit of commits) delete commit.instant;
  if (start) warnings.push(id + ' 仅统计起点之后的贡献。');
  const asOf = Number.isFinite(Date.parse(latest.to.observedAt)) ? day(latest.to.observedAt) : undefined;
  return { coverage: start ? 'partial' : 'complete', asOf, commits, people: [...people.values()] };
}
