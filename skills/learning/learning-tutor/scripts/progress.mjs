import {
  DEPTHS, REVIEW_OUTCOMES, escapeMd, mdLink, validId, stripEmbeddedNodes,
  createNetworkState, applyNetworkRecord, finalizeNetwork, renderNodePages, renderNetworkSection,
} from './network.mjs';

// 只回放文档中明确标注的证据。段落中的题目、代码和示范不参与判定。
const kinds = ['背景', '问答', '研读', '演进复核', '计划', '诊断', '课堂', '练习', '追问', '复习', '复盘', '调整', '评估', '结业'];
const initial = ['陌生', '听过', '跟做', '借助'];
const independent = ['独立', '回忆', '迁移', '讲授'];
const hints = ['无提示', '提示', '示范', '未知'];
const intervals = [1, 3, 7, 14, 30, 60];
const nodeRefKinds = ['背景', '问答', '研读', '练习', '诊断', '复习', '复盘', '评估'];

export function dateValid(value) {
  return /^\d{4}-\d{2}-\d{2}$/.test(value) && Number.isFinite(Date.parse(value)) &&
    new Date(value).toISOString().slice(0, 10) === value;
}

function nextDate(date, days) {
  const time = new Date(date);
  time.setUTCDate(time.getUTCDate() + days);
  return time.toISOString().slice(0, 10);
}

