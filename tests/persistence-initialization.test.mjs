import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { repositoryRoot, createInstaller, promptCatalog } from '../install.mjs';
import { planPersistence } from '../scripts/init-persistence.mjs';
import { isolatedGitEnvironment, snapshot } from './helpers.mjs';

const dev = ['dev', 'dev/changes', 'dev/notes', 'dev/deploy', 'dev/archive',
  'dev/archive/changes/implemented', 'dev/archive/changes/rejected', 'dev/project', 'dev/context']
  .map(directory => `.agents/skills-hub/${directory}/AGENTS.md`).sort();
const system = '.agents/skills-hub/system/AGENTS.md';
const home = '.agents/skills-hub/home/AGENTS.md';
const offices = '.agents/skills-hub/offices/AGENTS.md';
const learning = '.agents/skills-hub/learning/AGENTS.md';
const installedPrompts = promptCatalog(repositoryRoot).map(item => `.agents/skills-hub/prompts/${item.file}`).sort();
const hub = ['.agents/skills-hub/AGENTS.md', '.agents/skills-hub/version.json'];
const legacyHome = fs.readFileSync(path.join(repositoryRoot, 'tests/fixtures/home-entry-v0.1.35.md'));
const homeStart = '<!-- skills-hub:home-entry:start v1 -->';
const homeEnd = '<!-- skills-hub:home-entry:end -->';
const tempRule = '/temp/skills-hub/';
const homeRule = '/.agents/skills-hub/home/local.json';
function project(t) {
  const root = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'skills-hub-init-')));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  return root;
}
function files(root) {
  const result = [];
  function visit(directory) {
    for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
      const filename = path.join(directory, entry.name);
      if (entry.isDirectory()) visit(filename);
      else if (entry.isFile()) result.push(path.relative(root, filename).split(path.sep).join('/'));
    }
  }
  visit(root);
  return result.sort();
}
function records(root) { return files(root).filter(file => !file.startsWith('.agents/skills/')); }
function run(root, ...args) {
  return spawnSync(process.execPath, [path.join(repositoryRoot, 'install.mjs'), ...args], { cwd: root, encoding: 'utf8' });
}
function success(result) { assert.equal(result.status, 0, result.stdout + result.stderr); return result; }

