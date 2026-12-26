#!/usr/bin/env node
import { backupRoot, git, identity, mainRoot, moveEntry } from './scripts/install-moves.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { createHash, randomUUID } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { planPersistence, applyPersistence, verifyPersistence, rollbackPersistence } from './scripts/init-persistence.mjs';

export const repositoryRoot = path.dirname(fileURLToPath(import.meta.url));
export const licenseBundleFiles = Object.freeze([
  'PROJECT-LICENSE.txt', 'deepseek-harness-MIT.txt', 'motion-primitives-MIT.txt',
  'mattpocock-skills-MIT.txt', 'pstack-MIT.txt', 'ai-design-skills-MIT.txt',
  'Speculo-MIT.txt', 'taste-skill-MIT.txt', 'humanlayer-Apache-2.0.txt',
  'humanlayer-NOTICE.txt', 'herdr-Apache-2.0.txt',
]);
const slug = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
export const frontmatterPattern = /^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/;
const utf8 = new TextDecoder('utf-8', { fatal: true, ignoreBOM: true });

export class InstallError extends Error {}

export function isMain(url) {
  if (!process.argv[1]) return false;
  try { return fs.realpathSync(process.argv[1]) === fs.realpathSync(fileURLToPath(url)); }
  catch { return false; }
}

export function readUtf8(filename, fsOps = fs) {
  return utf8.decode(fsOps.readFileSync(filename));
}

export function isWithin(target, boundary) {
  const relative = path.relative(path.resolve(boundary), path.resolve(target));
  return relative === '' || (relative !== '..' && !relative.startsWith(`..${path.sep}`) && !path.isAbsolute(relative));
}

export function regularFiles(directory, fsOps = fs) {
  const root = fsOps.lstatSync(directory, { throwIfNoEntry: false });
  if (!root?.isDirectory() || root.isSymbolicLink()) {
    throw new InstallError(`Expected a real directory: ${directory}`);
  }
  const files = [];
  function visit(parent) {
    for (const name of fsOps.readdirSync(parent).sort()) {
      const entry = path.join(parent, name);
      const stat = fsOps.lstatSync(entry);
      if (stat.isSymbolicLink()) throw new InstallError(`Symlinks are not supported: ${entry}`);
      if (stat.isFile()) files.push(entry);
      else if (stat.isDirectory()) visit(entry);
      else throw new InstallError(`Unsupported filesystem entry: ${entry}`);
    }
  }
  visit(directory);
  return files.sort();
}

export function treeDigest(directory, fsOps = fs, sourceNames = new Map()) {
  const digest = createHash('sha256');
  const length = (value) => { const bytes = Buffer.alloc(8); bytes.writeBigUInt64BE(BigInt(value)); return bytes; };
  const files = regularFiles(directory, fsOps);
  const originals = new Map([...sourceNames].map(([file, canonical]) => [canonical, file]));
  const paths = sourceNames.size ? files.map(file => sourceNames.get(file) ?? file).sort() : files;
  for (const canonical of paths) {
    const filename = originals.get(canonical) ?? canonical;
    const relative = Buffer.from(path.relative(directory, canonical).split(path.sep).join('/'));
    const content = fsOps.readFileSync(filename);
    digest.update(length(relative.length)).update(relative).update(length(content.length)).update(content);
    if (process.platform !== 'win32') {
      const mode = Buffer.alloc(2);
      mode.writeUInt16BE(fsOps.statSync(filename).mode & 0o111);
      digest.update(mode);
    }
  }
  return digest.digest('hex');
}

export function select(skills, domains = [], names = [], allSkills = false) {
  const knownDomains = new Set(skills.map((skill) => skill.domain));
  const knownNames = new Set(skills.map((skill) => skill.name));
  const unknown = new Set([...domains.filter((value) => !knownDomains.has(value)), ...names.filter((value) => !knownNames.has(value))]);
  if (unknown.size) throw new InstallError(`Unknown selection: ${[...unknown].sort().join(', ')}. Run 'list'.`);
  return skills.filter((skill) => allSkills || domains.includes(skill.domain) || names.includes(skill.name));
}

export function withInstallDependencies(skills, selected) {
  if (!selected.some(skill => skill.name === 'home-website')) return selected;
  const names = new Set([...selected.map(skill => skill.name), 'home-project-changelog', 'home-route']);
  return select(skills, [], [...names]);
}

