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
import { observationWindows, statistics } from '../skills/home/home-website/assets/website/site/templates/model.mjs';

const init = fileURLToPath(new URL('../skills/home/home-website/scripts/init.mjs',import.meta.url));
const writeJson = (file, value) => write(file, JSON.stringify(value));
const feature = {category:'功能',text:'支持 [说明](https://private.example.invalid/RAW_LINK) 与 <b>普通文字</b>。',markers:['安全']};
const duplicateRange = {from:'2026-11-30',to:'2026-12-05',commits:1289};

function savedProject(repoId, periods) {
  let previousRangeId = null;
  const ranges = periods.map(({from,to,commits,kind = 'delta',legacy = {entries:[feature]}},index) => {
    const rangeId = 'range-'+(index+1);
    const record = {rangeId,previousRangeId,kind,displayDates:{from,to},legacy,
      coverage:kind === 'baseline' ? 'not-backfilled' : 'complete',
      stats:{rangeCommitCount:commits,totalCommitCountAtHead:null},savedAt:'2026-12-06T00:00:00.000Z'};
    previousRangeId = rangeId;
    return record;
  });
  return {schemaVersion:1,repoId,initialization:{},ranges,lastSuccessfulRangeId:previousRangeId};
}

test('Home website setup accepts a title, hydrates an existing source directory and preserves user files', t => {
  const root = temporary(t,'home-website-init-');
  const home = path.join(root,'.agents','skills-hub','home');
  const registry = writeJson(path.join(home,'repos.json'),{formatVersion:2,repos:[]});
  const website = path.join(home,'website');
  const data = writeJson(path.join(website,'changelogs/alpha.json'),savedProject('alpha',[duplicateRange]));
  const dataBytes = fs.readFileSync(data);
  function run(...options) {
    const r = command(process.execPath,[init,'--home',root,...options]);
    assert.equal(r.status,0,r.stderr);
    return JSON.parse(r.stdout);
  }
  const original = fs.readFileSync(registry);
  assert.equal(run('--title','用户站点').status,'initialized');
  const config = path.join(website,'site.config.json');
  assert.equal(JSON.parse(fs.readFileSync(config,'utf8')).title,'用户站点');
  write(config,'{"title":"用户自己的站","base":"/"}');
  fs.unlinkSync(path.join(website,'site/public/home-assets/start.js'));
  const second = run('--title','尝试另一个名称');
  assert.deepEqual(second.created,['site/public/home-assets/start.js']);
  assert.deepEqual(second.conflicts,['site.config.json']);
  assert.equal(fs.readFileSync(config,'utf8'),'{"title":"用户自己的站","base":"/"}');
  assert.deepEqual(fs.readFileSync(registry),original);
  assert.deepEqual(fs.readFileSync(data),dataBytes);
});

