import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { catalog, repositoryRoot } from '../install.mjs';
import { duplicateResourceIssues } from '../scripts/validate.mjs';
import { temporary, write } from './helpers.mjs';

test('团队设置和派遣各有唯一入口，开发与 Home 不再维护团队模板', () => {
  const dir = path.join(repositoryRoot,'skills/dev');
  const files = fs.readdirSync(dir,{recursive:true}).filter(p => /\.(?:md|yaml)$/.test(p));
  const agents = catalog().filter(item => item.domain === 'agents');
  assert.deepEqual(agents.map(item => item.name).sort(), ['agents-dispatch','agents-team-setup']);
  assert.ok(fs.existsSync(path.join(repositoryRoot,'skills/agents/agents-team-setup/assets/team.md')));
  assert.ok(fs.existsSync(path.join(repositoryRoot,'skills/agents/agents-dispatch/references/host-resources.md')));
  assert.ok(!fs.existsSync(path.join(dir,'dev-team-setup')));
  for (const file of ['assets/team.md','assets/dispatch.md','references/dispatch.md']) {
    assert.ok(!fs.existsSync(path.join(repositoryRoot,'skills/home/home-setup',file)));
  }
  const home = path.join(repositoryRoot, 'skills/home');
  for (const file of fs.readdirSync(home, { recursive: true }).filter(p => p.endsWith('.md'))) {
    const body = fs.readFileSync(path.join(home, file), 'utf8');
    assert.doesNotMatch(body, /context\/(?:team(?:\.md|\/)|dispatch\.md)/, file);
  }
  assert.ok(!fs.existsSync(path.join(dir,'dev-setup')));
  for (const file of files) {
    const text = fs.readFileSync(path.join(dir,file),'utf8');
    assert.doesNotMatch(text,/context\/(?:environment\.md|team\/)|\bdev-(?:team-)?setup\b/,file);
  }
});

test('重复方法改名或仅修改链接仍被拒绝', t => {
  const source = temporary(t);
  const method = '# 完整方法\n' + '完整步骤与判断标准。'.repeat(40);
  write(path.join(source, 'references/a.md'), method + '[示例](one.md)');
  write(path.join(source, 'references/renamed.md'), method + '[示例](two.md)');
  assert.equal(duplicateResourceIssues([{ domain: 'dev', source }]).length, 1);
});

test('每个自有包只暴露一个可由宿主递归发现的技能入口', () => {
  for (const { domain, source } of catalog()) {
    if (domain === 'upstream-skills') continue;
    const entries = fs.readdirSync(source, { recursive: true })
      .filter(file => path.basename(file).toLowerCase() === 'skill.md');
    assert.deepEqual(entries, ['SKILL.md'], source);
  }
});

test('整个开发领域没有重复方法和内嵌执行包', () => {
  assert.deepEqual(duplicateResourceIssues(catalog()), []);
  const root = path.join(repositoryRoot, 'skills/dev');
  const paths = fs.readdirSync(root, { recursive: true }).filter(p => fs.statSync(path.join(root, p)).isFile());
  for (const name of ['dev-help','dev-program','dev-status-video']) assert.equal(fs.existsSync(path.join(root, name)), false);
  assert.ok(fs.existsSync(path.join(root, 'dev-workflow/references/help/guide-index.md')));
  for (const [name, owner] of Object.entries({
    'tdd-method.md': 'dev-tdd', 'bug-repair.md': 'dev-debug',
    'feature-delivery.md': 'dev-build', 'adversarial-review.md': 'dev-review',
    'visual-equivalence.md': 'dev-verify', 'investigation.md': 'dev-learn',
    'source-adapter.md': 'dev-issue-setup', 'autonomous-execution.md': 'dev-workflow',
    'worktree-cleanup.md': 'dev-worktree', 'program-coordination.md': 'dev-parallel',
    'autonomous-queue.md': 'dev-pr', 'autopilot-stack.md': 'dev-pr',
    'authoring-a-skill.md': 'dev-skill-authoring', 'skill-authoring.md': 'dev-skill-authoring',
    'handoff-method.md': 'dev-handoff', 'session-resume.md': 'dev-handoff',
    'safe-pause.md': 'dev-handoff',
    'prototype-method.md': 'dev-prototype', 'ui-prototype.md': 'dev-prototype',
    'logic-prototype.md': 'dev-prototype', 'prototype.md': 'dev-prototype',
  })) assert.deepEqual(paths.filter(p => p.endsWith(path.join('references', name))), [path.join(owner, 'references', name)]);
  const office = path.join(repositoryRoot, 'skills/offices/offices-status-video');
  for (const file of ['references/status-video.md', 'assets/storyboard.md']) {
    assert.ok(fs.existsSync(path.join(office, file)));
    assert.equal(paths.some(p => path.basename(p) === path.basename(file)), false);
  }
});

test('全部迁移记录指向保留的完整资源', () => {
  const lines = fs.readFileSync(path.join(repositoryRoot, 'tests/fixtures/dev-resource-moves.tsv'), 'utf8').trim().split('\n').slice(1);
  assert.ok(lines.length > 0, '迁移记录不能为空');
  for (const line of lines) {
    const [removed, owner] = line.split('\t');
    assert.ok(fs.existsSync(path.join(repositoryRoot, owner)), owner);
    assert.equal(fs.existsSync(path.join(repositoryRoot, removed)), false, removed);
  }
});

test('Dev 与技术专项共用同一份完整方法时必须指定唯一归属', t => {
  const root = temporary(t);
  const sources = ['dev','tech'].map(domain => ({ domain, source: path.join(root, domain) }));
  for (const {source} of sources) write(path.join(source, 'references/shared.md'), '完整步骤与判断标准。'.repeat(40));
  assert.equal(duplicateResourceIssues(sources).length, 1);
});