for (const [label, args, expected] of [
  ['one technical skill', ['--skill', 'tech-ios'], []],
  ['technical domain', ['--domain', 'tech'], []],
  ['technical and dev skills', ['--skill', 'tech-android', 'dev-postmortem'], [...dev, '.gitignore']],
  ['only team setup', ['--skill','agents-team-setup'], ['.agents/skills-hub/agents/AGENTS.md','.gitignore']],
  ['only dispatch', ['--skill','agents-dispatch'], ['.agents/skills-hub/agents/AGENTS.md','.gitignore']],
  ['agents domain', ['--domain','agents'], ['.agents/skills-hub/agents/AGENTS.md','.gitignore']],
  ['home and agents', ['--domain','home','agents'], [home,'.agents/skills-hub/agents/AGENTS.md','.gitignore']],
  ['only terminal core', ['--skill','tools-herdr-core'], ['.agents/skills-hub/tools/AGENTS.md','.gitignore']],
  ['custom dispatch with core', ['--skill','agents-dispatch','tools-herdr-core'], ['.agents/skills-hub/agents/AGENTS.md','.agents/skills-hub/tools/AGENTS.md','.gitignore']],
  ['one dev skill', ['--skill', 'dev-intake'], [...dev, '.gitignore']],
  ['dev domain', ['--domain', 'dev'], [...dev, '.gitignore']],
  ['system only', ['--skill', 'system-inspect'], [system, '.gitignore'].sort()],
  ['ops only', ['--domain', 'ops'], ['.agents/skills-hub/ops/AGENTS.md', '.gitignore']],
  ['one home skill', ['--skill', 'home-project-changelog'], [home, '.gitignore'].sort()],
  ['home domain', ['--domain', 'home'], [home, '.gitignore'].sort()],
  ['independent skill only', ['--skill', 'zh-archify'], []],
  ['Chinese writing only', ['--skill', 'offices-human'], []],
  ['document skills without poster', ['--skill', 'offices-docx', 'offices-human', 'offices-ocr', 'offices-pdf', 'offices-pptx', 'offices-xlsx'], []],
  ['poster only', ['--skill', 'offices-poster'], [offices, '.gitignore']],
  ['offices domain', ['--domain', 'offices'], [offices, '.gitignore']],
  ['one learning skill', ['--skill', 'learning-daily-insight'], [learning, '.gitignore']],
  ['tutor alone', ['--skill', 'learning-tutor'], [learning, '.gitignore']],
  ['learning domain', ['--domain', 'learning'], [learning, '.gitignore']],
  ['learning and poster', ['--skill', 'learning-daily-insight', 'offices-poster'], [offices, learning, '.gitignore']],
  ['mixed domains', ['--skill', 'dev-intake', 'system-inspect'], [...dev, system, '.gitignore'].sort()],
  ['prompts domain', ['--domain', 'prompts'], [...installedPrompts, '.gitignore']],
  ['prompts and dev', ['--domain', 'prompts', '--skill', 'dev-intake'], [...dev, ...installedPrompts, '.gitignore'].sort()],
  ['all domains', ['--all'], [...dev, system, home, offices, learning, '.agents/skills-hub/agents/AGENTS.md', '.agents/skills-hub/tools/AGENTS.md', '.agents/skills-hub/ops/AGENTS.md', ...installedPrompts, '.gitignore'].sort()],
]) test(`installing ${label} bootstraps exactly the selected domain records`, t => {
  const root = project(t);
  const preview = success(run(root, 'install', ...args, '--dry-run'));
  assert.match(preview.stdout, /would install/);
  assert.match(preview.stdout, /would create\s+\.agents\/skills-hub\/version.json/);
  if (!expected.includes('.gitignore')) assert.doesNotMatch(preview.stdout, /\.gitignore/);
  assert.deepEqual(files(root), []);
  success(run(root, 'install', ...args));
  assert.deepEqual(records(root), [...hub, ...expected].sort());
  assert.deepEqual(JSON.parse(fs.readFileSync(path.join(root, hub[1]))), {
    version: JSON.parse(fs.readFileSync(path.join(repositoryRoot, 'package.json'))).version,
  });
  for (const domain of ['agents','dev', 'ops', 'system', 'home', 'tools', 'offices', 'learning', 'tech']) {
    assert.equal(fs.existsSync(path.join(root, '.agents/skills-hub', domain)),
      expected.includes('.agents/skills-hub/' + domain + '/AGENTS.md'));
  }
  assert.equal(fs.existsSync(path.join(root, '.agents/skills-hub/dev/notes/subsystems')), false);
  assert.equal(fs.existsSync(path.join(root, '.agents/skills-hub/offices/posters')), false);
  assert.equal(fs.existsSync(path.join(root, '.agents/skills-hub/learning/learning-daily-insight')), false);
  assert.equal(fs.existsSync(path.join(root, '.agents/skills-hub/learning/learning-tutor')), false);
  assert.equal(fs.existsSync(path.join(root, '.agents/skills-hub/agents/dispatch')), false);
  assert.equal(fs.existsSync(path.join(root, 'temp')), false);
  for (const file of [...expected, hub[0]]) {
    if (file.startsWith('.agents/skills-hub/prompts/')) continue;
    const content = fs.readFileSync(path.join(root, file), 'utf8');
    if (file === '.gitignore') {
      const rules = [tempRule,
        expected.includes(home) && homeRule, expected.includes('.agents/skills-hub/ops/AGENTS.md') && '/.agents/skills-hub/ops/**/env.md'].filter(Boolean);
      assert.equal(content, rules.join('\n') + '\n');
      continue;
    }
    assert.match(content, /^# /m);
    assert.ok(Array.from(content.replace(/\s/gu, '')).length <= (file === home ? 1600 : 400), file);
    if (file === home) {
      assert.ok(content.split('\n').length <= 80);
      assert.doesNotMatch(content, /tools-doctor|home-doctor/);
      assert.match(content, /home-project-changelog.*\.\/website\/changelogs\/<repo-id>\.json/u);
    }
  }
});

test('替换海报技能保留系列索引、规则、版式、期次和成品，也不迁移同名旧目录', t => {
  const root = project(t);
  const install = () => success(run(root, 'install', '--skill', 'offices-poster'));
  install();
  const posters = path.join(root, '.agents/skills-hub/offices/posters');
  const series = path.join(posters, 'example');
  fs.mkdirSync(path.join(series, 'editions/2026-H2/v01'), { recursive: true });
  fs.writeFileSync(path.join(posters, 'AGENTS.md'), '# 我的系列\r\n');
  for (const file of ['profile.md', 'lessons.md', 'layout.html', 'editions/2026-H2/v01.md',
    'editions/2026-H2/v01/poster.png', 'editions/2026-H2/v01/poster.html', 'editions/2026-H2/v01/capabilities.html']) {
    fs.writeFileSync(path.join(series, file), '用户内容 ' + file);
  }
  const before = snapshot(posters);
  const old = path.join(root, '.agents/offices');
  fs.mkdirSync(old);
  fs.writeFileSync(path.join(old, 'note.md'), '保留');
  const skill = path.join(root, '.agents/skills/offices-poster/SKILL.md');
  const original = fs.readFileSync(skill);
  fs.appendFileSync(skill, '\n旧版内容\n');
  install();
  assert.deepEqual(fs.readFileSync(skill), original);
  assert.deepEqual(snapshot(posters), before);
  assert.equal(fs.readFileSync(path.join(old, 'note.md'), 'utf8'), '保留');
});

test('a second Claude link failure restores mixed domain navigation, ignore bytes and skill backups in one transaction', t => {
  const root = project(t);
  const regular = createInstaller();
  const selected = regular.catalog().filter(skill => ['dev-intake', 'home-setup', 'system-inspect'].includes(skill.name));
  assert.equal(selected.length, 3);
  const installed = path.join(root, '.agents/skills/dev-intake');
  fs.mkdirSync(path.dirname(installed), { recursive: true });
  fs.cpSync(selected.find(skill => skill.name === 'dev-intake').source, installed, { recursive: true });
  fs.writeFileSync(path.join(installed, 'local.txt'), 'Original skill content.\n');
  fs.mkdirSync(path.join(root, '.agents/skills-hub/dev/notes'), { recursive: true });
  fs.writeFileSync(path.join(root, '.agents/skills-hub/dev/notes/user.md'), 'Existing project knowledge.\n');
  fs.writeFileSync(path.join(root, '.agents/skills-hub/dev/AGENTS.md'), '# Previous managed navigation\n');
  fs.mkdirSync(path.join(root, '.agents/skills-hub/home'), { recursive: true });
  fs.writeFileSync(path.join(root, home), `# 用户的知识入口\r\n\r\n${homeStart}\n旧的基础说明\n${homeEnd}\n\n[约定](notes/policy.md)\n`);
  fs.writeFileSync(path.join(root, '.gitignore'), '\uFEFF# 本地规则\r\n/generated/');
  const previous = snapshot(root);
  let attempts = 0;
  const installer = createInstaller({ fsOps: { ...fs, symlinkSync(target, destination, type) {
    assert.equal(type, 'dir');
    assert.match(fs.readFileSync(path.join(root, '.gitignore'), 'utf8'), /\/\.agents\/skills-hub\/home\/local\.json/);
    assert.ok(fs.existsSync(path.join(root, home)));
    if (++attempts === 2) throw Object.assign(new Error('fixture second alias failed'), { code: 'EIO' });
    return fs.symlinkSync(target, destination, type);
  } } });
  assert.throws(() => installer.apply(selected, root), /rolled back.*second alias failed/);
  assert.equal(attempts, 2);
  assert.deepEqual(snapshot(root), previous);
  assert.equal(fs.existsSync(path.join(root, '.claude')), false);
});

test('home local defaults preserve explicit Git exceptions and leave business records unchanged', t => {
  const root = project(t);
  const env = isolatedGitEnvironment(project(t));
  const git = (...args) => spawnSync('git', args, { cwd: root, encoding: 'utf8', env });
  assert.equal(git('init', '--quiet').status, 0);
  fs.mkdirSync(path.join(root, '.agents/skills-hub/home/context'), { recursive: true });
  const local = path.join(root, '.agents/skills-hub/home/local.json');
  const preferences = path.join(root, '.agents/skills-hub/home/context/preferences.md');
  const rootRules = path.join(root, 'AGENTS.md');
  const originalRootRules = Buffer.from('# 用户的根规则\r\n');
  fs.writeFileSync(local, '{"formatVersion":1,"paths":{}}\n');
  fs.writeFileSync(preferences, '# 用户明确保存的设置\n');
  fs.writeFileSync(rootRules, originalRootRules);
  const original = '\uFEFF# Keep the explicitly selected mapping\r\n!/.agents/skills-hub/home/local.json\r\n';
  fs.writeFileSync(path.join(root, '.gitignore'), original);
  success(run(root, 'install', '--skill', 'home-setup'));
  const expected = '\uFEFF/temp/skills-hub/\r\n/.agents/skills-hub/home/local.json\r\n' + original.slice(1);
  assert.equal(fs.readFileSync(path.join(root, '.gitignore'), 'utf8'), expected);
  assert.equal(git('check-ignore', '--quiet', '.agents/skills-hub/home/local.json').status, 1);
  assert.equal(fs.readFileSync(local, 'utf8'), '{"formatVersion":1,"paths":{}}\n');
  assert.equal(fs.readFileSync(preferences, 'utf8'), '# 用户明确保存的设置\n');
  assert.deepEqual(fs.readFileSync(rootRules), originalRootRules);
  for (const file of ['repos.json', 'repos.md', 'relations.md', 'context/dispatch', 'context/team', 'notes', 'inbox', 'history', 'coordination']) {
    assert.equal(fs.existsSync(path.join(root, '.agents/skills-hub/home', file)), false, file);
  }
  const dispatch = path.join(root, '.agents/skills-hub/home/context/dispatch/native.md');
  const team = path.join(root, '.agents/skills-hub/home/context/team/default.md');
  fs.mkdirSync(path.dirname(dispatch));
  fs.mkdirSync(path.dirname(team));
  fs.writeFileSync(dispatch, '# 当前宿主原生派遣\n');
  fs.writeFileSync(team, '# Home 项目负责人\n');
  const navigation = path.join(root, home);
  fs.writeFileSync(navigation, legacyHome);
  success(run(root, 'install', '--domain', 'home'));
  assert.deepEqual(fs.readFileSync(navigation), legacyHome);
  assert.deepEqual(fs.readFileSync(rootRules), originalRootRules);
  assert.equal(fs.readFileSync(dispatch, 'utf8'), '# 当前宿主原生派遣\n');
  assert.equal(fs.readFileSync(team, 'utf8'), '# Home 项目负责人\n');
  assert.equal(fs.readFileSync(preferences, 'utf8'), '# 用户明确保存的设置\n');
  assert.equal(fs.readFileSync(path.join(root, '.gitignore'), 'utf8'), expected);

  fs.unlinkSync(navigation);
  success(run(root, 'install', '--skill', 'home-setup'));
  assert.deepEqual(fs.readFileSync(navigation), fs.readFileSync(path.join(repositoryRoot, 'scripts/persistence/home.md')));
  assert.deepEqual(fs.readFileSync(rootRules), originalRootRules);
  assert.equal(fs.readFileSync(preferences, 'utf8'), '# 用户明确保存的设置\n');
});

for (const redirected of ['parent', 'file']) test(`link failure rollback does not follow a replaced persistence ${redirected}`, t => {
  const root = project(t);
  const outside = project(t);
  fs.writeFileSync(path.join(outside, 'AGENTS.md'), '# Outside content must survive\n');
  const previous = snapshot(outside);
  const regular = createInstaller();
  const selected = regular.catalog().filter(skill => skill.name === 'home-setup');
  const installer = createInstaller({ fsOps: { ...fs, symlinkSync() {
    const redirectedPath = path.join(root, '.agents/skills-hub/home', redirected === 'file' ? 'AGENTS.md' : '');
    const moved = path.join(root, 'moved-home-' + redirected);
    fs.renameSync(redirectedPath, moved);
    try {
      fs.symlinkSync(redirected === 'file' ? path.join(outside, 'AGENTS.md') : outside, redirectedPath,
        redirected === 'file' ? 'file' : 'dir');
    } catch (error) {
      if (process.platform !== 'win32' || error.code !== 'EPERM') throw error;
      fs.symlinkSync(outside, redirectedPath, 'junction');
    }
    throw Object.assign(new Error('fixture alias failure after path replacement'), { code: 'EIO' });
  } } });
  assert.throws(() => installer.apply(selected, root), error => {
    assert.match(error.message, /manual recovery/);
    assert.match(error.message, /回滚拒绝符号链接/);
    return true;
  });
  assert.deepEqual(snapshot(outside), previous);
  assert.equal(fs.readFileSync(path.join(root, 'moved-home-' + redirected, redirected === 'file' ? '' : 'AGENTS.md'), 'utf8'),
    fs.readFileSync(path.join(repositoryRoot, 'scripts/persistence/home.md'), 'utf8'));
});

test('Home replacement preserves the whole navigation byte-for-byte and never reads it', t => {
  const root = project(t);
  fs.mkdirSync(path.join(root, '.agents/skills-hub/home'), { recursive: true });
  const navigation = path.join(root, home);
  const prefix = Buffer.from('\uFEFF# 用户的现行约定\r\n本文记录 skills-hub:home-entry: 的使用方法。\r\n\r\n');
  const suffix = Buffer.concat([Buffer.from('\r\n\r\n## 知识入口\r\n[发布规则](notes/release.md)\r\n'), Buffer.from([0xff])]);
  const original = Buffer.concat([prefix, Buffer.from(`${homeStart}\r\n旧基础说明\r\n${homeEnd}`), suffix]);
  fs.writeFileSync(navigation, original);
  const installed = path.join(root, '.agents/skills/home-knowledge');
  fs.mkdirSync(installed, { recursive: true });
  fs.writeFileSync(path.join(installed, 'SKILL.md'), '# Old installed skill\n');
  const before = snapshot(root);
  assert.match(success(run(root, 'install', '--skill', 'home-knowledge', '--dry-run')).stdout, /preserve\s+\.agents\/skills-hub\/home\/AGENTS\.md/);
  assert.deepEqual(snapshot(root), before);
  const mtime = fs.statSync(navigation, { bigint: true }).mtimeNs;
  const installer = createInstaller({ fsOps: { ...fs, readFileSync(filename, ...args) {
    assert.notEqual(filename, navigation, 'an existing Home entry must not be read by the installer');
    return fs.readFileSync(filename, ...args);
  } } });
  const selected = installer.catalog().filter(skill => skill.name === 'home-knowledge');
  const { actions } = installer.apply(selected, root);
  assert.equal(actions[0].kind, 'replace');
  assert.deepEqual(fs.readFileSync(path.join(installed, 'SKILL.md')), fs.readFileSync(path.join(selected[0].source, 'SKILL.md')));
  success(run(root, 'install', '--skill', 'home-knowledge'));
  assert.deepEqual(fs.readFileSync(navigation), original);
  assert.equal(fs.statSync(navigation, { bigint: true }).mtimeNs, mtime);
  assert.equal(fs.existsSync(path.join(root, 'AGENTS.md')), false);
  assert.equal(fs.existsSync(path.join(root, '.agents/skills-hub/system')), false);
});

for (const [label, content] of [
  ['unmarked user navigation', '# 我自己维护的 Home 入口\n'],
  ['modified legacy template', Buffer.concat([legacyHome, Buffer.from('\n用户补充\n')])],
  ['empty file', ''],
  ['unclosed legacy marker', `${homeStart}\n未闭合\n`],
  ['unknown version', `<!-- skills-hub:home-entry:start v2 -->\n较新的格式\n${homeEnd}\n`],
]) test(`Home ${label} is preserved during a mixed-domain installation`, t => {
  const root = project(t);
  fs.mkdirSync(path.join(root, '.agents/skills-hub/home'), { recursive: true });
  const navigation = path.join(root, home);
  const rootRules = path.join(root, 'AGENTS.md');
  fs.writeFileSync(navigation, content);
  fs.writeFileSync(rootRules, '# 根规则\n');
  const mtime = fs.statSync(navigation, { bigint: true }).mtimeNs;
  const before = snapshot(root);
  const args = ['install', '--skill', 'home-setup', 'dev-intake'];
  assert.match(success(run(root, ...args, '--dry-run')).stdout, /preserve\s+\.agents\/skills-hub\/home\/AGENTS\.md/);
  assert.deepEqual(snapshot(root), before);
  success(run(root, ...args, '--replace'));
  assert.deepEqual(fs.readFileSync(navigation), Buffer.from(content));
  assert.equal(fs.statSync(navigation, { bigint: true }).mtimeNs, mtime);
  assert.equal(fs.readFileSync(rootRules, 'utf8'), '# 根规则\n');
  assert.deepEqual(fs.readdirSync(path.join(root, '.agents/skills')), ['dev-intake', 'home-setup']);
});

test('selecting another domain neither validates nor repairs a conflicting Home entry', t => {
  const root = project(t);
  fs.mkdirSync(path.join(root, '.agents/skills-hub/home'), { recursive: true });
  const navigation = path.join(root, home);
  const content = '# 用户自有且未标记的 Home 导航\n';
  fs.writeFileSync(navigation, content);
  const mtime = fs.statSync(navigation, { bigint: true }).mtimeNs;
  success(run(root, 'install', '--skill', 'system-inspect'));
  assert.equal(fs.readFileSync(navigation, 'utf8'), content);
  assert.equal(fs.statSync(navigation, { bigint: true }).mtimeNs, mtime);
  assert.deepEqual(fs.readdirSync(path.dirname(navigation)), ['AGENTS.md']);
});

test('Home installation preserves old unselected domain navigation and business records', t => {
  const root = project(t);
  const domains = ['dev', 'ops', 'system'];
  const previous = new Map();
  for (const domain of domains) {
    const directory = path.join(root, '.agents/skills-hub', domain);
    fs.mkdirSync(directory, { recursive: true });
    fs.writeFileSync(path.join(directory, 'AGENTS.md'), `# ${domain} 用户导航\r\n`);
    fs.writeFileSync(path.join(directory, 'existing.md'), '原有业务事实\n');
    previous.set(domain, { bytes: snapshot(directory), mtime: fs.statSync(path.join(directory, 'AGENTS.md'), { bigint: true }).mtimeNs });
  }
  success(run(root, 'install', '--skill', 'home-workflow'));
  for (const domain of domains) {
    const directory = path.join(root, '.agents/skills-hub', domain);
    assert.deepEqual(snapshot(directory), previous.get(domain).bytes);
    assert.equal(fs.statSync(path.join(directory, 'AGENTS.md'), { bigint: true }).mtimeNs, previous.get(domain).mtime);
  }
  assert.deepEqual(fs.readdirSync(path.join(root, '.agents/skills')), ['home-workflow']);
  assert.equal(fs.existsSync(path.join(root, 'AGENTS.md')), false);
});

test('installation preserves a concurrent edit to an existing Home entry', t => {
  const root = project(t);
  const navigation = path.join(root, home);
  fs.mkdirSync(path.dirname(navigation), { recursive: true });
  const original = '# 当前 Home 入口\n';
  const edit = '\n用户同时新增的决定\n';
  fs.writeFileSync(navigation, original);
  const selected = createInstaller().catalog().filter(skill => skill.name === 'home-setup');
  const installer = createInstaller({ fsOps: { ...fs, cpSync(source, target, options) {
    fs.cpSync(source, target, options);
    fs.appendFileSync(navigation, edit);
  } } });
  installer.apply(selected, root);
  assert.equal(fs.readFileSync(navigation, 'utf8'), original + edit);
  assert.ok(fs.existsSync(path.join(root, '.agents/skills/home-setup/SKILL.md')));
});

test('system installation adds a default without rewriting user bytes on reinstall', t => {
  const root = project(t);
  const ignore = path.join(root, '.gitignore');
  const original = '\uFEFF# 项目规则\r\n/generated/';
  fs.writeFileSync(ignore, original);
  const args = ['install', '--skill', 'system-inspect'];
  assert.match(success(run(root, ...args, '--dry-run')).stdout, /would update\s+\.gitignore/);
  assert.equal(fs.readFileSync(ignore, 'utf8'), original);
  success(run(root, ...args));
  const expected = '\uFEFF' + tempRule + '\r\n' + original.slice(1);
  assert.equal(fs.readFileSync(ignore, 'utf8'), expected);
  const mtime = fs.statSync(ignore, { bigint: true }).mtimeNs;
  assert.match(success(run(root, ...args)).stdout, /preserve\s+\.gitignore/);
  assert.equal(fs.readFileSync(ignore, 'utf8'), expected);
  assert.equal(fs.statSync(ignore, { bigint: true }).mtimeNs, mtime);
  assert.equal(fs.existsSync(path.join(root, 'temp')), false);
  const mixed = [...args, 'dev-intake'];
  assert.match(success(run(root, ...mixed)).stdout, /preserve\s+\.gitignore/);
  assert.equal(fs.readFileSync(ignore, 'utf8'), expected);
  assert.equal(fs.existsSync(path.join(root, '.agents/skills-hub/dev/worktree')), false);
});

test('an existing temp rule and project business records are left untouched', t => {
  const root = project(t);
  const ignore = path.join(root, '.gitignore');
  const original = '# My rules\r\n/custom/\r\ntemp/\r\n';
  fs.writeFileSync(ignore, original);
  const record = path.join(root, '.agents/skills-hub', 'system', 'host', 'configuration.md');
  fs.mkdirSync(path.dirname(record), { recursive: true });
  fs.writeFileSync(record, '# 手写配置记录\r\n');
  assert.match(success(run(root, 'install', '--skill', 'tools-herdr-core')).stdout, /update\s+\.gitignore/);
  assert.equal(fs.readFileSync(ignore, 'utf8'), tempRule + '\r\n' + original);
  assert.equal(fs.readFileSync(record, 'utf8'), '# 手写配置记录\r\n');
  assert.equal(fs.existsSync(path.join(root, 'temp')), false);
});

test('existing project exceptions, legacy rules and tracked files survive a system upgrade', t => {
  const root = project(t);
  const env = isolatedGitEnvironment(project(t));
  const git = (...args) => spawnSync('git', args, { cwd: root, env, encoding: 'utf8' });
  success(git('init', '--quiet'));
  const ignore = path.join(root, '.gitignore');
  const original = '/.agents/system/ignore/\n!/temp/\n';
  fs.writeFileSync(ignore, original);
  const tracked = 'temp/previously-tracked.log';
  fs.mkdirSync(path.join(root, 'temp'));
  fs.writeFileSync(path.join(root, tracked), 'owner retained this file\n');
  success(git('add', '--', tracked));
  success(run(root, 'install', '--skill', 'tools-herdr-core', 'dev-intake'));
  assert.equal(fs.readFileSync(ignore, 'utf8'), tempRule + '\n' + original);
  assert.equal(git('check-ignore', '-q', '--', 'temp/not-ignored.log').status, 1);
  assert.equal(git('check-ignore', '-q', '--', '.agents/system/ignore/old.log').status, 0);
  assert.equal(success(git('ls-files', '--', tracked)).stdout.trim(), tracked);
  assert.equal(fs.readFileSync(path.join(root, tracked), 'utf8'), 'owner retained this file\n');
});

test('working checkouts and raw evidence are ignored while coordination and change reports remain eligible for Git', t => {
  const root = project(t);
  const env = isolatedGitEnvironment(project(t));
  const git = (...args) => spawnSync('git', args, { cwd: root, env, encoding: 'utf8' });
  success(git('init', '--quiet'));
  const tracked = 'temp/preexisting.log';
  fs.mkdirSync(path.join(root, 'temp'));
  fs.writeFileSync(path.join(root, tracked), 'already tracked\n');
  success(git('add', '--', tracked));
  success(run(root, 'install', '--skill', 'tools-herdr-core', 'dev-worktree'));
  assert.equal(git('check-ignore', '-q', '--', tracked).status, 1);
  assert.equal(git('check-ignore', '-q', '--no-index', '--', tracked).status, 1);
  const ignored = ['herdr', 'herdr-core'].flatMap(host =>
    ['task01/run-01/install.log', 'task01/run-01/diagnostics.json', 'task02/run-02/screenshot.png'].map(file =>
      `temp/skills-hub/tools/${host}/2026-11-20-test/build%2Ft7/${file}`));
  ignored.push('temp/skills-hub/dev/test/tasks/01-run/attempt-01/report.md', 'temp/skills-hub/dev/test/integration/attempt-01/trace.json',
    'temp/skills-hub/system/hosts/host/inspect/attempt-01/diagnostics.log', 'temp/skills-hub/worktree/test/src/index.mjs');
  const eligible = ['herdr', 'herdr-core'].flatMap(host =>
    ['manifest.tsv', 'build%2Ft7/task01.md', 'build%2Ft7/report01.md'].map(file => `.agents/skills-hub/tools/${host}/2026-11-20-test/${file}`));
  eligible.push('.agents/skills-hub/dev/changes/test/tasks/01-run.md', '.agents/skills-hub/dev/changes/test/evidences/01-run.md',
    '.agents/skills-hub/dev/changes/test/evidence.md', '.agents/skills-hub/system/host/audit.md',
    '.agents/skills-hub/dev/changes/test/prototype/index.html', 'tests/input.mjs', 'src/temp/input.json');
  for (const relative of [...ignored, ...eligible]) {
    const file = path.join(root, relative);
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, 'fixture\n');
  }
  const checked = success(git('check-ignore', '-v', '--', ...ignored, ...eligible));
  assert.deepEqual(checked.stdout.trim().split(/\r?\n/).map(line => line.split('\t')[1]), ignored);
  assert.match(checked.stdout, /\.gitignore:\d+:\/temp\/skills-hub\/\ttemp\/skills-hub\/dev\//);
  success(git('add', '--', ...eligible));
  const index = success(git('ls-files', '-z'));
  assert.deepEqual(index.stdout.split('\0').filter(Boolean).sort(), [...eligible, tracked].sort());
});

test('invalid .gitignore target stops system initialization before writes', t => {
  const root = project(t);
  fs.mkdirSync(path.join(root, '.gitignore'));
  const result = run(root, 'install', '--skill', 'system-inspect');
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /\.gitignore/);
  assert.equal(fs.existsSync(path.join(root, '.agents')), false);
});

