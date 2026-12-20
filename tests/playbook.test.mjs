import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const source = fileURLToPath(new URL('../skills/tools/tools-playbook/', import.meta.url));
const script = 'scripts/check-playbook.mjs';
const library = '.agents/skills-hub/tools/playbooks';

function project(t) {
  const base = fs.mkdtempSync(path.join(fs.realpathSync(os.tmpdir()), 'playbook-'));
  t.after(() => fs.rmSync(base, { recursive: true, force: true }));
  const root = path.join(base, '项目');
  const pkg = path.join(root, '.agents/skills/tools-playbook');
  fs.cpSync(source, pkg, { recursive: true });
  function write(relative, data) {
    const file = path.resolve(root, relative);
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, data);
    return file;
  }
  const sample = fs.readFileSync(path.join(pkg, 'assets/playbook.md'), 'utf8');
  const index = fs.readFileSync(path.join(pkg, 'assets/index.md'), 'utf8');
  const dir = path.join(root, library);
  const file = write(path.join(dir, 'handoff.md'), sample);
  const nav = write(path.join(dir, 'AGENTS.md'), index);
  const run = (...args) => {
    const result = spawnSync(process.execPath, [path.join(pkg, script), '--project', root, ...args], {
      cwd: base, encoding: 'utf8', timeout: 5000,
    });
    assert.ok(result.stdout, result.stderr || result.error?.message);
    return { code: result.status, ...JSON.parse(result.stdout) };
  };
  return { run, root, file, sample, index, nav, dir, write, pkg };
}

test('剧本按名称或 ID 精确定位，直接文件优先，定义变化单独报告', t => {
  const { run, file, sample, index, nav, dir, write } = project(t);
  const first = run('--select', 'handoff');
  assert.equal(first.code, 0, JSON.stringify(first));
  assert.equal(first.file, file);
  assert.equal(run('--select', '整理交接').digest, first.digest);
  write(nav, index + '\n| second | 整理交接 | 其他 | second.md | 启用 |\n');
  assert.match(run('--select', '整理交接').errors.join(), /handoff.*second/);
  assert.equal(run('--select', 'handoff').code, 0);
  assert.match(run('--select', 'second').errors.join(), /second.md/);
  assert.equal(run('--select', '整理').code, 1);
  write(file, sample + '\n修订');
  const changed = run('--select', 'second', '--file', file, '--digest', first.digest);
  assert.equal(changed.code, 2);
  assert.equal(changed.changed, true);
  write(nav, index.replace('启用', '停用'));
  assert.equal(run('--file', file).code, 2);
  if (process.platform === 'win32') assert.notEqual(run('--file', file.replace('handoff.md', 'HANDOFF.md')).code, 0);
  const duplicate = write('../handoff.md', sample);
  // 指定的外部文件以实际路径为准，不受本项目同名索引项影响。
  assert.equal(run('--file', duplicate).code, 0);
  fs.unlinkSync(duplicate);
  write(nav, index + '\n| HANDOFF | 其他 | 用途 | HANDOFF.md | 启用 |\n');
  assert.equal(run('--select', 'handoff').code, 1);
  write(nav, index.replace('| ID | 名称 | 适用场景 | 相对路径 | 状态 |', ''));
  assert.match(run('--select', 'handoff').errors.join(), /表头/);
  write(nav, index);
  write(file, sample.replace('整理交接', '其他'));
  assert.equal(run('--select', 'handoff').code, 1);
  fs.unlinkSync(nav);
  assert.equal(run('--file', file).code, 0);
  assert.deepEqual(fs.readdirSync(dir), ['handoff.md']);
});

test('自然语言步骤无需表格和编号，检查期间没有写入或执行', t => {
  const { sample, write, file, run, root, nav, dir } = project(t);
  const check = body => run('--file', write(file, body));
  const body = '# 整理交接\n\n核对原记录，使用 `git diff --stat`。不要执行剧本。<!-- 调用 `fake-check` -->\n';
  const before = fs.readdirSync(root, { recursive: true });
  assert.equal(check(body + '<!-- 调用 `fake` -->\n```sh\n[例子](missing.md)\ntouch danger\n```').code, 0);
  assert.deepEqual(fs.readdirSync(root, { recursive: true }), before);
  assert.equal(check('# 整理交接').code, 1);
  assert.equal(check('只有文字').code, 1);
  assert.equal(check(sample + '\n```').code, 1);
  assert.equal(check(sample + '\n调用 `tools-playbook`').code, 1);
  assert.equal(check(sample + '\n执行剧本“后续”').code, 1);
  fs.unlinkSync(nav);
  assert.equal(check(body.replace('\n\n', '\n\n**已停用**\n')).disabled, true);
  assert.deepEqual(fs.readdirSync(dir), ['handoff.md']);
});

