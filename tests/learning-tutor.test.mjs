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
  lesson(kind, '- 作答：5 除以 2 得 2，丢弃余数\n- 表现：整数除法 | ' + type + ' | 解题依据\n' + extra);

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
  const first = run(['start', 'exam', draft(asset('background'))]);
  run(['save', 'exam', '1', draft(turn('练习', topic + '- 待答：上月 120 件，本月 90 件，下降百分之几？'))]);
  const answerFile = run(['save', 'exam', '2', draft(asset('record'))]);
  assert.match(first, /000001-\d{4}-\d\d-\d\d-背景\.md/);
  assert.equal(fs.readFileSync(path.join(cwd, answerFile), 'utf8'), asset('record'));
  run(['save', 'exam', '3', draft(turn('练习', topic + '- 作答：经提示，分母应该选去年\n- 表现：选择基期 | 借助 | 在提示下找到比较时期'))]);
  run(['start', 'java', draft(plan)]);
  const before = snapshot(root);
  const status = run(['status', 'exam']);
  assert.match(status, /达标 0\/1.*记录数 4/);
  assert.match(status, /选择基期 \| 3 \/ 4/);
  assert.doesNotMatch(status, /待答 ·/);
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
  assert.match(reject(lesson('评估', '- 作答：余数为 1\n- 表现：其他 | 独立 | 答对')), /未定义/);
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

const turn = (kind, fields, body = '按题目中的比较关系找参照。') =>
  '# 基期的比较对象\n\n- 类型：' + kind + '\n' + fields + '\n\n## 正文\n\n' + body + '\n';
const topic = '- 知识点：比较基准\n';
const q = topic + '- 问题：为什么不能除以 100？';