test('a partial .gitignore write restores original bytes and rolls back mixed domain initialization', t => {
  const root = project(t);
  const ignore = path.join(root, '.gitignore');
  const original = Buffer.from('\uFEFF# 本地规则\r\n/.agents/system/ignore/');
  fs.writeFileSync(ignore, original);
  let ignoreDescriptor;
  const installer = createInstaller({ fsOps: { ...fs,
    openSync(filename, ...args) {
      const fd = fs.openSync(filename, ...args);
      if (filename === ignore) ignoreDescriptor = fd;
      return fd;
    },
    writeFileSync(file, data, ...args) {
      if (file === ignoreDescriptor && ignoreDescriptor !== undefined) {
        fs.writeFileSync(file, data.subarray(0, 8));
        throw new Error('fixture .gitignore write failed');
      }
      return fs.writeFileSync(file, data, ...args);
    },
  } });
  const selected = installer.catalog().filter(skill => ['dev-intake', 'system-inspect'].includes(skill.name));
  assert.throws(() => installer.apply(selected, root), /rolled back.*\.gitignore write failed/);
  assert.deepEqual(files(root), ['.gitignore']);
  assert.deepEqual(fs.readFileSync(ignore), original);
});

test('list, help, cancellation-equivalent empty selection and invalid selection do not initialize anything', t => {
  const root = project(t);
  for (const args of [['list'], ['--help'], ['--version']]) success(run(root, ...args));
  for (const args of [['install'], ['install', '--skill', 'dev-missing']]) assert.notEqual(run(root, ...args).status, 0);
  assert.deepEqual(files(root), []);
});

