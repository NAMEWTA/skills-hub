import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { temporary, write } from './helpers.mjs';
import {
  checkOpinions, formatOpinions, selectOpinions,
} from '../.agents/skills/skills-hub-upstream/scripts/recommendations.mjs';

const current = 'skills/dev/dev-report/SKILL.md';
const target = 'skills/dev/dev-video/SKILL.md';
const old = 'a'.repeat(40), next = 'b'.repeat(40);
const opinion = {
  意见号: 'A01', 关系号: 'A01-1', 动作: '拆分', 处置: '建议采纳', 优先级: '高',
  现有任务: '回顾', 当前文件: current, 建议归属: target, 问题与改法: '保留"书面"\t回顾\n独立视频入口',
  必须保留: '字幕与时长', 验收示例: '只写分镜时不渲染', 风险: '误触发',
  来源单元: 'one', 原路径: 'report.md', 旧提交: old, 候选路径: 'video.md', 候选提交: next,
  来源变化: '移动', 实施票: 'tasks/02-video.md', 依据: 'research/review.md#视频',
};
const local = {
  ...opinion, 意见号: 'B01', 关系号: 'B01-1', 动作: '精简', 处置: '已采纳',
  当前文件: 'AGENTS.md#汇报', 建议归属: 'AGENTS.md', 来源单元: '', 原路径: '', 旧提交: '',
  候选路径: '', 候选提交: '', 来源变化: '本地常驻指令',
};

function fixture(t) {
  const root = temporary(t), change = path.join(root, 'change');
  for (const file of [current, 'AGENTS.md']) write(path.join(root, file), '# 汇报');
  write(path.join(change, opinion.实施票), '# 交付视频');
  write(path.join(change, 'research/review.md'), '# 视频');
  const table = path.join(change, 'recommendations.tsv');
  const model = (revision, items) => ({
    projects: [...new Set(items.map(([project]) => project))].map(project => ({ project, revision })),
    rows: items.map(([project, path, runtime_paths = current]) => ({ project, path, revision, runtime_paths })),
  });
  const before = model(old, [['one', 'report.md'], ['one', 'gone.md'], ['two', 'report.md'], ['blocked', 'report.md']]);
  const candidates = model(next, [['one', 'video.md'], ['one', 'new.md', ''], ['two', 'report.md']]);
  const check = () => checkOpinions({ root, change, before, candidates });
  const save = rows => write(table, formatOpinions(rows));
  return { root, change, table, save, check };
}

test('review preserves a quoted TSV, multiple sources, multiple targets and local decisions', t => {
  const f = fixture(t);
  const rows = [
    opinion,
    { ...opinion, 关系号: 'A01-2', 来源单元: 'two', 候选路径: 'report.md' },
    { ...opinion, 关系号: 'A01-3', 建议归属: current + '#汇报' },
    { ...opinion, 关系号: 'A01-4', 原路径: '', 旧提交: '', 候选路径: 'new.md', 来源变化: '新增' },
    { ...opinion, 关系号: 'A01-5', 原路径: 'gone.md', 候选路径: '', 来源变化: '删除' },
    local,
    { ...opinion, 意见号: 'C01', 关系号: 'C01-1', 来源单元: 'blocked', 候选路径: '', 候选提交: '', 处置: '待验证', 实施票: '' },
  ];
  f.save(rows);
  const parsed = f.check();
  assert.deepEqual(parsed, rows);
  assert.deepEqual(selectOpinions(parsed), rows.slice(0, 6));
  assert.deepEqual(selectOpinions(parsed, ['A01']), rows.slice(0, 5));
  assert.deepEqual(selectOpinions(parsed, ['B01']), [local]);
  assert.throws(() => selectOpinions(parsed, ['B01', 'C01']), /C01/);
  assert.throws(() => selectOpinions(parsed, ['X01']), /X01/);
  assert.equal(fs.readFileSync(f.table, 'utf8'), formatOpinions(rows));
});

test('review accepts a header alone and keeps all deferred decisions out of implementation', t => {
  const f = fixture(t);
  f.save([]);
  assert.deepEqual(f.check(), []);
  write(f.table, '意见号\t依据\n');
  assert.throws(f.check, /columns/);
  const held = ['保留', '暂缓', '待联动', '范围外', '待验证', '已拒绝'].map((处置, i) =>
    ({ ...local, 动作: i ? '补充' : '保留', 意见号: 'A' + i, 关系号: 'A' + i + '-1', 处置, 实施票: '' }));
  f.save([...held, { ...opinion, 处置: '已实施', 当前文件: current, 建议归属: current }]);
  assert.deepEqual(selectOpinions(f.check()), []);
  f.save([{ ...local, 处置: '已实施', 当前文件: target }]);
  assert.equal(f.check()[0].当前文件, target);
});

test('review pinpoints inconsistent identities, versions, missing proof and unsafe targets', t => {
  const f = fixture(t);
  for (const patch of [
    { 关系号: opinion.关系号, 建议归属: current }, { 关系号: 'A01-2' },
    { 关系号: 'A01-2', 动作: '合并' }, { 关系号: 'A01-2', 处置: '暂缓' },
  ]) {
    f.save([opinion, { ...opinion, ...patch }]);
    assert.throws(f.check, /第 2 条关系 A01.*(重复|不一致)/);
  }
  for (const patch of [
    { 来源单元: '' }, { 来源单元: 'unknown' }, { 来源单元: 'blocked', 候选提交: '', 候选路径: '' },
    { 旧提交: old.slice(0, 6) }, { 候选提交: old }, { 候选路径: 'missing.md' },
    { 来源单元: 'two', 原路径: '', 旧提交: '', 候选路径: 'report.md' },
    { 来源单元: 'two', 候选路径: '' }, { 当前文件: 'AGENTS.md' }, { 建议归属: '' },
    { 当前文件: target }, { 建议归属: 'skills/dev/dev-video/../../file' },
    { 建议归属: 'materials/one/upstream/report.md' }, { 建议归属: 'D:/other' },
    { 处置: '已实施' }, { 动作: '保留' }, { 依据: '' }, { 依据: '../AGENTS.md' },
    { 依据: 'research/missing.md' }, { 实施票: '' }, { 实施票: 'tasks/03-missing.md' },
    { 实施票: 'research/review.md' }, { 必须保留: ' ' },
  ]) {
    f.save([{ ...opinion, ...patch }]);
    assert.throws(f.check, /第 1 条关系 A01 A01-1/, JSON.stringify(patch));
  }
});

test('review rejects links in existing ancestors of new targets and evidence', t => {
  const f = fixture(t);
  try {
    for (const file of [path.join(f.root, 'skills/dev/dev-video'), path.join(f.change, 'alias')]) {
      fs.symlinkSync(f.root, file, process.platform === 'win32' ? 'junction' : 'dir');
    }
  } catch (error) {
    if (['EPERM', 'EACCES', 'ENOSYS'].includes(error.code)) return t.skip('symlink creation unavailable');
    throw error;
  }
  f.save([opinion]);
  assert.throws(f.check, /归属路径异常/);
  f.save([{ ...local, 依据: 'alias/AGENTS.md' }]);
  assert.throws(f.check, /symlink/);
});
