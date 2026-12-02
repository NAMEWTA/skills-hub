import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { command, snapshot, temporary, write } from './helpers.mjs';
import { inputs } from '../skills/home/home-website/assets/website/scripts/inputs.mjs';
import { parseMarkdown } from '../skills/home/home-website/assets/website/site/templates/project-logs.mjs';

const init = fileURLToPath(new URL('../skills/home/home-website/scripts/init.mjs',import.meta.url));
const writeJson = (file, value) => write(file, JSON.stringify(value));
const log = [
  '## 2026-11-30 至 2026-12-05', '',
  '| 变更总数 | 功能 | 修复 | 重构 | 优化 | 维护 | 本次提交 |',
  '| ---: | ---: | ---: | ---: | ---: | ---: | ---: |',
  '| 1 | 1 | 0 | 0 | 0 | 0 | 1,289 |', '', '### 功能', '',
  '- **[安全]** 支持 [说明](https://private.example.invalid/RAW_LINK) 与 <b>普通文字</b>。',
].join('\n')+'\n';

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

test('website reads only registered public projects and keeps duplicate date ranges independently addressable', t => {
  const root = temporary(t,'home-website-inputs-');
  const home = path.join(root,'.agents','home');
  const website = path.join(home,'website');
  writeJson(path.join(website,'site.config.json'),{
    title:'站点',base:'/portfolio/',publicGroups:['公开'],overrides:{private:{hidden:true},quiet:{showChangelog:false}}
  });
  const repos = ['alpha','quiet','private'].map(id=>({id,purpose:'项目用途',groups:['公开','内部'],localPath:'../private-checkout',remote:''}));
  writeJson(path.join(home,'repos.json'),{formatVersion:1,repos});
  const logs = path.join(home,'changelogs');
  write(path.join(logs,'alpha.md'),'# Alpha\n\n'+log+'\n'+log);
  write(path.join(logs,'quiet.md'),log.replace('支持','不公开该条'));
  write(path.join(logs,'private.md'),log);
  write(path.join(logs,'orphan.md'),log);
  const before = snapshot(home);
  const {model,excluded} = inputs(website);
  assert.deepEqual(snapshot(home),before);
  assert.equal(model.base,'/portfolio/');
  assert.deepEqual(model.projects.map(p=>[p.id,p.groups,p.periods.length]),[['alpha',['公开'],2],['quiet',['公开'],0]]);
  assert.deepEqual(excluded,[{id:'quiet',reason:'changelog-disabled'},{id:'private',reason:'hidden'}]);
  assert.match(model.projects[0].periods[0].items[0][1],/支持 说明 与 <b>普通文字<\/b>。/u);
  assert.equal(model.projects[0].periods[0].commits,1289);
  assert.deepEqual(model.projects[0].periods[0].items[0][2],['安全']);
  assert.deepEqual(model.projects[0].periods.map(period=>period.key),['2026-11-30_2026-12-05-2','2026-11-30_2026-12-05-1']);
  assert.equal(model.projects[0].periods[1].key,parseMarkdown(log).periods[0].key);
  assert.doesNotMatch(JSON.stringify(model),/RAW_LINK|private-checkout|内部/u);
});