test('reinstall updates managed instructions and fills missing files while preserving root and unchanged templates', t => {
  const root = project(t);
  success(run(root, 'install', '--skill', 'dev-intake'));
  const custom = path.join(root, '.agents/skills-hub/dev/AGENTS.md');
  fs.writeFileSync(custom, '# 我的规则\r\n不得覆盖\r\n');
  fs.writeFileSync(path.join(root, 'AGENTS.md'), '# 根规则\n');
  const template = fs.readFileSync(path.join(repositoryRoot, 'scripts/persistence/dev.md'), 'utf8');
  const skillFile = path.join(root, '.agents/skills/dev-intake/SKILL.md');
  const skillMtime = fs.statSync(skillFile, { bigint: true }).mtimeNs;
  fs.unlinkSync(path.join(root, dev[1]));
  const preview = success(run(root, 'install', '--skill', 'dev-intake', '--dry-run'));
  assert.match(preview.stdout, /would create/);
  assert.equal(fs.existsSync(path.join(root, dev[1])), false);
  success(run(root, 'install', '--skill', 'dev-intake'));
  const mtime = fs.statSync(custom, { bigint: true }).mtimeNs;
  success(run(root, 'install', '--skill', 'dev-intake', '--replace'));
  assert.deepEqual(records(root), [...dev, ...hub, 'AGENTS.md', '.gitignore'].sort());
  assert.equal(fs.readFileSync(custom, 'utf8'), template);
  assert.equal(fs.statSync(custom, { bigint: true }).mtimeNs, mtime);
  assert.equal(fs.statSync(skillFile, { bigint: true }).mtimeNs, skillMtime);
  assert.equal(fs.readFileSync(path.join(root, 'AGENTS.md'), 'utf8'), '# 根规则\n');
});

