import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { inspectRegistry, validateLocal } from './registry.mjs';
import { entry, fail, gitRoot } from './git-tools.mjs';

export function realParent(target) {
  let parent = path.dirname(target);
  while (!entry(parent)) {
    const next = path.dirname(parent);
    if (next === parent) fail('PATH_CONFLICT', '无法到达目标父目录。');
    parent = next;
  }
  for (let current = parent; ; current = path.dirname(current)) {
    if (!entry(current)?.isDirectory()) fail('PATH_CONFLICT', '目标父路径包含目录链接或非目录入口。');
    if (current === path.dirname(current)) break;
  }
  return parent;
}

export function readCheckoutState(home) {
  for (const relative of ['.agents', '.agents/skills-hub', '.agents/skills-hub/home']) {
    const directory = path.join(home, relative);
    const stat = entry(directory);
    if (stat && (!stat.isDirectory() || entry(path.join(directory, '.git')))) fail('HOME_BOUNDARY', '登记位置不是 Home 的真实资料目录。');
  }
  const { registry, registryRevision } = inspectRegistry(home, { includeMap: false });
  if (registryRevision === 'absent') fail('MISSING_REGISTRY', '操作需要已有项目登记 repos.json。');
  const localFile = path.join(home, '.agents/skills-hub/home/local.json');
  const stat = entry(localFile);
  if (stat && !stat.isFile()) fail('UNSAFE_LOCAL', 'local.json 必须是同仓普通文件。');
  const localText = stat ? fs.readFileSync(localFile, 'utf8') : null;
  let localPaths = {};
  if (localText !== null) {
    let value;
    try { value = JSON.parse(localText); }
    catch { fail('INVALID_LOCAL', 'local.json 无法解析。'); }
    localPaths = validateLocal(value, registry).paths;
  }
  return { registry, registryRevision, localPaths, localText };
}

export function assertCheckoutState(home, state) {
  const current = readCheckoutState(home);
  if (current.registryRevision !== state.registryRevision || current.localText !== state.localText) fail('STALE_REGISTRY', '登记或本机路径在操作期间已变化，请重新预览。');
}

export function checkoutTarget(home, repo, state) {
  return path.resolve(home, Object.hasOwn(state.localPaths, repo.id) ? state.localPaths[repo.id] : repo.localPath);
}

export function routeRunner(home) {
  const script = path.join(home, '.agents/skills/home-route/scripts/route.mjs');
  if (!entry(script)?.isFile()) fail('MISSING_HOME_ROUTE', 'Home 缺少同仓 home-route 技能本体。');
  if (gitRoot(realParent(script)) !== gitRoot(home)) fail('UNSAFE_HOME_ROUTE', 'home-route 入口位于另一个 Git 仓库。');
  return args => {
    const result = spawnSync(process.execPath, [script, '--home', home, ...args], {
      cwd: home, encoding: 'utf8', timeout: 30_000, maxBuffer: 4 * 1024 * 1024, windowsHide: true,
    });
    let output;
    try { output = JSON.parse(result.status === 2 ? result.stderr : result.stdout); } catch { /* Report an unusable tool response below. */ }
    if (result.status !== 0 || !output) fail(output?.code || 'ROUTE_FAILED', output?.message || 'home-route 未能核验目标身份。');
    return output;
  };
}

export function verifyCheckout(runRoute, repo, checkout, args = []) {
  const result = runRoute(['--repo', repo.id, ...args]);
  if (result.status !== 'resolved' || !result.requestedPathIsGitRoot || result.actualCheckout !== fs.realpathSync.native(checkout)) {
    fail('PATH_CONFLICT', '目标未指向登记项目的独立 Git 根。');
  }
  return result;
}
