import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { normalizeRepoPath } from './network.mjs';

function cleanGitEnv() {
  const env = { ...process.env };
  for (const key of Object.keys(env)) {
    if (/^GIT_/i.test(key)) delete env[key];
  }
  env.GIT_TERMINAL_PROMPT = '0';
  env.GIT_NO_LAZY_FETCH = '1';
  env.GIT_OPTIONAL_LOCKS = '0';
  return env;
}

function runGit(repoPath, args) {
  return spawnSync('git', ['--no-optional-locks', '-C', repoPath, ...args], {
    encoding: 'utf8',
    windowsHide: true,
    shell: false,
    maxBuffer: 64 * 1024 * 1024,
    env: cleanGitEnv(),
  });
}

function parseNameStatusZ(output) {
  const tokens = output.split('\0');
  const changes = [];
  for (let i = 0; i < tokens.length; i++) {
    const status = tokens[i];
    if (!status) continue;
    const code = status[0];
    if (code === 'R' || code === 'C') {
      const oldPath = tokens[i + 1];
      const newPath = tokens[i + 2];
      i += 2;
      if (oldPath && newPath) changes.push({ status, code, oldPath, newPath, paths: [oldPath, newPath] });
    } else {
      const filePath = tokens[i + 1];
      i += 1;
      if (filePath) changes.push({ status, code, oldPath: filePath, newPath: filePath, paths: [filePath] });
    }
  }
  return changes;
}

function parsePorcelainZ(output) {
  const tokens = output.split('\0');
  const dirty = [];
  for (let i = 0; i < tokens.length; i++) {
    const entry = tokens[i];
    if (!entry || entry.length < 4) continue;
    const xy = entry.slice(0, 2);
    const filePath = entry.slice(3);
    dirty.push({ status: xy.trim() || '??', path: filePath });
    if (xy[0] === 'R' || xy[0] === 'C' || xy[1] === 'R' || xy[1] === 'C') i++;
  }
  return dirty;
}

function anchorMatchesPath(anchor, changedPath) {
  if (anchor.kind === 'file') return changedPath === anchor.location;
  if (anchor.kind === 'dir') {
    const dir = normalizeRepoPath(anchor.location);
    return changedPath === dir || changedPath.startsWith(dir + '/');
  }
  return false;
}

function resolveDefaultRepo(cwd) {
  const res = runGit(cwd, ['rev-parse', '--show-toplevel']);
  if (res.error || res.status !== 0) return null;
  const top = res.stdout.trim();
  return top ? path.resolve(top) : null;
}

