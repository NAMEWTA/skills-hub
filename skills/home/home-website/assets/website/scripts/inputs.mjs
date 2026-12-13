import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { activityFor, calendar, identityMap } from './activity.mjs';
import { validDay } from '../site/templates/project-logs.mjs';
import { categories, statistics } from '../site/templates/model.mjs';

const projectId = value => typeof value === 'string' && /^[a-z0-9][a-z0-9-]*$/u.test(value)
  && !/^(?:con|prn|aux|nul|com[1-9]|lpt[1-9])$/u.test(value);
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
  checkKeys(value, ['title', 'base', 'scope', 'projectIds', 'publicGroups', 'overrides', 'headline', 'intro', 'timezone'], 'site.config.json');
  const {title, base, scope = 'all', projectIds, publicGroups = [], overrides = {}} = value;
  if (!line(title) || typeof base !== 'string' || !/^\/(?:[a-zA-Z0-9_-][a-zA-Z0-9._-]*\/)*$/u.test(base) || scope !== 'all') {
    throw Error('设置需要 title、以 / 包围的 base、scope 为 all。');
  }
  if (!Array.isArray(publicGroups) || !publicGroups.every(line) || !plain(overrides)) throw Error('publicGroups 或 overrides 格式错误。');
  if (projectIds !== undefined && (!Array.isArray(projectIds) || !projectIds.every(projectId)
    || new Set(projectIds).size !== projectIds.length)) throw Error('projectIds 需要无重复的项目 ID 数组。');
  for (const key of ['headline','intro','timezone']) {
    if (value[key] !== undefined && !line(value[key])) throw Error(key+' 需要单行文字。');
  }
  const byId = new Map();
  for (const [id, item] of Object.entries(overrides)) {
    if (!projectId(id)) throw Error('overrides 使用登记项目 ID。');
    checkKeys(item, ['hidden','showChangelog','displayName','summary','docsUrl','repoUrl','submoduleOf','submodulePath',
      'cover','logo','accent','screenshots','version','description','featured','publishCommits','excludePaths'], id);
    for (const key of ['hidden','showChangelog','featured','publishCommits']) {
      if (Object.hasOwn(item,key) && typeof item[key] !== 'boolean') throw Error(id+' 的 '+key+' 应为布尔值。');
    }
    for (const key of ['displayName','summary','version','description','cover','logo']) {
      if (Object.hasOwn(item,key) && !line(item[key])) throw Error(id+' 的 '+key+' 应为单行文字。');
    }
    if (item.accent !== undefined && (typeof item.accent !== 'string' || !/^#[a-f0-9]{6}$/iu.test(item.accent))) {
      throw Error(id+' 的 accent 需要六位十六进制颜色。');
    }
    if (item.screenshots !== undefined && (!Array.isArray(item.screenshots) || !item.screenshots.every(line))) throw Error(id+' 的 screenshots 需要图片路径数组。');
    if (item.excludePaths !== undefined && (!Array.isArray(item.excludePaths) || !item.excludePaths.every(p => line(p)
      && !p.includes('\\') && p.replace(/\/$/u,'').split('/').every(part=>part && part !== '.' && part !== '..')))) {
      throw Error(id+' 的 excludePaths 需要相对路径数组。');
    }
    if (item.submoduleOf !== undefined && (!projectId(item.submoduleOf) || item.submoduleOf === id)) throw Error(id+' 的父项目 ID 无效。');
    if (item.submodulePath !== undefined && (!item.submoduleOf || !line(item.submodulePath) || !item.submodulePath.split('/').every(part => /^[a-zA-Z0-9_-][a-zA-Z0-9._-]*$/u.test(part)))) throw Error(id+' 的子模块相对路径无效。');
    byId.set(id, {...item, ...(item.docsUrl !== undefined ? {docsUrl:https(item.docsUrl)} : {}), ...(item.repoUrl !== undefined ? {repoUrl:https(item.repoUrl)} : {})});
  }
  return {title, base, headline:value.headline, intro:value.intro, timezone:value.timezone, projectIds:projectIds === undefined ? null : new Set(projectIds), publicGroups, byId};
}

