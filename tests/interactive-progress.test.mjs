import test from 'node:test';
import assert from 'node:assert/strict';
import { writeFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import stringWidth from 'string-width';
import { displayProgress, installSession, statusLine } from '../scripts/install-progress.mjs';
import { interactive } from '../cli.mjs';
import { temporary } from './helpers.mjs';

test('窄屏保留计数和耗时，等待不会虚增完成量', () => {
  const step = { phase: '核对技能', item: 'tools-doctor', done: 28, total: 47 };
  for (const width of [18, 30, 80]) {
    const text = statusLine(step, 3000, 0, width);
    assert.ok(stringWidth(text) <= width);
    assert.match(text, /28\/47 3秒/);
  }
  assert.match(statusLine(step, 8000, 5000, 80), /28\/47 已等待5秒/);
  assert.match(statusLine({ phase: '正在备份', code: 'EBUSY', delay: 200, retry: 3 }, 400, 0, 80),
    /EBUSY 200毫秒后第3次重试/);
});

test('耗时由界面独立刷新，等待提示随实际进展清除，兼容模式不刷屏', t => {
  t.mock.timers.enable({ apis: ['setInterval'] });
  for (const isTTY of [true, false]) {
    const lines = [];
    let time = 0;
    const view = displayProgress('正在核对计划', { isTTY, write: line => lines.push(line) }, () => time);
    assert.match(lines[0], /核对计划/);
    view.update({ phase: '正在等待 Git' });
    for (time of [5000, 30000]) t.mock.timers.tick(100);
    assert.match(lines.at(-2), /已等待5秒/);
    assert.match(lines.at(-1), /仍在等待返回/);
    view.update({ phase: '正在验证', done: 0, total: 82 });
    assert.doesNotMatch(lines.at(-1), /等待/);
    for (let done = 1; done <= 82; done++) {
      view.update({ phase: done % 2 ? '正在切换' : '正在安装', done, total: 82 });
    }
    view.stop();
    assert.ok(lines.length <= 6);
    if (!isTTY) assert.doesNotMatch(lines.join(''), /\x1b|\r/);
  }
});

test('进度输出中断时停止重绘，保留安装事务', () => {
  let writes = 0;
  const view = displayProgress('读取计划', { isTTY: true, write() { writes++; throw new Error('EPIPE'); } });
  view.update({ phase: '核对结果' });
  view.stop();
  assert.equal(writes, 1);
});

test('执行线程同步阻塞时可接收取消，异常退出时不误报成功', async t => {
  const project = temporary(t);
  const entry = join(project, 'worker.mjs');
  writeFileSync(entry, `
    import { parentPort, workerData } from 'node:worker_threads';
    parentPort.on('message', ({ task }) => {
      if (task === 'run') process.exit(1);
      parentPort.postMessage({ progress: { phase: '正在等待文件' } });
      Atomics.wait(workerData.cancel, 0, 0, 150);
      parentPort.postMessage({ result: true });
    });
  `);
  const initial = process.listenerCount('SIGINT');
  const session = installSession(project, { write(text) {
    if (text.includes('正在等待文件')) process.emit('SIGINT');
  } }, entry);
  try {
    await assert.rejects(session.run({ task: 'catalog' }, '启动'), /已取消/);
    await assert.rejects(session.run({ task: 'run', command: ['install'] }, '执行'), /结果未确认/);
  } finally { await session.close(); }
  assert.equal(process.listenerCount('SIGINT'), initial);
});

test('直接运行交互安装只确认一次，自动显示阶段、计数和最终结果', async t => {
  const project = temporary(t);
  const lines = [];
  let confirmations = 0, summary;
  const ui = { intro() {}, note() {}, outro(text) { summary = text; }, isCancel: () => false,
    confirm: async () => { confirmations++; return true; } };
  const code = await interactive({ project, ui, choose: async () => ['dev-spec'],
    output: { isTTY: true, columns: 80, write: text => lines.push(text) } });
  assert.equal(code, 0);
  assert.equal(confirmations, 1);
  assert.match(lines.join(''), /正在核对安装计划.*正在暂存变更.*正在核对安装结果/s);
  assert.match(summary, /安装完成.*新增 1.*用时/);
  assert.ok(existsSync(join(project, '.agents/skills/dev-spec/SKILL.md')));
});
