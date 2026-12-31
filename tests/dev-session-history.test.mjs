import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { listFiles } from '../skills/dev/dev-session-history/scripts/session-files.mjs';
import { show, next, record } from '../skills/dev/dev-reflect/scripts/session-index.mjs';

function fixture(t) {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'session-index-'));
  t.after(() => {
    // Node.js 22 的 rmSync 清理目录时也会调用被拦截的 readdirSync。
    t.mock.restoreAll();
    fs.rmSync(tmp, { recursive: true, force: true, maxRetries: 3 });
  });
  const root = fs.realpathSync.native(tmp);
  const other = path.join(root, 'elsewhere');
  fs.mkdirSync(other);
  const file = path.join(root, '模拟会话 1.jsonl');
  fs.writeFileSync(file, '{"body":"NEVER_OUTPUT"}\n');
  const own = { cwd: root, id: 'a', path: file, preview: 'NEVER_OUTPUT' };
  const raw = [own, { cwd: other, id: 'another-project', path: path.join(other, 'private.jsonl') }];
  const index = path.join(root, 'temp/skills-hub/dev/dev-reflect/sessions.tsv');
  return { root, file, own, raw, index, files: () => listFiles(root, 'codex', raw) };
}

test('列举只查已限定文件的属性，不打开 JSONL，不探查错属路径，不创建索引', t => {
  const { root, own, files, index, raw } = fixture(t);
  const stat = fs.lstatSync;
  t.mock.method(fs, 'readFileSync', () => assert.fail('意外读正文'));
  t.mock.method(fs, 'openSync', () => assert.fail('意外打开文件'));
  t.mock.method(fs, 'readdirSync', () => assert.fail('意外遍历目录'));
  t.mock.method(fs, 'lstatSync', (file, ...args) => {
    assert.doesNotMatch(file, /private\.jsonl/);
    return stat(file, ...args);
  });
  assert.deepEqual(files().map(x => x.id), ['a']);
  assert.doesNotMatch(JSON.stringify(files()), /NEVER_OUTPUT|another-project/);
  assert.deepEqual(listFiles(root, 'pi', raw, path.join(root, 'elsewhere')), []);
  assert.throws(() => listFiles(root, 'claude', [{ ...own, path: 'relative.jsonl' }]), /绝对路径/);
  assert.ok(!fs.existsSync(index));
});

test('按范围查询、只读查表、更新、重读与同 ID 不同宿主', t => {
  const { root, files, index, file } = fixture(t);
  assert.deepEqual(show(root), []);
  assert.equal(next(root, files()).length, 1);
  assert.ok(!fs.existsSync(index));
  assert.doesNotMatch(JSON.stringify(next(root, [{ ...files()[0], preview: 'NEVER_OUTPUT' }])), /NEVER_OUTPUT/);
  const first = record(root, files(), { id: 'a', summary: '导入', event: 'line 1' });
  assert.equal(first.seq, 1);
  assert.deepEqual(next(root, files()), []);
  assert.equal(next(root, files(), { id: 'a' })[0].prior.summary, '导入');
  record(root, files(), { id: 'a', summary: '导入改答', revisit: true });
  assert.equal(show(root)[0].seq, '2');
  assert.equal(show(root).length, 1);
  fs.appendFileSync(file, '{}\n');
  assert.equal(next(root, files())[0].prior.summary, '导入改答');
  record(root, files(), { id: 'a', summary: '补充' });
  fs.writeFileSync(file, 'x');
  assert.equal(next(root, files()).length, 1);
  record(root, files(), { id: 'a', summary: '截断后核验' });
  const rewrite = [{ ...files()[0], version: '1:1:1:1:1' }];
  assert.equal(next(root, rewrite)[0].prior.summary, '截断后核验');
  assert.throws(() => record(root, rewrite, { id: 'a', summary: '迟到的旧版本' }), /清单早于/);
  assert.throws(() => record(root, rewrite, { id: 'a', summary: '旧版本重读', revisit: true }), /清单早于/);
  assert.equal(next(root, [{ ...rewrite[0], id: 'legacy' }])[0].id, 'legacy');
  const pi = files().map(item => ({ ...item, client: 'pi' }));
  record(root, pi, { id: 'a', summary: '分支' });
  assert.equal(show(root).length, 2);
  assert.equal(show(root, { query: '分支' })[0].client, 'pi');
  assert.doesNotMatch(fs.readFileSync(index, 'utf8'), /NEVER_OUTPUT/);
});