export function parse(text, { legacy = false } = {}) {
  const { mainText, embeddedNodes } = stripEmbeddedNodes(text);
  const [titleLine, ...lines] = mainText.trim().split(/\r?\n/);
  const title = /^# (.+)/.exec(titleLine)?.[1].trim();
  const body = lines.indexOf('## 正文');
  if (!title || body < 0 || !lines.slice(body + 1).join('').trim()) throw Error('需要一级标题、## 正文及实际内容');
  const fields = new Map();
  const entries = [];
  const scopeOps = [];
  const skillLinks = [];
  const nodeRefs = [];
  const reviews = [];
  const relocations = [];
  const retests = [];
  const citations = [];

  for (const line of lines.slice(0, body).filter(s => s.trim())) {
    const match = /^- (类型|知识点|问题|待答|作答|阶段|下一步|能力|表现|复习|综合|范围项|移出|验收关联|关联节点|题号|提示|核对|迁址|重测|引用)：(.+)$/.exec(line.trim());
    if (!match || !match[2].trim()) throw Error('无效记录行 ' + line);
    const [, key, raw] = match;
    const value = raw.trim();
    if (['能力', '表现', '复习'].includes(key)) {
      const parts = value.split('|').map(s => s.trim());
      if (parts.length !== (key === '表现' ? 3 : 2) || parts.some(s => !s)) throw Error('字段缺失或多出竖线 ' + line);
      entries.push([key, ...parts]);
    } else if (key === '范围项') {
      const parts = value.split('|').map(s => s.trim());
      if (parts.length !== 5 || parts.some(s => !s)) throw Error('范围项格式为：节点ID | 父节点ID或- | 横向视角 | 目标深度 | 核心问题');
      const [id, parent, angle, targetDepth, question] = parts;
      validId(id, '节点ID');
      if (parent !== '-') validId(parent, '父节点ID');
      if (!DEPTHS.includes(targetDepth)) throw Error('目标深度须为 L0、L1、L2 或 L3');
      scopeOps.push({ op: 'add', id, parent, angle, targetDepth, question });
    } else if (key === '移出') {
      const parts = value.split('|').map(s => s.trim());
      if (parts.length !== 2 || parts.some(s => !s)) throw Error('移出格式为：节点ID | 理由');
      validId(parts[0], '节点ID');
      scopeOps.push({ op: 'remove', id: parts[0], reason: parts[1] });
    } else if (key === '验收关联') {
      const parts = value.split('|').map(s => s.trim());
      if (parts.length !== 2 || parts.some(s => !s)) throw Error('验收关联格式为：节点ID | 能力名');
      validId(parts[0], '节点ID');
      skillLinks.push({ nodeId: parts[0], skill: parts[1] });
    } else if (key === '关联节点') {
      validId(value, '节点ID');
      if (!nodeRefs.includes(value)) nodeRefs.push(value);
    } else if (key === '核对') {
      const parts = value.split('|').map(s => s.trim());
      if (parts.length !== 5 || parts.some(s => !s)) throw Error('核对格式为：节点ID | 来源别名 | 旧版本 | 新版本 | 结果');
      const [nodeId, alias, fromVer, toVer, outcome] = parts;
      validId(nodeId, '节点ID');
      validId(alias, '来源别名');
      if (!REVIEW_OUTCOMES.includes(outcome)) throw Error('核对结果须为 不变、迁址、改义 或 待查');
      reviews.push({ nodeId, alias, fromVer, toVer, outcome });
    } else if (key === '迁址') {
      const parts = value.split('|').map(s => s.trim());
      if (parts.length !== 5 || parts.some(s => !s)) throw Error('迁址格式为：节点ID | 来源别名 | 旧路径 | 新路径 | 关注点');
      const [nodeId, alias, oldPath, newPath, focus] = parts;
      validId(nodeId, '节点ID');
      validId(alias, '来源别名');
      relocations.push({ nodeId, alias, oldPath, newPath, focus });
    } else if (key === '重测') {
      const parts = value.split('|').map(s => s.trim());
      if (parts.length !== 2 || parts.some(s => !s)) throw Error('重测格式为：能力名 | 原因');
      retests.push({ skill: parts[0], reason: parts[1] });
    } else if (key === '引用') {
      const parts = value.split('|').map(s => s.trim());
      if (parts.length !== 2 || !parts[0] || !/^\d{6}$/.test(parts[1])) {
        throw Error('引用格式为：能力名 | 六位原件序号');
      }
      citations.push({ skill: parts[0], seq: parts[1] });
    } else {
      if (fields.has(key)) throw Error('重复字段 ' + key);
      fields.set(key, value);
    }
  }

  const [kind, stage, next, final, topic, question, pending, answer, questionId, hint] =
    ['类型', '阶段', '下一步', '综合', '知识点', '问题', '待答', '作答', '题号', '提示'].map(k => fields.get(k));
  if (!kinds.includes(kind)) throw Error('需要有效类型');
  if (hint && !hints.includes(hint)) throw Error('提示字段须为 无提示、提示、示范 或 未知');
  if ((kind === '问答' && !question) || ((question || pending) && !topic)) throw Error('问题需有知识点，问答需有原问题，待答需有知识点');
  if (['背景', '问答', '研读', '演进复核'].includes(kind) && (entries.length || answer)) {
    throw Error('背景、问答、研读与演进复核只记内容或复核，不登记作答、能力、表现或复习');
  }
  if (kind === '计划' && (answer || entries.some(([key]) => key === '表现'))) throw Error('计划不能预填作答或表现');

  // 旧档豁免仅适用于不含任何新版专属字段的早期计划归档记录。
  const hasNewFields = Boolean(questionId || hint || scopeOps.length || skillLinks.length ||
    nodeRefs.length || reviews.length || relocations.length || retests.length || citations.length || embeddedNodes.length);
  const allowLegacyOmitAnswer = legacy && !hasNewFields;
  if (!allowLegacyOmitAnswer && !answer && entries.some(([key]) => key === '表现')) {
    throw Error('记表现前请附实际作答或作品依据');
  }
  if (Boolean(final) !== (kind === '结业')) throw Error('仅结业需要综合任务证据');
  if (citations.length && kind !== '结业') throw Error('引用字段仅用于结业汇总跨会话评估答卷');
  if (scopeOps.some(o => o.op === 'add') && !['背景', '计划', '调整'].includes(kind)) {
    throw Error('范围项只能在背景、计划或调整中声明');
  }
  if (scopeOps.some(o => o.op === 'remove') && kind !== '调整') throw Error('移出范围项只能在调整中记录');
  if (nodeRefs.length && !nodeRefKinds.includes(kind)) {
    throw Error('关联节点不能用于 ' + kind + ' 记录');
  }
  if (skillLinks.length) {
    const allowedPlan = ['计划', '调整'].includes(kind);
    const allowedCheck = ['诊断', '练习', '复习', '评估'].includes(kind) &&
      Boolean(answer) && entries.some(([k]) => k === '表现' || k === '能力');
    if (!allowedPlan && !allowedCheck) {
      throw Error('验收关联只能在计划、调整，或附真实作答与检验记录时登记');
    }
  }
  if ((reviews.length || relocations.length || retests.length) && kind !== '演进复核') {
    throw Error('核对、迁址和重测字段仅用于演进复核');
  }
  if (kind === '演进复核' && !reviews.length) throw Error('演进复核至少需要一条核对记录');
  if (kind === '演进复核' && (question || pending)) throw Error('演进复核不设置提问或待答题');
  if (hint && !['练习', '诊断', '复习', '评估', '问答', '追问'].includes(kind)) {
    throw Error('提示字段仅用于练习、诊断、复习、评估、问答或追问');
  }
  if (questionId && !['练习', '诊断', '复习', '评估', '问答', '追问'].includes(kind)) {
    throw Error('题号字段仅用于练习、诊断、复习、评估、问答或追问');
  }
  return {
    title, kind, stage, next, entries, final, topic, question, pending, answer,
    questionId, hint, scopeOps, skillLinks, nodeRefs, reviews, relocations, retests, citations, embeddedNodes,
  };
}

