import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { execFileSync, spawnSync } from 'node:child_process';
import * as installer from '../install.mjs';
import * as moves from '../scripts/install-moves.mjs';
import * as persistence from '../scripts/init-persistence.mjs';
import { run } from '../skills/tools/tools-doctor/scripts/doctor.mjs';
import { history } from '../skills/tools/tools-doctor/scripts/history.mjs';

const old = '.agents/skills/home-doctor';
const alias = '.claude/skills/home-doctor';
const next = '.agents/skills/tools-doctor';
const script = next + '/scripts/home.mjs';
const command = 'node ' + old + '/scripts/doctor.mjs --home .';
const navigation = '.agents/skills-hub/home/AGENTS.md';
const source = 'skills/home/home-doctor/';
const sample = {
  'SKILL.md':'---\nname: home-doctor\n---\n旧诊断',
  'references/diagnosis.md':'原说明',
  'scripts/doctor.mjs':'// 只用来核实迁移，不执行旧脚本'
};

function digest(files) {
  const hash = createHash('sha256');
  for (const [file,bytes] of Object.entries(files)) hash.update(file + '\0' + Buffer.byteLength(bytes) + '\0').update(bytes);
  return hash.digest('hex');
}

function project(t, files = sample) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(),'doctor-home-'));
  t.after(() => fs.rmSync(root,{recursive:true,force:true}));
  const file = name => path.join(root,name);
  const read = name => fs.readFileSync(file(name),'utf8');
  const exists = name => !!fs.lstatSync(file(name),{throwIfNoEntry:false});
  function put(name,body) {
    fs.mkdirSync(path.dirname(file(name)),{recursive:true});
    fs.writeFileSync(file(name),body);
  }
  function link(name,target) {
    fs.mkdirSync(path.dirname(file(name)),{recursive:true});
    fs.symlinkSync(process.platform === 'win32' ? file(target) : path.relative(path.dirname(file(name)),file(target)),
      file(name),process.platform === 'win32' ? 'junction' : 'dir');
  }
  for (const [name,body] of Object.entries(files)) put(old + '/' + name,body);
  // CI 的暂存快照不带发布标签。只在本测试进程临时认可夹具，生产摘要另用真实发布包回放。
  if (files === sample) {
    const hash = digest(files);
    assert.equal(history['home-doctor'][hash],undefined);
    history['home-doctor'][hash] = 'test';
    t.after(() => { delete history['home-doctor'][hash]; });
  }
  if (process.platform === 'win32') link('.claude/skills/tools-doctor',next);
  function snapshot(dir = '') {
    return fs.readdirSync(file(dir),{withFileTypes:true}).flatMap(entry => {
      const name = path.join(dir,entry.name);
      const stat = fs.lstatSync(file(name));
      const value = stat.isSymbolicLink() ? fs.readlinkSync(file(name)) : stat.isFile() ? fs.readFileSync(file(name)) : null;
      return [[name,stat.mtimeMs,value], ...stat.isDirectory() ? snapshot(name) : []];
    });
  }
  let report;
  t.mock.method(console,'log',line => { report = JSON.parse(line); });
  t.mock.method(console,'error',() => {});
  function upgrade(args = [], afterInstall) {
    const code = run(args,{...installer,...moves,...persistence,mainRoot:() => root,
      createInstaller(options) {
        const base = installer.createInstaller(options);
        return {...base, apply(...params) {
          const result = base.apply(...params);
          afterInstall?.();
          return result;
        }};
      }});
    assert.equal(code,report.待处理.length ? 3 : 0);
    return report;
  }
  return {root,file,read,exists,put,link,snapshot,upgrade};
}

