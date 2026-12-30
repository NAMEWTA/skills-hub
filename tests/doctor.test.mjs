import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import {spawnSync,execFileSync} from 'node:child_process';
import {repositoryRoot} from '../install.mjs';

function fixture(t) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(),'doctor case '));
  t.after(()=>fs.rmSync(root,{recursive:true,force:true}));
  const file = name => path.join(root,name);
  const put = (name,body) => {
    fs.mkdirSync(path.dirname(file(name)),{recursive:true});
    fs.writeFileSync(file(name),body);
  };
  const git = (...args) => execFileSync('git',args,{cwd:root,windowsHide:true,encoding:'utf8'});
  git('init','-q');
  put('.agents/skills/example/SKILL.md','---\nname: example\n---\n[资料](../../dev/notes/a.md)');
  put('.agents/dev/notes/a.md','[readme](../../../README.md)');
  put('README.md','[a](.agents/dev/notes/a.md)');
  put('.agents/skills-hub/dev/notes/b.md','b');
  put('temp/dev/.hidden','abc');
  put('.agents/skills-hub/version.json','{"version":"0.1.64"}');
  const run = (...args) => {
    const result = spawnSync(process.execPath,[path.join(repositoryRoot,'install.mjs'),'doctor',...args],
      {cwd:root,windowsHide:true,encoding:'utf8'});
    assert.ok([0,3].includes(result.status),result.stderr);
    const data = JSON.parse(result.stdout);
    assert.equal(result.status,data.待处理.length ? 3 : 0);
    return data;
  };
  return {root,file,put,git,run,get:name=>fs.readFileSync(file(name),'utf8')};
}

test('doctor 同版本混装、合并、引用、隐藏文件、只读与重跑',t=>{
  const {root,run,file,get,put} = fixture(t);
  put('.agents/home/AGENTS.md','个人导航');
  put('.agents/dev/AGENTS.md',fs.readFileSync(path.join(repositoryRoot,'scripts/persistence/dev.md')));
  const snapshot = () => fs.readdirSync(root,{recursive:true}).map(name=>[name,fs.lstatSync(file(name)).mtimeMs]);
  const before = snapshot();
  run('--dry-run');
  assert.deepEqual(snapshot(),before);
  const result=run();
  assert.deepEqual(result.待处理.filter(x=>!x.includes('Claude')),[]);
  assert.equal(get('.agents/skills-hub/dev/notes/a.md'),'[readme](../../../../README.md)');
  assert.equal(get('.agents/skills-hub/dev/notes/b.md'),'b');
  assert.equal(get('temp/skills-hub/dev/.hidden'),'abc');
  assert.equal(get('.agents/skills-hub/home/AGENTS.md'),'个人导航');
  assert.match(get('README.md'),/skills-hub\/dev/);
  assert.match(get('.agents/skills/example/SKILL.md'),/skills-hub\/dev/);
  assert.ok(!fs.existsSync(file('.agents/dev')));
  const again = run();
  assert.deepEqual(again.备份,[]);
  assert.equal(again.待迁移,0);
});
test('doctor 补齐学习领域入口，迁移其他领域时保留个人文章里的路径示例', t => {
  const { run, put, get } = fixture(t);
  const navigation = fs.readFileSync(path.join(repositoryRoot, 'scripts/persistence/skills-hub.md'), 'utf8');
  // 旧模板按发布字节识别，不能用现行导航换词来模拟历史。
  put('.agents/skills-hub/AGENTS.md', fs.readFileSync(path.join(repositoryRoot, 'tests/fixtures/skills-hub-entry-v0.1.78.md')));
  const dir = '.agents/skills-hub/learning/learning-daily-insight/';
  const example = '文中的旧路径示例 .agents/dev/notes/a.md';
  const records = ['AGENTS.md', '2026-12-19-路径/article.md', '2026-12-19-路径/qa-01-追问.md', '2026-12-19-路径/feedback.md'];
  for (const file of records) put(dir + file, example);
  const other = ['personal/personal-daily-insight/AGENTS.md', 'learning/learning-tutor/java/000001-2026-12-21-计划.md'];
  for (const file of other) put('.agents/skills-hub/' + file, example);
  assert.deepEqual(run().待处理.filter(item => !item.includes('Claude')), []);
  assert.match(get('README.md'), /skills-hub\/dev/);
  assert.match(get('.agents/skills-hub/learning/AGENTS.md'), /learning-daily-insight/);
  assert.equal(get('.agents/skills-hub/AGENTS.md'), navigation);
  for (const file of records) assert.equal(get(dir + file), example);
  for (const file of other) assert.equal(get('.agents/skills-hub/' + file), example);
});

