import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const script = fileURLToPath(new URL('../skills/tools/tools-prompt-audit/scripts/inspect.mjs', import.meta.url));
const installer = fileURLToPath(new URL('../install.mjs', import.meta.url));

function snapshot(directory) {
  return fs.readdirSync(directory).sort().map(name => {
    const full = path.join(directory, name);
    const stat = fs.lstatSync(full);
    if (stat.isSymbolicLink()) return [name, fs.readlinkSync(full)];
    return [name, stat.isDirectory() ? snapshot(full) : fs.readFileSync(full)];
  });
}

function fixture(t) {
  const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'tools-prompt-audit-'));
  t.after(() => fs.rmSync(temp, { recursive: true, force: true }));
  const root = path.join(temp, '项目 A');
  fs.mkdirSync(root);
  function write(name, text = '内容相同') {
    const file = path.join(root, name);
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, text);
  }
  function link(name, target) {
    fs.mkdirSync(path.dirname(path.join(root, name)), { recursive: true });
    fs.symlinkSync(path.join(root, target), path.join(root, name), process.platform === 'win32' ? 'junction' : 'dir');
  }
  function run(args, cwd = root) {
    return spawnSync(process.execPath, args, { cwd, encoding: 'utf8', windowsHide: true });
  }
  function inspect(args = [], { status = 0, cwd, cli = script, flags = [] } = {}) {
    const before = snapshot(temp);
    const result = run([...flags, cli, '--project', root, ...args], cwd);
    assert.deepEqual(snapshot(temp), before);
    assert.equal(result.status, status, result.stderr + result.stdout.slice(0, 800));
    assert.doesNotMatch(result.stdout + result.stderr, /DO_NOT_PRINT|项目 A/);
    if (status === 1) {
      assert.equal(result.stdout, '');
      assert.match(result.stderr, /--project/);
      return;
    }
    const output = JSON.parse(result.stdout);
    assert.equal(output.mode, 'static');
    assert.equal(output.complete, status === 0);
    assert.equal(output.skipped.length === 0, output.complete);
    const files = new Map(output.files.map(item => [item.path, item]));
    assert.equal(files.size, output.files.length);
    return { ...output, get: name => files.get(name) };
  }
  return { root, write, link, run, inspect };
}

test('从项目根和包目录启动，区分静态覆盖、导入、路径条件和命令线索', t => {
  const { root, write, inspect } = fixture(t);
  write('AGENTS.md', '[说明](docs/how.md#test)\nnpm run check:pkg -- DO_NOT_PRINT');
  write('docs/how.md', 'npm test');
  write('packages/a/AGENTS.md');
  write('packages/a/AGENTS.override.md');
  write('CLAUDE.md', '@AGENTS.md\n@../DO_NOT_PRINT.md\n~~~\n@other.md\n~~~');
  write('.github/instructions/a.instructions.md', '---\napplyTo: "DO_NOT_PRINT"\n---');
  write('.claude/rules/paths.md', '---\npaths:\n- "DO_NOT_PRINT"\n---');
  write('.cursor/rules/nested/guide.md');
  write('.gemini/settings.json', JSON.stringify({ context: { fileName: ['TEAM.md'] } }));
  write('packages/a/TEAM.md');
  write('.agents/rules/main.md', '---\ntrigger: always_on\n---');
  write('.grok/config.toml', 'DO_NOT_PRINT');
  write('.codex/rules/main.rules', 'DO_NOT_PRINT');
  write('.github/workflows/ci.yml', 'steps:\n  - run: npm run check:pkg');
  write('package.json', JSON.stringify({ scripts: { 'check:pkg': 'DO_NOT_PRINT' } }));
  const rootView = inspect();
  assert.deepEqual(rootView.scopes, ['.']);
  assert.equal(rootView.cwd, '.');
  assert.deepEqual(rootView.get('packages/a/AGENTS.md').hints, ['codex:outside-cwd-chain']);
  const view = inspect(['--cwd', 'packages/a'], { cwd: path.join(root, 'packages/a') });
  assert.equal(view.cwd, 'packages/a');
  assert.deepEqual(view.get('AGENTS.md').hints, ['codex:chain-candidate']);
  assert.deepEqual(view.get('packages/a/AGENTS.md').hints, ['codex:possible-override']);
  assert.deepEqual(view.get('packages/a/AGENTS.override.md').hints, ['codex:chain-candidate']);
  assert.deepEqual(view.get('CLAUDE.md').references, [
    { line: 1, kind: 'import', target: 'AGENTS.md' }, { line: 2, kind: 'import', status: 'unresolved' },
  ]);
  assert.equal(view.get('AGENTS.md').references[0].target, 'docs/how.md');
  assert.deepEqual(view.get('.github/instructions/a.instructions.md').hints, ['applyTo@2']);
  assert.deepEqual(view.get('.claude/rules/paths.md').hints, ['grok:possibly-unscoped', 'paths@2']);
  assert.equal(view.get('.cursor/rules/nested/guide.md').hints, undefined);
  assert.deepEqual(view.get('packages/a/TEAM.md').hints, ['gemini:custom-candidate']);
  assert.deepEqual(view.get('.agents/rules/main.md').hints, ['trigger@2']);
  assert.equal(view.get('.grok/config.toml').kind, 'config');
  assert.equal(view.get('.codex/rules/main.rules').kind, 'rule');
  assert.deepEqual(view.get('package.json').commands, [{ name: 'check:pkg' }]);
  assert.deepEqual(view.get('.github/workflows/ci.yml').commands, [{ name: 'check:pkg', line: 2 }]);
  assert.deepEqual(view.get('AGENTS.md').commands, [{ name: 'check:pkg', line: 2 }]);
});

