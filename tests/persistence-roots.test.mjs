import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { persistenceIssues, check } from '../scripts/check-persistence-roots.mjs';

test('dev, system and tools records use separate domain roots', () => {
  assert.deepEqual(persistenceIssues('skills/dev/dev-spec/SKILL.md', '.agents/skills-hub/dev/changes/demo/'), []);
  assert.deepEqual(persistenceIssues('skills/system/system-clash-proxy-config/SKILL.md', '.agents/skills-hub/system/workstation/config.md'), []);
  assert.deepEqual(persistenceIssues('skills/dev/dev-spec/SKILL.md', '.agents/skills/dev-spec/SKILL.md'), []);
  assert.deepEqual(persistenceIssues('skills/tools/tools-herdr-core/SKILL.md', 'temp/skills-hub/tools/herdr-core/topic/t7/task01/'), []);
});

test('Herdr records and attachments use tools with both path separators', () => {
  for (const line of ['.agents/skills-hub/system/herdr/topic/', 'temp\\skills-hub\\system\\herdr-core\\topic', '.agents/tools/example/', 'temp/tools/log']) {
    assert.equal(persistenceIssues('file.md', line).length, 1, line);
  }
  assert.deepEqual(persistenceIssues('file.md', '.agents/skills-hub/tools/herdr-core/topic/'), []);
});

test('legacy root and nested system folder fail with line and filename', () => {
  const errors = persistenceIssues('skills/dev/dev-workflow/SKILL.md', '# Test\n.agents/wtadev/notes/a.md\n.agents/skills-hub/dev/system/laptop/inspect.md\n');
  assert.equal(errors.length, 2);
  assert.match(errors[0], /SKILL\.md:2:.*wtadev/);
  assert.match(errors[1], /SKILL\.md:3:.*\.agents\/skills-hub\/system/);
});

test('runtime templates cannot direct raw evidence to the retired system attachment directory', () => {
  const errors = persistenceIssues('skills/agents/agents-dispatch/assets/task.md', '# Task\n.agents/skills-hub/system/ignore/herdr/\n');
  assert.equal(errors.length, 1);
  assert.match(errors[0], /task\.md:2:.*temp\/skills-hub\/system\//);
});

test('scan all runtime reference documents but not immutable source archives', (t) => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'skills-hub-domain-'));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  const runtime = path.join(root, 'skills', 'system', 'system-inspect', 'references');
  fs.mkdirSync(runtime, { recursive: true });
  fs.writeFileSync(path.join(runtime, 'memory.md'), '保存在 .agents/wtadev/system/host/ 中\n');
  const originals = new Map();
  for (const tree of ['upstream', 'zh']) for (const relative of ['source.py', 'run.sh', 'types.ts', '.agents/skills/source/SKILL.md', 'AGENTS.md']) {
    const filename = path.join(root, 'materials/sample', tree, relative);
    fs.mkdirSync(path.dirname(filename), { recursive: true });
    const bytes = Buffer.from('Source mentions .agents/wtadev/ and must remain immutable\r\n');
    fs.writeFileSync(filename, bytes); originals.set(filename, bytes);
  }
  assert.equal(check(root).length, 1);
  fs.writeFileSync(path.join(runtime, 'memory.md'), '保存在 .agents/skills-hub/system/host/ 中\n');
  assert.deepEqual(check(root), []);
  for (const [filename, bytes] of originals) assert.deepEqual(fs.readFileSync(filename), bytes);
});

test('runtime resources reject old literal, Windows and split roots', () => {
  for (const line of ['.agents/home/repos.json', 'temp/dev/log', '.agents\\system\\host', "path.join(root, '.agents', 'ops')"]) {
    assert.equal(persistenceIssues('file.mjs', line).length, 1, line);
  }
});

test('技术专项只能按安装名引用，不能派生独立的持久化目录', () => {
  for (const line of ['.agents/tech/log', '.agents/skills-hub/tech/notes', 'temp/skills-hub/tech/log', 'temp\\tech\\logs']) {
    assert.equal(persistenceIssues('file.md', line).length, 1, line);
  }
  assert.deepEqual(persistenceIssues('file.md', '.agents/skills/tech-ios/SKILL.md'), []);
});

test('领域之间可交接技能名与结果，不能指定对方的记录或附件路径', () => {
  const example = 'skills/tools/tools-playbook/assets/examples/development.md';
  assert.deepEqual(persistenceIssues(example, '按需调用 dev-verify，接收验证结果。'), []);
  for (const line of [
    '.agents/skills-hub/dev/changes/active', 'temp\\skills-hub\\ops\\runs',
    "path.join(root, '.agents', 'skills-hub', 'dev', 'notes')", '../../system/logs',
    '.agents/skills-hub/tools/playbooks/ 和 temp/skills-hub/home/report',
  ]) {
    const issues = persistenceIssues(example, '# Example\n' + line);
    assert.equal(issues.length, 1, line);
    assert.match(issues[0], /development\.md:2: tools 不得引用/);
  }
  assert.deepEqual(persistenceIssues('skills/dev/dev-workflow/SKILL.md', 'temp/skills-hub/dev/test + ../dev/notes'), []);
});

test('按受管导航落点检查所属领域，普通工具和保护脚本不能借此跨域', () => {
  const content = '.agents/skills-hub/dev/changes/';
  const doctor = 'skills/tools/tools-doctor/';
  assert.deepEqual(persistenceIssues(doctor + 'assets/navigation/dev/changes.md', content), []);
  for (const file of ['assets/navigation/system.md', 'references/home.md', 'scripts/paths.mjs', 'scripts/home.mjs']) {
    assert.equal(persistenceIssues(doctor + file, content).length, 1, file);
  }
  assert.equal(persistenceIssues('skills/home/home-setup/scripts/git.mjs', "read('.agents/skills-hub/ops/runs')").length, 1);
});

test('agents 与其他领域双向隔离，包含分段路径、反斜线和临时资料', () => {
  for (const domain of ['dev','home','tools']) {
    for (const [from,to] of [[domain,'agents'],['agents',domain]]) {
      const file='skills/'+from+'/sample/SKILL.md';
      for (const sample of ['.agents/skills-hub/'+to+'/team/a.md','temp\\skills-hub\\'+to+'\\x',
        "join('.agents','skills-hub','"+to+"','team')",'../../'+to+'/team']) {
        assert.equal(persistenceIssues(file,sample).length,1,sample);
      }
    }
  }
  assert.deepEqual(persistenceIssues('skills/agents/demo/SKILL.md','.agents/skills-hub/agents/team/'),[]);
  for (const root of ['.agents/skills-hub/agents/dispatch/demo/', 'temp/skills-hub/agents/demo/task01/']) {
    assert.deepEqual(persistenceIssues('skills/agents/agents-dispatch/references/persistence.md', root), []);
    assert.equal(persistenceIssues('skills/tools/tools-herdr-core/SKILL.md', root).length, 1);
  }
});