export function analyzeDrift(id, title, network, { repos = new Map(), targets = new Map(), cwd = process.cwd() } = {}) {
  const activeNodes = [...network.topology.activeIds]
    .sort()
    .map(nodeId => network.nodes.get(nodeId))
    .filter(Boolean);

  const directHits = new Map();
  const uncomparable = [];
  const unclaimedAdditions = [];
  const dirtyWarnings = [];
  const statusNotes = [];
  const comparedGroups = [];
  const noSourceNodes = [];

  const gitAliases = new Set();
  for (const node of activeNodes) {
    if (!node.effectiveSources.size) {
      noSourceNodes.push(node.id);
      continue;
    }
    for (const src of node.effectiveSources.values()) {
      if (src.kind === 'git') gitAliases.add(src.alias);
    }
  }

  // 严格拒绝拼错或不属于当前活跃 Git 来源的 --repo / --to 别名，防止静默退回 HEAD。
  for (const alias of repos.keys()) {
    if (!gitAliases.has(alias)) throw Error('未知的 Git 来源别名（--repo）：' + alias);
  }
  for (const alias of targets.keys()) {
    if (!gitAliases.has(alias)) throw Error('未知的 Git 来源别名（--to）：' + alias);
  }

  const singleGitAlias = gitAliases.size === 1 ? [...gitAliases][0] : null;
  const fallbackRepo = singleGitAlias && !repos.has(singleGitAlias) ? resolveDefaultRepo(cwd) : null;

  // 按 (alias, baseVersion) 分组，复用同一组 git diff 结果。
  const groups = new Map();
  for (const node of activeNodes) {
    for (const src of node.effectiveSources.values()) {
      if (src.kind !== 'git') {
        uncomparable.push({
          nodeId: node.id,
          alias: src.alias,
          kind: src.kind,
          version: src.version,
          reason: '非 Git 来源，请按版本、章节或摘要人工核对变化',
        });
        continue;
      }
      const key = src.alias + '\0' + src.version;
      if (!groups.has(key)) groups.set(key, { alias: src.alias, baseVersion: src.version, nodes: [] });
      groups.get(key).nodes.push(node);
    }
  }

  const repoMeta = new Map();
  for (const alias of [...gitAliases].sort()) {
    const repoPath = repos.get(alias) || (alias === singleGitAlias ? fallbackRepo : null);
    if (!repoPath) {
      repoMeta.set(alias, { error: '未提供 --repo ' + alias + '=<本地仓库路径>，且无法唯一推断默认仓库' });
      continue;
    }
    const stat = fs.lstatSync(repoPath, { throwIfNoEntry: false });
    if (!stat || stat.isSymbolicLink() || !stat.isDirectory()) {
      repoMeta.set(alias, { error: '指定仓库路径不是有效常规目录：' + repoPath });
      continue;
    }
    const revSpec = targets.get(alias) || 'HEAD';
    const targetRes = runGit(repoPath, ['rev-parse', '--verify', '--end-of-options', revSpec + '^{commit}']);
    if (targetRes.error || targetRes.status !== 0) {
      repoMeta.set(alias, { error: '无法解析目标提交 ' + revSpec + '：' + (targetRes.error?.message || targetRes.stderr.trim()) });
      continue;
    }
    const targetSha = targetRes.stdout.trim();
    const statusRes = runGit(repoPath, ['status', '--porcelain=v1', '-z', '-uall']);
    if (statusRes.error || statusRes.status !== 0) {
      statusNotes.push({ alias, reason: '工作区状态不可用（可能为裸仓库或无工作树）：' + (statusRes.error?.message || statusRes.stderr.trim()) });
    } else {
      const dirty = parsePorcelainZ(statusRes.stdout);
      if (dirty.length) dirtyWarnings.push({ alias, repoPath, count: dirty.length, sample: dirty.slice(0, 8) });
    }
    repoMeta.set(alias, { repoPath, targetSha, revSpec });
  }

  const allFileAnchorsByAlias = new Map();
  for (const node of activeNodes) {
    for (const anchor of node.effectiveAnchors) {
      if (anchor.kind !== 'file') continue;
      if (!allFileAnchorsByAlias.has(anchor.alias)) allFileAnchorsByAlias.set(anchor.alias, new Set());
      allFileAnchorsByAlias.get(anchor.alias).add(anchor.location);
    }
  }

  for (const group of groups.values()) {
    const meta = repoMeta.get(group.alias);
    if (meta.error) {
      for (const node of group.nodes) {
        uncomparable.push({ nodeId: node.id, alias: group.alias, kind: 'git', version: group.baseVersion, reason: meta.error });
      }
      continue;
    }
    const baseCheck = runGit(meta.repoPath, ['cat-file', '-t', '--', group.baseVersion]);
    if (baseCheck.error || baseCheck.status !== 0 || baseCheck.stdout.trim() !== 'commit') {
      const reason = '基线提交在当前仓库中不可用（可能为浅克隆、历史改写或不同仓库）：' + group.baseVersion;
      for (const node of group.nodes) {
        uncomparable.push({ nodeId: node.id, alias: group.alias, kind: 'git', version: group.baseVersion, reason });
      }
      continue;
    }
    const diffRes = runGit(meta.repoPath, [
      'diff', '--no-ext-diff', '--no-textconv', '--name-status', '-z', '-M', group.baseVersion, meta.targetSha, '--',
    ]);
    if (diffRes.error || diffRes.status !== 0) {
      const reason = '执行 git diff 失败：' + (diffRes.error?.message || diffRes.stderr.trim());
      for (const node of group.nodes) {
        uncomparable.push({ nodeId: node.id, alias: group.alias, kind: 'git', version: group.baseVersion, reason });
      }
      continue;
    }
    const changes = parseNameStatusZ(diffRes.stdout);
    comparedGroups.push({ alias: group.alias, baseVersion: group.baseVersion, targetSha: meta.targetSha, changeCount: changes.length });

    const claimedFiles = allFileAnchorsByAlias.get(group.alias) || new Set();
    const seenUnclaimed = new Set();

    for (const node of group.nodes) {
      const nodeAnchors = node.effectiveAnchors.filter(a => a.alias === group.alias && (a.kind === 'file' || a.kind === 'dir'));
      if (!nodeAnchors.length) {
        if (changes.length) {
          uncomparable.push({
            nodeId: node.id, alias: group.alias, kind: 'git', version: group.baseVersion,
            reason: '该节点未声明 file/dir 锚点，仓库存在 ' + changes.length + ' 项改动，需人工判断',
          });
        }
        continue;
      }
      const matches = [];
      for (const change of changes) {
        for (const anchor of nodeAnchors) {
          if (change.paths.some(p => anchorMatchesPath(anchor, p))) {
            matches.push({ change, anchor });
            // 目录未认领新增只看新端路径是否确实落在该目录内，防止移出目录的重命名误报为该目录新增。
            if (anchor.kind === 'dir' && (change.code === 'A' || change.code === 'R' || change.code === 'C') &&
              anchorMatchesPath(anchor, change.newPath) && !claimedFiles.has(change.newPath)) {
              const uKey = group.alias + ':' + anchor.location + ':' + change.newPath;
              if (!seenUnclaimed.has(uKey)) {
                seenUnclaimed.add(uKey);
                unclaimedAdditions.push({ alias: group.alias, dir: anchor.location, path: change.newPath, nodeId: node.id });
              }
            }
          }
        }
      }
      if (matches.length) {
        if (!directHits.has(node.id)) directHits.set(node.id, []);
        directHits.get(node.id).push({
          alias: group.alias,
          baseVersion: group.baseVersion,
          targetSha: meta.targetSha,
          matches,
        });
      }
    }
  }

  // 沿反向 依赖 / 先修 边与父节点传播候选（去重防环）；对照与相关边不自动传播。
  const propagated = new Map();
  const visited = new Set(directHits.keys());
  const queue = [...directHits.keys()].sort().map(nodeId => ({ nodeId, via: [nodeId] }));
  while (queue.length) {
    const { nodeId, via } = queue.shift();
    const nextEdges = [];
    const item = network.scope.get(nodeId);
    if (item && item.parent !== '-' && network.topology.activeIds.has(item.parent) && network.nodes.has(item.parent)) {
      nextEdges.push({ target: item.parent, reason: '上层汇总节点（子项 ' + nodeId + ' 命中变动）' });
    }
    for (const back of network.backlinks.get(nodeId) || []) {
      if ((back.type === '依赖' || back.type === '先修') && network.nodes.has(back.from)) {
        nextEdges.push({ target: back.from, reason: back.type + '了 ' + nodeId });
      }
    }
    for (const edge of nextEdges) {
      if (visited.has(edge.target)) continue;
      visited.add(edge.target);
      propagated.set(edge.target, { nodeId: edge.target, reason: edge.reason, path: [...via, edge.target] });
      queue.push({ nodeId: edge.target, via: [...via, edge.target] });
    }
  }

  const lines = ['# 演进漂移检查（只读） · ' + title + ' (' + id + ')', ''];
  if (!activeNodes.length) {
    lines.push('当前目标尚无已发布的学习网节点。');
    return { exitCode: 0, directHits, propagated, unclaimedAdditions, uncomparable, dirtyWarnings, statusNotes, noSourceNodes, text: lines.join('\n') };
  }
  if (comparedGroups.length) {
    lines.push('## 已比较基线', '');
    for (const g of comparedGroups) {
      lines.push('- `' + g.alias + '` `' + g.baseVersion.slice(0, 12) + '` → `' + g.targetSha.slice(0, 12) + '`（净变动文件数：' + g.changeCount + '）');
    }
    lines.push('');
  }
  if (noSourceNodes.length) {
    lines.push('## 未绑定来源基线的节点', '');
    lines.push('- 以下已发布节点未声明来源基线（不参与自动漂移比较）：' + noSourceNodes.map(n => '`' + n + '`').join('、'));
    lines.push('');
  }
  if (dirtyWarnings.length || statusNotes.length) {
    lines.push('## 工作区状态提醒', '');
    for (const w of dirtyWarnings) {
      lines.push('- `' + w.alias + '` 存在 ' + w.count + ' 项未提交或未跟踪变动（未计入提交间差异）：' +
        w.sample.map(s => s.status + ' ' + s.path).join('，'));
    }
    for (const note of statusNotes) {
      lines.push('- `' + note.alias + '` ' + note.reason);
    }
    lines.push('');
  }
  lines.push('## 直接命中节点', '');
  if (!directHits.size) {
    lines.push('- 无直接命中。');
  } else {
    for (const nodeId of [...directHits.keys()].sort()) {
      const node = network.nodes.get(nodeId);
      const skills = [...(network.nodeToSkills.get(nodeId) || [])].sort();
      lines.push('- `' + nodeId + '`（' + node.title + '）' + (skills.length ? ' · 关联能力：' + skills.join('、') : ''));
      for (const hit of directHits.get(nodeId)) {
        lines.push('  来源 `' + hit.alias + '`：`' + hit.baseVersion + '` → `' + hit.targetSha + '`');
        for (const { change, anchor } of hit.matches) {
          const desc = change.code === 'R' || change.code === 'C'
            ? change.status + ' ' + change.oldPath + ' -> ' + change.newPath
            : change.status + ' ' + change.newPath;
          lines.push('  命中：' + desc + '（锚点 ' + anchor.kind + ':' + anchor.location + '）');
        }
      }
    }
  }
  lines.push('', '## 联动复核候选（仅在直接命中改义时核查）', '');
  if (!propagated.size) {
    lines.push('- 无联动候选。');
  } else {
    for (const nodeId of [...propagated.keys()].sort()) {
      const cand = propagated.get(nodeId);
      const node = network.nodes.get(nodeId);
      lines.push('- `' + nodeId + '`（' + node.title + '） · 原因：' + cand.reason + ' · 路径：' + cand.path.join(' -> '));
    }
  }
  if (unclaimedAdditions.length) {
    lines.push('', '## 目录锚点下未认领的新增路径（可能存在范围缺口）', '');
    for (const item of unclaimedAdditions) {
      lines.push('- `' + item.alias + '` `' + item.path + '`（位于 `' + item.nodeId + '` 关注的目录 `' + item.dir + '`）');
    }
  }
  if (uncomparable.length) {
    lines.push('', '## 无法自动比较的来源', '');
    for (const item of uncomparable) {
      lines.push('- `' + item.nodeId + '` · `' + item.alias + '`（' + item.kind + '@' + item.version + '）：' + item.reason);
    }
  }
  lines.push('', '提示：本命令只读，不修改任何基线、源仓库索引或学习记录；确认实际变化后再用 `save` 提交「演进复核」。');
  return {
    exitCode: uncomparable.length ? 2 : 0,
    directHits,
    propagated,
    unclaimedAdditions,
    uncomparable,
    dirtyWarnings,
    statusNotes,
    noSourceNodes,
    text: lines.join('\n'),
  };
}
