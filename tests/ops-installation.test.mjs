import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { createInstaller, repositoryRoot } from '../install.mjs';

const names = ['workflow', 'inventory', 'execute', 'inspect', 'diagnose', 'maintain', 'recover', 'deploy', 'history', 'runbook'].map(name => 'ops-' + name).sort();
const navigation = '.agents/skills-hub/ops/AGENTS.md';
function temporary(t) {
  const root = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'skills-hub-ops-install-')));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  return root;
}
function command(root, ...args) {
  return spawnSync(process.execPath, [path.join(repositoryRoot, 'install.mjs'), ...args], { cwd: root, encoding: 'utf8' });
}
function success(result) { assert.equal(result.status, 0, result.stdout + result.stderr); }
function files(root) {
  const result = [];
  function visit(directory, prefix = '') {
    for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
      const relative = prefix ? `${prefix}/${entry.name}` : entry.name;
      if (entry.isDirectory()) visit(path.join(directory, entry.name), relative);
      else if (entry.isFile()) result.push(relative);
    }
  }
  visit(root);
  return result.sort();
}
function skillLinks(root, selected, result) {
  const skipped = result.stdout.split(/\r?\n/).filter(line => /\|\s+skipped\s+/.test(line))
    .map(line => line.split('|')[0].trim().split(/\s+/).at(-1));
  if (skipped.length) {
    assert.equal(process.platform, 'win32');
    assert.match(result.stderr, /EPERM/);
    assert.ok(skipped.every(name => selected.includes(name)));
  }
  const linked = selected.filter(name => !skipped.includes(name));
  assert.deepEqual(fs.readdirSync(path.join(root, '.claude/skills')).sort(), linked);
  for (const name of linked) {
    const alias = path.join(root, '.claude/skills', name);
    assert.equal(fs.lstatSync(alias).isSymbolicLink(), true);
    assert.equal(fs.realpathSync(alias), fs.realpathSync(path.join(root, '.agents/skills', name)));
  }
}

test('ops domain is discovered and installs complete resources with only its navigation', t => {
  const root = temporary(t);
  const skills = createInstaller().catalog().filter(skill => skill.domain === 'ops');
  assert.deepEqual(skills.map(skill => skill.name).sort(), names);
  success(command(root, 'install', '--domain', 'ops', '--dry-run'));
  assert.deepEqual(files(root), []);
  const installed = command(root, 'install', '--domain', 'ops');
  success(installed);
  assert.deepEqual(fs.readdirSync(path.join(root, '.agents/skills')).sort(), names);
  skillLinks(root, names, installed);
  assert.deepEqual(files(root).filter(file => !file.startsWith('.agents/skills/')), ['.agents/skills-hub/AGENTS.md', navigation, '.agents/skills-hub/version.json', '.gitignore']);
  for (const skill of skills) {
    const installed = path.join(root, '.agents/skills', skill.name);
    for (const file of files(skill.source)) assert.deepEqual(fs.readFileSync(path.join(installed, file)), fs.readFileSync(path.join(skill.source, file)), `${skill.name}/${file}`);
  }
});

test('one ops skill does not install workflow or its other method owners', t => {
  const root = temporary(t);
  const installed = command(root, 'install', '--skill', 'ops-history');
  success(installed);
  assert.deepEqual(fs.readdirSync(path.join(root, '.agents/skills')), ['ops-history']);
  skillLinks(root, ['ops-history'], installed);
  assert.deepEqual(files(root).filter(file => !file.startsWith('.agents/skills/')), ['.agents/skills-hub/AGENTS.md', navigation, '.agents/skills-hub/version.json', '.gitignore']);
});

test('deployment is selected explicitly under ops and preserves existing dev releases', t => {
  const root = temporary(t);
  const release = path.join(root, '.agents/skills-hub/dev/deploy/prod/releases/previous.md');
  fs.mkdirSync(path.dirname(release), { recursive: true });
  fs.writeFileSync(release, '# Existing release evidence\n');
  assert.equal(createInstaller().catalog().some(skill => skill.name === 'dev-deploy'), false);
  const initial = command(root, 'install', '--skill', 'ops-deploy');
  success(initial);
  assert.deepEqual(fs.readdirSync(path.join(root, '.agents/skills')), ['ops-deploy']);
  success(command(root, 'install', '--skill', 'ops-deploy', 'ops-execute'));
  assert.deepEqual(fs.readdirSync(path.join(root, '.agents/skills')).sort(), ['ops-deploy', 'ops-execute']);
  assert.equal(fs.readFileSync(release, 'utf8'), '# Existing release evidence\n');
});