test('旧 Home 单装从预览到退役，精确转换脚本、说明、目录与只读调用，复跑不写入',t => {
  const {root,file,read,exists,put,link,snapshot,upgrade} = project(t);
  link(alias,old);
  const target = fs.readlinkSync(file(alias));
  put('README.md',[
    command, 'node .\\' + alias.replaceAll('/','\\') + '\\scripts\\doctor.mjs --home . --require-skill home-route',
    '[说明](' + old + '/references/diagnosis.md)', '[只读](' + alias + '/SKILL.md)', old + '/',
    '$home-doctor', '/home-doctor', '运行 \x60home-doctor\x60', '\x60\x60\x60sh',command,'\x60\x60\x60'
  ].join('\n'));
  put('docs/check.md','[诊断](../' + alias + '/scripts/doctor.mjs?q=1#head)');
  put('scripts/check.sh','node ../' + old + '/scripts/doctor.mjs --home ..');
  put('workflow.yml','run: ' + command);
  put('package.json',JSON.stringify({scripts:{check:command}}));
  const frozen = ['CHANGELOG.md','.agents/skills-hub/dev/archive/example.md','.agents/skills-hub/dev/changes/x/source/request.md',
    'materials/sample.md','tests/fixtures/old.md','temp/log.md'];
  for (const name of frozen) put(name,command);
  const before = snapshot();
  const preview = upgrade(['--dry-run']);
  assert.deepEqual(preview.旧入口,['home-doctor']);
  assert.equal(preview.Home只读入口,script);
  assert.deepEqual(snapshot(),before);
  const result = upgrade();
  assert.deepEqual(result.待处理,[]);
  assert.deepEqual(result.已退役,['home-doctor']);
  assert.deepEqual(result.技能,['tools-doctor']);
  assert.ok(!exists(old) && !exists(alias) && !exists(navigation) && exists(script));
  const [backup] = result.备份;
  for (const [name,bytes] of Object.entries(sample)) assert.equal(read(backup + '/' + old + '/' + name),bytes);
  assert.equal(read(backup + '/' + alias + '.target'),target);
  assert.equal(read('README.md'),[
    'node ' + script + ' --home .','node .\\' + script.replaceAll('/','\\') + ' --home . --require-skill home-route',
    '[说明](' + next + '/references/home.md)','[只读](' + next + '/references/home.md)',next + '/',
    '$tools-doctor 只检查 Home','/tools-doctor 只检查 Home','运行 \x60tools-doctor 只检查 Home\x60',
    '\x60\x60\x60sh','node ' + script + ' --home .','\x60\x60\x60'
  ].join('\n'));
  assert.equal(read('docs/check.md'),'[诊断](../' + script + '?q=1#head)');
  assert.equal(read('scripts/check.sh'),'node ../' + script + ' --home ..');
  assert.equal(read('workflow.yml'),'run: node ' + script + ' --home .');
  for (const name of frozen) assert.equal(read(name),command);
  const after = snapshot();
  const [node,...args] = JSON.parse(read('package.json')).scripts.check.split(' ');
  assert.equal(node,'node');
  assert.deepEqual(args,[script,'--home','.']);
  const check = spawnSync(process.execPath,args,{cwd:root,encoding:'utf8',windowsHide:true});
  assert.equal(check.status,0,check.stderr);
  assert.ok(JSON.parse(check.stdout).findings.some(item => item.code === 'HOME_NOT_INITIALIZED'));
  assert.deepEqual(snapshot(),after);
  assert.deepEqual(upgrade().备份,[]);
  assert.equal(upgrade(['--dry-run']).旧入口.length,0);
  // 写入模式会短暂创建安装锁，只排除其父目录的修改时间。
  const withoutLockTime = rows => rows.map(([name,mtime,content]) => [name,name === '.agents' ? null : mtime,content]);
  assert.deepEqual(withoutLockTime(snapshot()),withoutLockTime(after));
});

test('混装保留用户 Home 正文，识别 Git 120000 占位，不能判定的调用报告原位置',t => {
  const {root,file,read,exists,put,upgrade} = project(t);
  const git = (...args) => execFileSync('git',args,{cwd:root,encoding:'utf8',windowsHide:true});
  git('init','-q');
  git('config','core.symlinks','false');
  put(alias,'../../' + old);
  git('update-index','--add','--cacheinfo','120000,' + git('hash-object','-w',alias).trim() + ',' + alias);
  put(next + '/SKILL.md','---\nname: tools-doctor\n---\n旧升级工具');
  put(navigation,'我的导航\n' + command);
  put('.agents/skills-hub/home/notes/diagnosis.md',command);
  put('AGENTS.md','维护旧标识 home-doctor，参见 ' + old + '/references/custom.md');
  put('dynamic.mjs',"const dir = '" + old + "'; run(dir + '/scripts/doctor.mjs');");
  const before = read('dynamic.mjs');
  const result = upgrade();
  assert.ok(!exists(alias) && !exists(old) && exists(script));
  assert.ok(result.备份.some(dir => exists(dir + '/' + alias) && read(dir + '/' + alias) === '../../' + old));
  assert.equal(read(navigation),'我的导航\n' + command);
  assert.equal(read('.agents/skills-hub/home/notes/diagnosis.md'),command);
  assert.equal(read('AGENTS.md'),'维护旧标识 home-doctor，参见 ' + old + '/references/custom.md');
  assert.equal(read('dynamic.mjs'),before);
  assert.ok(result.待处理.some(item => item.includes(navigation)));
  assert.ok(result.待处理.some(item => item.includes('dynamic.mjs')));
  assert.deepEqual(upgrade().备份,[]);
});

