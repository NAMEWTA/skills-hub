import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createInstaller, main } from '../install.mjs';
import { command, isolatedGitEnvironment, snapshot, temporary, write } from './helpers.mjs';

function fixture(t) {
  const repository = temporary(t);
  const project = temporary(t);
  write(path.join(repository, 'package.json'), '{"version":"1.0.0"}');
  write(path.join(repository, 'skills/dev/dev-example/SKILL.md'), '---\nname: dev-example\n---\n');
  return { repository, project };
}

test('预演只规划一次，实际写入只增加锁内复查，Git 等待后回到原阶段', t => {
  const { project, repository } = fixture(t);
  const init = command('git', ['init', '-q'], { cwd: project, env: isolatedGitEnvironment(temporary(t)) });
  assert.equal(init.status, 0, init.stderr);
  const initial = snapshot(project);
  for (const preview of [true, false]) {
    const events = [], errors = [], results = [];
    const code = main(['install', '--all', ...(preview ? ['--dry-run'] : [])], {
      project, repository, stdout() {}, warn() {}, stderr: line => errors.push(line),
      onProgress: event => events.push(event), onResult: counts => results.push(counts),
    });
    assert.equal(code, 0, errors.join('\n'));
    const checks = events.filter(event => event.phase === '正在核对技能差异');
    assert.deepEqual(checks.map(event => event.done), preview ? [0, 1] : [0, 1, 0, 1]);
    assert.ok(checks.every(event => event.total === 1));
    const index = events.findIndex(event => event.phase.includes('Git'));
    assert.ok(index > 0);
    assert.deepEqual(events[index + 1], events[index - 1]);
    assert.ok(!JSON.stringify(events).includes(JSON.stringify(project)));
    assert.equal(results.length, 1);
    assert.deepEqual(results[0], { install: 1, replace: 0, unchanged: 0, skipped: results[0].skipped });
    assert.ok(results[0].skipped === 0 || (!preview && process.platform === 'win32' && results[0].skipped === 1));
    if (preview) assert.deepEqual(snapshot(project), initial);
    else assert.match(events.at(-1).phase, /清理/);
  }
});

for (const phase of ['正在切换技能', '正在核对项目版本']) {
  test('取消后恢复原文件并释放两把锁，恢复期间不再检查取消：' + phase, t => {
    const { project, repository } = fixture(t);
    write(path.join(project, '.agents/skills/dev-example/local.md'), 'keep');
    const initial = snapshot(project);
    let cancel = false, recovering = false, checksDuringRecovery = 0;
    const events = [];
    const installer = createInstaller({
      repository,
      onProgress(event) {
        events.push(event.phase);
        if (event.phase === phase) cancel = true;
        if (event.phase.includes('恢复')) recovering = true;
        if (recovering) throw new Error('observer disconnected');
      },
      cancelled() {
        if (recovering) checksDuringRecovery++;
        return cancel;
      },
    });
    assert.throws(() => installer.apply(installer.catalog(), project), /已恢复.*已取消/);
    assert.ok(recovering);
    assert.equal(checksDuringRecovery, 0);
    assert.match(events.at(-1), /清理/);
    assert.deepEqual(snapshot(project), initial);
  });
}

test('两轮计划之间出现本地技能时不替换或移动它', t => {
  const { project, repository } = fixture(t);
  const local = path.join(project, '.agents/skills/dev-example/local.md');
  const installer = createInstaller({
    repository,
    onProgress({ phase }) {
      if (phase === '正在获取安装锁') write(local, 'concurrent change');
    },
  });
  assert.throws(() => installer.apply(installer.catalog(), project), /计划发生变化/);
  assert.equal(fs.readFileSync(local, 'utf8'), 'concurrent change');
  assert.deepEqual(fs.readdirSync(path.join(project, '.agents')), ['skills']);
});

test('Windows 目录移动退避带重试信息，观察消息不泄漏路径', t => {
  const { project, repository } = fixture(t);
  const retries = [], waits = [];
  let busy = true;
  const installer = createInstaller({
    repository, platform: 'win32',
    fsOps: { ...fs, renameSync(...args) {
      if (busy) {
        busy = false;
        throw Object.assign(new Error('busy'), { code: 'EBUSY' });
      }
      return fs.renameSync(...args);
    } },
    wait: ms => waits.push(ms),
    onProgress: event => { if (event.retry) retries.push(event); },
  });
  installer.apply(installer.catalog(), project);
  assert.deepEqual(waits, [50]);
  assert.equal(retries.length, 1);
  assert.equal(retries[0].item, 'dev-example');
  assert.equal(retries[0].retry, 1);
  assert.equal(retries[0].delay, 50);
  assert.equal(retries[0].code, 'EBUSY');
});