export function createInstaller({ repository = repositoryRoot, fsOps = fs, platform = process.platform, wait,
  owners = [], doctor, onProgress, cancelled } = {}) {
  let current = { phase: '正在检查安装环境' };
  function report(event) {
    // 观察端断开不能打断事务，尤其不能打断回滚或释放锁。
    try { onProgress?.(event); } catch { /* 离线继续完成事务 */ }
  }
  function checkpoint(event) {
    current = event;
    report(event);
    if (cancelled?.()) throw new InstallError('已取消安装。');
  }
  function* items(phase, list, recovering = false) {
    const update = recovering ? event => { current = event; report(event); } : checkpoint;
    for (const [done, item] of list.entries()) {
      update({ phase, item: item.name, done, total: list.length });
      yield item;
    }
    if (list.length) update({ phase, done: list.length, total: list.length });
  }
  function runGit(cwd, ...args) {
    const operation = args[0] === 'worktree' ? args[1] === 'move' ? '移动工作树' : '核对工作树登记'
      : ({ 'rev-parse': '核对仓库', 'ls-files': '核对索引', status: '检查工作树状态', 'check-ignore': '核对忽略规则' })[args[0]];
    report({ phase: '正在通过 Git ' + operation });
    try { return git(cwd, ...args); }
    finally { report(current); }
  }
  const rootOf = project => mainRoot(project, fsOps, runGit);
  const options = { platform, wait, runGit, checkpoint, onRetry: retry => report({ ...current, ...retry }) };
  const skillRoot = path.join(repository, 'skills');
  const upstreamRoot = path.join(repository, 'upstream-skills');
  const licenseRoot = path.join(repository, 'licenses');
  const exists = (filename) => fsOps.lstatSync(filename, { throwIfNoEntry: false });

  // npm unpack can rename these upstream resources. Restore their names only
  // in our staged copy, never in node_modules or a consumer's existing skill.
  function sourceNames(item) {
    const names = new Map();
    if (item.name !== 'zh-archify') return names;
    for (const dir of ['modules/code-analysis', 'modules/code-analysis/extract/rust']) {
      const original = path.join(item.source, dir, '.gitignore');
      const unpacked = path.join(item.source, dir, '.npmignore');
      if (!exists(original) && exists(unpacked)?.isFile()) names.set(unpacked, original);
    }
    return names;
  }

  function catalog() {
    checkpoint({ phase: '正在扫描技能目录' });
    const skills = [];
    const seen = new Set();
    function directories(root) {
      const rootStat = exists(root);
      if (!rootStat) return [];
      if (rootStat.isSymbolicLink()) throw new InstallError(`Symlinked source directory: ${root}`);
      if (!rootStat.isDirectory()) throw new InstallError(`Expected a source directory: ${root}`);
      return fsOps.readdirSync(root).sort().filter(name => {
        const source = path.join(root, name);
        const stat = exists(source);
        if (stat.isSymbolicLink()) throw new InstallError(`Symlinked source directory: ${source}`);
        return stat.isDirectory();
      });
    }
    function addSkill(domain, name, source, prefix) {
      const manifest = path.join(source, 'SKILL.md');
      if (!exists(manifest)) return;
      if (!slug.test(domain) || !slug.test(name)) throw new InstallError(`Invalid domain or skill name: ${domain}/${name}`);
      if (name.length > 64 || !name.startsWith(`${prefix}-`)) {
        throw new InstallError(`Skill must be named ${prefix}-xxx (max 64 characters): ${name}`);
      }
      checkpoint({ phase: '正在扫描技能目录', item: name });
      regularFiles(source, fsOps);
      const header = readUtf8(manifest, fsOps).match(frontmatterPattern);
      if (!header) throw new InstallError(`Missing frontmatter: ${manifest}`);
      const declared = header[1].match(/^name:\s*([^\r\n]+)/m)?.[1].trim().replace(/^["']+|["']+$/g, '');
      if (declared !== name) throw new InstallError(`Frontmatter name must equal directory name: ${manifest}`);
      if (seen.has(name)) throw new InstallError(`Duplicate install name: ${name}`);
      seen.add(name);
      const description = header[1].match(/^description:\s*([^\r\n]+)/m)?.[1].trim().replace(/^["']|["']$/g, '') ?? '';
      skills.push({ domain, name, source, description });
    }
    for (const domain of directories(skillRoot)) {
      if (domain === 'upstream-skills') throw new InstallError('The upstream-skills group belongs at the repository root, not inside skills/.');
      const domainPath = path.join(skillRoot, domain);
      for (const name of directories(domainPath)) addSkill(domain, name, path.join(domainPath, name), domain);
    }
    for (const name of directories(upstreamRoot)) addSkill('upstream-skills', name, path.join(upstreamRoot, name), 'zh');
    if (!skills.length) throw new InstallError(`No skills found in ${skillRoot} or ${upstreamRoot}`);
    return skills;
  }

  function checkDirectory(filename) {
    const stat = exists(filename);
    if (stat && (stat.isSymbolicLink() || !stat.isDirectory())) {
      throw new InstallError(`Refusing a symlink or non-directory destination: ${filename}`);
    }
  }

  function checkDirectoryPath(project, directory) {
    if (!isWithin(directory, project)) throw new InstallError(`Destination is outside the current project: ${directory}`);
    let current = project;
    checkDirectory(current);
    for (const part of path.relative(project, directory).split(path.sep).filter(Boolean)) {
      current = path.join(current, part);
      checkDirectory(current);
    }
  }

  function installedNames(skills, project) {
    const agents = path.join(project, '.agents');
    const target = path.join(agents, 'skills');
    if (!exists(agents)?.isDirectory() || !exists(target)?.isDirectory()) return [];
    return skills.filter(({ name }) => {
      const directory = path.join(target, name);
      return exists(directory)?.isDirectory() && exists(path.join(directory, 'SKILL.md'))?.isFile();
    }).map(({ name }) => name);
  }

  function planLink(name, project, canonical) {
    const relative = `.claude/skills/${name}`;
    const destination = path.join(project, '.claude', 'skills', name);
    const target = path.relative(path.dirname(destination), canonical);
    const stat = exists(destination);
    if (!stat) return { path: relative, destination, target, kind: 'link' };
    if (!stat.isSymbolicLink()) {
      throw new InstallError(`Claude skill entry conflict: ${destination} is not a symlink. Expected a directory symlink to ${canonical}; existing content was not changed.`);
    }
    const previous = fsOps.readlinkSync(destination);
    const resolved = path.resolve(path.dirname(destination), previous);
    // 预期本体尚未安装时，准确指向它的断链仍是可保留的入口。
    let matches = path.relative(resolved, canonical) === '';
    if (exists(canonical)) {
      try {
        matches = path.relative(fsOps.realpathSync(destination), fsOps.realpathSync(canonical)) === '' &&
          fsOps.statSync(destination).isDirectory();
      }
      catch (error) {
        if (!['ENOENT', 'ENOTDIR', 'ELOOP'].includes(error.code)) throw error;
        matches = false;
      }
    }
    if (!matches) {
      throw new InstallError(`Claude skill entry conflict: ${destination} -> ${previous}. Expected ${canonical}; the existing link and its target were not changed.`);
    }
    return { path: relative, destination, target: previous, kind: 'preserved' };
  }

  function checkLinkParents(project) {
    for (const relative of ['.agents', '.agents/skills', '.claude', '.claude/skills']) {
      checkDirectory(path.join(project, relative));
    }
  }

  function verifyLink(action, project) {
    checkLinkParents(project);
    checkDirectory(action.destination);
    const actual = planLink(action.name, project, action.destination);
    const expectedKind = action.link.kind === 'skipped' ? 'link' : 'preserved';
    if (actual.kind !== expectedKind || actual.target !== action.link.target ||
        (actual.kind === 'preserved' && path.relative(fsOps.realpathSync(actual.destination), fsOps.realpathSync(action.destination)) !== '')) {
      throw new InstallError(`Claude skill link verification failed: ${action.link.destination}`);
    }
    if (actual.kind === 'link') return;
    const manifest = path.join(actual.destination, 'SKILL.md');
    if (!exists(manifest)?.isFile()) throw new InstallError(`Expected a regular skill entry: ${manifest}`);
  }

  // 仅识别 v0.1.60 已核对的 Core 原包。摘要覆盖有序相对路径、长度和原字节。
  const herdrIdentity = new Map([
    ['tools-herdr-core', '00fba5ea1121091bb9a519aceaa255dc8ed6b5e4a61f272d4be6b7009d2d304c'],
  ]);

  function checkHerdrTopics(project, suffix) {
    const locations = [];
    const blocked = [];
    for (const parent of ['.agents/system', '.agents/skills-hub/system']) {
      const directory = path.join(project, parent, suffix);
      checkDirectoryPath(project, directory);
      if (!exists(directory)) continue;
      locations.push(directory);
      // 即使清单全为 done，也不能确定 worker 已交回，历史主题由 doctor 核实并归位。
      if (fsOps.readdirSync(directory).length) {
        blocked.push(directory);
      }
    }
    if (blocked.length && !doctor?.herdrStopped) throw new InstallError('旧 Herdr 主题待核实，请先用 tools-doctor 核对派发、回执和交接：' + blocked.join('、'));
    return locations;
  }

  function previousHerdr(item, project) {
    const expected = herdrIdentity.get(item.name);
    if (!expected) return;
    const name = item.name.replace(/^tools-/, 'system-');
    const directory = path.join(project, '.agents', 'skills', name);
    checkDirectory(directory);
    const link = planLink(name, project, directory);
    if (!exists(directory) && link.kind === 'link') return;
    link.id = identity(exists(link.destination));
    if (!exists(directory) && link.kind === 'preserved' && link.target !== path.relative(path.dirname(link.destination), directory)) {
      throw new InstallError('旧链接必须准确指向同仓相对路径 ' + link.destination + ' → ' + link.target + '，预期 ' + directory);
    }
    if (!exists(directory)) return { name, directory, link, orphan: true };
    const hash = createHash('sha256');
    for (const file of regularFiles(directory, fsOps)) {
      const relative = path.relative(directory, file).split(path.sep).join('/');
      const bytes = fsOps.readFileSync(file);
      hash.update(relative + '\0' + bytes.length + '\0').update(bytes);
    }
    const entries = fsOps.readdirSync(directory, { recursive: true });
    if (entries.length !== 6 || !([expected, ...(doctor?.coreHashes ?? [])].includes(hash.digest('hex')))) {
      throw new InstallError('旧 Herdr 包有定制或来源未知，请用 tools-doctor 核对并保存差异：' + directory);
    }
    if (item.kind === 'replace') {
      throw new InstallError('Herdr 新旧入口存在冲突，请用 tools-doctor 核对：' + directory + ' 和 ' + item.destination);
    }
    return { name, directory, link, id: identity(exists(directory)) };
  }

  function prepare(skills, project, replace = true) {
    checkpoint({ phase: '正在检查安装环境' });
    const actualProject = rootOf(project);
    for (const source of [skillRoot, upstreamRoot, licenseRoot]) {
      if (exists(source) && isWithin(actualProject, fsOps.realpathSync(source))) {
        throw new InstallError("Run from the target project, outside this repository's source skills and licenses directories (including upstream-skills).");
      }
    }
    project = actualProject;
    const agents = path.join(project, '.agents');
    const target = path.join(agents, 'skills');
    for (const filename of [agents, target, path.join(agents, '.skills-hub-backups')]) checkDirectory(filename);
    checkDirectoryPath(project, path.join(project, backupRoot));
    checkLinkParents(project);
    const actions = [];
    const conflicts = [];
    const packages = skills.map((skill) => ({ source: skill.source, name: skill.name, destination: path.join(target, skill.name) }));
    if (packages.some(item => herdrIdentity.has(item.name))) {
      try { checkHerdrTopics(project, 'herdr-core'); }
      catch (error) { conflicts.push(error.message); }
    }
    for (const item of items('正在核对技能差异', packages)) {
      try {
        checkDirectory(item.destination);
        let kind;
        if (!exists(item.destination)) kind = 'install';
        else if (treeDigest(item.source, fsOps, sourceNames(item)) === treeDigest(item.destination, fsOps)) kind = 'unchanged';
        else if (replace) kind = 'replace';
        else throw new InstallError(`Existing packages differ: ${item.name}. Inspect them first; --replace saves backups before replacement.`);
        const action = { ...item, kind, link: planLink(item.name, project, item.destination) };
        const legacy = previousHerdr(action, project);
        if (legacy) action.legacy = legacy;
        actions.push(action);
      } catch (error) { conflicts.push(error.message); }
    }
    let persistence;
    checkpoint({ phase: '正在检查项目资料' });
    try { persistence = persistencePlan(skills, project, actions.some(a => a.legacy || a.kind === 'replace')); }
    catch (error) { conflicts.push(error.message); }
    if (conflicts.length) {
      throw new InstallError(`Installation conflicts; no files were changed:\n${conflicts.join('\n')}\n后续检查未全部完成。可单装诊断工具 skills-hub install --skill tools-doctor`);
    }
    return { actions, persistence };
  }

  function plan(skills, project, replace = true) {
    return prepare(skills, project, replace).actions;
  }

  function persistencePlan(skills, project, needsBackup) {
    const metadata = path.join(repository, 'package.json');
    // 用独立目录做安装演练时可能没有包元数据，不为它编造项目版本。
    let version;
    if (exists(metadata)) {
      version = JSON.parse(readUtf8(metadata, fsOps)).version;
      if (typeof version !== 'string') throw new InstallError('The package version is missing.');
    }
    return planPersistence(skills, rootOf(project), fsOps, version, { owners, needsBackup, doctor, runGit });
  }

  function installationInfo(skills, selected, project, replace = true) {
    project = rootOf(project);
    const names = installedNames(skills, project);
    const { persistence: entries, actions } = prepare(selected, project, replace);
    const record = entries.find(item => item.version);
    const moves = entries.filter(item => item.action === 'move');
    const ignore = entries.find(item => item.ignoreRules);
    const legacyNames = [...herdrIdentity.keys()].map(name => name.replace(/^tools-/, 'system-'));
    const installed = installedNames(legacyNames.map(name => ({ name })), project);
    const previous = !names.length && !installed.length ? '项目未安装'
      : record?.installed ? '项目已安装 ' + record.installed : '项目已安装，版本未知';
    const lines = [previous + ' → 本次安装 ' + (record?.version ?? '版本未知')];
    lines.push('备份根 ' + backupRoot + '/');
    for (const action of actions) {
      const old = action.legacy;
      if (old?.orphan) lines.push('拟备份失效链接 ' + old.link.destination + ' → ' + old.link.target + '，本体缺失 ' + old.directory);
    }
    lines.push(...(ignore?.warnings ?? []));
    if (installed.length) lines.push('发现旧入口 ' + installed.join('、') + '。仅切换明确选中的对应新包，原业务记录留在原处。');
    for (const item of selected) {
      if (!herdrIdentity.has(item.name)) continue;
      for (const location of checkHerdrTopics(project, item.name.slice(6))) lines.push('保留历史主题：' + location);
    }
    if (record?.previous && !record.installed) lines.push('项目版本无效，成功后更新 ' + record.path);
    if (names.some(name => !selected.some(skill => skill.name === name))) {
      lines.push('仅更新所选技能。未选技能可能仍使用旧目录，请用同一版本更新相关领域。');
    }
    if (moves.length) {
      lines.push('将迁移以下目录，请核对自定义资料中的路径引用。');
      for (const item of moves) lines.push(item.from + ' → ' + item.path + (item.owner ? ' 所属仓 ' + item.owner : ''));
    }
    if (ignore && ignore.action !== 'preserve') {
      lines.push('核对并补齐 .gitignore 默认规则，保留项目例外：' + ignore.ignoreRules.join('、'));
    }
    return { version: record?.version, summary: lines.join('\n'), moves, actions, persistence: entries };
  }

  function apply(skills, project, replace = true) {
    project = rootOf(project);
    return commit(skills, project, replace, prepare(skills, project, replace));
  }

  // 只复用本次执行刚生成的锁前计划。交互确认前的预览不能传入 commit。
  function execute(skills, selected, project, { replace, dryRun }, stdout) {
    project = rootOf(project);
    const preview = installationInfo(skills, selected, project, replace);
    stdout(preview.summary);
    const result = dryRun ? { ...preview, backup: null } : commit(selected, project, replace, preview);
    return { ...result, project };
  }

  function commit(skills, project, replace, { actions, persistence }) {
    if (actions.every((action) => !action.legacy && action.kind === 'unchanged' && action.link.kind === 'preserved') && persistence.every(item => item.action === 'preserve')) {
      for (const action of items('正在核对兼容入口', actions)) verifyLink(action, project);
      return { actions, backup: null, persistence };
    }
    const agents = path.join(project, '.agents');
    const locks = [];
    let staging = null;
    let backup = null;
    const journal = { skills: [], persistence: [], links: [], directories: [] };
    const recoveryErrors = [];
    let failure = null;
    function ensureDirectory(directory) {
      checkDirectoryPath(project, directory);
      if (!exists(directory)) {
        fsOps.mkdirSync(directory);
        journal.directories.push(directory);
      }
    }
    try {
      checkpoint({ phase: '正在获取安装锁' });
      ensureDirectory(agents);
      // 先取得旧版共用锁；链接补建也与现有安装事务互斥。
      if (!doctor?.locked) for (const name of ['.skills-wta-install.lock', '.skills-hub-install.lock']) {
        const lock = path.join(agents, name);
        try { fsOps.mkdirSync(lock); }
        catch (error) {
          if (error.code !== 'EEXIST') throw error;
          throw new InstallError(`An installer lock exists: ${lock}. Check for a running installer before removing a stale lock.`);
        }
        locks.push(lock);
      }
      const original = actions;
      const originalMoves = persistence.filter(item => item.action === 'move');
      ({ actions, persistence } = prepare(skills, project, replace));
      if (actions.some((a, i) => JSON.stringify(a.legacy) !== JSON.stringify(original[i].legacy))) {
        throw new InstallError('Herdr 旧入口已变化，请重新检查。');
      }
      const moves = persistence.filter(item => item.action === 'move');
      if (actions.some((a, i) => a.kind !== original[i].kind || a.destination !== original[i].destination ||
          a.link.kind !== original[i].link.kind || a.link.target !== original[i].link.target) ||
          moves.length !== originalMoves.length || moves.some((m, i) => m.source !== originalMoves[i].source ||
            m.destination !== originalMoves[i].destination || m.owner !== originalMoves[i].owner)) {
        throw new InstallError('获取安装锁后计划发生变化，请重新核对安装目标。');
      }
      const changes = actions.filter(action => action.kind !== 'unchanged');
      if (changes.length) staging = fsOps.mkdtempSync(path.join(agents, '.skills-hub-stage-'));
      for (const action of items('正在暂存变更', changes)) {
        const staged = path.join(staging, action.name);
        fsOps.cpSync(action.source, staged, { recursive: true, errorOnExist: true, force: false });
        for (const [from, to] of sourceNames(action)) {
          fsOps.renameSync(path.join(staged, path.relative(action.source, from)), path.join(staged, path.relative(action.source, to)));
        }
      }
      checkpoint({ phase: '正在准备项目资料' });
      applyPersistence(persistence.filter(item => !item.version), project, fsOps, journal.persistence, options);
      ensureDirectory(path.join(agents, 'skills'));
      if (actions.some(action => action.legacy || action.kind === 'replace')) {
        checkpoint({ phase: '正在准备备份目录' });
        const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');
        const backups = path.join(project, backupRoot);
        ensureDirectory(path.join(project, 'temp'));
        ensureDirectory(path.join(project, 'temp/skills-hub'));
        ensureDirectory(backups);
        backup = path.join(backups, `${stamp}-${randomUUID().replaceAll('-', '').slice(0, 8)}`);
        ensureDirectory(backup);
      }
      const switching = actions.filter(action => action.kind !== 'unchanged' || herdrIdentity.has(action.name));
      for (const action of items('正在安装技能', switching)) {
        if (herdrIdentity.has(action.name)) {
          checkLinkParents(project);
          checkHerdrTopics(project, 'herdr-core');
          const old = previousHerdr(action, project);
          if (JSON.stringify(old) !== JSON.stringify(action.legacy)) {
            throw new InstallError('Herdr 旧入口已变化，请重新检查。');
          }
          if (old) {
            const retire = (destination, filename) => {
              const previous = path.join(backup, filename);
              const target = destination === old.link.destination ? old.link.target : undefined;
              moveEntry(fsOps, project, destination, previous, '备份旧入口', options);
              journal.skills.push({ destination, previous, target });
              if (target && fsOps.readlinkSync(previous) !== target) throw new Error('旧链接备份核对失败 ' + previous);
            };
            if (old.link.kind === 'preserved') {
              retire(old.link.destination, old.name + '.link');
              const record = path.join(backup, old.name + '.link.json');
              fsOps.writeFileSync(record, JSON.stringify({ path: old.link.path, target: old.link.target }) + '\n', { flag: 'wx' });
              journal.skills.push({ destination: record, metadata: fsOps.readFileSync(record) });
            }
            if (!old.orphan) retire(old.directory, old.name);
          }
        }
        if (action.kind === 'unchanged') continue;
        const digest = treeDigest(path.join(staging, action.name), fsOps);
        let previous = null;
        if (action.kind === 'replace') {
          report({ phase: '正在备份技能', item: action.name });
          previous = path.join(backup, action.name);
          moveEntry(fsOps, project, action.destination, previous, '备份技能', options);
        }
        const entry = { destination: action.destination, previous };
        journal.skills.push(entry);
        checkpoint({ ...current, phase: '正在切换技能' });
        moveEntry(fsOps, project, path.join(staging, action.name), action.destination, '切换技能', options);
        entry.digest = digest;
      }
      ensureDirectory(path.join(project, '.claude'));
      ensureDirectory(path.join(project, '.claude', 'skills'));
      for (const action of items('正在处理兼容入口', actions)) {
        checkLinkParents(project);
        checkDirectory(action.destination);
        const current = planLink(action.name, project, action.destination);
        if (current.kind !== action.link.kind || current.target !== action.link.target) {
          throw new InstallError(`Claude skill entry changed during installation: ${action.link.destination}`);
        }
        if (action.link.kind === 'link') {
          try { fsOps.symlinkSync(action.link.target, action.link.destination, 'dir'); }
          catch (error) {
            if (platform === 'win32' && error.code === 'EPERM' && (action.legacy?.orphan || action.legacy?.link.kind !== 'preserved')) {
              action.link.kind = 'skipped';
              continue;
            }
            throw new InstallError(`Cannot create directory symlink ${action.link.destination} -> ${action.link.target}: ${error.code ?? ''} ${error.message}`);
          }
          journal.links.push(action.link);
        }
        verifyLink(action, project);
      }
      for (const action of items('正在核对安装结果', actions)) {
        verifyLink(action, project);
        if (treeDigest(action.source, fsOps, sourceNames(action)) !== treeDigest(action.destination, fsOps)) {
          throw new InstallError(`Installed skill verification failed: ${action.destination}`);
        }
      }
      checkpoint({ phase: '正在核对项目资料' });
      verifyPersistence(persistence, project, fsOps, runGit);
      // 迁移、内容和兼容入口均核对后，最后才推进项目版本。
      const record = persistence.find(item => item.version);
      checkpoint({ phase: record ? '正在核对项目版本' : '正在完成安装' });
      if (record) {
        applyPersistence([record], project, fsOps, journal.persistence);
        const saved = JSON.parse(readUtf8(record.destination, fsOps));
        if (saved.version !== record.version) throw new InstallError('项目版本记录核对失败：' + record.destination);
      }
    } catch (error) {
      failure = error;
      for (const link of items('正在处理兼容入口回滚', [...journal.links].reverse(), true)) {
        try {
          checkLinkParents(project);
          const stat = exists(link.destination);
          if (!stat) continue;
          if (!stat.isSymbolicLink() || fsOps.readlinkSync(link.destination) !== link.target) {
            throw new InstallError('The created link changed; preserving the current entry for manual recovery.');
          }
          fsOps.unlinkSync(link.destination);
        } catch (recoveryError) { recoveryErrors.push(`${link.destination}: ${recoveryError.message}`); }
      }
      for (const item of items('正在处理技能恢复', [...journal.skills].reverse(), true)) {
        try {
          checkDirectoryPath(project, path.dirname(item.destination));
          if (item.metadata) {
            if (!exists(item.destination)?.isFile() || !fsOps.readFileSync(item.destination).equals(item.metadata)) {
              throw new InstallError('链接记录已变化，请人工核对');
            }
            fsOps.unlinkSync(item.destination);
            continue;
          }
          if (item.previous !== null) checkDirectoryPath(project, path.dirname(item.previous));
          if (exists(item.destination)) {
            if (!item.digest || treeDigest(item.destination, fsOps) !== item.digest) {
              throw new InstallError('安装期间目标已变化，保留当前内容。');
            }
            fsOps.rmSync(item.destination, { recursive: true });
          }
          if (item.previous !== null) {
            moveEntry(fsOps, project, item.previous, item.destination, '恢复技能', options);
            if (item.target && fsOps.readlinkSync(item.destination) !== item.target) throw new Error('恢复链接核对失败');
          }
        } catch (recoveryError) { recoveryErrors.push(`${item.destination}: ${recoveryError.message}`); }
      }
      report(current = { phase: '正在恢复项目资料' });
      recoveryErrors.push(...rollbackPersistence(journal.persistence, fsOps, recoveryErrors.length > 0));
    } finally {
      report({ phase: '正在清理临时目录和安装锁' });
      if (staging !== null) {
        try { checkDirectoryPath(project, path.dirname(staging)); fsOps.rmSync(staging, { recursive: true, force: true }); }
        catch (error) { recoveryErrors.push(`${staging}: ${error.message}`); }
      }
      for (const lock of locks.reverse()) {
        try { checkDirectoryPath(project, lock); fsOps.rmdirSync(lock); }
        catch (error) { recoveryErrors.push(`${lock}: ${error.message}`); }
      }
      if (failure) {
        for (const directory of [...journal.directories].reverse()) {
          try { checkDirectoryPath(project, directory); fsOps.rmdirSync(directory); }
          catch (error) {
            if (!['ENOENT', 'ENOTEMPTY', 'EEXIST'].includes(error.code)) recoveryErrors.push(`${directory}: ${error.message}`);
          }
        }
      }
    }
    if (failure) {
      if (recoveryErrors.length) {
        if (!onProgress) throw new InstallError(`Installation failed: ${failure.message}. Some files need manual recovery.${backup ? ` Keep ${backup}.` : ''} ${recoveryErrors.join('; ')}`);
        throw new InstallError(`安装失败，部分项目需要人工恢复：${failure.message}${backup ? ` 请保留备份 ${backup}。` : ''} ${recoveryErrors.join('; ')}`);
      }
      if (!onProgress) throw new InstallError(`Installation failed; changes to skill directories, Claude links and project initialization files were rolled back: ${failure.message}`);
      throw new InstallError(`本轮变更已恢复：${failure.message}`);
    }
    return { actions, backup, persistence, cleanupWarnings: recoveryErrors };
  }
  return { catalog, installedNames, installationInfo, plan, prepare, apply, persistencePlan, execute };
}

export function catalog(repository = repositoryRoot) { return createInstaller({ repository }).catalog(); }

const usage = `Usage: skills-hub <list|install> [--domain DOMAIN ...] [--skill NAME ...] [--all]
       skills-hub doctor [--dry-run] [--herdr-stopped] [--repair-links] [--worktree-owner PATH]
       skills-hub doctor --home PATH [--require-skill NAME ...] [--dry-run]  (read-only)
       skills-hub install <selection> [--dry-run] [--replace]

Install complete skills into the current project's .agents/skills/ and link each selected .claude/skills/<name> to that same skill. No destination option.
When replacing an existing Herdr link, failure to create its successor rolls back the switch.
Otherwise on Windows, EPERM while creating a Claude directory symlink skips that link and prints a warning. Reinstall with symlink permission to add it.
Conflicting Claude entries are never replaced.
--domain upstream-skills selects the independent Chinese upstream skills; it creates no domain navigation.
--domain offices selects Chinese writing, Word, OCR, PDF, poster, PowerPoint and Excel skills.
Use --skill offices-human for Chinese writing alone. Only the other office skills need extra runtime dependencies.
Selecting offices-poster initializes offices navigation. Series records are created only when used.
--domain tech selects optional platform and runtime skills without a separate data directory.
Use --skill tech-ios tech-go to install just these two technical skills.
--domain learning selects learning-daily-insight for discovery and learning-tutor for goal-directed study.
Only selected dev, system, ops and home domains move to .agents/skills-hub/ and temp/skills-hub/ when safe.
--domain tools selects Gitea, Herdr Core, playbooks, tools-doctor and the user-invoked tools-prompt-audit.
Install --skill tools-doctor separately to diagnose conflicts. Use doctor --home PATH for Home checks without upgrading.
It initializes navigation for selected domains and preserves existing Home AGENTS.md files and business records.
.agents/skills-hub/version.json records the installer version after a successful project install.
Any selected or existing data domain adds /temp/skills-hub/ to .gitignore when missing.
Dev moves registered checkouts to temp/skills-hub/worktree/ and backups go to temp/skills-hub/backups/.
--worktree-owner PATH  Authorize a specific external main checkout for Git worktree moves.
Home protects /.agents/skills-hub/home/local.json.
--dry-run  Preview without writing files.
Differing selected skills are backed up and replaced automatically.
--replace  Accepted for compatibility; replacement is already the default.
`;

function parseArguments(argv) {
  if (argv.length === 1 && ['--version', '-v'].includes(argv[0])) return { version: true };
  if (argv.includes('--help') || argv.includes('-h')) return { help: true };
  const [command, ...tokens] = argv;
  if (!['list', 'install'].includes(command)) throw new Error('Choose the list or install command.');
  const result = { command, domains: [], names: [], all: false, dryRun: false, replace: true };
  for (let index = 0; index < tokens.length; index += 1) {
    const token = tokens[index];
    if (token === '--worktree-owner' && command === 'install') {
      if (!tokens[index + 1] || tokens[index + 1].startsWith('-')) throw new Error('Missing worktree owner path');
      (result.owners ??= []).push(path.resolve(tokens[++index]));
    }
    else if (token === '--all') result.all = true;
    else if (token === '--dry-run' && command === 'install') result.dryRun = true;
    else if (token === '--replace' && command === 'install') result.replace = true;
    else if (token === '--domain' || token === '--skill') {
      const values = [];
      while (index + 1 < tokens.length && !tokens[index + 1].startsWith('-')) values.push(tokens[++index]);
      if (!values.length) throw new Error(`${token} needs at least one value.`);
      result[token === '--domain' ? 'domains' : 'names'].push(...values);
    } else throw new Error(`Unknown argument: ${token}`);
  }
  return result;
}

export function main(argv = process.argv.slice(2), {
  repository = repositoryRoot, project = process.cwd(), stdout = console.log, stderr = console.error, warn = console.warn,
  onProgress, cancelled, onResult,
} = {}) {
  let args;
  try { args = parseArguments(argv); }
  catch (error) { stderr(`${error.message}\n${usage}`); return 2; }
  if (args.help) { stdout(usage); return 0; }
  try {
    if (args.version) {
      const { version } = JSON.parse(readUtf8(path.join(repository, 'package.json')));
      if (typeof version !== 'string' || !version) throw new InstallError('The package version is missing.');
      stdout(version);
      return 0;
    }
    const installer = createInstaller({ repository, owners: args.owners, onProgress, cancelled });
    const skills = installer.catalog();
    const everything = args.all || (args.command === 'list' && !args.domains.length && !args.names.length);
    const requested = select(skills, args.domains, args.names, everything);
    if (!requested.length) throw new InstallError("Choose --domain, --skill, or --all. Run 'list' to see available skills.");
    if (args.command === 'list') {
      const width = Math.max(8, ...requested.map(skill => skill.domain.length));
      for (const skill of requested) stdout(`${skill.domain.padEnd(width)} ${skill.name}`);
      return 0;
    }
    const selected = withInstallDependencies(skills, requested);
    const { actions, backup, persistence, cleanupWarnings = [], project: actualProject } =
      installer.execute(skills, selected, project, args, stdout);
    stdout(`Destination: ${path.join(actualProject, '.agents', 'skills')}`);
    stdout(`Claude entries: ${path.join(actualProject, '.claude', 'skills')}`);
    for (const action of actions) {
      const prefix = args.dryRun ? 'would ' : '';
      if (action.legacy) stdout(prefix + 'backup ' + action.legacy.name + ' → ' + action.name);
      stdout(`${prefix}${action.kind.padEnd(9)} ${action.name} | ${prefix}${action.link.kind.padEnd(9)} ${action.link.path} -> ${action.link.target}`);
    }
    for (const item of persistence) stdout(`${args.dryRun ? 'would ' : ''}${item.action.padEnd(9)} ${item.path}`);
    if (backup !== null) stdout(`Backups: ${backup}`);
    for (const issue of cleanupWarnings) warn('警告：安装已完成，以下临时项需要手动清理：' + issue);
    if (actions.some(action => action.link.kind === 'skipped')) {
      warn('警告：标记为 skipped 的 .claude/skills/ 软链接未创建（EPERM）。技能已安装到 .agents/skills/。以管理员身份打开终端，或启用 Windows 开发人员模式，再重跑原安装命令补齐链接。');
    }
    const counts = { install: 0, replace: 0, unchanged: 0, skipped: 0 };
    for (const action of actions) {
      counts[action.kind]++;
      if (action.link.kind === 'skipped') counts.skipped++;
    }
    onResult?.(counts);
    return 0;
  } catch (error) { stderr(`Error: ${error.message}`); return 1; }
}

if (isMain(import.meta.url)) {
  const argv = process.argv.slice(2);
  const interactiveRequest = argv.length === 0 || (argv[0] === 'install' && argv.slice(1).every(value => ['--replace', '--dry-run'].includes(value)));
  if (argv[0] === 'doctor' && argv.some(arg => /^--(?:home|require-skill)(?:=|$)/.test(arg))) {
    // Home 诊断只读。缺参和混用升级参数也必须在这个分支内处理。
    const home = await import('./skills/tools/tools-doctor/scripts/home.mjs');
    process.exitCode = home.main(argv.slice(1));
  } else if (argv[0] === 'doctor') {
    Promise.all([import('./skills/tools/tools-doctor/scripts/doctor.mjs'), import(import.meta.url),
      import('./scripts/install-moves.mjs'), import('./scripts/init-persistence.mjs')])
      .then(([entry, installer, moves, persistence]) => entry.run(argv.slice(1), { ...installer, ...moves, ...persistence }))
      .then(code => { process.exitCode = code; })
      .catch(error => { console.error(error.message); process.exitCode = 1; });
  } else if (interactiveRequest && process.stdin.isTTY && process.stdout.isTTY) {
    // 不在本模块顶层 await：cli.mjs 会导入本模块，等待会形成模块求值死锁。
    import('./cli.mjs').then(({ interactive }) => interactive({ argv }))
      .then(code => { process.exitCode = code; })
      .catch(error => { console.error(`Error: ${error.message}`); process.exitCode = 1; });
  } else process.exitCode = main(argv);
}
