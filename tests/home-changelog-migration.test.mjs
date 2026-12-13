import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { command, snapshot, temporary, write } from './helpers.mjs';
import { documentStamp, rangeIdFor, revisionOf } from '../skills/home/home-project-changelog/scripts/contract.mjs';
import { openStore } from '../skills/home/home-project-changelog/scripts/storage.mjs';
import { inputs } from '../skills/home/home-website/assets/website/scripts/inputs.mjs';

const migrate = fileURLToPath(new URL('../skills/home/home-project-changelog/scripts/migrate.mjs',import.meta.url));
const oid = 'a'.repeat(40);
const day = '2026-10-23';
const time = day+'T00:00:00.000Z';
const task = {id:'task-abcdef0123456789',category:'功能',text:'导出报表',area:'数据',date:day,markers:['安全'],
  commits:[oid],deliveredBy:oid,added:true};

function record(id, { dated = true } = {}) {
  const range = {kind:'full-history', coverage:'complete', freshness:'local', sourceIdentity:'local:fixture',
    tracking:{kind:'local-branch',ref:'refs/heads/main'}, initialization:{mode:'full-history',base:null},
    previousRangeId:null, from:null, to:{commit:oid,committedAt:time,observedAt:time},
    displayDates:{from:dated ? day : null,to:day,timezone:'UTC'}, generatedAt:time, savedAt:time,
    stats:{rangeCommitCount:1,totalCommitCountAtHead:1,linesAdded:5,linesDeleted:0,lineMetricScope:'all-git-text-files',unavailable:{}},
    ...(dated ? {firstCommitAt:time,ledger:{version:1,commitMonths:{'2026-10':1},tasks:[task]}} : {}),
  };
  return {...range,rangeId:rangeIdFor(id,range)};
}

function markdown(id,{ dated = true, added = 1 } = {}) {
  const columns = ['变更总数','功能','修复','重构','优化','维护','本次提交','新增'];
  const table = values => '| '+values.join(' | ')+' |';
  return [
    '# '+id+' 变更日志','','项目总备注。','',
    dated ? '## '+day+' 至 '+day : '## '+day,'',
    table(columns),table(columns.map(()=> '---:')),table([1,1,0,0,0,0,1,added]),
    '', '### 功能', '', (dated ? '- '+day+' · 数据 · ' : '- ')+'**[安全]** 导出报表',
    '', '### 附注','','区间备注。',
  ].join('\r\n')+'\r\n';
}

function fixture(t) {
  const home = temporary(t,'home-log-migration-');
  const old = path.join(home,'.agents/skills-hub/home/changelogs');
  const website = path.join(home,'.agents/skills-hub/home/website');
  const projects = {};
  const json = (filename,value) => write(filename,JSON.stringify(value)+'\n');
  function source(id, options) {
    const range = record(id,options);
    projects[id] = {initialization:range.initialization,lastSuccessfulRangeId:range.rangeId,ranges:[range]};
    write(path.join(old,id+'.md'),markdown(id,options));
    return range;
  }
  function state() { return json(path.join(old,'state.json'),{formatVersion:1,projects}); }
  function run(args = [], expected = 0) {
    const result = command(process.execPath,[migrate,'--home',home,...args]);
    assert.equal(result.status,expected,result.stderr || result.stdout);
    return JSON.parse(expected ? result.stderr : result.stdout);
  }
  return {home,old,website,projects,source,state,run,json};
}

test('legacy preflight is read-only and migration saves dated and undated logs independently', t => {
  const {home,old,website,source,state,run,json} = fixture(t);
  const dated = source('alpha');
  const undated = source('older',{dated:false});
  state();
  write(path.join(old,'unpaired.md'),'# No state\n\n尚未确认。\n');
  const original = snapshot(home);
  const originalSources = snapshot(old);
  assert.deepEqual(run(),{status:'preview',projects:[
    {id:'alpha',status:'ready',ranges:1,tasks:1},
    {id:'older',status:'ready',ranges:1,tasks:1},
  ],unpaired:['unpaired.md']});
  assert.deepEqual(snapshot(home),original);

  const migrated = run(['--apply']);
  assert.equal(migrated.status,'migrated');
  assert.deepEqual(migrated.projects.map(p=>p.status),['saved','saved']);
  assert.deepEqual(snapshot(old),originalSources);
  const store = openStore(home);
  const alpha = store.view('alpha').project;
  assert.equal(alpha.schemaVersion,1);
  assert.equal(alpha.lastSuccessfulRangeId,dated.rangeId);
  assert.deepEqual(alpha.ranges[0]?.ledger,dated.ledger);
  assert.deepEqual(alpha.ranges[0]?.notes,['### 附注','区间备注。']);
  assert.deepEqual(alpha.notes,['项目总备注。']);
  const older = store.view('older').project;
  assert.equal(older.lastSuccessfulRangeId,undated.rangeId);
  assert.deepEqual(older.ranges[0]?.legacy,{added:1,entries:[{category:'功能',text:'导出报表',markers:['安全']}]});
  assert.deepEqual(older.ranges[0]?.notes,['### 附注','区间备注。']);
  assert.equal(older.ranges[0]?.ledger,undefined);
  const after = snapshot(home);
  assert.deepEqual(run(['--apply']).projects.map(p=>p.status),['already-saved','already-saved']);
  assert.deepEqual(snapshot(home),after);

  fs.renameSync(old,path.join(home,'legacy-source-outside-active-layout'));
  assert.equal(run().status,'no-legacy');
  assert.deepEqual(store.list(),['alpha','older']);
  json(path.join(home,'.agents/skills-hub/home/repos.json'),{formatVersion:2,repos:['alpha','older'].map(id=>({id,purpose:'迁移夹具'}))});
  json(path.join(website,'site.config.json'),{title:'迁移夹具',base:'/'});
  const [project,legacy] = inputs(website).model.projects;
  assert.deepEqual(project.periods[0].commitMonths,{'2026-10':1});
  assert.equal(project.periods[0].items[0][3].date,day);
  assert.equal(legacy.periods[0].commitMonths,undefined);
  assert.equal(legacy.periods[0].items[0][3],undefined);
});

