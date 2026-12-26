import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { command, snapshot, temporary, write } from './helpers.mjs';

const cli = fileURLToPath(new URL('../skills/dev/dev-archive/scripts/check-knowledge.mjs', import.meta.url));
const installer = fileURLToPath(new URL('../install.mjs', import.meta.url));
const notes = '.agents/skills-hub/dev/notes';
const surface = '../../../../../';

function project(t, installed = false) {
  const root = temporary(t, 'skills-hub-知识 ');
  const at = file => path.join(root, notes, file);
  const save = (file, data) => write(at(file), data);
  const script = installed ? path.join(root, '.agents/skills/dev-archive/scripts/check-knowledge.mjs') : cli;
  const run = (...args) => command(process.execPath, [script, '--root', root, ...args]);
  if (installed) {
    const install = command(process.execPath, [installer, 'install', '--skill', 'dev-archive'], { cwd: root });
    assert.equal(install.status, 0, install.stderr);
  } else save('AGENTS.md', '错误见 \x60./errors/AGENTS.md\x60，子系统见 [入口](subsystems/AGENTS.md)。');
  return { root, at, save, run };
}

test('单装检查器只读核对选定知识、普通锚点和真实代码行范围，排除示例与其他分类', t => {
  const { root, save, run } = project(t, true);
  write(path.join(root, 'tests/check.mjs'), 'throw Error("不得执行");\n// line 2\n');
  save('errors/AGENTS.md', '[信号](设备%20状态.md#重试-io) · [重复标题](<设备 状态.md#重试-io-1>)');
  save('errors/设备 状态.md', [
    '# 设备恢复', '## 重试 IO', '## 重试 IO', '<a id="manual"></a>', '[识别](#manual)',
    '[对照](#%E9%87%8D%E8%AF%95-io)', '[测试](' + surface + 'tests/check.mjs#L1-L2)',
    '~~~js', '[示例](missing.md)', '~~~', '\x60\x60\x60', '[示例](missing.md)', '\x60\x60\x60',
    '\x60[路径](missing.md)\x60', '<!--', '[注释](missing.md)', '-->',
    '[示例站](https://offline.invalid) [邮件](mailto:nobody@example.invalid)',
  ].join('\r\n'));
  save('subsystems/AGENTS.md', '[子系统](chat.md)');
  save('subsystems/chat.md', '# 聊天\n[相同文档](../errors/设备%20状态.md#重试-io)');
  save('context/other.md', '[选区外](missing.md)');
  const before = snapshot(root);
  const args = ['--scope', 'errors', '--scope', 'errors/设备 状态.md', '--scope', 'subsystems/chat.md'];
  const first = run(...args);
  assert.equal(first.status, 0, first.stderr);
  assert.match(first.stdout, /3 份文档、6 条本地链接，跳过 2 条外部链接。0 项错误，0 项待复核/);
  assert.equal(run(...args).stdout, first.stdout);
  assert.deepEqual(snapshot(root), before);
  assert.equal(run().status, 1);
});

test('失效标题、丢失的测试入口、反向及越界行号可定位，修复后同范围重查', t => {
  const { root, save, run } = project(t);
  write(path.join(root, 'src/chat.js'), 'line 1\nline 2\n');
  save('errors/AGENTS.md', '[信号](retry.md#旧标题)');
  save('errors/retry.md', [
    '# 重试', '[入口](' + surface + 'src/chat.js#L3)',
    '[行](' + surface + 'src/chat.js#L2-L1)', '[回归](' + surface + 'tests/chat.test.js)',
    '[无效](bad%zz.md)', '[歧义](' + surface + 'src/chat.js#run)',
  ].join('\n'));
  const bad = run('--scope', 'errors');
  assert.equal(bad.status, 1);
  assert.match(bad.stderr, /errors\/AGENTS.md:1 .*未找到标题锚点/);
  assert.match(bad.stderr, /retry.md:2 .*行号越界/);
  assert.match(bad.stderr, /retry.md:3 .*区间反向/);
  assert.match(bad.stderr, /retry.md:4 .*chat.test.js .*目标不存在/);
  assert.match(bad.stderr, /retry.md:5/);
  assert.match(bad.stdout, /请核对非行号锚点/);
  save('errors/AGENTS.md', '[信号](retry.md#重试)');
  save('errors/retry.md', '# 重试\n[入口](' + surface + 'src/chat.js#L2)');
  assert.equal(run('--scope', 'errors').status, 0);
});

