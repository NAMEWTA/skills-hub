import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { PassThrough } from 'node:stream';
import { stripVTControlCharacters } from 'node:util';
import { isCancel } from '@clack/prompts';
import {
  repositoryRoot, createInstaller, licenseBundleFiles, promptCatalog,
  promptDescriptionMaxLength,
} from '../install.mjs';
import { createSkillTree, createTreePager, renderTreePage, treeSelect } from '../tree-select.mjs';
import { interactive } from '../cli.mjs';
import { checkPrompts, check } from '../scripts/validate.mjs';
import { temporary, write, snapshot, command } from './helpers.mjs';

function makePrompt(name, description, body = '# 提示词标题\n\n完整提示词正文。\n') {
  const folder = `skills-hub/prompts/${name}/yyyy-mm-dd-<topic>/`;
  return `---\nname: ${name}\ndescription: ${description}\n---\n\n${body}\n报告放 .agents/${folder}，过程原件放 temp/${folder}。\n`;
}

function repoFixture(t) {
  const root = temporary(t, 'skills-hub-prompts-');
  const repository = path.join(root, 'repo');
  const project = path.join(root, 'project');
  fs.mkdirSync(repository);
  fs.mkdirSync(project);
  write(path.join(repository, 'package.json'), JSON.stringify({ name: '@namewta/skills-hub', version: '0.2.0', type: 'module' }) + '\n');
  write(path.join(repository, 'LICENSE'), 'license\n');
  for (const name of licenseBundleFiles) write(path.join(repository, 'licenses', name), 'license\n');
  fs.copyFileSync(path.join(repositoryRoot, 'install.mjs'), path.join(repository, 'install.mjs'));
  fs.mkdirSync(path.join(repository, 'scripts'));
  fs.copyFileSync(path.join(repositoryRoot, 'scripts/init-persistence.mjs'), path.join(repository, 'scripts/init-persistence.mjs'));
  fs.copyFileSync(path.join(repositoryRoot, 'scripts/install-moves.mjs'), path.join(repository, 'scripts/install-moves.mjs'));
  fs.cpSync(path.join(repositoryRoot, 'scripts/persistence'), path.join(repository, 'scripts/persistence'), { recursive: true });
  write(path.join(repository, 'skills/dev/dev-alpha/SKILL.md'), '---\nname: dev-alpha\ndescription: 示例开发技能。\n---\n\n# 示例\n');
  write(path.join(repository, 'prompts/10-release-check.md'), makePrompt('10-release-check', '发布前核对与回归检查'));
  write(path.join(repository, 'prompts/01-arch-clean.md'), makePrompt('01-arch-clean', '系统性架构降熵治理'));
  write(path.join(repository, 'prompts/02-code-review.md'), makePrompt('02-code-review', '审查代码改动与边界风险'));
  const cli = (...args) => command(process.execPath, [path.join(repository, 'install.mjs'), ...args], { cwd: project });
  return { root, repository, project, cli };
}

test('promptCatalog sorts numerically by prefix and CLI lists prompts cleanly', t => {
  const { repository, cli } = repoFixture(t);
  const items = promptCatalog(repository);
  assert.deepEqual(items.map(item => item.name), ['01-arch-clean', '02-code-review', '10-release-check']);

  const all = cli('list');
  assert.equal(all.status, 0, all.stderr);
  assert.match(all.stdout, /dev\s+dev-alpha/);
  assert.match(all.stdout, /prompts\s+01-arch-clean[\s\S]*prompts\s+02-code-review[\s\S]*prompts\s+10-release-check/);

  const onlyPrompts = cli('list', '--domain', 'prompts');
  assert.equal(onlyPrompts.status, 0, onlyPrompts.stderr);
  const lines = onlyPrompts.stdout.trim().split(/\r?\n/);
  assert.deepEqual(lines.map(line => line.trim().split(/\s+/)[1]), ['01-arch-clean', '02-code-review', '10-release-check']);

  const wrongSkill = cli('install', '--skill', '01-arch-clean');
  assert.equal(wrongSkill.status, 1);
  assert.match(wrongSkill.stderr, /--prompt 01-arch-clean/);

  const wrongPrompt = cli('install', '--prompt', 'dev-alpha');
  assert.equal(wrongPrompt.status, 1);
  assert.match(wrongPrompt.stderr, /--skill dev-alpha/);
});