test('Home website upgrades relocated source and refresh commands once without replacing local edits', t => {
  const root = temporary(t,'home-website-relocated-');
  const old = path.join(root,'.agents/home');
  const website = path.join(root,'.agents/skills-hub/home/website');
  const installed = name => path.join(root,'.agents/skills',name);
  const run = () => {
    const result = command(process.execPath,[installed('home-website/scripts/init.mjs'),'--home',root]);
    assert.equal(result.status,0,result.stderr);
    return JSON.parse(result.stdout);
  };
  const scripts = ['scripts/inputs.mjs','scripts/site.mjs'];
  const previous = name => fs.readFileSync(path.join(path.dirname(init),'../assets/website',name),'utf8')
    .replaceAll('.agents/skills-hub/home/', '.agents/home/').replace(/\r?\n/gu,'\r\n');
  for (const name of scripts) write(path.join(old,'website',name),previous(name));
  writeJson(path.join(old,'repos.json'),{formatVersion:1,repos:[{
    id:'alpha', purpose:'项目用途', localPath:'./alpha', remote:'', intent:'work',
  }]});
  writeJson(path.join(old,'local.json'),{formatVersion:1,paths:{alpha:'./checkout'}});
  writeJson(path.join(old,'website/changelogs/alpha.json'),savedProject('alpha',[duplicateRange]));
  const checkout = path.join(root,'checkout');
  const env = isolatedGitEnvironment(path.join(root,'config'));
  const git = command('git',['init','-q','-b','main',checkout],{env});
  assert.equal(git.status,0,git.stderr);
  const cli = fileURLToPath(new URL('../install.mjs',import.meta.url));
  const install = command(process.execPath,[cli,'install','--domain','home'],{cwd:root,env});
  assert.equal(install.status,0,install.stderr);
  const route = command(process.execPath,[installed('home-route/scripts/route.mjs'),'--home',root,'--repo','alpha','--branch-only'],{env});
  assert.equal(route.status,0,route.stderr);
  assert.equal(JSON.parse(route.stdout).actualCheckout,fs.realpathSync.native(checkout));
  const upgraded = run();
  assert.deepEqual(upgraded.updated.sort(),scripts);
  const sources = command(process.execPath,[path.join(website,'scripts/site.mjs'),'sources']);
  assert.equal(sources.status,0,sources.stderr);
  assert.deepEqual(JSON.parse(sources.stdout).eligible,[{
    id:'alpha',source:'.agents/skills-hub/home/website/changelogs/alpha.json',status:'saved',
  }]);
  for (const name of scripts) {
    const text = fs.readFileSync(path.join(website,name),'utf8');
    assert.ok(text.includes('.agents/skills-hub/home/website/'));
    assert.ok(text.includes('\r\n'));
  }
  assert.equal(run().status,'existing');
  const custom = previous(scripts[1]) + '// 用户自定义\r\n';
  const edited = write(path.join(website,scripts[1]),custom);
  assert.deepEqual(run().conflicts,[scripts[1]]);
  assert.equal(fs.readFileSync(edited,'utf8'),custom);
  assert.equal(fs.existsSync(old),false);
});

test('Home website upgrades the pristine v0.1.49 title with either default or requested name once', t => {
  const oldConfig = '{\r\n  "title": "Home Atlas",\r\n  "base": "/",\r\n  "scope": "all",\r\n  "overrides": {}\r\n}\r\n';
  for (const title of [null,'旧站新名称']) {
    const root = temporary(t,'home-website-upgrade-');
    const web = path.join(root,'.agents/skills-hub/home/website');
    function run(...args) {
      const result = command(process.execPath,[init,'--home',root,...args]);
      assert.equal(result.status,0,result.stderr);
      return JSON.parse(result.stdout);
    }
    run();
    const config = write(path.join(web,'site.config.json'),oldConfig);
    const custom = write(path.join(web,'site/public/home-assets/start.js'),'/* 用户自定义 */\n');
    const upgraded = run(...(title ? ['--title',title] : []));
    assert.equal(upgraded.status,'updated');
    assert.deepEqual(upgraded.updated,['site.config.json']);
    assert.deepEqual(upgraded.conflicts,['site/public/home-assets/start.js']);
    assert.equal(JSON.parse(fs.readFileSync(config,'utf8')).title,title ?? 'HomeRepo');
    assert.match(fs.readFileSync(config,'utf8'),/\r\n/u);
    assert.equal(fs.readFileSync(custom,'utf8'),'/* 用户自定义 */\n');
    assert.equal(run('--title','保留既有标题').status,'existing');
    assert.equal(JSON.parse(fs.readFileSync(config,'utf8')).title,title ?? 'HomeRepo');
  }
});

test('selected parent publishes its declared submodule once and respects visibility', t => {
  const home = temporary(t,'home-submodule-');
  const website = path.join(home,'website');
  const settings = {title:'站点',base:'/',projectIds:['parent'],overrides:{child:{submoduleOf:'parent'}}};
  for (const id of ['parent','child','archive']) writeJson(path.join(website,'changelogs',id+'.json'),savedProject(id,[duplicateRange]));
  const registry = path.join(home,'repos.json');
  writeJson(registry,{formatVersion:1,repos:[{id:'parent',purpose:'父仓'}]});
  const config = path.join(website,'site.config.json');
  writeJson(config,settings);
  assert.deepEqual(inputs(website).model.projects.map(p=>p.id),['parent','child']);
  writeJson(registry,{formatVersion:1,repos:[{id:'parent',purpose:'父仓'},{id:'child',purpose:'子仓'}]});
  assert.deepEqual(inputs(website).eligible.map(p=>p.id),['parent','child']);
  settings.overrides.parent = {hidden:true};
  writeJson(config,settings);
  assert.deepEqual(inputs(website).model.projects,[]);
});