test('doctor 保留冲突，交接后移动 Herdr，不改写回执',t=>{
  const {run,put,get}=fixture(t);
  put('.agents/system/herdr-core/topic/report.md','ref .agents/dev/notes/a.md');
  put('.agents/dev/notes/b.md','other');
  const first=run();
  assert.ok(first.待处理.some(x=>x.includes('Herdr')));
  assert.equal(get('.agents/dev/notes/b.md'),'other');
  assert.equal(get('.agents/skills-hub/dev/notes/b.md'),'b');
  run('--herdr-stopped');
  assert.equal(get('.agents/skills-hub/tools/herdr-core/topic/report.md'),'ref .agents/dev/notes/a.md');
});
test('doctor 真实 Git 工作树随安装迁移',t=>{
  const {git,file,run,get}=fixture(t);
  git('-c','user.name=Test','-c','user.email=test@example.com','commit','--allow-empty','-qm','initial');
  git('worktree','add','-q','--detach',file('.agents/worktrees/demo'));
  fs.writeFileSync(file('.agents/worktrees/demo/new.txt'),'hello');
  run();
  assert.equal(get('temp/skills-hub/worktree/demo/new.txt'),'hello');
  assert.match(git('worktree','list','--porcelain'),/skills-hub\/worktree\/demo/);
});

test('doctor 命中官方 v0.1.59 Core 时识别旧包并保存备份',t=>{
  const {file,put,run}=fixture(t);
  const prefix='skills/system/system-herdr-core/';
  const read=(...args)=>execFileSync('git',args,{cwd:repositoryRoot,windowsHide:true});
  let files;
  try { files=read('ls-tree','-r','--name-only','v0.1.59',prefix).toString().trim().split('\n'); }
  catch { return t.skip('标签在无 Git 快照中不可用'); }
  for (const filename of files) put('.agents/skills/system-herdr-core/'+filename.slice(prefix.length),read('show','v0.1.59:'+filename));
  const data=run();
  assert.ok(!fs.existsSync(file('.agents/skills/system-herdr-core')));
  assert.ok(fs.existsSync(file('.agents/skills/tools-herdr-core/SKILL.md')));
  assert.ok(data.备份.length);
});
test('doctor 断点恢复，保留固定来源并补齐索引',t=>{
  const {file,get,put,run}=fixture(t);
  put('.agents/skills-hub/dev/notes/a.md','[readme](../../../../README.md)');
  put('.agents/dev/notes/errors/a.md','主题');
  put('.agents/dev/archive/changes/implemented/example/evidence.md','验收');
  put('.agents/dev/changes/test/source/report.md','[a](.agents/dev/notes/a.md)');
  const data=run();
  assert.deepEqual(data.待处理.filter(x=>!x.includes('Claude')),[]);
  assert.ok(!fs.existsSync(file('.agents/dev')));
  assert.match(get('.agents/skills-hub/dev/notes/errors/AGENTS.md'),/a\.md/);
  assert.match(get('.agents/skills-hub/dev/archive/index.md'),/example\/evidence/);
  assert.equal(get('.agents/skills-hub/dev/changes/test/source/report.md'),'[a](.agents/dev/notes/a.md)');
});
test('doctor 不跟随来源 junction，释放安装锁',t=>{
  const {file,put,get,root}=fixture(t);
  put('elsewhere/private','private');
  fs.symlinkSync(file('elsewhere'),file('.agents/dev/foreign'),'junction');
  const result=spawnSync(process.execPath,[path.join(repositoryRoot,'install.mjs'),'doctor'],{cwd:root,windowsHide:true});
  assert.equal(result.status,1);
  assert.equal(get('elsewhere/private'),'private');
  assert.ok(!fs.existsSync(file('.agents/.skills-hub-install.lock')));
});
test('doctor 不覆盖自定义 Claude 普通文件或异常旧包',t=>{
  const {put,get,run}=fixture(t);
  put('.claude/skills/example','text');
  put('.agents/skills/system-herdr-core/SKILL.md','local');
  const data=run();
  assert.ok(data.待处理.some(x=>x.includes('system-herdr-core')));
  assert.equal(get('.claude/skills/example'),'text');
  assert.equal(get('.agents/skills/system-herdr-core/SKILL.md'),'local');
});

