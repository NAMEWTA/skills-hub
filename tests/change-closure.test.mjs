import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { command, temporary, write, snapshot } from './helpers.mjs';
import { checkEvidence } from '../skills/dev/dev-verify/scripts/check-evidence.mjs';

const cli = fileURLToPath(new URL('../skills/dev/dev-archive/scripts/check-closure.mjs', import.meta.url));
const source = '.agents/skills-hub/dev/changes/中文 项目';
const target = '.agents/skills-hub/dev/archive/changes/implemented/feature_中文 项目';

function fixture(t) {
  const root = temporary(t);
  const at = name => path.join(root, name);
  const run = (...args) => command(process.execPath, [cli, '--root', root, '--source', source, '--target', target, ...args]);
  return { root, at, run };
}

test('归档前后区分同名票与验收历史，不用历史替代当前报告', t => {
  const { at, run } = fixture(t);
  write(at(source + '/tasks/01.md'), '只按当前规格执行');
  write(at(source + '/history/tasks/01_history.md'), '## H001\n旧实施方向');
  write(at(source + '/history/evidences/01_history.md'), '## H001\n旧版本通过');
  assert.deepEqual(checkEvidence(at(source), { all: true }).problems, ['缺少报告：evidences/01.md']);
  write(at(source + '/evidences/01.md'), '当前版本待核实\n[前次](../history/evidences/01_history.md#h001)');
  for (const dir of [source, target]) {
    if (dir === target) {
      fs.mkdirSync(path.dirname(at(target)), { recursive: true });
      fs.renameSync(at(source), at(target));
    }
    assert.deepEqual(checkEvidence(at(dir), { all: true }), { count: 1, problems: [] });
    const ref = ['--ref', dir + '/evidences/01.md', '../history/evidences/01_history.md#h001'];
    const good = run(...ref, dir + '/history/evidences/01_history.md');
    assert.equal(good.status, 0, good.stderr);
    assert.match(run(...ref, dir + '/history/tasks/01_history.md').stderr, /错指/);
  }
});

test('closure checks real document identity across a move without changing anything', t => {
  const { root, at, run } = fixture(t);
  const name = '使用 说明.md';
  const document = write(at(source+'/a.md'), '示例 [不要读取](no-such-file)\n');
  write(at(name), 'real');
  const ref = ['--ref', source+'/a.md', '../../../../../使用%20说明.md#标题', name];
  const original = snapshot(root), mtime = fs.statSync(document).mtimeMs;
  for (let i = 0; i < 2; i++) {
    const result = run(...ref, '--ref', source+'/a.md', 'https://offline.invalid', '-');
    assert.equal(result.status, 0, result.stderr);
    assert.match(result.stdout, /不代表知识语义/);
    assert.match(result.stdout, /未联网/);
  }
  assert.deepEqual(snapshot(root), original);
  assert.equal(fs.statSync(document).mtimeMs, mtime);
  fs.mkdirSync(path.dirname(at(target)), { recursive: true });
  fs.renameSync(at(source), at(target));
  write(at('.agents/skills-hub/'+name), 'wrong');
  ref[1] = target+'/a.md';
  assert.match(run(...ref).stderr, /错指/);
  ref[2] = '../../'+ref[2];
  const after = run(...ref);
  assert.equal(after.status, 0, after.stderr);
  assert.match(after.stdout, /仅目标存在/);
  assert.equal(run('--ref', ref[1], 'missing.md', name).status, 1);
  fs.mkdirSync(at(source), { recursive: true });
  assert.match(run().stderr, /冲突/);
});

test('closure rejects missing or invalid inputs and limits outside references', t => {
  const { at, run } = fixture(t);
  assert.equal(run().status, 1);
  assert.equal(run('--ref').status, 2);
  const outside = temporary(t);
  const doc = write(at(source+'/a.md'), 'sample');
  const external = write(path.join(outside, 'original.md'), 'external');
  const ref = ['--ref', doc, external, external];
  assert.match(run(...ref).stderr, /范围/);
  const allowed = run('--allow-root', outside, ...ref);
  assert.equal(allowed.status, 0, allowed.stderr);
  write(at(target), 'file');
  assert.match(run().stderr, /不是目录/);
});

test('closure refuses redirection through an ancestor, including a missing leaf', t => {
  const { at, run } = fixture(t);
  const other = temporary(t);
  fs.mkdirSync(at(source), { recursive: true });
  fs.mkdirSync(at('.agents/skills-hub/dev/archive'));
  fs.symlinkSync(other, at('.agents/skills-hub/dev/archive/changes'), process.platform === 'win32' ? 'junction' : 'dir');
  assert.match(run('--allow-root', other).stderr, /越界|网络或设备/);
  assert.deepEqual(snapshot(other), {});
});

test('closure rejects a projected target redirected back into the source', t => {
  const { at, run } = fixture(t);
  fs.mkdirSync(at(source), { recursive: true });
  fs.symlinkSync(at(source), at('.agents/skills-hub/dev/archive'), process.platform === 'win32' ? 'junction' : 'dir');
  assert.match(run().stderr, /父目录不能是链接|网络或设备/);
});

test('closure checks intermediate redirects even when the last target is back in the project', t => {
  const { at, run } = fixture(t);
  const outside = temporary(t);
  const doc = write(at(source + '/note.md'), 'entry');
  const link = (name, target) => fs.symlinkSync(target, name, process.platform === 'win32' ? 'junction' : 'dir');
  link(path.join(outside, 'back'), at(source));
  link(at('second'), path.join(outside, 'back'));
  link(at('first'), at('second'));
  const ref = ['--ref', doc, at('first/note.md'), doc];
  assert.match(run(...ref).stderr, /越界|网络或设备/);
  assert.equal(run('--allow-root', outside, ...ref).status, 0);
});

test('closure and evidence CLIs run through a directory alias', t => {
  const project = temporary(t);
  const alias = path.join(project, 'skills');
  fs.symlinkSync(path.resolve(path.dirname(cli), '../..'), alias, process.platform === 'win32' ? 'junction' : 'dir');
  for (const tool of ['dev-archive/scripts/check-closure.mjs', 'dev-verify/scripts/check-evidence.mjs']) {
    const entry = path.join(alias, tool);
    const help = command(process.execPath, [entry, '--help']);
    assert.equal(help.status, 0, help.stderr);
    assert.match(help.stdout, /check-(closure|evidence)\.mjs/);
    assert.equal(command(process.execPath, [entry]).status, 2);
  }
});

test('closure accepts an explicitly authorized root alias without skipping nested links', t => {
  const parent = temporary(t);
  const root = temporary(t);
  const alias = path.join(parent, 'alias');
  const link = (target, name) => fs.symlinkSync(target, name, process.platform === 'win32' ? 'junction' : 'dir');
  link(root, alias);
  write(path.join(root, 'change/doc.md'), 'doc');
  link(path.join(alias, 'change'), path.join(root, 'pointer'));
  const result = command(process.execPath, [cli, '--root', alias, '--source', 'change',
    '--ref', 'change/doc.md', '../pointer/doc.md', 'change/doc.md']);
  assert.equal(result.status, 0, result.stderr);
});
