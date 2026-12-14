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
