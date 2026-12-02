import {
  categories, expectKeys, isLine, isOid, markers, requireThat,
} from './contract.mjs';
import { isReachable } from './git.mjs';

const internalText = /(?:^|[^a-z0-9])[a-f0-9]{7,64}(?![a-z0-9])|[<>]|\]\s*[\[(]|:\/\/|\bwww\.|(?:^|\s)#\d+|\brangeId\b|\bB\.\.H\b/iu;

function displayLine(value) {
  return isLine(value) && !internalText.test(value);
}

export function candidateEntries(candidate, snapshot, git) {
  const { repoId, record, commits } = snapshot;
  if (!commits.length && candidate === undefined) return [];
  expectKeys(candidate, ['repoId', 'rangeId', 'batches', 'entries', 'noSignificantChanges', 'displayName'],
    'CANDIDATE', '候选需提供归属、范围、已处理批次和分类条目。');
  requireThat(candidate.repoId === repoId && candidate.rangeId === record.rangeId,
    'CANDIDATE', '候选项目或冻结区间不匹配。');
  requireThat(candidate.displayName === undefined || displayLine(candidate.displayName), 'DISPLAY', '项目显示名需是单行文字。');
  requireThat(Array.isArray(candidate.batches) && candidate.batches.every(batch => Array.isArray(batch) && batch.length > 0)
    && Array.isArray(candidate.entries), 'CANDIDATE', '候选需列出实际完成的取证批次与分类条目。');
  const wanted = new Set(commits);
  const processed = new Set(candidate.batches.flat());
  requireThat(processed.size === wanted.size && [...processed].every(oid => wanted.has(oid)),
    'COVERAGE', '实际处理的提交集合与冻结范围不同。');
  requireThat(commits.length || !candidate.entries.length, 'CANDIDATE', '基线无需历史摘要。');
  requireThat(!commits.length || candidate.entries.length > 0 || candidate.noSignificantChanges === true,
    'CANDIDATE', '没有需单列的变更时，在候选中确认已复核范围。');
  for (const entry of candidate.entries) {
    expectKeys(entry, ['category', 'area', 'text', 'commits', 'deliveredBy', 'markers', 'relatedCommits', 'added'],
      'CANDIDATE', '条目需提供分类、描述和主要证据。');
    requireThat(categories.includes(entry.category) && displayLine(entry.text),
      'DISPLAY', '条目使用精简分类和单行描述，证据身份单独提供。');
    requireThat(Array.isArray(entry.commits) && entry.commits.length > 0 && entry.commits.every(oid => wanted.has(oid)),
      'COVERAGE', '条目的主要证据须在冻结范围内。');
    requireThat((entry.deliveredBy !== undefined || !entry.area || entry.commits.length === 1)
      && (entry.deliveredBy === undefined || entry.commits.includes(entry.deliveredBy)),
      'COVERAGE', '任务完成节点须属于该条目的主要证据。');
    requireThat(entry.area === undefined || displayLine(entry.area) && entry.area.trim() !== '—' && !/[·*`]/u.test(entry.area),
      'DISPLAY', '模块使用可公开的单行名称，避开 Markdown 标记和中点分隔符。');
    requireThat(entry.added === undefined || entry.category === '功能' && typeof entry.added === 'boolean',
      'CANDIDATE', '仅功能条目可标明是否新增能力。');
    requireThat(entry.markers === undefined || Array.isArray(entry.markers) && entry.markers.every(marker => markers.includes(marker)),
      'DISPLAY', '使用已定义的影响标识。');
    requireThat(entry.relatedCommits === undefined || Array.isArray(entry.relatedCommits)
      && entry.relatedCommits.every(oid => isOid(oid) && !wanted.has(oid) && isReachable(git, oid, record.from?.commit)),
    'COVERAGE', '跨区间关联证据须可从区间起点查到。');
  }
  return candidate.entries;
}

function oneLine(text) {
  return text.trim().replace(/[[\]]/gu, '\\$&');
}

export function section(record, entries) {
  const { displayDates: { from, to }, kind, stats } = record;
  const parts = [`## ${from ? `${from} 至 ${to}` : to}`];
  if (kind === 'delta') {
    if (record.previousRangeId === null) parts.push('指定起点之前的变更未回填。');
    if (record.changeReason) parts.push('本次按新指定的引用继续记录。');
  } else if (kind === 'baseline' || kind === 'rebaseline') {
    const lead = kind === 'rebaseline' ? '重新建立基线。' : record.initialization.mode === 'from' ? '所选初始区间为空。' : '';
    parts.push(`${lead}从 ${to} 开始记录，之前的变更未回填。`);
  }
  if (record.freshness === 'remote-cache') parts.push('本次采用本地缓存，远端新鲜度未验证。');
  const byCategory = new Map(categories.map(category => [category, []]));
  for (const entry of entries) byCategory.get(entry.category).push(entry);
  const columns = ['变更总数', ...categories, '本次提交'];
  const counts = [entries.length, ...categories.map(category => byCategory.get(category).length), stats.rangeCommitCount];
  const features = byCategory.get('功能');
  if (features.length && features.every(entry => typeof entry.added === 'boolean')) {
    columns.push('新增');
    counts.push(features.filter(entry => entry.added).length);
  }
  const row = cells => `| ${cells.join(' | ')} |`;
  parts.push([
    row(columns),
    row(columns.map(() => '---:')),
    row(counts.map(count => count.toLocaleString('en-US'))),
  ].join('\n'));
  for (const [category, group] of byCategory) {
    const items = group.map(entry => {
      const impacts = [...new Set(entry.markers)].map(marker => `**[${marker}]**`).join(' ');
      const source = entry.date ? `${entry.date} · ${entry.area ? oneLine(entry.area) : '—'} · ` : '';
      return `- ${source}${impacts ? `${impacts} ` : ''}${oneLine(entry.text)}`;
    });
    if (items.length) parts.push(`### ${category}`, items.join('\n'));
  }
  if (record.coverage === 'complete' && !entries.length) parts.push('本次没有需单列的变更。');
  return parts.join('\n\n');
}

export function renderNext(before, repoId, displayName, record, entries) {
  const body = section(record, entries);
  if (before === null || !before.length) return Buffer.from(`# ${oneLine(displayName ?? repoId)} 变更日志\n\n${body}\n`);
  let existing;
  try { existing = new TextDecoder('utf-8', { fatal: true, ignoreBOM: true }).decode(before); }
  catch { requireThat(false, 'DOCUMENT_FORMAT', '已有 Markdown 需要可读的 UTF-8 内容，保留原件。'); }
  const start = existing.match(/^\uFEFF?(?:(?:---\r?\n[\s\S]*?\r?\n---(?:\r?\n|$))?(?:[ \t]*\r?\n)*# [^\r\n]+(?:\r?\n|$)|(?:---\r?\n[\s\S]*?\r?\n---(?:\r?\n|$)))/u)?.[0]
    ?? (existing.startsWith('\uFEFF') ? '\uFEFF' : '');
  const at = Buffer.byteLength(start);
  const insertion = `${at && start !== '\uFEFF' ? (start.endsWith('\n') ? '\n' : '\n\n') : ''}${body}\n${at < before.length ? '\n' : ''}`;
  const newline = existing.match(/\r?\n/u)?.[0] ?? '\n';
  return Buffer.concat([
    before.subarray(0, at),
    Buffer.from(insertion.replaceAll('\n', newline)),
    before.subarray(at),
  ]);
}