test('doctor 识别 120000 占位文本，权限不足时恢复且重跑不追加备份',t=>{
  const {file,get,put,run,git}=fixture(t);
  const entry='.claude/skills/example';
  const canonical='../../.agents/skills/example';
  put(entry,canonical);
  git('config','core.symlinks','false');
  git('update-index','--add','--cacheinfo','120000,'+git('hash-object','-w',entry).trim()+','+entry);
  put('.agents/home/local.json','{}');
  put('.agents/ops/demo/env.md','fixture');
  const result=run();
  if (fs.lstatSync(file(entry)).isFile()) {
    assert.ok(result.待处理.some(x=>x.includes('Claude') && x.includes('example')));
    assert.equal(get(entry),canonical);
  } else assert.equal(fs.realpathSync(file(entry)),fs.realpathSync(file('.agents/skills/example')));
  const backup=()=>fs.readdirSync(file('temp/skills-hub/backups'),{recursive:true}).sort();
  const before=backup();
  assert.ok(before.length);
  run();
  assert.deepEqual(backup(),before);
  assert.equal(get('.agents/skills-hub/ops/demo/env.md'),'fixture');
  assert.equal(get('.agents/skills-hub/home/local.json'),'{}');
  assert.doesNotMatch(get('.gitignore'),/^\/temp\/dev\//m);
});

test('doctor 保留含人工补充的导航，不能只按学习入口或技术专项关键字替换', t => {
  const { run, put, get } = fixture(t);
  const old = fs.readFileSync(path.join(repositoryRoot, 'tests/fixtures/skills-hub-entry-v0.1.78.md'), 'utf8');
  const custom = old + '\n技术专项由项目组自己维护。\n';
  put('.agents/skills-hub/AGENTS.md', custom);
  assert.ok(run().待处理.includes('保留人工导航，请核对 .agents/skills-hub/AGENTS.md'));
  assert.equal(get('.agents/skills-hub/AGENTS.md'), custom);
});


test('doctor 识别已发布的旧版 learning.md 并安全更新，同时保护人工自写学习导航', t => {
  const { run, put, get } = fixture(t);
  const latest = fs.readFileSync(path.join(repositoryRoot, 'scripts/persistence/learning.md'), 'utf8');
  const v0191 = [
    '# 学习方法', '',
    '每项学习技能在本目录下用完整安装名保存资料，按各自规则首次使用时创建。重装保留各技能的资料。运行草稿和日志放在项目根 `temp/skills-hub/learning/<安装名>/`。', '',
    '每日认知拓展从 `./learning-daily-insight/AGENTS.md` 读取文章索引、追问记录、学习线索和反馈。首次保存文章后才有索引。按需进入对应的日期与主题目录阅读正文与追问文档。', '',
    '目标学习从 `./learning-tutor/AGENTS.md` 选择学习背景，进入对应目录的 `AGENTS.md` 按知识点找问题、解答和待答题。优先接当前疑问，按需查看计划、实际作答与复习。恢复以原件为准。只回看时不改记录。', '',
  ].join('\n');
  put('.agents/skills-hub/learning/AGENTS.md', v0191);
  assert.deepEqual(run().待处理.filter(x => !x.includes('Claude')), []);
  assert.equal(get('.agents/skills-hub/learning/AGENTS.md'), latest);

  const custom = v0191 + '\n我的个人学习备注。\n';
  put('.agents/skills-hub/learning/AGENTS.md', custom);
  assert.ok(run().待处理.includes('保留人工导航，请核对 .agents/skills-hub/learning/AGENTS.md'));
  assert.equal(get('.agents/skills-hub/learning/AGENTS.md'), custom);
});

test('文字进展单装不连带视频，定制的旧视频包保留待核实', t => {
  const {run,put,file}=fixture(t);
  put('.agents/skills/dev-status/SKILL.md','---\nname: dev-status\n---\n文字回顾');
  const before=run('--dry-run');
  assert.ok(before.技能.includes('dev-status'));
  assert.ok(!before.技能.some(n=>n.endsWith('status-video')));
  put('.agents/skills/dev-status-video/SKILL.md','用户的自定义制作流程');
  const result=run('--dry-run');
  assert.ok(result.待处理.some(s=>s.includes('dev-status-video')));
  assert.ok(!result.技能.includes('offices-status-video'));
  assert.ok(fs.existsSync(file('.agents/skills/dev-status-video/SKILL.md')));
});

test('团队入口改名只迁移发布原件，保留定制、链接冲突与各项目配置', t => {
  const {file,put,get,run} = fixture(t);
  const git = (...args) => execFileSync('git',args,{cwd:repositoryRoot,windowsHide:true});
  const tag = 'v0.1.98';
  let files;
  try { files = git('ls-tree','-r','--name-only',tag,'skills/dev/dev-setup').toString().trim().split('\n'); }
  catch { return t.skip('本地无发布标签'); }
  const old = '.agents/skills/dev-setup';
  const next = '.agents/skills/dev-team-setup';
  for (const p of files) put('.agents/skills/'+p.slice('skills/dev/'.length),git('show',tag+':'+p));
  const original = get(old+'/SKILL.md');
  const ctx = '.agents/skills-hub/dev/context/';
  const records = ['environment.md','team/api.md','team/watch.md'];
  const body = '历史说明 [原模板](.agents/skills/dev-setup/assets/team.md)';
  for (const f of records) put(ctx+f,body);
  put('README.md',body);
  put(old+'/SKILL.md',original+'\n定制约定\n');
  assert.ok(run('--dry-run').待处理.some(x=>x.includes('dev-setup')));
  assert.ok(!run().技能.includes('dev-team-setup'));
  assert.equal(get(old+'/SKILL.md'),original+'\n定制约定\n');
  put(old+'/SKILL.md',original);
  const conflict = '.claude/skills/dev-team-setup';
  put(conflict,'人工入口');
  assert.ok(run('--dry-run').待处理.some(x=>x.includes('冲突')));
  run();
  assert.equal(get(conflict),'人工入口');
  assert.equal(get(old+'/SKILL.md'),original);
  assert.equal(get('README.md'),body);
  fs.unlinkSync(file(conflict));
  const plan = run('--dry-run');
  assert.ok(plan.旧入口.includes('dev-setup'));
  assert.ok(plan.技能.includes('dev-team-setup'));
  assert.ok(!fs.existsSync(file(next)));
  assert.equal(get(old+'/SKILL.md'),original);
  const data = run();
  assert.match(get(next+'/SKILL.md'),/^name: dev-team-setup$/m);
  assert.ok(fs.existsSync(file(next+'/scripts/team.mjs')));
  const linked = fs.existsSync(file(conflict+'/SKILL.md'));
  assert.equal(fs.existsSync(file(old)),!linked);
  if (linked) assert.ok(data.备份.some(dir=>fs.existsSync(file(dir+'/'+old+'/SKILL.md'))));
  else assert.ok(data.待处理.some(x=>x.includes('保留旧入口 dev-setup')));
  assert.equal(get('README.md'),body.replace('dev-setup','dev-team-setup'));
  run();
  for (const f of records) assert.equal(get(ctx+f),body);
});

test('v0.1.95 的帮助、目标和视频只迁到三个现行入口，保留批次内容', t => {
  const {put,run,file,get}=fixture(t);
  const tag='v0.1.95';
  const git=(...args)=>execFileSync('git',args,{cwd:repositoryRoot,windowsHide:true});
  const names=['dev-help','dev-program','dev-status-video'];
  let paths;
  try { paths=git('ls-tree','-r','--name-only',tag,...names.map(n=>'skills/dev/'+n)).toString().trim().split('\n'); }
  catch { return t.skip('本地无发布标签'); }
  for (const p of paths) put('.agents/skills/'+p.slice('skills/dev/'.length),git('show',tag+':'+p));
  put('README.md','[指南](.agents/skills/dev-help/references/guide-index.md)');
  const batch='.agents/skills-hub/dev/changes/sample/program.md';
  put(batch,'等待接口，已有反例');
  const planned=run('--dry-run');
  for (const n of ['dev-workflow','dev-goal','offices-status-video']) assert.ok(planned.技能.includes(n),n);
  const data=run();
  assert.equal(get(batch),'等待接口，已有反例');
  for (const n of names) {
    const next={'dev-help':'dev-workflow','dev-program':'dev-goal','dev-status-video':'offices-status-video'}[n];
    assert.ok(fs.existsSync(file('.agents/skills/'+next+'/SKILL.md')));
    const linked=fs.existsSync(file('.claude/skills/'+next+'/SKILL.md'));
    assert.equal(fs.existsSync(file('.agents/skills/'+n)),!linked);
    if (!linked) assert.ok(data.待处理.some(s=>s.includes('Claude') || s.includes(n)));
  }
  assert.match(get('README.md'),/dev-workflow\/references\/help\/guide-index/);
});

for (const version of ['v0.1.97', 'v0.1.98']) test(`doctor 识别 ${version} 官方根导航并保留提示词、报告与路径示例`, t => {
  const { run, put, get } = fixture(t);
  const latest = fs.readFileSync(path.join(repositoryRoot, 'scripts/persistence/skills-hub.md'), 'utf8');
  put('.agents/skills-hub/AGENTS.md', fs.readFileSync(path.join(repositoryRoot, `tests/fixtures/skills-hub-entry-${version}.md`)));
  const promptBody = '---\nname: 01-sample\ndescription: 保留路径示例测试\n---\n\n请检查 .agents/dev/notes/a.md。\n';
  put('.agents/skills-hub/prompts/01-sample.md', promptBody);
  const report = '.agents/skills-hub/prompts/01-sample/2026-12-30-check/report.md';
  put(report, '保留原始示例 .agents/dev/notes/a.md');
  assert.deepEqual(run().待处理.filter(item => !item.includes('Claude')), []);
  assert.equal(get('.agents/skills-hub/AGENTS.md'), latest);
  assert.equal(get('.agents/skills-hub/prompts/01-sample.md'), promptBody);
  assert.equal(get(report), '保留原始示例 .agents/dev/notes/a.md');
});