test('自编和安装同文技能分列，别名只计原件，不跟随链接或读取历史及凭据', t => {
  const { root, write, link, inspect } = fixture(t);
  write('skills/demo/SKILL.md');
  write('team-skills/demo/SKILL.md');
  write('.agents/skills/demo/SKILL.md');
  write('.agents/skills/demo/references/example.md');
  link('.claude/skills/demo', '.agents/skills/demo');
  write('../outside/DO_NOT_PRINT.md');
  link('external', '../outside');
  link('loop', '.');
  link('broken', 'missing');
  fs.linkSync(path.join(root, '..', 'outside/DO_NOT_PRINT.md'), path.join(root, 'hard.md'));
  for (const dir of ['materials', 'node_modules', 'upstream-skills', '.agents/skills-hub/dev/changes', 'archive',
    'history', '.claude/sessions', 'credentials', 'temp/skills-hub']) write(dir + '/DO_NOT_PRINT.md');
  write('secrets.md', 'DO_NOT_PRINT');
  write('.env', 'DO_NOT_PRINT');
  write('README.md', 'npm test\nnode dangerous.cjs\nnpm run DO_NOT_PRINT');
  write('.claude/settings.local.json', 'DO_NOT_PRINT');
  write('nested/.git', 'gitdir: ../outside');
  write('nested/DO_NOT_PRINT.md');
  write('dangerous.cjs', "require('node:fs').writeFileSync('unexpected', 'DO_NOT_PRINT')");
  write('package.json', '{"scripts":{"test":"node dangerous.cjs"}}');
  write('.githooks/pre-commit', 'node dangerous.cjs');
  write('../watch.cjs', "const fs=require('node:fs'), open=fs.openSync;\n" +
    "fs.openSync = (file,...args) => { if (/(DO_NOT_PRINT|secrets\\.md|\\.env|hard\\.md|pre-commit|settings\\.local)/.test(file)) process.exit(88); return open(file,...args) };");
  const view = inspect([], { status: 2, flags: ['--require', path.join(root, '../watch.cjs')] });
  assert.deepEqual(view.skipped.map(item => item.path).sort(), ['broken', 'external', 'hard.md', 'loop', 'nested']);
  assert.deepEqual(view.get('README.md').commands, [{ name: 'test', line: 1 }, { line: 3 }]);
  inspect(['--scope', 'nested/DO_NOT_PRINT.md'], { status: 1 });
  assert.deepEqual(view.files.filter(item => item.kind === 'skill').map(item => item.path),
    ['.agents/skills/demo/SKILL.md', 'skills/demo/SKILL.md', 'team-skills/demo/SKILL.md']);
  assert.deepEqual(view.get('.agents/skills/demo/SKILL.md').aliases, ['.claude/skills/demo/SKILL.md']);
  assert.deepEqual(view.get('.agents/skills/demo/references/example.md').aliases, ['.claude/skills/demo/references/example.md']);
  inspect(['--scope', 'upstream-skills'], { status: 1 });
  assert.equal(view.get('secrets.md'), undefined);
  assert.deepEqual(view.get('.githooks/pre-commit').hints, ['metadata-only']);
});

