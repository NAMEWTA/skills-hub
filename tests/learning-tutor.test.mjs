import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { createInstaller, repositoryRoot } from '../install.mjs';
import { command, isolatedGitEnvironment, snapshot, temporary, write } from './helpers.mjs';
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

test('绝对草稿路径可经项目上层别名，项目内的链接和项目外草稿仍被拒绝', t => {
  const { cwd, root, run, draft } = project(t);
  const alias = path.join(temporary(t), 'alias');
  fs.symlinkSync(path.dirname(cwd), alias, 'junction');
  const projectAlias = path.join(alias, path.basename(cwd));
  const file = draft(plan);
  const aliasDraft = path.join(projectAlias, path.relative(cwd, file));
  assert.match(run(['start', 'exam', aliasDraft]), /000001-/);
  const before = snapshot(root);
  fs.symlinkSync(path.dirname(file), path.join(cwd, 'linked'), 'junction');
  assert.match(run(['start', 'bad', path.join(projectAlias, 'linked', 'draft.md')], true), /链接/);
  const outside = write(path.join(temporary(t), 'draft.md'), plan);
  assert.match(run(['start', 'bad', outside], true), /当前项目内/);
  assert.deepEqual(snapshot(root), before);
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

const scopeBg = (extra = '') => [
  '# 订单服务学习网', '',
  '- 类型：背景',
  '- 范围项：overview | - | 顶层全景与边界取舍 | L0 | 服务解决什么问题、不做什么、核心边界在哪？',
  '- 范围项：order-flow | overview | 端到端业务流与数据流 | L1 | 一次下单如何穿过入口、领域层与落盘？',
  '- 范围项：stock-lock | order-flow | 并发与状态所有权 | L2 | 库存扣减如何避免并发超卖？',
  '- 范围项：retry-policy | overview | 失败恢复与横切规则 | L2 | 通知超时后如何补偿？',
  extra, '', '## 正文', '', '从 0 到 1 纵横学透订单服务。',
].filter(line => line !== '').join('\n').replace('## 正文', '\n## 正文\n') + '\n';

const nodeDoc = (id, depth, extra = '', body = '完整独立正文：交代设计初衷、数据流与反例边界。') =>
  '# ' + id + ' 节点说明\n\n- 节点：' + id + '\n- 深度：' + depth + (extra ? '\n' + extra : '') + '\n\n## 正文\n\n' + body + '\n';

test('纵横学习网：L0到L2渐进发布、双向反链、原件封装、确定性重建与移出范围', t => {
  const { cwd, root, run, draft } = project(t);
  const saveNode = (name, text) => write(path.join(cwd, 'temp/skills-hub/learning', skill, name + '.md'), text);

  const bgDraft = draft(scopeBg());
  const ovNode = saveNode('n-overview', nodeDoc('overview', 'L0',
    '- 边界：不包含离线对账\n- 来源：app | book | 第 1 版\n- 锚点：app | section | 第 1 章 | 总体架构'));
  run(['start', 'order', bgDraft, '--node', ovNode]);
  assert.equal(fs.existsSync(path.join(root, 'order/nodes/overview.md')), true);
  assert.match(run(['status', 'order']), /学习网 1\/4 达目标深度 · 骨架 3/);
  assert.match(run(['status', 'order']), /尚未检验/);
  assert.match(run(['map', 'order', '--check']), /校验通过.*1 份节点页/);

  // 途中插问，挂靠到尚未展开的 order-flow 节点，不产生掌握度成绩
  run(['save', 'order', '1', draft(turn('问答', '- 知识点：下单幂等\n- 问题：缺少幂等键会怎样？\n- 关联节点：order-flow', '直接返回 400。'))]);

  // 发布 L1 节点，引用早期问答原件并声明先修与对照边
  const flowNode = saveNode('n-flow', nodeDoc('order-flow', 'L1',
    '- 关联：先修 | overview | 先看清边界再走主链\n' +
    '- 关联：对照 | retry-policy | 正常链路与补偿链路互补\n' +
    '- 原件：000002'));
  const studyDraft = draft('# 研读下单主链\n\n- 类型：研读\n- 阶段：主干梳理\n\n## 正文\n\n完成 L1 下单主链追踪。\n');
  run(['save', 'order', '2', studyDraft, '--node', flowNode]);

  // 合法业务依赖回路与双向对照均应放行
  const retryNode = saveNode('n-retry', nodeDoc('retry-policy', 'L2',
    '- 关联：依赖 | order-flow | 读取下单写入的事件表\n- 关联：对照 | order-flow | 与主链路形成双向对照'));
  run(['save', 'order', '3', draft('# 研读补偿策略\n\n- 类型：研读\n\n## 正文\n\n补充异步重试机制。\n'), '--node', retryNode]);

  // 检查自动生成的双向导航与反链
  const ovText = fs.readFileSync(path.join(root, 'order/nodes/overview.md'), 'utf8');
  assert.match(ovText, /纵向子节点[\s\S]*order-flow\.md[\s\S]*retry-policy\.md/);
  assert.match(ovText, /以下节点以此为先修[\s\S]*order-flow\.md/);
  const flowText = fs.readFileSync(path.join(root, 'order/nodes/order-flow.md'), 'utf8');
  assert.match(flowText, /被以下节点依赖[\s\S]*retry-policy\.md/);
  assert.match(flowText, /引用原件[\s\S]*000002-/);
  assert.match(flowText, /挂靠记录[\s\S]*000002-/);
  assert.match(run(['status', 'order']), /学习网 3\/4 达目标深度 · 骨架 1/);

  // 删除 nodes/ 与全部索引后，rebuild 必须字节一致地完整还原
  const before = snapshot(root);
  fs.rmSync(path.join(root, 'order/nodes'), { recursive: true, force: true });
  fs.unlinkSync(path.join(root, 'order/AGENTS.md'));
  fs.unlinkSync(path.join(root, 'AGENTS.md'));
  run(['rebuild']);
  assert.deepEqual(snapshot(root), before);
  assert.match(run(['map', 'order', '--check']), /校验通过.*3 份节点页/);

  // 删除单个已发布节点页时，map --check 必须能与骨架未展开明确区分
  fs.unlinkSync(path.join(root, 'order/nodes/overview.md'));
  assert.match(run(['map', 'order', '--check'], true), /已发布节点文件缺失/);
  run(['rebuild']);

  // 手改托管节点页会被保存与重建拦住并保护现场
  fs.appendFileSync(path.join(root, 'order/nodes/overview.md'), '\n手改内容\n');
  assert.match(run(['map', 'order', '--check'], true), /手改/);
  assert.match(run(['save', 'order', '4', draft(turn('问答', q))], true), /手改/);
  fs.unlinkSync(path.join(root, 'order/nodes/overview.md'));
  run(['rebuild']);

  // 显式移出范围项会清理对应活页并保留原件历史
  const removeDraft = draft('# 收缩范围\n\n- 类型：调整\n- 移出：retry-policy | 暂不研究异步补偿\n\n## 正文\n\n本期聚焦同步下单与库存。\n');
  run(['save', 'order', '4', removeDraft]);
  assert.equal(fs.existsSync(path.join(root, 'order/nodes/retry-policy.md')), false);
  assert.match(fs.readFileSync(path.join(root, 'order/AGENTS.md'), 'utf8'), /已移出范围[\s\S]*retry-policy/);
  assert.match(run(['map', 'order', '--check']), /校验通过.*2 份节点页/);
});

test('拓扑、封装伪造、非法路径与单目标隔离保护', t => {
  const { cwd, root, run, draft } = project(t);
  const saveNode = (name, text) => write(path.join(cwd, 'temp/skills-hub/learning', skill, name + '.md'), text);

  // 多根 / 无根 / 父环 / 先修环均拒绝
  const twoRoots = '# 多根\n\n- 类型：背景\n- 范围项：a | - | 视角 | L0 | 问A\n- 范围项：b | - | 视角 | L0 | 问B\n\n## 正文\n\n测试。\n';
  assert.match(run(['start', 'bad', draft(twoRoots)], true), /恰好有一个根节点/);
  const cycleParent = '# 父环\n\n- 类型：背景\n- 范围项：r | - | 根 | L0 | 根\n- 范围项：a | b | 甲 | L1 | 甲\n- 范围项：b | a | 乙 | L1 | 乙\n\n## 正文\n\n测试。\n';
  assert.match(run(['start', 'bad', draft(cycleParent)], true), /存在环|无法从根节点到达/);

  // 正常建目标后检验先修环、正文伪造标记、非法 Git 锚点路径、越界草稿
  run(['start', 'net', draft(scopeBg())]);
  const aNode = saveNode('n-a', nodeDoc('order-flow', 'L1', '- 关联：先修 | stock-lock | 先看库存'));
  const bNode = saveNode('n-b', nodeDoc('stock-lock', 'L2', '- 关联：先修 | order-flow | 形成先修环'));
  assert.match(run(['save', 'net', '1', draft('# 研读\n\n- 类型：研读\n\n## 正文\n\n测试环。\n'), '--node', aNode, '--node', bNode], true), /先修循环/);

  const forgedDraft = draft('# 伪造\n\n- 类型：研读\n\n## 正文\n\n<!-- learning-tutor:node:start overview sha256:00 -->\n');
  assert.match(run(['save', 'net', '1', forgedDraft], true), /保留节点标记/);

  const badAnchor = saveNode('n-bad-anchor', nodeDoc('overview', 'L0',
    '- 来源：repo | git | aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa\n- 锚点：repo | file | ../outside.mjs | 越界'));
  assert.match(run(['save', 'net', '1', draft('# 研读\n\n- 类型：研读\n\n## 正文\n\n越界锚点。\n'), '--node', badAnchor], true), /相对路径|越界/);

  const outsideDraft = write(path.join(temporary(t), 'outside.md'), turn('问答', q));
  assert.match(run(['save', 'net', '1', outsideDraft], true), /当前项目内/);

  // 单目标隔离：建立第二个目标，把 net 损坏，不能阻塞 exam 的查询与保存
  run(['start', 'exam', draft(asset('background'))]);
  fs.appendFileSync(path.join(root, 'net/AGENTS.md'), '\n手改损坏\n');
  assert.match(run(['status', 'exam']), /学习背景/);
  run(['save', 'exam', '1', draft(asset('question'))]);
  assert.match(run(['status', 'exam']), /基期是什么/);
});

test('掌握度题号防重、提示拦截、泄题拦截与演进改义重测不计失误', () => {
  const basePlan = '# 并发控制\n\n- 类型：计划\n- 能力：判断并发可见性 | 4\n- 范围项：overview | - | 全景 | L0 | 并发边界\n- 验收关联：overview | 判断并发可见性\n\n## 正文\n\n学习并发扣减。\n';
  const r1 = '# 首次独立\n\n- 类型：练习\n- 题号：q-01\n- 提示：无提示\n- 作答：使用版本号校验\n- 表现：判断并发可见性 | 独立 | 正确分析并发\n\n## 正文\n\n首次答对。\n';
  const sameIdRecall = '# 同题再答\n\n- 类型：复习\n- 题号：q-01\n- 提示：无提示\n- 作答：使用版本号校验\n- 表现：判断并发可见性 | 回忆 | 隔日复述原题\n\n## 正文\n\n同题号。\n';
  const mk = (raw, date, i) => ({ ...parse(raw), date, file: String(i + 1).padStart(6, '0') + '-' + date + '.md' });

  // 同题号不能重复计为两次独立
  assert.throws(() => replay([mk(basePlan, '2028-01-01', 0), mk(r1, '2028-01-01', 1), mk(sameIdRecall, '2028-01-02', 2)]), /同一题号/);

  // 带提示不能计为独立
  const hinted = r1.replace('无提示', '提示');
  assert.throws(() => replay([mk(basePlan, '2028-01-01', 0), mk(hinted, '2028-01-01', 1)]), /受提示/);

  // 先在问答泄题结束该题号，再拿该题号计独立应被拒绝
  const ask = '# 发题\n\n- 类型：练习\n- 知识点：锁\n- 题号：q-02\n- 待答：双写会怎样？\n\n## 正文\n\n等作答。\n';
  const leak = '# 直接讲答案\n\n- 类型：问答\n- 知识点：锁\n- 题号：q-02\n- 问题：直接告诉我答案\n- 待答：已结束\n\n## 正文\n\n讲完解法。\n';
  const afterLeak = '# 拿泄题计独立\n\n- 类型：练习\n- 题号：q-02\n- 提示：无提示\n- 作答：复述刚讲的\n- 表现：判断并发可见性 | 独立 | 照背\n\n## 正文\n\n不应通过。\n';
  assert.throws(() => replay([mk(basePlan, '2028-01-01', 0), mk(ask, '2028-01-01', 1), mk(leak, '2028-01-01', 2), mk(afterLeak, '2028-01-02', 3)]), /已给提示、示范或解答/);

  // 换新题号跨日无提示回忆达 4 级
  const r2 = '# 换题跨日回忆\n\n- 类型：复习\n- 题号：q-03\n- 提示：无提示\n- 作答：新场景也成立\n- 表现：判断并发可见性 | 回忆 | 独立重建\n\n## 正文\n\n达 4 级。\n';
  const okRows = [mk(basePlan, '2028-01-01', 0), mk(r1, '2028-01-01', 1), mk(r2, '2028-01-02', 2)];
  assert.equal(replay(okRows).skills.get('判断并发可见性').level, 4);
});

test('真实隔离 Git 仓库 drift 漂移检测、依赖传播、部分核准、改义重测与非 Git 降级', t => {
  const { cwd, root, run, draft } = project(t);
  const saveNode = (name, text) => write(path.join(cwd, 'temp/skills-hub/learning', skill, name + '.md'), text);

  // 创建隔离 Git 目标仓库
  const repoDir = temporary(t, 'tutor git target ');
  const env = isolatedGitEnvironment(temporary(t, 'tutor git env '));
  const git = (...args) => {
    const res = command('git', args, { cwd: repoDir, env });
    assert.equal(res.status, 0, res.stdout + res.stderr);
    return res.stdout.trim();
  };
  git('init', '-q');
  write(path.join(repoDir, 'README.md'), '# Demo\n');
  write(path.join(repoDir, 'src/http/orders.mjs'), 'export function create() { return 1; }\n');
  write(path.join(repoDir, 'src/domain/stock.mjs'), 'export function deduct() { return true; }\n');
  write(path.join(repoDir, 'src/domain/billing.mjs'), 'export function bill() { return 0; }\n');
  git('add', '.');
  git('-c', 'user.name=Test', '-c', 'user.email=test@example.com', 'commit', '-qm', 'init');
  const c1 = git('rev-parse', 'HEAD');

  // 建立学习网与能力关联
  const initBg = [
    '# 真实仓库学习网', '',
    '- 类型：背景',
    '- 范围项：overview | - | 顶层全景 | L0 | 服务边界与主干',
    '- 范围项：order-flow | overview | 下单主链 | L1 | 下单如何穿过入口与领域层？',
    '- 范围项：stock-lock | order-flow | 库存并发 | L2 | 库存扣减如何防超卖？',
    '- 范围项：billing | overview | 计费对照 | L1 | 计费如何与下单协作？',
    '', '## 正文', '', '按提交基线学习目标仓库。',
  ].join('\n') + '\n';
  const nOverview = saveNode('ov', nodeDoc('overview', 'L0', '- 来源：app | git | ' + c1 + '\n- 锚点：app | file | README.md | 顶层定位'));
  run(['start', 'demo', draft(initBg), '--node', nOverview]);

  const nFlow = saveNode('flow', nodeDoc('order-flow', 'L1',
    '- 关联：先修 | overview | 先看定位\n- 来源：app | git | ' + c1 +
    '\n- 锚点：app | file | src/http/orders.mjs | create\n- 锚点：app | dir | src/domain | 关注新增领域模块'));
  const nStock = saveNode('stock', nodeDoc('stock-lock', 'L2',
    '- 关联：依赖 | order-flow | 下单入口调用扣减\n- 来源：app | git | ' + c1 +
    '\n- 锚点：app | file | src/domain/stock.mjs | deduct'));
  const nBilling = saveNode('bill', nodeDoc('billing', 'L1',
    '- 关联：对照 | stock-lock | 与库存扣减并排对比\n- 来源：app | git | ' + c1 +
    '\n- 锚点：app | file | src/domain/billing.mjs | bill'));
  run(['save', 'demo', '1', draft('# 研读主链与模块\n\n- 类型：研读\n\n## 正文\n\n完成三篇核心节点。\n'),
    '--node', nFlow, '--node', nStock, '--node', nBilling]);

  // 给 stock-lock 建立能力并记一次问题+待答，检验演进复核不抢占学习现场
  run(['save', 'demo', '2', draft('# 建能力计划\n\n- 类型：计划\n- 能力：判断扣减语义 | 4\n- 验收关联：stock-lock | 判断扣减语义\n\n## 正文\n\n验收库存扣减。\n')]);
  run(['save', 'demo', '3', draft('# 问答并留待答\n\n- 类型：练习\n- 知识点：库存\n- 问题：同步扣减何时可见？\n- 待答：并发两单同时扣最后一件会怎样？\n\n## 正文\n\n等待回答。\n')]);

  // 在目标仓库制造 C2：重命名 orders.mjs、修改 stock.mjs、在 src/domain 新增未认领文件、并留工作区未提交变动
  fs.mkdirSync(path.join(repoDir, 'src/api'), { recursive: true });
  git('mv', 'src/http/orders.mjs', 'src/api/orders.mjs');
  write(path.join(repoDir, 'src/domain/stock.mjs'), 'export function deduct() { return "queued"; }\n');
  write(path.join(repoDir, 'src/domain/coupon.mjs'), 'export function applyCoupon() {}\n');
  git('add', '.');
  git('-c', 'user.name=Test', '-c', 'user.email=test@example.com', 'commit', '-qm', 'evolve');
  const c2 = git('rev-parse', 'HEAD');
  write(path.join(repoDir, 'README.md'), '# Demo dirty\n');

  // 运行只读 drift
  const beforeDrift = snapshot(root);
  const drift1 = run(['drift', 'demo', '--repo', 'app=' + repoDir]);
  assert.deepEqual(snapshot(root), beforeDrift);
  assert.match(drift1, /直接命中节点[\s\S]*`order-flow`[\s\S]*`stock-lock`/);
  assert.match(drift1, /R\d+ src\/http\/orders\.mjs -> src\/api\/orders\.mjs/);
  assert.match(drift1, /联动复核候选[\s\S]*`overview`/);
  // billing 仅是「对照」边，不应被自动拉入联动候选
  const propSection = drift1.split('## 联动复核候选')[1].split('## ')[0];
  assert.doesNotMatch(propSection, /`billing`/);
  assert.match(drift1, /未认领的新增路径[\s\S]*src\/domain\/coupon\.mjs/);
  assert.match(drift1, /工作区状态提醒[\s\S]*README\.md/);

  // 演进复核 #1：order-flow 迁址 + stock-lock 标待查（不推进 stock-lock 基线）
  const rev1 = draft([
    '# 首轮演进复核', '',
    '- 类型：演进复核',
    '- 核对：order-flow | app | ' + c1 + ' | ' + c2 + ' | 迁址',
    '- 迁址：order-flow | app | src/http/orders.mjs | src/api/orders.mjs | create',
    '- 核对：stock-lock | app | ' + c1 + ' | ' + c2 + ' | 待查',
    '', '## 正文', '', '入口文件仅改路径；库存扣减待下一轮细读。',
  ].join('\n') + '\n');
  run(['save', 'demo', '4', rev1]);

  // 确认演进复核没有抢占最近提问与待答题，且 stock-lock 显示待复核
  const stAfterRev1 = run(['status', 'demo']);
  assert.match(stAfterRev1, /最近提问.*同步扣减何时可见/);
  assert.match(stAfterRev1, /待答.*并发两单同时扣最后一件/);
  assert.match(stAfterRev1, /待复核 1/);

  // 再次 drift：order-flow 已迁址核准不再直接命中，stock-lock 仍从 c1 命中
  const drift2 = run(['drift', 'demo', '--repo', 'app=' + repoDir]);
  const hitSection2 = drift2.split('## 直接命中节点')[1].split('## 联动复核候选')[0];
  assert.doesNotMatch(hitSection2, /`order-flow`/);
  assert.match(hitSection2, /`stock-lock`/);

  // 改义不附新节点稿应拒绝
  const badChange = draft('# 缺新稿改义\n\n- 类型：演进复核\n- 核对：stock-lock | app | ' + c1 + ' | ' + c2 + ' | 改义\n\n## 正文\n\n缺新稿。\n');
  assert.match(run(['save', 'demo', '5', badChange], true), /必须同次提交修订后的节点稿/);

  // 演进复核 #2：stock-lock 改义 + 提交新版节点稿 + 重测能力
  const nStockV2 = saveNode('stock-v2', nodeDoc('stock-lock', 'L2',
    '- 关联：依赖 | order-flow | 下单入口投递预占请求\n- 来源：app | git | ' + c2 +
    '\n- 锚点：app | file | src/domain/stock.mjs | deduct（异步预占）', '新版已改为异步预占队列。'));
  const rev2 = draft([
    '# 库存扣减改义修订', '',
    '- 类型：演进复核',
    '- 核对：stock-lock | app | ' + c1 + ' | ' + c2 + ' | 改义',
    '- 重测：判断扣减语义 | 同步扣减改为异步预占，旧可见性判断失效',
    '', '## 正文', '', '更新库存扣减机制说明，并标记相关能力待重测。',
  ].join('\n') + '\n');
  run(['save', 'demo', '5', rev2, '--node', nStockV2]);
  const stAfterRev2 = run(['status', 'demo']);
  assert.match(stAfterRev2, /判断扣减语义 \| 待重测/);
  assert.doesNotMatch(fs.readFileSync(path.join(root, 'demo/AGENTS.md'), 'utf8'), /错题与提示记录/);
  assert.match(run(['drift', 'demo', '--repo', 'app=' + repoDir]), /直接命中节点[\s\S]*无直接命中/);
  assert.match(run(['map', 'demo', '--check']), /校验通过.*4 份节点页/);

  // 优雅降级：缺少 --repo 且不在目标 Git 仓库中时退出码为 2 并列出不可比项
  const resMissing = command(process.execPath, ['.agents/skills/' + skill + '/scripts/journal.mjs', 'drift', 'demo'], { cwd });
  assert.equal(resMissing.status, 2, resMissing.stdout + resMissing.stderr);
  assert.match(resMissing.stdout, /无法自动比较的来源/);
});

test('对抗审查回归：未登记页保护、根索引缺失保护、无根拒绝与前导 ./ 路径', t => {
  const { cwd, root, run, draft } = project(t);
  const saveNode = (name, text) => write(path.join(cwd, 'temp/skills-hub/learning', skill, name + '.md'), text);

  // 无根拒绝
  const noRoot = '# 无根\n\n- 类型：背景\n- 范围项：a | b | 甲 | L0 | 问\n- 范围项：b | a | 乙 | L1 | 问\n\n## 正文\n\n无根。\n';
  assert.match(run(['start', 'noroot', draft(noRoot)], true), /恰好有一个根节点/);

  // 01: 复制合法摘要的未登记页面 spare.md，save 和 rebuild 都必须拒绝且绝不删除它
  const bg = '# 单根\n\n- 类型：背景\n- 范围项：r | - | 全景 | L0 | 为什么\n\n## 正文\n\n起步。\n';
  run(['start', 'first', './temp/skills-hub/learning/' + skill + '/draft.md'.replace('draft.md', path.basename(draft(bg))),
    '--node', saveNode('r', nodeDoc('r', 'L0'))]);
  const spare = path.join(root, 'first/nodes/spare.md');
  fs.copyFileSync(path.join(root, 'first/nodes/r.md'), spare);
  assert.match(run(['map', 'first', '--check'], true), /未登记/);
  assert.match(run(['save', 'first', '1', draft(turn('问答', q))], true), /未登记/);
  assert.match(run(['rebuild'], true), /未登记/);
  assert.equal(fs.existsSync(spare), true);
  fs.unlinkSync(spare);

  // 02: 存在多个目标时移走根索引 AGENTS.md，局部写入必须拒绝而不是写出残缺总览
  run(['start', 'second', draft(asset('background'))]);
  fs.unlinkSync(path.join(root, 'AGENTS.md'));
  assert.match(run(['save', 'second', '1', draft(asset('question'))], true), /学习总览索引缺失/);
  assert.match(run(['start', 'third', draft(asset('background'))], true), /学习总览索引缺失/);
  run(['rebuild']);
  assert.match(fs.readFileSync(path.join(root, 'AGENTS.md'), 'utf8'), /first\/AGENTS\.md[\s\S]*second\/AGENTS\.md/);
});

test('对抗审查回归：重测重置日期、失误保留已用题号、待答继承题号、改义约束与跨会话引用结业', () => {
  const mk = (raw, date, i) => ({ ...parse(raw), date, file: String(i + 1).padStart(6, '0') + '-' + date + '.md' });
  const planDoc = '# 并发\n\n- 类型：计划\n- 能力：判断可见性 | 4\n- 能力：判别边界 | 4\n- 范围项：r | - | 全景 | L0 | 并发边界\n- 验收关联：r | 判断可见性\n\n## 正文\n\n计划。\n';

  // 05: 同标准下失误回退后不得复用旧题号 q1
  const q1 = '# q1\n\n- 类型：练习\n- 题号：q1\n- 提示：无提示\n- 作答：用版本号\n- 表现：判断可见性 | 独立 | 正确\n\n## 正文\n\n第一次。\n';
  const q2 = '# q2\n\n- 类型：复习\n- 题号：q2\n- 提示：无提示\n- 作答：隔日重建\n- 表现：判断可见性 | 回忆 | 正确\n\n## 正文\n\n达 4。\n';
  const q3Fail = '# q3失误\n\n- 类型：复习\n- 题号：q3\n- 作答：判断错了\n- 表现：判断可见性 | 失误 | 漏条件\n\n## 正文\n\n失误。\n';
  const reuseQ1 = '# 复用q1\n\n- 类型：练习\n- 题号：q1\n- 提示：无提示\n- 作答：重写旧题\n- 表现：判断可见性 | 独立 | 旧题\n\n## 正文\n\n应拒。\n';
  assert.throws(() => replay([mk(planDoc, '2028-01-01', 0), mk(q1, '2028-01-01', 1), mk(q2, '2028-01-02', 2), mk(q3Fail, '2028-01-03', 3), mk(reuseQ1, '2028-01-04', 4)]), /同一题号/);

  // 06: 结束已有题号的待答时省略题号自动继承泄题状态，错填异号拒绝
  const askW = '# 发题\n\n- 类型：练习\n- 知识点：锁\n- 题号：w1\n- 待答：双写会怎样？\n\n## 正文\n\n等答。\n';
  const leakOmitId = '# 省略题号泄题\n\n- 类型：问答\n- 知识点：锁\n- 问题：直接告诉我答案\n- 待答：已结束\n\n## 正文\n\n直接讲完。\n';
  const answerW1 = '# 拿w1报独立\n\n- 类型：练习\n- 题号：w1\n- 提示：无提示\n- 作答：照搬\n- 表现：判断可见性 | 独立 | 复述\n\n## 正文\n\n应拒。\n';
  assert.throws(() => replay([mk(planDoc, '2028-01-01', 0), mk(askW, '2028-01-01', 1), mk(leakOmitId, '2028-01-01', 2), mk(answerW1, '2028-01-02', 3)]), /已给提示、示范或解答/);

  const wrongIdEnd = '# 异号结束\n\n- 类型：问答\n- 知识点：锁\n- 题号：w2\n- 问题：讲答案\n- 待答：已结束\n\n## 正文\n\n错号。\n';
  assert.throws(() => replay([mk(planDoc, '2028-01-01', 0), mk(askW, '2028-01-01', 1), mk(wrongIdEnd, '2028-01-01', 2)]), /题号与当前待答题不符/);

  // 14: 跨会话逐题评估后，结业通过「引用」覆盖各项而不重复计分或推迟复习日期
  const b1 = '# b1\n\n- 类型：练习\n- 题号：b1\n- 提示：无提示\n- 作答：边界正确\n- 表现：判别边界 | 独立 | 正确\n\n## 正文\n\n首测。\n';
  const b2 = '# b2\n\n- 类型：复习\n- 题号：b2\n- 提示：无提示\n- 作答：隔日正确\n- 表现：判别边界 | 回忆 | 正确\n\n## 正文\n\n达 4。\n';
  const evalA = '# 评估A\n\n- 类型：评估\n- 题号：ev-a\n- 提示：无提示\n- 作答：新场景通过\n- 表现：判断可见性 | 独立 | 通过\n\n## 正文\n\n分次评估 A。\n';
  const evalB = '# 评估B\n\n- 类型：评估\n- 题号：ev-b\n- 提示：无提示\n- 作答：新场景通过\n- 表现：判别边界 | 独立 | 通过\n\n## 正文\n\n分次评估 B。\n';
  const gradCite = '# 跨会话结业\n\n- 类型：结业\n- 引用：判断可见性 | 000006\n- 引用：判别边界 | 000007\n- 综合：独立完成并发与边界综合诊断\n\n## 正文\n\n汇总两份有效评估答卷。\n';
  const baseRows = [
    mk(planDoc, '2028-01-01', 0), mk(q1, '2028-01-01', 1), mk(b1, '2028-01-01', 2),
    mk(q2, '2028-01-02', 3), mk(b2, '2028-01-02', 4), mk(evalA, '2028-01-03', 5), mk(evalB, '2028-01-03', 6),
  ];
  const beforeGrad = replay(baseRows);
  const afterGrad = replay([...baseRows, mk(gradCite, '2028-01-04', 7)]);
  assert.equal(afterGrad.passed, true);
  assert.equal(afterGrad.skills.get('判断可见性').checks, beforeGrad.skills.get('判断可见性').checks);
  assert.equal(afterGrad.skills.get('判断可见性').due, beforeGrad.skills.get('判断可见性').due);
});

test('对抗审查回归：多来源独立待复核、换序迁址、代码跨度不转义、重测禁同日升级与不写源仓 .git/index', t => {
  const { cwd, root, run, draft } = project(t);
  const saveNode = (name, text) => write(path.join(cwd, 'temp/skills-hub/learning', skill, name + '.md'), text);

  // 04 + 07 + 08 + 09 + 12 + 13：CLI 完整验证
  const bg = '# 多来源与重测\n\n- 类型：背景\n- 范围项：r | - | 核心 | L0 | 核心设计\n- 范围项：b | r | 分支 | L1 | 辅助分支\n\n## 正文\n\n背景。\n';
  const planBind = '# 能力计划\n\n- 类型：计划\n- 能力：判断机制 | 4\n- 验收关联：r | 判断机制\n\n## 正文\n\n绑定能力。\n';
  const rV1 = saveNode('r-v1', nodeDoc('r', 'L0',
    '- 来源：s | doc | 1\n- 来源：t | doc | 1\n- 锚点：s | section | a | 甲\n- 锚点：s | section | b | 乙\n- 锚点：t | section | sec_1 | 下划线保留'));
  run(['start', 'multi', draft(bg), '--node', rV1]);
  run(['save', 'multi', '1', draft(planBind)]);
  // 12: map 输出包含锚点，节点页代码跨度不把下划线转成 &#95;
  const mapOut = run(['map', 'multi']);
  assert.match(mapOut, /锚点：.*sec_1\(下划线保留\)/);
  const rPage = fs.readFileSync(path.join(root, 'multi/nodes/r.md'), 'utf8');
  assert.match(rPage, /`sec_1`/);
  assert.doesNotMatch(rPage, /sec&#95;1/);

  // 07: 非改义不能触发重测
  const badRetest = draft('# 不变误重测\n\n- 类型：演进复核\n- 核对：r | s | 1 | 2 | 不变\n- 重测：判断机制 | 没改义却重测\n\n## 正文\n\n应拒。\n');
  assert.match(run(['save', 'multi', '2', badRetest], true), /包含「改义」/);

  // 08: 先把来源 t 标待查，再只对来源 s 改义附新稿，t 的待复核必须保留！
  run(['save', 'multi', '2', draft('# 标t待查\n\n- 类型：演进复核\n- 核对：r | t | 1 | 2 | 待查\n\n## 正文\n\nt 待核。\n')]);
  const rV2 = saveNode('r-v2', nodeDoc('r', 'L0',
    '- 来源：s | doc | 2\n- 来源：t | doc | 1\n- 锚点：s | section | a | 甲\n- 锚点：s | section | b | 乙\n- 锚点：t | section | sec_1 | 下划线保留', '更新了 s。'));
  run(['save', 'multi', '3', draft('# 仅改义s\n\n- 类型：演进复核\n- 核对：r | s | 1 | 2 | 改义\n- 重测：判断机制 | s 改义\n\n## 正文\n\ns 改义，t 仍待查。\n'), '--node', rV2]);
  assert.match(run(['status', 'multi']), /待复核 1/);
  assert.match(run(['status', 'multi']), /待重测：判断机制/);
  assert.match(run(['status', 'multi']), /到期复习：无/);

  // 09: 多条迁址按变更前快照应用（a->b 与 b->c 不互相覆盖）
  const relocDraft = draft('# 链式迁址\n\n- 类型：演进复核\n- 核对：r | s | 2 | 3 | 迁址\n- 迁址：r | s | a | b | 首\n- 迁址：r | s | b | c | 次\n\n## 正文\n\n顺序无关迁址。\n');
  run(['save', 'multi', '4', relocDraft]);
  const mapAfterReloc = run(['map', 'multi']);
  assert.match(mapAfterReloc, /s:section:b\(首\)/);
  assert.match(mapAfterReloc, /s:section:c\(次\)/);

  // 04: 重测后同日先记回忆再记独立不能升到 4 级
  run(['save', 'multi', '5', draft('# 重测后同日回忆\n\n- 类型：复习\n- 题号：rt1\n- 提示：无提示\n- 作答：新答1\n- 表现：判断机制 | 回忆 | 同日先回忆\n\n## 正文\n\n首日。\n')]);
  run(['save', 'multi', '6', draft('# 重测后同日独立\n\n- 类型：练习\n- 题号：rt2\n- 提示：无提示\n- 作答：新答2\n- 表现：判断机制 | 独立 | 同日再独立\n\n## 正文\n\n仍同日。\n')]);
  assert.match(run(['status', 'multi']), /判断机制 \| 未定 \/ 4/);

  // 13: 演进复核禁止关联节点；移出 b 后新节点禁止关联 b
  assert.match(run(['save', 'multi', '7', draft('# 复核非法关联节点\n\n- 类型：演进复核\n- 关联节点：r\n- 核对：r | s | 3 | 4 | 不变\n\n## 正文\n\n应拒。\n')], true), /关联节点不能用于/);
  run(['save', 'multi', '7', draft('# 移出b\n\n- 类型：调整\n- 移出：b | 不再涵盖\n\n## 正文\n\n移出。\n')]);
  const linkRemoved = saveNode('r-bad', nodeDoc('r', 'L0', '- 关联：先修 | b | 指向已移出\n- 来源：s | doc | 3'));
  assert.match(run(['save', 'multi', '8', draft('# 研读\n\n- 类型：研读\n\n## 正文\n\n应拒。\n'), '--node', linkRemoved], true), /已移出/);

  // 03 + 10 + 11: 真实 Git 仓库验证只读不写 .git/index、拒浮动基线/错别名、目录移出不误报新增
  const repoDir = temporary(t, 'drift strict ');
  const env = isolatedGitEnvironment(temporary(t, 'drift strict env '));
  const git = (...args) => {
    const res = command('git', args, { cwd: repoDir, env });
    assert.equal(res.status, 0, res.stdout + res.stderr);
    return res.stdout.trim();
  };
  git('init', '-q');
  write(path.join(repoDir, 'src/pay/a.mjs'), 'export const a = 1;\n');
  git('add', '.');
  git('-c', 'user.name=Test', '-c', 'user.email=test@example.com', 'commit', '-qm', 'c1');
  const c1 = git('rev-parse', 'HEAD');

  // 10: 拒绝 HEAD 浮动基线
  const badFloat = saveNode('float', nodeDoc('r', 'L0', '- 来源：app | git | HEAD\n- 锚点：app | dir | src/pay | 支付'));
  assert.match(run(['start', 'gstrict', draft('# 浮动基线\n\n- 类型：背景\n- 范围项：r | - | 支付 | L0 | 支付\n\n## 正文\n\n测。\n'), '--node', badFloat], true), /完整提交 SHA/);

  const goodPay = saveNode('pay', nodeDoc('r', 'L0', '- 来源：app | git | ' + c1 + '\n- 锚点：app | dir | src/pay | 支付'));
  run(['start', 'gstrict', draft('# 严格漂移\n\n- 类型：背景\n- 范围项：r | - | 支付 | L0 | 支付\n\n## 正文\n\n测。\n'), '--node', goodPay]);

  // 11: 将 src/pay/a.mjs 移出到 dst/moved.mjs，同时在 src/pay 新增 b.mjs
  fs.mkdirSync(path.join(repoDir, 'dst'), { recursive: true });
  git('mv', 'src/pay/a.mjs', 'dst/moved.mjs');
  write(path.join(repoDir, 'src/pay/b.mjs'), 'export const b = 2;\n');
  git('add', '.');
  git('-c', 'user.name=Test', '-c', 'user.email=test@example.com', 'commit', '-qm', 'c2');

  // 03: 回拨已跟踪文件 mtime 15 秒，验证 drift 绝不改动源仓库 .git/index 的字节与 mtime
  const trackedFile = path.join(repoDir, 'src/pay/b.mjs');
  const backTime = new Date(Date.now() - 15_000);
  fs.utimesSync(trackedFile, backTime, backTime);
  const gitIndexPath = path.join(repoDir, '.git/index');
  const idxBefore = fs.readFileSync(gitIndexPath);
  const idxMtimeBefore = fs.statSync(gitIndexPath, { bigint: true }).mtimeNs;

  const driftOut = run(['drift', 'gstrict', '--repo', 'app=' + repoDir]);
  assert.deepEqual(fs.readFileSync(gitIndexPath), idxBefore);
  assert.equal(fs.statSync(gitIndexPath, { bigint: true }).mtimeNs, idxMtimeBefore);
  assert.match(driftOut, /R\d+ src\/pay\/a\.mjs -> dst\/moved\.mjs/);
  const unclaimedSec = driftOut.split('## 目录锚点下未认领的新增路径')[1];
  assert.match(unclaimedSec, /src\/pay\/b\.mjs/);
  assert.doesNotMatch(unclaimedSec, /dst\/moved\.mjs/);

  // 10: 错别名与重复 --to 参数必须退出 1
  assert.match(run(['drift', 'gstrict', '--repo', 'app=' + repoDir, '--to', 'apps=HEAD'], true), /未知的 Git 来源别名/);
  assert.match(run(['drift', 'gstrict', '--repo', 'app=' + repoDir, '--to', 'app=HEAD', '--to', 'app=' + c1], true), /重复指定 --to/);
});
