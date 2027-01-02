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
  const topic = '2027-01-02-example';
  const dir = path.join(root, '.agents/skills-hub/agents/dispatch', topic);
  const script = path.join(pkg, 'scripts/dispatch.mjs');
  const asset = file => fs.readFileSync(path.join(pkg, 'assets', file), 'utf8');
  const file = name => path.join(dir, name);
  const header = asset('manifest.tsv').trimEnd();
  assert.equal(header, 'dispatch_id\ttask_id\trole\tsession_id\tstatus\tresult\tpredecessor');
  assert.equal(fs.existsSync(dir), false);
  assert.equal(fs.existsSync(path.join(pkg, 'scripts/check-dispatch.mjs')), false);
  assert.equal(fs.existsSync(path.join(root, '.agents/skills-hub/tools')), false);
  assert.equal(fs.existsSync(path.join(pkg, 'assets/worker-brief.md')), false);

  const runCli = (args, { input, expectError } = {}) => {
    const result = command(process.execPath, [script, ...args], { cwd: root, input });
    assert.equal(result.status, expectError ? 1 : 0, result.stderr || result.stdout);
    if (expectError) assert.match(result.stderr, expectError);
    return result.stdout;
  };

  const makeTopic = (name = topic, extra = {}) => {
    const lines = [
      '---',
      `topic: ${name}`,
      `coordinator: ${extra.coordinator ?? '/root'}`,
      `channel: ${extra.channel ?? 'native-subagent'}`,
      `status: ${extra.status ?? 'active'}`,
    ];
    if (extra.team) lines.push(`team: ${extra.team}`);
    if (extra.origin_ref) lines.push(`origin_ref: ${extra.origin_ref}`);
    if (extra.autonomy) lines.push(`autonomy: ${extra.autonomy}`);
    if (extra.retry_budget) lines.push(`retry_budget: ${extra.retry_budget}`);
    lines.push('---', '', `# ${name} 目标`, '', '## 共同约定', '', '示例约定。', '');
    return lines.join('\n');
  };

  const makeTask = (id, opts = {}) => {
    const lines = [
      '---',
      `topic: ${opts.topic ?? topic}`,
      `dispatch_id: "${id}"`,
      `task_id: ${opts.task_id ?? ('slice-' + id)}`,
      `role: ${opts.role ?? '实施'}`,
      `session_id: ${opts.session_id ?? ('/root/w' + id)}`,
      `baseline: ${opts.baseline ?? ('v' + id)}`,
      `workspace: ${opts.workspace ?? ('work/s' + id)}`,
      `mode: ${opts.mode ?? 'write'}`,
    ];
    if (opts.predecessor) lines.push(`predecessor: "${opts.predecessor}"`);
    lines.push('---', '', `# 任务 ${id}`, '', '## 目标与输入', '', opts.body ?? '示例目标。', '');
    return lines.join('\n');
  };

  const makeReport = (id, opts = {}) => {
    const lines = [
      '---',
      `topic: ${opts.topic ?? topic}`,
      `dispatch_id: "${id}"`,
      `task_id: ${opts.task_id ?? ('slice-' + id)}`,
      `session_id: ${opts.session_id ?? ('/root/w' + id)}`,
      `baseline: ${opts.baseline ?? ('v' + id)}`,
      `result: ${opts.result ?? 'DONE'}`,
    ];
    if (opts.blocking !== undefined) lines.push(`blocking: ${opts.blocking}`);
    lines.push('---', '', `# 回告 ${id}`, '', '## 实际结果与证据', '', opts.body ?? '示例证据。', '');
    return lines.join('\n');
  };

  const verifyReadOnly = (args, expectError) => {
    const before = fs.existsSync(dir) ? snapshot(dir) : null;
    const out = runCli(args, { expectError });
    if (before) assert.deepEqual(snapshot(dir), before, '只读命令不能改写记录');
    return out;
  };

  return { root, dir, topic, file, header, runCli, verifyReadOnly, makeTopic, makeTask, makeReport, install };
}

