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
  const errors = persistenceIssues('skills/tools/tools-herdr-core/assets/task.md', '# Task\n.agents/skills-hub/system/ignore/herdr/\n');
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
