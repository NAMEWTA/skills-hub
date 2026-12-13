import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { spawnSync } from 'node:child_process';
import { parseArgs } from 'node:util';
import { fileURLToPath } from 'node:url';
import { directory, inputs, read } from './inputs.mjs';
import { fingerprint, manifest, validateArtifact } from './artifact.mjs';
import { render } from './render.mjs';
import { preview } from './preview.mjs';
import { statistics } from '../site/templates/model.mjs';
import { projectData } from '../site/templates/metrics.mjs';

const website = fileURLToPath(new URL('../', import.meta.url));
const cache = path.join(website,'.cache');
const dist = path.join(website,'dist');
const previous = path.join(cache,'previous-dist');
const previousMeta = path.join(cache,'previous.json');
const lock = path.join(website,'.refresh.lock');
const meta = path.join(cache,'current.json');
const retry = 'node .agents/skills-hub/home/website/scripts/site.mjs refresh';

function mkdir(target) {
  if (!directory(target)) fs.mkdirSync(target);
}
function pidState() {
  const bytes = read(path.join(lock,'owner.json'));
  const owner = bytes && JSON.parse(bytes);
  if (owner?.host !== os.hostname() || !Number.isInteger(owner.pid) || owner.pid <= 0) return 'unknown';
  try { process.kill(owner.pid,0); return 'running'; }
  catch (error) { return error.code === 'ESRCH' ? 'stopped' : 'unknown'; }
}
function acquire(wait) {
  const deadline = Date.now() + wait;
  for (;;) {
    try { fs.mkdirSync(lock); break; }
    catch (error) {
      if (error.code !== 'EEXIST') throw error;
      if (!directory(lock)) continue;
      if (Date.now() >= deadline) throw Error('另有刷新在运行或上次异常退出。确认旧进程已结束后可运行 recover。');
      Atomics.wait(new Int32Array(new SharedArrayBuffer(4)),0,0,100);
    }
  }
  try { fs.writeFileSync(path.join(lock,'owner.json'),JSON.stringify({host:os.hostname(),pid:process.pid}),{flag:'wx'}); }
  catch (error) { fs.rmdirSync(lock); throw error; }
}
function release() {
  fs.unlinkSync(path.join(lock,'owner.json'));
  fs.rmdirSync(lock);
}
function restoreDist() {
  if (!directory(previous) || directory(dist)) return;
  const record = read(previousMeta);
  if (record) fs.renameSync(previousMeta,meta);
  fs.renameSync(previous,dist);
}
function current() {
  const bytes = read(meta);
  if (!bytes) return null;
  try { return JSON.parse(bytes); } catch { return null; }
}
function artifactMatches(fingerprintValue, record) {
  if (record?.fingerprint !== fingerprintValue || !Array.isArray(record.files) || !directory(dist)) return false;
  return JSON.stringify(manifest(dist)) === JSON.stringify(record.files);
}
function guardSources(record, needsGeneration) {
  if (!needsGeneration.length) return;
  let projectIds = record?.projects;
  if (!Array.isArray(projectIds)) {
    const catalog = directory(dist) && directory(path.join(dist,'data')) && read(path.join(dist,'data','catalog.json'));
    projectIds = catalog ? JSON.parse(catalog).projects.filter(project => project.ranges > 0).map(project => project.id) : [];
  }
  const published = new Set(projectIds);
  const missing = needsGeneration.filter(({id}) => published.has(id));
  if (missing.length) {
    throw Error('已构建的项目缺少成功日志，请先恢复或用 home-project-changelog 生成：'+missing.map(({source}) => source).join('、')+'。');
  }
}
function publish(candidate, record, run) {
  const tempMeta = path.join(run,'current.json');
  fs.writeFileSync(tempMeta,JSON.stringify(record)+'\n');
  if (directory(previous)) fs.rmSync(previous,{recursive:true});
  const displaced = directory(dist);
  if (displaced) {
    const metadata = read(meta);
    if (metadata) {
      const tempPrevious = path.join(run,'previous.json');
      fs.writeFileSync(tempPrevious,metadata);
      fs.renameSync(tempPrevious,previousMeta);
    } else if (read(previousMeta)) fs.unlinkSync(previousMeta);
    fs.renameSync(dist,previous);
  }
  let swapped = false;
  try {
    fs.renameSync(candidate,dist);
    swapped = true;
    fs.renameSync(tempMeta,meta);
  } catch (error) {
    if (swapped) fs.renameSync(dist,candidate);
    if (displaced) fs.renameSync(previous,dist);
    throw error;
  }
}

