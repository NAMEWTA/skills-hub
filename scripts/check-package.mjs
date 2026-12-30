#!/usr/bin/env node
import { createHash } from 'node:crypto';
import { existsSync, lstatSync, mkdtempSync, readFileSync, readlinkSync, readdirSync, realpathSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, isAbsolute, join, normalize, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { spawnSync } from 'node:child_process';
import { runNpm } from './npm-cli.mjs';
import { catalog, promptCatalog } from '../install.mjs';
import { persistenceDomains } from './init-persistence.mjs';
import { officeResourceCheck } from './validate.mjs';

export const ROOT = fileURLToPath(new URL('../', import.meta.url));

export function regularFiles(directory, prefix = '') {
  return readdirSync(directory, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name)).flatMap(entry => {
    const relative = prefix ? `${prefix}/${entry.name}` : entry.name;
    const absolute = join(directory, entry.name);
    if (entry.isSymbolicLink()) throw new Error(`发布内容不能包含符号链接：${relative}`);
    if (entry.isDirectory()) return regularFiles(absolute, relative);
    if (!entry.isFile()) throw new Error(`发布内容不是常规文件：${relative}`);
    return [relative];
  });
}

function persistenceResources(root) {
  return ['scripts/init-persistence.mjs', 'scripts/install-moves.mjs', ...regularFiles(join(root, 'scripts/persistence')).map(file => 'scripts/persistence/' + file)];
}

export function validatePack(info, root = ROOT) {
  const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
  if (info.name !== pkg.name || info.version !== pkg.version) throw new Error('npm 包身份与 package.json 不一致');
  const paths = new Set(info.files.map(file => file.path));
  const activePrompts = new Set(promptCatalog(root).map(item => 'prompts/' + item.file));
  const originalOfficeResource = officeResourceCheck(root);
  const allowedRoot = new Set(['install.mjs', 'package.json', 'README.md', 'LICENSE', 'THIRD_PARTY_NOTICES.md']);
  if (pkg.dependencies?.['@clack/prompts']) {
    for (const file of ['cli.mjs', 'scripts/npm-cli.mjs', 'scripts/update-cli.mjs',
      'scripts/install-progress.mjs', 'scripts/install-worker.mjs']) allowedRoot.add(file);
  }
  if (pkg.dependencies?.['@clack/core']) allowedRoot.add('tree-select.mjs');
  const installerResources = persistenceResources(root);
  for (const resource of installerResources) allowedRoot.add(resource);
  for (const file of info.files) {
    if (/^skills\/offices\/.*\/(?:licenses\/|UPSTREAM\.json$)/i.test(file.path)) {
      throw new Error('文档运行包含来源或许可材料：' + file.path);
    }
    if (file.path.startsWith('skills/tools/tools-herdr/')) throw new Error('npm 包仍含已退役的 TUI 文件 ' + file.path);
    if (/^skills\/(?:dev\/dev-(?:team-)?setup\/|home\/home-setup\/(?:assets\/(?:team|dispatch)|references\/dispatch)\.md$)/.test(file.path)) {
      throw new Error('npm 包含旧团队入口或模板 ' + file.path);
    }
    if (file.path.startsWith('skills/home/home-doctor/')) throw new Error('npm 包仍含独立 Home 诊断包 ' + file.path);
    if (!allowedRoot.has(file.path) && !activePrompts.has(file.path) && !/^(skills|upstream-skills|licenses)\//.test(file.path)) {
      throw new Error(`npm 包包含范围外文件：${file.path}`);
    }
    if (!file.path.startsWith('upstream-skills/') && /\.(py|pyc|sh|bash|ts|tsx|ps1|cmd|bat)$/.test(file.path)) {
      if (originalOfficeResource(file.path)) continue;
      throw new Error(`npm 包仍含非 JavaScript 运行脚本：${file.path}`);
    }
  }
  for (const required of [...allowedRoot, ...activePrompts]) {
    if (!paths.has(required)) throw new Error(`npm 包缺少 ${required}`);
  }
  for (const directory of ['skills', 'upstream-skills', 'licenses'].filter(directory => existsSync(join(root, directory)))) {
    for (const relative of regularFiles(join(root, directory))) {
      if (!paths.has(`${directory}/${relative}`)) throw new Error(`npm 包缺少运行资源：${directory}/${relative}`);
    }
  }
  if (!/^sha512-/.test(info.integrity ?? '')) throw new Error('npm 未返回 SHA-512 包完整性');
  return pkg;
}

