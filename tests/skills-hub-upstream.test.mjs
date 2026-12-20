import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { catalog, repositoryRoot, treeDigest } from '../install.mjs';
import { readMaterials, stringifyTsv, CHILD_COLUMNS, PARENT_COLUMNS } from '../scripts/materials-manifest.mjs';
import { start, inventory, openRound, rounds, runtimeDigest, scope } from '../.agents/skills/skills-hub-upstream/scripts/round.mjs';
import { prepare, applyGroup, candidates } from '../.agents/skills/skills-hub-upstream/scripts/sync.mjs';
import { draft, verify, selection } from '../.agents/skills/skills-hub-upstream/scripts/delivery.mjs';
import { formatOpinions } from '../.agents/skills/skills-hub-upstream/scripts/recommendations.mjs';
import { temporary, write, isolatedGitEnvironment } from './helpers.mjs';

const load = p=>fs.readFileSync(p,'utf8');
const runtime = 'skills/dev/dev-sample/SKILL.md';
const edit = (p,fn)=>write(p,fn(load(p)));
const git = (cwd,...args)=>execFileSync('git',['-c','core.autocrlf=false','-c','user.name=Tester','-c','user.email=test@example.invalid',...args],
  {cwd,windowsHide:true,encoding:'utf8',env:isolatedGitEnvironment(path.join(path.dirname(cwd),'git-settings'))}).trim();
function commit(dir) {
  git(dir,'add','-A');
  git(dir,'commit','-q','-m','fixture');
  return git(dir,'rev-parse','HEAD');
}

function fixture(t, extended=false) {
  const base = fs.realpathSync(temporary(t));
  const root = path.join(base,'hub');
  const put = (p,x)=>write(path.join(root,p),x);
  put('.gitignore','/temp/\n');
  put('package.json','{"name":"@namewta/skills-hub"}');
  put('AGENTS.md','测试本仓约定');
  for (const file of ['install.mjs','scripts/sync-materials.mjs','cli.mjs','tree-select.mjs','THIRD_PARTY_NOTICES.md','licenses/LICENSE']) put(file,'');
  for (const file of [runtime,'skills/dev/dev-local/SKILL.md','upstream-skills/zh-web/SKILL.md']) {
    put(file,`---\nname: ${file.split('/').at(-2)}\ndescription: 测试\n---\n保留本地判断。\n`);
  }
  // 模拟独立中文包强制检查来源与运行版一致。测试来自本地夹具，来源目录内不运行程序。
  put('tests/web-upstream.test.mjs',`import fs from 'node:fs'; import assert from 'node:assert/strict';
    assert.ok(fs.readFileSync('materials/modern-web-guidance/upstream/a.md','utf8').startsWith('原文'));`);
  const projects=[];
  for (const name of extended?['methods','offline','stable','modern-web-guidance']:['methods']) {
    const repository = path.join(base,name);
    fs.mkdirSync(repository);
    git(repository,'init','-q','-b','main');
    const rows = [];
    for (const file of name==='methods'?['a.md','remove.md']:['a.md']) {
      const bytes='原文 '+file+'\n';
      write(path.join(repository,file),bytes);
      put('materials/'+name+'/upstream/'+file,bytes);
      const blob=git(repository,'hash-object',file);
      const entry=name==='modern-web-guidance'?'upstream-skills/zh-web/SKILL.md':runtime;
      rows.push({path:file,kind:'document',language:'zh',source_git_mode:'100644',source_git_blob:blob,
        upstream_sha256:createHash('sha256').update(bytes).digest('hex'),runtime_paths:name==='stable'?'':entry,
        runtime_reviewed_blob:['offline','stable'].includes(name)?'':blob,adaptation:'任务入口'});
    }
    const revision=commit(repository);
    projects.push({project:name,repository:name==='offline'?repository+'-absent':repository,
      ref:'HEAD',revision,source_root:'.',manifest_path:name+'/manifest.tsv'});
    put('materials/'+name+'/manifest.tsv',stringifyTsv(rows,CHILD_COLUMNS));
    if (['methods','modern-web-guidance'].includes(name)) {
      write(path.join(repository,'a.md'),'新原文\n');
      if (name==='methods') fs.unlinkSync(path.join(repository,'remove.md'));
      commit(repository);
    }
  }
  put('materials/manifest.tsv',stringifyTsv(projects,PARENT_COLUMNS));
  git(root,'init','-q','-b','main');
  commit(root);
  return {base,root,projects,put};
}