function refresh(force) {
  mkdir(cache);
  // Acquire before reading sources so a waiting refresh always builds from the newest Home state.
  acquire(60_000);
  let run;
  try {
    restoreDist();
    const snapshot = inputs(website);
    const {model,warnings,excluded,needsGeneration,media,pending} = snapshot;
    const before = current();
    guardSources(before,needsGeneration);
    const key = fingerprint(website,model);
    const projectIds = model.projects.map(project=>project.id);
    const stats = statistics(model.projects.flatMap(project=>project.periods));
    const people = projectData(model.projects);
    const contributionStats = {
      contributors:people.ranking.length, commits:people.totals.commits, additions:people.totals.additions,
      unmapped:pending.length,
      missing:model.projects.filter(p=>p.activity.coverage === 'missing').map(p=>p.id),
    };
    const summary = {contributionStats,base:model.base,projects:projectIds.length,entries:stats.changes,stats,warnings,excluded,needsGeneration,dist};
    if (!force && artifactMatches(key,before)) return {status:'unchanged', ...summary};
    const cli = path.join(website,'node_modules','vitepress','bin','vitepress.js');
    if (!fs.existsSync(cli)) throw Error('网站尚未安装依赖，请在网站目录运行 npm ci，再重试。');
    run = fs.mkdtempSync(path.join(cache,'build-'));
    const candidate = render(website,run,model,media,people);
    const result = spawnSync(process.execPath,[cli,'build',candidate.source],{
      cwd:website,env:{...process.env,FORCE_COLOR:'0'},encoding:'utf8',maxBuffer:8*1024*1024,windowsHide:true,
    });
    if (result.error || result.status !== 0) throw Error('VitePress 构建失败：'+(result.error?.message ?? result.stderr.trim() ?? '未知错误')+'\n'+(result.stdout ?? '').trim());
    // VitePress MPA builds leave a Node ESM marker in their output directory.
    const marker = path.join(candidate.dist,'package.json');
    const markerBytes = read(marker);
    if (markerBytes && JSON.stringify(JSON.parse(markerBytes)) === '{"private":true,"type":"module"}') fs.unlinkSync(marker);
    const publishedFiles = manifest(candidate.dist,validateArtifact(candidate,model.base));
    const after = inputs(website);
    if (after.inputRevision !== snapshot.inputRevision || fingerprint(website,after.model) !== key) {
      throw Error('构建时 Home 或网站源文件已变化，保留上次版本，请重试。');
    }
    publish(candidate.dist,{fingerprint:key,base:model.base,projects:projectIds,files:publishedFiles},run);
    return {status:'built', ...summary,
      added:projectIds.filter(id=>!before?.projects?.includes(id)),
      removed:(before?.projects ?? []).filter(id=>!projectIds.includes(id)),
    };
  } finally {
    try { if (run) fs.rmSync(run,{recursive:true}); }
    finally { release(); }
  }
}

function recover() {
  const guard = path.join(cache,'recover.lock');
  fs.mkdirSync(guard);
  try {
    if (directory(lock)) {
      if (pidState() !== 'stopped') throw Error('刷新锁的原进程未证实已结束。请核对锁中的主机和 PID。');
      fs.renameSync(lock,path.join(guard,'owner'));
    }
    acquire(0);
    try { restoreDist(); return {status:'ready',dist,refresh:retry}; }
    finally { release(); }
  } finally {
    fs.rmSync(guard,{recursive:true});
  }
}

const [command = 'refresh', ...args] = process.argv.slice(2);
try {
  const {values} = parseArgs({args,options:{force:{type:'boolean'},port:{type:'string'},help:{type:'boolean'}}});
  if (values.help) console.log('用法：node scripts/site.mjs sources | identities | audit | refresh [--force] | preview [--port 4173] | recover');
  else if (command === 'sources' && values.port === undefined && !values.force) {
    const {eligible,needsGeneration,excluded} = inputs(website,{checkOnly:true});
    console.log(JSON.stringify({status:'ready',eligible,needsGeneration,excluded},null,2));
  }
  else if (['identities','audit'].includes(command) && values.port === undefined && !values.force) {
    const {pending,model,warnings,needsGeneration} = inputs(website);
    if (command === 'identities') console.log(JSON.stringify({pending},null,2));
    else console.log(JSON.stringify({status:'checked',unmapped:pending.length,needsGeneration,warnings,
      projects:model.projects.map(({id,activity})=>({id,coverage:activity.coverage,commits:activity.commits.length,
        unavailable:activity.commits.filter(c=>c.additions===null).length}))},null,2));
  }
  else if (command === 'refresh' && values.port === undefined) console.log(JSON.stringify(refresh(values.force),null,2));
  else if (command === 'recover' && values.port === undefined && !values.force) {
    mkdir(cache);
    console.log(JSON.stringify(recover(),null,2));
  } else if (command === 'preview' && !values.force) {
    const record = current();
    if (!record || !directory(dist)) throw Error('还没有可预览的构建，请先运行 refresh。');
    preview(dist,record.base,values.port ?? '4173');
  } else throw Error('未知操作，请查看 --help。');
} catch (error) {
  console.error(JSON.stringify({status:'failed',message:error.message,retry}));
  process.exitCode = 1;
}