test('范围去重，拒绝跨项目路径或链接祖先，解析失败和超限仍交付其他候选', t => {
  const { root, write, link, inspect, run } = fixture(t);
  write('package.json', '{"DO_NOT_PRINT"');
  write('.gemini/settings.json', '{"context":{"fileName":"../DO_NOT_PRINT"}}');
  write('large.md', 'x'.repeat(1024 * 1024 + 1));
  write('packages/a/AGENTS.md', '[范围外](../../docs/home.md)');
  write('docs/home.md');
  write('../outside/DO_NOT_PRINT.md');
  link('via', '../outside');
  const view = inspect(['--scope', 'packages/a', '--scope', 'packages/a/AGENTS.md', '--scope', 'docs/home.md']);
  assert.deepEqual(view.files.map(item => item.path), ['packages/a/AGENTS.md', 'docs/home.md']);
  assert.equal(view.get('packages/a/AGENTS.md').references[0].target, 'docs/home.md');
  const sub = inspect(['--scope', 'packages/a']);
  assert.equal(sub.files.length, 1);
  assert.equal(sub.files[0].references[0].status, 'unresolved');
  const partial = inspect([], { status: 2 });
  assert.deepEqual(partial.skipped.map(item => item.path).sort(), ['.gemini/settings.json', 'large.md', 'package.json', 'via']);
  assert.equal(partial.get('docs/home.md').kind, 'doc');
  for (const args of [['--scope', '..'], ['--scope', 'via/DO_NOT_PRINT.md'], ['--scope', 'materials/x'],
    ['--cwd', 'via'], ['--cwd', path.dirname(root)], ['--project', root], ['--unknown'], ['--scope']]) {
    inspect(args, { status: 1 });
  }
  assert.equal(run([script, '--help']).status, 0);
  assert.equal(run([script]).status, 1);
});

test('重复命令超过线索上限时保留已盘点的文件并报告缺口', t => {
  const { inspect, write } = fixture(t);
  write('AGENTS.md', 'npm test\n'.repeat(10001));
  write('README.md');
  const view = inspect([], { status: 2 });
  assert.equal(view.get('AGENTS.md').commands.length, 10000);
  assert.equal(view.get('README.md').kind, 'doc');
  assert.match(view.skipped[0].reason, /10000/);
});

test('单独安装 tools-prompt-audit 即可在临时项目执行只读盘点', t => {
  const { root, run, inspect, write } = fixture(t);
  write('AGENTS.md', 'npm test');
  const result = run([installer, 'install', '--skill', 'tools-prompt-audit']);
  assert.equal(result.status, 0, result.stderr);
  assert.deepEqual(fs.readdirSync(path.join(root, '.agents/skills')), ['tools-prompt-audit']);
  const cli = path.join(root, '.agents/skills/tools-prompt-audit/scripts/inspect.mjs');
  assert.deepEqual(fs.readFileSync(cli), fs.readFileSync(script));
  const settings = fs.readFileSync(path.join(root, '.agents/skills/tools-prompt-audit/agents/openai.yaml'), 'utf8');
  assert.match(settings, /^policy:\r?\n +allow_implicit_invocation: false\r?$/m);
  assert.equal(fs.existsSync(path.join(root, '.claude/settings.json')), false);
  assert.equal(fs.existsSync(path.join(root, '.codex/config.toml')), false);
  const view = inspect([], { cli });
  assert.deepEqual(view.get('AGENTS.md').commands, [{ name: 'test', line: 1 }]);
  const alias = '.claude/skills/tools-prompt-audit/SKILL.md';
  const skipped = process.platform === 'win32' && result.stderr.includes('EPERM');
  assert.equal(fs.existsSync(path.join(root, alias)), !skipped);
  assert.deepEqual(view.get('.agents/skills/tools-prompt-audit/SKILL.md').aliases, skipped ? [] : [alias]);
});
