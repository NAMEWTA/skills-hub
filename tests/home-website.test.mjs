import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { command, isolatedGitEnvironment, snapshot, temporary, write } from './helpers.mjs';
import { apply, freeze, snapshot as gitSnapshot } from '../skills/home/home-project-changelog/scripts/changelog.mjs';
import { routeRepo } from '../skills/home/home-route/scripts/route.mjs';
import { inputs } from '../skills/home/home-website/assets/website/scripts/inputs.mjs';
import { render } from '../skills/home/home-website/assets/website/scripts/render.mjs';
import { parseMarkdown } from '../skills/home/home-website/assets/website/site/templates/project-logs.mjs';
import { observationWindows, statistics } from '../skills/home/home-website/assets/website/site/templates/model.mjs';

const init = fileURLToPath(new URL('../skills/home/home-website/scripts/init.mjs',import.meta.url));
const writeJson = (file, value) => write(file, JSON.stringify(value));
const log = [
  '## 2026-11-30 至 2026-12-05', '',
  '| 变更总数 | 功能 | 修复 | 重构 | 优化 | 维护 | 本次提交 |',
  '| ---: | ---: | ---: | ---: | ---: | ---: | ---: |',
  '| 1 | 1 | 0 | 0 | 0 | 0 | 1,289 |', '', '### 功能', '',
  '- **[安全]** 支持 [说明](https://private.example.invalid/RAW_LINK) 与 <b>普通文字</b>。',
].join('\n')+'\n';

function savedProject(periods) {
  let previousRangeId = null;
  const ranges = periods.map(({from,to,commits,kind = 'delta'},index) => {
    const rangeId = 'range-'+(index+1);
    const record = {rangeId,previousRangeId,kind,displayDates:{from,to},stats:{rangeCommitCount:commits},savedAt:'2026-12-06T00:00:00.000Z'};
    previousRangeId = rangeId;
    return record;
  });
  return {initialization:{},ranges,lastSuccessfulRangeId:previousRangeId};
}

const duplicateRange = {from:'2026-11-30',to:'2026-12-05',commits:1289};

test('Home website setup preserves changed files, copies missing files, and leaves the registry alone', t => {
  const root = temporary(t,'home-website-init-');
  const home = path.join(root,'.agents','home');
  const registry = writeJson(path.join(home,'repos.json'),{formatVersion:2,repos:[]});
  const website = path.join(home,'website');
  function run() {
    const r = command(process.execPath,[init,'--home',root]);
    assert.equal(r.status,0,r.stderr);
    return JSON.parse(r.stdout);
  }
  const original = fs.readFileSync(registry);
  assert.equal(run().status,'initialized');
  const config = path.join(website,'site.config.json');
  write(config,'{"title":"用户自己的站","base":"/"}');
  fs.unlinkSync(path.join(website,'site/public/home-assets/start.js'));
  const second = run();
  assert.deepEqual(second.created,['site/public/home-assets/start.js']);
  assert.deepEqual(second.conflicts,['site.config.json']);
  assert.equal(fs.readFileSync(config,'utf8'),'{"title":"用户自己的站","base":"/"}');
  assert.deepEqual(fs.readFileSync(registry),original);
});

