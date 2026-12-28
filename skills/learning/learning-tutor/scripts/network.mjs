import { createHash } from 'node:crypto';

export const DEPTHS = ['L0', 'L1', 'L2', 'L3'];
export const DEPTH_ORDER = Object.fromEntries(DEPTHS.map((d, i) => [d, i]));
export const RELATION_TYPES = ['依赖', '先修', '对照', '相关'];
export const SOURCE_TYPES = ['git', 'doc', 'book', 'paper', 'spec', 'other'];
export const ANCHOR_TYPES = ['file', 'dir', 'section', 'symbol', 'other'];
export const REVIEW_OUTCOMES = ['不变', '迁址', '改义', '待查'];
export const NODE_MARKER_PREFIX = '<!-- learning-tutor:node:';

const START_RE = /^<!-- learning-tutor:node:start ([a-z0-9]+(?:-[a-z0-9]+)*) sha256:([0-9a-f]{64}) -->$/;
const END_RE = /^<!-- learning-tutor:node:end ([a-z0-9]+(?:-[a-z0-9]+)*) -->$/;
const GIT_SHA_RE = /^[0-9a-f]{40}(?:[0-9a-f]{24})?$/;

export const normalizeNewlines = text => String(text).replaceAll('\r\n', '\n');
export const sha256 = text => createHash('sha256').update(normalizeNewlines(text)).digest('hex');
export const marked = content => '<!-- learning-tutor ' + sha256(content) + ' -->\n' + content;

export const escapeMd = text => String(text).replace(/[&<>|[\]\\*_\x60]/gu, c => '&#' + c.codePointAt(0) + ';');
export const mdLink = (name, target) => '[' + escapeMd(name) + '](' + target + ')';