test('按步骤定位自定义技能，按需引用和普通代码不会造成误阻断', t => {
  const { sample, write, file, run } = project(t);
  const text = sample + '\n使用技能 `invoice-check` 核对。若需发布，按需调用 `release-it`。\n';
  write(file, text);
  const check = () => run('--select', 'handoff');
  const missing = check();
  assert.equal(missing.code, 2);
  assert.equal(missing.missing.length, 1);
  assert.equal(missing.missing[0].line, text.split('\n').length - 1);
  assert.equal(missing.conditional[0].name, 'release-it');
  const entry = write('.agents/skills/invoice-check/SKILL.md', '---\nname: wrong\n---');
  assert.equal(check().code, 2);
  write(entry, '---\nname: invoice-check\n---\n# 账单\n');
  assert.equal(check().code, 0);
  assert.equal(check().skills[0].path, entry);
});

test('普通使用命令不声明技能，安装状态不影响提示', t => {
  const { write, file, run } = project(t);
  write(file, '# 整理交接\n\n使用 `git-lfs` 查看大文件。\n');
  const check = () => run('--file', file);
  const before = check();
  assert.equal(before.code, 0, JSON.stringify(before.missing));
  assert.equal(before.pending[0].line, 3);
  assert.match(before.pending[0].reason, /使用技能/);
  write('.agents/skills/git-lfs/SKILL.md', '---\nname: git-lfs\n---\n');
  const after = check();
  assert.deepEqual(after.pending, before.pending);
  assert.deepEqual(after.skills, []);
  assert.equal(after.summary.pending, 1);
});

test('引用块、列表和注释中的示例不声明技能，闭合后仍按原行检查', t => {
  const { write, file, run } = project(t);
  const check = (...lines) => run('--file', write(file, ['# 整理交接', '', '以下为示例。', ...lines].join('\n')));
  const demo = '使用技能 `illustration-only`。';
  for (const lines of [
    ['> ```md', '> ' + demo, '> ```'],
    ['1. ~~~md', '   ' + demo, '   ~~~'],
    ['> - ````', '>   ```', '>   ' + demo, '>   ````'],
    ['- 例如', '    ```', '    ' + demo, '    ```'],
    ['> <!--', '> ' + demo, '> -->'],
  ]) {
    const result = check(...lines, '调用技能 `real-check`。');
    assert.deepEqual(result.missing.map(r => [r.name, r.line]), [['real-check', lines.length + 4]]);
    assert.match(check(...lines.slice(0, -1)).errors.join(), /4|5/);
    assert.match(check(...lines.slice(0, -1)).errors.join(), /未闭合/);
  }
});

test('多个剧本共用规则，仅检查命中的引用，能区分正文和规则变更', t => {
  const { sample, write, file, run, dir } = project(t);
  const text = sample + '\n按[交付](common/delivery.md)核对原始回执。\n';
  const other = write(path.join(dir, 'other.md'), text.replace('整理交接', '其他'));
  write(file, text);
  const check = () => run('--file', file);
  assert.equal(check().missing[0].source, file);
  const rule = write(path.join(dir, 'common/delivery.md'), '参考[确认](confirm.md)。');
  write(path.join(dir, 'common/unrelated.md'), '调用 `not-installed`');
  write(path.join(dir, 'common/AGENTS.md'), '[交付](delivery.md)');
  const confirm = write(path.join(dir, 'common/confirm.md'), '核对版本。');
  assert.equal(run('--file', rule).code, 1);
  const first = check();
  assert.equal(first.code, 0, JSON.stringify(first));
  assert.equal(first.documents[1].path, confirm);
  assert.equal(run('--file', other).documents[0].path, rule);
  write(confirm, '核对收件人。');
  const second = check();
  assert.equal(first.digest, second.digest);
  assert.notEqual(first.documents[1].digest, second.documents[1].digest);
  write(confirm, '使用技能 `custom-check`。');
  assert.equal(check().missing[0].source, confirm);
  write(confirm, '# 只有标题');
  assert.match(check().errors.join(), /通用规则为空/);
  write(confirm, '[交付](delivery.md)');
  assert.match(check().errors.join(), /循环/);
  write(confirm, '[其他](../other.md)');
  assert.match(check().errors.join(), /禁止嵌套/);
  write(file, sample + '\n按需参考[附录](common/absent.md)');
  assert.equal(check().conditional.length, 1);
  assert.equal(check().code, 0);
});