function records(value) {
  if (!plain(value) || ![1,2].includes(value.formatVersion) || !Array.isArray(value.repos)) throw Error('repos.json 只支持 v1/v2 的 repos 数组。');
  const seen = new Set();
  for (const repo of value.repos) {
    if (!plain(repo) || !projectId(repo.id) || seen.has(repo.id) || !line(repo.purpose)) {
      throw Error('repos.json 含无效或重复的项目 ID，或缺少单行用途。');
    }
    if (repo.groups !== undefined && (!Array.isArray(repo.groups) || !repo.groups.every(line))) throw Error(repo.id+' 的登记分组格式错误。');
    seen.add(repo.id);
  }
  return value.repos;
}

function publicText(value, privateValues) {
  let text = value
    .replace(/!?\[([^\]\n]*)\]\([^\n)]*\)/gu, '$1')
    .replace(/^[ \t]*\[[^\]\n]+\]:[^\n]*$/gmu, '〔链接定义〕');
  for (const hidden of privateValues) text = text.replaceAll(hidden, '〔本地资料〕');
  return text
    .replace(/(?:https?:\/\/|git:\/\/|ssh:\/\/|file:\/\/|ftp:\/\/|mailto:|www\.)[^\s<>，。；、））]+/giu, '〔链接〕')
    .replace(/[\w.-]+@[\w.-]+:[^\s<>，。；、]+/gu,'〔链接〕')
    .replace(/[\w.+%-]+@[\w.-]+\.[\w-]+/gu,'〔邮箱〕')
    .replace(/(?:\b[A-Za-z]:[\\/]|(?:\.\.?[\\/])+|(?<![\p{L}\d/])\/(?=[\w.-]+\/)|\\\\(?=[\w.-]+\\))[^\s<>，。；、）]+/gu, '〔本地路径〕')
    .replace(/\b(?:[a-f0-9]{40}|[a-f0-9]{64}|(?=[a-f0-9]*\d)(?=[a-f0-9]*[a-f])[a-f0-9]{7,39})\b/giu, '〔提交标识〕')
    .replace(/[\u0000-\u0009\u000b-\u001f\u007f]/gu, ' ');
}

const publicMarkers = ['破坏性', '安全', '弃用', '移除', '回退'];
const oid = value => typeof value === 'string' && /^[0-9a-f]{40}(?:[0-9a-f]{24})?$/u.test(value);
const oidList = values => Array.isArray(values) && values.every(oid) && new Set(values).size === values.length;
const lineCount = value => value == null || Number.isSafeInteger(value) && value >= 0;
const collectionTime = value => typeof value === 'string' && Number.isFinite(Date.parse(value))
  && new Date(value).toISOString() === value;
const notesList = value => Array.isArray(value) && value.every(note => typeof note === 'string' && note.trim());
const validEntry = entry => plain(entry) && categories.includes(entry.category) && line(entry.text)
  && Array.isArray(entry.markers) && entry.markers.every(marker => publicMarkers.includes(marker));

