import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { checkPackage, installedPackagePath } from '../scripts/check-package.mjs';
import { licenseBundleFiles, repositoryRoot } from '../install.mjs';
import { temporary, write } from './helpers.mjs';

test('scoped package paths retain the scope and cannot leave node_modules', () => {
  const prefix = path.resolve('consumer');
  assert.equal(installedPackagePath(prefix, '@namewta/skills-hub'), path.join(prefix, 'node_modules', '@namewta', 'skills-hub'));
  assert.equal(installedPackagePath(prefix, 'skills-hub'), path.join(prefix, 'node_modules', 'skills-hub'));
  for (const name of ['../skills-hub', '@namewta/../skills-hub', '@namewta\\skills-hub', '/skills-hub', '@namewta/', '', null]) {
    assert.throws(() => installedPackagePath(prefix, name), /安装路径/);
  }
});

test('the scoped tarball installs offline and exposes the skills-hub command', (t) => {
  const root = temporary(t, 'skills-hub scoped-package-');
  write(path.join(root, 'package.json'), JSON.stringify({
    name: '@namewta/skills-hub', version: '0.0.2', type: 'module',
    bin: { 'skills-hub': './install.mjs' },
    files: ['install.mjs', 'scripts/init-persistence.mjs', 'scripts/install-moves.mjs', 'scripts/persistence/', 'skills/', 'upstream-skills/', 'prompts/*.md', 'licenses/', 'LICENSE', 'THIRD_PARTY_NOTICES.md'],
    license: 'MIT',
  }));
  fs.copyFileSync(path.join(repositoryRoot, 'install.mjs'), path.join(root, 'install.mjs'));
  fs.mkdirSync(path.join(root, 'scripts'));
  fs.copyFileSync(path.join(repositoryRoot, 'scripts/init-persistence.mjs'), path.join(root, 'scripts/init-persistence.mjs'));
  fs.copyFileSync(path.join(repositoryRoot, 'scripts/install-moves.mjs'), path.join(root, 'scripts/install-moves.mjs'));
  fs.cpSync(path.join(repositoryRoot, 'scripts/persistence'), path.join(root, 'scripts/persistence'), { recursive: true });
  for (const name of ['README.md', 'LICENSE', 'THIRD_PARTY_NOTICES.md']) write(path.join(root, name), '测试发布文档。\n');
  for (const name of licenseBundleFiles) write(path.join(root, 'licenses', name), '测试许可。\n');
  write(path.join(root, 'skills', 'dev', 'dev-sample', 'SKILL.md'), '---\nname: dev-sample\ndescription: 测试离线安装。\n---\n\n# 测试\n');
  write(path.join(root, 'skills/home/home-sample/SKILL.md'), '---\nname: home-sample\ndescription: 测试 Home 技能安装。\n---\n\n# Home\n');
  write(path.join(root, 'upstream-skills/zh-sample/SKILL.md'), '---\nname: zh-sample\ndescription: 测试独立上游技能。\n---\n# 中文入口\n');
  write(path.join(root, 'upstream-skills/zh-sample/LICENSE'), 'Upstream license\n');
  write(path.join(root, 'upstream-skills/zh-sample/assets/font.bin'), Buffer.from([0, 128, 255]));
  const executable = write(path.join(root, 'upstream-skills/zh-sample/scripts/tool.sh'), '#!/bin/sh\nprintf "upstream"\n');
  fs.chmodSync(executable, 0o755);
  const archify = path.join(root, 'upstream-skills/zh-archify');
  write(path.join(archify, 'SKILL.md'), '---\nname: zh-archify\ndescription: 验证上游忽略文件的安装路径。\n---\n');
  for (const directory of ['modules/code-analysis', 'modules/code-analysis/extract/rust']) {
    write(path.join(archify, directory, '.gitignore'), 'out/\n!.gitignore\n');
  }
  write(path.join(root, 'prompts/01-sample-prompt.md'), '---\nname: 01-sample-prompt\ndescription: 验证离线打包提示词安装\n---\n\n# 示例提示词\n\n' +
    '正式报告写入 .agents/skills-hub/prompts/01-sample-prompt/yyyy-mm-dd-<topic>/，原件放 temp/skills-hub/prompts/01-sample-prompt/yyyy-mm-dd-<topic>/。\n');
  write(path.join(root, 'prompts/retired/02-obsolete.md'), '退役内容不能进入 npm 包。\n');
  const packed = checkPackage(root);
  assert.equal(packed.name, '@namewta/skills-hub');
  assert.equal(packed.version, '0.0.2');
  assert.equal(packed.filename, 'namewta-skills-hub-0.0.2.tgz');
  assert.equal(packed.skills, 4);
  assert.equal(packed.prompts, 1);
  assert.equal(packed.links + packed.skippedLinks, 4);
  if (packed.skippedLinks) assert.equal(process.platform, 'win32');
});