test('同一会话连续交回十次，另开独立会话与一次性通道，混装与重装保留原件', t => {
  const { root, dir, topic, file, runCli, verifyReadOnly, makeTopic, makeTask, makeReport, install } = project(t);
  runCli(['init', topic], { input: makeTopic(topic) });
  // 重复 init 必须拒绝且不覆盖
  runCli(['init', topic], { input: makeTopic(topic), expectError: /已存在/ });
  assert.equal(verifyReadOnly(['next-id', topic]).trim(), '01');

  for (let i = 1; i <= 10; i++) {
    const id = String(i).padStart(2, '0');
    assert.equal(verifyReadOnly(['next-id', topic]).trim(), id);
    runCli(['prepare', topic], {
      input: makeTask(id, {
        task_id: 'db-' + id, session_id: '/root/db_worker', workspace: 'work/db',
        body: '正文中的列表不会被误判：\n- topic = 伪字段\n- result = FAKE',
      }),
    });
    runCli(['transition', topic, id, 'running']);
    write(file(`report${id}.md`), makeReport(id, { task_id: 'db-' + id, session_id: '/root/db_worker', result: 'DONE' }));
    runCli(['transition', topic, id, 'reported']);
    runCli(['transition', topic, id, 'accepted']);
  }
  // 11 续用原会话，12 另开独立会话，13 使用一次性通道 ephemeral:13
  runCli(['prepare', topic], { input: makeTask('11', { task_id: 'db-next', session_id: '/root/db_worker', workspace: 'work/db' }) });
  runCli(['transition', topic, '11', 'running']);
  runCli(['prepare', topic], { input: makeTask('12', { task_id: 'payment', session_id: '/root/pay_worker', workspace: 'work/pay' }) });
  runCli(['transition', topic, '12', 'running']);
  runCli(['prepare', topic], { input: makeTask('13', { task_id: 'advice', role: '顾问', session_id: 'ephemeral:13', workspace: 'work/pay', mode: 'read-only' }) });
  runCli(['transition', topic, '13', 'running']);
  // 尝试跨编号复用 ephemeral:13 必须拒绝
  runCli(['prepare', topic], {
    input: makeTask('14', { task_id: 'advice-2', role: '顾问', session_id: 'ephemeral:13', workspace: 'work/pay', mode: 'read-only' }),
    expectError: /一次性会话不可跨编号复用/,
  });
  assert.match(verifyReadOnly(['check', topic]), /13 次派遣/);
  const status = JSON.parse(verifyReadOnly(['status', topic, '--json']));
  assert.equal(status.total_occupied_incl_coordinator, 4);
  assert.equal(status.active_sessions.length, 3);

  const before = snapshot(dir);
  const old = path.join(root, '.agents/skills-hub/tools/herdr-core/historical');
  write(path.join(old, 'manifest.tsv'), 'terminal_address\ttask\tstatus\nbuild/t7\ttask01.md\tdone\n');
  write(path.join(old, 'build%2Ft7/report01.md'), '原件');
  const legacy = snapshot(old);
  install('tools-herdr-core', 'agents-dispatch');
  assert.deepEqual(snapshot(dir), before);
  assert.deepEqual(snapshot(old), legacy);
  verifyReadOnly(['check', topic]);
});

test('三重互斥：同会话、同切片、同写工作区冲突被拦，多只读共享候选目录放行', t => {
  const { topic, runCli, verifyReadOnly, makeTopic, makeTask } = project(t);
  runCli(['init', topic], { input: makeTopic(topic) });
  runCli(['prepare', topic], { input: makeTask('01', { task_id: 'api', session_id: '/root/w1', workspace: 'work/shared', mode: 'write' }) });
  runCli(['transition', topic, '01', 'running']);
  // 同会话冲突
  runCli(['prepare', topic], {
    input: makeTask('02', { task_id: 'pay', session_id: '/root/w1', workspace: 'work/other', mode: 'write' }),
    expectError: /重复在途派遣.*session/,
  });
  // 同切片冲突
  runCli(['prepare', topic], {
    input: makeTask('02', { task_id: 'api', session_id: '/root/w2', workspace: 'work/other', mode: 'write' }),
    expectError: /重复在途派遣.*task/,
  });
  // 同写工作区冲突（含不同路径分隔符规范化）
  runCli(['prepare', topic], {
    input: makeTask('02', { task_id: 'pay', session_id: '/root/w2', workspace: './work\\shared/', mode: 'write' }),
    expectError: /重复写入同一工作区/,
  });
  // 多个只读盲审共享同一目录放行
  runCli(['prepare', topic], { input: makeTask('02', { task_id: 'review-a', role: '独立复核', session_id: '/root/r1', workspace: 'candidate/v1', mode: 'read-only' }) });
  runCli(['prepare', topic], { input: makeTask('03', { task_id: 'review-b', role: '独立复核', session_id: '/root/r2', workspace: 'candidate/v1', mode: 'read-only' }) });
  verifyReadOnly(['check', topic]);
});