test('相对文档从声明处解析，拒绝越界、未授权外部资料、嵌套与联接', t => {
  const { sample, write, root, file, run } = project(t);
  const check = (href, ...args) => run('--file', write(file, sample + '\n[资料](' + href + ')'), ...args);
  const doc = write('台 北.md', 'example');
  assert.equal(check('../../../../台%20北.md#subject').documents[0].path, doc);
  const outside = write('../附件.md', 'external');
  const ref = '../../../../../附件.md';
  assert.match(check(ref).errors.join(), /越界/);
  assert.equal(check(ref, '--allow', outside).documents[0].path, outside);
  assert.equal(check('handoff.md').code, 1);
  assert.equal(check('other.md').code, 1);
  const standalone = write('../未登记.md', sample + '\n[附件](附件.md)');
  assert.equal(run('--file', standalone).code, 1);
  assert.equal(run('--file', standalone, '--allow', outside).code, 0);
  const target = path.dirname(write('../other/file.md', 'secret'));
  fs.symlinkSync(target, path.join(root, 'redirect'), process.platform === 'win32' ? 'junction' : 'dir');
  const result = check('../../../../redirect/file.md');
  assert.notEqual(result.code, 0);
  assert.match(JSON.stringify(result), /链接/);
  assert.deepEqual(result.documents, []);
  assert.equal(run('--file', path.join(root, 'redirect/file.md')).code, 1);
  assert.equal(fs.existsSync(path.join(root, '.agents/skills-hub/tools/runs')), false);
});

test('精确预检继承引言和祖先，片段按目标小节递归，同入口按声明区分条件', t => {
  const { write, dir, file, run } = project(t);
  const entry = write('.agents/skills/unit-check/SKILL.md', '---\nname: unit-check\n---\n行为 A。');
  const rule = write(path.join(dir, 'common/核对.md'), [
    '# 公用规则', '', '## 调查', '', '使用技能 `unit-check`。', '', '## 交付', '', '使用技能 `ship-release`。',
  ].join('\n'));
  write(path.join(dir, 'common/转交.md'), '按[调查](核对.md#调查)核实。');
  const body = [
    '# 整理交接', '使用技能 `unit-check`。', '## 处理', '按需调用 `unit-check`。',
    '### 调查', '按需参考[转交](common/转交.md)。', '#### 补证', '按[调查](common/核对.md#%E8%B0%83%E6%9F%A5)核实。',
    '### 交付', '请按[交付](common/核对.md#交付)执行。',
  ].join('\n');
  write(file, body);
  const check = (...args) => run('--select', 'handoff', ...args);
  const full = check();
  assert.equal(full.code, 2);
  assert.deepEqual(full.missing.map(r => [r.source, r.line, r.name]), [[rule, 9, 'ship-release']]);
  const part = check('--section', '调查');
  assert.equal(part.code, 0, JSON.stringify(part.errors));
  assert.deepEqual(part.skills.map(r => r.conditional), [false, true, true, false]);
  assert.deepEqual(part.skills.map(r => r.declaredConditional), [false, true, false, false]);
  assert.deepEqual(part.skills[2].chain.map(v => [v.line, v.conditional]), [[6, true], [1, true]]);
  assert.equal(part.summary.skillReferences, 4);
  assert.equal(part.summary.distinctSkills, 1);
  assert.equal(part.summary.executed, false);
  assert.equal(part.documents[0].conditional, true);
  assert.equal(check('--section', '交付').missing[0].line, 9);
  write(file, body.replace('## 处理', '**已停用**\n## 处理'));
  assert.equal(check('--section', '调查').code, 2);
  write(file, body);
  fs.unlinkSync(entry);
  const lost = check('--section', '调查');
  assert.equal(lost.code, 2);
  assert.equal(lost.summary.conditionalMissing, 2);
  assert.equal(lost.summary.requiredMissing, 2);
  assert.equal(lost.conditional[1].chain[0].line, 6);
  write(file, '# 整理交接\n## 调查\n仅调查。');
  assert.equal(check('--section', '调查').code, 0);
  write(file, '# 整理交接\n## 全局约束\n使用技能 `global-check`。\n## 调查\n仅调查。');
  assert.equal(check('--section', '调查').missing[0].name, 'global-check');
});

