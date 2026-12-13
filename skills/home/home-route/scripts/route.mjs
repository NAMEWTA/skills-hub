#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

export class RouteError extends Error {
  constructor(code, message) { super(message); this.code = code; }
}
const fail = (code, message) => { throw new RouteError(code, message); };
const text = (value) => typeof value === 'string' && value.length > 0 && !/[\x00-\x1f\x7f]/u.test(value);
const inside = (root, target) => { const rel = path.relative(root, target); return rel === '' || (!rel.startsWith(`..${path.sep}`) && rel !== '..' && !path.isAbsolute(rel)); };
const exists = (filename) => { try { fs.lstatSync(filename); return true; } catch (error) { if (error.code === 'ENOENT') return false; throw error; } };

function homePath(inputHome) {
  const requested = path.resolve(inputHome);
  if (fs.lstatSync(requested).isSymbolicLink()) fail('UNSAFE_HOME', 'Home 根不能是符号链接；使用明确的真实协调仓库。');
  const root = fs.realpathSync.native(requested);
  if (!fs.statSync(root).isDirectory()) fail('UNSAFE_HOME', 'Home 根必须是已有目录。');
  for (const relative of ['.agents', '.agents/skills-hub', '.agents/skills-hub/home']) {
    const filename = path.join(root, relative);
    if (!exists(filename)) continue;
    const stat = fs.lstatSync(filename);
    if (!stat.isDirectory() || stat.isSymbolicLink()) fail('UNSAFE_HOME', `Home 资料父目录不是同仓普通目录：${relative}`);
  }
  return root;
}