function observe(item, type, date, { questionId, hint, questionState } = {}) {
  if (independent.includes(type)) {
    if (hint && hint !== '无提示') throw Error('受提示、示范或帮助不明时不能记为独立证据');
    if (questionId) {
      const qState = questionState.get(questionId);
      if (qState?.assisted || qState?.leaked) throw Error('该题已给提示、示范或解答，不能再计为独立证据：' + questionId);
      if (item.independentQuestions.has(questionId)) throw Error('同一题号不能重复计为同一能力的独立证据：' + questionId);
      item.independentQuestions.add(questionId);
    }
    item.needsRetest = false;
    item.checks++;
    // 跨日回忆必须在当前标准下已存在更早日期的参照记录，避免重测后借旧版日期同日升级。
    item.recall ||= type === '回忆' && Boolean(item.lastDay) && date > item.lastDay;
    item.transfer ||= type === '迁移';
    item.teach ||= type === '讲授';
    if (item.checks >= 2 && item.recall) item.level = item.transfer && item.teach ? 5 : 4;
  } else if (initial.includes(type) || type === '失误') {
    // 同一标准内回退时清零连续独立计数，但保留已用题号，避免靠一次失误复用旧题刷分。
    item.needsRetest = false;
    if (type !== '失误') item.level = initial.indexOf(type);
    else if (item.level > 3) item.level = 3;
    Object.assign(item, { checks: 0, recall: false, transfer: false, teach: false });
  } else throw Error('未知表现 ' + type);
  item.lastDay = date;
  item.due = nextDate(date, intervals[Math.min(Math.max(0, item.checks - 1), intervals.length - 1)]);
}

