import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { regularFiles, treeDigest } from '../../../../install.mjs';
import { readMaterials, resolveMaterialPath, stringifyTsv, PARENT_COLUMNS } from '../../../../scripts/materials-manifest.mjs';
import { syncMaterials } from '../../../../scripts/sync-materials.mjs';
import { check } from '../../../../scripts/validate-materials.mjs';
import { runtimeDigest } from './round.mjs';

const read = p => fs.readFileSync(p,'utf8');
const names = group => group.map(p => p.project);
const byName = model => new Map(model.projects.map(p => [p.project,p]));
const unchanged = (a,b) => PARENT_COLUMNS.every(k => a[k] === b[k]);

function workspace(round, group) {
  const base = resolveMaterialPath(round.temp,'groups','directory');
  const key = group[0].project;
  const dir = path.join(base,key);
  if (fs.lstatSync(dir,{throwIfNoEntry:false})) resolveMaterialPath(base,key,'directory');
  return { dir, directory:path.join(dir,'materials') };
}

function prepared(round,group) {
  const {dir,directory} = workspace(round,group);
  if (!fs.lstatSync(directory,{throwIfNoEntry:false})) return;
  const report = read(resolveMaterialPath(dir,'materials/REPORT.md'));
  const model = readMaterials(dir);
  const branches = new Map();
  if (model.projects.length !== group.length) throw Error('准备组不完整');
  for (const [i,p] of model.projects.entries()) {
    if (!unchanged({...p,revision:group[i].revision},group[i])) throw Error('准备来源身份不符 '+p.project);
    const lines = report.split(/\r?\n/);
    const index = lines.findIndex(l=>l.startsWith('## '+p.project+': '));
    const prefix = `Source root: ${p.source_root}; resolved default branch: `;
    if (index<0 || !lines[index+1]?.startsWith(prefix)) throw Error('缺少来源分支 '+p.project);
    const ref = lines[index+1].slice(prefix.length);
    if (branches.has(ref) && branches.get(ref)!==p.revision) throw Error('同仓同分支在准备时前移，请重新准备本组 '+ref);
    branches.set(ref,p.revision);
  }
  return model;
}

export function candidates(round) {
  const models = [];
  for (const group of round.groups) {
    try {
      const model = prepared(round,group);
      if (model) models.push(model);
    } catch (error) {
      console.warn(group[0].project,'准备组异常，只能标为受阻。',error.message);
    }
  }
  return {projects:models.flatMap(m=>m.projects),rows:models.flatMap(m=>m.rows)};
}

function checkOriginal(round,group,live) {
  for (const p of group) {
    const relative = 'materials/'+p.project;
    if (!live.has(p.project) || !unchanged(p,live.get(p.project)) ||
      treeDigest(path.join(round.root,relative))!==treeDigest(path.join(round.temp,'before',relative))) {
      throw Error('正式材料已偏离开轮版本 '+p.project);
    }
  }
}

export async function prepare(round, only) {
  const results = [];
  const live = byName(readMaterials(round.root));
  for (const group of round.groups) {
    const key = group[0].project;
    if (only && only!==key) continue;
    try {
      const {dir,directory} = workspace(round,group);
      let model = prepared(round,group);
      if (!model) {
        checkOriginal(round,group,live);
        if (!fs.existsSync(dir)) fs.mkdirSync(dir);
        await syncMaterials({repoRoot:round.root,materialsRoot:path.join(round.root,'materials'),
          projects:names(group),mode:'prepare',directory});
        model = prepared(round,group);
      }
      results.push({key,projects:model.projects,report:path.join(directory,'REPORT.md')});
    } catch(error) {
      results.push({key,error:error.message});
    }
  }
  if (!results.length) throw Error('同步组不存在 '+only);
  return results;
}

// 评审阶段只继承已有关系。同内容移动必须是唯一配对。新采用与改归属经实施票处理。
function protectMappings(previous,next) {
  const old = new Map(previous.rows.map(r=>[r.path,r]));
  const current = new Set(next.rows.map(r=>r.path));
  for (const row of next.rows) {
    let prior = old.get(row.path);
    if (!prior && (row.runtime_paths || row.runtime_reviewed_blob)) {
      const from = previous.rows.filter(r=>!current.has(r.path) && r.source_git_blob===row.source_git_blob);
      const to = next.rows.filter(r=>!old.has(r.path) && r.source_git_blob===row.source_git_blob);
      if (from.length===1 && to.length===1) prior = from[0];
    }
    if (row.runtime_paths!==(prior?.runtime_paths||'') || row.runtime_reviewed_blob!==(prior?.runtime_reviewed_blob||'')) {
      throw Error('运行映射改变或提前前移复核依据 '+previous.project+'/'+row.path);
    }
  }
}

