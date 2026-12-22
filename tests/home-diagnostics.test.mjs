import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { diagnoseHome } from '../skills/tools/tools-doctor/scripts/home.mjs';
import { inspectRegistry, saveRegistry } from '../skills/home/home-setup/scripts/registry.mjs';
import { readCheckoutState } from '../skills/home/home-setup/scripts/checkout-tools.mjs';
import { readRegistry } from '../skills/home/home-route/scripts/route.mjs';

const validEntry = '# Home 资料\n\n按任务读取已存在的正式资料。\n';

function fixture(t, { entry = validEntry } = {}) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'home-diagnosis-'));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  const file = relative => path.join(root, relative);
  const write = (relative, content) => { const target = file(relative); fs.mkdirSync(path.dirname(target), { recursive: true }); fs.writeFileSync(target, content); return target; };
  if (entry !== null) write('.agents/skills-hub/home/AGENTS.md', entry);
  return { root, file, write };
}
function symlink(t, source, target, type = 'dir') {
  try { fs.symlinkSync(source, target, type); return true; }
  catch (error) { if (['EPERM', 'EACCES', 'ENOSYS'].includes(error.code)) { t.skip('本环境不能建立符号链接'); return false; } throw error; }
}

test('Home readers stop at a linked skills-hub parent before touching the domain', t => {
  const { root, file, write } = fixture(t, { entry: null });
  write('external/home/AGENTS.md', validEntry);
  fs.mkdirSync(file('.agents'));
  if (!symlink(t, file('external'), file('.agents/skills-hub'), 'junction')) return;
  const report = diagnoseHome(root);
  assert.equal(report.findings[0].code, 'UNSAFE_HOME_PARENT');
  assert.equal(report.findings[0].path, '.agents/skills-hub');
  assert.equal(report.checked.markdownFiles, 0);
  assert.throws(() => inspectRegistry(root), { code: 'UNSAFE_PARENT' });
  assert.throws(() => readCheckoutState(root), { code: 'HOME_BOUNDARY' });
  assert.throws(() => readRegistry(root), { code: 'UNSAFE_HOME' });
});

test('changelog diagnostics identify valid JSON, owner and legacy migration without scanning website output', t => {
  const { root, file, write } = fixture(t);
  assert.deepEqual(diagnoseHome(root).findings, []);
  const logs = '.agents/skills-hub/home/website/changelogs';
  const rangeId = '1'.repeat(64);
  const valid = JSON.stringify({ schemaVersion: 1, repoId: 'alpha', ranges: [
    { rangeId, previousRangeId: null, ledger: {version: 1, commitMonths: {}, tasks: []} },
  ], lastSuccessfulRangeId: rangeId });
  const doc = write(logs + '/alpha.json', valid);
  for (const dir of ['node_modules', 'dist', '.cache', '.refresh.lock']) {
    write('.agents/skills-hub/home/website/' + dir + '/source/file.md', '不检查依赖和制品\n[失效](never-read.md)');
  }
  let result = diagnoseHome(root);
  assert.deepEqual(result.findings, []);
  assert.equal(result.checked.markdownFiles, 1);
  assert.equal(result.checked.changelogFiles, 1);
  const legacy = write('.agents/skills-hub/home/changelogs/alpha.md', '# Alpha\n\n[Missing](absent.md)\n');
  write(logs + '/.alpha.lock', 'in progress');
  write(logs + '/broken.json', '<<<<<<< LOCAL\n');
  write(logs + '/rename.json', valid);
  fs.mkdirSync(file(logs + '/nonregular.json'));
  result = diagnoseHome(root);
  const findings = result.findings;
  assert.deepEqual(findings.map(item => item.code).sort(), [
    'CHANGELOG_MIGRATION_REQUIRED', 'CHANGELOG_PROJECT_FORMAT', 'CHANGELOG_PROJECT_FORMAT', 'CHANGELOG_WRITE_LOCK', 'NONREGULAR_FILE',
  ]);
  assert.ok(findings.every(item => item.owner === 'home-project-changelog'));
  assert.match(findings.find(item => item.code === 'CHANGELOG_MIGRATION_REQUIRED').message, /website\/changelogs/u);
  assert.equal(fs.readFileSync(doc,'utf8'),valid);
  assert.match(fs.readFileSync(legacy,'utf8'),/Missing/u);
});