export function packPackage(root, destination) {
  const result = runNpm(['pack', '--json', '--ignore-scripts', '--pack-destination', destination], { cwd: root });
  const parsed = JSON.parse(result.stdout);
  // npm 10/11 返回数组，npm 12 返回以包名为键的对象。
  const packed = Array.isArray(parsed) ? parsed : Object.values(parsed);
  if (packed.length !== 1) throw new Error('npm pack 没有生成唯一包');
  const info = packed[0];
  validatePack(info, root);
  if (basename(info.filename) !== info.filename) throw new Error('npm 返回了越界的包路径');
  const file = join(destination, info.filename);
  const bytes = readFileSync(file);
  const integrity = `sha512-${createHash('sha512').update(bytes).digest('base64')}`;
  if (integrity !== info.integrity) throw new Error('实际压缩包与 npm 返回的完整性不符');
  return { ...info, file, sha256: createHash('sha256').update(bytes).digest('hex') };
}

function runNode(file, args, cwd) {
  const result = spawnSync(process.execPath, [file, ...args], { cwd, windowsHide: true, encoding: 'utf8', timeout: 180_000, maxBuffer: 16 * 1024 * 1024 });
  if (result.error) throw result.error;
  if (result.status !== 0) throw new Error(`包内 CLI 失败：${result.stdout}\n${result.stderr}`);
  return result;
}

export function installedPackagePath(prefix, name) {
  if (typeof name !== 'string' || !/^(?:@[a-z0-9][a-z0-9._-]*\/)?[a-z0-9][a-z0-9._-]*$/.test(name)) {
    throw new Error(`npm 包名称不能作为安装路径：${name}`);
  }
  return join(prefix, 'node_modules', ...name.split('/'));
}

function skippedSkillLinks(result) {
  const skipped = result.stdout.split(/\r?\n/).filter(line => /\|\s+skipped\s+\.claude[\\/]skills[\\/]/.test(line))
    .map(line => line.split('|')[0].trim().split(/\s+/).at(-1));
  if (skipped.length && (process.platform !== 'win32' || !/EPERM/.test(result.stderr))) {
    throw new Error('打包安装报告了未经解释的技能链接跳过');
  }
  return new Set(skipped);
}

function verifySkillLink(project, name, skipped) {
  const canonical = join(project, '.agents', 'skills', name);
  const alias = join(project, '.claude', 'skills', name);
  for (const directory of [join(project, '.claude'), join(project, '.claude', 'skills'), canonical]) {
    if (!lstatSync(directory).isDirectory() || lstatSync(directory).isSymbolicLink()) {
      throw new Error(`npm 安装后预期普通目录：${directory}`);
    }
  }
  const entry = lstatSync(alias, { throwIfNoEntry: false });
  if (!entry && skipped.has(name)) return false;
  if (!entry?.isSymbolicLink()) throw new Error(`npm 安装后缺少逐技能符号链接：${name}`);
  const target = readlinkSync(alias);
  if (isAbsolute(target) || normalize(target) !== join('..', '..', '.agents', 'skills', name) ||
      realpathSync(alias) !== realpathSync(canonical)) {
    throw new Error(`npm 安装后的技能链接未指向同仓唯一技能本体：${name} -> ${target}`);
  }
  return true;
}