test('website accepts only eligible projects with saved JSON and keeps duplicate date ranges independently addressable', t => {
  const root = temporary(t,'home-website-inputs-');
  const home = path.join(root,'.agents','skills-hub','home');
  const website = path.join(home,'website');
  writeJson(path.join(website,'site.config.json'),{
    title:'站点',base:'/portfolio/',publicGroups:['公开'],overrides:{private:{hidden:true},quiet:{showChangelog:false}}
  });
  const repos = ['alpha','quiet','private','markdown-only','no-log'].map(id=>({id,purpose:'项目用途',groups:['公开','内部'],localPath:'../private-checkout',remote:''}));
  writeJson(path.join(home,'repos.json'),{formatVersion:1,repos});
  const logs = path.join(website,'changelogs');
  write(path.join(home,'changelogs/state.json'),'这一文件不可读为 JSON');
  write(path.join(home,'changelogs/markdown-only.md'),'旧 Markdown');
  for (const id of ['quiet','private','orphan']) write(path.join(logs,id+'.json'),'排除的文件不可读为 JSON');
  writeJson(path.join(logs,'alpha.json'),{
    ...savedProject('alpha',[duplicateRange,duplicateRange]),notes:['缓存路径 ../private-checkout 不公开'],
  });
  const before = snapshot(home);
  const {model,excluded,warnings,needsGeneration} = inputs(website);
  assert.deepEqual(snapshot(home),before);
  assert.equal(model.base,'/portfolio/');
  assert.deepEqual(model.projects.map(p=>[p.id,p.groups,p.periods.length]),[['alpha',['公开'],2]]);
  assert.deepEqual(excluded,[{id:'quiet',reason:'changelog-disabled'},{id:'private',reason:'hidden'},
    {id:'markdown-only',reason:'no-changelog'},{id:'no-log',reason:'no-changelog'}]);
  assert.deepEqual(needsGeneration, ['markdown-only','no-log'].map(id=>({id,source:'.agents/skills-hub/home/website/changelogs/'+id+'.json',reason:'missing'})));
  assert.match(warnings.join('\n'),/历史区间/u);
  assert.match(model.projects[0].periods[0].items[0][1],/支持 说明 与 <b>普通文字<\/b>。/u);
  assert.equal(model.projects[0].periods[0].commits,1289);
  assert.deepEqual(model.projects[0].periods[0].items[0][2],['安全']);
  assert.deepEqual(model.projects[0].periods.map(period=>period.key),['2026-11-30_2026-12-05-2','2026-11-30_2026-12-05-1']);
  assert.doesNotMatch(JSON.stringify(model),/RAW_LINK|private-checkout|内部|旧 Markdown/u);
});

test('website classifies missing projects and rejects empty, malformed or unverifiable sources', t => {
  const root = temporary(t,'home-website-incomplete-');
  const home = path.join(root,'.agents','skills-hub','home'), website = path.join(home,'website');
  const doc = path.join(website,'changelogs','alpha.json');
  writeJson(path.join(website,'site.config.json'),{title:'站点',base:'/'});
  writeJson(path.join(home,'repos.json'),{formatVersion:2,repos:[{id:'alpha',purpose:'项目用途'}]});
  assert.deepEqual(inputs(website).model.projects,[]);
  const saved = savedProject('alpha',[duplicateRange]);
  writeJson(doc,savedProject('alpha',[]));
  assert.throws(()=>inputs(website), /alpha.*项目 JSON/u);
  writeJson(doc,{...saved,pending:{}});
  assert.throws(()=>inputs(website), /alpha.*待确认/u);
  writeJson(doc,{...saved,repoId:'beta'});
  assert.throws(()=>inputs(website), /alpha.*项目 JSON/u);
  writeJson(doc,savedProject('alpha',[{...duplicateRange,legacy:{entries:[feature],added:2}}]));
  assert.throws(()=>inputs(website), /alpha.*历史补记/u);
  const ranges = [{...saved.ranges[0],legacy:undefined,ledger:{version:1,commitMonths:{'2026-12':1},tasks:[]}}];
  writeJson(doc,{...saved,ranges});
  assert.throws(()=>inputs(website), /alpha.*任务明细/u);
  writeJson(doc,saved);
  assert.deepEqual(inputs(website).model.projects.map(p=>p.id),['alpha']);
  write(doc,'{"schemaVersion":1,');
  assert.throws(()=>inputs(website), /alpha.json.*UTF-8 JSON/u);
});