test('empty Home is a read-only normal state and unselected tools are not diagnosed as failures', t => {
  const { root } = fixture(t, { entry: null }); const result = diagnoseHome(root);
  assert.equal(result.status, 'clear-within-scope'); assert.equal(result.complete, true); assert.equal(result.findings[0].code, 'HOME_NOT_INITIALIZED'); assert.deepEqual(fs.readdirSync(root), []);
});

test('stale maps and malformed local identity overrides go to setup without modifying source', t => {
  const { root, file, write } = fixture(t); const current = inspectRegistry(root);
  const registry = { formatVersion: 2, repos: [] };
  saveRegistry(root, registry, { expectedRevision: current.registryRevision });
  const saved = inspectRegistry(root);
  saveRegistry(root, registry, { expectedRevision: saved.registryRevision, expectedMapRevision: saved.mapRevision, mapOnly: true });
  const before = fs.readFileSync(file('.agents/skills-hub/home/repos.md'), 'utf8');
  assert.ok(!diagnoseHome(root).findings.some(item => item.code === 'MAP_ROOT_STALE'));
  write('.agents/skills-hub/home/repos.md', before.replace('.agents/skills-hub/home/', '.agents/home/'));
  assert.ok(diagnoseHome(root).findings.some(item => item.code === 'MAP_ROOT_STALE' && item.owner === 'home-setup'));
  write('.agents/skills-hub/home/repos.md', before);
  write('.agents/skills-hub/home/repos.json', '{"formatVersion":2,"repos":[]}');
  write('.agents/skills-hub/home/local.json', '{"formatVersion":1,"paths":{},"remote":"forged"}');
  const result = diagnoseHome(root); assert.equal(result.status, 'issues');
  for (const code of ['MAP_SOURCE_STALE', 'LOCAL_OVERRIDE_FORMAT']) assert.ok(result.findings.some(item => item.code === code && item.owner === 'home-setup'));
  assert.equal(fs.readFileSync(file('.agents/skills-hub/home/repos.md'), 'utf8'), before);
});

test('a v2 registry without an exported map is healthy and remains unchanged', t => {
  const { root, file } = fixture(t);
  saveRegistry(root, { formatVersion: 2, repos: [] }, { expectedRevision: 'absent' });
  const before = fs.readFileSync(file('.agents/skills-hub/home/repos.json'));
  const result = diagnoseHome(root);
  assert.equal(result.status, 'clear-within-scope');
  assert.ok(!result.findings.some(item => item.code === 'MAP_MISSING'));
  assert.equal(fs.existsSync(file('.agents/skills-hub/home/repos.md')), false);
  assert.deepEqual(fs.readFileSync(file('.agents/skills-hub/home/repos.json')), before);
});

test('duplicate registered identifiers are reported without changing the registry', t => {
  const { root, write } = fixture(t);
  const text = JSON.stringify({ formatVersion: 2, repos: [{ id: 'alpha' }, { id: 'alpha' }] });
  const file = write('.agents/skills-hub/home/repos.json', text);
  const result = diagnoseHome(root);
  assert.ok(result.findings.some(issue => issue.code === 'REGISTRY_IDS' && issue.owner === 'home-setup'));
  assert.equal(fs.readFileSync(file, 'utf8'), text);
});

test('structural broken links route to their owners, while fenced examples and external pointers are not opened', t => {
  const { root, write } = fixture(t);
  write('.agents/skills-hub/home/notes/甲.md', '# 现行主题\n\n[失效](missing.md)\n[外部项目](../../../../project/private.md)\n\n```md\n[只是例子](sample.md)\n```\n');
  write('.agents/skills-hub/home/history/2026/11/过去.md', '# 历史\n\n[旧报告](missing.md)\n');
  write('project/private.md', '# 不应扫描的内部知识\n\n[内部缺失](missing-in-project.md)\n');
  const result = diagnoseHome(root);
  const broken = result.findings.filter(item => item.code === 'BROKEN_LINK');
  assert.equal(broken.length, 2); assert.deepEqual(new Set(broken.map(item => item.owner)), new Set(['home-knowledge', 'home-history']));
  assert.equal(result.checked.markdownFiles, 3); assert.ok(result.checked.externalPointers >= 1 || result.checked.localLinks >= 3);
  assert.ok(result.findings.every(item => !item.message.includes('sample.md') && !item.message.includes('missing-in-project.md')));
});