// Test the published CLI in a fresh project per selection. A populated workspace
// hides dependencies on a sibling's files or initialization.
function checkStandaloneInstallations(cli, temporary, root) {
  const standalone = catalog(root).filter(item => ['agents', 'system', 'offices', 'tech'].includes(item.domain));
  for (const { name, domain, source } of standalone) {
    const project = mkdtempSync(join(temporary, 'single-'));
    const skipped = skippedSkillLinks(runNode(cli, ['install', '--skill', name], project));
    verifySkillLink(project, name, skipped);
    const skills = join(project, '.agents/skills');
    const hub = join(project, '.agents/skills-hub');
    const records = ['AGENTS.md', 'version.json'];
    if (domain === 'agents' || domain === 'system' || name === 'offices-poster') records.push(domain);
    if (domain === 'agents' && readdirSync(join(hub,domain)).join() !== 'AGENTS.md') throw new Error(name + ' 不得预建团队');
    if (readdirSync(skills).join() !== name || readdirSync(hub).sort().join() !== records.sort().join() ||
        existsSync(join(project, 'temp')) || existsSync(join(project, '.gitignore')) !== (records.length > 2)) {
      throw new Error(name + ' 单装引入额外技能或资料目录');
    }
    for (const file of regularFiles(source)) {
      if (!readFileSync(join(source, file)).equals(readFileSync(join(skills, name, file)))) {
        throw new Error('单装资源不同：' + name + '/' + file);
      }
    }
  }
  if (standalone.length) console.log('已逐包实装 ' + standalone.length + ' 个 agents、system、offices、tech 技能。');
}

function checkTools(cli, temporary, root) {
  const packages = catalog(root);
  const tools = packages.filter(item => item.domain === 'tools').map(item => item.name).sort();
  if (!tools.length && root !== ROOT) return; // 支持最小分发夹具
  const doctors = packages.filter(item => item.domain !== 'upstream-skills' && item.name.endsWith('-doctor'));
  if (doctors.length !== 1 || doctors[0].name !== 'tools-doctor') throw new Error('自编诊断入口应统一为 tools-doctor');
  const expected = ['tools-doctor', 'tools-gitea', 'tools-herdr-core', 'tools-playbook', 'tools-prompt-audit'];
  if (tools.join() !== expected.join()) throw new Error('tools 清单不完整：' + tools.join());
  for (const choice of [...tools.map(name => [name]), ['tools-playbook', 'dev-spec'], tools]) {
    const project = mkdtempSync(join(temporary, 'tools-'));
    const args = choice === tools ? ['--domain', 'tools'] : ['--skill', ...choice];
    const skipped = skippedSkillLinks(runNode(cli, ['install', ...args], project));
    const directory = join(project, '.agents/skills');
    if (readdirSync(directory).sort().join() !== [...choice].sort().join()) throw new Error('tools 实装范围与选择不符');
    if (choice.length === 1 && readdirSync(join(project, '.agents/skills-hub')).sort().join() !== 'AGENTS.md,tools,version.json') {
      throw new Error(choice[0] + ' 单装引入外域目录');
    }
    if (readdirSync(join(project, '.agents/skills-hub/tools')).join() !== 'AGENTS.md') throw new Error('tools 初始化越界');
    for (const name of choice) {
      verifySkillLink(project, name, skipped);
      const source = packages.find(item => item.name === name).source;
      for (const file of regularFiles(source)) {
        if (!readFileSync(join(source, file)).equals(readFileSync(join(directory, name, file)))) {
          throw new Error('单装资源不同：' + name + '/' + file);
        }
      }
    }
    if (choice.length === 1 && choice[0] === 'tools-playbook') {
      const pack = join(directory, choice[0]);
      const examples = join(pack, 'assets/examples');
      const expectedFiles = ['automation.md', 'development.md', 'experience.md', 'maintenance.md'];
      if (readdirSync(examples).sort().join() !== expectedFiles.join()) throw new Error('随包剧本清单不符');
      for (const example of expectedFiles) {
        const check = runNode(join(pack, 'scripts/check-playbook.mjs'),
          ['--project', project, '--file', join(examples, example)], project);
        const result = JSON.parse(check.stdout);
        if (result.skills.length || !result.conditional.length || result.conditional.some(ref => ref.kind !== 'skill' || !ref.name.startsWith('dev-')) ||
            result.documents.length || result.summary.executed) {
          throw new Error('单装示例只允许按需使用 Dev，预检只读：' + example);
        }
      }
    }
    if (choice.includes('tools-gitea')) runNode(join(directory, 'tools-gitea/scripts/gitea.mjs'), ['--help'], project);
    if (choice.includes('tools-prompt-audit')) {
      const entry = '.agents/skills/tools-prompt-audit/SKILL.md';
      const report = runNode(join(directory, 'tools-prompt-audit/scripts/inspect.mjs'), ['--project', project, '--scope', entry], project);
      const { files, complete } = JSON.parse(report.stdout);
      if (!complete || files.length !== 1 || files[0].path !== entry) throw new Error('包内单文件盘点范围错误');
    }
    if (choice.includes('tools-doctor')) runNode(cli, ['doctor','--dry-run'], project);
    if (choice.includes('tools-doctor')) runNode(join(directory, 'tools-doctor/scripts/inspect.mjs'), [project, 'tools'], project);
  }
}