// Unknown SSH servers keep their user and absolute/home-relative path semantics.
// Only GitHub's documented git@github.com clone form has cross-transport identity.
export function normalizeRemote(value) {
  if (!text(value)) fail('INVALID_REMOTE', 'remote 必须是无控制字符的非空字符串。');
  let transport, host, port = '', repoPath, username = '', pathKind = 'absolute';
  if (/^[a-z][a-z0-9+.-]*:\/\//i.test(value)) {
    let url;
    try { url = new URL(value); } catch { fail('INVALID_REMOTE', 'remote URL 无法解析。'); }
    transport = url.protocol.slice(0, -1).toLowerCase();
    if (url.password || url.search || url.hash || (transport !== 'ssh' && url.username)) {
      fail('SECRET_REMOTE', 'remote 不得含认证信息、查询参数或片段；请使用不带秘密的身份 URL。');
    }
    if (!['http', 'https', 'ssh', 'git'].includes(transport)) return { kind: 'opaque', identity: value };
    host = url.hostname.toLowerCase();
    port = url.port;
    username = url.username;
    repoPath = url.pathname.replace(/^\//, '');
  } else {
    const scp = value.match(/^(?:([^@\s/:]+)@)?(\[[^\]]+\]|[^\s/:]+):(.+)$/u);
    if (!scp || /^[A-Za-z]:[\\/]/u.test(value)) return { kind: 'opaque', identity: value };
    transport = 'ssh'; username = scp[1] || ''; host = scp[2].toLowerCase(); repoPath = scp[3];
    pathKind = repoPath.startsWith('/') ? 'absolute' : 'home-relative';
    repoPath = repoPath.replace(/^\//, '');
  }
  repoPath = repoPath.replace(/\/+$/, '').replace(/\.git$/, '');
  if (!host || !repoPath || repoPath.split('/').some(part => !part || part === '.' || part === '..') || /[?#]/u.test(repoPath)) {
    fail('INVALID_REMOTE', 'remote 必须保留明确的 host 与仓库路径。');
  }
  const standardPort = { http: '80', https: '443', ssh: '22', git: '9418' }[transport];
  const authority = !port || port === standardPort ? host : `${host}:${transport}:${port}`;
  const githubClone = host === 'github.com' && username === 'git' && (!port || port === '22') && !repoPath.startsWith('~');
  const identity = transport === 'ssh' && !githubClone
    ? `ssh://${username || '(default)'}@${authority}/${pathKind}/${repoPath}`
    : `${authority}/${repoPath}`;
  return { kind: 'network', host, port: port || null, repositoryPath: repoPath, transport, username: username || null, pathKind, identity };
}

function checkFetchUrl(home, url) {
  const expected = normalizeRemote(url);
  const effective = normalizeRemote(git(homePath(home), ['ls-remote', '--get-url', '--', url]));
  if (expected.kind !== effective.kind || expected.identity !== effective.identity) {
    fail('IDENTITY_CONFLICT', '主 fetch URL 经 Git 重写后的实际身份与登记不同。');
  }
  return { status: 'verified' };
}

function readJson(filename, optional = false) {
  if (optional && !exists(filename)) return undefined;
  if (exists(filename)) {
    const stat = fs.lstatSync(filename);
    if (!stat.isFile() || stat.isSymbolicLink()) fail('UNSAFE_FILE', 'Home 登记和路径覆盖必须是同仓普通文件；不跟随链接读取。');
  }
  try { return JSON.parse(fs.readFileSync(filename, 'utf8')); }
  catch (error) { fail('INVALID_JSON', `${filename} 无法读取为 JSON（${error.code || '语法错误'}）。`); }
}

export function readRegistry(homeRoot, { optional = false } = {}) {
  homeRoot = homePath(homeRoot);
  const value = readJson(path.join(homeRoot, '.agents/skills-hub/home/repos.json'), optional);
  if (value === undefined) return { formatVersion: 2, repos: [] };
  if (![1, 2].includes(value?.formatVersion) || !Array.isArray(value.repos)) fail('REGISTRY_VERSION', '只读取 formatVersion: 1 或 2 的 repos 数组；未知版本不猜测迁移。');
  const names = value.projectNames;
  if (names !== undefined && (!names || typeof names !== 'object' || Array.isArray(names) ||
    Object.entries(names).some(([id, name]) => !/^[a-z0-9][a-z0-9-]*$/u.test(id) || !text(name) || name.trim() !== name))) {
    fail('INVALID_REGISTRY', 'repos.json 的 projectNames 需要稳定 ID 与单行首选名称。');
  }
  const ids = new Set();
  for (const repo of value.repos) {
    if (!repo || !/^[a-z0-9][a-z0-9-]*$/u.test(repo.id || '') || ids.has(repo.id) || !text(repo.localPath)) {
      fail('INVALID_REGISTRY', '登记必须含唯一 id、localPath 与明确 Git 身份；请由 home-setup 校验完整 schema。');
    }
    if (repo.aliases !== undefined && (!Array.isArray(repo.aliases) || repo.aliases.some(alias => !text(alias)))) fail('INVALID_REGISTRY', `仓库 ${repo.id} 的 aliases 无效。`);
    if (repo.groups !== undefined && (!Array.isArray(repo.groups) || repo.groups.some(group => !text(group)))) fail('INVALID_REGISTRY', `仓库 ${repo.id} 的 groups 无效。`);
    if (value.formatVersion === 1) {
      if (typeof repo.remote !== 'string' || Object.hasOwn(repo, 'remotes') || Object.hasOwn(repo, 'primaryRemote')) fail('INVALID_REGISTRY', 'v1 使用原单 remote；迁移后以 v2 保存，不能混用两份身份。');
      if (repo.remote) normalizeRemote(repo.remote);
    } else {
      if (!/^(\.\/|\.\.\/)/u.test(repo.localPath) || repo.localPath.includes('\\') || Object.hasOwn(repo, 'remote')) fail('INVALID_REGISTRY', 'v2 使用 remotes 与显式 Home 相对 localPath；不能混入旧 remote。');
      validateRemotes(repo);
    }
    ids.add(repo.id);
  }
  return value;
}

function validateRemotes(repo) {
  if (!Array.isArray(repo.remotes)) fail('INVALID_REGISTRY', 'v2 remotes 必须是数组。');
  const names = new Set();
  for (const remote of repo.remotes) {
    if (!remote || !text(remote.name) || /\s/u.test(remote.name) || names.has(remote.name) || Object.keys(remote).some(key => !['name', 'urls', 'pushUrls'].includes(key))) fail('INVALID_REGISTRY', 'remote 名称无效、重复或含未知字段。');
    names.add(remote.name);
    for (const key of ['urls', 'pushUrls']) {
      if (!Array.isArray(remote[key])) fail('INVALID_REGISTRY', `remote ${key} 必须是 URL 数组。`);
      for (const url of remote[key]) {
        if (typeof url !== 'string' || /\s/u.test(url)) fail('INVALID_REMOTE', '登记 URL 不得为空或包含空白。');
        normalizeRemote(url);
      }
    }
    if (!remote.urls.length && !remote.pushUrls.length) fail('INVALID_REGISTRY', 'remote 没有 URL，先由 home-setup 核实配置。');
  }
  if (!repo.remotes.length ? repo.primaryRemote !== null : !text(repo.primaryRemote) || !repo.remotes.some(remote => remote.name === repo.primaryRemote && remote.urls.length)) fail('INVALID_PRIMARY_REMOTE', '必须选定含 fetch URL 的 primaryRemote；本地独有仓库写 null。');
}

export function readLocalPaths(homeRoot, registry) {
  homeRoot = homePath(homeRoot);
  const value = readJson(path.join(homeRoot, '.agents/skills-hub/home/local.json'), true);
  if (value === undefined) return {};
  if (!value || typeof value !== 'object' || value.formatVersion !== 1 || !value.paths || typeof value.paths !== 'object' || Array.isArray(value.paths) || Object.keys(value).some(key => !['formatVersion', 'paths'].includes(key))) {
    fail('INVALID_LOCAL', 'local.json 只接受 formatVersion: 1 与 paths（repo ID → 本机路径）。');
  }
  const known = new Set(registry.repos.map(repo => repo.id));
  for (const [id, localPath] of Object.entries(value.paths)) {
    if (!known.has(id) || !text(localPath)) fail('INVALID_LOCAL', `local.json 的 ${id} 不是已登记 ID 或有效路径；禁止身份/配置覆盖。`);
  }
  return value.paths;
}

function trackedProjects(homeRoot, registry, query) {
  const registered = new Set(registry.repos.map(repo => repo.id));
  const ids = new Set(Object.entries(registry.projectNames ?? {})
    .filter(([id, name]) => name === query && !registered.has(id)).map(([id]) => id));
  if (/^[a-z0-9][a-z0-9-]*$/u.test(query) && !registered.has(query)) ids.add(query);
  if (!ids.size) return [];
  const website = path.join(homeRoot, '.agents/skills-hub/home/website');
  const logs = path.join(website, 'changelogs');
  function hasDirectory(directory) {
    const entry = fs.lstatSync(directory, { throwIfNoEntry: false });
    if (entry && !entry.isDirectory()) fail('UNSAFE_FILE', '项目日志须位于 Home 内的普通目录。');
    return Boolean(entry);
  }
  if (!hasDirectory(website)) return [];
  const hasLogs = hasDirectory(logs);
  const site = readJson(path.join(website, 'site.config.json'), true);
  const projects = [];
  for (const id of ids) {
    const entry = hasLogs && fs.lstatSync(path.join(logs, id + '.json'), {throwIfNoEntry:false});
    if (entry && !entry.isFile()) fail('UNSAFE_FILE', '项目日志须为普通文件。');
    const binding = site?.overrides?.[id];
    if (entry || binding?.submoduleOf) projects.push({id, ...(entry && {changelog:'.agents/skills-hub/home/website/changelogs/' + id + '.json'}),
      ...(binding?.submoduleOf && {parent:binding.submoduleOf, submodulePath:binding.submodulePath ?? id})});
  }
  return projects;
}

export function selectRepos(registry, query, { group = false, tracked = [] } = {}) {
  if (!text(query)) fail('MISSING_QUERY', '提供准确 repo ID、别名或显式分组。');
  if (group) return registry.repos.filter(repo => (repo.groups || []).includes(query));
  const candidates = new Map(tracked.map(repo => [repo.id, repo]));
  for (const repo of registry.repos) candidates.set(repo.id, repo);
  if (candidates.has(query)) return [candidates.get(query)];
  const names = new Map(Object.entries(registry.projectNames ?? {}));
  return [...candidates.values()].filter(repo => names.get(repo.id) === query || repo.aliases?.includes(query));
}

function git(cwd, args, { optional = false, missing = [], raw = false } = {}) {
  const env = { ...process.env, GIT_TERMINAL_PROMPT: '0', GIT_OPTIONAL_LOCKS: '0', GIT_NO_LAZY_FETCH: '1' };
  for (const key of ['GIT_DIR', 'GIT_COMMON_DIR', 'GIT_WORK_TREE', 'GIT_INDEX_FILE', 'GIT_PREFIX', 'GIT_OBJECT_DIRECTORY', 'GIT_ALTERNATE_OBJECT_DIRECTORIES', 'GIT_CONFIG', 'GIT_CONFIG_COUNT', 'GIT_CONFIG_PARAMETERS']) delete env[key];
  const result = spawnSync('git', ['-c', 'core.fsmonitor=false', '-C', cwd, ...args], { env, encoding: 'utf8', timeout: 15_000, maxBuffer: 4 * 1024 * 1024, windowsHide: true });
  if (result.error || result.status !== 0) {
    if (!result.error && (missing.includes(result.status) || (optional && Number.isInteger(result.status)))) return null;
    fail('GIT_CHECK_FAILED', `Git 只读核查失败：${args[0]}（${result.error?.code || result.status}）；未执行 fetch、切分支或写入。`);
  }
  return raw ? result.stdout : result.stdout.trim();
}

export function inspectCheckout(inputPath, { branchOnly = false } = {}) {
  const requestedPath = path.resolve(inputPath);
  let realPath;
  // Resolve every compared path through the native filesystem implementation;
  // Windows 8.3 input paths and Git's long paths must have the same identity.
  try { realPath = fs.realpathSync.native(requestedPath); } catch (error) { fail('PATH_UNAVAILABLE', `路径不可达：${requestedPath}（${error.code}）。`); }
  if (!fs.statSync(realPath).isDirectory()) fail('NOT_DIRECTORY', `目标不是目录：${requestedPath}`);
  const actualCheckout = fs.realpathSync.native(git(realPath, ['rev-parse', '--show-toplevel']));
  const gitDir = fs.realpathSync.native(git(actualCheckout, ['rev-parse', '--absolute-git-dir']));
  const commonDir = fs.realpathSync.native(git(actualCheckout, ['rev-parse', '--path-format=absolute', '--git-common-dir']));
  const remoteNames = git(actualCheckout, ['remote']).split('\n').filter(Boolean);
  const remoteEntries = new Map(remoteNames.map(name => [name, { name, urls: [], pushUrls: [] }]));
  const remoteLines = git(actualCheckout, ['config', '--null', '--get-regexp', '^remote\\..*\\.(url|pushurl)$'], { optional: true, raw: true });
  for (const line of (remoteLines || '').split('\0').filter(Boolean)) {
    const match = line.match(/^remote\.(.+)\.(url|pushurl)\n([\s\S]*)$/u);
    if (!match || !remoteEntries.has(match[1])) fail('INVALID_REMOTE', 'Git remote 配置无法完整解析；未忽略未知记录。');
    const remote = remoteEntries.get(match[1]);
    const key = match[2] === 'url' ? 'urls' : 'pushUrls';
    // Empty values clear inherited multi-value URL settings in Git.
    if (!match[3]) { remote[key] = []; continue; }
    try { if (/\s/u.test(match[3])) fail('INVALID_REMOTE', 'URL 包含空白。'); normalizeRemote(match[3]); }
    catch (error) { fail(error.code || 'INVALID_REMOTE', `目标 remote ${match[1]} 的 URL 不适合保存；先由项目 owner 移除内嵌认证信息或修复格式。`); }
    remote[key].push(match[3]);
  }
  const remotes = [...remoteEntries.values()];
  const effectiveFetchUrls = remotes.filter(remote => remote.urls.length).map(remote => {
    const url = git(actualCheckout, ['remote', 'get-url', '--', remote.name], { raw: true }).replace(/\r?\n$/u, '');
    try { if (/\s/u.test(url)) fail('INVALID_REMOTE', 'URL 包含空白。'); normalizeRemote(url); }
    catch (error) { fail(error.code || 'INVALID_REMOTE', `目标 remote ${remote.name} 经 Git URL 重写后的 fetch 地址不适合输出；先由项目 owner 修复，不保存认证信息。`); }
    return { name: remote.name, url };
  });
  const suggestedPrimaryRemote = remotes.find(remote => remote.name === 'origin' && remote.urls.length)?.name || (remotes.length === 1 && remotes[0].urls.length ? remotes[0].name : null);
  const head = git(actualCheckout, ['rev-parse', '--verify', '--quiet', 'HEAD'], { missing: [1] });
  const branchRef = git(actualCheckout, ['symbolic-ref', '--quiet', 'HEAD'], { missing: [1], raw: true })?.replace(/\r?\n$/u, '');
  if (branchRef ? !branchRef.startsWith('refs/heads/') : !head) fail('INVALID_HEAD', 'HEAD 未指向可确认的提交或本地分支。');
  // A full symbolic ref is exact even when a tag shares the branch name.
  const branch = branchRef?.slice('refs/heads/'.length) || null;
  const dirty = branchOnly ? null : Boolean(git(actualCheckout, ['status', '--porcelain=v1', '--untracked-files=normal']));
  return {
    requestedPath, realPath, actualCheckout, gitDir, commonDir,
    isLinkedWorktree: gitDir !== commonDir,
    requestedPathIsGitRoot: realPath === actualCheckout,
    followsPathAlias: requestedPath !== realPath,
    head, branch, dirty, remotes, effectiveFetchUrls, suggestedPrimaryRemote,
    entries: {
      agentsFile: exists(path.join(actualCheckout, 'AGENTS.md')),
      agentsDirectory: exists(path.join(actualCheckout, '.agents')),
      skillsDirectory: exists(path.join(actualCheckout, '.agents/skills')),
    },
    observedAt: new Date().toISOString(), executionHost: os.hostname(),
  };
}

export function resolveReference(checkout, reference) {
  if (!text(reference) || path.isAbsolute(reference) || path.win32.isAbsolute(reference) || reference.split(/[\\/]/u).includes('..')) {
    fail('INVALID_REFERENCE', '项目资料引用必须是实际 checkout 内的相对路径，不接受父目录跳转。');
  }
  checkout = fs.realpathSync.native(path.resolve(checkout));
  const target = path.resolve(checkout, reference);
  if (!inside(checkout, target)) fail('REFERENCE_ESCAPE', '引用离开实际 checkout。');
  const present = exists(target);
  let realTarget = null;
  if (present) {
    try { realTarget = fs.realpathSync.native(target); } catch { fail('BROKEN_REFERENCE', '引用存在但真实目标不可达。'); }
    if (!inside(checkout, realTarget)) fail('REFERENCE_ESCAPE', '引用经 symlink/junction 指向 checkout 之外。');
  }
  return { relativePath: reference, target, realTarget, exists: present, contentsRead: false };
}

export function routeRepo(homeRoot, repo, { localPaths = {}, checkout, reference, branchOnly = false } = {}) {
  homeRoot = homePath(homeRoot);
  const hasLocalPath = Object.hasOwn(localPaths, repo.id);
  const registeredPath = path.resolve(homeRoot, hasLocalPath ? localPaths[repo.id] : repo.localPath);
  const chosenPath = checkout ? path.resolve(homeRoot, checkout) : registeredPath;
  const actual = inspectCheckout(chosenPath, { branchOnly });
  const multiRemote = Object.hasOwn(repo, 'remotes');
  if (multiRemote) validateRemotes(repo);
  else if (typeof repo.remote !== 'string') fail('INVALID_REGISTRY', '旧登记缺少 remote；由 home-setup 核实。');
  const primary = multiRemote ? repo.remotes.find(remote => remote.name === repo.primaryRemote) : null;
  const expected = primary ? normalizeRemote(primary.urls[0]) : repo.remote ? normalizeRemote(repo.remote) : null;
  let identityEvidence;
  if (expected) {
    if (multiRemote) {
      const observed = actual.remotes.find(remote => remote.name === repo.primaryRemote);
      const effective = actual.effectiveFetchUrls.find(remote => remote.name === repo.primaryRemote);
      const observedIdentity = observed?.urls.length && effective ? normalizeRemote(effective.url) : null;
      if (!observedIdentity || observedIdentity.kind !== expected.kind || observedIdentity.identity !== expected.identity) fail('IDENTITY_CONFLICT', `仓库 ${repo.id} 的主 remote ${repo.primaryRemote} 缺失，或首个 fetch URL 经 Git 重写后的实际身份与登记不同；其他 remote 或 push URL 命中不能替代。`);
      identityEvidence = { type: 'remote', expected, actual: observedIdentity, selection: 'primary-remote', primaryRemote: repo.primaryRemote, fetchUrlIndex: 0, matchedRemoteNames: [repo.primaryRemote] };
    } else identityEvidence = matchIdentity(actual.remotes, expected, repo.id, actual.effectiveFetchUrls);
  } else {
    if (actual.remotes.length) fail('IDENTITY_CONFLICT', `仓库 ${repo.id} 登记为本地独有，但实际配置了 remote；先由 home-setup 核实登记。`);
    if (checkout && path.resolve(chosenPath) !== path.resolve(registeredPath)) {
      const registered = inspectCheckout(registeredPath, { branchOnly });
      if (registered.commonDir !== actual.commonDir) fail('IDENTITY_CONFLICT', '无 remote 的替代 checkout 必须由同一 Git common directory 证明，不能把另一个本地仓库视为 worktree。');
    }
    identityEvidence = { type: 'local-only', commonDir: actual.commonDir };
  }
  const remoteDrift = multiRemote ? compareRemotes(repo.remotes, actual.remotes) : [];
  const result = {
    status: 'resolved', repoId: repo.id, purpose: repo.purpose || '', intent: repo.intent,
    homeRoot, registeredPath, pathSource: checkout ? 'explicit-checkout' : hasLocalPath ? 'local-path-override' : 'registry',
    identityEvidence, ...actual, remoteDrift, registryMatches: multiRemote ? !remoteDrift.length : null, registryCoverage: multiRemote ? 'all-configured-remotes' : 'legacy-primary-only',
    contextRead: false,
    next: '由进入实际 checkout 的项目 Agent 读取 AGENTS.md、有关 .agents 资料和所需 SKILL；本结果只核对位置与入口。',
  };
  if (reference) result.reference = resolveReference(actual.actualCheckout, reference);
  return result;
}

export function routeSubmodule(home, registry, id, {parent, submodulePath = id}, options = {}) {
  const owner = registry.repos.find(repo => repo.id === parent);
  if (!owner || id === parent || !text(submodulePath) || !submodulePath.split('/').every(part => /^[a-zA-Z0-9_-][a-zA-Z0-9._-]*$/u.test(part))) {
    fail('INVALID_SUBMODULE', '子模块需要已登记的父仓和有效的相对检出路径。');
  }
  const base = routeRepo(home, owner, {localPaths:options.localPaths, branchOnly:true}).actualCheckout;
  const link = git(base, ['ls-tree','HEAD','--',submodulePath]);
  if (!link.startsWith('160000 commit ') || link.split('\t')[1] !== submodulePath) fail('INVALID_SUBMODULE', '父仓 HEAD 缺少该路径的 Git 子模块。');
  const paths = git(base, ['config','--blob','HEAD:.gitmodules','--get-regexp','^submodule\\..*\\.path$']);
  const entry = paths.split(/\r?\n/u).find(line => line.slice(line.indexOf(' ') + 1) === submodulePath);
  if (!entry) fail('INVALID_SUBMODULE', '父仓 .gitmodules 缺少该子模块。');
  const key = entry.slice(0, entry.indexOf(' ')).replace(/\.path$/u, '.url');
  const remote = git(base, ['config','--local','--get',key]);
  const location = resolveReference(base, submodulePath);
  if (!remote || !location.exists || !exists(path.join(location.realTarget, '.git'))) fail('INVALID_SUBMODULE', '子模块尚未初始化。');
  const route = routeRepo(home, {id, localPath:location.realTarget, remote}, {...options, localPaths:{}});
  return {...route, parent, submodulePath, pathSource:options.checkout ? 'explicit-checkout' : 'submodule'};
}

function compareRemotes(registered, actual) {
  const before = new Map(registered.map(remote => [remote.name, remote]));
  const after = new Map(actual.map(remote => [remote.name, remote]));
  return [...new Set([...before.keys(), ...after.keys()])].sort().flatMap(name => {
    const saved = before.get(name), observed = after.get(name);
    if (!saved || !observed) return [{ name, change: saved ? 'removed' : 'added', registered: saved || null, actual: observed || null }];
    const fields = ['urls', 'pushUrls'].filter(key => JSON.stringify(saved[key]) !== JSON.stringify(observed[key]));
    return fields.length ? [{ name, change: 'changed', fields, registered: saved, actual: observed }] : [];
  });
}

function matchIdentity(remotes, expected, repoId = '待接入项目', effectiveFetchUrls = []) {
  // An parent URL does not change the identity of a fork's origin.
  const origin = remotes.filter(remote => remote.name === 'origin');
  const selected = origin.length ? origin : remotes;
  const effective = new Map(effectiveFetchUrls.map(remote => [remote.name, remote.url]));
  if (!selected.length || selected.some(remote => !remote.urls.length || !effective.has(remote.name) || [...remote.urls, effective.get(remote.name)].some(url => { const identity = normalizeRemote(url); return identity.identity !== expected.identity || identity.kind !== expected.kind; }))) {
    fail('IDENTITY_CONFLICT', `仓库 ${repoId} 的 origin（无 origin 时为全部已配置 remote）与登记身份不一致或存在歧义；parent 命中不能代替 fork 身份核查。`);
  }
  return { type: 'remote', expected, selection: origin.length ? 'origin' : 'unambiguous-remotes', matchedRemoteNames: selected.map(remote => remote.name) };
}

function parseArgs(argv) {
  const options = {};
  for (let index = 0; index < argv.length; index += 1) {
    const key = argv[index];
    if (key === '--help') { options.help = true; continue; }
    if (key === '--branch-only' && !options.branchOnly) { options.branchOnly = true; continue; }
    if (!['--home', '--repo', '--group', '--checkout', '--ref', '--inspect', '--expected-remote', '--check-fetch'].includes(key) || !argv[index + 1] || argv[index + 1].startsWith('--')) fail('USAGE', `未知或缺值参数：${key}`);
    if (options[key.slice(2)] !== undefined) fail('USAGE', `重复参数：${key}`);
    options[key.slice(2)] = argv[++index];
  }
  return options;
}

export function main(argv = process.argv.slice(2)) {
  try {
    const options = parseArgs(argv);
    if (options.help) {
      console.log('用法：node route.mjs --home HOME --repo ID或首选名称或别名 [--checkout 路径] [--ref 相对路径] [--branch-only]\n分组：--home HOME --group 组名；接入前：--inspect 路径 [--expected-remote URL]\n克隆前：--home HOME --check-fetch URL（只检查本机 URL 展开）\n只读本机核查；远端须在用户指定且可达的实际主机运行，不启动 Agent。');
      return 0;
    }
    if (options['check-fetch']) {
      if (!options.home || Object.keys(options).length !== 2) fail('USAGE', '--check-fetch 仅与 --home 一起使用。');
      console.log(JSON.stringify(checkFetchUrl(options.home, options['check-fetch'])));
      return 0;
    }
    if (options.inspect) {
      if (options.home || options.repo || options.group || options.checkout || options.ref || options.branchOnly) fail('USAGE', '--inspect 不与登记路由参数混用。');
      const result = inspectCheckout(options.inspect);
      if (options['expected-remote'] !== undefined) {
        const expected = normalizeRemote(options['expected-remote']);
        result.identityEvidence = matchIdentity(result.remotes, expected, '待接入项目', result.effectiveFetchUrls);
      }
      console.log(JSON.stringify({ status: 'inspected', ...result, contextRead: false }, null, 2));
      return 0;
    }
    if (!options.home || Boolean(options.repo) === Boolean(options.group) || options['expected-remote']) fail('USAGE', '登记路由需要 --home 以及 --repo/--group 中的一项。');
    if (options.branchOnly && (!options.repo || options.checkout || options.ref)) fail('USAGE', '--branch-only 仅用于按登记路径查询单个项目，不读取 dirty 状态。');
    if (options.group && options.checkout) fail('USAGE', '一个 --checkout 不能覆盖整组仓库；分别解析准确 ID。');
    const homeRoot = homePath(options.home);
    const registry = readRegistry(homeRoot, {optional: Boolean(options.repo)});
    const tracked = options.repo && !registry.repos.some(repo => repo.id === options.repo) ? trackedProjects(homeRoot, registry, options.repo) : [];
    const selected = selectRepos(registry, options.repo || options.group, { group: Boolean(options.group), tracked });
    if (!selected.length) { console.log(JSON.stringify({ status: 'not_found', query: options.repo || options.group })); return 3; }
    if (!options.group && selected.length > 1) { console.log(JSON.stringify({ status: 'ambiguous', candidates: selected.map(repo => ({ id: repo.id, purpose: repo.purpose, localPath: repo.localPath })) }, null, 2)); return 3; }
    const checkoutOptions = { checkout:options.checkout, reference:options.ref, branchOnly:options.branchOnly };
    const localPaths = selected.some(repo => repo.localPath || repo.parent) ? readLocalPaths(homeRoot, registry) : {};
    const results = selected.map(repo => {
      try {
        const label = Object.hasOwn(registry.projectNames ?? {}, repo.id) ? {displayName:registry.projectNames[repo.id]} : {};
        if (repo.parent) {
          const route = routeSubmodule(homeRoot, registry, repo.id, repo, {...checkoutOptions, localPaths});
          return {...route, ...(repo.changelog && {changelog:repo.changelog}), ...label};
        }
        if (!repo.changelog) return {...routeRepo(homeRoot, repo, {...checkoutOptions, localPaths}), ...label};
        const saved = readJson(path.join(homeRoot, repo.changelog));
        if (saved?.schemaVersion !== 1 || saved.repoId !== repo.id) fail('INVALID_CHANGELOG', '日志身份与项目 ID 不符。');
        if (options.checkout || options.ref || options.branchOnly) fail('CHECKOUT_NOT_REGISTERED', '已找到项目日志，核对 checkout 需要登记或已声明的子模块关系。');
        return {status:'changelog_only', repoId:repo.id, changelog:repo.changelog, ...label};
      }
      catch (error) { return { status: 'conflict', repoId: repo.id, code: error.code || 'CHECK_FAILED', message: error.message }; }
    });
    console.log(JSON.stringify(options.group ? { status: results.every(result => result.status === 'resolved') ? 'resolved' : 'partial', results } : results[0], null, 2));
    return results.every(result => ['resolved','changelog_only'].includes(result.status)) ? 0 : 3;
  } catch (error) {
    console.error(JSON.stringify({ status: 'invalid', code: error.code || 'READ_FAILED', message: error.message }));
    return 2;
  }
}

function isDirectInvocation() {
  if (!process.argv[1]) return false;
  try { return fs.realpathSync.native(process.argv[1]) === fs.realpathSync.native(fileURLToPath(import.meta.url)); }
  catch { return false; }
}

if (isDirectInvocation()) process.exitCode = main();