test('scan budgets expose incomplete coverage without treating unvisited documents as healthy', t => {
  const { root, write } = fixture(t); write('.agents/skills-hub/home/notes/a.md', '# A\n'); write('.agents/skills-hub/home/notes/b.md', '# B\n[断链](missing.md)\n');
  const result = diagnoseHome(root, { maxFiles: 2 });
  assert.equal(result.complete, false); assert.equal(result.checked.markdownFiles, 2); assert.ok(result.findings.some(item => item.code === 'SCAN_LIMIT')); assert.equal(result.status, 'attention');
});

test('canonical and relative alias are diagnosed without claiming actual host skill discovery', t => {
  const { root, file, write } = fixture(t); write('.agents/skills/home-route/SKILL.md', '# 已安装技能\n'); fs.mkdirSync(file('.claude/skills'), { recursive: true });
  if (!symlink(t, '../../.agents/skills/home-route', file('.claude/skills/home-route'))) return;
  const result = diagnoseHome(root, { requiredSkills: ['home-route'] }); assert.equal(result.status, 'clear-within-scope'); assert.match(result.scope, /没有.*验证 CLI 发现/);
  fs.unlinkSync(file('.claude/skills/home-route')); fs.mkdirSync(file('.claude/skills/home-route'));
  const conflict = diagnoseHome(root, { requiredSkills: ['home-route'] }); assert.ok(conflict.findings.some(item => item.code === 'SKILL_ALIAS_CONFLICT'));
});

test('linked canonical parent or SKILL file cannot masquerade as a local installed skill', t => {
  const { root, file, write } = fixture(t); const outside = file('external'); write('external/home-route/SKILL.md', '# 外部技能\n'); fs.mkdirSync(file('.agents'), { recursive: true });
  if (!symlink(t, outside, file('.agents/skills'))) return;
  const linkedParent = diagnoseHome(root, { requiredSkills: ['home-route'] }); assert.ok(linkedParent.findings.some(item => item.code === 'SKILL_PARENT_CONFLICT'));
  fs.unlinkSync(file('.agents/skills')); fs.mkdirSync(file('.agents/skills/home-route'), { recursive: true });
  if (!symlink(t, file('external/home-route/SKILL.md'), file('.agents/skills/home-route/SKILL.md'), 'file')) return;
  const linkedFile = diagnoseHome(root, { requiredSkills: ['home-route'] }); assert.ok(linkedFile.findings.some(item => item.code === 'REQUIRED_SKILL_MISSING'));
});

test('linked Home data is reported without following project contents or changing original bytes', t => {
  const { root, file, write } = fixture(t); const privateFile = write('project/private.md', '# 原件\n[不读取](missing.md)\n'); fs.mkdirSync(file('.agents/skills-hub/home/notes'), { recursive: true });
  if (!symlink(t, file('project'), file('.agents/skills-hub/home/notes/foreign'))) return;
  const result = diagnoseHome(root); assert.ok(result.findings.some(item => item.code === 'LINKED_HOME_DATA')); assert.equal(result.checked.markdownFiles, 1); assert.equal(fs.readFileSync(privateFile, 'utf8'), '# 原件\n[不读取](missing.md)\n');
});

test('existing Home data or a single installed Home skill requires the main entry without creating it', t => {
  const { root, file, write } = fixture(t, { entry: null });
  fs.mkdirSync(file('.agents/skills-hub/home'), { recursive: true });
  const emptyDomain = diagnoseHome(root);
  assert.equal(emptyDomain.status, 'issues');
  assert.ok(emptyDomain.findings.some(item => item.code === 'HOME_ENTRY_MISSING' && item.owner === '用户所选安装方法'));
  assert.deepEqual(fs.readdirSync(file('.agents/skills-hub/home')), []);
  fs.rmdirSync(file('.agents/skills-hub/home'));
  write('.agents/skills/home-route/SKILL.md', '# 已安装的单个 Home 技能\n');
  const installed = diagnoseHome(root);
  assert.ok(installed.findings.some(item => item.code === 'HOME_ENTRY_MISSING'));
  assert.equal(fs.existsSync(file('.agents/skills-hub/home')), false);
  assert.equal(fs.existsSync(file('.agents/skills/home-knowledge')), false);
});

