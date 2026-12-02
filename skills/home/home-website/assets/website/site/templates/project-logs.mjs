import { categories, itemId, statistics } from './model.mjs';

const tags = ['破坏性', '安全', '弃用', '移除', '回退'];
const columns = ['变更总数', ...categories, '本次提交'];
const dateTitle = /^## (\d{4}-\d{2}-\d{2})(?: 至 (\d{4}-\d{2}-\d{2}))?$/u;
const splitCells = line => line.trim().slice(1,-1).split('|').map(word => word.trim());
export function validDay(day) {
  if (typeof day !== 'string' || !/^\d{4}-\d{2}-\d{2}$/u.test(day)) return false;
  const ms = Date.parse(day + 'T00:00:00Z');
  return Number.isFinite(ms) && new Date(ms).toISOString().slice(0,10) === day;
}
function tableAt(lines, i) {
  if (!lines[i]?.startsWith('|') || !lines[i+1]?.startsWith('|') || !lines[i+2]?.startsWith('|')) return null;
  const headers = splitCells(lines[i]), values = splitCells(lines[i+2]);
  const expected = headers.includes('新增') ? [...columns, '新增'] : columns;
  const separators = splitCells(lines[i+1]);
  if (headers.length !== expected.length || headers.length !== values.length || !expected.every(key=>headers.includes(key))) return null;
  if (separators.length !== headers.length || !separators.every(cell=>/^:?-{3,}:?$/u.test(cell))) return null;
  if (!values.every(val=>/^(?:\d+|\d{1,3}(?:,\d{3})+)$/u.test(val) && Number.isSafeInteger(Number(val.replaceAll(',',''))))) return null;
  return Object.fromEntries(headers.map((key,index)=>[key,Number(values[index].replaceAll(',',''))]));
}
function entry(category, body) {
  const markers = [];
  const dated = /^(\d{4}-\d{2}-\d{2}) · (.+?) · (.+)$/u.exec(body);
  const unescape = value => value.replace(/\\([\[\]])/gu,'$1');
  const meta = dated && validDay(dated[1]) ? {date:dated[1],area:dated[2] === '—' ? null : unescape(dated[2])} : null;
  let text = meta ? dated[3] : body;
  while (true) {
    const match = /^\*\*\[([^\]]+)\]\*\*\s+/u.exec(text);
    if (!match || !tags.includes(match[1])) break;
    markers.push(match[1]);
    text = text.slice(match[0].length);
  }
  return meta ? [category,unescape(text),markers,meta] : [category,unescape(text),markers];
}
function parsePeriod(title, lines, datedOnly) {
  let group = '', totals = null, originalTable = '', fence = '';
  const items = [], notes = [];
  for (let i=0; i<lines.length; i++) {
    const line = lines[i].trim();
    if (!line) continue;
    const delimiter = /^\s*(\x60{3,}|~{3,})/u.exec(line);
    if (delimiter || fence) {
      if (delimiter && !fence) fence=delimiter[1];
      else if (delimiter && delimiter[1][0]===fence[0] && delimiter[1].length>=fence.length) fence='';
      notes.push(line);
      continue;
    }
    const table = tableAt(lines,i);
    if (table) { totals=table; originalTable=lines.slice(i,i+3).join('\n'); i+=2; group=''; continue; }
    if (line.startsWith('### ')) {
      group = line.slice(4);
      if (!categories.includes(group)) notes.push(line);
    } else if (categories.includes(group) && line.startsWith('- ')) {
      const task = entry(group,line.slice(2));
      if (datedOnly && !task[3]) notes.push(line);
      else items.push(task);
    } else notes.push(line);
  }
  const from = title[2] ? title[1] : null, to = title[2] ?? title[1];
  const countsOK = totals && totals['变更总数'] === items.length &&
    (totals['新增'] === undefined || totals['新增'] <= totals['功能']) &&
    categories.every(category=>totals[category] === items.filter(([name])=>name===category).length);
  if (originalTable && !countsOK) notes.push('原文统计待核对\n'+originalTable);
  return {
    from, to, items, notes, note:notes.join('\n'), commits:totals?.['本次提交'] ?? null,
    added:countsOK ? totals['新增'] ?? (totals['功能'] === 0 ? 0 : null) : null,
    verified:Boolean(countsOK), baseline:!items.length && totals?.['本次提交'] === 0 && notes.some(note=>/基线|之前的变更未回填/u.test(note)),
  };
}

export function parseMarkdown(body, {datedOnly = false} = {}) {
  const ranges = [], legacy = [];
  let header = null, block = [], fence = '', comment = false;
  function flush() {
    if (header) ranges.push(parsePeriod(header,block,datedOnly));
    else legacy.push(...block);
    block = [];
  }
  const visibleBody = body.replace(/^\uFEFF/u,'').replace(/^---\r?\n[\s\S]*?\r?\n---(?:\r?\n|$)/u,'');
  for (let line of visibleBody.split(/\r?\n/u)) {
    if (!fence && (comment || /^ {0,3}<!--/u.test(line))) {
      const end = line.indexOf('-->');
      comment = end < 0;
      if (comment) continue;
      line = line.slice(end + 3);
      if (!line.trim()) continue;
    }
    const fenceStart = /^\s*(\x60{3,}|~{3,})/u.exec(line);
    if (fenceStart) {
      if (!fence) fence = fenceStart[1];
      else if (fenceStart[1][0] === fence[0] && fenceStart[1].length >= fence.length) fence = '';
      block.push(line);
      continue;
    }
    if (!fence && line.startsWith('## ')) {
      flush();
      const match = dateTitle.exec(line.trim());
      header = match && validDay(match[1]) && (!match[2] || validDay(match[2]) && match[2]>=match[1]) ? match : null;
      if (!header) block.push(line);
    } else if (header || block.length || !line.startsWith('# ')) block.push(line);
  }
  flush();
  const occurrences = new Map();
  for (const period of [...ranges].reverse()) {
    const pair = (period.from ?? 'single') + '_' + period.to;
    const number = (occurrences.get(pair) ?? 0) + 1;
    occurrences.set(pair,number);
    period.key = pair+'-'+number;
  }
  return {periods:ranges,legacy:legacy.join('\n').trim()};
}

export function publicProject(project) {
  return {
    schemaVersion:2,id:project.id,name:project.name,purpose:project.purpose,headCommits:project.headCommits,
    groups:project.groups, ...(project.docsUrl ? {docsUrl:project.docsUrl} : {}), ...(project.repoUrl ? {repoUrl:project.repoUrl} : {}),
    stats:statistics(project.periods),
    ranges:project.periods.map(period=>({
      key:period.key,from:period.from,to:period.to,baseline:!!period.baseline,
      stats:statistics([period]),
      notes:period.notes ?? (period.note ? [period.note] : []),
      commitMonths:period.commitMonths ?? null,
      entries:period.items.map(([category,text,markers=[],meta],i)=>({
        key:itemId(period,i),category,text,markers,date:meta?.date ?? null,area:meta?.area ?? null,
      })),
    })),
    ...(project.legacy ? {legacy:project.legacy} : {}),
  };
}
