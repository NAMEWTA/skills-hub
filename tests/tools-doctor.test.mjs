import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import test from 'node:test';
import { targets } from '../scripts/init-persistence.mjs';

const doctor = fileURLToPath(new URL('../skills/tools/tools-doctor/', import.meta.url));

test('doctor 分发的导航集合和内容与安装器完全一致', t => {
  const base = path.join(doctor, 'assets', 'navigation');
  const expected = [['', 'skills-hub', 'skills-hub'], ...targets];
  const files = fs.readdirSync(base, { recursive: true, withFileTypes: true })
    .filter(d => d.isFile()).map(d => path.relative(base, path.join(d.parentPath, d.name)).split(path.sep).join('/'));
  assert.deepEqual(files.sort(), expected.map(([, , dir]) => dir + '.md').sort());
  for (const [, template, dir] of expected) {
    assert.deepEqual(fs.readFileSync(path.join(base, dir + '.md')),
      fs.readFileSync(new URL('../scripts/persistence/' + template + '.md', import.meta.url)), '请运行 node scripts/sync-doctor.mjs');
  }
  const { inspect } = project(t);
  const result = inspect(...new Set(targets.map(([domain]) => domain)));
  assert.equal(result.status, 0, result.stderr);
  assert.deepEqual(JSON.parse(result.stdout).navigation.map(n => n.template).sort(), files.sort());
});

function project(t) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'tools-doctor-'));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  const installed = path.join(root, '.agents/skills/tools-doctor');
  fs.cpSync(doctor, installed, { recursive: true });
  function inspect(...domains) {
    return spawnSync(process.execPath, [path.join(installed, 'scripts/inspect.mjs'), root, ...domains],
      { cwd: root, encoding: 'utf8', windowsHide: true });
  }
  return { root, inspect };
}

test('独立包只读盘点已确认领域，并报告并存的旧资料和自定义 Home 指针', t => {
  const { root, inspect } = project(t);
  const home = path.join(root, '.agents/skills-hub/home/AGENTS.md');
  fs.mkdirSync(path.dirname(home), { recursive: true });
  fs.writeFileSync(home, '我的导航');
  fs.mkdirSync(path.join(root, '.agents/dev/notes'), { recursive: true });
  fs.mkdirSync(path.join(root, '.agents/skills-hub/dev'), { recursive: true });
  fs.mkdirSync(path.join(root, 'temp/dev'), { recursive: true });
  const snapshot = () => fs.readdirSync(root, { recursive: true }).sort().map(f => {
    const file = path.join(root, f);
    const stat = fs.lstatSync(file);
    return [f, stat.mtimeMs, stat.isFile() && fs.readFileSync(file)];
  });
  const before = snapshot();
  const result = inspect('tools', 'dev', 'home');
  assert.equal(result.status, 0, result.stderr);
  const entries = JSON.parse(result.stdout);
  assert.equal(entries.navigation.length, 12);
  assert.equal(entries.navigation.find(n => n.directory === 'home').state, 'user');
  assert.equal(entries.navigation.find(n => n.directory === 'dev/notes').state, 'missing');
  assert.deepEqual(entries.previous.map(n => n.path).sort(), ['.agents/dev', 'temp/dev']);
  assert.deepEqual(snapshot(), before);
  assert.equal(inspect('tools', '../escape').status, 1);
});

test('父级链接及错误类型不会被跟随或当作缺失', t => {
  const { root, inspect } = project(t);
  fs.mkdirSync(path.join(root, 'outside'));
  fs.symlinkSync(path.join(root, 'outside'), path.join(root, '.agents/skills-hub'), 'junction');
  fs.writeFileSync(path.join(root, 'temp'), 'not a directory');
  const result = inspect('tools', 'dev');
  assert.equal(result.status, 0, result.stderr);
  const entries = JSON.parse(result.stdout);
  assert.ok(entries.navigation.every(n => n.state === 'blocked'));
  assert.ok(entries.previous.some(n => n.path === 'temp/dev' && n.state === 'blocked'));
});

test('缺少随包的领域子入口，不能把未核对的项目报告成健康', t => {
  const { root, inspect } = project(t);
  fs.unlinkSync(path.join(root, '.agents/skills/tools-doctor/assets/navigation/dev/changes.md'));
  const result = inspect('dev');
  assert.equal(result.status, 1);
  assert.match(result.stderr, /dev/);
  assert.equal(inspect('tools').status, 0);
});

test('技术专项不要求领域导航，混装时仍检查开发入口', t => {
  const { inspect } = project(t);
  for (const [args, count] of [[['tech'], 1], [['dev', 'tech'], 10]]) {
    const result = inspect(...args);
    assert.equal(result.status, 0, result.stderr);
    const { navigation } = JSON.parse(result.stdout);
    assert.equal(navigation.length, count);
    assert.equal(navigation.some(n => n.directory === 'tech'), false);
  }
});
