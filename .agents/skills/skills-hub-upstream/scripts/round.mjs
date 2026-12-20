import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { catalog, treeDigest } from '../../../../install.mjs';
import { readMaterials, resolveMaterialPath } from '../../../../scripts/materials-manifest.mjs';
import { check } from '../../../../scripts/validate-materials.mjs';
import { formatOpinions } from './recommendations.mjs';

export const changes = '.agents/skills-hub/dev/changes';
const temporary = 'temp/skills-hub/dev';
const idPattern = /^\d{4}-\d{2}-\d{2}-upstream-review-\d{2,}$/;
const read = p => fs.readFileSync(p, 'utf8');
const git = (root, ...args) => execFileSync('git', ['-C', root, ...args],
  { encoding: 'utf8', windowsHide: true }).trim();

export function assertRepo(root) {
  const pkg = JSON.parse(read(resolveMaterialPath(root, 'package.json')));
  if (pkg.name !== '@namewta/skills-hub') throw Error('只在 skills-hub 源仓根运行。');
  for (const p of ['install.mjs', 'scripts/sync-materials.mjs', 'materials/manifest.tsv']) resolveMaterialPath(root, p);
  for (const p of ['skills', 'upstream-skills']) resolveMaterialPath(root, p, 'directory');
}

// 每层单独检查，避免临时区或 Change 经链接重定向到其他目录。
function directory(root, relative) {
  let base = root;
  for (const part of relative.split('/')) {
    const target = path.join(base, part);
    if (!fs.lstatSync(target, { throwIfNoEntry: false })) fs.mkdirSync(target);
    base = resolveMaterialPath(base, part, 'directory');
  }
  return base;
}

export function inventory(root, before = readMaterials(root)) {
  const owners = new Map();
  for (const row of before.rows) {
    const names = new Set(row.runtime_paths.split(';').filter(Boolean).map(file =>
      file.startsWith('skills/') ? file.split('/')[2] : file.split('/')[1]));
    for (const name of names) {
      if (!owners.has(name)) owners.set(name, { sources: new Set(), pending: 0, missing: 0 });
      const entry = owners.get(name);
      entry.sources.add(row.project);
      if (!row.runtime_reviewed_blob) entry.missing++;
      else if (row.runtime_reviewed_blob !== row.source_git_blob) entry.pending++;
    }
  }
  const skills = catalog(root).map(({ name }) => {
    const { sources = [], pending = 0, missing = 0 } = owners.get(name) ?? {};
    owners.delete(name);
    return { name, sources: [...sources], pending, missing };
  });
  if (owners.size) throw Error(`运行映射找不到安装包 ${[...owners.keys()]}`);
  const groups = new Map();
  for (const p of before.projects) {
    const repo = p.repository.replace(/\/$/, '').replace(/\.git$/, '');
    if (!groups.has(repo)) groups.set(repo, []);
    groups.get(repo).push(p);
  }
  return { before, skills, groups: [...groups.values()] };
}

export function scope({ before, skills, groups }) {
  const mapped = before.rows.filter(r => r.runtime_paths);
  const count = skills.filter(s => s.sources.length).length;
  return [
    '# 本轮范围', '',
    `${groups.length} 个仓库，${before.projects.length} 个来源单元，${before.rows.length} 份来源文件。${mapped.length} 份有运行映射，展开后 ${mapped.reduce((n,r) => n+r.runtime_paths.split(';').length,0)} 条关系。`,
    `共 ${skills.length} 个运行包，${count} 个有映射，其中 ${skills.filter(s=>s.sources.length>1).length} 个涉及多个来源单元。${skills.length-count} 个无直接映射。`,
    '', '## 来源', '',
    '| 来源单元 | 同步组 | 原提交 | 候选提交 | 正式提交 | 结果 | 依据与接续 |',
    '| --- | --- | --- | --- | --- | --- | --- |',
    ...groups.flatMap(group => group.map(p => `| ${p.project} | ${group[0].project} | ${p.revision} | 未查 | ${p.revision} | 待核 | 待核 |`)),
    '', '## 技能', '',
    '| 技能 | 原来源单元 | 复核落后 | 依据缺失 | 核对深度、结论和意见号 |',
    '| --- | --- | --- | --- | --- |',
    ...skills.map(s=>`| ${s.name} | ${s.sources.join('、') || '无直接映射'} | ${s.pending} | ${s.missing} | 待核 |`), ''
  ].join('\n');
}

export function rounds(root) {
  if (!fs.existsSync(path.join(root, changes))) return [];
  return fs.readdirSync(resolveMaterialPath(root, changes, 'directory')).filter(id=>idPattern.test(id))
    .map(id=>({ id, dir:resolveMaterialPath(root, changes+'/'+id,'directory') }))
    .filter(({dir})=>!fs.existsSync(path.join(dir,'evidence.md')))
    .map(({id,dir})=>({
      id, planned:fs.existsSync(path.join(dir,'plan.md')),
      ready:['scope.md','source/request.md','recommendations.tsv','tasks/01-sync.md'].every(f=>fs.existsSync(path.join(dir,f)))
    }));
}