for (const conflict of ['.agents/skills-hub/dev/notes', '.agents/skills-hub/dev/archive/changes/rejected/AGENTS.md']) {
  test(`preflight rejects ${conflict} before installing any skill`, t => {
    const root = project(t);
    const target = path.join(root, conflict);
    fs.mkdirSync(path.dirname(target), { recursive: true });
    if (conflict.endsWith('AGENTS.md')) fs.mkdirSync(target);
    else fs.writeFileSync(target, 'conflict');
    const before = files(root);
    for (const extra of [[], ['--dry-run']]) {
      const result = run(root, 'install', '--skill', 'dev-intake', ...extra);
      assert.notEqual(result.status, 0);
      assert.match(result.stderr, /冲突|不是普通文件/);
      assert.deepEqual(files(root), before);
      assert.equal(fs.existsSync(path.join(root, '.agents/skills')), false);
    }
  });
}

for (const target of ['.agents/skills-hub/dev', '.agents/skills-hub/dev/notes/AGENTS.md']) {
  test(`symlink at ${target} cannot redirect installation initialization`, t => {
    const root = project(t);
    const outside = project(t);
    const link = path.join(root, target);
    fs.mkdirSync(path.dirname(link), { recursive: true });
    fs.symlinkSync(outside, link, process.platform === 'win32' ? 'junction' : 'dir');
    assert.notEqual(run(root, 'install', '--skill', 'dev-intake').status, 0);
    assert.deepEqual(files(outside), []);
    assert.equal(fs.existsSync(path.join(root, '.agents/skills')), false);
  });
}