test('website requires a registered and saved public project and keeps duplicate date ranges independently addressable', t => {
  const root = temporary(t,'home-website-inputs-');
  const home = path.join(root,'.agents','home');
  const website = path.join(home,'website');
  writeJson(path.join(website,'site.config.json'),{
    title:'站点',base:'/portfolio/',publicGroups:['公开'],overrides:{private:{hidden:true},quiet:{showChangelog:false}}
  });
  const repos = ['alpha','quiet','private','markdown-only','no-log'].map(id=>({id,purpose:'项目用途',groups:['公开','内部'],localPath:'../private-checkout',remote:''}));
  writeJson(path.join(home,'repos.json'),{formatVersion:1,repos});
  const logs = path.join(home,'changelogs');
  write(path.join(logs,'alpha.md'),'# Alpha\n\n'+log+'\n'+log+'\n'+log.replaceAll('2026-12-05','2026-12-06').replace('支持','不匹配段'));
  write(path.join(logs,'quiet.md'),log.replace('支持','不公开该条'));
  write(path.join(logs,'private.md'),log);
  write(path.join(logs,'orphan.md'),log);
  write(path.join(logs,'markdown-only.md'),log);
  const projects = Object.fromEntries(['quiet','private','orphan'].map(id=>[id,savedProject([duplicateRange])]));
  projects.alpha = savedProject([duplicateRange,duplicateRange]);
  writeJson(path.join(logs,'state.json'),{formatVersion:1,projects});
  const before = snapshot(home);
  const {model,excluded,warnings} = inputs(website);
  assert.deepEqual(snapshot(home),before);
  assert.equal(model.base,'/portfolio/');
  assert.deepEqual(model.projects.map(p=>[p.id,p.groups,p.periods.length]),[['alpha',['公开'],2]]);
  assert.deepEqual(excluded,[{id:'quiet',reason:'changelog-disabled'},{id:'private',reason:'hidden'},
    {id:'markdown-only',reason:'no-state'},{id:'no-log',reason:'no-state'}]);
  assert.match(warnings.join('\n'),/未匹配的日期段/u);
  assert.match(model.projects[0].periods[0].items[0][1],/支持 说明 与 <b>普通文字<\/b>。/u);
  assert.equal(model.projects[0].periods[0].commits,1289);
  assert.deepEqual(model.projects[0].periods[0].items[0][2],['安全']);
  assert.deepEqual(model.projects[0].periods.map(period=>period.key),['2026-11-30_2026-12-05-2','2026-11-30_2026-12-05-1']);
  assert.equal(model.projects[0].periods[1].key,parseMarkdown(log).periods[0].key);
  assert.doesNotMatch(JSON.stringify(model),/RAW_LINK|private-checkout|内部|不匹配段/u);
});

test('website rejects pending, missing, ambiguous and unverifiable successful inputs', t => {
  const root = temporary(t,'home-website-incomplete-');
  const home = path.join(root,'.agents','home'), website = path.join(home,'website');
  const logs = path.join(home,'changelogs'), state = path.join(logs,'state.json');
  const doc = path.join(logs,'alpha.md');
  writeJson(path.join(website,'site.config.json'),{title:'站点',base:'/'});
  writeJson(path.join(home,'repos.json'),{formatVersion:2,repos:[{id:'alpha',purpose:'项目用途'}]});
  assert.deepEqual(inputs(website).model.projects,[]);
  const save = project => writeJson(state,{formatVersion:1,projects:{alpha:project}});
  const saved = savedProject([duplicateRange]);
  save({...savedProject([]),pending:{}});
  assert.throws(()=>inputs(website), /alpha.*待确认/u);
  save({...saved,pending:{}});
  assert.throws(()=>inputs(website), /alpha.*待确认/u);
  save(saved);
  assert.throws(()=>inputs(website), /alpha.*正文缺失/u);
  write(doc,log+'\n'+log);
  assert.throws(()=>inputs(website), /alpha.*多种配对/u);
  write(doc,log.replace('1,289','1,288'));
  assert.throws(()=>inputs(website), /alpha.*无法核对/u);
  write(doc,log.replace('| 1 | 1 |','| 2 | 1 |'));
  assert.throws(()=>inputs(website), /alpha.*无法核对/u);
  write(doc,log);
  assert.deepEqual(inputs(website).model.projects.map(p=>p.id),['alpha']);
  write(state,'{"formatVersion":1,');
  assert.throws(()=>inputs(website), /state.json.*UTF-8 JSON/u);
});