test('legacy migration refuses ambiguous, missing or inconsistent inputs without writing targets', t => {
  const {home,old,source,state,run} = fixture(t);
  source('earlier'); source('later');
  const stateFile = state();
  const validState = fs.readFileSync(stateFile);
  const doc = path.join(old,'later.md');
  const original = fs.readFileSync(doc,'utf8');
  const firstSection = original.slice(original.indexOf('## '));
  function fails(code) {
    const before = snapshot(home);
    const failure = run(['--apply'],1);
    assert.equal(failure.status,'failed');
    if (code) assert.equal(failure.code,code);
    assert.deepEqual(snapshot(home),before);
    assert.deepEqual(openStore(home).list(),[]);
  }
  write(doc,original+'\r\n'+firstSection);
  fails('MIGRATION_SOURCE');
  write(doc,original.replace('导出报表','其他任务'));
  fails('MIGRATION_SOURCE');
  write(doc,original.replace('| 1 | 1 | 0 | 0 | 0 | 0 | 1 |','| 2 | 1 | 0 | 0 | 0 | 0 | 1 |'));
  fails('MIGRATION_SOURCE');
  write(doc,markdown('later',{added:0}));
  fails('MIGRATION_SOURCE');
  const stats = original.split(/\r\n/u).filter(line=>line.startsWith('|')).join('\r\n');
  write(doc,original+'\r\n'+stats+'\r\n');
  fails('MIGRATION_SOURCE');
  fs.unlinkSync(doc);
  fails('MIGRATION_SOURCE');
  write(doc,Buffer.from([0xff]));
  fails();
  write(doc,original);
  write(stateFile,'{"formatVersion":1');
  fails();
  write(stateFile,validState);
  assert.equal(run(['--apply','--repo','earlier']).projects[0]?.status,'saved');
  assert.deepEqual(openStore(home).list(),['earlier']);
});

test('migration protects old incomplete transactions, locks and a different saved project', t => {
  const {home,old,source,state,run,projects} = fixture(t);
  const range = source('alpha');
  const success = projects.alpha;
  const afterDocument = documentStamp(fs.readFileSync(path.join(old,'alpha.md')));
  projects.alpha = {initialization:range.initialization,ranges:[],lastSuccessfulRangeId:null,pending:{
    transactionId:'old-writer',rangeId:range.rangeId,expectedProjectRevision:revisionOf(null),
    beforeDocument:documentStamp(null),afterDocument,nextRecord:{...range,savedAt:null},
  }};
  state();
  let before = snapshot(home);
  assert.equal(run(['--apply'],1).code,'LEGACY_PENDING');
  assert.deepEqual(snapshot(home),before);
  projects.alpha = success;
  state();
  const lock = write(path.join(old,'.state.lock'),'old in-progress transaction');
  before = snapshot(home);
  assert.equal(run(['--apply'],1).code,'LOCK_BUSY');
  assert.deepEqual(snapshot(home),before);
  fs.unlinkSync(lock);

  assert.equal(run(['--apply']).status,'migrated');
  const saved = openStore(home).view('alpha').project;
  const filename = path.join(home,'.agents/skills-hub/home/website/changelogs/alpha.json');
  write(filename,JSON.stringify({...saved,notes:['保留这一手工补记。']}));
  before = snapshot(home);
  assert.equal(run(['--apply'],1).code,'PROJECT_EXISTS');
  assert.deepEqual(snapshot(home),before);
});