function readProject(id, saved) {
  const fail = label => { throw Error(id+' 的 '+label+' 无效，请用 home-project-changelog 核对。'); };
  if (!plain(saved) || saved.schemaVersion !== 1 || saved.repoId !== id || !plain(saved.initialization) || !Array.isArray(saved.ranges)
    || !saved.ranges.length
    || saved.lastSuccessfulRangeId !== (saved.ranges.at(-1)?.rangeId ?? null)
    || saved.notes !== undefined && !notesList(saved.notes)
    || saved.displayName !== undefined && !line(saved.displayName)) fail('项目 JSON');
  if (Object.hasOwn(saved,'pending')) throw Error(id+' 的日志有待确认写入，请先用 home-project-changelog 恢复。');
  let previous = null;
  const rangeIds = new Set();
  const taskIds = new Set();
  for (const range of saved.ranges) {
    const dates = range?.displayDates;
    const count = range?.stats?.rangeCommitCount;
    const head = range?.stats?.totalCommitCountAtHead;
    const baseline = ['baseline','rebaseline'].includes(range?.kind);
    if (!plain(range) || !line(range.rangeId) || rangeIds.has(range.rangeId) || range.previousRangeId !== previous
      || typeof range.savedAt !== 'string' || !Number.isFinite(Date.parse(range.savedAt))
      || !['full-history','delta','baseline','rebaseline'].includes(range.kind)
      || range.coverage !== (baseline ? 'not-backfilled' : 'complete')
      || !plain(dates) || !validDay(dates.to) || (dates.from !== null && (!validDay(dates.from) || dates.from > dates.to))
      || !Number.isSafeInteger(count) || (baseline ? (dates.from !== null || count !== 0) : count <= 0)
      || (head !== null && (!Number.isSafeInteger(head) || head < count))
      || (range.collectionAt !== undefined && !collectionTime(range.collectionAt))
      || !lineCount(range.stats.linesAdded) || !lineCount(range.stats.linesDeleted)
      || range.notes !== undefined && !notesList(range.notes)
      || Object.hasOwn(range,'ledger') === Object.hasOwn(range,'legacy')) fail('成功区间');
    rangeIds.add(range.rangeId);
    previous = range.rangeId;

    if (Object.hasOwn(range,'legacy')) {
      const {legacy} = range;
      if (!plain(legacy) || !Array.isArray(legacy.entries) || !legacy.entries.every(validEntry)
        || baseline && legacy.entries.length
        || legacy.added != null && (!Number.isSafeInteger(legacy.added) || legacy.added < 0
          || legacy.added > legacy.entries.filter(entry => entry.category === '功能').length)) fail('历史补记');
      continue;
    }
    const {ledger} = range;
    if (!plain(ledger) || ledger.version !== 1 || !plain(ledger.commitMonths) || !Array.isArray(ledger.tasks)) fail('任务明细');
    const months = Object.entries(ledger.commitMonths);
    if (!months.every(([month,amount]) => validDay(month+'-01') && Number.isSafeInteger(amount) && amount > 0)
      || months.reduce((total,[,amount]) => total + amount,0) !== count
      || baseline && ledger.tasks.length) fail('任务明细');
    for (const task of ledger.tasks) {
      if (!validEntry(task) || typeof task.id !== 'string' || !/^task-[0-9a-f]{16}$/u.test(task.id) || taskIds.has(task.id)
        || !validDay(task.date) || !Object.hasOwn(ledger.commitMonths,task.date.slice(0,7))
        || task.area !== null && !line(task.area) || !oidList(task.commits) || !task.commits.includes(task.deliveredBy)
        || task.relatedCommits !== undefined && !oidList(task.relatedCommits)
        || task.added !== undefined && (task.category !== '功能' || typeof task.added !== 'boolean')) fail('任务明细');
      taskIds.add(task.id);
    }
  }
  return saved;
}

function publicPeriods(project, text) {
  const occurrences = new Map();
  return project.ranges.map(range => {
    const { from, to } = range.displayDates;
    const pair = (from ?? 'single')+'_'+to;
    const occurrence = (occurrences.get(pair) ?? 0) + 1;
    occurrences.set(pair,occurrence);
    const notes = (range.notes ?? []).map(text);
    const entries = range.ledger?.tasks ?? range.legacy.entries;
    const items = entries.map(({id,category,text:body,markers,date,area}) => range.ledger
      ? [category,text(body),markers,{id,date,area:area === null ? null : text(area)}]
      : [category,text(body),markers]);
    const features = entries.filter(entry => entry.category === '功能');
    const added = range.ledger
      ? (features.every(entry => typeof entry.added === 'boolean') ? features.filter(entry => entry.added).length : null)
      : (Object.hasOwn(range.legacy,'added') ? range.legacy.added : features.length ? null : 0);
    return {
      key:pair+'-'+occurrence,from,to,items,notes,note:notes.join('\n'),commits:range.stats.rangeCommitCount,added,
      collectionAt:range.collectionAt, timezone:range.displayDates.timezone,
      linesAdded:range.stats.linesAdded ?? null, linesDeleted:range.stats.linesDeleted ?? null,
      coverage:range.coverage,baseline:range.coverage === 'not-backfilled',commitMonths:range.ledger?.commitMonths,
    };
  }).reverse();
}