test('sources lists generation targets and refresh protects previously published eligible projects', t => {
  const root = temporary(t,'home-website-source-cli-');
  assert.equal(command(process.execPath,[init,'--home',root]).status,0);
  const home = path.join(root,'.agents','skills-hub','home'), website = path.join(home,'website');
  const program = path.join(website,'scripts/site.mjs');
  const source = '.agents/skills-hub/home/website/changelogs/alpha.json';
  const config = path.join(website,'site.config.json');
  assert.equal(JSON.parse(fs.readFileSync(config,'utf8')).title,'HomeRepo');
  writeJson(config,{title:'站点',base:'/',projectIds:['alpha']});
  writeJson(path.join(home,'repos.json'),{formatVersion:2,repos:['alpha','beta'].map(id=>({id,purpose:'项目用途'}))});
  writeJson(path.join(website,'dist/data/catalog.json'),{projects:['alpha','beta'].map(id=>({id,ranges:1}))});
  const manifest = snapshot(path.join(website,'dist'));
  const list = command(process.execPath,[program,'sources']);
  assert.equal(list.status,0,list.stderr);
  assert.deepEqual(JSON.parse(list.stdout).needsGeneration,[{id:'alpha',source,reason:'missing'}]);
  assert.deepEqual(JSON.parse(list.stdout).excluded,[{id:'alpha',reason:'no-changelog'},{id:'beta',reason:'outside-scope'}]);
  const refresh = command(process.execPath,[program,'refresh']);
  assert.equal(refresh.status,1,refresh.stderr);
  assert.match(JSON.parse(refresh.stderr).message,/已构建的项目缺少成功日志/u);
  assert.deepEqual(snapshot(path.join(website,'dist')),manifest);
  writeJson(config,{title:'站点',base:'/',projectIds:['alpha'],overrides:{alpha:{hidden:true}}});
  const hidden = command(process.execPath,[program,'sources']);
  assert.deepEqual(JSON.parse(hidden.stdout).needsGeneration,[]);
  const permitted = command(process.execPath,[program,'refresh']);
  assert.match(JSON.parse(permitted.stderr).message,/网站尚未安装依赖/u);
  writeJson(config,{title:'站点',base:'/',projectIds:[]});
  assert.deepEqual(inputs(website).model.projects,[]);
  assert.deepEqual(inputs(website).excluded,['alpha','beta'].map(id=>({id,reason:'outside-scope'})));
});

test('observation windows keep original ranges and summarize verified additions and zero separately', () => {
  const period = ({from,to,commits,added,baseline = false}) => ({
    from,to,commits,added,baseline,items:baseline ? [] : [['功能','新增任务',[]]],
  });
  const early = period({...duplicateRange,to:'2026-12-01',added:1});
  const later = [period({...duplicateRange,added:null}),period({...duplicateRange,added:null})];
  const zero = period({from:null,to:'2026-12-04',commits:0,added:0,baseline:true});
  const alpha = {id:'alpha',periods:[...later,early]}, beta = {id:'beta',periods:[early]};
  const first = observationWindows([alpha,beta]);
  const inserted = observationWindows([alpha,beta,{id:'base',periods:[zero]}]);
  assert.deepEqual(first.map(w=>[w.from,w.to]),[['2026-12-01','2026-12-05'],['2026-11-30','2026-12-01']]);
  assert.deepEqual(inserted.map(w=>[w.from,w.to]),[['2026-12-04','2026-12-05'],['2026-12-01','2026-12-04'],['2026-11-30','2026-12-01']]);
  assert.deepEqual(inserted[0].groups[0].periods,later);
  assert.deepEqual(inserted.map(w=>[w.rangeCount,w.stats.changes,w.stats.commits,w.stats.added]),[
    [2,2,2578,null],[1,0,0,0],[2,2,2578,2],
  ]);
  assert.deepEqual(statistics([early,zero,...later]),{
    changes:3,commits:3867,linesAdded:null,linesDeleted:null,byCategory:{'功能':3,'修复':0,'重构':0,'优化':0,'维护':0},added:null,
  });
});