test('退役提示词不参与校验、列表、交互预选、显式安装或全选，保留已有副本和报告', t => {
  const { repository, project, cli } = repoFixture(t);
  const name = '02-code-review';
  const first = cli('install', '--prompt', name);
  assert.equal(first.status, 0, first.stderr);
  const target = path.join(project, '.agents/skills-hub/prompts');
  const copy = write(path.join(target, name + '.md'), '本地内容');
  const report = write(path.join(target, name, '2026-12-30-review/report.md'), '保留结论');
  const source = path.join(repository, 'prompts');
  const retired = path.join(source, 'retired');
  fs.mkdirSync(retired);
  fs.renameSync(path.join(source, name + '.md'), path.join(retired, name + '.md'));
  write(path.join(retired, '01-unreadable.md'), Buffer.from([0xff]));
  assert.deepEqual(check(repository, { output() {} }), []);
  const installer = createInstaller({ repository });
  const active = installer.promptCatalog();
  assert.deepEqual(active.map(item => item.name), ['01-arch-clean', '10-release-check']);
  assert.deepEqual(installer.installedPrompts(active, project), []);
  const tree = createSkillTree(installer.catalog(), [], active, [name]);
  assert.ok(!tree.nodes.some(node => node.value === name));
  const before = snapshot(project);
  for (const args of [['list'], ['list', '--domain', 'prompts'], ['install', '--all', '--dry-run']]) {
    const result = cli(...args);
    assert.equal(result.status, 0, result.stderr);
    assert.doesNotMatch(result.stdout, /02-code-review|retired/);
  }
  assert.match(cli('install', '--prompt', name).stderr, /Unknown selection/);
  assert.deepEqual(snapshot(project), before);
  const all = cli('install', '--all');
  assert.equal(all.status, 0, all.stderr);
  assert.doesNotMatch(all.stdout, /02-code-review|retired/);
  assert.equal(fs.readFileSync(copy, 'utf8'), '本地内容');
  assert.equal(fs.readFileSync(report, 'utf8'), '保留结论');
  assert.ok(!fs.existsSync(path.join(target, 'retired')));
});

test('纯装提示词保护临时目录，不预建调用记录、技能、Claude 链接或运行目录', t => {
  const { repository, project, cli } = repoFixture(t);
  const dry = cli('install', '--domain', 'prompts', '--dry-run');
  assert.equal(dry.status, 0, dry.stderr);
  assert.match(dry.stdout, /would install\s+01-arch-clean -> \.agents\/skills-hub\/prompts\/01-arch-clean\.md/);
  assert.match(dry.stdout, /would create\s+\.gitignore/);
  assert.deepEqual(snapshot(project), {});

  const installed = cli('install', '--domain', 'prompts');
  assert.equal(installed.status, 0, installed.stderr);
  assert.equal(fs.existsSync(path.join(project, '.agents/skills')), false);
  assert.equal(fs.existsSync(path.join(project, '.claude')), false);
  assert.equal(fs.existsSync(path.join(project, 'temp')), false);
  assert.equal(fs.readFileSync(path.join(project, '.gitignore'), 'utf8'), '/temp/skills-hub/\n');
  assert.deepEqual(fs.readdirSync(path.join(project, '.agents/skills-hub')).sort(), ['AGENTS.md', 'prompts', 'version.json']);
  assert.deepEqual(
    fs.readdirSync(path.join(project, '.agents/skills-hub/prompts')).sort(),
    ['01-arch-clean.md', '02-code-review.md', '10-release-check.md'],
  );
  assert.deepEqual(JSON.parse(fs.readFileSync(path.join(project, '.agents/skills-hub/version.json'), 'utf8')), { version: '0.2.0' });
  assert.deepEqual(
    fs.readFileSync(path.join(project, '.agents/skills-hub/prompts/01-arch-clean.md')),
    fs.readFileSync(path.join(repository, 'prompts/01-arch-clean.md')),
  );

  // 重复安装能识别项目版本且保持幂等。
  const repeat = cli('install', '--domain', 'prompts', '--dry-run');
  assert.equal(repeat.status, 0, repeat.stderr);
  assert.match(repeat.stdout, /项目已安装 0\.2\.0 → 本次安装 0\.2\.0/);
  assert.match(repeat.stdout, /would unchanged\s+01-arch-clean/);
});