test('an unrelated domain does not inspect or touch dev records', t => {
  const root = project(t);
  fs.mkdirSync(path.join(root, '.agents/skills-hub/dev'), { recursive: true });
  fs.writeFileSync(path.join(root, '.agents/skills-hub/dev/notes'), 'custom unrelated entry');
  success(run(root, 'install', '--skill', 'system-inspect'));
  assert.equal(fs.readFileSync(path.join(root, '.agents/skills-hub/dev/notes'), 'utf8'), 'custom unrelated entry');
  assert.equal(fs.existsSync(path.join(root, system)), true);
});

test('persistence write failure rolls back new files and restores replaced skills without touching user data', t => {
  const root = project(t);
  const regular = createInstaller();
  const selected = regular.catalog().filter(skill => skill.name === 'dev-intake');
  const installed = path.join(root, '.agents/skills/dev-intake');
  fs.mkdirSync(path.dirname(installed), { recursive: true });
  fs.cpSync(selected[0].source, installed, { recursive: true });
  fs.writeFileSync(path.join(installed, 'local.txt'), 'keep previous skill');
  fs.mkdirSync(path.join(root, '.agents/skills-hub/dev/notes'), { recursive: true });
  const user = path.join(root, '.agents/skills-hub/dev/notes/user.md');
  fs.writeFileSync(user, 'keep project knowledge');
  const managed = path.join(root, '.agents/skills-hub/dev/AGENTS.md');
  fs.writeFileSync(managed, '# 旧模板\n' + '旧内容'.repeat(200));
  const originalManaged = fs.readFileSync(managed);
  const installer = createInstaller({ fsOps: { ...fs, openSync(filename, ...args) {
    if (filename === path.join(root, '.agents/skills-hub/dev/notes/AGENTS.md')) throw new Error('fixture permission denied');
    return fs.openSync(filename, ...args);
  } } });
  assert.throws(() => installer.apply(selected, root, true), /rolled back.*permission denied/);
  assert.equal(fs.readFileSync(path.join(installed, 'local.txt'), 'utf8'), 'keep previous skill');
  assert.equal(fs.readFileSync(user, 'utf8'), 'keep project knowledge');
  assert.deepEqual(fs.readFileSync(managed), originalManaged);
  assert.equal(fs.existsSync(path.join(root, '.agents/skills-hub/dev/changes')), false);
  assert.equal(fs.existsSync(path.join(root, '.agents/.skills-hub-install.lock')), false);
  assert.equal(fs.existsSync(path.join(root, '.agents/.skills-wta-install.lock')), false);
  regular.apply(selected, root, true);
  for (const file of dev) assert.equal(fs.statSync(path.join(root, file)).isFile(), true);
});

test('filling missing records for unchanged skills holds both installer locks', t => {
  const root = project(t);
  const regular = createInstaller();
  const selected = regular.catalog().filter(skill => skill.name === 'dev-intake');
  regular.apply(selected, root);
  const missing = path.join(root, '.agents/skills-hub/dev/notes/AGENTS.md');
  fs.unlinkSync(missing);
  let observed = false;
  const installer = createInstaller({ fsOps: { ...fs, openSync(filename, ...args) {
    if (filename === missing) {
      observed = true;
      for (const name of ['.skills-wta-install.lock', '.skills-hub-install.lock']) assert.ok(fs.existsSync(path.join(root, '.agents', name)));
      const concurrent = run(root, 'install', '--skill', 'dev-intake');
      assert.notEqual(concurrent.status, 0);
      assert.match(concurrent.stderr, /installer lock exists/);
    }
    return fs.openSync(filename, ...args);
  } } });
  assert.ok(installer.apply(selected, root).actions.every(action => action.kind === 'unchanged'));
  assert.ok(observed);
  assert.ok(fs.existsSync(missing));
});

