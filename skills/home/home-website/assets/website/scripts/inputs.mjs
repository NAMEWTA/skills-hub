import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { parseMarkdown } from '../site/templates/project-logs.mjs';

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
      || project.ranges.some(range => !plain(range) || typeof range.rangeId !== 'string' || !plain(range.displayDates) || !Number.isSafeInteger(range.stats?.rangeCommitCount))
      || project.lastSuccessfulRangeId !== (project.ranges.at(-1)?.rangeId ?? null)
      || (Object.hasOwn(project,'pending') && !plain(project.pending))
      || !project.ranges.length && !project.pending) {
      throw Error('changelogs/state.json 中 '+id+' 的记录无效，请用 home-project-changelog 核对。');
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

function sourceDiagnostics(id, parsed, saved, warnings) {
  if (parsed.legacy) warnings.push(id+' 含历史补记，保留在单仓页。');
  for (const period of parsed.periods) {
    if (!period.verified) warnings.push(id+' '+period.key+' 的变更计数待核对。');
    else if (period.notes.some(note => /^### |^[-*+] /u.test(note))) warnings.push(id+' '+period.key+' 含额外正文，保留在区间说明。');
  }
  // Compare supported fields only. Some earlier writers stored no first-history start date.
  const comparable = saved?.ranges.filter(range => typeof range.displayDates.to === 'string') ?? [];
  const remaining = [...parsed.periods];
  for (const range of comparable) {
    const index = remaining.findIndex(period => period.to === range.displayDates.to
      && (!range.displayDates.from || period.from === range.displayDates.from) && period.commits === range.stats.rangeCommitCount);
    if (index < 0) warnings.push(id+' 有成功区间无法匹配正文日期与提交数：'+range.displayDates.to+'。');
    else remaining.splice(index, 1);
  }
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
    const showChangelog = override.showChangelog !== false;
    const saved = Object.hasOwn(state,id) ? state[id] : undefined;
    if (showChangelog && saved?.pending) throw Error(id+' 的日志有待确认写入，请先用 home-project-changelog 恢复。');
    const bytes = showChangelog ? take(path.join(logs,id+'.md')) : null;
    if (showChangelog && !bytes && saved?.ranges.length) throw Error(id+' 的日志正文缺失，请先恢复 Markdown。');
    const parsed = bytes ? parseMarkdown(decode(bytes)) : {periods:[], legacy:''};
    sourceDiagnostics(id,parsed, showChangelog ? saved : undefined, warnings);
    if (!showChangelog) excluded.push({id,reason:'changelog-disabled'});
    else if (!bytes) excluded.push({id,reason:'no-log'});
    const periods = parsed.periods.map(period => ({
      ...period, items:period.items.map(([type, value, tags]) => [type,text(value),tags]),
      notes:period.notes.map(text), note:period.notes.map(text).join('\n'),
    }));
    const index = projects.length;
    projects.push({
      id, name:text(override.displayName ?? id), purpose:text(override.summary ?? repo.purpose), showChangelog,
      groups:(repo.groups ?? []).filter(group => settings.publicGroups.includes(group)).map(text),
      color:colors[index % colors.length], mark:marks[index % marks.length], repoUrl:override.repoUrl, docsUrl:override.docsUrl,
      periods, legacy:text(parsed.legacy),
    });
  }
  return {
    model:{title:text(settings.title),base:settings.base,projects},
    inputRevision:JSON.stringify(sources), warnings, excluded
  };
}