function finishReview(result) {
  const report=result.report;
  edit(report,txt=>txt.replace(/## Outstanding work\n[\s\S]*?\n## Completion notes/,'## Outstanding work\nNone.\n\n## Completion notes\n已核对中文原件。'));
}

test('project-only entry and read-only inventory cover the live catalog including unmapped skills',()=>{
  const inv=inventory(repositoryRoot);
  assert.equal(inv.skills.length,catalog(repositoryRoot).length);
  assert.equal(inv.skills.some(s=>s.name==='skills-hub-upstream'),false);
  assert.ok(inv.skills.find(s=>s.name==='offices-pdf').sources.length>=3);
  assert.equal(inv.skills.find(s=>s.name==='dev-ui-motion').sources.length,0);
  assert.match(scope(inv),/zh-modern-web-guidance/);
});

test('start, resume, independent application, decision handoff and repeat run in a real local Git fixture',async t=>{
  const {root,projects,put}=fixture(t,true);
  const before=treeDigest(path.join(root,'materials'));
  put(runtime,load(path.join(root,runtime))+'原有未提交内容');
  const runtimeBefore=runtimeDigest(root);
  const when=new Date(2026,0,2,12);
  const first=start(root,when);
  const second=start(root,when);
  assert.notEqual(first.id,second.id);
  assert.equal(rounds(root).length,2);
  assert.ok(first.skills.find(s=>s.name==='dev-sample').missing);
  assert.equal(first.skills.length,3);
  assert.throws(()=>openRound(root,'../other'));
  const results=await prepare(first);
  const success=results.find(r=>r.key==='methods');
  assert.equal(results.filter(r=>r.error).length,1);
  assert.equal(results.find(r=>r.error).key,'offline');
  assert.match(load(success.report),/DELETE.*remove.md.*dev-sample/);
  assert.equal(treeDigest(path.join(root,'materials')),before);
  await assert.rejects(applyGroup(first,'methods'),/未完成/);
  finishReview(success);
  finishReview(results.find(r=>r.key==='modern-web-guidance'));
  await assert.rejects(applyGroup(first,'modern-web-guidance'),/隔离检查失败/);
  assert.equal(treeDigest(path.join(root,'materials')),before);
  const round=openRound(root,first.id);
  const result=(await prepare(round,'methods'))[0];
  assert.match(load(result.report),/已核对中文原件/);
  const entry=path.join(root,'materials/methods/upstream/a.md');
  const projected=path.join(path.dirname(result.report),'methods/manifest.tsv');
  const manifest=load(projected), row=result.projects[0].rows[0];
  write(projected,manifest.replace(row.runtime_reviewed_blob,row.source_git_blob));
  await assert.rejects(applyGroup(round,'methods'),/复核依据/);
  write(projected,manifest);
  write(entry,'并发编辑');
  await assert.rejects(applyGroup(round,'methods'),/偏离开轮/);
  write(entry,'原文 a.md\n');
  const remote=projects[0].repository;
  write(path.join(remote,'a.md'),'远端又更新\n');
  commit(remote);
  assert.match(await applyGroup(round,'methods'),/回读通过/);
  assert.match(await applyGroup(round,'methods'),/已与候选一致/);
  assert.equal(load(entry),'新原文\n');
  const applied=readMaterials(root).projects[0];
  assert.equal(applied.revision,result.projects[0].revision);
  assert.notEqual(applied.rows[0].runtime_reviewed_blob,applied.rows[0].source_git_blob);
  assert.equal(runtimeDigest(root),runtimeBefore);
  assert.match(await applyGroup(round,'stable'),/一致/);
  const doc=file=>path.join(round.change,file);
  const next=candidates(round);
  edit(doc('scope.md'),text=>text.split('\n').map(l=>{
    const p=projects.find(p=>l.startsWith('| '+p.project+' |'));
    if (!p) return l.replace('待核','正文核对，维持原分工');
    const answer={offline:'受阻',stable:'无变化',methods:'已更新','modern-web-guidance':'待联动'}[p.project];
    const sha=next.projects.find(q=>q.project===p.project)?.revision??'-';
    return `| ${p.project} | ${p.project} | ${p.revision} | ${sha} | ${p.project==='methods'?sha:p.revision} | ${answer} | 见同步报告 |`;
  }).join('\n'));
  write(doc('research/issue.md'),'# 本地对照\n原任务与新能力不等价。');
  write(doc('evidences/01-sync.md'),'已更新 methods。保留旧复核依据。');
  const opinion={意见号:'A01',关系号:'A01-1',动作:'精简',处置:'建议采纳',优先级:'中',现有任务:'审查',
    当前文件:runtime,建议归属:runtime,问题与改法:'只删重复段落',必须保留:'旧任务',验收示例:'只读不写',风险:'误触发',
    来源单元:'methods',原路径:'a.md',旧提交:projects[0].revision,候选路径:'a.md',候选提交:applied.revision,
    来源变化:'内容变化',实施票:'tasks/02-description.md',依据:'research/issue.md'};
  const local={...opinion,意见号:'B02',关系号:'B02-1',动作:'拆分',处置:'暂缓',实施票:'',当前文件:'skills/dev/dev-local/SKILL.md',
    来源单元:'',原路径:'',旧提交:'',候选路径:'',候选提交:'',来源变化:'本地任务'};
  write(doc('recommendations.tsv'),formatOpinions([opinion,local]));
  const files=draft(round);
  assert.deepEqual(files,[opinion.实施票,'optimization.md','refactor.md','plan.md']);
  assert.throws(()=>verify(round),/尚未完成/);
  for (const f of files) edit(doc(f),s=>s.replace(/^.*待补写.*$/m,'直接依赖 无。已核对本轮范围。'));
  assert.deepEqual(draft(round),[]);
  assert.equal(verify(round).length,2);
  assert.equal(selection(round,[]).length,1);
  assert.throws(()=>selection(round,['B02']),/不可实施/);
  assert.equal(runtimeDigest(root),runtimeBefore);
  edit(doc(opinion.实施票),s=>s.replace('直接依赖 无','直接依赖 [坏链接](tasks/01-sync.md)'));
  assert.throws(()=>verify(round),/同目录票据链接/);
  edit(doc(opinion.实施票),s=>s.replace('直接依赖 [坏链接](tasks/01-sync.md)','直接依赖 无'));
  edit(doc(opinion.实施票),s=>s.replace('直接依赖 无','直接依赖 [自身](02-description.md)'));
  assert.throws(()=>verify(round),/成环/);
  edit(doc(opinion.实施票),s=>s.replace('直接依赖 [自身](02-description.md)','直接依赖 无'));
  edit(doc('scope.md'),s=>s.replace('| dev-local |','| missing |'));
  assert.throws(()=>verify(round),/dev-local/);
  edit(doc('scope.md'),s=>s.replace('| missing |','| dev-local |'));
  put(runtime,'---\nname: dev-sample\ndescription: 审查\n---\n旧任务\n');
  write(doc('recommendations.tsv'),formatOpinions([{...opinion,处置:'已实施'},local]));
  assert.throws(()=>verify(round),/02-description/);
  write(doc('evidences/02-description.md'),'原任务复验记录');
  assert.equal(selection(openRound(root,first.id),[]).length,0);
  write(doc('evidence.md'),'本轮约定范围已验收。');
  assert.deepEqual(rounds(root).map(r=>r.id),[second.id]);
  assert.throws(()=>selection(round,[]),/结束/);
});

test('out-of-scope start and missing baseline never create a new round',t=>{
  const {root,base}=fixture(t);
  assert.throws(()=>start(base),/package.json/);
  assert.ok(!fs.existsSync(path.join(base,'.agents')));
  const r=start(root);
  write(path.join(r.temp,'before/materials/methods/upstream/a.md'),'意外替换');
  assert.throws(()=>openRound(root,r.id),/开轮材料副本/);
  assert.equal(rounds(root).length,1);
});

test('an incomplete preparation is isolated from other repositories and cannot be applied',async t=>{
  const {root}=fixture(t,true);
  const round=start(root);
  const dir=path.join(round.temp,'groups','stable','materials');
  write(path.join(dir,'manifest.tsv'),'interrupted');
  const results=await prepare(round);
  assert.match(results.find(r=>r.key==='stable').error,/REPORT.md/);
  assert.deepEqual(candidates(round).projects.map(p=>p.project),['methods','modern-web-guidance']);
  await assert.rejects(applyGroup(round,'stable'),/REPORT.md/);
  assert.deepEqual(draft(round),['optimization.md','refactor.md','plan.md']);
});

test('the source-repository CLI supports a no-adoption round, read-only listing and safe reruns',t=>{
  const {root,base}=fixture(t);
  const skill='.agents/skills/skills-hub-upstream';
  const copy=p=>fs.cpSync(path.join(repositoryRoot,p),path.join(root,p),{recursive:true});
  for (const p of ['scripts','install.mjs',skill]) copy(p);
  const script=path.join(root,skill,'scripts/review.mjs');
  const cli=(...args)=>execFileSync(process.execPath,[script,...args],{cwd:root,windowsHide:true,encoding:'utf8',stdio:'pipe'});
  assert.throws(()=>execFileSync(process.execPath,[script,'start'],{cwd:base,stdio:'pipe'}),/源仓根/);
  assert.equal(cli('list'),'');
  assert.match(cli('history'),/未找到标准命名/);
  assert.match(cli('inspect'),/dev-local/);
  assert.equal(fs.existsSync(path.join(root,'temp')),false);
  const id=cli('start').split(' ')[0];
  const dir=path.join(root,'.agents/skills-hub/dev/changes',id);
  assert.match(cli('list'),/正在准备/);
  assert.match(cli('prepare',id),/methods@/);
  const report=path.join(root,'temp/skills-hub/dev',id,'groups/methods/materials/REPORT.md');
  finishReview({report});
  assert.match(cli('apply',id,'methods'),/回读通过/);
  const line=cli('status',id).trim().replace('待核 | 待核','已更新 | 已检查原文');
  const doc=name=>path.join(dir,name);
  edit(doc('scope.md'),s=>s.replace(/^\| methods \|.*$/m,line).replaceAll('待核','正文已核，保留原任务'));
  assert.equal(cli('status',id).trim(),line);
  const confirmed=fs.readFileSync(doc('scope.md'),'utf8');
  for (const stale of [line.replace(/[a-f0-9]{40}/,'0'.repeat(40)),line+'\n'+line,line.replace('已更新','无变化')]) {
    const changed=confirmed.replace(line,stale);
    write(doc('scope.md'),changed);
    assert.match(cli('status',id),/待核 \| 待核/);
    assert.equal(fs.readFileSync(doc('scope.md'),'utf8'),changed);
  }
  write(doc('scope.md'),confirmed);
  write(doc('research/platforms.md'),'已检验本地夹具中的调用边界。');
  write(doc('evidences/01-sync.md'),'唯一来源已更新。');
  assert.match(cli('draft',id),/plan.md/);
  for (const file of ['optimization.md','refactor.md','plan.md']) edit(doc(file),s=>s.replace(/^待补写.*$/m,'本次无运行调整，保留已有任务。'));
  assert.match(cli('check',id),/意见 0/);
  assert.match(cli('select',id),/没有可实施/);
  assert.match(cli('list'),/有计划/);
  assert.equal(fs.existsSync(doc('evidence.md')),false);
  assert.match(cli('history'),/尚未结案/);
  write(doc('evidence.md'),'已验收固定来源。');
  const archived=path.join(root,'.agents/skills-hub/dev/archive/changes/implemented');
  fs.mkdirSync(archived,{recursive:true});
  fs.renameSync(dir,path.join(archived,'refactor_'+id));
  write(path.join(archived,'feature_2026-12-20-skills-hub-upgrade/evidence.md'),'隔离演练');
  assert.equal(cli('list'),'');
  const historical=cli('history');
  assert.ok(historical.includes('refactor_'+id+' 有验收记录 evidence.md plan.md scope.md recommendations.tsv'));
  assert.doesNotMatch(historical,/skills-hub-upgrade/);
  assert.equal(fs.existsSync(dir),false);
});
