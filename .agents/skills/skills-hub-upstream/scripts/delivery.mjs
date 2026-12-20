import fs from 'node:fs';
import path from 'node:path';
import { regularFiles, readUtf8 } from '../../../../install.mjs';
import { readMaterials, resolveMaterialPath } from '../../../../scripts/materials-manifest.mjs';
import { checkOpinions, selectOpinions } from './recommendations.mjs';
import { candidates } from './sync.mjs';
import { runtimeDigest } from './round.mjs';

const get = (dir, file) => readUtf8(resolveMaterialPath(dir,file));
const unique = values => [...new Set(values)];
const includesId = (text, id) => text.split(/[^a-zA-Z0-9-]+/).includes(id);
const structural = row => ['合并','拆分'].includes(row.动作);
const describe = rows => unique(rows.map(r => [
  '### '+r.意见号+' '+r.动作+' · '+r.现有任务,
  '',r.问题与改法,'','- 现有位置 `'+r.当前文件+'`','- 建议归属 `'+r.建议归属+'`',
  '- 保留 '+r.必须保留,'- 风险 '+r.风险,'- 验收 '+r.验收示例,''
].join('\n'))).join('\n');

// 只把真实意见投影为可编辑草稿。续跑不覆盖人工补充与评审决定。
export function draft(round) {
  const dir = round.change;
  const tasks = resolveMaterialPath(dir,'tasks','directory');
  const rows = checkOpinions({...round,candidates:candidates(round),draft:true});
  const created = [];
  function create(file, text) {
    const target = path.join(dir,file);
    if (fs.lstatSync(target,{throwIfNoEntry:false})) return;
    fs.writeFileSync(target,text.trimEnd()+'\n',{flag:'wx'});
    created.push(file);
  }
  const proposed = rows.filter(r=>r.实施票);
  for (const file of unique(proposed.map(r=>r.实施票))) {
    const part = proposed.filter(r=>r.实施票===file);
    const ids = unique(part.map(r=>r.意见号)).join('、');
    if (file==='tasks/01-sync.md') throw Error('同步票不能承担运行版修改');
    create(file,[
      '# '+ids+' '+part[0].现有任务,'',
      '按[本轮规格](../spec.md)及[意见表](../recommendations.tsv)核对适用条件。维护者发出实施指令后按采纳范围执行。',
      '', '直接依赖、改动范围和失败恢复待补写。', '', '## 交付和验收', '', describe(part)
    ].join('\n'));
  }
  for (const [file,title,selected] of [
    ['optimization.md','优化计划',rows.filter(r=>!structural(r))],
    ['refactor.md','重构计划',rows.filter(structural)]
  ]) create(file,'# '+title+'\n\n待补写本轮结论与取舍。\n\n## 对应意见\n\n'+describe(selected));
  const tickets = fs.readdirSync(tasks).filter(n=>n.endsWith('.md')).sort().map(n=>{
    const title = get(tasks,n).split(/\r?\n/)[0].replace(/^#\s*/, '');
    return '- ['+title+'](tasks/'+n+')';
  });
  create('plan.md',[
    '# '+round.id+' 升级实施计划','',
    '[覆盖范围](scope.md) / [规格](spec.md) / [意见表](recommendations.tsv) / [优化](optimization.md) / [重构](refactor.md)',
    '', '待补写材料实绩、优先级、依赖、接续点与整体验收。','', '## 实施票','', ...tickets,''
  ].join('\n'));
  return created;
}

function scopeRows(round) {
  const text = get(round.change,'scope.md');
  return text.split(/\r?\n/).filter(s=>s.startsWith('|')).map(s=>s.split('|').slice(1,-1).map(c=>c.trim()));
}

function validResult([,,old,candidate,current,result]) {
  if (result==='无变化') return old===current && current===candidate;
  if (result==='已更新') return current===candidate;
  if (result==='待联动') return old===current && candidate!=='-';
  return result==='受阻' && old===current;
}

function sourceVersions(round,next) {
  const versions = model => new Map(model.projects.map(p=>[p.project,p.revision]));
  const live = versions(readMaterials(round.root)), prepared = versions(next);
  return round.groups.flatMap(group=>group.map(p=>[
    p.project,group[0].project,p.revision,prepared.get(p.project)??'-',live.get(p.project)
  ]));
}

// 只读回显当前版本组合的人工结论。过期、缺项或重复的记录均需复核。
export function sourceStatus(round) {
  const rows = scopeRows(round);
  return sourceVersions(round,candidates(round)).map(key=>{
    const matches = rows.filter(r=>r.length===7 && r[0]===key[0]);
    const [row] = matches;
    if (matches.length===1 && key.every((v,i)=>v===row[i]) && validResult(row)
      && row[6] && !['未查','待核'].includes(row[6])) return row;
    return [...key,'待核','待核'];
  });
}

function coverage(round, next) {
  const rows = scopeRows(round);
  const lookup = (name,size) => {
    const matches = rows.filter(row=>row[0]===name && row.length===size);
    if (matches.length!==1 || matches[0].some(v=>!v || ['未查','待核'].includes(v))) throw Error('覆盖表缺项或重复 '+name);
    return matches[0];
  };
  for (const key of sourceVersions(round,next)) {
    const row = lookup(key[0],7);
    if (key.some((v,i)=>v!==row[i])) throw Error('覆盖表与实际版本不符 '+key[0]);
    if (!validResult(row)) throw Error('同步结论与版本不符 '+key[0]);
  }
  for (const skill of round.skills) lookup(skill.name,5);
}

function dependencies(text,name) {
  const lines = text.split(/\r?\n/).filter(l=>l.startsWith('直接依赖'));
  const links = [...(lines[0]??'').matchAll(/\]\(([^)]+)\)/g)].map(m=>m[1].replace(/^\.\//,''));
  const none = /^直接依赖\s+无(?:[。.\s]|$)/u.test(lines[0]);
  if (lines.length!==1 || none===Boolean(links.length) || links.some(n=>!/^[^/\\]+\.md$/.test(n))) {
    throw Error('依赖须写“直接依赖 无”或同目录票据链接 '+name);
  }
  return links;
}

export function verify(round) {
  const dir = round.change;
  const next = candidates(round);
  const rows = checkOpinions({...round,candidates:next});
  coverage(round,next);
  const complete = file => {
    const text = get(dir,file);
    if (!text.replace(/^#.*$/gm,'').trim() || text.includes('待补写')) throw Error('交付尚未完成 '+file);
    return text;
  };
  const research = regularFiles(resolveMaterialPath(dir,'research','directory')).filter(f=>f.endsWith('.md'));
  if (!research.some(file=>readUtf8(file).trim())) throw Error('缺少本轮研究记录');
  complete('spec.md');
  complete('evidences/01-sync.md');
  const plan = complete('plan.md'), optimization = complete('optimization.md'), refactor = complete('refactor.md');
  const tasks = fs.readdirSync(resolveMaterialPath(dir,'tasks','directory')).filter(n=>n.endsWith('.md'));
  const pending = new Map();
  for (const name of tasks) {
    const text = complete('tasks/'+name);
    if (!plan.includes('](tasks/'+name+')')) throw Error('计划遗漏票据 '+name);
    const references = dependencies(text,name);
    if (references.some(n=>!tasks.includes(n))) throw Error('票据依赖缺失 '+name);
    pending.set(name,references);
  }
  while (pending.size) {
    const open = [...pending.keys()].filter(name=>pending.get(name).every(n=>!pending.has(n)));
    if (!open.length) throw Error('票据依赖成环 '+[...pending.keys()]);
    for (const name of open) pending.delete(name);
  }
  for (const r of rows) {
    if (!includesId(structural(r) ? refactor : optimization,r.意见号)) throw Error('计划遗漏意见 '+r.意见号);
    if (r.实施票 && (!includesId(get(dir,r.实施票),r.意见号) || r.实施票==='tasks/01-sync.md')) throw Error('票据未承接意见 '+r.意见号);
    if (r.处置==='已实施') complete(r.实施票.replace('tasks/','evidences/'));
  }
  if (!round.request.split(/\r?\n/).includes('运行摘要 '+runtimeDigest(round.root))) {
    console.warn('运行内容已偏离开轮版本，先逐项核对当前变动与已实施票据。');
  }
  return rows;
}

export function selection(round,ids) {
  if (fs.existsSync(path.join(round.change,'evidence.md'))) throw Error('本轮已经结束');
  const rows = verify(round);
  const selected = selectOpinions(rows,ids);
  const files = unique(selected.map(r=>r.实施票));
  for (const file of files) {
    // 只提示共同票据，选择结果始终限于用户点名的意见。
    const others = rows.filter(r=>r.实施票===file && !selected.includes(r) && r.处置!=='已实施');
    if (others.length) console.warn(file+' 含未选意见，请隔离修改范围 '+unique(others.map(r=>r.意见号)));
    for (const prior of dependencies(get(round.change,file),file)) {
      if (!files.includes('tasks/'+prior) && prior!=='01-sync.md' &&
          !rows.some(r=>r.实施票==='tasks/'+prior && r.处置==='已实施')) {
        console.warn(file+' 有未选前置 '+prior+'，先核实是否具备所需产物。');
      }
    }
  }
  return selected;
}
