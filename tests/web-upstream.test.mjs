import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync, readlinkSync, realpathSync, renameSync } from 'node:fs';
import { basename, isAbsolute, join, relative, sep } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { queryMaterials, readMaterials } from '../scripts/materials-manifest.mjs';
import { createInstaller, select } from '../install.mjs';
import { temporary } from './helpers.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const project = 'modern-web-guidance';
const read = (...parts) => readFileSync(join(root, ...parts), 'utf8');
const runtime = name => 'upstream-skills/zh-' + name;

test('A single Web installation upgrades the moved Tooltip guide with its group and preserves the old copy only in backup', t => {
  const workspace = realpathSync(temporary(t));
  const installer = createInstaller();
  const catalog = installer.catalog();
  const name = 'zh-modern-web-guidance';
  const installed = join(workspace, '.agents/skills', name);
  const current = 'guides/ui-components/tooltip.md';
  const previous = 'guides/ui-behaviors/interest-triggered-tooltips.md';
  const contents = read(runtime(project), current);
  installer.apply(select(catalog, [], [name]), workspace);
  assert.deepEqual(readdirSync(join(workspace, '.agents/skills')), [name]);
  // The move retained the upstream blob. Reproduce that earlier path in this project.
  renameSync(join(installed, current), join(installed, previous));
  const group = select(catalog, ['upstream-skills']);
  const { actions, backup, persistence } = installer.apply(group, workspace);
  assert.equal(actions.find(item => item.name === name).kind, 'replace');
  assert.deepEqual(persistence.map(item => [item.path, item.action]), [
    ['.agents/skills-hub/AGENTS.md', 'preserve'],
    ['.gitignore', 'create'],
    ['.agents/skills-hub/version.json', 'preserve'],
  ]);
  assert.deepEqual(readdirSync(join(workspace, '.agents/skills-hub')).sort(), ['AGENTS.md', 'version.json']);
  assert.equal(readFileSync(join(backup, name, previous), 'utf8'), contents);
  assert.equal(existsSync(join(installed, previous)), false);
  assert.equal(readFileSync(join(installed, current), 'utf8'), contents);
  for (const { name, destination, link } of actions) {
    if (link.kind === 'skipped') {
      assert.equal(process.platform, 'win32');
      continue;
    }
    const alias = join(workspace, '.claude/skills', name);
    assert.equal(isAbsolute(readlinkSync(alias)), false);
    assert.equal(realpathSync(alias), realpathSync(destination));
  }
  const again = installer.apply(group, workspace);
  assert.equal(again.backup, null);
  assert.ok(again.actions.every(item => item.kind === 'unchanged'));
});

test('Web and Chrome ship their reviewed documents under distinct installation names', () => {
  const rows = queryMaterials(readMaterials(root), { project });
  for (const name of [project, 'chrome-extensions']) {
    const selected = rows.filter(row => row.path.startsWith(name + '/'));
    const dir = join(root, runtime(name));
    const files = readdirSync(dir, { recursive: true, withFileTypes: true })
      .filter(entry => entry.isFile())
      .map(entry => relative(dir, join(entry.parentPath, entry.name)).split(sep).join('/'));
    assert.deepEqual(files.sort(), selected.map(row => row.path.slice(name.length + 1)).sort());
    for (const row of selected) {
      const file = row.path.slice(name.length + 1);
      assert.equal(row.runtime_paths, runtime(name) + '/' + file);
      assert.equal(row.runtime_reviewed_blob, row.source_git_blob, row.path);
      let expected = read('materials', project, row.zh_path);
      if (file === 'SKILL.md') expected = expected.replace('name: ' + name, 'name: zh-' + name);
      if (name === 'chrome-extensions' && ['SKILL.md', 'references/extensions/prompt-api.md'].includes(file)) {
        expected = expected.replace('`modern-web-guidance` 技能', '`zh-modern-web-guidance` 技能');
        assert.match(expected, /`zh-modern-web-guidance` 技能/);
      }
      // These two installed guides already omit trailing spaces in comments.
      if (['guides/performance/conditional-async-dependencies.md', 'guides/ui-behaviors/scroll-snap-realtime-feedback.md'].includes(file)) {
        expected = expected.trimEnd().replace(/^( *\/\/.*?)[ \t]+$/gm, '$1') + '\n';
      }
      const content = read(row.runtime_paths);
      assert.equal(content, expected, row.path);
      for (const [, reference] of content.matchAll(/`(references\/extensions\/[\w-]+\.md)`/g)) {
        assert.ok(files.includes(reference), row.path + ' → ' + reference);
      }
    }
  }
});

test('Web retrieval IDs resolve unambiguously within the installed guide tree', () => {
  const dir = runtime(project);
  const paths = readdirSync(join(root, dir, 'guides'), { recursive: true })
    .filter(file => file.endsWith('.md'));
  const ids = new Set(paths.map(file => basename(file, '.md')));
  assert.equal(ids.size, paths.length);
  for (const id of ['tooltip', 'skeleton']) assert.ok(ids.has(id), id);
  assert.ok(!ids.has('interest-triggered-tooltips'));
  const entry = read(dir, 'SKILL.md');
  assert.match(entry, /npx -y modern-web-guidance@latest search "<query>" --skill-version \d{4}_\d{2}_\d{2}-[a-f0-9]{8}/);
  assert.match(entry, /list --categories.*list -c <name>/);
  for (const file of paths) {
    const content = read(dir, 'guides', file);
    assert.doesNotMatch(content, /interest-triggered-tooltips/, file);
    for (const [, requested] of content.matchAll(/modern-web-guidance@latest retrieve "([^"]+)"/g)) {
      for (const id of requested.split(',')) assert.ok(ids.has(id.trim()), file + ' → ' + id);
    }
  }
});
