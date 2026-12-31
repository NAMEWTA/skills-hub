import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createInstaller } from '../install.mjs';
import { temporary, write, snapshot, command } from './helpers.mjs';

function project(t) {
  const root = temporary(t, 'dispatch fixture ');
  const installer = createInstaller();
  function install(...names) {
    const selected = installer.catalog().filter(skill => names.includes(skill.name));
    assert.equal(selected.length, names.length);
    installer.apply(selected, root);
  }
  install('agents-dispatch');
  const pkg = path.join(root, '.agents/skills/agents-dispatch');
  const topic = '2026-12-31-example';
  const dir = path.join(root, '.agents/skills-hub/agents/dispatch', topic);
  const asset = file => fs.readFileSync(path.join(pkg, 'assets', file), 'utf8');
  const file = name => path.join(dir, name);
  const header = asset('manifest.tsv').trimEnd();
  assert.equal(header, 'dispatch_id\ttask_id\tworker_id\tsession_ref\trole\tstatus');
  assert.equal(fs.existsSync(dir), false);
  assert.equal(fs.existsSync(path.join(root, '.agents/skills-hub/tools')), false);
  assert.equal(fs.existsSync(path.join(pkg, 'assets/worker-brief.md')), false);
  const manifest = rows => write(file('manifest.tsv'), [header, ...rows.map(row => row.join('\t'))].join('\r\n') + '\r\n');
  const fill = (name, values) => asset(name)
    .replace(/^- ([a-z_]+) = .+$/gm, (_, key) => '- ' + key + ' = ' + values[key])
    .replace(/〈[^〉]*〉/g, '示例');
  write(file('topic.md'), fill('topic.md', {}));
  const add = (number, session, status, task = 'db-' + number, result = 'DONE') => {
    const id = String(number).padStart(2, '0');
    const fields = { topic, dispatch_id: id, task_id: task, worker_id: 'W' + session,
      session_ref: 'S' + session, role: '实施', baseline: 'v' + number, result };
    write(file('task' + id + '.md'), fill('task.md', fields));
    if (result) write(file('report' + id + '.md'), fill('report.md', fields));
    return [id, task, fields.worker_id, fields.session_ref, fields.role, status];
  };
  const verify = (error, name = topic) => {
    const before = snapshot(dir);
    const run = command(process.execPath, [path.join(pkg, 'scripts/check-dispatch.mjs'), name], { cwd: root });
    assert.equal(run.status, error ? 1 : 0, run.stderr || run.stdout);
    if (error) assert.match(run.stderr, error);
    assert.deepEqual(snapshot(dir), before, '核对不能改写记录');
    return run.stdout;
  };
  return { root, dir, file, manifest, add, verify, install };
}

test('同一会话连续交回十次，另开独立会话。混装与重装保留两域原件', t => {
  const { root, dir, add, manifest, verify, install } = project(t);
  const rows = Array.from({length: 10}, (_, i) => add(i + 1, 1, 'accepted'));
  rows.push(add(11, 1, 'running', 'db-next', null), add(12, 2, 'running', 'payment', null));
  manifest(rows);
  assert.match(verify(), /12 次派遣/);
  const before = snapshot(dir);
  const old = path.join(root, '.agents/skills-hub/tools/herdr-core/historical');
  write(path.join(old, 'manifest.tsv'), 'terminal_address\ttask\tstatus\nbuild/t7\ttask01.md\tdone\n');
  write(path.join(old, 'build%2Ft7/report01.md'), '原件');
  const legacy = snapshot(old);
  install('tools-herdr-core', 'agents-dispatch');
  assert.deepEqual(snapshot(dir), before);
  assert.deepEqual(snapshot(old), legacy);
  verify();
});

test('同一会话不可同时承接两项，同一切片不能在不同会话重复派发', t => {
  const { add, manifest, verify } = project(t);
  const one = add(1, 1, 'dispatched', 'db', null);
  manifest([one, add(2, 1, 'prepared', 'pay', null)]);
  verify(/重复在途派遣.*session/);
  manifest([one, add(2, 2, 'running', 'db', null)]);
  verify(/重复在途派遣.*task/);
  manifest([one, add(2, 2, 'running', 'search', null)]);
  verify();
});

test('同一工作项换人接管后，迟到旧报告不能冒充新尝试，返工可留在同一会话', t => {
  const { file, add, manifest, verify } = project(t);
  const old = add(1, 1, 'superseded', 'db', 'NEEDS_CONTEXT');
  const current = add(2, 2, 'reported', 'db', 'DONE_WITH_CONCERNS');
  manifest([old, current]);
  verify();
  const report = file('report02.md');
  const body = fs.readFileSync(report, 'utf8');
  write(report, fs.readFileSync(file('report01.md'), 'utf8'));
  verify(/身份或版本不符 dispatch_id/);
  for (const key of ['topic', 'session_ref', 'worker_id', 'baseline', 'task_id']) {
    write(report, body.replace(key + ' = ', key + ' = wrong-'));
    verify(new RegExp('身份或版本不符 ' + key));
  }
  write(report, body);
  current[5] = 'superseded';
  manifest([old, current, add(3, 2, 'accepted', 'db')]);
  verify();
});

test('拒绝缺失或阻塞的已接受报告、错误字段、孤立报告、重复编号及越界路径', t => {
  const { file, manifest, add, verify } = project(t);
  const first = add(1, 1, 'accepted', 'api', null);
  manifest([first]);
  verify(/缺少普通文件 report01/);
  for (const result of ['BLOCKED', 'NEEDS_CONTEXT']) {
    add(1, 1, 'accepted', 'api', result);
    verify(/不能接受/);
  }
  add(1, 1, 'accepted', 'api');
  manifest([first, first]);
  verify(/递增且不重复/);
  manifest([[...first, 'extra']]);
  verify(/清单行无效/);
  manifest([first]);
  write(file('report99.md'), '未派遣');
  verify(/未登记文件/);
  verify(/有效的主题目录名/, '..');
  verify(/有效的主题目录名/, 'one/two');
});