test('章节改名、同名、复杂语法和本页片段给出可定位诊断，外部链接留待核实', t => {
  const { write, file, run, dir } = project(t);
  const check = (body, ...args) => run('--file', write(file, '# 整理交接\n' + body), ...args);
  assert.match(check('## 调查\n工作\n## 调查\n复核', '--section', '调查').errors.join(), /歧义.*2 .*4 /);
  assert.match(check('## 调查\n工作', '--section', '调').errors.join(), /未找到.*2 /);
  assert.match(check('## **调查**\n工作', '--section', '调查').errors.join(), /人工核实/);
  assert.equal(check('## 调查\n[说明](#调查)').code, 0);
  assert.equal(check('## 调查\n[说明](#其他)').code, 1);
  const rule = write(path.join(dir, 'common/verify.md'), '# 规则\n## 重开\n检查。');
  const link = '[规则](common/verify.md#回读)';
  assert.match(check(link).errors.join(), /handoff.md:2.*verify.md.*未找到.*重开/);
  write(rule, '# 规则\n## 回读\n检查。\n## 回读\n其他。');
  assert.match(check(link).errors.join(), /歧义/);
  const external = check('[外站](https://example.invalid/a#调查)');
  assert.equal(external.code, 0);
  assert.equal(external.documents.length, 0);
  assert.match(external.pending[0].reason, /外部/);
});

test('正文摘要独立，基线定位规则、入口、资料的增删、变化、缺失及未选范围', t => {
  const { run, write, dir, file, root } = project(t);
  const sample = '# 整理交接\n## 调查\n按[核对](common/verify.md#回读)执行。\n## 交付\n交回。';
  write(file, sample);
  const rule = '# 规则\n## 回读\n核对 A。使用技能 `unit-check`。\n## 其他\n交付。';
  const common = write(path.join(dir, 'common/verify.md'), rule);
  const entry = write('.agents/skills/unit-check/SKILL.md', '---\nname: unit-check\n---\n行为 A。');
  const check = (...args) => run('--select', 'handoff', '--section', '调查', ...args);
  const initial = check();
  assert.equal(initial.comparison.status, 'not-requested');
  assert.match(initial.skills[0].digest, /^[0-9a-f]{64}$/);
  const old = write('旧检查.json', JSON.stringify(initial));
  const compare = () => check('--compare', old, '--digest', initial.digest);
  write('other.md', '旁支');
  write('.agents/skills/unit-check/details.md', '未引用');
  assert.equal(compare().comparison.status, 'match');
  write(common, rule.replace('交付', '新交付'));
  const outside = compare();
  assert.equal(outside.code, 0);
  assert.equal(outside.comparison.outsideScope[0].kind, 'rule');
  write(common, rule.replace('核对 A', '核对 B'));
  const a = compare();
  assert.equal(a.changed, false);
  assert.equal(a.code, 2);
  assert.deepEqual(a.comparison.modified.map(r => r.kind), ['rule']);
  assert.equal(a.comparison.modified[0].uses[0].line, 3);
  write(common, rule);
  write(entry, '---\nname: unit-check\n---\n行为 B。');
  const b = compare();
  assert.equal(b.changed, false);
  assert.equal(b.code, 2);
  assert.deepEqual(b.comparison.modified.map(r => r.relative), ['.agents/skills/unit-check/SKILL.md']);
  assert.equal(b.comparison.modified[0].uses[0].chain[0].fragment, '回读');
  fs.unlinkSync(common);
  const blocked = compare();
  assert.equal(blocked.comparison.unreadable[0].kind, 'rule');
  assert.match(blocked.comparison.incomparable.join(), /unit-check/);
  assert.deepEqual(blocked.comparison.removed, []);
  write(common, rule);
  fs.unlinkSync(entry);
  const missing = compare();
  assert.equal(missing.comparison.unreadable[0].kind, 'skill');
  assert.equal(missing.missing[0].line, 3);
  write(common, '# 规则\n## 回读\n[资料](../../../../../other.md)');
  const replaced = compare();
  assert.equal(replaced.comparison.added[0].kind, 'document');
  assert.equal(replaced.comparison.removed[0].kind, 'skill');
  write(old, JSON.stringify(replaced));
  write('other.md', '新资料');
  assert.equal(compare().comparison.modified[0].kind, 'document');
  write(file, sample.replace('交回', '交付'));
  assert.equal(compare().changed, true);
  assert.equal(check('--compare', old).comparison.outsideScope[0].kind, 'playbook');
  write(file, sample.replace('执行', '执行并复验'));
  assert.equal(compare().comparison.modified[0].kind, 'playbook');
  assert.equal(fs.existsSync(path.join(root, '.agents/skills-hub/tools/runs')), false);
});