test('unselected domains do not require Home entry and optional Home documents may remain absent', t => {
  const { root, file, write } = fixture(t, { entry: null });
  write('.agents/skills/dev-build/SKILL.md', '# 开发技能\n');
  fs.mkdirSync(file('.agents/skills/home-not-installed'), { recursive: true });
  assert.equal(diagnoseHome(root).status, 'clear-within-scope');
  write('.agents/skills-hub/home/AGENTS.md', validEntry);
  const before = fs.readFileSync(file('.agents/skills-hub/home/AGENTS.md'));
  const result = diagnoseHome(root);
  assert.equal(result.status, 'clear-within-scope');
  assert.deepEqual(result.findings, []);
  assert.deepEqual(fs.readdirSync(file('.agents/skills-hub/home')), ['AGENTS.md']);
  assert.deepEqual(fs.readFileSync(file('.agents/skills-hub/home/AGENTS.md')), before);
});

test('main entry checks readable content independently of historical installer markers', t => {
  const { root, file, write } = fixture(t);
  const start = '<!-- skills-hub:home-entry:start v1 -->';
  const end = '<!-- skills-hub:home-entry:end -->';
  for (const content of [' \n\t', `${start}\n<!-- 只有注释 -->\n${end}\n`]) {
    write('.agents/skills-hub/home/AGENTS.md', content);
    const result = diagnoseHome(root);
    assert.equal(result.status, 'issues');
    assert.ok(result.findings.some(item => item.code === 'HOME_ENTRY_EMPTY' && item.owner === 'home-knowledge'));
    assert.equal(fs.readFileSync(file('.agents/skills-hub/home/AGENTS.md'), 'utf8'), content);
  }
  for (const content of [
    `\uFEFF${validEntry.replaceAll('\n', '\r\n')}`,
    `${start}\n${validEntry}\n${end}\n`,
    `${start}\n${validEntry}`,
    `<!-- skills-hub:home-entry:start v2 -->\n${validEntry}\n${end}\n`,
  ]) {
    write('.agents/skills-hub/home/AGENTS.md', content);
    assert.equal(diagnoseHome(root).status, 'clear-within-scope');
    assert.equal(fs.readFileSync(file('.agents/skills-hub/home/AGENTS.md'), 'utf8'), content);
  }
});

test('unmarked custom entry belongs to knowledge while its relative links resolve from the entry file', t => {
  const { root, write } = fixture(t, { entry: '# 自有入口\n[现行结论](notes/current.md)\n' });
  const unmarked = diagnoseHome(root);
  assert.equal(unmarked.status, 'attention');
  assert.ok(unmarked.findings.some(item => item.code === 'BROKEN_LINK' && item.owner === 'home-knowledge'));
  write('.agents/skills-hub/home/notes/current.md', '# 已确认结论\n');
  assert.equal(diagnoseHome(root).status, 'clear-within-scope');
});

test('unreadable or nonregular main entry reports a concrete error without traversing its content', t => {
  const { root, file, write } = fixture(t);
  const entryFile = fs.realpathSync(file('.agents/skills-hub/home/AGENTS.md'));
  const before = fs.readFileSync(entryFile);
  const read = fs.readFileSync;
  let deniedReads = 0;
  const mocked = t.mock.method(fs, 'readFileSync', (filename, ...args) => {
    if (filename === entryFile) {
      deniedReads += 1;
      throw Object.assign(new Error('fixture denied'), { code: 'EACCES' });
    }
    return read(filename, ...args);
  });
  const denied = diagnoseHome(root);
  assert.equal(deniedReads, 1, 'the actual canonical entry read must receive EACCES');
  assert.equal(denied.status, 'issues'); assert.equal(denied.complete, false);
  assert.ok(denied.findings.some(item => item.code === 'HOME_ENTRY_UNREADABLE' && item.message.includes('EACCES')));
  assert.equal(denied.checked.markdownFiles, 0);
  mocked.mock.restore();
  assert.deepEqual(fs.readFileSync(entryFile), before);
  fs.unlinkSync(file('.agents/skills-hub/home/AGENTS.md'));
  write('.agents/skills-hub/home/AGENTS.md/private.md', '[不应进入](missing.md)\n');
  const directory = diagnoseHome(root);
  assert.ok(directory.findings.some(item => item.code === 'HOME_ENTRY_TYPE'));
  assert.equal(directory.checked.markdownFiles, 0);
  fs.rmSync(file('.agents/skills-hub/home/AGENTS.md'), { recursive: true });
  write('outside.md', '[不应读取](missing.md)\n');
  if (!symlink(t, file('outside.md'), file('.agents/skills-hub/home/AGENTS.md'), 'file')) return;
  const linked = diagnoseHome(root);
  assert.ok(linked.findings.some(item => item.code === 'HOME_ENTRY_TYPE'));
  assert.equal(linked.checked.markdownFiles, 0);
});