export function replay(records) {
  const skills = new Map();
  const waiting = new Map();
  const questionState = new Map();
  const evalPasses = new Map(); // seq -> Map<skillName, { index, questionId }>
  const networkState = createNetworkState();
  const allSeqFiles = new Map(records.map((r, i) => [String(i + 1).padStart(6, '0'), r.file]));
  const inquiry = records[0]?.kind === '背景';
  let passed = false;
  let planned = false;
  let previous = '';

  for (const [index, row] of records.entries()) {
    const seq = String(index + 1).padStart(6, '0');
    const { kind, entries, date, file } = row;
    if (index === 0 && !inquiry && kind !== '计划') throw Error('先保存学习背景或明确要求的计划');
    if (index > 0 && kind === '背景') throw Error('背景只在首次建立，变化用调整记录');
    if (kind === '计划') {
      if (planned) throw Error('已有计划，变更用调整记录');
      planned = true;
    }
    if (!dateValid(date) || date < previous) throw Error('请核对本地日期和记录顺序 ' + file);
    previous = date;

    // 统一解析有效题号：结束已有题号的待答时必须匹配或继承，防止换号/漏号绕过泄题与示范拦截。
    let effectiveQuestionId = row.questionId || null;
    if (row.pending === '已结束') {
      const existingWait = waiting.get(row.topic);
      if (!existingWait) throw Error('该知识点没有待答题');
      if (existingWait.questionId) {
        if (effectiveQuestionId && effectiveQuestionId !== existingWait.questionId) {
          throw Error('结束待答的题号与当前待答题不符：' + effectiveQuestionId + ' != ' + existingWait.questionId);
        }
        effectiveQuestionId = existingWait.questionId;
      }
      waiting.delete(row.topic);
    } else if (row.pending) {
      waiting.set(row.topic, { text: row.pending, file, questionId: effectiveQuestionId });
    }

    if (effectiveQuestionId) {
      const qState = questionState.get(effectiveQuestionId) || { assisted: false, leaked: false };
      if (row.hint && row.hint !== '无提示') qState.assisted = true;
      if (['问答', '追问'].includes(kind) && row.pending === '已结束') qState.leaked = true;
      questionState.set(effectiveQuestionId, qState);
    }

    const tested = new Set();
    const seen = new Set();
    const ready = skills.size && [...skills.values()].every(s => !s.needsRetest && s.level >= s.target);
    // 显式安排始终覆盖自动日期，与元数据在文档中的书写顺序无关。
    const rank = { 能力: 0, 表现: 1, 复习: 2 };
    for (const [key, name, value, reason] of entries.slice().sort((a, b) => rank[a[0]] - rank[b[0]])) {
      const tag = key + ':' + name;
      if (seen.has(tag)) throw Error('同一记录中重复 ' + tag);
      seen.add(tag);
      const item = skills.get(name);
      if (key === '能力') {
        const firstCheck = !item && ['诊断', '练习', '复习', '评估'].includes(kind) &&
          row.answer && entries.some(([k, n]) => k === '表现' && n === name);
        if ((!['计划', '调整'].includes(kind) && !firstCheck) || !/^[45]$/.test(value)) {
          throw Error('在计划、调整或首次实际作答时定义能力，目标为 4 或 5');
        }
        skills.set(name, {
          ...(item || { checks: 0, independentQuestions: new Set(), standardSinceIndex: index, lastResetIndex: -1 }),
          target: Number(value),
        });
        passed = false;
      } else if (!item) throw Error('未定义能力 ' + name);
      else if (key === '表现') {
        observe(item, value, date, { questionId: effectiveQuestionId, hint: row.hint, questionState });
        Object.assign(item, { evidence: reason, type: value, file });
        if (independent.includes(value)) {
          tested.add(name);
          if (kind === '评估') {
            if (!evalPasses.has(seq)) evalPasses.set(seq, new Map());
            evalPasses.get(seq).set(name, { index, questionId: effectiveQuestionId });
          }
        } else {
          item.lastResetIndex = index;
        }
        if (!(item.level >= item.target)) passed = false;
      } else {
        if (!dateValid(value) || value < date) throw Error('无效复习日期 ' + value);
        item.due = value;
      }
    }

    const { changedSemanticNodes } = applyNetworkRecord(networkState, row, index, allSeqFiles);

    for (const retest of row.retests || []) {
      const item = skills.get(retest.skill);
      if (!item) throw Error('重测引用了未定义能力：' + retest.skill);
      if (!changedSemanticNodes.size) {
        throw Error('仅当演进复核包含「改义」结论时才可标记能力重测：' + retest.skill);
      }
      const mappedNodes = [...networkState.nodeToSkills.entries()]
        .filter(([, set]) => set.has(retest.skill))
        .map(([nid]) => nid);
      if (mappedNodes.length && !mappedNodes.some(nid => changedSemanticNodes.has(nid))) {
        throw Error('该能力关联的节点在本次复核中未发生「改义」，不能触发重测：' + retest.skill);
      }
      item.previousLevel = item.level ?? item.previousLevel;
      item.previousEvidence = item.evidence ?? item.previousEvidence;
      item.previousFile = item.file ?? item.previousFile;
      item.previousType = item.type ?? item.previousType;
      item.level = undefined;
      item.checks = 0;
      item.recall = false;
      item.transfer = false;
      item.teach = false;
      item.lastDay = undefined;
      item.due = undefined;
      item.independentQuestions = new Set();
      item.standardSinceIndex = index;
      item.lastResetIndex = index;
      item.needsRetest = true;
      item.retestReason = retest.reason;
      item.retestFile = file;
      item.retestDate = date;
      passed = false;
    }

    for (const link of row.skillLinks || []) {
      const targetItem = networkState.scope.get(link.nodeId);
      if (!targetItem || targetItem.removed) throw Error('验收关联引用了不存在或已移出的范围项：' + link.nodeId);
      if (!skills.has(link.skill)) throw Error('验收关联引用了未定义能力：' + link.skill);
      if (!networkState.nodeToSkills.has(link.nodeId)) networkState.nodeToSkills.set(link.nodeId, new Set());
      networkState.nodeToSkills.get(link.nodeId).add(link.skill);
    }

    if (kind === '计划' && !skills.size) throw Error('计划至少定义一项能力，只定方向请用背景');
    if (kind === '结业') {
      const citedInThisGrad = new Set();
      for (const cite of row.citations || []) {
        const item = skills.get(cite.skill);
        if (!item) throw Error('结业引用了未定义能力：' + cite.skill);
        if (tested.has(cite.skill)) throw Error('同一能力在结业中重复提交表现与引用：' + cite.skill);
        const passMap = evalPasses.get(cite.seq);
        const passInfo = passMap?.get(cite.skill);
        if (!passInfo) throw Error('结业引用的原件不是该能力的有效独立评估答卷：' + cite.skill + ' / ' + cite.seq);
        if (passInfo.index <= item.lastResetIndex || passInfo.index < item.standardSinceIndex) {
          throw Error('结业引用的评估答卷早于最近一次重测或失误，已失效：' + cite.skill + ' / ' + cite.seq);
        }
        if (passInfo.questionId) {
          const qState = questionState.get(passInfo.questionId);
          if (qState?.assisted || qState?.leaked) throw Error('结业引用的答卷题号已受提示或泄题：' + passInfo.questionId);
          if (citedInThisGrad.has(cite.skill + ':' + passInfo.questionId)) {
            throw Error('结业中重复引用同一题号：' + passInfo.questionId);
          }
          citedInThisGrad.add(cite.skill + ':' + passInfo.questionId);
        }
        tested.add(cite.skill);
      }
      if (!ready || tested.size !== skills.size) {
        throw Error('结业前须已逐项达标，本次还须每项独立通过（或引用有效评估答卷）并有综合任务证据');
      }
      passed = true;
    }
  }

  const network = finalizeNetwork(networkState, skills);
  return { skills, passed, waiting, network };
}

