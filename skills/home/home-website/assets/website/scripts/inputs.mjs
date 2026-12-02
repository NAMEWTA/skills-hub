import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { parseMarkdown, validDay } from '../site/templates/project-logs.mjs';
import { statistics } from '../site/templates/model.mjs';

const idPattern = /^[a-z0-9][a-z0-9-]*$/u;
const plain = value => !!value && typeof value === 'object' && !Array.isArray(value);
const line = value => typeof value === 'string' && value.trim() && !/[\x00-\x1f\x7f]/u.test(value);
const decode = value => new TextDecoder('utf-8', { fatal: true }).decode(value);
const colors = ['amber', 'teal', 'blue', 'plum', 'coral', 'moss'];
const marks = ['layers', 'signal', 'code', 'folio', 'route', 'book'];

export function directory(filename) {
  const stat = fs.lstatSync(filename, {throwIfNoEntry:false});
  if (stat && !stat.isDirectory()) throw Error('须使用普通目录：' + path.basename(filename));
  return !!stat;
}

export function read(filename) {
  const stat = fs.lstatSync(filename, {throwIfNoEntry:false});
  if (!stat) return null;
  if (!stat.isFile()) throw Error('须使用普通文件：' + path.basename(filename));
  const fd = fs.openSync(filename, fs.constants.O_RDONLY | (fs.constants.O_NOFOLLOW ?? 0));
  try {
    const opened = fs.fstatSync(fd);
    // Windows Node 22 may report an unavailable volume identifier as zero from lstat.
    const sameDevice = opened.dev === stat.dev || process.platform === 'win32' && (!opened.dev || !stat.dev);
    if (!opened.isFile() || opened.ino !== stat.ino || !sameDevice) throw Error('读取期间输入发生变化：' + path.basename(filename));
    return fs.readFileSync(fd);
  } finally {
    fs.closeSync(fd);
  }
}

function checkKeys(value, allowed, label) {
  if (!plain(value) || Object.keys(value).some(key => !allowed.includes(key))) throw Error(label + ' 含未知设置或格式错误。');
}

function https(value) {
  if (!line(value)) throw Error('公开链接须为单行 HTTPS URL。');
  const url = new URL(value);
  if (url.protocol !== 'https:' || url.username || url.password) throw Error('公开链接须为没有凭据的 HTTPS URL。');
  return url.href;
}

function config(value) {
  checkKeys(value, ['title', 'base', 'scope', 'publicGroups', 'overrides'], 'site.config.json');
  const {title, base, scope = 'all', publicGroups = [], overrides = {}} = value;
  if (!line(title) || typeof base !== 'string' || !/^\/(?:[a-zA-Z0-9_-][a-zA-Z0-9._-]*\/)*$/u.test(base) || scope !== 'all') {
    throw Error('设置需要 title、以 / 包围的 base、scope 为 all。');
  }
  if (!Array.isArray(publicGroups) || !publicGroups.every(line) || !plain(overrides)) throw Error('publicGroups 或 overrides 格式错误。');
  const byId = new Map();
  for (const [id, item] of Object.entries(overrides)) {
    if (!idPattern.test(id)) throw Error('overrides 使用登记项目 ID。');
    checkKeys(item, ['hidden','showChangelog','displayName','summary','docsUrl','repoUrl'], id);
    for (const key of ['hidden','showChangelog']) {
      if (Object.hasOwn(item,key) && typeof item[key] !== 'boolean') throw Error(id+' 的 '+key+' 应为布尔值。');
    }
    for (const key of ['displayName','summary']) {
      if (Object.hasOwn(item,key) && !line(item[key])) throw Error(id+' 的 '+key+' 应为单行文字。');
    }
    byId.set(id, {...item, ...(item.docsUrl !== undefined ? {docsUrl:https(item.docsUrl)} : {}), ...(item.repoUrl !== undefined ? {repoUrl:https(item.repoUrl)} : {})});
  }
  return {title, base, publicGroups, byId};
}

function records(value) {
  if (!plain(value) || ![1,2].includes(value.formatVersion) || !Array.isArray(value.repos)) throw Error('repos.json 只支持 v1/v2 的 repos 数组。');
  const seen = new Set();
  for (const repo of value.repos) {
    if (!plain(repo) || typeof repo.id !== 'string' || !idPattern.test(repo.id) || seen.has(repo.id) || !line(repo.purpose)) {
      throw Error('repos.json 含无效或重复的项目 ID，或缺少单行用途。');
    }
    if (repo.groups !== undefined && (!Array.isArray(repo.groups) || !repo.groups.every(line))) throw Error(repo.id+' 的登记分组格式错误。');
    seen.add(repo.id);
  }
  return value.repos;
}

