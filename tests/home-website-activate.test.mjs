import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { command, isolatedGitEnvironment, temporary, write } from './helpers.mjs';

const canonical = fileURLToPath(new URL('../skills/home/', import.meta.url));

test('activation and migration CLIs run when an ancestor of the script is a directory alias', t => {
  const root = temporary(t, 'home-cli-alias-');
  const alias = path.join(root, 'home-skills');
  fs.symlinkSync(canonical, alias, process.platform === 'win32' ? 'junction' : 'dir');
  for (const [skill, filename] of [
    ['home-website', 'activate.mjs'],
    ['home-project-changelog', 'migrate.mjs'],
  ]) {
    const script = path.join(alias, skill, 'scripts', filename);
    const result = command(process.execPath, [script, '--help']);
    assert.equal(result.status, 0, result.stderr);
    assert.ok(result.stdout.includes(filename), 'Missing command output for '+filename);
  }
});

test('selecting the website for installation includes its Git evidence dependencies', t => {
  const home = temporary(t, 'home-website-install-');
  const cli = fileURLToPath(new URL('../install.mjs', import.meta.url));
  for (const [args, expected] of [
    [['list', '--skill', 'home-website'], ['home-website']],
    [['install', '--skill', 'home-website', '--dry-run'], ['home-project-changelog', 'home-route', 'home-website']],
    [['install', '--skill', 'home-project-changelog', '--dry-run'], ['home-project-changelog']],
  ]) {
    const result = command(process.execPath, [cli, ...args], {cwd:home});
    assert.equal(result.status, 0, result.stderr);
    const rows = result.stdout.split(/\r?\n/u);
    const names = rows.flatMap(line => (line.match(/^(?:home\s+|would \w+\s+)(home-[\w-]+)(?:\s|$)/u) ?? []).slice(1));
    assert.deepEqual(names, expected);
  }
  assert.deepEqual(fs.readdirSync(home), []);
});

