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

const up = '\x1b[A', down = '\x1b[B';

test('arrows move from an editable filter to the first match, browse its children and return to editing', { timeout: 5000 }, async t => {
  const { values, rendered } = await searchKeys(t, [
    up, 'dev', down, ' ',       // 从搜索框勾选整个 dev 领域。
    down, ' ', up, up,          // 取消第一个子项，再经领域返回搜索框。
    '\x15', '代理', down, up,   // 唯一技能与搜索框之间也能往返。
    ' ', '网络', down, ' ', '\r',
  ]);
  assert.ok(rendered.includes('代理 网络'));
  assert.deepEqual(values, ['dev-build', 'system-clash-proxy-config']);
});

test('typing on a domain or skill keeps the first letter and appends to the current query', { timeout: 5000 }, async t => {
  const catalog = [
    { domain: '工具', name: 'back' },
    { domain: '工具', name: 'job' },
    { domain: '工具', name: 'jack' },
  ];
  const { values, rendered } = await searchKeys(t, [
    down, 'j', down,           // 从领域直接键入，进入第一个匹配的技能 job。
    'a', 'ck', down, ' ', '\r', // 从技能继续键入，搜索词变成 jack。
  ], catalog);
  assert.ok(rendered.includes('搜索：jack'));
  assert.deepEqual(values, ['jack']);
});

test('arrows with zero results keep the field editable until a matching query is restored', { timeout: 5000 }, async t => {
  const { values, rendered } = await searchKeys(t, [
    '/', '规格外', down, up, '\x7f', down, ' ', '\r',
  ]);
  assert.ok(rendered.includes('无匹配'));
  assert.deepEqual(values, ['dev-spec']);
});

test('changing focus preserves an edited query even with earlier readline history', { timeout: 5000 }, async t => {
  const { values, rendered } = await searchKeys(t, [
    '/', 'dev', '\r', ' ', '/', '\x15', 'buld',
    '\x1b[D', '\x1b[D', 'i', '\x1b[D',   // 在词中插字，再把光标留在词中。
    down, up, '\x05', ' ', '实现', down, ' ', '\r',
  ]);
  assert.ok(rendered.includes('build 实现'));
  assert.deepEqual(values, ['dev-spec']);
});

test('Escape still cancels while editing a filter entered directly from a row', { timeout: 5000 }, async t => {
  const { values } = await searchKeys(t, [down, 'd', '\x1b']);
  assert.ok(isCancel(values));
});