test('盲审发现缺陷（blocking: true）后可新开同切片复验，连续阻断触发熔断并在通过后解除', t => {
  const { root, topic, file, runCli, verifyReadOnly, makeTopic, makeTask, makeReport } = project(t);
  write(path.join(root, '.agents/skills-hub/agents/team/delivery.md'), [
    '---', 'team: delivery', 'max_agents: 5', 'autonomy: supervised', 'retry_budget: 2', '---', '',
    '# 交付团队',
  ].join('\n'));
  runCli(['init', topic], { input: makeTopic(topic, { team: 'delivery' }) });

  // 第 1 轮盲审：任务完成但发现阻断缺陷 -> accepted + blocking: true
  runCli(['prepare', topic], { input: makeTask('01', { task_id: 'blind-spec', role: '独立复核', session_id: '/root/s1', baseline: 'cand-1', workspace: 'cand/1', mode: 'read-only' }) });
  runCli(['transition', topic, '01', 'running']);
  write(file('report01.md'), makeReport('01', { task_id: 'blind-spec', session_id: '/root/s1', baseline: 'cand-1', result: 'DONE', blocking: true }));
  runCli(['transition', topic, '01', 'accepted']);

  let st = JSON.parse(verifyReadOnly(['status', topic, '--json']));
  assert.equal(st.max_agents, 5);
  assert.equal(st.available_slots, 4);
  assert.equal(st.open_blocking_gates.length, 1);
  assert.equal(st.open_blocking_gates[0].consecutive_blocks, 1);
  assert.equal(st.circuit_breaker_warnings.length, 0);

  // 第 2 轮同切片复验（predecessor: 01）：再次阻断 -> 触发 retry_budget: 2 熔断预警
  runCli(['prepare', topic], { input: makeTask('02', { task_id: 'blind-spec', role: '独立复核', session_id: '/root/s2', baseline: 'cand-2', workspace: 'cand/2', mode: 'read-only', predecessor: '01' }) });
  runCli(['transition', topic, '02', 'running']);
  write(file('report02.md'), makeReport('02', { task_id: 'blind-spec', session_id: '/root/s2', baseline: 'cand-2', result: 'DONE_WITH_CONCERNS' }));
  runCli(['transition', topic, '02', 'accepted']);

  st = JSON.parse(verifyReadOnly(['status', topic, '--json']));
  assert.equal(st.circuit_breaker_warnings.length, 1);
  assert.equal(st.circuit_breaker_warnings[0].task_id, 'blind-spec');
  assert.equal(st.circuit_breaker_warnings[0].consecutive_failures, 2);
  assert.match(verifyReadOnly(['status', topic]), /Circuit-breaker warnings \(1\)/);

  // 第 3 轮同切片复验（predecessor: 02）通过 -> 阻断与熔断均解除
  runCli(['prepare', topic], { input: makeTask('03', { task_id: 'blind-spec', role: '独立复核', session_id: '/root/s3', baseline: 'cand-3', workspace: 'cand/3', mode: 'read-only', predecessor: '02' }) });
  runCli(['transition', topic, '03', 'running']);
  write(file('report03.md'), makeReport('03', { task_id: 'blind-spec', session_id: '/root/s3', baseline: 'cand-3', result: 'DONE', blocking: false }));
  runCli(['transition', topic, '03', 'accepted']);

  st = JSON.parse(verifyReadOnly(['status', topic, '--json']));
  assert.equal(st.open_blocking_gates.length, 0);
  assert.equal(st.circuit_breaker_warnings.length, 0);
  assert.equal(st.latest_baseline, 'cand-3');
});