// 仅复制本仓的测试与运行资源。候选材料留在数据目录，不将其用作可执行代码。
function trial(round,group,model,current,directory) {
  const selected = byName(model);
  const scratch = fs.mkdtempSync(path.join(round.temp,'trial-'));
  const copy = (from,to) => {
    if (fs.lstatSync(from).isDirectory()) regularFiles(from);
    else if (!fs.lstatSync(from).isFile()) throw Error('不能复制链接 '+from);
    fs.cpSync(from,to,{recursive:true});
  };
  try {
    const tests = [];
    if (selected.has('modern-web-guidance')) tests.push('web-upstream');
    if (selected.has('dashboard-design-skill')) tests.push('dashboard-upstream');
    if (group.some(p=>p.rows.some(r=>r.runtime_paths.includes('skills/offices/')))) tests.push('offices');
    const folders = ['skills','upstream-skills'];
    if (tests.length) folders.push('scripts','tests','licenses','install.mjs','cli.mjs','tree-select.mjs','package.json','THIRD_PARTY_NOTICES.md');
    for (const dir of folders) copy(path.join(round.root,dir),path.join(scratch,dir));
    const merged = [...current.values()].map(p=>selected.get(p.project) ?? p);
    fs.mkdirSync(path.join(scratch,'materials'));
    fs.writeFileSync(path.join(scratch,'materials/manifest.tsv'),stringifyTsv(merged,PARENT_COLUMNS));
    for (const p of merged) {
      const base = selected.has(p.project) ? directory : path.join(round.root,'materials');
      copy(path.join(base,p.project),path.join(scratch,'materials',p.project));
    }
    const failures = check(scratch,{output() {}});
    if (failures.length) throw Error(failures.join('\n'));
    if (tests.length) {
      // Node 在继承外层测试标记时会跳过嵌套运行并返回 0。
      const env = {...process.env};
      delete env.NODE_TEST_CONTEXT;
      execFileSync(process.execPath,['--test',...tests.map(f=>'tests/'+f+'.test.mjs')],
        {cwd:scratch,env,windowsHide:true,encoding:'utf8',stdio:['ignore','pipe','pipe']});
    }
  } catch (error) {
    const log = path.join(round.temp,path.basename(scratch)+'-'+group[0].project+'.log');
    fs.writeFileSync(log,[error.message,error.stdout,error.stderr].filter(Boolean).join('\n'),{flag:'wx'});
    throw Error('隔离检查失败，查看 '+log);
  } finally {
    fs.rmSync(scratch,{recursive:true,force:true,maxRetries:3});
  }
}

export async function applyGroup(round,key) {
  const group = round.groups.find(g=>g[0].project===key);
  if (!group) throw Error('同步组不存在 '+key);
  const model = prepared(round,group);
  if (!model) throw Error('尚未准备 '+key);
  const live = byName(readMaterials(round.root));
  const {directory} = workspace(round,group);
  if (model.projects.every(p=>live.has(p.project) && unchanged(p,live.get(p.project)) &&
    treeDigest(path.join(directory,p.project))===treeDigest(path.join(round.root,'materials',p.project)))) return '正式材料已与候选一致';
  checkOriginal(round,group,live);
  const report = read(path.join(directory,'REPORT.md'));
  if (!/^## Outstanding work\r?\nNone\.\s*^## Completion notes/m.test(report)) throw Error('准备树仍有未完成的对照或分类');
  for (const [i,p] of group.entries()) protectMappings(p,model.projects[i]);
  const dirty = execFileSync('git',['-C',round.root,'status','--porcelain','--',...names(group).map(n=>'materials/'+n)],
    {encoding:'utf8',windowsHide:true});
  if (dirty.trim()) throw Error('本组有本地材料改动，先核对冲突 '+key);
  const digest = treeDigest(directory);
  const runtime = runtimeDigest(round.root);
  trial(round,group,model,live,directory);
  if (treeDigest(directory)!==digest) throw Error('隔离检查期间准备树发生变化');
  if (runtimeDigest(round.root)!==runtime) throw Error('隔离检查期间运行包发生变化，需重试该组');
  await syncMaterials({repoRoot:round.root,materialsRoot:path.join(round.root,'materials'),projects:names(group),mode:'apply',directory});
  const after = byName(readMaterials(round.root));
  for (const p of model.projects) {
    if (!unchanged(after.get(p.project),p) ||
      treeDigest(path.join(directory,p.project))!==treeDigest(path.join(round.root,'materials',p.project))) {
      throw Error('应用后回读不一致，请核对现场 '+p.project);
    }
  }
  return '隔离检查与应用后回读通过';
}