test('generated navigation paths resolve relative to each AGENTS.md, including deep archives', t => {
  const root = project(t);
  success(run(root, 'install', '--skill', 'dev-intake', 'system-inspect', 'home-setup', 'offices-poster', 'learning-daily-insight'));
  for (const [domain, foreign] of [['dev', 'system'], ['system', 'dev']]) {
    const entry = fs.readFileSync(path.join(root, '.agents/skills-hub', domain, 'AGENTS.md'), 'utf8');
    assert.ok(!entry.includes('../' + foreign + '/'), domain + ' 不应引用 ' + foreign + ' 导航');
  }
  for (const [directory, relative, target] of [
    ['', './dev/AGENTS.md', 'dev/AGENTS.md'],
    ['', './home/AGENTS.md', 'home/AGENTS.md'],
    ['', './system/AGENTS.md', 'system/AGENTS.md'],
    ['', './ops/AGENTS.md', 'ops/AGENTS.md'],
    ['', './offices/AGENTS.md', 'offices/AGENTS.md'],
    ['offices', './posters/AGENTS.md', 'offices/posters/AGENTS.md'],
    ['', './learning/AGENTS.md', 'learning/AGENTS.md'],
    ['learning', './learning-daily-insight/AGENTS.md', 'learning/learning-daily-insight/AGENTS.md'],
    ['learning', './learning-tutor/AGENTS.md', 'learning/learning-tutor/AGENTS.md'],
    ['dev', './changes/AGENTS.md', 'dev/changes/AGENTS.md'],
    ['dev', './notes/AGENTS.md', 'dev/notes/AGENTS.md'],
    ['dev/context', '../notes/context/', 'dev/notes/context'],
    ['dev/notes', '../archive/AGENTS.md', 'dev/archive/AGENTS.md'],
    ['dev/notes', './subsystems/AGENTS.md', 'dev/notes/subsystems/AGENTS.md'],
    ['dev/notes', './errors/AGENTS.md', 'dev/notes/errors/AGENTS.md'],
    ['dev/archive', './changes/implemented/AGENTS.md', 'dev/archive/changes/implemented/AGENTS.md'],
    ['dev/archive', './changes/rejected/AGENTS.md', 'dev/archive/changes/rejected/AGENTS.md'],
    ['dev/archive', '../notes/AGENTS.md', 'dev/notes/AGENTS.md'],
    ['dev/changes', '../notes/', 'dev/notes'],
    ['dev/changes', '../archive/changes/', 'dev/archive/changes'],
    ['dev/project', '../changes/', 'dev/changes'],
    ['dev/archive/changes/implemented', '../../../notes/', 'dev/notes'],
    ['dev/archive/changes/rejected', '../../../notes/', 'dev/notes'],
    ['home', './repos.json', 'home/repos.json'],
    ['home', './local.json', 'home/local.json'],
    ['home', './context/preferences.md', 'home/context/preferences.md'],
    ['home', './context/profile.md', 'home/context/profile.md'],
    ['home', './SOUL.md', 'home/SOUL.md'],
    ['home', './notes/index.md', 'home/notes/index.md'],
    ['home', './notes/', 'home/notes'],
    ['home', './inbox/', 'home/inbox'],
    ['home', './archive/notes/', 'home/archive/notes'],
    ['home', './exclusions.md', 'home/exclusions.md'],
    ['home', './history/index.md', 'home/history/index.md'],
    ['home', './history/', 'home/history'],
    ['home', './archive/history/', 'home/archive/history'],
    ['home', './relations.md', 'home/relations.md'],
    ['home', './coordination/', 'home/coordination'],
  ]) {
    const parent = path.join(root, '.agents/skills-hub', directory);
    assert.ok(fs.readFileSync(path.join(parent, 'AGENTS.md'), 'utf8').includes('`' + relative + '`'), directory + ': ' + relative);
    assert.equal(path.resolve(parent, relative), path.join(root, '.agents/skills-hub', target));
  }
  // A navigation entry for on-demand knowledge must not create empty business directories.
  assert.equal(fs.existsSync(path.join(root, '.agents/skills-hub/dev/notes/context')), false);
  assert.deepEqual(fs.readdirSync(path.join(root, '.agents/skills-hub/home')), ['AGENTS.md']);
});

test('initialization ownership is the installer, not an installed skill', t => {
  const root = project(t);
  success(run(root, 'install', '--skill', 'agents-team-setup'));
  assert.equal(fs.existsSync(path.join(root, '.agents/skills/agents-team-setup/scripts/init-persistence.mjs')), false);
  assert.equal(fs.existsSync(path.join(root, '.agents/skills/agents-team-setup/assets/persistence')), false);
  assert.deepEqual(planPersistence([{ domain: 'future' }], root), []);
});

