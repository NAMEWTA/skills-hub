import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { createInstaller, repositoryRoot } from '../install.mjs';
import { command, snapshot, temporary, write } from './helpers.mjs';
import { parse, replay, summarize } from '../skills/learning/learning-tutor/scripts/progress.mjs';

const skill = 'learning-tutor';
const asset = name => fs.readFileSync(path.join(repositoryRoot, 'skills/learning', skill, 'assets', name + '.md'), 'utf8');
const lesson = (type, fields = '') => '# 变量与输出\n\n- 类型：' + type + '\n- 阶段：实验\n- 下一步：预测 5 / 2\n' +
  fields + '\n## 正文\n\n观察原始输出，保留示范。\n- 表现：模拟 | 独立 | 这行在正文中，不评分\n';
const plan = lesson('计划', '- 能力：整数除法 | 4');
const result = (type, kind = '练习', extra = '') =>
  lesson(kind, '- 表现：整数除法 | ' + type + ' | 解题依据\n' + extra);

function project(t) {
  const cwd = temporary(t, 'learning tutor ');
  const installer = createInstaller();
  const selected = installer.catalog().filter(s => s.name === skill);
  const install = () => installer.apply(selected, cwd);
  install();
  const root = path.join(cwd, '.agents/skills-hub/learning', skill);
  function run(args, failure = false) {
    const res = command(process.execPath, ['.agents/skills/' + skill + '/scripts/journal.mjs', ...args], { cwd });
    assert.equal(res.status, failure ? 1 : 0, res.stdout + res.stderr);
    return (failure ? res.stderr : res.stdout).trim();
  }
  const draft = s => write(path.join(cwd, 'temp/skills-hub/learning', skill, 'draft.md'), s);
  return { cwd, root, run, draft, install };
}