test('只定背景可以等到用户发问，问题按知识点聚合，纯讲解不产生等级、到期项或考试', t => {
  const { root, run, draft } = project(t);
  run(['start', 'exam', draft(asset('background'))]);
  const status = () => run(['status', 'exam']);
  assert.match(status(), /学习背景.*记录数 1/);
  assert.doesNotMatch(status(), /达标|待综合评估|能力与复习|诊断/);
  run(['save', 'exam', '1', draft(asset('question'))]);
  const third = turn('问答', q, '20 ÷ 100 求的是增量占现期的比重。\n- 表现：比较基准 | 独立 | 助手示范');
  run(['save', 'exam', '2', draft(third)]);
  const fourth = turn('问答', '- 知识点：条件推理\n- 问题：A | B 和 [A] 有区别吗？');
  run(['save', 'exam', '3', draft(fourth)]);
  const index = path.join(root, 'exam/AGENTS.md');
  const read = fs.readFileSync(index, 'utf8');
  assert.match(read, /知识点回看[\s\S]*### 比较基准[\s\S]*基期是什么[\s\S]*为什么不能除以 100/);
  assert.match(read, /A &#124; B 和 &#91;A&#93;/);
  assert.match(status(), /尚未检验/);
  assert.match(status(), /到期复习：无/);
  assert.doesNotMatch(status(), /达标|待综合评估|能力与复习/);
  const before = snapshot(root);
  fs.unlinkSync(index);
  fs.unlinkSync(path.join(root, 'AGENTS.md'));
  run(['rebuild']);
  assert.deepEqual(snapshot(root), before);
});

test('带问题开场只存一份，插问不覆盖待答，收到原答才登记第一项表现', t => {
  const { root, run, draft } = project(t);
  const first = turn('背景', q, '备考国考。100 是今年的量，题目要与去年比较。');
  run(['start', 'exam', draft(first)]);
  assert.equal(fs.readdirSync(path.join(root, 'exam')).length, 2);
  const practice = turn('练习', topic + '- 待答：上周 120 人，本周 90 人，降幅是多少？', '自拟题，等待回答。');
  run(['save', 'exam', '1', draft(practice)]);
  run(['save', 'exam', '2', draft(turn('问答', '- 知识点：百分数\n- 问题：百分点是什么？'))]);
  const before = snapshot(root);
  const resume = run(['status', 'exam']);
  assert.match(resume, /待答[\s\S]*上周 120 人[\s\S]*000002-/);
  assert.deepEqual(snapshot(root), before);
  const answer = turn('练习', topic + '- 作答：少了 30 人，30 除以 120 是 25%\n- 能力：比较基准 | 4\n' +
    '- 表现：比较基准 | 独立 | 正确选用上周人数\n- 待答：已结束', '核算 120 × 0.75 = 90。');
  run(['save', 'exam', '3', draft(answer)]);
  const status = run(['status', 'exam']);
  assert.doesNotMatch(status, /上周 120 人/);
  assert.match(status, /比较基准 \| 未定 \/ 4.*独立/);
  assert.match(status, /达标 0\/1/);
  const teaching = turn('问答', q, '换方向时，比较对象也会改变。');
  run(['save', 'exam', '4', draft(teaching)]);
  assert.equal(run(['status', 'exam']).split('## 能力与复习')[1], status.split('## 能力与复习')[1]);
});

test('拒绝用讲解计分、假结业、无原答记表现、替换背景和空问题，拒绝后无副作用', t => {
  const { root, run, draft } = project(t);
  run(['start', 'exam', draft(asset('background'))]);
  const before = snapshot(root);
  for (const [s, error] of [
    [turn('问答', q + '\n- 表现：比较基准 | 独立 | 已讲完'), /问答/],
    [turn('问答', q + '\n- 复习：比较基准 | 2030-01-01'), /问答/],
    [turn('问答', topic), /问题/],
    [turn('练习', '- 能力：比较基准 | 4\n- 表现：比较基准 | 独立 | 给过答案'), /作答/],
    [turn('结业', '- 综合：都看完了'), /逐项达标/],
    [asset('background'), /背景/],
    [turn('练习', topic + '- 待答：已结束'), /待答/],
  ]) assert.match(run(['save', 'exam', '1', draft(s)], true), error);
  assert.deepEqual(snapshot(root), before);
  run(['save', 'exam', '1', draft(asset('plan'))]);
  assert.match(run(['status', 'exam']), /达标 0\/4/);
});

test('原有计划可继续问答，跨日成绩和结业范围不因提问而变化', () => {
  const rows = [plan, result('独立'), result('回忆'), result('独立', '结业', '- 综合：实际完成新题'),
    turn('问答', '- 知识点：浮点除法\n- 问题：5 / 2.0 呢？')].map((s, i) =>
    ({ ...parse(s), date: '2027-02-0' + (i + 1), file: i + '.md' }));
  assert.deepEqual(replay(rows).skills, replay(rows.slice(0, -1)).skills);
  assert.equal(replay(rows).passed, true);
  assert.match(summarize('java', rows, '2027-02-05').overview, /已通过[\s\S]*仅限/);
});

test('旧的计划档按原件恢复，新写入仍需作答，不能由正文示例替代', t => {
  const { root, run, draft } = project(t);
  const first = run(['start', 'java', draft(plan)]);
  const legacy = result('借助').replace(/- 作答：.*\n/, '');
  const old = path.join(root, 'java', path.basename(first).replace('000001', '000002').replace('计划', '练习'));
  write(old, legacy);
  run(['rebuild']);
  assert.match(run(['status', 'java']), /整数除法 \| 3 \/ 4/);
  const before = snapshot(root);
  assert.match(run(['save', 'java', '2', draft(legacy)], true), /实际作答/);
  assert.deepEqual(snapshot(root), before);
  run(['save', 'java', '2', draft(turn('问答', '- 知识点：整数除法\n- 问题：为什么丢弃余数？'))]);
  assert.equal(fs.readFileSync(old, 'utf8'), legacy);
});

test('追问提示时保留原题，直接要解答时仅结束对应练习，解题示范不产生复习任务', () => {
  const records = [asset('background'),
    turn('练习', topic + '- 待答：上月 80 件，本月 100 件，增幅是多少？'),
    turn('问答', topic + '- 问题：只提示一步可以吗？', '想一想，题目中把哪个月份的数量看作一整份？'),
    turn('练习', '- 知识点：百分数\n- 待答：0.25 等于百分之几？'),
    turn('问答', topic + '- 问题：第一题还是不懂，直接讲答案吧。\n- 待答：已结束', '相对上月增长 (100 − 80) ÷ 80 = 25%。'),
  ].map((s, i) => ({ ...parse(s), date: '2027-01-01', file: 'part' + i + '.md' }));
  assert.equal(replay(records.slice(0, 3)).waiting.get('比较基准').file, 'part1.md');
  const { waiting, skills, passed } = replay(records);
  assert.deepEqual([...waiting.keys()], ['百分数']);
  assert.equal(skills.size, 0);
  assert.equal(passed, false);
  assert.deepEqual(summarize('exam', records, '2027-02-01').due, []);
});
