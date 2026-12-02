import { isDeepStrictEqual } from 'node:util';
import {
  categories, dateAt, documentStamp, isDigest, requireThat, revisionOf,
} from './contract.mjs';
import { firstCommitAt, listCommits, point, shallowBoundaries } from './git.mjs';
import { section } from './summary.mjs';
import { commitCalendar } from './tasks.mjs';

export function revisionSnapshot(view, frozen, git, rangeId) {
  requireThat(!view.project?.pending, 'PENDING', '该项目存在待恢复写入，先执行 recover。');
  requireThat(isDigest(rangeId), 'ARGUMENT', '提供完整的成功区间 ID。');
  const record = view.project?.ranges.find(range => range.rangeId === rangeId);
  requireThat(record, 'RANGE_NOT_FOUND', '项目中没有该成功区间。');
  requireThat(view.document !== null, 'DOCUMENT_MISSING', '成功记录对应的 Markdown 丢失，先恢复正文。');
  requireThat(record.sourceIdentity === frozen.binding.sourceIdentity, 'SOURCE_CHANGED', '当前已核实的项目来源与历史区间不同。');
  for (const saved of [record.from, record.to].filter(Boolean)) {
    requireThat(isDeepStrictEqual(saved, point(git, saved.commit, saved.observedAt)), 'GIT_RANGE_CHANGED', '历史提交与成功记录不同。');
  }
  const commits = record.coverage === 'complete'
    ? listCommits(git, record.from?.commit, record.to.commit, shallowBoundaries(git)) : [];
  const historyStart = record.kind === 'full-history' ? firstCommitAt(git, record.to.commit) : null;
  requireThat(commits.length === record.stats.rangeCommitCount && (!record.firstCommitAt || historyStart === record.firstCommitAt),
    'GIT_RANGE_CHANGED', '历史区间的提交数或首提交已变化。');
  if (record.ledger) {
    const { days, commitMonths } = commitCalendar(git, record, commits);
    requireThat(isDeepStrictEqual(commitMonths, record.ledger.commitMonths)
      && record.ledger.tasks.every(task => days.get(task.deliveredBy) === task.date && task.commits.every(commit => days.has(commit))),
      'GIT_RANGE_CHANGED', '任务证据与历史区间的提交或日期不同。');
  }
  return {
    status: 'ready', purpose: 'revision', repoId: frozen.repoId, record, commits, frozen, historyStart,
    expected: { projectRevision: revisionOf(view.project), document: documentStamp(view.document) },
  };
}

const titleFor = record => section(record, []).split('\n', 1)[0];
const emptyNotice = '本次没有需单列的变更。';
const failDocument = () => requireThat(false, 'DOCUMENT_FORMAT', '无法唯一识别历史区间的生成内容，保留 Markdown 和成功记录。');

