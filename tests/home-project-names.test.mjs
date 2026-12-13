import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { command, isolatedGitEnvironment, temporary, write } from './helpers.mjs';
import { inspectRegistry, renderMap, setProjectNames } from '../skills/home/home-setup/scripts/registry.mjs';
import { inputs } from '../skills/home/home-website/assets/website/scripts/inputs.mjs';

const skills = fileURLToPath(new URL('../skills/home/', import.meta.url));
const route = path.join(skills, 'home-route/scripts/route.mjs');
const changelog = path.join(skills, 'home-project-changelog/scripts/changelog.mjs');
const original = fs.readFileSync(path.join(skills, 'home-project-changelog/assets/project-changelog.example.json'), 'utf8');
const writeJson = (file, value) => write(file, JSON.stringify(value));

test('one preferred name works across offline logs, routing and publication while IDs keep their meaning', t => {
  const home = temporary(t, 'home-project-names-');
  const domain = path.join(home, '.agents/skills-hub/home');
  const website = path.join(domain, 'website');
  const source = write(path.join(website,'changelogs/project-a.json'), original);
  const registry = writeJson(path.join(domain, 'repos.json'), {formatVersion:2, repos:[
    {id:'portal', purpose:'门户', localPath:'./portal', intent:'work', remotes:[], primaryRemote:null, aliases:['project-a','内部简称']},
  ]});
  const settings = {title:'产品进展',base:'/',overrides:{'project-a':{displayName:'站点旧名'}}};
  const config = writeJson(path.join(website,'site.config.json'), settings);
  const names = {portal:'业务门户', 'project-a':'结算平台'};
  assert.equal(setProjectNames(home, names).status, 'saved');
  const saved = fs.readFileSync(registry);
  assert.equal(setProjectNames(home, names).status, 'unchanged');
  assert.throws(() => setProjectNames(home, {portal:'已更改', missing:'未知'}), {code:'UNKNOWN_REPO'});
  for (const name of ['', ' 空格', '多\n行']) assert.throws(() => setProjectNames(home, {portal:name}), {code:'INVALID_PROJECT_NAMES'});
  assert.deepEqual(fs.readFileSync(registry), saved);
  const current = inspectRegistry(home).registry;
  assert.deepEqual(current.repos.map(project => project.id), ['portal']);
  assert.match(renderMap(current), /project-a \| 结算平台/u);

  function lookup(name, ...args) {
    return JSON.parse(command(process.execPath, [route,'--home',home,'--repo',name,...args]).stdout);
  }
  assert.deepEqual(lookup('结算平台'), {status:'changelog_only',repoId:'project-a',changelog:'.agents/skills-hub/home/website/changelogs/project-a.json',displayName:'结算平台'});
  assert.equal(lookup('结算平台','--branch-only').code, 'CHECKOUT_NOT_REGISTERED');
  const show = name => command(process.execPath, [changelog,'show','--home',home,'--repo',name]);
  assert.equal(show('结算平台').stdout, original);
  assert.equal(show('project-a').stdout, original);
  assert.deepEqual(inputs(website).model.projects, []);
  settings.projectIds = ['project-a'];
  writeJson(config, settings);
  const published = inputs(website);
  assert.equal(published.eligible[0].sourceOnly, true);
  assert.deepEqual(published.model.projects.map(p => [p.id,p.name]), [['project-a','结算平台']]);
  assert.doesNotMatch(JSON.stringify(published.model), /内部简称|站点旧名/u);

  setProjectNames(home, {'project-a':'内部简称'});
  assert.deepEqual(lookup('内部简称').candidates.map(p => p.id).sort(), ['portal','project-a']);
  assert.equal(JSON.parse(show('内部简称').stderr).code, 'AMBIGUOUS_PROJECT');
  assert.equal(lookup('project-a').repoId, 'project-a');
  assert.equal(lookup('结算平台').status, 'not_found');
  assert.equal(inputs(website).model.projects[0].name, '内部简称');
  assert.deepEqual(inputs(website).model.projects[0].stats, published.model.projects[0].stats);
  assert.equal(fs.readFileSync(source, 'utf8'), original);
});

test('a named submodule resolves through its registered parent and verified Git path', t => {
  const home = temporary(t, 'home-named-submodule-');
  const env = isolatedGitEnvironment(path.join(home,'git-config'));
  const parent = path.join(home, 'parent');
  const child = path.join(home, 'origin-child');
  function git(cwd, ...args) {
    const run = command('git', ['-C',cwd,'-c','user.name=Fixture','-c','user.email=fixture@example.invalid',...args], {env});
    assert.equal(run.status, 0, run.stderr);
  }
  for (const repo of [parent,child]) {
    git(home, 'init','-q','-b','main',repo);
    git(repo, 'commit','-qm','initial','--allow-empty');
  }
  git(parent,'-c','protocol.file.allow=always','submodule','add','-q','--name','component',child,'modules/backend');
  git(parent,'commit','-qm','add component');
  const domain = path.join(home,'.agents/skills-hub/home');
  const config = path.join(domain,'website/site.config.json');
  writeJson(path.join(domain,'repos.json'), {formatVersion:2,repos:[
    {id:'parent',purpose:'父项目',intent:'work',localPath:'./parent',remotes:[],primaryRemote:null},
  ]});
  writeJson(config,{overrides:{backend:{submoduleOf:'parent',submodulePath:'modules/backend'}}});
  setProjectNames(home, {backend:'大赛后台'});
  const missing = command(process.execPath, [changelog,'recover','--home',home,'--repo','大赛后台']);
  assert.equal(JSON.parse(missing.stdout).status, 'missing');
  function lookup(submodulePath) {
    writeJson(config,{overrides:{backend:{submoduleOf:'parent',submodulePath}}});
    return JSON.parse(command(process.execPath,[route,'--home',home,'--repo','大赛后台','--branch-only'],{env}).stdout);
  }
  const found = lookup('modules/backend');
  assert.equal(found.status, 'resolved', found.message);
  assert.equal(found.repoId, 'backend');
  assert.equal(found.displayName, '大赛后台');
  assert.equal(found.actualCheckout, fs.realpathSync.native(path.join(parent,'modules/backend')));
  assert.equal(lookup('modules/other').code, 'INVALID_SUBMODULE');
});