test('website renders page-relative assets and preserves prefixed HTTP links', async t => {
  const root = temporary(t,'home-website-assets-');
  const website = path.join(root,'.agents','skills-hub','home','website');
  const setup = command(process.execPath,[init,'--home',root]);
  assert.equal(setup.status,0,setup.stderr);
  const base = '/portfolio/atlas/';
  const {source} = render(website,path.join(root,'build'),{title:'站点',base,projects:[]});
  const {default: config} = await import(pathToFileURL(path.join(source,'.vitepress','config.mjs')).href);
  const favicon = config.head.find(([tag,attrs])=>tag==='link' && attrs.rel==='icon')[1];
  assert.match(favicon.href,/^data:image\/png;base64,iVBORw0KGgo/u);
  assert.equal(Buffer.from(favicon.href.split(',')[1],'base64').readUInt32BE(16),32);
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

test('real Git tasks and text counts feed execution windows while cards use the repository total', t => {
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
  git(['rm','--','base']);
  const added = commit('create-and-edit','2025-08-31T17:59:00Z');
  const fixed = commit('validation','2025-10-06T11:00:00Z');
  commit('housekeeping','2025-11-12T01:00:00Z');
  const repo = {id:'datasets',purpose:'管理数据集',localPath:'../project',remote:''};
  writeJson(path.join(home,'.agents/skills-hub/home/repos.json'),{formatVersion:1,repos:[repo]});
  const route = routeRepo(home,repo,{branchOnly:true});
  const plan = gitSnapshot(home,freeze(home,route,{mode:'from',base,timezone:'Asia/Taipei'}));
  const candidate = {repoId:repo.id,rangeId:plan.record.rangeId,batches:[plan.commits],entries:[
    {category:'功能',area:'数据集',text:'创建数据集',commits:[added],added:true},
    {category:'功能',area:'数据集',text:'编辑数据集名称',commits:[added],added:true},
    {category:'修复',area:'申请表',text:'阻止提交空名称',commits:[added,fixed],deliveredBy:fixed},
  ]};
  assert.equal(apply(home,plan,candidate).status,'saved');
  const website = path.join(home,'.agents/skills-hub/home/website');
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
  assert.equal(period.collectionAt,plan.frozen.collectionAt);
  assert.equal(catalog.windows[0].collectionAt,period.collectionAt);
  assert.deepEqual([period.stats.linesAdded,period.stats.linesDeleted],[3,1]);
  const task = period.entries.find(entry=>entry.category==='修复');
  assert.equal(task.area,'申请表');
  assert.equal(task.date,'2025-10-06');
  const html = rel => JSON.parse(fs.readFileSync(path.join(source,rel,'index.content.json'))).markup;
  assert.ok(html('projects').includes('<dt>仓库累计提交</dt><dd>4</dd>'));
  for (const route of ['changelog','projects/datasets']) {
    assert.match(html(route),/创建数据集/u);
    assert.match(html(route),/编辑数据集名称/u);
    assert.ok(html(route).includes('#'+task.key));
  }
  assert.ok(html('projects/datasets/changelog').includes('id="'+task.key+'"'));
  for (const bytes of expectedData.values()) {
    for (const oid of plan.commits) assert.ok(!bytes.includes(oid));
  }
  const doc = path.join(home,'.agents/skills-hub/home/website/changelogs/datasets.json');
  const data = JSON.parse(fs.readFileSync(doc,'utf8'));
  const range = data.ranges[0];
  const originalTask = range.ledger.tasks.find(entry=>entry.text === '编辑数据集名称');
  originalTask.text = '更换数据集显示名称';
  range.notes = ['人工附注（'+base+'）'];
  data.notes = ['项目补记'];
  writeJson(doc,data);
  const annotated = inputs(website).model.projects[0];
  assert.equal(annotated.stats.changes,3);
  assert.ok(annotated.periods[0].notes.includes('人工附注（〔提交标识〕）'));
  assert.equal(annotated.legacy,'项目补记');
  const rebuilt = render(website,path.join(root,'rebuilt'),{...model,projects:[annotated]});
  for (const artifact of ['data/projects/datasets.json','home-assets/search-index.js']) {
    const contents = rebuilt.expectedData.get(artifact);
    assert.match(contents,/更换数据集显示名称/u);
    assert.match(contents,/人工附注/u);
    assert.doesNotMatch(contents,/编辑数据集名称/u);
  }
});