// 代码跨度内保留原始字符供直接复制，不转义下划线等普通符号；在表格单元格中额外保护竖线。
export function codeSpan(text, { inTable = false } = {}) {
  const raw = inTable ? String(text).replaceAll('|', '\\|') : String(text);
  let maxRun = 0;
  for (const m of raw.matchAll(/`+/g)) {
    if (m[0].length > maxRun) maxRun = m[0].length;
  }
  const fence = '`'.repeat(maxRun + 1);
  const pad = raw.startsWith('`') || raw.endsWith('`') || raw.startsWith(' ') || raw.endsWith(' ') ? ' ' : '';
  return fence + pad + raw + pad + fence;
}

export function validGitCommitId(value) {
  return typeof value === 'string' && GIT_SHA_RE.test(value);
}

export function validId(id, label = '目标ID') {
  if (typeof id !== 'string' || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id) || id.length > 48 ||
    /^(?:con|prn|aux|nul|com\d|lpt\d)$/.test(id)) {
    throw Error(label + ' 请用小写英文、数字和连字符，最多 48 字符，避开保留名称');
  }
}

export function normalizeRepoPath(raw) {
  const cleaned = String(raw).trim().replace(/\/+$/, '');
  if (!cleaned || cleaned.startsWith('/') || cleaned.includes('\\') || /^[a-zA-Z]:/.test(cleaned)) {
    throw Error('Git 锚点路径须为仓库内 POSIX 相对路径 ' + raw);
  }
  const parts = cleaned.split('/');
  if (parts.some(p => !p || p === '.' || p === '..')) {
    throw Error('Git 锚点路径不能包含空段或越界段 ' + raw);
  }
  return cleaned;
}

export function stripEmbeddedNodes(rawText) {
  const text = normalizeNewlines(rawText);
  const lines = text.split('\n');
  const firstMarker = lines.findIndex(line => line.includes(NODE_MARKER_PREFIX));
  if (firstMarker < 0) return { mainText: rawText, embeddedNodes: [] };

  const mainLines = lines.slice(0, firstMarker);
  if (mainLines.some(line => line.includes(NODE_MARKER_PREFIX))) {
    throw Error('原件正文包含非法保留节点标记');
  }

  const embeddedNodes = [];
  let i = firstMarker;
  while (i < lines.length) {
    if (!lines[i].trim()) { i++; continue; }
    const startMatch = START_RE.exec(lines[i]);
    if (!startMatch) throw Error('原件尾部节点封装格式无效：' + lines[i]);
    const [, id, expectedHash] = startMatch;
    validId(id, '节点ID');
    i++;
    const contentLines = [];
    let closed = false;
    while (i < lines.length) {
      const endMatch = END_RE.exec(lines[i]);
      if (endMatch) {
        if (endMatch[1] !== id) throw Error('节点封装结束标记与起始 ID 不一致：' + id);
        closed = true;
        i++;
        break;
      }
      if (lines[i].includes(NODE_MARKER_PREFIX)) throw Error('节点封装块内不得嵌套保留标记：' + id);
      contentLines.push(lines[i]);
      i++;
    }
    if (!closed) throw Error('节点封装缺少结束标记：' + id);
    const raw = contentLines.join('\n') + '\n';
    if (sha256(raw) !== expectedHash) throw Error('节点封装校验和不匹配，请核对原件：' + id);
    embeddedNodes.push({ id, sha256: expectedHash, raw });
  }
  const mainText = mainLines.join('\n').replace(/\n+$/, '') + '\n';
  return { mainText, embeddedNodes };
}

export function embedNodes(draftText, nodeDrafts) {
  if (normalizeNewlines(draftText).includes(NODE_MARKER_PREFIX)) {
    throw Error('草稿正文不得包含保留节点标记');
  }
  if (!nodeDrafts || !nodeDrafts.length) return draftText;
  const blocks = [];
  const seen = new Set();
  for (const node of nodeDrafts) {
    if (seen.has(node.id)) throw Error('同一次保存中重复提交节点：' + node.id);
    seen.add(node.id);
    const normalized = normalizeNewlines(node.raw).replace(/\n+$/, '') + '\n';
    if (normalized.includes(NODE_MARKER_PREFIX)) throw Error('节点稿不得包含保留节点标记：' + node.id);
    const digest = sha256(normalized);
    blocks.push(
      '<!-- learning-tutor:node:start ' + node.id + ' sha256:' + digest + ' -->\n' +
      normalized.slice(0, -1) + '\n' +
      '<!-- learning-tutor:node:end ' + node.id + ' -->'
    );
  }
  const head = normalizeNewlines(draftText).replace(/\n+$/, '');
  return head + '\n\n' + blocks.join('\n\n') + '\n';
}

export function parseNode(rawText, expectedId = null) {
  const normalized = normalizeNewlines(rawText);
  if (normalized.includes(NODE_MARKER_PREFIX)) throw Error('节点稿不得包含保留节点标记');
  const trimmed = normalized.trim();
  const [titleLine, ...lines] = trimmed.split('\n');
  const title = /^# (.+)/.exec(titleLine)?.[1].trim();
  const bodyIndex = lines.indexOf('## 正文');
  const bodyLines = bodyIndex >= 0 ? lines.slice(bodyIndex + 1) : [];
  const body = bodyLines.join('\n').trim();
  if (!title || bodyIndex < 0 || !body) throw Error('节点稿需要一级标题、## 正文及实际内容');

  let id = null;
  let depth = null;
  const links = [];
  const linkKeys = new Set();
  const refs = [];
  const sources = [];
  const sourceMap = new Map();
  const anchors = [];
  const boundaries = [];

  for (const line of lines.slice(0, bodyIndex).filter(s => s.trim())) {
    const match = /^- (节点|深度|关联|原件|来源|锚点|边界)：(.+)$/.exec(line.trim());
    if (!match || !match[2].trim()) throw Error('无效节点字段：' + line);
    const [, key, raw] = match;
    const value = raw.trim();
    if (key === '节点') {
      if (id) throw Error('节点稿重复声明节点 ID');
      validId(value, '节点ID');
      id = value;
    } else if (key === '深度') {
      if (depth) throw Error('节点稿重复声明深度');
      if (!DEPTHS.includes(value)) throw Error('节点深度须为 L0、L1、L2 或 L3');
      depth = value;
    } else if (key === '关联') {
      const parts = value.split('|').map(s => s.trim());
      if (parts.length !== 3 || parts.some(s => !s)) throw Error('关联字段格式为：关系 | 目标节点ID | 说明');
      const [type, target, note] = parts;
      if (!RELATION_TYPES.includes(type)) throw Error('未知关联类型：' + type);
      validId(target, '关联目标节点ID');
      const dedupe = type + ':' + target;
      if (linkKeys.has(dedupe)) throw Error('同一节点稿重复关联：' + dedupe);
      linkKeys.add(dedupe);
      links.push({ type, target, note });
    } else if (key === '原件') {
      if (!/^\d{6}$/.test(value)) throw Error('节点引用的原件序号须为六位数字：' + value);
      if (!refs.includes(value)) refs.push(value);
    } else if (key === '来源') {
      const parts = value.split('|').map(s => s.trim());
      if (parts.length !== 3 || parts.some(s => !s)) throw Error('来源字段格式为：别名 | 类型 | 版本标识');
      const [alias, kind, version] = parts;
      validId(alias, '来源别名');
      if (!SOURCE_TYPES.includes(kind)) throw Error('未知来源类型：' + kind);
      if (kind === 'git' && !validGitCommitId(version)) {
        throw Error('Git 来源基线必须为完整提交 SHA（40 或 64 位小写十六进制），不得使用浮动分支或 HEAD：' + version);
      }
      if (sourceMap.has(alias)) throw Error('节点稿重复声明来源别名：' + alias);
      const entry = { alias, kind, version };
      sourceMap.set(alias, entry);
      sources.push(entry);
    } else if (key === '锚点') {
      const parts = value.split('|').map(s => s.trim());
      if (parts.length !== 4 || parts.some(s => !s)) throw Error('锚点字段格式为：别名 | 类型 | 定位 | 关注点');
      const [alias, kind, location, focus] = parts;
      validId(alias, '来源别名');
      if (!ANCHOR_TYPES.includes(kind)) throw Error('未知锚点类型：' + kind);
      anchors.push({ alias, kind, location, focus });
    } else if (key === '边界') {
      boundaries.push(value);
    }
  }

  if (!id) throw Error('节点稿缺少必填字段：- 节点：<节点ID>');
  if (expectedId && id !== expectedId) throw Error('节点ID与期望不一致：' + id + ' != ' + expectedId);
  if (!depth) throw Error('节点稿缺少必填字段：- 深度：<L0|L1|L2|L3>');
  for (const link of links) {
    if (link.target === id) throw Error('节点不能关联自身：' + id);
  }
  const normalizedAnchors = anchors.map(anchor => {
    const src = sourceMap.get(anchor.alias);
    if (!src) throw Error('锚点引用了未声明的来源别名：' + anchor.alias);
    const location = src.kind === 'git' && (anchor.kind === 'file' || anchor.kind === 'dir')
      ? normalizeRepoPath(anchor.location)
      : anchor.location;
    return { ...anchor, location };
  });

  return {
    id,
    title,
    depth,
    links,
    refs,
    sources,
    anchors: normalizedAnchors,
    boundaries,
    body,
    raw: normalized.replace(/\n+$/, '') + '\n',
  };
}

export function validateTopology(scope, nodes) {
  const active = [...scope.values()].filter(item => !item.removed);
  if (!active.length) return { rootId: null, children: new Map(), activeIds: new Set() };

  const activeMap = new Map(active.map(item => [item.id, item]));
  const roots = active.filter(item => item.parent === '-');
  if (roots.length !== 1) throw Error('活动范围必须恰好有一个根节点（父项为 -），当前：' + roots.length);
  const rootId = roots[0].id;
  const children = new Map(active.map(item => [item.id, []]));

  for (const item of active) {
    if (item.parent === '-') continue;
    if (item.parent === item.id) throw Error('范围项不能以自身为父节点：' + item.id);
    if (!activeMap.has(item.parent)) throw Error('范围项父节点不存在或已移出：' + item.id + ' -> ' + item.parent);
    children.get(item.parent).push(item.id);
  }
  for (const list of children.values()) list.sort();

  const visited = new Set();
  const queue = [rootId];
  while (queue.length) {
    const current = queue.shift();
    if (visited.has(current)) continue;
    visited.add(current);
    for (const child of children.get(current) || []) queue.push(child);
  }
  if (visited.size !== active.length) {
    const unreachable = active.map(i => i.id).filter(id => !visited.has(id)).sort();
    throw Error('范围树存在环或无法从根节点到达的范围项：' + unreachable.join('、'));
  }

  // 仅对「先修」关系强制无环；依赖、对照、相关允许业务回路或双向对照。
  const prereq = new Map();
  for (const id of activeMap.keys()) {
    const node = nodes.get(id);
    if (!node) continue;
    const targets = node.links
      .filter(l => l.type === '先修' && activeMap.has(l.target))
      .map(l => l.target);
    prereq.set(id, targets);
  }
  const color = new Map();
  function dfs(u) {
    color.set(u, 1);
    for (const v of prereq.get(u) || []) {
      if (color.get(v) === 1) throw Error('学习网存在先修循环依赖：' + u + ' -> ' + v);
      if (!color.get(v)) dfs(v);
    }
    color.set(u, 2);
  }
  for (const id of [...prereq.keys()].sort()) {
    if (!color.get(id)) dfs(id);
  }

  return { rootId, children, activeIds: new Set(activeMap.keys()) };
}

export function createNetworkState() {
  return {
    scope: new Map(),
    nodes: new Map(),
    nodeToSkills: new Map(),
    nodeRecords: new Map(),
    historyReviews: [],
    publishedHistory: new Set(),
  };
}

export function applyNetworkRecord(state, row, index, allSeqFiles) {
  const seq = String(index + 1).padStart(6, '0');
  const changedSemanticNodes = new Set();

  for (const op of row.scopeOps || []) {
    if (op.op === 'add') {
      const existing = state.scope.get(op.id);
      state.scope.set(op.id, {
        id: op.id,
        parent: op.parent,
        angle: op.angle,
        targetDepth: op.targetDepth,
        question: op.question,
        removed: false,
        removedReason: null,
        removedFile: null,
        addedFile: existing?.addedFile || row.file,
        updatedFile: row.file,
      });
    } else if (op.op === 'remove') {
      const existing = state.scope.get(op.id);
      if (!existing || existing.removed) throw Error('无法移出不存在或已移出的范围项：' + op.id);
      existing.removed = true;
      existing.removedReason = op.reason;
      existing.removedFile = row.file;
      existing.updatedFile = row.file;
    }
  }

  for (const nodeId of row.nodeRefs || []) {
    const item = state.scope.get(nodeId);
    if (!item || item.removed) throw Error('关联节点未在当前活动范围中声明：' + nodeId);
    if (!state.nodeRecords.has(nodeId)) state.nodeRecords.set(nodeId, []);
    state.nodeRecords.get(nodeId).push({
      file: row.file,
      date: row.date,
      kind: row.kind,
      label: row.question || row.title,
    });
  }

  // 预检同条复核记录不能对同一 (nodeId, alias) 出现重复或互斥核对
  const reviewKeysInTurn = new Set();
  const reviewsByNodeAlias = new Map();
  for (const rev of row.reviews || []) {
    const key = rev.nodeId + ':' + rev.alias;
    if (reviewKeysInTurn.has(key)) throw Error('同一演进复核中重复或互斥核对同一节点来源：' + key);
    reviewKeysInTurn.add(key);
    reviewsByNodeAlias.set(key, rev);
  }

  const publishedInTurn = new Map();
  if ((row.embeddedNodes || []).length) {
    if (!['背景', '研读', '演进复核', '调整'].includes(row.kind)) {
      throw Error('仅背景、研读、演进复核或调整可随同发布学习网节点');
    }
    const seen = new Set();
    for (const embedded of row.embeddedNodes) {
      const parsed = parseNode(embedded.raw, embedded.id);
      if (seen.has(parsed.id)) throw Error('同一原件重复封装节点：' + parsed.id);
      seen.add(parsed.id);
      const item = state.scope.get(parsed.id);
      if (!item || item.removed) throw Error('节点未在当前活动范围中声明：' + parsed.id);
      for (const link of parsed.links) {
        const targetItem = state.scope.get(link.target);
        if (!targetItem) throw Error('节点关联了未声明的范围项：' + parsed.id + ' -> ' + link.target);
        if (targetItem.removed) throw Error('新发布的节点不能关联已移出的范围项：' + parsed.id + ' -> ' + link.target);
      }
      for (const ref of parsed.refs) {
        if (Number(ref) > index + 1 || !allSeqFiles.has(ref)) {
          throw Error('节点引用了不存在的原件序号：' + parsed.id + ' -> ' + ref);
        }
      }
      const prev = state.nodes.get(parsed.id);
      // 多来源按别名合并：若某来源版本未变且本条未对其结案，保留它已有的待复核状态和最近核对记录。
      const effectiveSources = new Map();
      for (const s of parsed.sources) {
        const prevSrc = prev?.effectiveSources.get(s.alias);
        const turnRev = reviewsByNodeAlias.get(parsed.id + ':' + s.alias);
        if (prevSrc && prevSrc.kind === s.kind && prevSrc.version === s.version && !turnRev) {
          effectiveSources.set(s.alias, { ...prevSrc });
        } else {
          effectiveSources.set(s.alias, {
            alias: s.alias,
            kind: s.kind,
            version: s.version,
            pendingReview: null,
            lastReviewFile: row.file,
            lastReviewDate: row.date,
            lastOutcome: '发布',
          });
        }
      }
      const revisions = [...(prev?.revisions || []), { file: row.file, date: row.date, depth: parsed.depth, kind: row.kind }];
      const reviews = [...(prev?.reviews || [])];
      const nextNode = {
        ...parsed,
        publishedFile: row.file,
        publishedDate: row.date,
        revisions,
        effectiveSources,
        effectiveAnchors: parsed.anchors.map(a => ({ ...a })),
        reviews,
      };
      publishedInTurn.set(parsed.id, { prev, next: nextNode });
      state.nodes.set(parsed.id, nextNode);
      state.publishedHistory.add(parsed.id);
    }
  }

  const relocationsByKey = new Map();
  for (const reloc of row.relocations || []) {
    const key = reloc.nodeId + ':' + reloc.alias;
    if (!relocationsByKey.has(key)) relocationsByKey.set(key, []);
    relocationsByKey.get(key).push(reloc);
  }
  const usedRelocationKeys = new Set();

  for (const rev of row.reviews || []) {
    const node = state.nodes.get(rev.nodeId);
    if (!node) throw Error('演进复核目标节点尚未发布：' + rev.nodeId);
    const turnPub = publishedInTurn.get(rev.nodeId);
    if (turnPub && !turnPub.prev) throw Error('演进复核目标节点在此前尚未发布：' + rev.nodeId);
    const prevSource = (turnPub ? turnPub.prev.effectiveSources : node.effectiveSources)?.get(rev.alias);
    if (!prevSource) throw Error('演进复核引用的来源别名不存在：' + rev.nodeId + ' / ' + rev.alias);
    if (prevSource.kind === 'git' && !validGitCommitId(rev.toVer)) {
      throw Error('Git 来源的演进复核新版本必须为完整提交 SHA：' + rev.toVer);
    }
    if (prevSource.version !== rev.fromVer) {
      throw Error('演进复核旧版本与节点当前核准基线不符：' + rev.nodeId + ' / ' + rev.alias +
        '（当前 ' + prevSource.version + '，填入 ' + rev.fromVer + '）');
    }
    const key = rev.nodeId + ':' + rev.alias;
    if (rev.outcome === '改义') {
      if (!turnPub) throw Error('核对结果为「改义」时必须同次提交修订后的节点稿：' + rev.nodeId);
      const updatedSrc = node.effectiveSources.get(rev.alias);
      if (!updatedSrc || updatedSrc.version !== rev.toVer) {
        throw Error('改义节点稿的来源版本须与核对新版本一致：' + rev.nodeId + ' / ' + rev.alias);
      }
      updatedSrc.lastReviewFile = row.file;
      updatedSrc.lastReviewDate = row.date;
      updatedSrc.lastOutcome = '改义';
      updatedSrc.pendingReview = null;
      changedSemanticNodes.add(rev.nodeId);
    } else if (rev.outcome === '不变') {
      if (turnPub) {
        const updatedSrc = node.effectiveSources.get(rev.alias);
        if (!updatedSrc || updatedSrc.version !== rev.toVer) {
          throw Error('同次提交节点稿时，来源版本须与核对新版本一致：' + rev.nodeId + ' / ' + rev.alias);
        }
        updatedSrc.lastOutcome = '不变';
        updatedSrc.pendingReview = null;
      } else {
        prevSource.version = rev.toVer;
        prevSource.pendingReview = null;
        prevSource.lastReviewFile = row.file;
        prevSource.lastReviewDate = row.date;
        prevSource.lastOutcome = '不变';
      }
    } else if (rev.outcome === '迁址') {
      const relocs = relocationsByKey.get(key) || [];
      if (!relocs.length && !turnPub) throw Error('核对结果为「迁址」时须提供 - 迁址 记录或同次提交修订节点稿：' + rev.nodeId);
      usedRelocationKeys.add(key);
      const baseAnchors = turnPub ? turnPub.prev.effectiveAnchors : node.effectiveAnchors;
      // 基于变更前快照一次性定位全部迁址，结果与字段书写顺序无关，并拒绝重复或冲突迁址。
      const matchedIndices = new Set();
      const plannedUpdates = [];
      for (const reloc of relocs) {
        const oldLoc = prevSource.kind === 'git' ? normalizeRepoPath(reloc.oldPath) : reloc.oldPath;
        const newLoc = prevSource.kind === 'git' ? normalizeRepoPath(reloc.newPath) : reloc.newPath;
        const hits = [];
        for (let idx = 0; idx < baseAnchors.length; idx++) {
          const a = baseAnchors[idx];
          if (a.alias === rev.alias && a.location === oldLoc) hits.push(idx);
        }
        if (hits.length === 0) throw Error('迁址旧锚点未找到：' + rev.nodeId + ' / ' + oldLoc);
        if (hits.length > 1) throw Error('迁址旧锚点存在重名歧义，请随同提交修订节点稿：' + rev.nodeId + ' / ' + oldLoc);
        const idx = hits[0];
        if (matchedIndices.has(idx)) throw Error('同一旧锚点重复迁址：' + rev.nodeId + ' / ' + oldLoc);
        matchedIndices.add(idx);
        plannedUpdates.push({ idx, oldLoc, newLoc, focus: reloc.focus });
      }

      if (!turnPub) {
        for (const u of plannedUpdates) {
          node.effectiveAnchors[u.idx] = { ...node.effectiveAnchors[u.idx], location: u.newLoc, focus: u.focus };
        }
        prevSource.version = rev.toVer;
        prevSource.pendingReview = null;
        prevSource.lastReviewFile = row.file;
        prevSource.lastReviewDate = row.date;
        prevSource.lastOutcome = '迁址';
      } else {
        const updatedSrc = node.effectiveSources.get(rev.alias);
        if (!updatedSrc || updatedSrc.version !== rev.toVer) {
          throw Error('同次提交节点稿时，来源版本须与核对新版本一致：' + rev.nodeId + ' / ' + rev.alias);
        }
        for (const u of plannedUpdates) {
          const existsInNew = node.effectiveAnchors.some(
            a => a.alias === rev.alias && a.location === u.newLoc && a.focus === u.focus
          );
          if (!existsInNew) {
            throw Error('迁址记录与同次提交的新版节点稿锚点不一致：' + rev.nodeId + ' / ' + u.newLoc);
          }
        }
        updatedSrc.lastOutcome = '迁址';
        updatedSrc.pendingReview = null;
      }
    } else if (rev.outcome === '待查') {
      const targetSrc = turnPub ? node.effectiveSources.get(rev.alias) : prevSource;
      if (!targetSrc) throw Error('同次提交节点稿时缺少待查来源别名：' + rev.nodeId + ' / ' + rev.alias);
      if (turnPub && targetSrc.version !== rev.fromVer) {
        throw Error('核对结果为「待查」时不得推进该来源的版本：' + rev.nodeId + ' / ' + rev.alias);
      }
      targetSrc.pendingReview = { targetVersion: rev.toVer, file: row.file, date: row.date };
      targetSrc.lastReviewFile = row.file;
      targetSrc.lastReviewDate = row.date;
      targetSrc.lastOutcome = '待查';
    }
    const reviewRecord = { file: row.file, date: row.date, seq, ...rev };
    node.reviews.push(reviewRecord);
    state.historyReviews.push(reviewRecord);
  }

  for (const key of relocationsByKey.keys()) {
    if (!usedRelocationKeys.has(key)) throw Error('迁址字段缺少对应的「迁址」核对记录：' + key);
  }

  if (row.scopeOps?.length || row.embeddedNodes?.length) {
    validateTopology(state.scope, state.nodes);
  }

  return { changedSemanticNodes };
}

export function finalizeNetwork(state, skillMap) {
  const topology = validateTopology(state.scope, state.nodes);
  const backlinks = new Map();
  for (const id of topology.activeIds) backlinks.set(id, []);
  for (const id of [...topology.activeIds].sort()) {
    const node = state.nodes.get(id);
    if (!node) continue;
    for (const link of node.links) {
      if (!backlinks.has(link.target)) continue;
      backlinks.get(link.target).push({ type: link.type, from: id, note: link.note });
    }
  }
  for (const list of backlinks.values()) {
    list.sort((a, b) => a.type.localeCompare(b.type, 'zh') || a.from.localeCompare(b.from, 'en'));
  }

  const stats = {
    activeTotal: topology.activeIds.size,
    removedTotal: [...state.scope.values()].filter(i => i.removed).length,
    published: 0,
    reachedTarget: 0,
    skeleton: 0,
    overview: 0,
    deep: 0,
    pendingReview: 0,
  };
  for (const id of topology.activeIds) {
    const item = state.scope.get(id);
    const node = state.nodes.get(id);
    if (!node) { stats.skeleton++; continue; }
    stats.published++;
    if (DEPTH_ORDER[node.depth] <= 1) stats.overview++;
    else stats.deep++;
    if (DEPTH_ORDER[node.depth] >= DEPTH_ORDER[item.targetDepth]) stats.reachedTarget++;
    if ([...node.effectiveSources.values()].some(s => s.pendingReview)) stats.pendingReview++;
  }

  const removedPublished = new Set();
  for (const id of state.publishedHistory) {
    if (!topology.activeIds.has(id)) removedPublished.add(id);
  }

  return { ...state, topology, backlinks, stats, skillMap, removedPublished };
}

export function nodeCoverageLabel(item, node) {
  if (!node) return '骨架（未展开，目标 ' + item.targetDepth + '）';
  const stage = DEPTH_ORDER[node.depth] <= 1 ? '概览' : '已深挖';
  const met = DEPTH_ORDER[node.depth] >= DEPTH_ORDER[item.targetDepth] ? '已达目标' : '待深挖至 ' + item.targetDepth;
  const stale = [...node.effectiveSources.values()].some(s => s.pendingReview) ? ' · 待复核' : '';
  return stage + ' ' + node.depth + '（' + met + '）' + stale;
}

const REVERSE_LABEL = {
  依赖: '被以下节点依赖',
  先修: '以下节点以此为先修',
  对照: '被以下节点横向对照',
  相关: '被以下节点引用为相关',
};

function renderNodeLink(id, network, prefix = './') {
  const item = network.scope.get(id);
  const node = network.nodes.get(id);
  const label = node ? node.title + ' (' + id + ')' : (item ? id + ' · ' + item.angle : id);
  if (item?.removed) return escapeMd(label) + '（已移出）';
  if (!node) return escapeMd(label) + '（骨架待展开）';
  return mdLink(label, prefix + id + '.md');
}

export function renderNodePages(network, records) {
  const pages = new Map();
  const seqToFile = new Map(records.map((r, i) => [String(i + 1).padStart(6, '0'), r]));
  for (const id of [...network.topology.activeIds].sort()) {
    const node = network.nodes.get(id);
    if (!node) continue;
    const item = network.scope.get(id);
    const children = network.topology.children.get(id) || [];
    const incoming = network.backlinks.get(id) || [];
    const skills = [...(network.nodeToSkills.get(id) || [])].sort();
    const attached = network.nodeRecords.get(id) || [];

    const lines = [
      '# ' + escapeMd(node.title), '',
      '- 节点ID：' + codeSpan(id) + ' · 横向视角：' + escapeMd(item.angle) + ' · 覆盖：' + escapeMd(nodeCoverageLabel(item, node)),
      '- 核心问题：' + escapeMd(item.question),
      '- 导航：' + mdLink('返回学习网总览', '../AGENTS.md') + ' · 最近发布：' + mdLink(node.publishedFile, '../' + node.publishedFile),
      '- 纵向父节点：' + (item.parent === '-' ? '顶层根' : renderNodeLink(item.parent, network)),
    ];
    if (children.length) {
      lines.push('- 纵向子节点：' + children.map(cid => renderNodeLink(cid, network)).join(' · '));
    }
    if (node.links.length) {
      lines.push('', '## 横向出链', '');
      for (const link of node.links) {
        lines.push('- ' + escapeMd(link.type) + ' → ' + renderNodeLink(link.target, network) + '：' + escapeMd(link.note));
      }
    }
    if (incoming.length) {
      lines.push('', '## 横向反链', '');
      for (const back of incoming) {
        lines.push('- ' + escapeMd(REVERSE_LABEL[back.type] || back.type) + ' ← ' + renderNodeLink(back.from, network) + '：' + escapeMd(back.note));
      }
    }
    if (node.effectiveSources.size) {
      lines.push('', '## 事实基线与锚点', '',
        '| 来源别名 | 类型 | 当前核准版本 | 状态 |',
        '| --- | --- | --- | --- |');
      for (const src of [...node.effectiveSources.values()].sort((a, b) => a.alias.localeCompare(b.alias, 'en'))) {
        const status = src.pendingReview
          ? '待复核 → ' + codeSpan(src.pendingReview.targetVersion, { inTable: true }) + '（' + mdLink(src.pendingReview.file, '../' + src.pendingReview.file) + '）'
          : escapeMd(src.lastOutcome) + '（' + src.lastReviewDate + '）';
        lines.push('| ' + codeSpan(src.alias, { inTable: true }) + ' | ' + src.kind + ' | ' + codeSpan(src.version, { inTable: true }) + ' | ' + status + ' |');
      }
      if (node.effectiveAnchors.length) {
        lines.push('', '| 来源 | 锚点类型 | 定位 | 关键符号或关注点 |', '| --- | --- | --- | --- |');
        for (const a of node.effectiveAnchors) {
          lines.push('| ' + codeSpan(a.alias, { inTable: true }) + ' | ' + a.kind + ' | ' + codeSpan(a.location, { inTable: true }) + ' | ' + escapeMd(a.focus) + ' |');
        }
      }
    }
    if (node.boundaries.length) {
      lines.push('', '## 适用边界', '');
      for (const b of node.boundaries) lines.push('- ' + escapeMd(b));
    }
    if (skills.length) {
      lines.push('', '## 关联能力检验', '');
      for (const name of skills) {
        const s = network.skillMap.get(name);
        const stateText = s
          ? (s.needsRetest ? '待重测（原 ' + (s.previousLevel ?? '未定') + ' / ' + s.target + '）' : (s.level ?? '未定') + ' / ' + s.target)
          : '未定';
        lines.push('- ' + escapeMd(name) + ' · ' + stateText);
      }
    }
    if (node.refs.length || attached.length || node.reviews.length) {
      lines.push('', '## 关联原件与演进记录', '');
      for (const seq of node.refs) {
        const rec = seqToFile.get(seq);
        if (rec) lines.push('- 引用原件 · ' + rec.date + ' · ' + rec.kind + ' · ' + mdLink(rec.question || rec.title, '../' + rec.file));
      }
      for (const rec of attached) {
        lines.push('- 挂靠记录 · ' + rec.date + ' · ' + rec.kind + ' · ' + mdLink(rec.label, '../' + rec.file));
      }
      for (const rev of node.reviews) {
        lines.push('- 演进复核 · ' + rev.date + ' · ' + codeSpan(rev.alias) + ' ' + codeSpan(rev.fromVer) + ' → ' + codeSpan(rev.toVer) + ' · ' +
          escapeMd(rev.outcome) + ' · ' + mdLink(rev.file, '../' + rev.file));
      }
    }
    lines.push('', '## 正文', '', node.body, '');
    pages.set('nodes/' + id + '.md', lines.join('\n'));
  }
  return pages;
}

export function renderNetworkSection(network) {
  if (!network.stats.activeTotal && !network.stats.removedTotal) return [];
  const { stats, topology } = network;
  const lines = [
    '## 纵横学习网', '',
    '活动范围 ' + stats.activeTotal + ' 项 · 已达目标深度 ' + stats.reachedTarget + '/' + stats.activeTotal +
    ' · 已深挖 ' + stats.deep + ' · 概览 ' + stats.overview + ' · 骨架 ' + stats.skeleton +
    (stats.pendingReview ? ' · 待复核 ' + stats.pendingReview : ''), '',
  ];
  if (topology.rootId) {
    function walk(id, indent) {
      const item = network.scope.get(id);
      const node = network.nodes.get(id);
      const prefix = '  '.repeat(indent) + '- ';
      const entry = node
        ? mdLink(node.title + ' (' + id + ')', './nodes/' + id + '.md')
        : codeSpan(id) + '（骨架）';
      const skills = [...(network.nodeToSkills.get(id) || [])].sort();
      const skillNote = skills.length ? ' · 能力：' + skills.map(escapeMd).join('、') : '';
      lines.push(prefix + entry + ' · [' + escapeMd(item.angle) + '] · ' + escapeMd(nodeCoverageLabel(item, node)) +
        ' · ' + escapeMd(item.question) + skillNote);
      for (const child of topology.children.get(id) || []) walk(child, indent + 1);
    }
    walk(topology.rootId, 0);
    lines.push('');
  }
  const removed = [...network.scope.values()].filter(i => i.removed).sort((a, b) => a.id.localeCompare(b.id, 'en'));
  if (removed.length) {
    lines.push('### 已移出范围', '');
    for (const item of removed) {
      lines.push('- ' + codeSpan(item.id) + ' · ' + escapeMd(item.angle) + ' · 理由：' + escapeMd(item.removedReason) +
        ' · ' + mdLink(item.removedFile, './' + item.removedFile));
    }
    lines.push('');
  }
  return lines;
}

export function renderMapText(id, title, network) {
  const lines = ['# 学习网图谱 · ' + title + ' (' + id + ')', ''];
  if (!network.stats.activeTotal && !network.stats.removedTotal) {
    lines.push('当前目标尚未建立纵横学习网范围项（处于随问随学模式）。');
    return lines.join('\n');
  }
  const { stats, topology } = network;
  lines.push(
    '覆盖摘要：活动范围 ' + stats.activeTotal + ' · 已达目标深度 ' + stats.reachedTarget + '/' + stats.activeTotal +
    ' · 已深挖 ' + stats.deep + ' · 概览 ' + stats.overview + ' · 骨架 ' + stats.skeleton +
    ' · 待复核 ' + stats.pendingReview + (stats.removedTotal ? ' · 已移出 ' + stats.removedTotal : ''),
    ''
  );
  function walk(nodeId, indent) {
    const item = network.scope.get(nodeId);
    const node = network.nodes.get(nodeId);
    const incoming = network.backlinks.get(nodeId) || [];
    const pad = '  '.repeat(indent);
    const status = nodeCoverageLabel(item, node);
    const fileNote = node ? ' -> nodes/' + nodeId + '.md' : '';
    lines.push(pad + '- ' + nodeId + ' [' + item.angle + '] ' + status + fileNote);
    lines.push(pad + '  问题：' + item.question);
    if (node?.links.length) {
      lines.push(pad + '  横向出链：' + node.links.map(l => l.type + '->' + l.target + '(' + l.note + ')').join('；'));
    }
    if (incoming.length) {
      lines.push(pad + '  横向入链：' + incoming.map(b => b.type + '<-' + b.from + '(' + b.note + ')').join('；'));
    }
    if (node?.effectiveSources.size) {
      const srcList = [...node.effectiveSources.values()]
        .sort((a, b) => a.alias.localeCompare(b.alias, 'en'))
        .map(s => s.alias + ':' + s.kind + '@' + s.version + (s.pendingReview ? '[待复核->' + s.pendingReview.targetVersion + ']' : ''));
      lines.push(pad + '  基线：' + srcList.join('；'));
    }
    if (node?.effectiveAnchors.length) {
      const anchorList = node.effectiveAnchors
        .map(a => a.alias + ':' + a.kind + ':' + a.location + '(' + a.focus + ')');
      lines.push(pad + '  锚点：' + anchorList.join('；'));
    }
    const skills = [...(network.nodeToSkills.get(nodeId) || [])].sort();
    if (skills.length) lines.push(pad + '  关联能力：' + skills.join('、'));
    for (const child of topology.children.get(nodeId) || []) walk(child, indent + 1);
  }
  if (topology.rootId) walk(topology.rootId, 0);
  const removed = [...network.scope.values()].filter(i => i.removed).sort((a, b) => a.id.localeCompare(b.id, 'en'));
  if (removed.length) {
    lines.push('', '已移出范围：');
    for (const item of removed) lines.push('- ' + item.id + '（' + item.removedReason + '）');
  }
  return lines.join('\n');
}
