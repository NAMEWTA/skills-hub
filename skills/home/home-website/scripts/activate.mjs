#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { parseArgs } from 'node:util';
import { fileURLToPath, pathToFileURL } from 'node:url';

function nodeJson(script, args, cwd) {
  const result = spawnSync(process.execPath,[script,...args],{cwd,windowsHide:true,encoding:'utf8',maxBuffer:16*1024*1024});
  if (result.error) throw result.error;
  if (result.status !== 0) throw Error(result.stderr.trim() || result.stdout.trim() || '命令退出 '+result.status);
  return JSON.parse(result.stdout);
}

function reviewDirectory(root) {
  let directory = root;
  for (const segment of ['temp','skills-hub','home']) {
    directory = path.join(directory,segment);
    try { fs.mkdirSync(directory,{mode:0o700}); }
    catch (error) { if (error.code !== 'EEXIST') throw error; }
    if (!fs.lstatSync(directory).isDirectory()) throw Error('网站取证需要普通目录：'+directory);
  }
  return fs.mkdtempSync(path.join(directory,'website-review-'));
}

function ensureBuildDependencies(website) {
  const manifest = path.join(website,'node_modules','vitepress','package.json');
  const lock = JSON.parse(fs.readFileSync(path.join(website,'package-lock.json'),'utf8'));
  if (fs.existsSync(manifest) && JSON.parse(fs.readFileSync(manifest,'utf8')).version === lock.packages['node_modules/vitepress'].version) return;
  const candidates = [process.env.npm_execpath,path.join(path.dirname(process.execPath),'node_modules/npm/bin/npm-cli.js'),
    path.resolve(path.dirname(process.execPath),'../lib/node_modules/npm/bin/npm-cli.js')];
  for (const directory of (process.env.PATH ?? process.env.Path ?? '').split(path.delimiter).filter(Boolean)) {
    candidates.push(path.join(directory,'npm'),path.join(directory,'node_modules/npm/bin/npm-cli.js'));
  }
  const npm = candidates.filter(Boolean).find(file => fs.existsSync(file) && fs.realpathSync(file).endsWith('npm-cli.js'));
  if (!npm) throw Error('构建依赖缺失。请在网站目录用 Node.js 自带的 npm ci 安装锁定依赖。');
  const result = spawnSync(process.execPath,[fs.realpathSync(npm),'ci','--ignore-scripts','--no-audit','--no-fund'],
    {cwd:website,windowsHide:true,encoding:'utf8',maxBuffer:8*1024*1024});
  if (result.error) throw result.error;
  if (result.status !== 0) throw Error('网站依赖安装失败。'+result.stderr.trim());
}

export async function activate(home, title) {
  if (!home) throw Error('激活网站需要 --home HOME。');
  const collectionAt = new Date().toISOString();
  const requested = path.resolve(home);
  const entry = fs.lstatSync(requested);
  if (!entry.isDirectory() || entry.isSymbolicLink()) throw Error('Home 根路径须为普通目录。');
  const root = fs.realpathSync(requested);
  const initialized = nodeJson(fileURLToPath(new URL('./init.mjs',import.meta.url)),
    ['--home',root,...(title === undefined ? [] : ['--title',title])],root);
  const website = initialized.website;
  const templateConflicts = initialized.conflicts.filter(name => name !== 'site.config.json');
  const site = path.join(website,'scripts','site.mjs');
  const sibling = (skill,file) => {
    const entry = path.join(root,'.agents','skills',skill,'scripts',file);
    if (!fs.existsSync(entry)) throw Error('网站取证需要已安装的 '+skill+'，请重新安装 home-website 及其依赖。');
    return import(pathToFileURL(entry).href);
  };
  let selection = nodeJson(site,['sources'],website);
  const blocked = [], review = [], checked = [], contributions = [];
  if (selection.needsGeneration.length) {
    const {migrate} = await sibling('home-project-changelog','migrate.mjs');
    const converted = migrate(root,{apply:true,repoIds:selection.needsGeneration.map(p=>p.id)});
    for (const name of converted.unpaired) blocked.push({id:name.slice(0,-3),message:'旧日志缺少成功游标，请先核实旧原件。'});
    if (converted.projects.length) selection = nodeJson(site,['sources'],website);
  }
  const storedOnly = selection.eligible.filter(project => project.sourceOnly && project.status === 'saved').map(project => project.id);
  for (const project of selection.eligible.filter(project => project.sourceOnly && project.status === 'missing')) {
    blocked.push({id:project.id, message:'项目没有已保存的日志。要采集 Git，请先登记仓库或声明其子模块路径。'});
  }
  const routed = selection.eligible.filter(project => !project.sourceOnly);
  if (routed.length) {
    const {readRegistry,readLocalPaths,routeRepo,routeSubmodule} = await sibling('home-route','route.mjs');
    const {freeze,snapshot} = await sibling('home-project-changelog','changelog.mjs');
    const collectContributions = selection.collectContributions === false ? null
      : (await sibling('home-project-changelog','contributions.mjs')).collectContributions;
    const registry = readRegistry(root), localPaths = readLocalPaths(root,registry);
    const byId = new Map(registry.repos.map(repo=>[repo.id,repo]));
    let work;
    for (const {id,parent,submodulePath} of routed) {
      if (blocked.some(item=>item.id === id)) continue;
      try {
        const route = parent
          ? routeSubmodule(root,registry,id,{parent,submodulePath},{localPaths,branchOnly:true})
          : routeRepo(root,byId.get(id),{localPaths,branchOnly:true});
        const plan = snapshot(root,freeze(root,route,{collectionAt}));
        if (plan.status === 'no-changes') {
          if (collectContributions) contributions.push(collectContributions(root,route));
          checked.push(id);
          continue;
        }
        if (plan.status !== 'ready') throw Error('未知 Git 取证状态 '+plan.status);
        work ??= reviewDirectory(root);
        const filename = path.join(work,id+'.snapshot.json');
        fs.writeFileSync(filename,JSON.stringify(plan,null,2)+'\n',{mode:0o600,flag:'wx'});
        review.push({id,snapshot:filename,rangeId:plan.record.rangeId,commits:plan.commits.length});
      } catch (error) { blocked.push({id,message:error.message}); }
    }
  }
  if (review.length || blocked.length) return {status:review.length?'needs-analysis':'blocked',website,checked,storedOnly,review,blocked,contributions,templateConflicts,
    next:'按 home-project-changelog 的 evidence 与 apply 核对、保存各冻结区间，然后重跑 activate。'};
  ensureBuildDependencies(website);
  return {...nodeJson(site,['refresh'],website), website, checked, storedOnly, blocked, contributions, templateConflicts};
}

function isDirectInvocation() {
  if (!process.argv[1]) return false;
  try { return fs.realpathSync.native(process.argv[1]) === fs.realpathSync.native(fileURLToPath(import.meta.url)); }
  catch { return false; }
}

if (isDirectInvocation()) {
  try {
    const {values} = parseArgs({options:{home:{type:'string'},title:{type:'string'},help:{type:'boolean'}}});
    if (values.help) console.log('node scripts/activate.mjs --home HOME [--title NAME]');
    else {
      const result = await activate(values.home,values.title);
      console.log(JSON.stringify(result,null,2));
      if (result.status === 'blocked' || result.blocked?.length) process.exitCode=1;
    }
  } catch (error) { console.error(JSON.stringify({status:'failed',message:error.message})); process.exitCode=1; }
}