test('observation windows keep original ranges and summarize verified additions and zero separately', () => {
  const withAdded = value => log.replace('| 本次提交 |','| 本次提交 | 新增 |')
    .replace('| ---: | ---: | ---: | ---: | ---: | ---: | ---: |', '| ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |')
    .replace('| 1,289 |', '| 1,289 | '+value+' |');
  const early = parseMarkdown(withAdded(1).replaceAll('2026-12-05','2026-12-01')).periods[0];
  const later = parseMarkdown(log+'\n'+log).periods;
  const zero = parseMarkdown(log.replace(/^## .+$/mu,'## 2026-12-04').split('###')[0]
    .replace('| 1 | 1 |','| 0 | 0 |').replace('1,289','0')+'从 2026-12-04 建立基线。\n').periods[0];
  assert.equal(parseMarkdown(withAdded(2)).periods[0].verified,false);
  assert.equal(early.added,1);
  assert.equal(later[0].added,null);
  assert.equal(zero.added,0);
  const alpha = {id:'alpha',periods:[...later,early]}, beta = {id:'beta',periods:[early]};
  const first = observationWindows([alpha,beta]);
  const inserted = observationWindows([alpha,beta,{id:'base',periods:[zero]}]);
  assert.deepEqual(first.map(w=>[w.from,w.to]),[['2026-12-02','2026-12-05'],[null,'2026-12-01']]);
  assert.deepEqual(inserted.map(w=>[w.from,w.to]),[['2026-12-05','2026-12-05'],['2026-12-02','2026-12-04'],[null,'2026-12-01']]);
  assert.deepEqual(inserted[0].groups[0].periods,later);
  assert.deepEqual(inserted.map(w=>[w.rangeCount,w.stats.changes,w.stats.commits,w.stats.added]),[
    [2,2,2578,null],[1,0,0,0],[2,2,2578,2],
  ]);
  assert.deepEqual(statistics([early,zero,...later]),{
    changes:3,commits:3867,byCategory:{'功能':3,'修复':0,'重构':0,'优化':0,'维护':0},added:null,
  });
});

test('website renders page-relative assets and preserves prefixed HTTP links', async t => {
  const root = temporary(t,'home-website-assets-');
  const website = path.join(root,'.agents','home','website');
  const setup = command(process.execPath,[init,'--home',root]);
  assert.equal(setup.status,0,setup.stderr);
  const base = '/portfolio/atlas/';
  const {source} = render(website,path.join(root,'build'),{title:'站点',base,projects:[]});
  const {default: config} = await import(pathToFileURL(path.join(source,'.vitepress','config.mjs')).href);
  const nav = `<a href="${base}projects/alpha/">项目</a>`;
  const assets = `<link href="${base}vp-icons.css"><script src="${base}home-assets/app.js"></script>`;
  const depth = '../'.repeat(3);
  assert.equal(config.transformHtml(assets+nav,'',{page:'projects/alpha/changelog/index.md'}),
    `<link href="${depth}vp-icons.css"><script src="${depth}home-assets/app.js"></script>`+nav);
  assert.equal(config.transformHtml(assets,'',{page:'index.md'}),
    '<link href="./vp-icons.css"><script src="./home-assets/app.js"></script>');
  const notFound = config.transformHtml(assets+'<div id="app"></div>','',{page:'404.md'});
  assert.ok(notFound.startsWith(assets));
  assert.match(notFound,/页面不存在/u);
});

test('real Git tasks feed the public monthly ledger while cards use the repository total', t => {
  const root = temporary(t,'home-website-tasks-');
  const home = path.join(root,'home'), checkout = path.join(root,'project');
  fs.mkdirSync(home);
  fs.mkdirSync(checkout);
  assert.equal(command(process.execPath,[init,'--home',home]).status,0);
  const env = isolatedGitEnvironment(path.join(root,'config'));
  function git(args, time) {
    const result = command('git',['-C',checkout,...args],{env:{...env,
      ...(time ? {GIT_AUTHOR_DATE:time,GIT_COMMITTER_DATE:time} : {})}});
    assert.equal(result.status,0,result.stderr);
    return result.stdout.trim();
  }
  function commit(name, time) {
    write(path.join(checkout,name),name);
    git(['add','--',name]);
    git(['commit','-qm',name],time);
    return git(['rev-parse','HEAD']);
  }
  git(['init','-q','-b','main']);
  git(['config','user.name','Fixture']);
  git(['config','user.email','fixture@example.invalid']);
  const base = commit('base','2025-08-10T12:00:00Z');
  const added = commit('create-and-edit','2025-08-31T17:59:00Z');
  const fixed = commit('validation','2025-10-06T11:00:00Z');
  commit('housekeeping','2025-11-12T01:00:00Z');
  const repo = {id:'datasets',purpose:'管理数据集',localPath:'../project',remote:''};
  writeJson(path.join(home,'.agents/home/repos.json'),{formatVersion:1,repos:[repo]});
  const route = routeRepo(home,repo,{branchOnly:true});
  const plan = gitSnapshot(home,freeze(home,route,{mode:'from',base,timezone:'Asia/Taipei'}));
  const candidate = {repoId:repo.id,rangeId:plan.record.rangeId,batches:[plan.commits],entries:[
    {category:'功能',area:'数据集',text:'创建数据集',commits:[added],added:true},
    {category:'功能',area:'数据集',text:'编辑数据集名称',commits:[added],added:true},
    {category:'修复',area:'申请表',text:'阻止提交空名称',commits:[added,fixed],deliveredBy:fixed},
  ]};
  assert.equal(apply(home,plan,candidate).status,'saved');
  const website = path.join(home,'.agents/home/website');
  const {model} = inputs(website);
  const {source,expectedData} = render(website,path.join(root,'output'),model);
  const catalog = JSON.parse(expectedData.get('data/catalog.json'));
  assert.deepEqual(catalog.months.map(m=>[m.month,m.changes,m.commits]),[
    ['2025-11',0,1],['2025-10',1,1],['2025-09',2,1],
  ]);
  assert.equal(catalog.projects[0].headCommits,4);
  assert.equal(catalog.projects[0].commits,3);
  const {ranges:[period]} = JSON.parse(expectedData.get('data/projects/datasets.json'));
  assert.equal(period.stats.added,2);
  const task = period.entries.find(entry=>entry.category==='修复');
  assert.equal(task.area,'申请表');
  assert.equal(task.date,'2025-10-06');
  const html = rel => JSON.parse(fs.readFileSync(path.join(source,rel,'index.content.json'))).markup;
  assert.ok(html('projects').includes('<dt>仓库累计提交</dt><dd>4</dd>'));
  for (const route of ['changelog','projects/datasets']) {
    assert.match(html(route),/创建数据集/u);
    assert.match(html(route),/编辑数据集名称/u);
    assert.ok(html(route).includes('#'+task.key));
    assert.doesNotMatch(html(route),/<details\b/u);
  }
  assert.ok(html('projects/datasets/changelog').includes('id="'+task.key+'"'));
  for (const bytes of expectedData.values()) {
    for (const oid of plan.commits) assert.ok(!bytes.includes(oid));
  }
  const md = path.join(home,'.agents/home/changelogs/datasets.md');
  const before = fs.readFileSync(md,'utf8');
  write(md,'---\nprivate: INTERNAL_METADATA\n---\n'+before+'\n- 人工附注\n<!-- PRIVATE comment\n## 2099-01-01\n-->\n');
  const annotated = inputs(website).model.projects[0];
  assert.equal(annotated.stats.changes,3);
  assert.ok(annotated.periods[0].notes.includes('- 人工附注'));
  assert.doesNotMatch(JSON.stringify(annotated),/PRIVATE|INTERNAL_METADATA|2099-01-01/u);
  write(md,before.replace('编辑数据集名称','重复统计同一任务'));
  assert.throws(()=>inputs(website),/任务明细与成功记录不一致/u);
});