test('ops does not initialize other domains or alter existing instructions and skills', t => {
  const root = temporary(t);
  fs.mkdirSync(path.join(root, '.agents/skills/custom-skill'), { recursive: true });
  for (const name of ['dev', 'system']) fs.mkdirSync(path.join(root, '.agents/skills-hub', name), { recursive: true });
  const originals = new Map([
    ['AGENTS.md', '# User instructions\r\n'],
    ['.agents/skills-hub/dev/AGENTS.md', 'unrelated dev entry'],
    ['.agents/skills-hub/system/AGENTS.md', 'unrelated system entry'],
    ['.agents/workspace', 'unrelated workspace entry'],
    ['.agents/skills/custom-skill/SKILL.md', '# Existing private skill\n'],
  ]);
  for (const [file, content] of originals) fs.writeFileSync(path.join(root, file), content);
  success(command(root, 'install', '--domain', 'ops'));
  for (const [file, content] of originals) assert.equal(fs.readFileSync(path.join(root, file), 'utf8'), content);
});

test('ops reinstall refreshes only managed navigation and preserves all business facts', t => {
  const root = temporary(t);
  success(command(root, 'install', '--skill', 'ops-inventory'));
  const request = path.join(root, '.agents/skills-hub/ops/runs/existing/run.md');
  fs.mkdirSync(path.dirname(request), { recursive: true });
  fs.writeFileSync(request, '# Existing facts\r\n');
  const nav = path.join(root, navigation);
  fs.writeFileSync(nav, '# Old managed navigation\n');
  success(command(root, 'install', '--skill', 'ops-inventory'));
  assert.deepEqual(fs.readFileSync(nav), fs.readFileSync(path.join(repositoryRoot, 'scripts/persistence/ops.md')));
  const mtime = fs.statSync(nav, { bigint: true }).mtimeNs;
  success(command(root, 'install', '--skill', 'ops-inventory'));
  assert.equal(fs.statSync(nav, { bigint: true }).mtimeNs, mtime);
  assert.equal(fs.readFileSync(request, 'utf8'), '# Existing facts\r\n');
  assert.equal(fs.existsSync(path.join(root, '.agents/skills-hub/ops/registry')), false);
});

test('ops navigation write failure rolls back selected skills and preserves existing data', t => {
  const root = temporary(t);
  const selected = createInstaller().catalog().filter(skill => skill.name === 'ops-workflow');
  const installed = path.join(root, '.agents/skills/ops-workflow');
  fs.mkdirSync(installed, { recursive: true });
  fs.writeFileSync(path.join(installed, 'local.md'), 'original private changes');
  fs.mkdirSync(path.join(root, '.agents/skills-hub/ops/projects'), { recursive: true });
  fs.writeFileSync(path.join(root, '.agents/skills-hub/ops/projects/known.md'), 'actual project knowledge');
  const installer = createInstaller({ fsOps: { ...fs, openSync(filename, ...args) {
    if (filename === path.join(root, navigation)) throw new Error('fixture navigation unavailable');
    return fs.openSync(filename, ...args);
  } } });
  assert.throws(() => installer.apply(selected, root, true), /rolled back.*navigation unavailable/);
  assert.equal(fs.readFileSync(path.join(installed, 'local.md'), 'utf8'), 'original private changes');
  assert.equal(fs.readFileSync(path.join(root, '.agents/skills-hub/ops/projects/known.md'), 'utf8'), 'actual project knowledge');
  assert.equal(fs.existsSync(path.join(root, navigation)), false);
});

test('ops navigation symlink is rejected before any selected skill is installed', t => {
  const root = temporary(t);
  const outside = temporary(t);
  fs.mkdirSync(path.join(root, '.agents/skills-hub'), { recursive: true });
  fs.symlinkSync(outside, path.join(root, '.agents/skills-hub/ops'), process.platform === 'win32' ? 'junction' : 'dir');
  const result = command(root, 'install', '--skill', 'ops-inspect');
  assert.notEqual(result.status, 0);
  assert.deepEqual(files(outside), []);
  assert.equal(fs.existsSync(path.join(root, '.agents/skills')), false);
});