export function inputs(website, {checkOnly = false} = {}) {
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
  const registry = parse(take(path.join(home,'repos.json'),true),'repos.json');
  const registered = records(registry);
  if (registry.projectNames !== undefined && (!plain(registry.projectNames) || Object.entries(registry.projectNames)
    .some(([id, name]) => !/^[a-z0-9][a-z0-9-]*$/u.test(id) || !line(name) || name.trim() !== name))) throw Error('repos.json 的 projectNames 需要稳定 ID 与单行首选名称。');
  const names = new Map(Object.entries(registry.projectNames ?? {}));
  const logs = path.join(website,'changelogs');
  directory(logs);
  const warnings = [], excluded = [], eligible = [], needsGeneration = [];
  const privateValues = [...new Set(registered.flatMap(repo => [
    repo.localPath, repo.remote, repo.backgroundRef,
    ...(Array.isArray(repo.remotes) ? repo.remotes.flatMap(remote => [...(remote?.urls ?? []), ...(remote?.pushUrls ?? [])]) : []),
  ]).filter(value => typeof value === 'string' && value.length >= 3))].sort((a,b) => b.length-a.length);
  const text = value => publicText(value, privateValues);
  const projects = [], media = new Map();
  const image = (filename, kind) => {
    if (typeof filename !== 'string' || !filename.startsWith('assets/' + kind + '/')
      || !/^assets\/(?:projects|contributors)\/(?:[A-Za-z0-9_-]+\/)*[a-zA-Z0-9_-][a-zA-Z0-9._-]*\.(png|jpe?g|webp|avif)$/iu.test(filename)) {
      throw Error('图片须使用 assets/' + kind + '/ 下的 PNG、JPEG、WebP 或 AVIF 文件。');
    }
    let folder = website;
    for (const part of filename.split('/').slice(0, -1)) {
      folder = path.join(folder, part);
      if (!directory(folder)) throw Error('未找到图片目录 ' + part);
    }
    const bytes = take(path.join(website,filename),true);
    const type = filename.split('.').at(-1).toLowerCase();
    const good = type === 'png' ? bytes.subarray(0,8).toString('hex') === '89504e470d0a1a0a'
      : type === 'webp' ? bytes.toString('latin1',0,4) === 'RIFF' && bytes.toString('latin1',8,12) === 'WEBP'
      : type === 'avif' ? /^ftypavi[fs]$/u.test(bytes.toString('latin1',4,12))
      : bytes.subarray(0,3).toString('hex') === 'ffd8ff';
    if (!good) throw Error('图片内容与扩展名不符 ' + filename);
    const name = 'home-assets/media/' + createHash('sha256').update(bytes).digest('hex').slice(0,24) + '.' + type;
    media.set(name, bytes);
    return name;
  };
  const mapping = take(path.join(website,'contributors.json'));
  const { resolve, pending } = identityMap(mapping ? parse(mapping,'contributors.json') : {contributors:[]},
    { validId:projectId, text, image });
  const activityRoot = path.join(website,'contributions');
  directory(activityRoot);
  const activitySources = [];
  const registeredIds = new Set(registered.map(repo => repo.id));
  const candidates = [...registered];
  for (const [id, item] of settings.byId) {
    if (!item.submoduleOf) continue;
    if (!registeredIds.has(item.submoduleOf) || settings.byId.get(item.submoduleOf)?.submoduleOf) throw Error(id+' 需要已登记的顶层父项目。');
    if (!registeredIds.has(id)) candidates.push({id,purpose:item.summary ?? item.submoduleOf+' 的 Git 子模块'});
  }
  for (const id of settings.projectIds ?? []) {
    if (!registeredIds.has(id) && !settings.byId.get(id)?.submoduleOf) candidates.push({id,purpose:'',sourceOnly:true});
  }
  for (const repo of candidates) {
    const {id} = repo;
    const parent = settings.byId.get(id)?.submoduleOf;
    const parentSettings = settings.byId.get(parent);
    if (parentSettings?.hidden || parentSettings?.showChangelog === false) { excluded.push({id,reason:'parent-hidden'}); continue; }
    if (settings.projectIds && !settings.projectIds.has(id) && !settings.projectIds.has(parent)) { excluded.push({id,reason:'outside-scope'}); continue; }
    const override = settings.byId.get(id) ?? {};
    if (override.hidden) { excluded.push({id,reason:'hidden'}); continue; }
    if (override.showChangelog === false) { excluded.push({id,reason:'changelog-disabled'}); continue; }
    const filename = id+'.json';
    const source = '.agents/skills-hub/home/website/changelogs/'+filename;
    const bytes = take(path.join(logs,filename));
    const saved = bytes && readProject(id,parse(bytes,filename));
    const status = saved ? 'saved' : 'missing';
    eligible.push({id,source,status,...(repo.sourceOnly && {sourceOnly:true}),...(parent && {parent,submodulePath:override.submodulePath ?? id})});
    if (status !== 'saved') {
      needsGeneration.push({id,source,reason:status});
      excluded.push({id,reason:'no-changelog'});
      continue;
    }
    if (checkOnly) continue;
    const periods = publicPeriods(saved,text);
    const activityBytes = take(path.join(activityRoot,filename));
    activitySources.push({ saved, override, data:activityBytes && parse(activityBytes,'contributions/'+filename) });
    if (saved.ranges.some(range => range.legacy)) warnings.push(id+' 含缺少任务证据的历史区间，保留原统计。');
    const index = projects.length;
    projects.push({
      id, parent, name:text(names.get(id) ?? override.displayName ?? saved.displayName ?? id),purpose:text(override.summary ?? repo.purpose),
      groups:(repo.groups ?? []).filter(group => settings.publicGroups.includes(group)).map(text),
      color:colors[index % colors.length],mark:marks[index % marks.length],repoUrl:override.repoUrl,docsUrl:override.docsUrl,
      featured:override.featured, version:override.version && text(override.version), description:override.description && text(override.description),
      logo:override.logo && image(override.logo,'projects'), cover:override.cover && image(override.cover,'projects'),
      screenshots:override.screenshots?.map(file => image(file,'projects')), accent:override.accent,
      periods,stats:statistics(periods),headCommits:saved.ranges.at(-1).stats.totalCommitCountAtHead,
      legacy:(saved.notes ?? []).map(text).join('\n'),
    });
  }
  const timezone = settings.timezone ?? projects.find(p=>p.periods[0]?.timezone)?.periods[0].timezone ?? 'UTC';
  const day = calendar(timezone);
  for (const [index, project] of projects.entries()) {
    const { saved, override, data } = activitySources[index];
    project.activity = activityFor(saved, data, override, { resolve, text, day, warnings });
  }
  return {
    model:{title:text(settings.title),base:settings.base,projects,timezone,
      headline:settings.headline && text(settings.headline),intro:settings.intro && text(settings.intro),media:[...media.keys()]},
    media, pending:[...pending.values()],
    inputRevision:JSON.stringify(sources),eligible,needsGeneration,warnings,excluded,
  };
}