function readState(value) {
  if (value === undefined) return {};
  if (!plain(value) || value.formatVersion !== 1 || !plain(value.projects)) throw Error('changelogs/state.json 格式错误，请用 home-project-changelog 核对。');
  for (const [id, project] of Object.entries(value.projects)) {
    if (!idPattern.test(id) || !plain(project) || !plain(project.initialization) || !Array.isArray(project.ranges)
      || project.lastSuccessfulRangeId !== (project.ranges.at(-1)?.rangeId ?? null)
      || (Object.hasOwn(project,'pending') && !plain(project.pending))
      || !project.ranges.length && !project.pending) {
      throw Error('changelogs/state.json 中 '+id+' 的记录无效，请用 home-project-changelog 核对。');
    }
    const ids = new Set();
    let previous = null;
    for (const range of project.ranges) {
      const dates = range?.displayDates;
      const commits = range?.stats?.rangeCommitCount;
      const head = range?.stats?.totalCommitCountAtHead;
      const baseline = ['baseline','rebaseline'].includes(range?.kind);
      if (!plain(range) || !line(range.rangeId) || ids.has(range.rangeId) || range.previousRangeId !== previous
        || typeof range.savedAt !== 'string' || !Number.isFinite(Date.parse(range.savedAt))
        || !['full-history','delta','baseline','rebaseline'].includes(range.kind)
        || !plain(dates) || !validDay(dates.to) || (dates.from !== null && (!validDay(dates.from) || dates.from > dates.to))
        || !Number.isSafeInteger(commits) || commits < 0 || (baseline && (dates.from !== null || commits !== 0))
        || (head != null && (!Number.isSafeInteger(head) || head < commits))) {
        throw Error('changelogs/state.json 中 '+id+' 的成功区间无效，请用 home-project-changelog 核对。');
      }
      ids.add(range.rangeId);
      previous = range.rangeId;
    }
  }
  return value.projects;
}

function publicText(value, privateValues) {
  let text = value
    .replace(/!?\[([^\]\n]*)\]\([^\n)]*\)/gu, '$1')
    .replace(/^[ \t]*\[[^\]\n]+\]:[^\n]*$/gmu, '〔链接定义〕');
  for (const hidden of privateValues) text = text.replaceAll(hidden, '〔本地资料〕');
  return text.replace(/(?:https?:\/\/|git:\/\/|ssh:\/\/|file:\/\/|ftp:\/\/|mailto:|www\.)[^\s<>，。；、））]+/giu, '〔链接〕')
    .replace(/[\w.-]+@[\w.-]+:[^\s<>，。；、]+/gu,'〔链接〕')
    .replace(/(?:\b[A-Za-z]:[\\/]|(?:\.\.?[\\/])+|(?<![\p{L}\d/])\/(?=[\w.-]+\/)|\\\\(?=[\w.-]+\\))[^\s<>，。；、）]+/gu, '〔本地路径〕')
    .replace(/[\u0000-\u0009\u000b-\u001f\u007f]/gu, ' ');
}

