import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { createInstaller, repositoryRoot } from '../install.mjs';
import { command, snapshot, temporary, write } from './helpers.mjs';

const skill = 'learning-daily-insight';
const script = '.agents/skills/' + skill + '/scripts/articles.mjs';
const text = file => fs.readFileSync(file, 'utf8');
const source = '[抽样示例](https://example.org/intervals)';
const quiz = [
  '## 理解自测', '',
  '1. 发车间隔交替为 2 和 8 分钟。在一轮中均匀随机选一时刻，落在长间隔的概率是多少？',
  '2. 改为从两个间隔中等概率抽一个，抽到长间隔的概率是多少？',
  '3. 两项任务各执行一次，分别耗时 3 秒和 6 秒。均匀随机观察一个忙碌时刻，看到后者的概率是多少？',
].join('\n');
const article = title => '# ' + title + '\n\n随机到站更容易碰到长间隔，见' + source + '。\n\n' + quiz + '\n\n---\n\n' +
  '- 学科：概率论 | 交通\n- 核心概念：按时长加权\n- 后续方向：监控采样的偏差\n';
const qaDoc = (title, body = '按对应原文 [article.md](./article.md) 拆解具体原因。') =>
  '# ' + title + '\n\n' + body + '\n';

function project(t, doctor = false) {
  const cwd = temporary(t, 'learning-test-');
  const installer = createInstaller();
  const selected = installer.catalog().filter(s => s.name === skill || (doctor && s.name === 'tools-doctor'));
  const install = () => installer.apply(selected, cwd);
  install();
  const root = path.join(cwd, '.agents/skills-hub/learning', skill);
  const draft = title => write(path.join(cwd, 'temp/skills-hub/learning', skill, 'draft.md'), article(title));
  const qaDraft = (title, name = 'qa-draft.md', body) =>
    write(path.join(cwd, 'temp/skills-hub/learning', skill, name), qaDoc(title, body));
  const run = (args, { fail = false, env } = {}) => {
    const result = command(process.execPath, [script, ...args], { cwd, env });
    assert.equal(result.status, fail ? 1 : 0, result.stdout + result.stderr);
    return (fail ? result.stderr : result.stdout).trim();
  };
  return { cwd, install, root, draft, qaDraft, run, index: path.join(root, 'AGENTS.md') };
}

test('只读首次调用，同日复用，明确加写，清理文件名且保留原题和可用链接', t => {
  const { cwd, root, draft, run, index } = project(t);
  const original = snapshot(cwd);
  const installed = path.join(cwd, '.agents/skills');
  const packages = snapshot(installed);
  const date = run(['today']);
  assert.match(date, /^\d{4}-\d\d-\d\d$/);
  assert.deepEqual(snapshot(cwd), original);
  const title = '等车: "两站" / [A] | B? #1*\\<>.';
  const first = run(['save', draft(title)]);
  assert.equal(first, '.agents/skills-hub/learning/' + skill + '/' + date + '-等车-两站-A-B-1/article.md');
  assert.equal(text(path.join(cwd, first)), article(title));
  assert.match(text(index), /\| 无 \| 已生成，待反馈 \|/);
  assert.match(text(index), /概率论 &#124; 交通/);
  const before = snapshot(root);
  const second = draft('为什么总能看到长任务');
  assert.equal(run(['save', second]), '沿用 ' + first);
  assert.deepEqual(snapshot(root), before);
  const extra = run(['save', second, '--extra']);
  assert.notEqual(extra, first);
  assert.ok(run(['today']).includes(extra));
  const after = snapshot(root);
  assert.match(run(['save', second, '--extra'], { fail: true }), /主题目录已存在/);
  assert.deepEqual(snapshot(root), after);
  const targets = Array.from(text(index).matchAll(/\]\((\.\/.+?\/article\.md)\)/g), m => path.resolve(root, m[1]));
  assert.deepEqual(targets.sort(), [first, extra].map(f => path.join(cwd, f)).sort());
  assert.deepEqual(snapshot(installed), packages);
});

test('新稿在写入前检查正文来源和文末三题，题外的反问和编号不充数', t => {
  const { cwd, root, draft, run } = project(t);
  const file = draft('间隔');
  const valid = text(file).replace('随机到站', '1. 先猜结果。\n2. 什么会改变？\n3. 如何观察？\n\n随机到站');
  for (const invalid of [
    valid.replace(quiz, '你有什么感想？'),
    valid.replace(/3\. 两项任务.+/u, ''),
    valid.replace('2. 改为', '1. 改为'),
    valid.replace(/2\. 改为.+/u, '2. '),
    valid.replace(quiz, quiz + '\n4. 还能想到什么？'),
  ]) {
    fs.writeFileSync(file, invalid);
    assert.match(run(['save', file], { fail: true }), /理解自测/u);
    assert.equal(fs.existsSync(root), false);
  }
  fs.writeFileSync(file, valid.replaceAll('\n', '\r\n'));
  const saved = run(['save', file]);
  assert.equal(text(path.join(cwd, saved)), text(file));
  const before = snapshot(root);
  const extra = draft('另一个主题');
  fs.writeFileSync(extra, text(extra).replace(source, '!' + source).replace('1. 发车', '1. ' + source + '发车'));
  assert.match(run(['save', extra, '--extra'], { fail: true }), /来源链接/u);
  assert.deepEqual(snapshot(root), before);
});