test('仅剩退役提示词时全选只安装技能，退役目录不能是链接', t => {
  const { repository, project, cli } = repoFixture(t);
  const source = path.join(repository, 'prompts');
  const retired = path.join(source, 'retired');
  fs.mkdirSync(retired);
  for (const file of fs.readdirSync(source).filter(entry => entry.endsWith('.md'))) {
    fs.renameSync(path.join(source, file), path.join(retired, file));
  }
  assert.deepEqual(promptCatalog(repository), []);
  const all = cli('install', '--all');
  assert.equal(all.status, 0, all.stderr);
  assert.ok(fs.existsSync(path.join(project, '.agents/skills/dev-alpha/SKILL.md')));
  assert.ok(!fs.existsSync(path.join(project, '.agents/skills-hub/prompts')));
  fs.renameSync(retired, path.join(repository, 'old'));
  fs.symlinkSync(path.join(repository, 'old'), retired, process.platform === 'win32' ? 'junction' : 'dir');
  assert.throws(() => promptCatalog(repository), /Symlinks/);
  assert.match(checkPrompts(repository).failures.join('\n'), /符号链接/);
});

test('single prompt install, replacement backup and custom prompt preservation', t => {
  const { project, cli } = repoFixture(t);
  const custom = write(path.join(project, '.agents/skills-hub/prompts/99-my-custom.md'), '# 我的自定义提示词\n');
  const first = cli('install', '--prompt', '01-arch-clean');
  assert.equal(first.status, 0, first.stderr);
  assert.deepEqual(
    fs.readdirSync(path.join(project, '.agents/skills-hub/prompts')).sort(),
    ['01-arch-clean.md', '99-my-custom.md'],
  );

  const installedFile = path.join(project, '.agents/skills-hub/prompts/01-arch-clean.md');
  const record = write(path.join(project, '.agents/skills-hub/prompts/01-arch-clean/2026-12-30-api/report.md'), '决策');
  const log = write(path.join(project, 'temp/skills-hub/prompts/01-arch-clean/2026-12-30-api/run1/raw.log'), '原始输出');
  fs.appendFileSync(installedFile, '\n用户本地改动\n');
  const updated = cli('install', '--prompt', '01-arch-clean');
  assert.equal(updated.status, 0, updated.stderr);
  assert.match(updated.stdout, /replace\s+01-arch-clean/);
  assert.match(updated.stdout, /Backups:/);
  assert.equal(fs.readFileSync(custom, 'utf8'), '# 我的自定义提示词\n');
  assert.equal(fs.readFileSync(record, 'utf8'), '决策');
  assert.equal(fs.readFileSync(log, 'utf8'), '原始输出');
  assert.equal(fs.readFileSync(path.join(project, '.gitignore'), 'utf8'), '/temp/skills-hub/\n');
  const backupDir = updated.stdout.match(/^Backups:\s*(.+)$/m)[1].trim();
  assert.match(fs.readFileSync(path.join(backupDir, 'prompts/01-arch-clean.md'), 'utf8'), /用户本地改动/);
});

test('mixed install and --all install both skills and prompts in one transaction; conflicts and failures roll back completely', t => {
  const { repository, project, cli } = repoFixture(t);
  // 冲突：目标提示词路径被目录占用，零写入。
  fs.mkdirSync(path.join(project, '.agents/skills-hub/prompts/01-arch-clean.md'), { recursive: true });
  const conflict = cli('install', '--domain', 'dev', 'prompts');
  assert.equal(conflict.status, 1);
  assert.match(conflict.stderr, /Prompt entry conflict/);
  assert.equal(fs.existsSync(path.join(project, '.agents/skills')), false);
  fs.rmSync(path.join(project, '.agents'), { recursive: true, force: true });

  // 硬链接目标拒绝替换。
  const target = write(path.join(project, '.agents/skills-hub/prompts/01-arch-clean.md'), '已修改旧内容\n');
  const hardlink = path.join(project, 'linked-copy.md');
  fs.linkSync(target, hardlink);
  const hardlinkFail = cli('install', '--prompt', '01-arch-clean');
  assert.equal(hardlinkFail.status, 1);
  assert.match(hardlinkFail.stderr, /硬链接/);
  fs.unlinkSync(hardlink);
  fs.rmSync(path.join(project, '.agents'), { recursive: true, force: true });

  // 中途失败（技能符号链接写入 EIO）全量回滚已落盘的提示词与目录。
  const installer = createInstaller({
    repository,
    fsOps: {
      ...fs,
      symlinkSync() { throw Object.assign(new Error('fixture link failure'), { code: 'EIO' }); },
    },
  });
  const skills = installer.catalog();
  const prompts = installer.promptCatalog();
  assert.throws(() => installer.apply(skills, project, true, prompts), /rolled back.*fixture link failure/);
  assert.deepEqual(snapshot(project), {});

  // 正常 --all 安装全部技能与提示词。
  const all = cli('install', '--all');
  assert.equal(all.status, 0, all.stderr);
  assert.ok(fs.existsSync(path.join(project, '.agents/skills/dev-alpha/SKILL.md')));
  assert.ok(fs.existsSync(path.join(project, '.agents/skills-hub/prompts/01-arch-clean.md')));
  assert.ok(fs.existsSync(path.join(project, '.agents/skills-hub/prompts/10-release-check.md')));
});