test('同名、索引未收录和指向退役说明只提示复核，缺本层导航单列错误', t => {
  const { save, run } = project(t);
  save('subsystems/AGENTS.md', '[功能](chat.md)');
  save('subsystems/chat.md', '# 聊天');
  save('errors/AGENTS.md', '[旧约定](../../archive/notes/errors/chat.md)');
  save('errors/chat.md', '# 聊天\n[旧验证](../../archive/changes/old/evidence.md)');
  save('../archive/notes/errors/chat.md', '# 已退役\n[历史不展开](stale.md)');
  save('../archive/changes/old/evidence.md', '# 原验收');
  const result = run();
  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /标题相同/);
  assert.match(result.stdout, /索引指向退役知识/);
  assert.match(result.stdout, /本层索引未指向该主题/);
  assert.match(result.stdout, /3 项待复核/);
  save('errors/legacy/profile.md', '# 旧配置');
  const missing = run('--scope', 'errors/legacy');
  assert.equal(missing.status, 1);
  assert.match(missing.stderr, /缺少本层导航/);
  assert.match(missing.stdout, /上层索引未指向该目录/);
});

test('同一症状分开定位，迁移修链和重装保留项目入口及旧别名', t => {
  const { root, at, save, run } = project(t, true);
  const index = [
    '上传、批量导入显示失败且已有部分数据，查[分批写入](write.md#整批写入)。',
    '上传、批量导入显示失败且未收到请求，查[传输中断](network.md#连接中断)。',
  ].join('\n');
  save('errors/AGENTS.md', index);
  save('errors/write.md', '# 整批写入');
  save('errors/network.md', '# 连接中断');
  fs.renameSync(at('errors/write.md'), at('errors/transaction.md'));
  const stale = run('--scope', 'errors');
  assert.equal(stale.status, 1);
  assert.match(stale.stderr, /write.md#整批写入/);
  assert.match(stale.stdout, /transaction.md 本层索引未指向该主题/);
  save('errors/AGENTS.md', index.replace('write.md', 'transaction.md'));
  const before = snapshot(at('errors'));
  const installed = command(process.execPath, [installer, 'install', '--skill', 'dev-archive', '--replace'], { cwd: root });
  assert.equal(installed.status, 0, installed.stderr);
  assert.deepEqual(snapshot(at('errors')), before);
  const fresh = run('--scope', 'errors');
  assert.equal(fresh.status, 0, fresh.stderr);
  assert.match(fresh.stdout, /0 项错误，0 项待复核/);
});

test('拒绝越界、绝对路径、网络路径或编码变体，空参数和缺少范围单独报告', t => {
  const { root, save, run } = project(t);
  save('errors/AGENTS.md', '[主题](a.md)');
  const refs = [surface + '%2e%2e/outside.md', '/absolute.md', '%5c%5chost%5cshare', 'file:///a.md', 'C:/a.md'];
  save('errors/a.md', refs.map(url => '[外部](' + url + ')').join('\n'));
  const before = snapshot(root);
  const bad = run('--scope', 'errors');
  assert.equal(bad.status, 1);
  assert.match(bad.stdout, /5 项错误/);
  assert.match(bad.stderr, /超出项目范围/);
  assert.match(run('--scope', '../archive').stderr, /超出现役知识目录/);
  assert.equal(run('--scope', 'missing.md').status, 1);
  assert.equal(run('--scope').status, 2);
  assert.equal(run('--other', 'errors').status, 2);
  assert.deepEqual(snapshot(root), before);
});

test('链接和选区不能借祖先目录联接跳出项目，即使最终目标返回项目内', t => {
  const { root, at, save, run } = project(t);
  const other = temporary(t);
  save('errors/AGENTS.md', '[入口](a.md)');
  save('errors/a.md', '[旁路](../escape/back/errors/a.md#不可见)');
  const kind = process.platform === 'win32' ? 'junction' : 'dir';
  fs.symlinkSync(path.join(root, notes), path.join(other, 'back'), kind);
  fs.symlinkSync(other, at('escape'), kind);
  const before = snapshot(root);
  for (const args of [[], ['--scope', 'errors'], ['--scope', 'escape/back/errors/a.md']]) {
    const blocked = run(...args);
    assert.equal(blocked.status, 1);
    assert.match(blocked.stderr, /拒绝符号链接或目录联接/);
    assert.doesNotMatch(blocked.stderr, /未找到标题锚点/);
  }
  assert.deepEqual(snapshot(root), before);
});