test('website activation requests full-history evidence once and requests only new Git commits afterward', async t => {
  const root = temporary(t, 'home-website-activate-');
  const home = path.join(root, 'home');
  const checkout = path.join(root, 'datasets');
  const installed = path.join(home, '.agents', 'skills');
  const website = path.join(home, '.agents', 'skills-hub', 'home', 'website');
  const projectLog = path.join(website, 'changelogs', 'datasets.json');
  fs.mkdirSync(checkout);
  for (const name of ['home-website', 'home-project-changelog', 'home-route']) {
    fs.cpSync(path.join(canonical, name), path.join(installed, name), {recursive:true});
  }
  const env = isolatedGitEnvironment(path.join(root, 'config'));
  env.GIT_ALLOW_PROTOCOL = 'file';
  env.npm_config_offline = 'true';
  function git(args, date) {
    const result = command('git', ['-C', checkout, ...args], {env:{
      ...env, ...(date && {GIT_AUTHOR_DATE:date, GIT_COMMITTER_DATE:date}),
    }});
    assert.equal(result.status, 0, result.stderr);
    return result.stdout.trim();
  }
  function commit(filename, content, date) {
    write(path.join(checkout, filename), content);
    git(['add', '--', filename]);
    git(['commit', '-qm', filename], date);
    return git(['rev-parse', 'HEAD']);
  }
  function run(skill, script, ...args) {
    const result = command(process.execPath, [path.join(installed, skill, 'scripts', script), ...args], {env, cwd:home});
    assert.equal(result.status, 0, result.stderr || result.stdout);
    return JSON.parse(result.stdout);
  }
  function activate(...args) {
    const result = run('home-website', 'activate.mjs', '--home', home, ...args);
    assert.equal(result.status, 'needs-analysis');
    assert.deepEqual(result.review.map(({id}) => id), ['datasets']);
    const [{snapshot}] = result.review;
    assert.ok(path.isAbsolute(snapshot));
    assert.equal(path.dirname(path.dirname(snapshot)),path.join(fs.realpathSync(home),'temp','skills-hub','home'));
    assert.equal(fs.existsSync(path.join(home,'temp','home')),false);
    return {snapshot, data:JSON.parse(fs.readFileSync(snapshot, 'utf8'))};
  }
  function save({snapshot, data}, tasks) {
    const batch = run('home-project-changelog', 'changelog.mjs', 'evidence', '--snapshot', snapshot);
    assert.equal(batch.nextOffset, null);
    assert.deepEqual(new Set(batch.evidence.map(({commit}) => commit)), new Set(tasks.keys()));
    const entries = batch.evidence.map(({commit, subject}) => {
      const {file, ...task} = tasks.get(commit);
      assert.equal(subject, file);
      return {...task, commits:[commit]};
    });
    const candidate = write(path.join(path.dirname(snapshot), 'candidate.json'), JSON.stringify({
      repoId:data.repoId, rangeId:batch.rangeId, batches:[batch.evidence.map(({commit}) => commit)], entries,
    }));
    const result = run('home-project-changelog', 'changelog.mjs', 'apply', '--home', home, '--snapshot', snapshot, '--candidate', candidate);
    assert.equal(result.status, 'saved');
  }

  git(['init', '-q', '-b', 'main']);
  git(['config', 'user.name', 'Fixture']);
  git(['config', 'user.email', 'fixture@example.invalid']);
  const create = commit('create.txt', 'Create dataset', '2025-09-10T12:00:00Z');
  const rename = commit('rename.txt', 'Rename dataset', '2025-10-12T12:00:00Z');
  write(path.join(home, '.agents', 'skills-hub', 'home', 'repos.json'), JSON.stringify({
    formatVersion:1, repos:[{id:'datasets', purpose:'管理数据集', localPath:'../datasets', remote:''}],
  }));
  const outside = path.join(root,'outside'), alias = path.join(home,'temp','skills-hub');
  fs.mkdirSync(outside);
  fs.mkdirSync(path.dirname(alias));
  fs.symlinkSync(outside,alias,process.platform === 'win32' ? 'junction' : 'dir');
  const blocked = command(process.execPath,[path.join(installed,'home-website/scripts/activate.mjs'),
    '--home',home,'--title','数据集项目站'],{env,cwd:home});
  assert.equal(blocked.status,1,blocked.stderr);
  assert.match(JSON.parse(blocked.stdout).blocked[0].message,/网站取证需要普通目录/u);
  assert.deepEqual(fs.readdirSync(outside),[]);
  fs.unlinkSync(alias);
  const first = activate('--title', '数据集项目站');
  assert.equal(JSON.parse(fs.readFileSync(path.join(website, 'site.config.json'), 'utf8')).title, '数据集项目站');
  assert.equal(first.data.record.kind, 'full-history');
  assert.equal(first.data.record.from, null);
  assert.equal(first.data.record.stats.rangeCommitCount, 2);
  assert.deepEqual(new Set(first.data.commits), new Set([create, rename]));
  assert.equal(fs.existsSync(projectLog), false);
  save(first, new Map([
    [create, {file:'create.txt', category:'功能', area:'数据集', text:'创建数据集', added:true}],
    [rename, {file:'rename.txt', category:'功能', area:'数据集', text:'更换数据集名称', added:true}],
  ]));
  const initialLog = JSON.parse(fs.readFileSync(projectLog, 'utf8'));
  assert.equal(initialLog.ranges.length, 1);
  const fix = commit('validate.txt', 'Validate dataset name', '2025-11-15T12:00:00Z');
  const second = activate();
  assert.equal(second.data.record.kind, 'delta');
  assert.equal(second.data.record.previousRangeId, initialLog.lastSuccessfulRangeId);
  assert.equal(second.data.record.from.commit, rename);
  assert.equal(second.data.record.stats.rangeCommitCount, 1);
  assert.deepEqual(second.data.commits, [fix]);
  save(second, new Map([
    [fix, {file:'validate.txt', category:'修复', area:'数据集', text:'阻止空名称'}],
  ]));
  const updated = JSON.parse(fs.readFileSync(projectLog, 'utf8'));
  assert.equal(updated.ranges.length, 2);
  assert.deepEqual(updated.ranges[0], initialLog.ranges[0]);
  assert.deepEqual(fs.readdirSync(path.dirname(projectLog)).sort(), ['datasets.json']);

  const {inputs} = await import(pathToFileURL(path.join(website, 'scripts', 'inputs.mjs')));
  const {render} = await import(pathToFileURL(path.join(website, 'scripts', 'render.mjs')));
  const {model} = inputs(website);
  const {expectedData} = render(website, path.join(root, 'render'), model);
  const published = JSON.parse(expectedData.get('data/projects/datasets.json'));
  assert.deepEqual(published.ranges.flatMap(range => range.entries.map(({text}) => text)).sort(),
    ['创建数据集', '更换数据集名称', '阻止空名称'].sort());
  assert.equal(published.stats.commits, 3);

  // A separately maintained renderer can retire the rankings without losing Git range checks.
  write(path.join(website,'site.config.json'),JSON.stringify({managedTemplates:false}));
  const removed = path.join(website,'contributors.json');
  fs.unlinkSync(removed);
  write(path.join(website,'scripts/site.mjs'),`
    console.log(JSON.stringify(process.argv[2] === 'sources'
      ? {eligible:[{id:'datasets',status:'saved'}],needsGeneration:[],collectContributions:false}
      : {status:'unchanged'}));
  `);
  const lock = JSON.parse(fs.readFileSync(path.join(website,'package-lock.json'),'utf8'));
  write(path.join(website,'node_modules/vitepress/package.json'),JSON.stringify(lock.packages['node_modules/vitepress']));
  const recheck = run('home-website', 'activate.mjs', '--home', home);
  assert.equal(recheck.status,'unchanged');
  assert.deepEqual(recheck.checked,['datasets']);
  assert.deepEqual(recheck.contributions,[]);
  assert.deepEqual(recheck.templateConflicts,[]);
  assert.equal(fs.existsSync(removed),false);
  assert.deepEqual(JSON.parse(fs.readFileSync(projectLog,'utf8')),updated);
});