test('跨 active 主题去重汇总占用、closed 主题拒绝新派、拦截崩溃接管与旧格式/未知字段/迟到回执', t => {
  const { topic, file, runCli, verifyReadOnly, makeTopic, makeTask, makeReport } = project(t);
  runCli(['init', topic], { input: makeTopic(topic) });
  // 第二个同级 active 主题占用 1 个额外会话
  const sibling = '2027-01-02-sibling';
  runCli(['init', sibling], { input: makeTopic(sibling, { coordinator: '/root' }) });
  runCli(['prepare', sibling], { input: makeTask('01', { topic: sibling, task_id: 'other', session_id: '/root/sib_w1', workspace: 'work/sib' }) });
  runCli(['transition', sibling, '01', 'running']);

  runCli(['prepare', topic], { input: makeTask('01', { task_id: 'db', session_id: '/root/w1', workspace: 'work/db' }) });
  runCli(['transition', topic, '01', 'running']);
  const st = JSON.parse(verifyReadOnly(['status', topic, '--json']));
  assert.equal(st.sibling_active_topics.length, 1);
  // /root（两主题共用只计一次）+ /root/w1 + /root/sib_w1 = 3
  assert.equal(st.total_occupied_incl_coordinator, 3);

  // 前驱仍在途时禁止创建接管尝试
  runCli(['prepare', topic], {
    input: makeTask('02', { task_id: 'db', session_id: '/root/w2', workspace: 'work/db2', predecessor: '01' }),
    expectError: /前驱尝试尚未终结/,
  });

  // 崩溃中止 01 -> cancelled（无报告），02 以 predecessor: 01 接管
  runCli(['transition', topic, '01', 'cancelled']);
  // 终态不可再次迁移
  runCli(['transition', topic, '01', 'running', ], { expectError: /终态 cancelled 不可迁移/ });
  runCli(['prepare', topic], { input: makeTask('02', { task_id: 'db', session_id: '/root/w2', baseline: 'v02', workspace: 'work/db2', predecessor: '01' }) });
  runCli(['transition', topic, '02', 'running']);

  // BLOCKED 不能标 blocking: false，且不能 accepted，只能 rejected
  write(file('report02.md'), makeReport('02', { task_id: 'db', session_id: '/root/w2', baseline: 'v02', result: 'BLOCKED', blocking: false }));
  runCli(['transition', topic, '02', 'rejected'], { expectError: /不可设为 blocking: false/ });
  write(file('report02.md'), makeReport('02', { task_id: 'db', session_id: '/root/w2', baseline: 'v02', result: 'BLOCKED' }));
  runCli(['transition', topic, '02', 'accepted'], { expectError: /不可标记 accepted/ });
  runCli(['transition', topic, '02', 'rejected']);

  // 迟到旧报告身份或 baseline 不符立即报错
  const validReport02 = fs.readFileSync(file('report02.md'), 'utf8');
  for (const [key, badVal] of [['topic', 'wrong'], ['dispatch_id', '"99"'], ['task_id', 'wrong'], ['session_id', '/root/wrong'], ['baseline', 'v01']]) {
    write(file('report02.md'), validReport02.replace(new RegExp(`^${key}: .+$`, 'm'), `${key}: ${badVal}`));
    verifyReadOnly(['check', topic], new RegExp('身份或版本不符 ' + key));
  }
  write(file('report02.md'), validReport02);

  // 拒绝旧式 - key = value、多余未知字段、: null、孤立文件与越界路径
  runCli(['prepare', topic], {
    input: '# 旧格式\n\n- topic = ' + topic + '\n- dispatch_id = 03\n',
    expectError: /缺少合法的 YAML frontmatter/,
  });
  runCli(['prepare', topic], {
    input: makeTask('03').replace('mode: write', 'mode: write\ngate: true'),
    expectError: /不允许未知字段：gate/,
  });
  runCli(['prepare', topic], {
    input: makeTask('03').replace('mode: write', 'mode: write\npredecessor: null'),
    expectError: /禁止填写 null/,
  });
  write(file('report99.md'), '未登记');
  verifyReadOnly(['check', topic], /未登记文件/);
  fs.unlinkSync(file('report99.md'));
  verifyReadOnly(['check', '..'], /无效的主题目录名/);
  verifyReadOnly(['check', 'one/two'], /无效的主题目录名/);

  // 主题关闭后禁止继续 prepare
  write(file('topic.md'), makeTopic(topic, { status: 'closed' }));
  verifyReadOnly(['check', topic]);
  runCli(['prepare', topic], {
    input: makeTask('03', { task_id: 'after-close', session_id: '/root/w3', workspace: 'work/w3' }),
    expectError: /已关闭/,
  });
});