test('两个学习入口各自独立，不依赖其他领域', () => {
  const catalog = createInstaller().catalog();
  const learning = catalog.filter(s => s.domain === 'learning');
  assert.deepEqual(learning.map(s => s.name).sort(), ['learning-daily-insight', skill]);
  assert.ok(!catalog.some(s => s.domain === 'personal'));
  const foreign = catalog.filter(s => s.domain !== 'learning').map(s => s.name);
  for (const { name } of learning) {
    const files = snapshot(path.join(repositoryRoot, 'skills/learning', name));
    for (const [file, [type, data]] of Object.entries(files)) {
      if (type !== 'file' || !/\.(md|yaml)$/.test(file)) continue;
      for (const other of foreign) assert.ok(!data.toString().includes(other), file + ' 引用 ' + other);
      assert.doesNotMatch(data.toString(), /skills-hub\/(?:home|dev|system|tools|ops|offices|personal)\//);
    }
  }
});

test('单装后按模板实际建课，多目标分离，同日续学、只读、重装和双层索引恢复', t => {
  const { cwd, root, run, draft, install } = project(t);
  assert.match(run(['status']), /尚无学习目标/);
  assert.equal(fs.existsSync(root), false);
  assert.equal(fs.existsSync(path.join(cwd, '.agents/skills/learning-daily-insight')), false);
  const first = run(['start', 'exam', draft(asset('plan'))]);
  const second = run(['save', 'exam', '1', draft(asset('record'))]);
  assert.match(first, /000001-\d{4}-\d\d-\d\d-计划\.md/);
  assert.equal(fs.readFileSync(path.join(cwd, second), 'utf8'), asset('record'));
  run(['start', 'java', draft(plan)]);
  const before = snapshot(root);
  const status = run(['status', 'exam']);
  assert.match(status, /达标 0\/4.*记录数 2/);
  assert.match(status, /选择基期 \| 3 \/ 4/);
  assert.match(status, /120 件/);
  assert.doesNotMatch(status, /历次文档/);
  assert.match(fs.readFileSync(path.join(root, 'exam/AGENTS.md'), 'utf8'), /错题与提示记录[\s\S]*选择基期 · 借助/);
  assert.doesNotMatch(status, /整数除法/);
  assert.match(run(['status', 'java']), /整数除法 \| 未定/);
  assert.match(run(['status']), /exam\/AGENTS.md/);
  assert.deepEqual(snapshot(root), before);
  install();
  assert.deepEqual(snapshot(root), before);
  fs.unlinkSync(path.join(root, 'AGENTS.md'));
  fs.unlinkSync(path.join(root, 'exam/AGENTS.md'));
  run(['rebuild']);
  assert.deepEqual(snapshot(root), before);
});

test('拒绝旧计数、重复、非法输入、提前结业、手改索引和写锁，失败不覆盖原件', t => {
  const { root, run, draft } = project(t);
  run(['start', 'java', draft(plan)]);
  const before = snapshot(root);
  for (const id of ['../bad', 'aux', 'A', 'x/y', '']) assert.match(run(['start', id, draft(plan)], true), /目标ID/);
  assert.match(run(['start', 'java', draft(plan)], true), /已存在/);
  const reject = (s, count = '1') => run(['save', 'java', count, draft(s)], true);
  assert.match(reject(result('独立'), '0'), /记录数/);
  assert.match(reject(result('独立', '结业', '- 综合：新题')), /逐项达标/);
  assert.match(reject(result('读过')), /未知表现/);
  assert.match(reject(result('借助', '复习', '- 复习：整数除法 | 2031-02-29')), /日期/);
  assert.match(reject(lesson('评估', '- 表现：其他 | 独立 | 答对')), /未定义/);
  assert.match(reject('只有标题'), /正文/);
  const lock = write(path.join(root, '..', '.learning-tutor.lock'), 'busy');
  assert.match(reject(result('独立')), /EEXIST/);
  fs.unlinkSync(lock);
  assert.deepEqual(snapshot(root), before);
  fs.appendFileSync(path.join(root, 'java/AGENTS.md'), '手写笔记');
  const edited = snapshot(root);
  assert.match(reject(result('独立')), /手改/);
  assert.match(run(['rebuild'], true), /手改/);
  assert.deepEqual(snapshot(root), edited);
});

test('不跟随目标目录链接，断号不重建', t => {
  const { root, run, draft, cwd } = project(t);
  const first = run(['start', 'java', draft(plan)]);
  run(['save', 'java', '1', draft(result('借助'))]);
  const outside = temporary(t);
  fs.symlinkSync(outside, path.join(root, 'linked'), 'junction');
  assert.match(run(['rebuild'], true), /链接/);
  assert.deepEqual(fs.readdirSync(outside), []);
  fs.unlinkSync(path.join(root, 'linked'));
  fs.unlinkSync(path.join(cwd, first));
  assert.match(run(['rebuild'], true), /课次缺失/);
});

test('跨日复核、迁移、讲授、综合验收及其后失误按证据回放，复习可指定日期', () => {
  const rows = [];
  function add(date, value) {
    rows.push({ ...parse(value), date, file: 'lesson-' + rows.length + '.md' });
    return replay(rows).skills.get('整数除法');
  }
  const a = '2028-02-28', b = '2028-02-29', c = '2028-03-01';
  add(a, plan.replace('| 4', '| 5'));
  assert.equal(add(a, result('借助')).due, b);
  add(a, result('独立'));
  assert.equal(add(a, result('回忆')).level, 3);
  assert.equal(add(b, result('回忆')).level, 4);
  assert.equal(add(b, result('迁移')).level, 4);
  assert.equal(add(b, result('讲授', '练习', '- 复习：整数除法 | ' + c)).level, 5);
  assert.deepEqual(summarize('java', rows, c).due, ['整数除法']);
  assert.match(summarize('java', rows, c).content, /待综合评估/);
  add(c, result('独立', '结业', '- 综合：独立写出统计器并解释失败样例'));
  assert.equal(replay(rows).passed, true);
  assert.equal(add(c, result('失误', '复习')).level, 3);
  assert.equal(replay(rows).passed, false);
  assert.equal(add(c, result('回忆')).level, 3);
  assert.equal(add('2028-03-02', result('回忆')).level, 4);
});

test('缩短周期可调整日期和新增能力，未通过的项目不能由其他项替代', () => {
  const rows = [
    plan, result('独立'), result('回忆'), lesson('调整', '- 能力：边界处理 | 4\n- 复习：整数除法 | 2027-01-05'),
    result('独立', '结业', '- 综合：只考了除法'),
  ].map((s, i) => ({ ...parse(s), date: '2027-01-0' + (i + 1), file: 'day' + i + '.md' }));
  const summary = summarize('java', rows.slice(0, -1), '2027-01-05');
  assert.deepEqual(summary.due, ['整数除法']);
  assert.match(summary.content, /达标 1\/2/);
  assert.throws(() => replay(rows), /逐项达标/);
});