// 查历史不依赖临时副本。仅按正式轮次标识定位，演练和建工具的 Change 不能混入。
export function history(root) {
  const entries = [];
  const archive = '.agents/skills-hub/dev/archive/changes';
  for (const area of [changes,archive+'/implemented',archive+'/rejected']) {
    if (!fs.existsSync(path.join(root,area))) continue;
    for (const name of fs.readdirSync(resolveMaterialPath(root,area,'directory'))) {
      const id = area===changes ? name : name.replace(/^(architecture|feature|refactor|bug-fix|process)_/,'');
      if (!idPattern.test(id)) continue;
      const relative = area+'/'+name;
      const dir = resolveMaterialPath(root,relative,'directory');
      const files = ['evidence.md','plan.md','scope.md','recommendations.tsv','source/request.md']
        .filter(f=>fs.existsSync(path.join(dir,f)) && resolveMaterialPath(dir,f));
      const status = area.endsWith('/rejected') ? '归档未实施' : files.includes('evidence.md')
        ? '有验收记录' : area===changes ? '尚未结案' : '归档待核';
      entries.push({id,status,relative,files});
    }
  }
  return entries.sort((a,b)=>b.id.localeCompare(a.id,'en',{numeric:true}));
}

export function runtimeDigest(root) {
  const hash = createHash('sha256');
  for (const dir of ['skills','upstream-skills']) hash.update(treeDigest(path.join(root,dir)));
  hash.update(fs.readFileSync(resolveMaterialPath(root,'AGENTS.md')));
  return hash.digest('hex');
}

export function start(root, now = new Date()) {
  assertRepo(root);
  const info = inventory(root);
  const failures = check(root,{ output() {} });
  if (failures.length) throw Error(failures.join('\n'));
  const day = [now.getFullYear(), now.getMonth()+1, now.getDate()].map(n=>String(n).padStart(2,'0')).join('-');
  const head = git(root, 'rev-parse', 'HEAD');
  const local = git(root, 'status', '--porcelain', '--', 'skills', 'upstream-skills', 'materials', 'AGENTS.md');
  const parent = directory(root, changes);
  let id, change;
  for (let i = 1;; i++) {
    id = day+'-upstream-review-'+String(i).padStart(2,'0');
    change = path.join(parent,id);
    if (fs.existsSync(path.join(root,temporary,id))) continue;
    try { fs.mkdirSync(change); break; }
    catch (error) { if (error.code !== 'EEXIST') throw error; }
  }
  const temp = directory(root, temporary+'/'+id);
  const saved = directory(temp,'before');
  for (const p of ['materials','skills','upstream-skills','AGENTS.md']) {
    fs.cpSync(path.join(root,p),path.join(saved,p),{recursive:true,force:false,errorOnExist:true});
  }
  const original = treeDigest(path.join(saved,'materials'));
  const runtime = runtimeDigest(saved);
  if (original !== treeDigest(path.join(root,'materials')) || runtime !== runtimeDigest(root)) {
    throw Error('盘点时工作树发生变更，请复核本轮基线。');
  }
  directory(temp,'groups');
  for (const name of ['source','research','tasks']) directory(change,name);
  const write = (name, data) => fs.writeFileSync(path.join(change,name),data,{flag:'wx'});
  write('source/request.md', [
    '# 本轮请求', '', '调用 $skills-hub-upstream。同步全部登记来源并评审两个运行根，交付建议后等维护者审核。', '',
    '启动时间 '+now.toISOString(), '仓库提交 '+head, '材料摘要 '+original, '运行摘要 '+runtime, '',
    local ? '开轮时存在本地改动。查看临时目录中的 worktree.txt，保留现场。' : '开轮时材料、项目指令与两个运行根没有 Git 改动。',''
  ].join('\n'));
  fs.writeFileSync(path.join(temp,'worktree.txt'),local,{flag:'wx'});
  write('scope.md',scope(info));
  write('spec.md','# 本轮升级约定\n\n按[原始请求](source/request.md)和[覆盖范围](scope.md)逐项复核。先完成材料同步与意见交付。收到实施指令后按审核决定调整运行版。\n\n原有请求必须能找到入口。保留工具、输出、权限、失败处理和本地适配。独立中文包保持一对一。用相同输入、环境和权限复查正例、近似反例与失败路径。\n');
  write('tasks/01-sync.md','# 本轮材料同步与影响复核\n\n直接依赖 无\n\n依据[规格](../spec.md)核对[全部来源与运行包](../scope.md)。保留旧映射，逐组固定提交、补译并验证，合格组独立应用。不得修改运行包。报告来源版本、未完成组和恢复动作。\n\n- [ ] 每个来源都有真实状态，删除和移动能追到此前的运行影响。\n- [ ] 逐包审查，运行版及未复核的采用依据未前移。\n- [ ] 正式树和实际应用的组合版本通过相应验证，记录未验项。\n');
  write('recommendations.tsv',formatOpinions([]));
  return { root,id,change,temp,request:read(path.join(change,'source/request.md')),...info };
}

export function openRound(root,id) {
  assertRepo(root);
  if (!idPattern.test(id)) throw Error('需要明确的上游评审 Change 名称。');
  const change = resolveMaterialPath(root,changes+'/'+id,'directory');
  const temp = resolveMaterialPath(root,temporary+'/'+id,'directory');
  const request = read(resolveMaterialPath(change,'source/request.md'));
  const saved = resolveMaterialPath(temp,'before','directory');
  const digest = treeDigest(path.join(saved,'materials'));
  if (!request.split(/\r?\n/).includes('材料摘要 '+digest)) throw Error('开轮材料副本与原始记录不同。');
  if (!request.split(/\r?\n/).includes('运行摘要 '+runtimeDigest(saved))) throw Error('开轮运行包副本与原始记录不同。');
  return { root,id,change,temp,request,...inventory(saved) };
}