test('索引保存超过千条，迟到的旧会话和同一时刻的新会话均可发现，查询按需返回', t => {
  const { root, files, index } = fixture(t);
  const sample = files()[0];
  const all = Array.from({ length: 1003 }, (_, i) => ({
    ...sample, id: 's' + i, version: (i + 2) + ':10:11:12:13',
  }));
  assert.equal(next(root, all, { limit: 1 })[0].id, 's1002');
  // 通过首条实际记录填充同结构的独立会话，跨越原容量边界。
  record(root, all, { id: 's0', summary: '首条' });
  const [header, first] = fs.readFileSync(index, 'utf8').trimEnd().split('\n');
  const columns = first.split('\t');
  const row = Object.fromEntries(header.split('\t').map((name, n) => [name, columns[n]]));
  const rows = all.slice(0, 998).map((item, i) => Object.values({
    ...row, seq: i + 1, session_id: item.id, cursor: item.version, summary: i ? '其他' : '首条',
  }).join('\t'));
  fs.writeFileSync(index, [header, ...rows, ''].join('\n'));
  for (const item of all.slice(998)) record(root, [item], { id: item.id, summary: '末批' });
  assert.equal(fs.readFileSync(index, 'utf8').trimEnd().split('\n').length, 1004);
  assert.equal(show(root).length, 10);
  assert.equal(show(root, { limit: 1500 }).length, 1003);
  assert.deepEqual(show(root, { id: 's17' }).map(r => r.session_id), ['s17']);
  assert.equal(show(root, { query: '末批', limit: 2 }).length, 2);
  assert.deepEqual(show(root, { query: '首条', limit: 1 }).map(r => r.session_id), ['s0']);
  assert.deepEqual(next(root, all), []);
  const late = { ...sample, id: 'late', version: '1:1:1:1:1' };
  const tie = { ...all.at(-1), id: 'a' };
  assert.deepEqual(next(root, [...all, late, tie]).map(x => x.id), ['a', 'late']);
  record(root, [late, tie], { id: late.id, summary: '迟到' });
  assert.deepEqual(next(root, [late, tie]).map(x => x.id), ['a']);
  assert.equal(next(root, all, { id: 's0' })[0].prior.summary, '首条');
  record(root, all, { id: 's0', revisit: true, summary: '重读' });
  assert.equal(show(root)[0].seq, '1005');
  assert.equal(show(root, { limit: 1500 }).length, 1004);
});

test('其他项目或主机留下的索引不可查询或覆盖', t => {
  const { root, files, index } = fixture(t);
  const save = () => record(root, files(), { id: 'a', summary: '当前', revisit: true });
  save();
  const initial = fs.readFileSync(index, 'utf8');
  for (const field of ['cwd', 'hostname']) {
    const foreign = initial.replace('\t' + files()[0][field] + '\t', '\tother-' + field + '\t');
    fs.writeFileSync(index, foreign);
    assert.throws(() => show(root), /归属/);
    assert.throws(() => next(root, files()), /归属/);
    assert.throws(save, /归属/);
    assert.equal(fs.readFileSync(index, 'utf8'), foreign);
  }
});

test('陈旧批次、串行写入与损坏索引不会覆盖记录', t => {
  const { root, files, index } = fixture(t);
  const row = files()[0], data = { id: 'a', summary: '保留' };
  for (const bad of [{ cwd: root + 'x' }, { hostname: 'unrelated-' + row.hostname }]) {
    assert.throws(() => record(root, [{ ...row, ...bad }], data), /归属/);
  }
  record(root, files(), data);
  const first = fs.readFileSync(index);
  assert.throws(() => record(root, files(), data), /候选/);
  assert.throws(() => record(root, files(), { ...data, summary: '换\n行' }), /单行/);
  fs.mkdirSync(index + '.lock');
  assert.throws(() => record(root, files(), data), /写入中/);
  fs.rmdirSync(index + '.lock');
  assert.deepEqual(fs.readFileSync(index), first);
  fs.writeFileSync(index, 'broken\n');
  assert.throws(() => record(root, files(), data), /不完整/);
  assert.equal(fs.readFileSync(index, 'utf8'), 'broken\n');
});

