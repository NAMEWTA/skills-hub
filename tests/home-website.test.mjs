import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { command, snapshot, temporary, write } from './helpers.mjs';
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