test('单装团队工具只生成指定文件，角色范围独立于全队上限，重装保留自定义内容', t => {
  const root = project(t);
  const install = (...skills) => success(run(root, 'install', '--skill', ...skills));
  install('agents-team-setup');
  const base = path.join(root, '.agents/skills/agents-team-setup');
  const team = path.join(root, '.agents/skills-hub/agents/team');
  const invoke = (action, name, input, ok = true) => {
    const result = spawnSync(process.execPath, [path.join(base, 'scripts/team.mjs'), action, name],
      { cwd: root, encoding: 'utf8', input, windowsHide: true });
    assert.equal(result.status, ok ? 0 : 1, result.stderr || result.stdout);
    return result.stdout;
  };
  const text = fs.readFileSync(path.join(base, 'assets/team.md'), 'utf8').replaceAll('\r\n', '\n');
  const common = text.slice(text.indexOf('## 通用派遣规则')).trimEnd();
  const makeDraft = (teamName = 'api', maxAgents = 9, extraYaml = ['autonomy: supervised', 'retry_budget: 2']) => [
    '---',
    `team: ${teamName}`,
    `max_agents: ${maxAgents}`,
    ...extraYaml,
    '---',
    '',
    '# 服务改造', '## 并行上限与角色人数', `最大并行 Agent 数为 ${maxAgents}，含主会话。`,
    '| 角色 | 并行人数 | 权限与隔离 | 职责 |', '| --- | --- | --- | --- |',
    '| Lead | 1 | 主仓整合写 | 全程在场统筹与整合 |',
    '| 架构 | 1 | 只读方案 | 跨模块设计 |',
    '| 审查 | 1–3 | 只读独立上下文 | 独立只读复核 |',
    '| 实现 | 1-5 | 独占工作区写 | 修改模块并补测 |',
    '## 派遣与自治边界', '用户选定的工具',
    '## 交流与拓扑', '直接消息',
    '## 项目要求', '测试数据库隔离',
    '## 项目自定义', '不得修改共享路由',
  ].join('\n');
  const draft = makeDraft('api');
  const rolesOnly = makeDraft('local').replace(/## 派遣与自治边界[\s\S]*?## 项目要求/, '## 项目要求');
  const deferred = invoke('preview', 'local', rolesOnly);
  assert.match(deferred, /## 派遣与自治边界\n\n执行时按当地约定确认/);
  assert.match(deferred, /## 交流与拓扑\n\n执行时单独确认/);
  assert.equal(invoke('preview', 'local', deferred), deferred);
  const custom = makeDraft('other').replace('用户选定的工具', '按照项目自创入口交接');
  assert.equal(invoke('preview', 'other', custom), custom + '\n\n' + common + '\n');
  const preview = invoke('preview', 'api', draft);
  assert.equal(preview, draft + '\n\n' + common + '\n');
  assert.equal(invoke('preview', 'api', preview), preview);
  // 可选字段省略时合法；错峰角色总下限超过上限但不冲突时可通过
  const minimal = [
    '---', 'team: compact', 'max_agents: 2', '---', '',
    '# 轻量协作', '## 并行上限与角色人数', '最大并行 Agent 数为 2，含主会话。',
    '| 角色 | 并行人数 | 权限与隔离 | 职责 |', '| --- | --- | --- | --- |',
    '| Lead | 1 | 主仓整合写 | 全程在场统筹 |',
    '| 实现 | 最多 1 | 独占工作区写 | 按切片实施 |',
    '| 审查 | 1 | 只读独立上下文 | 错峰独立复核 |',
    '## 项目要求', '本地单测通过',
  ].join('\n');
  assert.match(invoke('preview', 'compact', minimal), /^---\nteam: compact\nmax_agents: 2\n---/);
  // 同时必需且不可兼任的最低人数之和超过 max_agents 必须被拦截
  const conflict = [
    '---', 'team: clash', 'max_agents: 2', '---', '',
    '# 冲突草案', '## 并行上限与角色人数', '最大并行 Agent 数为 2，含主会话。',
    '| 角色 | 并行人数 | 权限与隔离 | 职责 |', '| --- | --- | --- | --- |',
    '| Lead | 1 | 主仓整合写 | 全程在场统筹 |',
    '| 审查 | 至少 2 | 只读独立上下文 | 同时必需双盲审 |',
    '## 项目要求', '本地单测通过',
  ].join('\n');
  invoke('preview', 'clash', conflict, false);
  invoke('create', 'clash', conflict, false);
  for (const bad of [
    text,
    draft.replace(/^---[\s\S]*?---\n\n/, ''),
    draft.replace('team: api', 'team: wrong'),
    draft.replace('autonomy: supervised', 'autonomy: invalid'),
    draft.replace('retry_budget: 2', 'retry_budget: null'),
    draft.replace('retry_budget: 2', 'unknown_key: 1'),
    draft.replace('max_agents: 9', 'max_agents: 0').replace('为 9', '为 0'),
    draft.replace('max_agents: 9', 'max_agents: 8'),
    draft.replace('1–3', '3–1'),
    draft.replace('1–3', '至少 10'),
    draft.replace('| 架构 |', '| 审查 |'),
    draft.replace('直接消息', ''),
    preview.replace(common, '## 通用派遣规则\n- 自行约定'),
  ]) {
    invoke('create', 'api', bad, false);
  }
  for (const name of ['../other', '..\\bad', 'nul', 'test:name', 'con.txt', 'api.md']) invoke('create', name, makeDraft(name), false);
  assert.ok(!fs.existsSync(team));
  invoke('create', 'api', draft);
  invoke('check', 'api');
  invoke('create', 'API', makeDraft('API'), false);
  invoke('create', 'api', draft.replace('直接消息', '其他协议'), false);
  const review = makeDraft('review').replace('1–3', '至少 2').replace('1-5', '最多 4');
  invoke('create', 'review', review);
  const original = path.join(team, 'api.md');
  fs.writeFileSync(original, preview.replace('直接消息', '指定回执'));
  invoke('check', 'api');
  install('agents-team-setup', 'dev-workflow', 'dev-parallel');
  assert.deepEqual(fs.readdirSync(team).sort(), ['api.md', 'review.md']);
  assert.equal(fs.readFileSync(original, 'utf8'), preview.replace('直接消息', '指定回执'));
  assert.equal(fs.readFileSync(path.join(team, 'review.md'), 'utf8'), review + '\n\n' + common + '\n');
  assert.ok(!fs.existsSync(path.join(team, '../environment.md')));
  assert.ok(!fs.existsSync(path.join(root, '.agents/skills/dev-setup')));
  fs.writeFileSync(original, draft);
  invoke('check', 'api', undefined, false);
  assert.equal(fs.readFileSync(original, 'utf8'), draft);
  const linkedRoot = project(t);
  const context = path.join(linkedRoot, '.agents/skills-hub/agents');
  fs.mkdirSync(context, { recursive: true });
  fs.symlinkSync(team, path.join(context, 'team'), process.platform === 'win32' ? 'junction' : 'dir');
  const blocked = spawnSync(process.execPath, [path.join(base, 'scripts/team.mjs'), 'create', 'escape'],
    { cwd: linkedRoot, encoding: 'utf8', input: makeDraft('escape'), windowsHide: true });
  assert.equal(blocked.status, 1);
  assert.match(blocked.stderr, /拒绝链接/);
  assert.ok(!fs.existsSync(path.join(team, 'escape.md')));
});

test('技术专项仅装所选包，重装不覆盖项目事故索引，doctor 预览不写入', t => {
  const root = project(t);
  const install = (...names) => success(run(root, 'install', '--skill', ...names));
  install('tech-ios', 'tech-react');
  const installed = () => fs.readdirSync(path.join(root, '.agents/skills')).sort();
  assert.deepEqual(installed(), ['tech-ios', 'tech-react']);
  assert.deepEqual(records(root), [...hub].sort());
  const before = snapshot(root);
  success(run(root, 'doctor', '--dry-run'));
  assert.deepEqual(snapshot(root), before);
  install('dev-recall', 'tools-doctor');
  const notes = path.join(root, '.agents/skills-hub/dev/notes/errors');
  fs.mkdirSync(notes, { recursive: true });
  fs.writeFileSync(path.join(notes, 'AGENTS.md'), '# 项目故障\n- [入库](import.md)\n');
  fs.writeFileSync(path.join(notes, 'import.md'), '# 入库\n保留事务约束。');
  const original = snapshot(notes);
  install('tech-ios', 'dev-recall');
  assert.deepEqual(snapshot(notes), original);
  assert.deepEqual(installed(), ['dev-recall', 'tech-ios', 'tech-react', 'tools-doctor']);
  for (const parent of ['.agents', '.agents/skills-hub', 'temp/skills-hub']) {
    assert.equal(fs.existsSync(path.join(root, parent, 'tech')), false);
  }
});