function savedPeriods(id, parsed, dated, saved, warnings) {
  const blocks = parsed.periods.map((legacy,index) => ({legacy, dated:dated?.periods[index]}));
  const oldest = [...blocks].reverse();
  const bodyFor = (block, range) => range.ledger ? block.dated : block.legacy;
  function matches(block, range) {
    const period = bodyFor(block,range);
    const {from,to} = range.displayDates;
    const legacyStart = range.kind === 'full-history' && from === null;
    const baseline = range.kind === 'baseline' || range.kind === 'rebaseline';
    return period.verified && period.to === to && (legacyStart || period.from === from)
      && period.commits === range.stats.rangeCommitCount && period.baseline === baseline;
  }
  function ordered(ranges, periods) {
    const found = [];
    let index = 0;
    for (const range of ranges) {
      while (index < periods.length && !matches(periods[index],range)) index += 1;
      if (index === periods.length) throw Error(id+' 的成功区间无法核对 Markdown 日期、提交数或统计：'+range.displayDates.to+'。');
      found.push(periods[index++]);
    }
    return found;
  }
  // 两个方向分别找最早和最晚的配对。两者都相同时，已保存区间的有序配对才唯一。
  const forward = ordered(saved.ranges,oldest);
  const backward = ordered([...saved.ranges].reverse(),blocks).reverse();
  if (forward.some((period,index) => period !== backward[index])) throw Error(id+' 的成功区间与 Markdown 有多种配对，请先核对原文。');
  if (forward.length !== parsed.periods.length) warnings.push(id+' 有未匹配的日期段，保留在 Home。');
  if (parsed.legacy) warnings.push(id+' 含历史补记，保留在单仓页。');
  const paired = forward.map((block,index) => ({period:bodyFor(block,saved.ranges[index]),range:saved.ranges[index]}));
  for (const {period} of paired) {
    if (period.notes.some(note => /^### |^[-*+] /u.test(note))) warnings.push(id+' '+period.key+' 含额外正文，保留在区间说明。');
  }
  return paired.reverse();
}

function publicPeriod(id, period, range, text) {
  const { ledger } = range;
  let items, commitMonths;
  if (ledger === undefined) {
    items = period.items.map(([category, value, markers]) => [category, text(value), markers]);
  } else {
    const fail = () => { throw Error(id+' 的任务明细与成功记录不一致，请用 home-project-changelog 修订该区间。'); };
    if (ledger?.version !== 1 || !plain(ledger.commitMonths) || !Array.isArray(ledger.tasks)
      || ledger.tasks.length !== period.items.length) fail();
    commitMonths = {};
    let total = 0;
    for (const [month,count] of Object.entries(ledger.commitMonths)) {
      if (!validDay(month+'-01') || !Number.isSafeInteger(count) || count <= 0) fail();
      total += count;
      commitMonths[month] = count;
    }
    if (total !== period.commits) fail();
    const ids = new Set();
    items = period.items.map(([category,value,markers,meta],index) => {
      const task = ledger.tasks[index];
      if (!plain(task) || typeof task.id !== 'string' || !/^task-[0-9a-f]{16}$/u.test(task.id) || ids.has(task.id)
        || !validDay(task.date) || !commitMonths[task.date.slice(0,7)] || task.date !== meta?.date
        || task.area !== meta.area || (task.area !== null && !line(task.area))
        || task.category !== category || task.text !== value || JSON.stringify(task.markers) !== JSON.stringify(markers)) fail();
      ids.add(task.id);
      return [category,text(value),markers,{id:task.id,date:task.date,area:task.area && text(task.area)}];
    });
    const features = ledger.tasks.filter(task => task.category === '功能');
    const added = features.every(task => typeof task.added === 'boolean') ? features.filter(task => task.added).length : null;
    if (period.added !== added) fail();
  }
  const notes = period.notes.map(text);
  return {...period,items,notes,note:notes.join('\n'),commitMonths};
}

export function inputs(website) {
  const home = path.dirname(website);
  const sources = [];
  function take(filename, required = false) {
    const bytes = read(filename);
    if (required && !bytes) {
      if (filename.endsWith('repos.json')) throw Error('缺少 repos.json，请先通过 home-setup 登记项目。');
      throw Error('缺少 '+path.basename(filename)+'。');
    }
    sources.push([filename,bytes ? createHash('sha256').update(bytes).digest('hex') : null]);
    return bytes;
  }
  const parse = (bytes, name) => {
    try { return JSON.parse(decode(bytes)); } catch { throw Error(name+' 无法读取为 UTF-8 JSON。'); }
  };
  const settings = config(parse(take(path.join(website,'site.config.json'),true),'site.config.json'));
  const registered = records(parse(take(path.join(home,'repos.json'),true),'repos.json'));
  const logs = path.join(home,'changelogs');
  directory(logs);
  const stateBytes = take(path.join(logs,'state.json'));
  const state = readState(stateBytes ? parse(stateBytes,'state.json') : undefined);
  const warnings = [], excluded = [];
  const privateValues = [...new Set(registered.flatMap(repo => [
    repo.localPath, repo.remote, repo.backgroundRef,
    ...(Array.isArray(repo.remotes) ? repo.remotes.flatMap(remote => [...(remote?.urls ?? []), ...(remote?.pushUrls ?? [])]) : []),
  ]).filter(value => typeof value === 'string' && value.length >= 3))].sort((a,b) => b.length-a.length);
  const text = value => publicText(value, privateValues);
  const projects = [];
  for (const repo of registered) {
    const {id} = repo;
    const override = settings.byId.get(id) ?? {};
    if (override.hidden) { excluded.push({id, reason:'hidden'}); continue; }
    if (override.showChangelog === false) { excluded.push({id,reason:'changelog-disabled'}); continue; }
    const saved = Object.hasOwn(state,id) ? state[id] : undefined;
    if (!saved) { excluded.push({id,reason:'no-state'}); continue; }
    if (saved.pending) throw Error(id+' 的日志有待确认写入，请先用 home-project-changelog 恢复。');
    const bytes = take(path.join(logs,id+'.md'));
    if (!bytes) throw Error(id+' 的日志正文缺失，请先恢复 Markdown。');
    let body;
    try { body = decode(bytes); } catch { throw Error(id+' 的日志正文需要可读的 UTF-8 Markdown。'); }
    const dated = saved.ranges.some(range=>range.ledger) ? parseMarkdown(body,{datedOnly:true}) : null;
    const parsed = saved.ranges.some(range=>!range.ledger) ? parseMarkdown(body) : dated;
    const periods = savedPeriods(id,parsed,dated,saved,warnings).map(({period,range}) => publicPeriod(id,period,range,text));
    const index = projects.length;
    projects.push({
      id, name:text(override.displayName ?? id), purpose:text(override.summary ?? repo.purpose),
      groups:(repo.groups ?? []).filter(group => settings.publicGroups.includes(group)).map(text),
      color:colors[index % colors.length], mark:marks[index % marks.length], repoUrl:override.repoUrl, docsUrl:override.docsUrl,
      periods, stats:statistics(periods), headCommits:saved.ranges.at(-1).stats.totalCommitCountAtHead ?? null,
      legacy:text(parsed.legacy),
    });
  }
  return {
    model:{title:text(settings.title),base:settings.base,projects},
    inputRevision:JSON.stringify(sources), hasState:Boolean(stateBytes), warnings, excluded
  };
}
