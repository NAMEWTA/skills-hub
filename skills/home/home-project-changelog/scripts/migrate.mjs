#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { isDeepStrictEqual, parseArgs } from 'node:util';
import { fileURLToPath } from 'node:url';
import { digest, isId, requireThat, validateProjectFile, validateState } from './contract.mjs';
import { parseMarkdown } from './legacy-markdown.mjs';
import { openStore } from './storage.mjs';

const decode = bytes => new TextDecoder('utf-8', { fatal: true }).decode(bytes);
const stat = file => fs.lstatSync(file, { throwIfNoEntry: false });

function oldDirectory(root) {
  let current = root;
  for (const name of ['.agents', 'skills-hub', 'home', 'changelogs']) {
    current = path.join(current, name);
    const entry = stat(current);
    if (!entry) return null;
    requireThat(entry.isDirectory() && !entry.isSymbolicLink(), 'UNSAFE_PATH', '旧日志路径须为普通目录。');
  }
  return current;
}

function readOld(root, name) {
  const file = path.join(root, name);
  const entry = stat(file);
  requireThat(entry?.isFile() && !entry.isSymbolicLink(), 'MIGRATION_SOURCE', name+' 缺失或不是普通文件。');
  const descriptor = fs.openSync(file, fs.constants.O_RDONLY | (fs.constants.O_NOFOLLOW ?? 0));
  try {
    const opened = fs.fstatSync(descriptor);
    requireThat(opened.isFile() && opened.ino === entry.ino, 'MIGRATION_SOURCE', name+' 在读取前已变化。');
    const bytes = fs.readFileSync(descriptor);
    requireThat(stat(file)?.ino === opened.ino, 'MIGRATION_SOURCE', name+' 在读取中已变化。');
    return bytes;
  } finally { fs.closeSync(descriptor); }
}

export function convertProject(id, project, document) {
  requireThat(!project.pending, 'LEGACY_PENDING', id+' 有旧版未完成写入，先用原版本 recover 后再迁移。');
  const parsed = parseMarkdown(document);
  const dated = parseMarkdown(document, { datedOnly:true });
  const ranges = project.ranges.map((old, index) => {
    const period = (old.ledger ? dated : parsed).periods[project.ranges.length - 1 - index];
    const {from, to} = old.displayDates;
    const baseline = ['baseline','rebaseline'].includes(old.kind);
    const matches = period?.verified && period.to === to && period.commits === old.stats.rangeCommitCount
      && period.baseline === baseline && (period.from === from || (old.kind === 'full-history' && from === null));
    requireThat(matches && parsed.periods.length === project.ranges.length, 'MIGRATION_SOURCE',
      id+' 的旧日期段、任务数或提交数与成功区间不符，请先核对旧原件。');
    const {revisionDocument, revisionRequest, ...range} = old;
    if (old.ledger) {
      const expected = old.ledger.tasks.map(t => [t.category,t.text,t.markers,{date:t.date,area:t.area}]);
      const features = old.ledger.tasks.filter(task => task.category === '功能');
      const added = features.every(task => typeof task.added === 'boolean') ? features.filter(task=>task.added).length : null;
      requireThat(isDeepStrictEqual(expected, period.items) && period.added === added,
        'MIGRATION_SOURCE', id+' 的旧正文、精确新增统计与任务元数据不一致。');
    } else {
      range.legacy = {entries:period.items.map(([category,text,markers]) => ({category,text,markers})), added:period.added};
    }
    const notes = [...period.notes];
    if (old.kind === 'full-history' && from === null && period.from) notes.unshift('旧日志记载的区间起日为 '+period.from+'。');
    if (notes.length) range.notes = notes;
    return range;
  });
  const result = {schemaVersion:1,repoId:id,initialization:project.initialization,lastSuccessfulRangeId:project.lastSuccessfulRangeId,ranges};
  const body = document.replace(/^\uFEFF/u,'').replace(/^---\r?\n[\s\S]*?\r?\n---(?:\r?\n|$)/u,'');
  const title = body.match(/^\s*# ([^\r\n]+) 变更日志[ \t]*(?:\r?\n|$)/u)?.[1]?.trim();
  if (title && title !== id) result.displayName = title;
  if (parsed.legacy) result.notes = [parsed.legacy];
  validateProjectFile(result,id);
  return result;
}

export function migrate(home, {apply = false, repoIds} = {}) {
  requireThat(repoIds === undefined || Array.isArray(repoIds) && repoIds.every(isId),
    'ARGUMENT', '迁移范围需要有效仓库 ID。');
  const selected = id => !repoIds || repoIds.includes(id);
  const store = openStore(home);
  const root = oldDirectory(store.root);
  if (root === null) return {status:'no-legacy', projects:[], unpaired:[]};
  requireThat(!stat(path.join(root,'.state.lock')), 'LOCK_BUSY', '旧日志写入锁仍在，核实原操作后重试。');
  const names = fs.readdirSync(root);
  const markdown = names.filter(n => n.endsWith('.md') && isId(n.slice(0,-3)) && selected(n.slice(0,-3)));
  if (!names.includes('state.json')) return {status:markdown.length?'unpaired':'no-legacy',projects:[],unpaired:markdown};
  const bytes = readOld(root,'state.json');
  const state = validateState(JSON.parse(decode(bytes)));
  const prepared = Object.entries(state.projects).filter(([id]) => selected(id)).map(([id, project]) => {
    const source = readOld(root,id+'.md');
    const result = convertProject(id,project,decode(source));
    const current = store.view(id).project;
    requireThat(current === null || isDeepStrictEqual(current,result), 'PROJECT_EXISTS', id+' 已有不同的分仓 JSON，保留两个来源。');
    return {id, result, revision:digest(source), exists:current !== null};
  });
  const unpaired = markdown.filter(n => !Object.hasOwn(state.projects,n.slice(0,-3)));
  const projects = [];
  for (const item of prepared) {
    let status = item.exists ? 'already-saved' : 'ready';
    if (apply) {
      requireThat(oldDirectory(store.root) === root && !stat(path.join(root,'.state.lock'))
        && bytes.equals(readOld(root,'state.json')) && digest(readOld(root,item.id+'.md')) === item.revision,
        'MIGRATION_SOURCE', '旧日志在迁移期间已变化，请重新核对。');
      status = store.createProject(item.result).status;
    }
    projects.push({id:item.id, status, ranges:item.result.ranges.length,
      tasks:item.result.ranges.reduce((sum,r) => sum + (r.ledger?.tasks ?? r.legacy.entries).length,0)});
  }
  return {status:apply?'migrated':'preview',projects,unpaired};
}

function isDirectInvocation() {
  if (!process.argv[1]) return false;
  try { return fs.realpathSync.native(process.argv[1]) === fs.realpathSync.native(fileURLToPath(import.meta.url)); }
  catch { return false; }
}

if (isDirectInvocation()) {
  try {
    const {values} = parseArgs({options:{home:{type:'string'},repo:{type:'string',multiple:true},apply:{type:'boolean'},help:{type:'boolean'}}});
    if (values.help) console.log('node scripts/migrate.mjs --home HOME [--repo ID] [--apply]。默认预检，正式转换后保留旧原件。');
    else console.log(JSON.stringify(migrate(values.home,{apply:values.apply,repoIds:values.repo}),null,2));
  } catch (error) { console.error(JSON.stringify({status:'failed',code:error.code,message:error.message})); process.exitCode=1; }
}
