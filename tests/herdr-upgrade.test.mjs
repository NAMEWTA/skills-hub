import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import fs from 'node:fs';
import { createInstaller } from '../install.mjs';
import { temporary, write, snapshot } from './helpers.mjs';

for (const suffix of ['herdr', 'herdr-core']) {
  test('保留定制旧包及仍有派发的主题 ' + suffix, t => {
    const project = temporary(t);
    const installer = createInstaller();
    const selected = installer.catalog().filter(x => x.name === 'tools-' + suffix);
    assert.equal(selected.length, 1);
    const manifest = write(path.join(project, '.agents/skills-hub/system', suffix, 'topic/manifest.tsv'), 'pane\ttask\tstatus\n7\ttask01.md\tactive\n');
    const before = snapshot(project);
    assert.throws(() => installer.apply(selected, project), /tools-doctor/);
    assert.deepEqual(snapshot(project), before);
    fs.unlinkSync(manifest);
    fs.rmdirSync(path.dirname(manifest));
    const old = 'system-' + suffix;
    write(path.join(project, '.agents/skills', old, 'SKILL.md'), '---\nname: ' + old + '\n---\ncustom');
    const custom = snapshot(project);
    assert.match(installer.installationInfo(installer.catalog(), [], project).summary, /已安装/);
    assert.throws(() => installer.apply(selected, project), /tools-doctor/);
    assert.deepEqual(snapshot(project), custom);
  });
}

test('失败回滚保留并发修改的已安装本体和导航', t => {
  const project = fs.realpathSync(temporary(t));
  const nav = write(path.join(project, '.agents/skills-hub/AGENTS.md'), 'original');
  const extra = path.join(project,'.agents/skills/tools-doctor/new.md');
  const installer = createInstaller({fsOps: {...fs, symlinkSync() {
    write(extra, 'concurrent');
    fs.writeFileSync(nav, 'new navigation');
    throw new Error('interrupted');
  }}});
  assert.throws(() => installer.apply(installer.catalog().filter(x => x.name === 'tools-doctor'), project), /manual recovery/);
  assert.equal(fs.readFileSync(extra, 'utf8'), 'concurrent');
  assert.equal(fs.readFileSync(nav, 'utf8'), 'new navigation');
});