for (const kind of ['自有同名','定制文件','定制目录','错误链接','来源不明的孤立别名']) {
  test('保留旧 Home 和对应引用 · ' + kind,t => {
    const {file,put,read,link,exists,upgrade} = project(t);
    if (kind === '自有同名') put(old + '/SKILL.md','---\nname: home-doctor\n---\n本地方法');
    if (kind === '定制文件') put(old + '/scripts/doctor.mjs','定制脚本');
    if (kind === '定制目录') fs.mkdirSync(file(old + '/personal'));
    if (kind === '来源不明的孤立别名') fs.renameSync(file(old),file('unrelated'));
    link(alias,kind === '错误链接' ? 'elsewhere' : old);
    put('README.md',command);
    const target = fs.readlinkSync(file(alias));
    const result = upgrade();
    assert.ok(result.待处理.some(item => item.includes('home-doctor')));
    assert.equal(read('README.md'),command);
    assert.equal(fs.readlinkSync(file(alias)),target);
    assert.equal(exists(old),kind !== '来源不明的孤立别名');
  });
}

for (const kind of ['新脚本丢失','旧包变化','旧别名变化']) {
  test('安装后复验发现' + kind + '时停止退役',t => {
    const {file,exists,link,put,read,upgrade} = project(t);
    link(alias,old);
    put('README.md',command);
    assert.throws(() => upgrade([],() => {
      if (kind === '新脚本丢失') fs.unlinkSync(file(script));
      if (kind === '旧包变化') put(old + '/SKILL.md','用户刚刚修改');
      if (kind === '旧别名变化') { fs.unlinkSync(file(alias)); put(alias,'用户刚刚修改'); }
    }),/新诊断入口|旧包变化|旧链接变化/);
    assert.ok(exists(old) && exists(alias));
    assert.equal(read('README.md'),command);
    assert.ok(!exists('.agents/.skills-hub-install.lock'));
    if (kind === '旧包变化') assert.equal(read(old + '/SKILL.md'),'用户刚刚修改');
    if (kind === '旧别名变化') assert.equal(read(alias),'用户刚刚修改');
  });
}

test('备份失败或移动中断可重试，旧包原件和首次写入前的引用可恢复',t => {
  const {file,put,link,read,exists,upgrade} = project(t);
  link(alias,old);
  put('README.md',command);
  const copy = fs.copyFileSync;
  const fail = t.mock.method(fs,'copyFileSync',(from,to,...rest) => {
    if (from === file('README.md')) throw Error('备份失败');
    return copy(from,to,...rest);
  });
  assert.throws(() => upgrade(),/备份失败/);
  assert.ok(exists(old) && exists(alias));
  assert.equal(read('README.md'),command);
  fail.mock.restore();
  const rename = fs.renameSync;
  const pause = t.mock.method(fs,'renameSync',(from,to) => {
    if (from === file(old)) throw Error('现场中断');
    return rename(from,to);
  });
  assert.throws(() => upgrade(),/现场中断/);
  assert.ok(exists(old) && exists(alias));
  assert.equal(read('README.md'),'node ' + script + ' --home .');
  pause.mock.restore();
  const final = upgrade();
  assert.deepEqual(final.待处理,[]);
  assert.ok(!exists(old) && !exists(alias));
  const backups = 'temp/skills-hub/backups/';
  assert.ok(fs.readdirSync(file(backups)).some(name => {
    const saved = backups + name + '/README.md';
    return exists(saved) && read(saved) === command;
  }));
  assert.deepEqual(upgrade().备份,[]);
});

test('可取得发布标签时逐包核对历史摘要，并用最新旧版真包和官方导航执行升级',t => {
  const git = (...args) => execFileSync('git',args,{cwd:installer.repositoryRoot,windowsHide:true,stdio:['ignore','pipe','pipe']});
  let tags;
  try { tags = git('tag','-l','v*').toString().trim().split('\n'); } catch { return t.skip('当前测试快照无发布历史'); }
  const versions = Object.entries(history['home-doctor']).filter(([,tag]) => tags.includes(tag));
  if (!versions.length) return t.skip('当前检出无对应发布标签');
  for (const [hash,tag] of versions) {
    const files = Object.fromEntries(Object.keys(sample).map(name => [name,git('show',tag + ':' + source + name)]));
    assert.equal(digest(files),hash,tag);
    if (tag !== versions[0][1]) continue;
    const {file,put,read,link,exists,upgrade} = project(t,files);
    link(alias,old);
    put(navigation,git('show',tag + ':scripts/persistence/home.md'));
    const result = upgrade();
    assert.deepEqual(result.待处理,[]);
    assert.ok(!exists(old) && exists(script));
    // An upgrade preserves the old Home text and migrates only its explicit diagnostic command.
    assert.match(read(navigation),/tools-doctor 只检查 Home/);
    assert.ok(result.备份.some(dir => fs.existsSync(file(dir + '/' + old + '/SKILL.md'))));
  }
});
