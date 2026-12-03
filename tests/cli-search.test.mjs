import test from 'node:test';
import assert from 'node:assert/strict';
import { PassThrough } from 'node:stream';
import { isCancel } from '@clack/prompts';
import { createSkillTree, treeSelect } from '../tree-select.mjs';

const skills = [
  { domain: 'dev', name: 'dev-spec', description: '开发规格' },
  { domain: 'dev', name: 'dev-build', description: '实现功能' },
  { domain: 'system', name: 'system-clash-proxy-config', description: '网络代理' },
];

test('domain/all states derive from leaves and partial groups toggle to full', () => {
  const tree = createSkillTree(skills);
  assert.equal(tree.state('@all'), 'none');
  tree.toggle('@domain:dev');
  assert.deepEqual(tree.names(), ['dev-spec', 'dev-build']);
  assert.equal(tree.state('@domain:dev'), 'all');
  assert.equal(tree.state('@all'), 'partial');
  tree.toggle('dev-spec');
  assert.equal(tree.state('@domain:dev'), 'partial');
  tree.toggle('system-clash-proxy-config');
  assert.deepEqual(tree.names(), ['dev-build', 'system-clash-proxy-config']);
  tree.toggle('@domain:dev');
  assert.equal(tree.state('@all'), 'all');
  tree.toggle('@all');
  assert.deepEqual(tree.names(), []);
  tree.toggle('@all'); tree.toggle('dev-build');
  assert.equal(tree.state('@all'), 'partial');
  assert.throws(() => tree.toggle('@missing'), /未知树节点/);
});

test('search matches domains, leaves and Chinese purposes while retaining parent context', () => {
  const tree = createSkillTree(skills);
  const matches = query => tree.nodes.filter(node => tree.matches(query, node)).map(node => node.value);
  assert.deepEqual(matches('dev'), ['@domain:dev', 'dev-spec', 'dev-build']);
  assert.deepEqual(matches('规格'), ['@domain:dev', 'dev-spec']);
  assert.deepEqual(matches('sys proxy'), ['@domain:system', 'system-clash-proxy-config']);
  assert.deepEqual(matches('不存在'), []);
  assert.equal(matches('').length, 6);
  // 搜索只见一个叶子时，父节点依然控制整个领域。
  tree.toggle(matches('规格')[0]);
  assert.deepEqual(tree.names(), ['dev-spec', 'dev-build']);
});

async function searchKeys(t, keys, catalog = skills) {
  // 夹具模拟可交互终端，不继承 CI 的 TERM=dumb（readline 会禁用编辑键）。
  const previousTerm = process.env.TERM;
  process.env.TERM = 'xterm-256color';
  t.after(() => {
    if (previousTerm === undefined) delete process.env.TERM;
    else process.env.TERM = previousTerm;
  });
  const input = new PassThrough(), output = new PassThrough();
  let rendered = '';
  output.on('data', chunk => { rendered += chunk; });
  t.after(() => { input.destroy(); output.destroy(); });
  const result = treeSelect({ skills: catalog, input, output });
  for (const key of keys) {
    input.write(key);
    await new Promise(resolve => setTimeout(resolve, 10));
  }
  return { values: await result, rendered };
}
test('real tree prompt mixes a domain with a leaf, excludes a child and retains selections across searches', { timeout: 5000 }, async t => {
  const { values, rendered } = await searchKeys(t, [
    '/', 'dev', '\r', ' ', '/', '\x15', 'spec', '\r', ' ',
    '/', '\x15', 'sys', ' ', '代理', '\r', ' ', '\r',
  ]);
  assert.deepEqual(values, ['dev-build', 'system-clash-proxy-config']);
  assert.ok(rendered.includes('◩'));
  assert.ok(rendered.includes('sys 代理'));
});

test('real tree prompt handles all, deselect child, no matches and full reset', { timeout: 5000 }, async t => {
  const { values, rendered } = await searchKeys(t, [' ', '/', '不存在', '\r', ' ', '\x15', '/', 'build', '\r', ' ', '\r']);
  assert.deepEqual(values, ['dev-spec', 'system-clash-proxy-config']);
  assert.ok(rendered.includes('无匹配'));
});

test('real tree prompt rejects empty confirmation and supports cancellation', { timeout: 5000 }, async t => {
  const { values, rendered } = await searchKeys(t, ['\r', '/', '规格', '\x03']);
  assert.ok(isCancel(values));
  assert.ok(rendered.includes('请至少勾选一个技能'));
});