const link = (name, file) => mdLink(name, './' + file);

export function summarize(id, records, today) {
  const { skills, passed, waiting, network } = replay(records);
  const last = records.at(-1);
  const activeLast = records.slice().reverse().find(r => r.kind !== '演进复核') || last;
  const title = records[0].title;
  const ordered = [...skills].sort((a, b) => (a[1].due || '9999').localeCompare(b[1].due || '9999', 'en'));
  const due = ordered.filter(([, s]) => !s.needsRetest && s.due && s.due <= today).map(([name]) => name);
  const retestList = ordered.filter(([, s]) => s.needsRetest).map(([name]) => name);
  const count = ordered.filter(([, s]) => !s.needsRetest && s.level >= s.target).length;
  const state = passed
    ? '综合评估已通过（仅限已验收能力）'
    : skills.size && count === skills.size
      ? '待综合评估'
      : '学习中';

  const summaryParts = [];
  if (network.stats.activeTotal) {
    summaryParts.push(
      '学习网 ' + network.stats.reachedTarget + '/' + network.stats.activeTotal + ' 达目标深度' +
      (network.stats.skeleton ? ' · 骨架 ' + network.stats.skeleton : '') +
      (network.stats.pendingReview ? ' · 待复核 ' + network.stats.pendingReview : '')
    );
  }
  summaryParts.push(
    skills.size
      ? state + ' · 达标 ' + count + '/' + skills.size + (retestList.length ? ' · 待重测 ' + retestList.length : '')
      : '学习背景已保存 · 尚未检验'
  );
  summaryParts.push(activeLast.stage || activeLast.topic || activeLast.kind);
  const summary = summaryParts.map(escapeMd).join(' · ');

  const recent = records.slice().reverse();
  const adjustments = recent.filter(r => ['调整', '复盘', '评估', '结业'].includes(r.kind));
  const lastReview = recent.find(r => r.kind === '演进复核');
  const topics = new Map();
  for (const row of records) {
    if (!row.topic) continue;
    if (!topics.has(row.topic)) topics.set(row.topic, []);
    topics.get(row.topic).push('- ' + row.date + ' · ' + row.kind + ' · ' + link(row.question || row.title, row.file));
  }
  const first = records[0];
  const plan = records.find(row => row.kind === '计划');
  const question = recent.find(row => row.question);
  const difficulties = recent.flatMap(r => r.entries
    .filter(([key, , type]) => key === '表现' && ['失误', '借助', '跟做'].includes(type))
    .map(([, name, type, reason]) => '- ' + r.date + ' · ' + link(name + ' · ' + type, r.file) + ' · ' + escapeMd(reason)));

  const overview = [
    '# ' + escapeMd(title), '', summary + ' · 记录数 ' + records.length, '',
    [
      first.kind === '背景' && link('学习背景', first.file),
      plan && link('原始计划', plan.file),
      link('最近记录', last.file),
      lastReview && link('最近演进复核', lastReview.file),
      adjustments.length > 0 && link('最近调整或总结', adjustments[0].file),
    ].filter(Boolean).join(' · '), '',
    ...(question ? ['最近提问：' + link(question.question, question.file), ''] : []),
    ...[...waiting].map(([topic, item]) => '- 待答 · ' + escapeMd(topic) + (item.questionId ? ' (' + escapeMd(item.questionId) + ')' : '') + ' · ' + link(item.text, item.file)),
    ...(waiting.size ? [''] : []),
    ...(activeLast.next ? ['下一步：' + escapeMd(activeLast.next), ''] : []),
  ];
  if (skills.size) overview.push('## 能力与复习', '',
    '| 能力 | 等级 / 目标 | 下次复习 | 最近表现与证据 |',
    '| --- | --- | --- | --- |',
    ...ordered.map(([name, item]) => {
      const levelCell = item.needsRetest
        ? '待重测（原 ' + (item.previousLevel ?? '未定') + '） / ' + item.target
        : (item.level ?? '未定') + ' / ' + item.target;
      const dueCell = item.needsRetest ? '待重测' : (item.due || '待诊断');
      let evidenceCell = '待作答';
      if (item.needsRetest) {
        const prevPart = item.previousFile
          ? '（原证据：' + link(item.previousType || '上次', item.previousFile) + (item.previousEvidence ? ' · ' + escapeMd(item.previousEvidence) : '') + '）'
          : '';
        evidenceCell = link('重测', item.retestFile) + ' · ' + escapeMd(item.retestReason) + prevPart;
      } else if (item.file) {
        evidenceCell = link(item.type, item.file) + ' · ' + escapeMd(item.evidence);
      }
      return '| ' + [escapeMd(name), levelCell, dueCell, evidenceCell].join(' | ') + ' |';
    }),
    '',
  );

  const networkSection = renderNetworkSection(network);
  const nodePages = renderNodePages(network, records);
  const intro = overview.join('\n');
  const content = [
    intro,
    ...(networkSection.length ? networkSection : []),
    ...(topics.size ? ['## 知识点回看', '', ...[...topics].flatMap(([name, lines]) => ['### ' + escapeMd(name), '', ...lines, ''])] : []),
    ...(difficulties.length ? ['## 错题与提示记录', '', ...difficulties, ''] : []),
    '## 历次文档', '',
    ...recent.map(r => '- ' + r.date + ' · ' + r.kind + ' · ' + link(r.title, r.file)), '',
  ].join('\n');
  return {
    content,
    overview: intro,
    due,
    retestList,
    network,
    nodePages,
    line: '- ' + link(title, id + '/AGENTS.md') + ' · ' + summary + ' · ' + last.date,
  };
}
