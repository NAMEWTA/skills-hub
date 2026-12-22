import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { markdownDestinations, localTarget, runtimeIssues, unreachableMarkdown, checkScriptFormats, check } from '../scripts/validate.mjs';
import { temporary, write } from './helpers.mjs';
import { createInstaller, regularFiles, licenseBundleFiles } from '../install.mjs';

test('packaged npm lockfiles recognize only integrity-pinned canonical tarball URLs', () => {
  const resolved = 'https://registry.npmjs.org/@fixture/alpha/-/alpha-1.2.3.tgz';
  const lockfile = info => JSON.stringify({lockfileVersion:3,packages:{'node_modules/@fixture/alpha':info}});
  const metadata = {version:'1.2.3',resolved,integrity:'sha512-'+'A'.repeat(86)+'=='};
  assert.deepEqual(runtimeIssues(lockfile(metadata),{npmLockfile:true}),[]);
  assert.ok(runtimeIssues(lockfile(metadata)).length);
  assert.ok(runtimeIssues(lockfile({...metadata,integrity:''}),{npmLockfile:true}).length);
  assert.ok(runtimeIssues(lockfile({...metadata,resolved:resolved.replace('1.2.3','2.0.0')}),{npmLockfile:true}).length);
});

test('only the Lean tool guide may give the pinned extractor download command', () => {
  const fixed = 'https://raw.githubusercontent.com/cursor/plugins/2c2c4f1991c216e7e861971c072ce52c1fb5a8e0/harness/pstack/claude-code/skills/statechart/scripts/lean/Extract.lean';
  const opts = { leanToolGuide: true };
  assert.deepEqual(runtimeIssues('curl --output Extract.lean '+fixed, opts), []);
  assert.ok(runtimeIssues(fixed).length);
  assert.ok(runtimeIssues(fixed.replace(/\/[0-9a-f]{40}\//, '/main/'), opts).length);
  assert.ok(runtimeIssues('pstack '+fixed, opts).length);
});
test('only root material source twins are excluded from Markdown closure; navigation and incoming links remain checked', t => {
  const root = temporary(t);
  const entry = write(path.join(root, 'skills/dev/dev-sample/SKILL.md'), '---\nname: dev-sample\ndescription: 示例任务。\n---\n# 示例\n');
  write(path.join(root, 'LICENSE'), '许可\n');
  for (const name of licenseBundleFiles) write(path.join(root, 'licenses', name), '许可\n');
  const manifest = write(path.join(root, 'materials/sample/manifest.tsv'), 'fixture\n');
  for (const tree of ['upstream', 'zh']) {
    write(path.join(root, 'materials/sample', tree, 'README.md'), '[来源自己的失效链接](missing.md)\n[范围外链接](../../../../../../outside.md)\n');
    write(path.join(root, 'materials/sample', tree, '.agents/skills/source/SKILL.md'), '[缺链](not-installed.md)\n');
  }
  write(path.join(root, 'README.md'), '[清单](materials/sample/manifest.tsv)\n');
  write(path.join(root, 'docs/resources.md'), '[清单](../materials/sample/manifest.tsv)\n');
  const inspect = () => check(root, { output() {} });
  assert.deepEqual(inspect(), []);
  const materialIndex = write(path.join(root, 'materials/README.md'), '[项目清单](missing-project/manifest.tsv)\n');
  assert.ok(inspect().some(e=>e.startsWith(path.join('materials','README.md')) && e.includes('missing link target')));
  write(materialIndex, '[项目清单](sample/manifest.tsv)\n');
  assert.deepEqual(inspect(), []);
  assert.deepEqual(createInstaller({repository:root}).catalog().map(s=>s.name), ['dev-sample']);
  fs.unlinkSync(manifest);
  assert.equal(inspect().filter(e=>/missing link target:.*materials\/sample\/manifest.tsv/.test(e)).length, 2);
  write(manifest, 'fixture\n');
  write(path.join(root, 'docs/broken.md'), '[普通文档](missing.md)\n');
  assert.ok(inspect().some(e=>e.startsWith(path.join('docs','broken.md')) && e.includes('missing link target')));
  fs.unlinkSync(path.join(root, 'docs/broken.md'));
  const nested = write(path.join(root, 'skills/dev/dev-sample/materials/nested.md'), '[技能内缺链](missing.md)\n');
  assert.ok(inspect().some(e=>e.includes('nested.md') && e.includes('no local link path')));
  fs.appendFileSync(entry, '[技能内资料](materials/nested.md)\n');
  assert.ok(inspect().some(e=>e.includes('nested.md') && e.includes('missing link target')));
  write(nested, '完整说明\n'); assert.deepEqual(inspect(), []);
});

function fixture(t) {
  const root = temporary(t, 'skills-hub-links-');
  const skill = path.join(root, 'dev-sample');
  const entry = write(path.join(skill, 'SKILL.md'), '# 示例\n');
  const reference = write(path.join(skill, 'references/完整说明.md'), '# 完整说明\n');
  return { root, skill, entry, reference };
}

test('upstream packages preserve metadata, licenses and dynamic guides while still checking local links and Chinese entry', t => {
  const root = temporary(t);
  write(path.join(root, 'LICENSE'), '许可\n');
  for (const name of licenseBundleFiles) write(path.join(root, 'licenses', name), '许可\n');
  const prefix = path.join(root, 'upstream-skills/zh-sample');
  const header = '---\nname: zh-sample\ndescription: 独立中文上游技能。\nlicense: Apache-2.0\nmetadata:\n  author: original\n  version: "1"\n---\n';
  const entry = write(path.join(prefix, 'SKILL.md'), header + '# 中文入口\n[来源](https://github.com/example/upstream)\n');
  write(path.join(prefix, 'LICENSE'), 'Original upstream license\n');
  write(path.join(prefix, 'guides/topic.md'), '# 由 CLI 按 ID 获取的指南\n');
  write(path.join(prefix, 'scripts/tool.sh'), '#!/bin/sh\nprintf "upstream"\n');
  const inspect = () => check(root, { output() {} });
  assert.deepEqual(inspect(), []);
  fs.appendFileSync(entry, '[遗漏资源](missing.md)\n');
  assert.match(inspect().join('\n'), /missing link target/);
  write(entry, header.replace('独立中文上游技能。', 'English only') + '# 中文入口\n');
  assert.match(inspect().join('\n'), /expected Chinese description/);
  write(entry, header.replace('license: Apache-2.0', 'description: 重复\nlicense: Apache-2.0') + '# 中文入口\n');
  assert.match(inspect().join('\n'), /duplicate metadata/);
});

test('repository checks skip root temp preparations and still inspect skill-local temp directories', t => {
  const root = temporary(t);
  write(path.join(root, 'LICENSE'), '许可\n');
  for (const name of licenseBundleFiles) write(path.join(root, 'licenses', name), '许可\n');
  const skill = path.join(root, 'skills/dev/dev-sample');
  write(path.join(skill, 'SKILL.md'), '---\nname: dev-sample\ndescription: 本地示例。\n---\n[说明](temp/note.md)\n');
  for (const directory of [path.join(root, 'temp/skills-hub/dev/prepare'), path.join(skill, 'temp')]) {
    write(path.join(directory, 'sample.ts'), 'export {};\n');
    write(path.join(directory, 'note.md'), '[示例](missing.md)\n');
  }
  const failures = check(root, { output() {} }).map(message => message.replaceAll('\\', '/'));
  assert.equal(failures.length, 2, failures.join('\n'));
  assert.ok(failures.some(message => message.startsWith('skills/dev/dev-sample/temp/sample.ts:')));
  assert.ok(failures.some(message => message.startsWith('skills/dev/dev-sample/temp/note.md:')));
});

test('a full local Chinese resource is resolvable', (t) => {
  const f = fixture(t);
  const destinations = markdownDestinations('参见 [完整说明](references/完整说明.md#设计)。');
  assert.equal(destinations.length, 1);
  const { target, error } = localTarget(f.entry, destinations[0], f.skill);
  assert.equal(error, null); assert.equal(target, fs.realpathSync(f.reference));
});
test('reference-style and HTML links are checked', (t) => {
  const f = fixture(t);
  const body = '[方法][details]\n\n[details]: references/完整说明.md "说明"\n<a href="references/missing.md">另一个</a>';
  const destinations = markdownDestinations(body);
  assert.ok(destinations.includes('references/完整说明.md')); assert.ok(destinations.includes('references/missing.md'));
  assert.match(localTarget(f.entry, 'references/missing.md', f.skill).error, /missing/);
});
test('an existing sibling file cannot satisfy standalone installation', (t) => {
  const f = fixture(t); write(path.join(f.root, 'dev-other/SKILL.md'), '# 兄弟技能\n');
  assert.match(localTarget(f.entry, '../dev-other/SKILL.md', f.skill).error, /escapes/);
});
test('encoded parent traversal is rejected', (t) => {
  const f = fixture(t); assert.match(localTarget(f.entry, '%2e%2e/private.txt', f.skill).error, /escapes/);
});
test('external references cannot hide in alternate link syntax', () => {
  for (const body of [
    '[说明](https://docs.example.edu/reference)', '[说明][a]\n[a]: //docs.example.edu/reference',
    '<a href="https://docs.example.edu/reference">说明</a>', '[说明](file:///some/other/repository/reference.md)',
    '```sh\ncurl https://docs.example.edu/reference\n```',
  ]) assert.ok(runtimeIssues(body).length > 0, body);
});
test('loopback and reserved operational examples are not document dependencies', () => {
  for (const url of ['http://127.0.0.1:8080/health', 'http://[::1]:8080/', 'https://service.invalid/api']) assert.deepEqual(runtimeIssues(`\`\`\`sh\ncurl ${url}\n\`\`\``), [], url);
  assert.ok(runtimeIssues('https://localhost.remote.example.edu/').length > 0);
});
test('provenance is rejected even without a link', () => {
  assert.ok(runtimeIssues('此方法来自 Matt Pocock。').length > 0);
  assert.deepEqual(runtimeIssues('使用本地完整参考，按规格完成实现后验证。'), []);
});

test('only the project inventory exclusion can name the independent package directory', () => {
  const pattern = '/^(?:materials|upstream-skills|dist)$/i';
  const options = { promptInventory: true };
  assert.deepEqual(runtimeIssues(pattern, options), []);
  assert.ok(runtimeIssues(pattern).length);
  assert.ok(runtimeIssues(pattern + ' // upstream', options).length);
  assert.ok(runtimeIssues('upstream-skills/example', options).length);
});

test('only the Clash override may use its two network service URLs', () => {
  const options = { clashOverride: true };
  for (const url of ['https://1.1.1.1/dns-query', 'https://www.gstatic.com/generate_204']) {
    assert.deepEqual(runtimeIssues('const endpoint = "' + url + '";', options), []);
    assert.ok(runtimeIssues(url).length);
    assert.ok(runtimeIssues('[外部资料](' + url + ')', options).length);
    assert.ok(runtimeIssues(url + '/other', options).length);
  }
});
test('a URL parser origin does not allow external document dependencies', () => {
  const literal = 'const origin = "https://github.com/";';
  assert.deepEqual(runtimeIssues(literal, { allowServicePrefixes: true }), []);
  assert.deepEqual(runtimeIssues('`https://github.com/${owner}/${repo}/pull/${number}`', { allowServicePrefixes: true }), []);
  assert.ok(runtimeIssues(literal).length > 0);
  assert.ok(runtimeIssues('[资料](https://github.com/)', { allowServicePrefixes: true }).length > 0);
  assert.ok(runtimeIssues('"https://github.com/example/repo"', { allowServicePrefixes: true }).length > 0);
});
test('a resource index connects all full references', (t) => {
  const f = fixture(t); const index = write(path.join(f.skill, 'references/index.md'), '# 索引\n');
  const graph = new Map([[fs.realpathSync(f.entry), new Set([fs.realpathSync(index)])], [fs.realpathSync(index), new Set([fs.realpathSync(f.reference)])]]);
  assert.deepEqual(unreachableMarkdown(f.skill, graph), new Set());
  graph.set(fs.realpathSync(index), new Set());
  assert.deepEqual(unreachableMarkdown(f.skill, graph), new Set([fs.realpathSync(f.reference)]));
});
test('a nested fence example does not create a fake resource link', () => {
  const body = '````markdown\n```text\n```\n[示例](not-a-real-resource.md)\n````\n[真实](references/完整说明.md)';
  assert.deepEqual(markdownDestinations(body), ['references/完整说明.md']);
});
test('inline Markdown and HTML examples are not resource links; actual links still resolve', () => {
  const text = '`[output](/abs/output.html)` and `<a href="example.html">Example</a>`; ``<a href="with`tick.html">``\n[real](references/real.md) and [`API`](references/api.md)';
  assert.deepEqual(markdownDestinations(text), ['references/real.md', 'references/api.md']);
  assert.deepEqual(markdownDestinations('Unclosed ` example [actual](real.md)'), ['real.md']);
});
test('HTML entities cannot hide an external reference', () => {
  for (const body of ['<a href="https&colon;&sol;&sol;docs.example.edu/reference">说明</a>', '[说明](&#x68;ttps://docs.example.edu/reference)']) assert.ok(runtimeIssues(body).length > 0, body);
});
test('script format checking rejects Python, shell, TypeScript and disguised launchers but preserves archived data', (t) => {
  const root = temporary(t, 'skills-hub-script-format-');
  for (const file of ['scripts/check.py', 'skills/dev/dev-sample/scripts/run.sh', 'tests/sample.ts']) write(path.join(root, file), 'old runtime');
  for (const file of ['scripts/check.mjs', 'skills/dev/dev-sample/assets/example.js']) write(path.join(root, file), 'data or JavaScript');
  const originals = new Map();
  for (const tree of ['upstream', 'zh']) for (const file of ['source.py', 'run.sh', 'types.ts', '.agents/skills/source/scripts/run.py', '.agents/skills/source/SKILL.md', '.github/workflows/check.yml', 'AGENTS.md']) {
    const filename = write(path.join(root, 'materials/sample', tree, file), '#!/bin/sh\r\nSource instructions and identifiers stay unchanged\r\n');
    originals.set(filename, fs.readFileSync(filename));
  }
  write(path.join(root, 'scripts/hidden-shell'), '#!/bin/sh\nexit 0\n');
  write(path.join(root, 'scripts/disguised.mjs'), '#!/bin/bash\nexit 0\n');
  write(path.join(root, 'scripts/extensionless-node'), '#!/usr/bin/env node\n');
  write(path.join(root, '.githooks/pre-commit'), '#!/usr/bin/env node\n');
  write(path.join(root, 'skills/dev/dev-sample/materials/hidden.py'), 'old runtime');
  const failures = checkScriptFormats(root);
  assert.equal(failures.length, 7); assert.ok(failures.every((failure) => !failure.startsWith('materials/')));
  for (const [filename, bytes] of originals) assert.deepEqual(fs.readFileSync(filename), bytes);
});

test('source scripts and nested upstream skills are neither discovered nor installed', t => {
  const root = temporary(t); const project = temporary(t);
  write(path.join(root, 'skills/dev/dev-sample/SKILL.md'), '---\nname: dev-sample\ndescription: 本地示例。\n---\n# 本地方法\n');
  const originals = new Map();
  for (const tree of ['upstream', 'zh']) for (const file of ['source.py', 'run.sh', 'types.ts', '.agents/skills/dev-upstream/SKILL.md', '.agents/skills/dev-upstream/scripts/run.sh', 'AGENTS.md']) {
    const filename = write(path.join(root, 'materials/sample', tree, file), 'Immutable upstream data\r\n'); originals.set(filename, fs.readFileSync(filename));
  }
  const installer = createInstaller({ repository: root });
  const selected = installer.catalog(); assert.deepEqual(selected.map(s => s.name), ['dev-sample']);
  const result = installer.apply(selected, project);
  assert.deepEqual(result.actions.map(a => a.name), ['dev-sample']);
  assert.deepEqual(regularFiles(path.join(project, '.agents/skills')).map(file => path.relative(path.join(project, '.agents/skills'), file).split(path.sep).join('/')), ['dev-sample/SKILL.md']);
  assert.equal(fs.existsSync(path.join(project, 'materials')), false);
  for (const [filename, bytes] of originals) assert.deepEqual(fs.readFileSync(filename), bytes);
});