function markdownLines(text) {
  let fence = null;
  let comment = false;
  const frontmatter = text.match(/^---\r?\n[\s\S]*?\r?\n---(?:\r?\n|$)/u)?.[0].length ?? 0;
  return [...text.matchAll(/([^\r\n]*)(\r\n|\n|\r|$)/gu)].filter(match => match[0]).map(match => {
    const [, content, newline] = match;
    const line = { content, newline, start: match.index, end: match.index + match[0].length };
    if (match.index < frontmatter) return { ...line, visible: false };
    if (!fence && (comment || /^ {0,3}<!--/u.test(content))) {
      comment = !content.includes('-->');
      return { ...line, visible: false };
    }
    const delimiter = content.match(/^ {0,3}(`{3,}|~{3,})(.*)$/u);
    const visible = fence === null && delimiter === null;
    if (delimiter) {
      const [, token, rest] = delimiter;
      if (!fence) fence = token;
      else if (fence[0] === token[0] && token.length >= fence.length && !rest.trim()) fence = null;
    }
    return { ...line, visible };
  });
}

function tableAt(lines, index, headers) {
  const signatures = [headers, headers.map((header, offset) => `${header} ${offset ? '---:' : '新增'} |`)];
  const signature = signatures.find(pair => pair.every((header, offset) => lines[index + offset]?.visible && lines[index + offset].content === header));
  if (!signature) return null;
  const row = lines[index + headers.length];
  if (!row?.visible || !row.content.startsWith('|') || !row.content.endsWith('|')) return null;
  const cells = row.content.slice(1,-1).split('|').map(value => value.trim());
  if (!cells.every(value => /^(?:\d+|\d{1,3}(?:,\d{3})+)$/u.test(value))) return null;
  const values = cells.map(value => Number(value.replaceAll(',', '')));
  const commitIndex = categories.length + 1;
  if (values.length !== signature[0].split('|').length - 2 || !values.every(Number.isSafeInteger)
      || values[0] !== values.slice(1, commitIndex).reduce((sum, value) => sum + value, 0)
      || values[commitIndex + 1] > values[1]) return null;
  return { index, end: index + headers.length, values, row };
}

function parseGenerated(record, entries) {
  const lines = section(record, entries).split('\n');
  const tableIndex = lines.findIndex(line => line.startsWith('| '));
  const groups = new Map();
  let category;
  for (const content of lines.slice(tableIndex + 3)) {
    if (content.startsWith('### ')) {
      category = content.slice(4);
      groups.set(category, []);
    } else if (content.startsWith('- ')) groups.get(category).push(content);
  }
  return { headers: lines.slice(tableIndex, tableIndex + 2), row: lines[tableIndex + 2], groups };
}

function locateRanges(lines, ranges, oldRecord, upgraded, headers) {
  const headings = lines.flatMap((line, index) => line.visible && /^ {0,3}#{1,2}(?:\s|$)/u.test(line.content) ? [index] : []);
  const blocks = headings.flatMap((index, order) => {
    const end = headings[order + 1] ?? lines.length;
    const title = lines[index].content;
    if (!/^## \d{4}-\d{2}-\d{2}(?: 至 \d{4}-\d{2}-\d{2})?$/u.test(title)) return [];
    const tables = [];
    for (let position = index + 1; position < end - 2; position++) {
      const table = tableAt(lines, position, headers);
      if (table) tables.push(table);
    }
    return tables.length ? [{ index, end, title, tables }] : [];
  });
  function matches(block, range) {
    const legacy = range.kind === 'full-history' && !range.firstCommitAt;
    const isTarget = range.rangeId === oldRecord.rangeId;
    const legacyTitle = legacy && (isTarget ? block.title === titleFor(upgraded)
      : block.title.endsWith(` 至 ${range.displayDates.to}`));
    return (block.title === titleFor(range) || legacyTitle) && block.tables.length === 1
      && block.tables[0].values[categories.length + 1] === range.stats.rangeCommitCount;
  }
  // Both directions must select the same block. Unrelated hand-written ranges may sit between saved ones.
  function locate(records, candidates) {
    let position = 0;
    for (const range of records) {
      while (position < candidates.length && !matches(candidates[position], range)) position++;
      if (position === candidates.length) failDocument();
      if (range.rangeId === oldRecord.rangeId) return candidates[position];
      position++;
    }
    failDocument();
  }
  const earliest = locate(ranges, [...blocks].reverse());
  const latest = locate([...ranges].reverse(), blocks);
  if (earliest !== latest) failDocument();
  return { ...earliest, table: earliest.tables[0] };
}

export function rewriteRange(before, ranges, oldRecord, record) {
  let text;
  try { text = new TextDecoder('utf-8', { fatal: true, ignoreBOM: true }).decode(before); }
  catch { failDocument(); }
  const bom = text.startsWith('\uFEFF') ? '\uFEFF' : '';
  text = text.slice(bom.length);
  const lines = markdownLines(text);
  const old = parseGenerated(oldRecord, oldRecord.ledger?.tasks ?? []);
  const next = parseGenerated(record, record.ledger.tasks);
  const target = locateRanges(lines, ranges, oldRecord, record, parseGenerated(oldRecord, []).headers);
  const table = target.table;
  const newline = table.row.newline || lines[target.index].newline || '\n';
  const edits = [];
  const replaceLine = (line, replacement) => edits.push({ start: line.start, end: line.end,
    value: replacement === null ? '' : `${replacement}${line.newline}` });
  const insertAfter = (line, contents) => edits.push({ start: line.end, end: line.end,
    value: `${line.newline ? '' : newline}${newline}${contents.join(newline)}${newline}` });
  if (lines[target.index].content !== titleFor(record)) replaceLine(lines[target.index], titleFor(record));
  for (const [offset, content] of next.headers.entries()) {
    const line = lines[table.index + offset];
    if (line.content !== content) replaceLine(line, content);
  }
  if (table.row.content !== next.row) replaceLine(table.row, next.row);

  const groups = new Map();
  const notices = [];
  let group;
  for (const line of lines.slice(table.end + 1, target.end)) {
    if (!line.visible) continue;
    const heading = line.content.match(/^ {0,3}#{3,6}(?:\s|$)/u);
    if (heading) {
      const category = line.content.startsWith('### ') ? line.content.slice(4) : null;
      group = null;
      if (categories.includes(category)) {
        if (groups.has(category)) failDocument();
        group = { heading: line, bullets: [] };
        groups.set(category, group);
      }
    } else if (line.content === emptyNotice) notices.push(line);
    else if (group && line.content.startsWith('- ')) group.bullets.push(line);
  }

  let insertion = table.row;
  for (const [index, category] of categories.entries()) {
    const group = groups.get(category);
    const count = table.values[index + 1];
    // The ledger identifies generated lines exactly. Legacy sections only supply their category counts.
    const generated = oldRecord.ledger ? group?.bullets.filter(line => old.groups.get(category)?.includes(line.content)) ?? []
      : count ? group?.bullets ?? [] : [];
    if (generated.length !== count || oldRecord.ledger && !isDeepStrictEqual(generated.map(line => line.content), old.groups.get(category) ?? [])) failDocument();
    if (oldRecord.ledger && group?.bullets.some(line => /^- \d{4}-\d{2}-\d{2} · .* · /u.test(line.content) && !generated.includes(line))) failDocument();
    if (group && group.heading.start < insertion.start) failDocument();
    const replacements = next.groups.get(category) ?? [];
    if (!group && replacements.length) {
      insertAfter(insertion, [`### ${category}`, '', ...replacements]);
      continue;
    }
    if (!group) continue;
    for (const [slot, line] of generated.entries()) {
      if (replacements[slot] !== line.content) replaceLine(line, replacements[slot] ?? null);
    }
    insertion = generated.at(-1) ?? group.heading;
    if (replacements.length > generated.length) {
      const extra = replacements.slice(generated.length);
      if (generated.length && insertion.newline) {
        edits.push({ start: insertion.end, end: insertion.end, value: `${extra.join(newline)}${newline}` });
      } else insertAfter(insertion, extra);
    }
    if (count && replacements.length === 0) {
      const following = lines.slice(lines.indexOf(group.heading) + 1, target.end);
      const attached = following.findIndex(line => line.visible && /^ {0,3}#{3,6}(?:\s|$)/u.test(line.content));
      const body = following.slice(0, attached === -1 ? following.length : attached);
      if (body.every(line => !line.content.trim() || generated.includes(line))) replaceLine(group.heading, null);
    }
  }
  const hadNotice = oldRecord.coverage === 'complete' && table.values[0] === 0;
  const needsNotice = record.coverage === 'complete' && record.ledger.tasks.length === 0;
  if (hadNotice && notices.length !== 1) failDocument();
  if (hadNotice && !needsNotice) replaceLine(notices[0], null);
  if (!hadNotice && needsNotice) {
    if (notices.length) failDocument();
    insertAfter(insertion, [emptyNotice]);
  }
  edits.sort((a, b) => a.start - b.start || a.end - b.end);
  // Keep all bytes outside the original generated lines and the insertion points.
  let cursor = 0;
  const chunks = [bom];
  for (const edit of edits) {
    if (edit.start < cursor) failDocument();
    chunks.push(text.slice(cursor, edit.start), edit.value);
    cursor = edit.end;
  }
  chunks.push(text.slice(cursor));
  return Buffer.from(chunks.join(''));
}

export function upgradeRange(record, historyStart) {
  if (!historyStart || record.firstCommitAt) return record;
  return { ...record, firstCommitAt: historyStart,
    displayDates: { ...record.displayDates, from: dateAt(historyStart, record.displayDates.timezone) } };
}