test('cannot run installer from inside source prompts/ directory or put prompts inside skills/', t => {
  const { repository } = repoFixture(t);
  const insidePrompts = command(
    process.execPath,
    [path.join(repository, 'install.mjs'), 'install', '--domain', 'prompts'],
    { cwd: path.join(repository, 'prompts') },
  );
  assert.equal(insidePrompts.status, 1);
  assert.match(insidePrompts.stderr, /outside this repository's source/);

  write(path.join(repository, 'skills/prompts/prompts-bad/SKILL.md'), '---\nname: prompts-bad\ndescription: 错误位置。\n---\n# 错误\n');
  assert.throws(() => createInstaller({ repository }).catalog(), /prompts module belongs at the repository root/);
});

test('每条在用提示词都要列出自己的正式记录目录和临时目录，拒绝错名和缺项', t => {
  const { repository } = repoFixture(t);
  const name = '01-arch-clean';
  const file = path.join(repository, 'prompts', name + '.md');
  const good = fs.readFileSync(file, 'utf8');
  for (const [from, to, error] of [
    ['.agents/skills-hub/prompts/01-arch-clean/', '.agents/skills-hub/prompts/02-code-review/', /调用记录目录/],
    ['temp/skills-hub/prompts/', 'temp/', /运行原件目录/],
    ['yyyy-mm-dd-<topic>/', '', /调用记录目录/],
  ]) {
    write(file, good.replace(from, to));
    assert.match(checkPrompts(repository).failures.join('\n'), error);
    assert.throws(() => promptCatalog(repository), error);
  }
});

test('checkPrompts enforces 20-char limit, prefix format, unique numbers, self-contained links and allows long prompt bodies', t => {
  const { repository } = repoFixture(t);
  const validate = () => check(repository, { output() {} });
  assert.deepEqual(validate(), []);

  // 恰好 20 字通过，超长正文（>500 行、>12000 字符）允许通过。
  const exact20 = '一二三四五六七八九十一二三四五六七八九十';
  assert.equal(Array.from(exact20).length, promptDescriptionMaxLength);
  const longBody = '# 长指令\n\n[见后文](#结尾)\n\n' + '架构治理正文说明。\n'.repeat(1600) + '\n## 结尾\n完成。\n';
  write(path.join(repository, 'prompts/03-long-guide.md'), makePrompt('03-long-guide', exact20, longBody));
  assert.deepEqual(validate(), []);

  // 21 字拒绝。
  write(path.join(repository, 'prompts/04-too-long-desc.md'), makePrompt('04-too-long-desc', exact20 + '超'));
  assert.match(checkPrompts(repository).failures.join('\n'), /超过 20 字上限/);
  fs.unlinkSync(path.join(repository, 'prompts/04-too-long-desc.md'));

  // 英文描述拒绝、额外 frontmatter 字段拒绝、name 不匹配拒绝。
  write(path.join(repository, 'prompts/04-en.md'), makePrompt('04-en', 'English only'));
  assert.match(checkPrompts(repository).failures.join('\n'), /中文/);
  write(path.join(repository, 'prompts/04-en.md'), '---\nname: 04-en\ndescription: 合法中文描述\nextra: bad\n---\n# 正文\n');
  assert.match(checkPrompts(repository).failures.join('\n'), /仅包含 name 和 description/);
  write(path.join(repository, 'prompts/04-en.md'), makePrompt('04-other', '合法中文描述'));
  assert.match(checkPrompts(repository).failures.join('\n'), /必须与文件名/);
  fs.unlinkSync(path.join(repository, 'prompts/04-en.md'));

  // 重复序号拒绝。
  write(path.join(repository, 'prompts/01-dup.md'), makePrompt('01-dup', '重复序号测试'));
  assert.match(checkPrompts(repository).failures.join('\n'), /序号前缀 01.*重复/);
  fs.unlinkSync(path.join(repository, 'prompts/01-dup.md'));

  // 非法命名与保留名拒绝。
  for (const bad of ['00-zero.md', '1-single.md', '001-triple.md', 'no-prefix.md', 'AGENTS.md', 'README.md', '04-bad.txt']) {
    const file = write(path.join(repository, 'prompts', bad), makePrompt('04-bad', '测试'));
    assert.ok(checkPrompts(repository).failures.length > 0, bad);
    fs.unlinkSync(file);
  }

  // 子目录拒绝。
  const sub = path.join(repository, 'prompts/sub');
  fs.mkdirSync(sub);
  assert.match(checkPrompts(repository).failures.join('\n'), /禁止子目录/);
  assert.throws(() => promptCatalog(repository), /top-level/);
  fs.rmdirSync(sub);

  // 本地相对链接拒绝（单文件必须自包含）。
  write(path.join(repository, 'prompts/05-link.md'), makePrompt('05-link', '包含本地链接测试', '# 标题\n\n见 [说明](../README.md)\n'));
  assert.match(checkPrompts(repository).failures.join('\n'), /单文件自包含/);
  fs.unlinkSync(path.join(repository, 'prompts/05-link.md'));
});

test('interactive tree supports prompts group, Chinese search, pre-selection and prompts-only install', async t => {
  const skills = [{ domain: 'dev', name: 'dev-spec', description: '开发规格' }];
  const prompts = [
    { kind: 'prompt', domain: 'prompts', name: '01-arch-clean', file: '01-arch-clean.md', description: '系统性架构降熵治理' },
    { kind: 'prompt', domain: 'prompts', name: '02-code-review', file: '02-code-review.md', description: '审查代码改动与风险' },
  ];
  const tree = createSkillTree(skills, [], prompts, ['01-arch-clean']);
  const pager = createTreePager(tree, 10);
  assert.equal(tree.state('@domain:prompts'), 'partial');
  pager.search('架构降熵');
  assert.equal(pager.view().rows[pager.view().cursor].value, '01-arch-clean');
  const frame = stripVTControlCharacters(renderTreePage(tree, pager, { columns: 100 }));
  assert.match(frame, /prompts\/（通用提示词）  提示词/);
  assert.match(frame, /■ 01-arch-clean/);

  // 真实键盘选择提示词并取消不会抛错。
  const previousTerm = process.env.TERM;
  process.env.TERM = 'xterm-256color';
  t.after(() => {
    if (previousTerm === undefined) delete process.env.TERM;
    else process.env.TERM = previousTerm;
  });
  const input = new PassThrough(), output = new PassThrough();
  t.after(() => { input.destroy(); output.destroy(); });
  const cancelled = treeSelect({ skills, prompts, input, output });
  input.write('\x03');
  assert.ok(isCancel(await cancelled));

  // 从真实清单单选一条，退役旧条目不应影响这个场景。
  const activeFiles = fs.readdirSync(path.join(repositoryRoot, 'prompts')).filter(name => name.endsWith('.md')).sort();
  if (!activeFiles.length) return t.diagnostic('源仓没有在用提示词，跳过真实项目单选。');
  const first = path.basename(activeFiles[0], '.md');
  const project = temporary(t, 'skills-hub-cli-prompts-');
  const notes = [];
  const outros = [];
  const ui = {
    intro() {}, cancel() {},
    note(text) { notes.push(text); },
    outro(text) { outros.push(text); },
    confirm: async () => true,
    isCancel: value => typeof value === 'symbol',
  };
  const code = await interactive({
    project, ui,
    choose: async ({ prompts: available, initialPrompts }) => {
      assert.deepEqual(initialPrompts, []);
      assert.deepEqual(available.map(item => item.file).sort(), activeFiles);
      return [first];
    },
  });
  assert.equal(code, 0, notes.join('\n'));
  assert.deepEqual(fs.readdirSync(path.join(project, '.agents/skills-hub/prompts')), [first + '.md']);
  assert.equal(fs.existsSync(path.join(project, '.agents/skills')), false);
  assert.equal(fs.existsSync(path.join(project, '.claude')), false);
  assert.match(outros.join('\n'), /安装完成.*新增 1/);

  // 第二次进入交互时自动预选已安装提示词。
  let seenInitial = null;
  const second = await interactive({
    project, ui, argv: ['install', '--dry-run'],
    choose: async ({ initialPrompts }) => {
      seenInitial = initialPrompts;
      return initialPrompts;
    },
  });
  assert.equal(second, 0);
  assert.deepEqual(seenInitial, [first]);
});
