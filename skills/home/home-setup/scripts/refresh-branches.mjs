#!/usr/bin/env node
import { assertCheckoutState, checkoutTarget, readCheckoutState, routeRunner, verifyCheckout } from './checkout-tools.mjs';
import { fail, git, homeRoot, inside, isDirectInvocation } from './git-tools.mjs';
import { saveRegistry, validActiveBranch, verifyExpected } from './registry.mjs';
import path from 'node:path';

export function refreshBranches(home, { ids = [], write = false, expectedRevision } = {}) {
  if (!write && expectedRevision !== undefined) fail('USAGE', '--expect 仅用于 --write。');
  home = homeRoot(home);
  const state = readCheckoutState(home);
  const { registry, registryRevision } = state;
  if (registry.formatVersion !== 2) fail('MIGRATION_REQUIRED', '分支刷新只支持 v2；先核实远端并迁移旧登记。');
  if (write) verifyExpected(registryRevision, expectedRevision, '登记');
  if (ids.some(id => !registry.repos.some(repo => repo.id === id))) fail('UNKNOWN_REPO', '请求包含未登记的 repo ID。');

  const projects = [];
  const managed = ['.git', '.agents', 'temp'].map(name => path.join(home, name));
  const conflictsWithHome = target => inside(target, home) || managed.some(root => inside(root, target));
  const runRoute = registry.repos.length ? routeRunner(home) : null;
  const repos = registry.repos.map(repo => {
    if (ids.length && !ids.includes(repo.id)) return repo;
    const target = checkoutTarget(home, repo, state);
    const project = { id: repo.id, target, ...(Object.hasOwn(repo, 'activeBranch') ? { previousBranch: repo.activeBranch } : {}) };
    projects.push(project);
    try {
      if (conflictsWithHome(target)) fail('PATH_CONFLICT', '登记路径与 Home 根或其管理目录重叠。');
      const checkout = verifyCheckout(runRoute, repo, target, ['--branch-only']);
      const { branch, head, actualCheckout, pathSource, isLinkedWorktree, registryMatches } = checkout;
      if (conflictsWithHome(actualCheckout)) fail('PATH_CONFLICT', '真实 checkout 与 Home 根或其管理目录重叠。');
      const activeBranch = head && branch ? branch : null;
      if (activeBranch !== null && !validActiveBranch(activeBranch)) fail('INVALID_ACTIVE_BRANCH', '现场分支名不适合写入登记。');
      const primaryBranchCached = activeBranch !== null && repo.primaryRemote !== null
        ? git(actualCheckout, ['show-ref', '--verify', '--quiet', '--', `refs/remotes/${repo.primaryRemote}/${activeBranch}`], { accept: [0, 1] }).status === 0
        : null;
      Object.assign(project, { status: repo.activeBranch === activeBranch ? 'unchanged' : 'changed', activeBranch,
        checkoutState: !head ? 'unborn' : branch ? 'branch' : 'detached', actualCheckout, pathSource, isLinkedWorktree, registryMatches, primaryBranchCached });
      return project.status === 'changed' ? { ...repo, activeBranch } : repo;
    } catch (error) {
      Object.assign(project, { status: 'blocked', code: error.code || 'IO_FAILED', message: error.message });
      return repo;
    }
  });
  assertCheckoutState(home, state);
  const changed = projects.some(project => project.status === 'changed');
  const saved = write && changed ? saveRegistry(home, { ...registry, repos }, { expectedRevision: registryRevision }) : null;
  return { status: projects.some(project => project.status === 'blocked') ? 'partial' : !write ? 'preview' : saved?.status || 'unchanged',
    registryRevision: saved?.registryRevision || registryRevision, files: saved?.files || [], projects };
}

export function main(argv = process.argv.slice(2)) {
  try {
    if (!argv.length || (argv.length === 1 && argv[0] === '--help')) {
      console.log('refresh-branches.mjs --home HOME [--repo ID ...] [--write --expect REV]\n默认只预览；--write 只保存成功核验且有变化的分支记录，不联络远端或切换分支。');
      return 0;
    }
    let home, write = false, expectedRevision;
    const ids = [];
    for (let index = 0; index < argv.length; index++) {
      const flag = argv[index];
      const value = argv[index + 1];
      if (flag === '--write' && !write) { write = true; continue; }
      if (!value || value.startsWith('--')) fail('USAGE', '参数缺值，请使用 --help。');
      if (flag === '--home' && !home) home = value;
      else if (flag === '--repo' && !ids.includes(value)) ids.push(value);
      else if (flag === '--expect' && expectedRevision === undefined) expectedRevision = value;
      else fail('USAGE', '未知或重复参数，请使用 --help。');
      index++;
    }
    if (!home) fail('USAGE', '需要显式 --home。');
    const result = refreshBranches(home, { ids, write, expectedRevision });
    console.log(JSON.stringify(result, null, 2));
    return result.status === 'partial' ? 1 : 0;
  } catch (error) {
    console.error(JSON.stringify({ status: 'failed', code: error.code || 'IO_FAILED', message: error.message }));
    return 2;
  }
}

if (isDirectInvocation(import.meta.url)) process.exitCode = main();