test('以进程本地日历为准，跨日可以正常新增', t => {
  const { root, draft, run, index } = project(t);
  const dates = new Set();
  for (const TZ of ['Etc/GMT+12', 'Pacific/Kiritimati']) {
    const env = { ...process.env, TZ };
    const date = new Intl.DateTimeFormat('sv-SE', { timeZone: TZ }).format(new Date());
    dates.add(date);
    assert.equal(run(['today'], { env }), date);
    run(['save', draft('换一个观察时刻')], { env });
    assert.ok(fs.existsSync(path.join(root, date + '-换一个观察时刻/article.md')));
    assert.ok(text(index).includes(date));
  }
  assert.equal(dates.size, 2);
});

test('追问顺序落盘并直链索引，反馈追加并保留手写区，缺失索引可完整重建', t => {
  const { cwd, root, draft, qaDraft, run, index } = project(t);
  const file = run(['save', draft('抽样时机')]);
  const folder = path.basename(path.dirname(file));
  const notes = text(index).replace('已有知识与兴趣', '已有知识与兴趣，喜欢公交案例').replaceAll('\n', '\r\n');
  fs.writeFileSync(index, notes + '\r\n手写补充\r\n');
  const q1Title = '为什么 [按时刻] | 抽样会偏长?';
  const q1 = run(['qa', folder, qaDraft(q1Title, 'qa1.md')]);
  assert.equal(q1, '.agents/skills-hub/learning/' + skill + '/' + folder + '/qa-01-为什么-按时刻-抽样会偏长.md');
  assert.equal(text(path.join(cwd, q1)), qaDoc(q1Title));
  const q2 = run(['qa', folder, qaDraft('按事件抽样怎么做', 'qa2.md')]);
  assert.equal(q2, '.agents/skills-hub/learning/' + skill + '/' + folder + '/qa-02-按事件抽样怎么做.md');
  run(['feedback', folder, '不理解 | 分母 [疑问]']);
  assert.match(text(index), /不理解 &#124; 分母 &#91;疑问&#93;/);
  run(['feedback', folder, '能自己解释等车的例子']);
  const saved = text(index);
  assert.ok(saved.includes('喜欢公交案例') && saved.endsWith('手写补充\r\n'));
  assert.ok(saved.includes('[1. 为什么 &#91;按时刻&#93; &#124; 抽样会偏长?]'));
  assert.ok(saved.includes('./' + folder + '/qa-01-为什么-按时刻-抽样会偏长.md'));
  assert.ok(saved.includes('[2. 按事件抽样怎么做](./' + folder + '/qa-02-按事件抽样怎么做.md)'));
  assert.ok(saved.includes('能自己解释等车的例子') && saved.includes('./' + folder + '/feedback.md'));
  const history = text(path.join(root, folder, 'feedback.md'));
  assert.ok(history.includes('不理解 | 分母 [疑问]') && history.includes('能自己解释等车的例子'));
  assert.equal(text(path.join(cwd, file)), article('抽样时机'));
  const orphan = run(['save', draft('监控抽样'), '--extra']);
  fs.writeFileSync(index, saved);
  assert.match(run(['today']), /rebuild/);
  run(['rebuild']);
  assert.ok(text(index).includes(path.basename(path.dirname(orphan))) && text(index).includes('手写补充'));
  const manualQa = path.join(root, folder, 'qa-03-手工补录追问.md');
  fs.writeFileSync(manualQa, qaDoc('手工补录追问'));
  assert.match(run(['today']), /rebuild/);
  fs.unlinkSync(index);
  run(['rebuild']);
  const rebuilt = text(index);
  assert.ok(rebuilt.includes('能自己解释等车的例子') && rebuilt.includes('监控抽样'));
  assert.ok(rebuilt.includes('./' + folder + '/qa-01-为什么-按时刻-抽样会偏长.md'));
  assert.ok(rebuilt.includes('./' + folder + '/qa-02-按事件抽样怎么做.md'));
  assert.ok(rebuilt.includes('./' + folder + '/qa-03-手工补录追问.md'));
  const before = snapshot(root);
  run(['rebuild']);
  assert.deepEqual(snapshot(root), before);
});

test('拒绝无完整正文的草稿与追问、越界操作、索引手改冲突和链接', t => {
  const { cwd, run, draft, qaDraft, root, index } = project(t);
  const file = draft('缺正文');
  fs.writeFileSync(file, '# 只有标题');
  assert.match(run(['save', file], { fail: true }), /正文/);
  assert.equal(fs.existsSync(index), false);
  const saved = run(['save', draft('测试样本')]);
  const folder = path.basename(path.dirname(saved));
  const badQa = qaDraft('空追问', 'bad-qa.md', '');
  fs.writeFileSync(badQa, '# 只有追问标题\n');
  assert.match(run(['qa', folder, badQa], { fail: true }), /追问草稿/);
  assert.match(run(['qa', '../', qaDraft('越界追问', 'good-qa.md')], { fail: true }), /找不到/);
  assert.match(run(['feedback', '../', '外部记录'], { fail: true }), /找不到/);
  const original = text(index);
  fs.writeFileSync(index, original.replace('待反馈', '手写内容'));
  const before = snapshot(root);
  assert.match(run(['save', draft('另一个题目'), '--extra'], { fail: true }), /手工改动/);
  assert.deepEqual(snapshot(root), before);
  fs.writeFileSync(index, original);
  const external = path.join(cwd, 'unrelated');
  fs.mkdirSync(external);
  fs.symlinkSync(external, path.join(root, '2026-02-03-不跟随'), 'junction');
  assert.match(run(['rebuild'], { fail: true }), /链接/);
  assert.deepEqual(fs.readdirSync(external), []);
  assert.equal(text(index), original);
});

test('重装保留索引、文章、追问和反馈，不迁移旧同名目录，doctor 只盘点固定导航', t => {
  const { cwd, install, root, index, draft, qaDraft, run } = project(t, true);
  const name = path.basename(path.dirname(run(['save', draft('等车的直觉')])));
  run(['qa', name, qaDraft('为什么要按时长加权')]);
  run(['feedback', name, '想继续看跨领域类比']);
  const old = ['.agents/learning', 'temp/learning'].map(dir => write(path.join(cwd, dir, 'mine.md'), '保留原位'));
  const before = snapshot(root);
  const modified = fs.statSync(index, { bigint: true }).mtimeNs;
  fs.appendFileSync(path.join(cwd, script), '\n// local\n');
  install();
  assert.equal(text(path.join(cwd, script)), text(path.join(repositoryRoot, 'skills/learning', skill, 'scripts/articles.mjs')));
  for (const file of old) assert.equal(text(file), '保留原位');
  const inspect = command(process.execPath, ['.agents/skills/tools-doctor/scripts/inspect.mjs', cwd, 'learning'], { cwd });
  assert.equal(inspect.status, 0, inspect.stderr);
  const report = JSON.parse(inspect.stdout);
  assert.deepEqual(report.navigation.map(item => [item.directory, item.state]), [['', 'present'], ['learning', 'present']]);
  assert.deepEqual(report.previous, []);
  assert.deepEqual(snapshot(root), before);
  assert.equal(fs.statSync(index, { bigint: true }).mtimeNs, modified);
});

test('用户复制旧档后，校验已有自动表并保留手写笔记、追问和原目录', t => {
  const { cwd, run, root, index, draft, qaDraft } = project(t);
  const folder = run(['today']) + '-抽样偏差';
  const legacy = '# 抽样偏差\n\n如果随机到站，哪个间隔更容易被碰到？\n\n---\n\n' +
    '- 学科：概率论 | 交通\n- 核心概念：按时长加权\n- 后续方向：监控采样有什么偏差？\n';
  const file = write(path.join(root, folder, 'article.md'), legacy);
  run(['rebuild']);
  assert.match(run(['save', draft('不应覆盖旧文')]), /沿用/u);
  run(['feedback', folder, '能区分按时刻与按事件抽样']);
  run(['qa', folder, qaDraft('如何修正')]);
  const old = path.join(cwd, '.agents/skills-hub/personal/personal-daily-insight');
  const original = text(index).replaceAll('learning-daily-insight:', 'personal-daily-insight:') + '\n手写线索\n';
  fs.writeFileSync(index, original);
  fs.cpSync(root, old, { recursive: true });
  const before = snapshot(old);
  run(['rebuild']);
  assert.match(text(index), /learning-daily-insight:articles/);
  assert.match(text(index), /手写线索/);
  assert.match(text(index), /qa-01-如何修正/);
  assert.match(text(index), /能区分按时刻与按事件抽样/u);
  assert.equal(text(file), legacy);
  assert.deepEqual(snapshot(old), before);
});