function checkPromptsInstallation(cli, temporary, root) {
  const prompts = promptCatalog(root);
  if (!prompts.length) return;
  const listed = runNode(cli, ['list', '--domain', 'prompts'], temporary).stdout.trim().split(/\r?\n/).filter(Boolean);
  if (listed.map(line => line.trim().split(/\s+/)[1]).join() !== prompts.map(item => item.name).join()) {
    throw new Error('npm 包内 list --domain prompts 清单或排序不一致');
  }
  const project = mkdtempSync(join(temporary, 'prompts-all-'));
  runNode(cli, ['install', '--domain', 'prompts', '--dry-run'], project);
  if (readdirSync(project).length) throw new Error('prompts 安装预览不应写入项目文件');
  runNode(cli, ['install', '--domain', 'prompts'], project);
  if (existsSync(join(project, '.agents/skills')) || existsSync(join(project, '.claude')) || existsSync(join(project, 'temp'))) {
    throw new Error('纯装 prompts 不应创建技能目录、Claude 链接或 temp');
  }
  if (readFileSync(join(project, '.gitignore'), 'utf8') !== '/temp/skills-hub/\n') {
    throw new Error('纯装 prompts 应保护运行原件目录');
  }
  const hub = join(project, '.agents/skills-hub');
  if (readdirSync(hub).sort().join() !== 'AGENTS.md,prompts,version.json') {
    throw new Error('纯装 prompts 初始化的目录超出预期');
  }
  const installedFiles = readdirSync(join(hub, 'prompts')).sort();
  if (installedFiles.join() !== prompts.map(item => item.file).sort().join()) {
    throw new Error('npm 安装后的提示词文件清单不一致');
  }
  for (const item of prompts) {
    if (!readFileSync(item.source).equals(readFileSync(join(hub, 'prompts', item.file)))) {
      throw new Error(`npm 安装后提示词内容不同：${item.file}`);
    }
  }
  const repeat = runNode(cli, ['install', '--domain', 'prompts'], project).stdout;
  if (!repeat.includes('unchanged')) throw new Error('重复安装 prompts 未保持幂等');

  const single = mkdtempSync(join(temporary, 'prompts-one-'));
  const first = prompts[0];
  runNode(cli, ['install', '--prompt', first.name], single);
  if (readdirSync(join(single, '.agents/skills-hub/prompts')).join() !== first.file ||
      !readFileSync(first.source).equals(readFileSync(join(single, '.agents/skills-hub/prompts', first.file)))) {
    throw new Error(`npm 单装提示词失败：${first.name}`);
  }
  console.log(`已实装并核验 ${prompts.length} 条通用提示词。`);
}

