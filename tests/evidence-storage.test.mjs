import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { repositoryRoot } from '../install.mjs';
import { checkEvidence } from '../skills/dev/dev-verify/scripts/check-evidence.mjs';
import { command, snapshot, temporary, write } from './helpers.mjs';

const checker = path.join(repositoryRoot, 'skills/dev/dev-verify/scripts/check-evidence.mjs');

test('规划不需要占位报告，只要求待验收票据的同名报告', t => {
  const change = temporary(t, 'skills-hub evidence policy ');
  write(path.join(change, 'tasks', '01-run.md'), '# 当前任务\n');
  write(path.join(change, 'tasks', '02-later.md'), '# 后续任务\n');
  const run = (...args) => {
    const before = snapshot(change);
    const result = command(process.execPath, [checker, change, ...args]);
    assert.deepEqual(snapshot(change), before);
    return result;
  };

  assert.equal(run().status, 0);
  const missing = run('01-run.md');
  assert.equal(missing.status, 1);
  assert.match(missing.stderr, /缺少报告：evidences\/01-run\.md/);

  write(path.join(change, 'evidences', '01-run.md'), '# 验收\n\n运行检查已通过。\n');
  const current = run('01-run.md');
  assert.equal(current.status, 0, current.stderr);
  assert.match(current.stdout, /1 份同名报告.*不代表通过验收/);
  assert.match(run('01-run.md', '03-typo.md').stderr, /无完全同名的任务：tasks\/03-typo\.md/);

  const incomplete = run('--all');
  assert.equal(incomplete.status, 1);
  assert.match(incomplete.stderr, /缺少报告：evidences\/02-later\.md/);
  write(path.join(change, 'evidences', '02-later.md'), '# 验收\n\n运行回归已通过。\n');
  assert.equal(run('--all').status, 0);
});

test('验收报告按实际文件名配对，同数量、不同大小写或不同名称均不通过', t => {
  const change = temporary(t, 'skills-hub evidence policy ');
  const stem = 'S2.5-reply-forward';
  write(path.join(change, 'tasks', stem + '.md'), '# 任务\n');
  write(path.join(change, 'tasks', 'notes.txt'), '非票据');
  for (const wrong of [stem.toLowerCase() + '.md', stem + '-retry.md']) {
    const file = write(path.join(change, 'evidences', wrong), '# 验收\n');
    assert.deepEqual(checkEvidence(change, { all: true }).problems, [
      `无完全同名的任务：evidences/${wrong}`,
      `缺少报告：evidences/${stem}.md`,
    ]);
    fs.unlinkSync(file);
  }
});

test('evidences 只接受同名普通 Markdown，拒绝附件、索引、目录和链接', t => {
  const change = temporary(t);
  const external = temporary(t);
  for (const name of ['01-run', '02-linked']) write(path.join(change, 'tasks', name + '.md'), '# 任务\n');
  write(path.join(change, 'evidences', '01-run.md'), '# 验收\n');
  write(path.join(change, 'evidences', 'index.md'), '# 无对应票据\n');
  write(path.join(change, 'evidences', 'tool.log'), 'original output');
  fs.mkdirSync(path.join(change, 'evidences', 'subdirectory'));
  fs.symlinkSync(external, path.join(change, 'evidences', '02-linked.md'), 'junction');
  fs.symlinkSync(external, path.join(change, 'tasks', '03-invalid.md'), 'junction');
  assert.deepEqual(checkEvidence(change), { count: 1, problems: [
    '任务必须是普通文件：tasks/03-invalid.md',
    '报告目录只允许普通 .md 文件：evidences/02-linked.md',
    '无完全同名的任务：evidences/index.md',
    '报告目录只允许普通 .md 文件：evidences/subdirectory',
    '报告目录只允许普通 .md 文件：evidences/tool.log',
  ] });
});