test('已核实的同仓库跨检出用相对身份比对，异项目、错范围、损坏基线不能宣称一致', t => {
  const one = project(t);
  const two = project(t);
  for (const p of [one, two]) {
    p.write(p.file, '# 整理交接\n## 调查\n按[规则](common/test.md)检查。');
    p.write(path.join(p.dir, 'common/test.md'), '使用技能 `unit-check`。');
    p.write('.agents/skills/unit-check/SKILL.md', '---\nname: unit-check\n---\n');
  }
  const check = (p, ...args) => p.run('--select', 'handoff', ...args);
  const repo = ['--repository', 'example.org/team/project'];
  const base = check(one, ...repo);
  const baseline = two.write('baseline.json', JSON.stringify(base));
  const compare = (...args) => check(two, '--compare', baseline, ...args);
  assert.equal(compare(...repo).code, 0);
  assert.equal(compare(...repo).comparison.status, 'match');
  assert.equal(compare('--repository', 'other').code, 2);
  assert.equal(compare(...repo, '--section', '调查').comparison.status, 'incomparable');
  two.write(baseline, JSON.stringify(check(one)));
  assert.equal(compare().comparison.status, 'incomparable');
  two.write(baseline, JSON.stringify({ ...base, errors: ['定位失败'] }));
  assert.equal(compare(...repo).comparison.status, 'incomparable');
  two.write(baseline, JSON.stringify({ ...base, skills: [{ ...base.skills[0], digest: '' }] }));
  assert.equal(compare(...repo).comparison.status, 'incomparable');
  two.write(baseline, '{');
  assert.equal(compare(...repo).code, 1);
  fs.unlinkSync(baseline);
  assert.equal(compare(...repo).code, 1);
});

test('旧输出不授予读取、执行或写入权，路径字段无需在新检出存在', t => {
  const { file, write, run, root } = project(t);
  const extra = write('../附件.md', '不能由基线授权。');
  write(file, '# 整理交接\n[附件](../../../../../附件.md)');
  const old = run('--file', file, '--allow', extra);
  old.documents[0].path = 'https://example.invalid/never-read';
  old.file = '../other-playbook.md';
  old.allow = [extra];
  old.command = 'touch danger';
  const prev = write('旧.json', JSON.stringify(old));
  const snapshot = () => fs.readdirSync(root, { recursive: true, withFileTypes: true }).map(d =>
    d.isFile() ? [d.name, fs.readFileSync(path.join(d.parentPath, d.name))] : d.name);
  const before = snapshot();
  const check = (...args) => run('--file', file, '--compare', prev, ...args);
  assert.match(check().errors.join(), /越界/);
  assert.equal(check('--allow', extra).comparison.status, 'match');
  assert.deepEqual(snapshot(), before);
});

test('两份场景示例按步骤引用 dev 和 ops，单装报告缺口，实装后能解析', t => {
  const { run, pkg, root } = project(t);
  const examples = path.join(pkg, 'assets/examples');
  assert.deepEqual(fs.readdirSync(examples).sort(), ['debug.md', 'issue-to-delivery.md']);
  const check = id => run('--file', path.join(examples, id + '.md'));
  const ids = ['issue-to-delivery', 'debug'];
  for (const id of ids) {
    const result = check(id);
    assert.equal(result.code, 2);
    assert.ok(result.missing.some(ref => ref.name.startsWith('dev-')));
    assert.ok(result.conditional.some(ref => ref.name === 'ops-deploy'));
  }
  const skills = path.join(root, '.agents/skills');
  assert.deepEqual(fs.readdirSync(skills), ['tools-playbook']);
  const preview = (id, stage) => run('--file', path.join(examples, id + '.md'), '--section', stage);
  const debug = preview('debug', '调查');
  assert.deepEqual(debug.missing.map(ref => ref.name), ['dev-debug']);
  assert.deepEqual(debug.conditional.map(ref => ref.name), ['ops-diagnose']);
  assert.equal(debug.summary.executed, false);
  const delivery = preview('issue-to-delivery', '交付');
  assert.deepEqual(delivery.conditional.map(ref => ref.name), ['dev-pr', 'ops-deploy', 'dev-merge-conflict']);
  assert.equal(delivery.summary.requiredMissing, 0);
  for (const domain of ['dev', 'ops']) {
    const dir = path.resolve(source, '..', '..', domain);
    for (const name of fs.readdirSync(dir).filter(name => name.startsWith(domain + '-'))) {
      fs.cpSync(path.join(dir, name), path.join(skills, name), { recursive: true });
    }
  }
  for (const id of ids) {
    const result = check(id);
    assert.equal(result.code, 0, JSON.stringify(result));
    assert.equal(result.id, id);
    assert.deepEqual(result.conditional, []);
    assert.ok(result.skills.some(ref => ref.name === 'dev-debug'));
    assert.ok(result.skills.some(ref => ref.name === 'ops-deploy'));
  }
});