export function checkPackage(root = ROOT) {
  const started = performance.now();
  const stage = message => console.log(`包检查 · ${message} · 已用 ${((performance.now() - started) / 1000).toFixed(1)} 秒`);
  const temporary = mkdtempSync(join(realpathSync(tmpdir()), 'skills-hub npm package '));
  try {
    stage('生成并校验压缩包');
    const packed = packPackage(root, temporary);
    stage('安装到隔离项目');
    const prefix = join(temporary, 'consumer');
    // 交互 UI 依赖由 npm 正常解析；无依赖的测试夹具仍验证完全离线安装。
    const dependencies = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8')).dependencies;
    runNpm(['install', '--prefix', prefix, '--ignore-scripts', '--no-package-lock', '--no-save', '--no-audit', '--no-fund', ...(!dependencies ? ['--offline'] : []), packed.file], { cwd: temporary });
    const installed = installedPackagePath(prefix, packed.name);
    const cli = join(installed, 'install.mjs');
    const metadata = JSON.parse(readFileSync(join(installed, 'package.json'), 'utf8'));
    if (metadata.name !== packed.name || metadata.version !== packed.version) throw new Error('离线安装后的包身份不一致');
    if (!['install.mjs', './install.mjs'].includes(metadata.bin?.['skills-hub'])) throw new Error('npm 包未声明 skills-hub CLI');
    const bin = join(prefix, 'node_modules', '.bin', process.platform === 'win32' ? 'skills-hub.cmd' : 'skills-hub');
    if (!existsSync(bin)) throw new Error('npm 离线安装没有生成 skills-hub 命令入口');
    const commandVersion = runNpm(['exec', '--offline', '--no', '--prefix', prefix, '--', 'skills-hub', '--version'], { cwd: prefix }).stdout.trim();
    if (commandVersion !== packed.version) throw new Error('npm 生成的 skills-hub 命令入口未运行当前包');
    if (runNode(cli, ['--version'], temporary).stdout.trim() !== packed.version) throw new Error('已打包 CLI 的 --version 不正确');
    if (!/^Usage: skills-hub /m.test(runNode(cli, ['--help'], temporary).stdout)) throw new Error('已打包 CLI 的 --help 未使用 skills-hub 名称');
    if (metadata.dependencies?.['@clack/prompts']) {
      // 实际安装后的 UI 模块必须能解析全部依赖，显式命令仍不强制加载 UI。
      stage('核对交互入口和安装线程');
      runNode('--input-type=module', ['-e', `
        import { interactive } from ${JSON.stringify(pathToFileURL(join(installed, 'cli.mjs')).href)};
        const ui = { intro() {}, note() {}, outro() {}, confirm: async () => true, isCancel: () => false };
        process.exitCode = await interactive({ ui, argv: ['install', '--dry-run'],
          choose: async ({ skills }) => skills.map(skill => skill.name) });
      `], prefix);
    }
    runNode(cli, ['list'], temporary);
    checkStandaloneInstallations(cli, temporary, root);
    checkTools(cli, temporary, root);
    checkPromptsInstallation(cli, temporary, root);
    if (catalog(root).some(item => item.domain === 'tech')) {
      const project = mkdtempSync(join(temporary, 'tech-'));
      const selection = ['tech-ios', 'tech-go'];
      const skipped = skippedSkillLinks(runNode(cli, ['install', '--skill', ...selection], project));
      for (const name of selection) verifySkillLink(project, name, skipped);
      if (readdirSync(join(project, '.agents/skills')).sort().join() !== [...selection].sort().join() ||
          readdirSync(join(project, '.agents/skills-hub')).sort().join() !== 'AGENTS.md,version.json' ||
          existsSync(join(project, '.gitignore')) || existsSync(join(project, 'temp'))) {
        throw new Error('技术专项的安装范围或共享入口不符合预期');
      }
    }
    runNode(cli, ['install', '--all', '--dry-run'], prefix);
    if (existsSync(join(prefix, '.agents'))) throw new Error('安装预览不应创建项目目录');
    if (existsSync(join(prefix, '.claude'))) throw new Error('安装预览不应创建技能链接目录');
    if (existsSync(join(prefix, '.gitignore'))) throw new Error('安装预览不应创建 .gitignore');
    stage('安装全部技能并核对资源');
    const skipped = skippedSkillLinks(runNode(cli, ['install', '--all'], prefix));
    let skills = 0;
    const names = [];
    const packages = catalog(root);
    const prompts = promptCatalog(root);
    const domains = persistenceDomains(packages);
    for (const { name, source } of packages) {
      const target = join(prefix, '.agents', 'skills', name);
      verifySkillLink(prefix, name, skipped);
      for (const relative of regularFiles(source)) {
        if (!readFileSync(join(source, relative)).equals(readFileSync(join(target, relative)))) {
          throw new Error(`npm 安装后资源内容不同：${name}/${relative}`);
        }
        if (process.platform !== 'win32') {
          const executable = file => lstatSync(file).mode & 0o111;
          if (Boolean(executable(join(source, relative))) !== Boolean(executable(join(target, relative)))) {
            throw new Error(`npm 安装后脚本执行位不同：${name}/${relative}`);
          }
        }
      }
      names.push(name);
      skills += 1;
    }
    for (const { file, source } of prompts) {
      const target = join(prefix, '.agents', 'skills-hub', 'prompts', file);
      if (!existsSync(target) || !readFileSync(source).equals(readFileSync(target))) {
        throw new Error(`npm 全装后提示词内容不同：${file}`);
      }
    }
    if (names.includes('dev-archive') && names.includes('dev-postmortem')) {
      runNode(join(prefix, '.agents/skills/dev-archive/scripts/check-knowledge.mjs'), ['--root', prefix], prefix);
    }
    for (const relative of regularFiles(join(root, 'licenses'))) {
      if (!readFileSync(join(root, 'licenses', relative)).equals(readFileSync(join(installed, 'licenses', relative)))) {
        throw new Error(`npm 包内许可不一致：${relative}`);
      }
    }
    const hub = join(prefix, '.agents', 'skills-hub');
    if (!existsSync(join(hub, 'AGENTS.md')) || JSON.parse(readFileSync(join(hub, 'version.json'), 'utf8')).version !== packed.version) {
      throw new Error('项目入口或实际安装版本不正确');
    }
    for (const domain of domains) {
      if (!existsSync(join(hub, domain, 'AGENTS.md'))) {
        throw new Error(`安装所选领域后缺少持久化导航：${domain}`);
      }
    }
    for (const resource of persistenceResources(root)) {
      if (!readFileSync(join(root, resource)).equals(readFileSync(join(installed, resource)))) throw new Error(`安装初始化资源不同：${resource}`);
    }
    stage('复查重复安装和链接');
    const skippedAgain = skippedSkillLinks(runNode(cli, ['install', '--all'], prefix));
    const links = names.filter(name => verifySkillLink(prefix, name, skippedAgain)).length;
    const ignores = [(domains.size || prompts.length) && '/temp/skills-hub/', domains.has('home') && '/.agents/skills-hub/home/local.json', domains.has('ops') && '/.agents/skills-hub/ops/**/env.md'].filter(Boolean);
    if (ignores.length && readFileSync(join(prefix, '.gitignore'), 'utf8') !== ignores.join('\n') + '\n') {
      throw new Error('安装和重复安装应只写入所选领域需要的忽略规则');
    }
    if (existsSync(join(prefix, 'temp'))) throw new Error('安装器不应创建临时证据目录');
    if (existsSync(join(prefix, '.agents', 'upstream-skills'))) throw new Error('上游独立技能分组不应创建业务持久化目录');
    if (existsSync(join(prefix, '.agents', 'skills-hub-licenses'))) throw new Error('安装器不应创建项目许可目录');
    const skippedLinks = skills - links;
    console.log(`实际 npm 包验证通过：${packed.name}@${packed.version}，${skills} 个技能，${prompts.length} 条提示词，${links} 个同仓链接，${packed.files.length} 个分发文件；包安装、命令入口、完整资源、许可与重复安装通过。`);
    if (skippedLinks) console.log(`Windows EPERM 跳过 ${skippedLinks} 个 Claude 链接。`);
    return { name: packed.name, version: packed.version, filename: packed.filename, skills, prompts: prompts.length, links, skippedLinks, files: packed.files.length, integrity: packed.integrity };
  } finally {
    rmSync(temporary, { recursive: true, force: true });
  }
}

if (process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url) {
  try { checkPackage(); } catch (error) { console.error(error.message); process.exitCode = 1; }
}