test('从已限定列表走通命令行，空输入或混合客户端不触发隐式发现', t => {
  const { root, raw } = fixture(t);
  function run(tool, args, input) {
    return spawnSync(process.execPath, [fileURLToPath(new URL('../skills/dev/' + tool, import.meta.url)), ...args],
      { cwd: root, encoding: 'utf8', input, windowsHide: true });
  }
  const ls = 'dev-session-history/scripts/session-files.mjs', idx = 'dev-reflect/scripts/session-index.mjs';
  const a = run(ls, ['--client', 'agy'], JSON.stringify(raw));
  assert.equal(a.status, 0, a.stderr);
  assert.doesNotMatch(a.stdout, /NEVER_OUTPUT|private\.jsonl/);
  assert.equal(run(ls, ['--client', 'agy'], '').status, 1);
  const b = run(ls, ['--client', 'codex', '--json'], JSON.stringify(raw));
  assert.equal(b.status, 0, b.stderr);
  assert.equal(JSON.parse(run(idx, ['next'], b.stdout).stdout)[0].id, 'a');
  const c = run(idx, ['record', '--id', 'a', '--summary', '完成'], b.stdout);
  assert.equal(c.status, 0, c.stderr);
  assert.deepEqual(JSON.parse(run(idx, ['next'], b.stdout).stdout), []);
  assert.equal(JSON.parse(run(idx, ['show'], '').stdout)[0].summary, '完成');
  const [item] = JSON.parse(b.stdout);
  assert.throws(() => next(root, [item, { ...item, id: 'b', client: 'pi' }]), /归属/);
});

test('单装、重装和兼容入口不预建记录，保留既有反思索引', t => {
  const { root, raw, index } = fixture(t);
  const installer = fileURLToPath(new URL('../install.mjs', import.meta.url));
  let installWarning;
  function run(script, args, input) {
    const result = spawnSync(process.execPath, [script, ...args], { cwd: root, input, encoding: 'utf8', windowsHide: true });
    assert.equal(result.status, 0, result.stdout + result.stderr);
    if (script === installer) installWarning = result.stderr;
    return result.stdout;
  }
  let session = '.claude/skills/dev-session-history/scripts/session-files.mjs';
  const reflect = '.agents/skills/dev-reflect/scripts/session-index.mjs';
  run(installer, ['install', '--skill', 'dev-session-history']);
  if (process.platform === 'win32' && !fs.existsSync(path.join(root, session))) {
    assert.match(installWarning, /EPERM/);
    fs.symlinkSync(path.join(root, '.agents/skills/dev-session-history'), path.join(root, 'alias'), 'junction');
    session = 'alias/scripts/session-files.mjs';
  }
  const input = run(session, ['--client', 'codex', '--json'], JSON.stringify(raw));
  assert.equal(JSON.parse(input).length, 1);
  assert.ok(!fs.existsSync(path.join(root, reflect)));
  run(installer, ['install', '--skill', 'dev-reflect']);
  assert.deepEqual(JSON.parse(run(reflect, ['show'])), []);
  assert.ok(!fs.existsSync(index));
  assert.match(fs.readFileSync(path.join(root, '.gitignore'), 'utf8'), /\/temp\/skills-hub\//);
  const args = ['record', '--id', 'a', '--summary', '第一批'];
  assert.equal(JSON.parse(run(reflect, args, input)).seq, 1);
  const first = fs.readFileSync(index);
  run(installer, ['install', '--skill', 'dev-reflect', 'dev-session-history']);
  assert.deepEqual(fs.readFileSync(index), first);
  assert.deepEqual(JSON.parse(run(reflect, ['next'], input)), []);
});
