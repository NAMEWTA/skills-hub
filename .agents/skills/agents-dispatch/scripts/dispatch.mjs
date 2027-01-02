// 正式派遣记录的零依赖确定性工具。只读子命令严格零写入；写入子命令采用独占新建与原子替换。
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

const header = fs.readFileSync(new URL('../assets/manifest.tsv', import.meta.url), 'utf8').replace(/\r?\n$/, '');
const statuses = new Set(['prepared', 'running', 'reported', 'accepted', 'rejected', 'cancelled']);
const activeStatuses = new Set(['prepared', 'running']);
const terminalStatuses = new Set(['accepted', 'rejected', 'cancelled']);
const results = new Set(['DONE', 'DONE_WITH_CONCERNS', 'BLOCKED', 'NEEDS_CONTEXT']);
const modes = new Set(['write', 'read-only']);
const autonomies = new Set(['manual', 'supervised', 'auto']);
const topicStatuses = new Set(['active', 'closed']);

const topicKeys = new Set(['topic', 'coordinator', 'channel', 'status', 'team', 'origin_ref', 'autonomy', 'retry_budget']);
const taskKeys = new Set(['topic', 'dispatch_id', 'task_id', 'role', 'session_id', 'baseline', 'workspace', 'mode', 'predecessor']);
const reportKeys = new Set(['topic', 'dispatch_id', 'task_id', 'session_id', 'baseline', 'result', 'blocking']);
const teamKeys = new Set(['team', 'max_agents', 'autonomy', 'retry_budget']);

const safeNamePattern = /[<>:"/\\|?*\x00-\x1f]|^[.]|[. ]$/;
const reservedWinPattern = /^(?:con|prn|aux|nul|com[1-9¹²³]|lpt[1-9¹²³])(?:\s*\.|$)/i;
const idPattern = /^(?:0[1-9]|[1-9]\d+)$/;

function check(ok, message) {
  if (!ok) throw new Error(message);
}

function validSegment(name, label) {
  check(name && name.trim() === name && !safeNamePattern.test(name) && !reservedWinPattern.test(name), `无效的${label}：${name ?? '空'}`);
}

function normalizeText(raw) {
  return raw.replace(/^\uFEFF/, '').replaceAll('\r\n', '\n');
}

function normalizeWorkspace(ws) {
  const cleaned = ws.trim().replaceAll('\\', '/').replace(/^\.\//, '').replace(/\/+$/, '').normalize('NFC');
  return /^[A-Z]:\//.test(cleaned) ? cleaned[0].toLowerCase() + cleaned.slice(1) : cleaned;
}

function parseScalar(raw, key, file) {
  const trimmed = raw.trim();
  check(trimmed.length > 0, `${file} 字段不能为空：${key}`);
  check(!/[\x00-\x08\x0b\x0c\x0e-\x1f]/.test(trimmed), `${file} 字段含控制字符：${key}`);
  check(!/^[&*]/.test(trimmed), `${file} 不支持 YAML 锚点或别名：${key}`);
  check(!/〈[^〉]*〉/.test(trimmed), `${file} 含未替换占位符：${key}`);
  if ((trimmed.startsWith('"') && trimmed.endsWith('"')) || (trimmed.startsWith("'") && trimmed.endsWith("'"))) {
    check(trimmed.length >= 2, `${file} 引号无效：${key}`);
    const inner = trimmed.slice(1, -1);
    check(inner.trim().length > 0 && inner.trim() === inner, `${file} 字段不能含空值或首尾空白：${key}`);
    return { value: inner, quoted: true };
  }
  check(!/^(?:null|~)$/i.test(trimmed), `${file} 可选字段无值请直接省略，禁止填写 null：${key}`);
  check(!/\t/.test(trimmed), `${file} 字段不能含制表符：${key}`);
  return { value: trimmed, quoted: false };
}

function parseFrontmatter(text, file, allowed) {
  const normalized = normalizeText(text);
  const match = /^---\n([\s\S]*?)\n---(?:\n|$)/.exec(normalized);
  check(match, `${file} 缺少合法的 YAML frontmatter（须以 --- 开头并以 --- 结束）`);
  const fields = new Map();
  for (const rawLine of match[1].split('\n')) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    check(!/^\s/.test(rawLine), `${file} YAML frontmatter 仅支持顶层标量字段，不支持缩进嵌套`);
    const kv = /^([a-z][a-z0-9_]*):(.*)$/.exec(rawLine);
    check(kv, `${file} YAML frontmatter 行无效：${rawLine}`);
    const [, key, rest] = kv;
    check(allowed.has(key), `${file} YAML frontmatter 不允许未知字段：${key}`);
    check(!fields.has(key), `${file} YAML frontmatter 字段重复：${key}`);
    fields.set(key, parseScalar(rest, key, file));
  }
  const body = normalized.slice(match[0].length);
  check(body.trim().length > 0, `${file} 正文不能为空`);
  check(!/〈[^〉]*〉/.test(body), `${file} 正文含未替换占位符`);
  return { fields, body };
}

function getString(fields, key, file, required = true) {
  if (!fields.has(key)) {
    check(!required, `${file} 缺少必填字段：${key}`);
    return undefined;
  }
  return fields.get(key).value;
}

function getBool(fields, key, file) {
  if (!fields.has(key)) return undefined;
  const entry = fields.get(key);
  check(!entry.quoted && (entry.value === 'true' || entry.value === 'false'), `${file} 字段 ${key} 必须是布尔值 true 或 false`);
  return entry.value === 'true';
}

function getPositiveInt(fields, key, file, required = false) {
  if (!fields.has(key)) {
    check(!required, `${file} 缺少必填字段：${key}`);
    return undefined;
  }
  const raw = fields.get(key).value;
  check(/^[1-9]\d*$/.test(raw) && Number.isSafeInteger(Number(raw)), `${file} 字段 ${key} 必须是正整数`);
  return Number(raw);
}

function safeDir(segments, create = false) {
  let dir = fs.realpathSync('.');
  for (const part of segments) {
    dir = path.join(dir, part);
    const stat = fs.lstatSync(dir, { throwIfNoEntry: false });
    if (!stat) {
      if (create) fs.mkdirSync(dir);
      else throw new Error('目录不存在 ' + dir);
    } else {
      check(!stat.isSymbolicLink() && stat.isDirectory(), '拒绝链接或非目录 ' + dir);
    }
  }
  return dir;
}

function readUtf8Regular(dir, file) {
  const full = path.join(dir, file);
  const stat = fs.lstatSync(full, { throwIfNoEntry: false });
  check(stat && !stat.isSymbolicLink() && stat.isFile(), '缺少普通文件 ' + file);
  return normalizeText(new TextDecoder('utf-8', { fatal: true }).decode(fs.readFileSync(full)));
}

function parseTopicDoc(text, expectedTopic) {
  const { fields } = parseFrontmatter(text, 'topic.md', topicKeys);
  const topic = getString(fields, 'topic', 'topic.md');
  check(topic === expectedTopic, `topic.md 字段 topic（${topic}）与目录名（${expectedTopic}）不符`);
  const coordinator = getString(fields, 'coordinator', 'topic.md');
  const channel = getString(fields, 'channel', 'topic.md');
  const status = getString(fields, 'status', 'topic.md');
  check(topicStatuses.has(status), `topic.md status 必须为 active 或 closed，收到：${status}`);
  const team = getString(fields, 'team', 'topic.md', false);
  if (team !== undefined) validSegment(team, '团队名');
  const originRef = getString(fields, 'origin_ref', 'topic.md', false);
  const autonomy = getString(fields, 'autonomy', 'topic.md', false);
  if (autonomy !== undefined) check(autonomies.has(autonomy), `topic.md autonomy 必须为 manual / supervised / auto，收到：${autonomy}`);
  const retryBudget = getPositiveInt(fields, 'retry_budget', 'topic.md', false);
  return { topic, coordinator, channel, status, team, origin_ref: originRef, autonomy, retry_budget: retryBudget };
}

function parseTaskDoc(text, file, expectedTopic) {
  const { fields } = parseFrontmatter(text, file, taskKeys);
  const topic = getString(fields, 'topic', file);
  check(topic === expectedTopic, `${file} 身份不符 topic`);
  const dispatchId = getString(fields, 'dispatch_id', file);
  check(idPattern.test(dispatchId), `${file} dispatch_id 格式无效：${dispatchId}`);
  const taskId = getString(fields, 'task_id', file);
  const role = getString(fields, 'role', file);
  const sessionId = getString(fields, 'session_id', file);
  const baseline = getString(fields, 'baseline', file);
  const workspace = getString(fields, 'workspace', file);
  const mode = getString(fields, 'mode', file);
  check(modes.has(mode), `${file} mode 必须为 write 或 read-only，收到：${mode}`);
  const predecessor = getString(fields, 'predecessor', file, false);
  if (predecessor !== undefined) check(idPattern.test(predecessor), `${file} predecessor 编号无效：${predecessor}`);
  return { topic, dispatch_id: dispatchId, task_id: taskId, role, session_id: sessionId, baseline, workspace, mode, predecessor };
}

function parseReportDoc(text, file, expected) {
  const { fields } = parseFrontmatter(text, file, reportKeys);
  for (const key of ['topic', 'dispatch_id', 'task_id', 'session_id', 'baseline']) {
    const val = getString(fields, key, file);
    check(val === expected[key], `${file} 身份或版本不符 ${key}`);
  }
  const result = getString(fields, 'result', file);
  check(results.has(result), `${file} 未知执行结论：${result}`);
  const blocking = getBool(fields, 'blocking', file);
  if (result === 'BLOCKED' || result === 'NEEDS_CONTEXT') {
    check(blocking !== false, `${file} 结论为 ${result} 时不可设为 blocking: false`);
  }
  const effectiveBlocking = (result === 'BLOCKED' || result === 'NEEDS_CONTEXT')
    ? true
    : (result === 'DONE_WITH_CONCERNS' ? (blocking ?? true) : (blocking === true));
  return { result, blocking, effectiveBlocking };
}

function parseManifest(text) {
  const trimmed = text.replace(/\n$/, '');
  const [first, ...lines] = trimmed.split('\n');
  check(first === header, '清单表头与模板不符');
  return lines.map((line, index) => {
    const cells = line.split('\t');
    check(cells.length === 7 && cells.every(v => v && v.trim() === v && !/[\x00-\x1f〈〉]/.test(v)), `清单行无效：第 ${index + 2} 行`);
    const [dispatch_id, task_id, role, session_id, status, result, predecessor] = cells;
    return { dispatch_id, task_id, role, session_id, status, result, predecessor };
  });
}

function serializeManifest(rows) {
  return [header, ...rows.map(r => [r.dispatch_id, r.task_id, r.role, r.session_id, r.status, r.result, r.predecessor].join('\t'))].join('\n') + '\n';
}

function writeManifestAtomic(dir, rows) {
  const temp = path.join(dir, `.manifest.${process.pid}.${crypto.randomUUID().slice(0, 8)}.tmp`);
  try {
    fs.writeFileSync(temp, serializeManifest(rows), { flag: 'wx' });
    fs.renameSync(temp, path.join(dir, 'manifest.tsv'));
  } catch (error) {
    try { fs.rmSync(temp, { force: true }); } catch { /* ignore cleanup failure */ }
    throw error;
  }
}

function validateRows(name, dir, rows, overrides = new Map()) {
  const diskNames = new Set(fs.readdirSync(dir));
  const byId = new Map();
  const liveSessions = new Map();
  const liveTasks = new Map();
  const liveWriteWorkspaces = new Map();
  const registered = new Set();
  const records = [];
  let previous = 0n;

  for (const row of rows) {
    const { dispatch_id: id, task_id: task, role, session_id: session, status, result, predecessor } = row;
    check(idPattern.test(id) && BigInt(id) > previous, `编号应递增且不重复：${id}`);
    previous = BigInt(id);
    check(statuses.has(status), `未知派遣状态：${status}`);
    if (session.startsWith('ephemeral:')) {
      check(session === 'ephemeral:' + id, `一次性会话不可跨编号复用，须使用 ephemeral:${id}（收到 ${session}）`);
    }
    if (predecessor !== '-') {
      check(idPattern.test(predecessor) && byId.has(predecessor), `前驱编号不存在或大于当前编号：${id} -> ${predecessor}`);
      const prevRow = byId.get(predecessor);
      check(terminalStatuses.has(prevRow.status), `前驱尝试尚未终结，禁止并发接替：${predecessor}（${prevRow.status}）-> ${id}`);
    }

    const taskFile = 'task' + id + '.md';
    const reportFile = 'report' + id + '.md';
    registered.add(taskFile);
    registered.add(reportFile);

    const taskText = overrides.has(taskFile) ? overrides.get(taskFile) : readUtf8Regular(dir, taskFile);
    const taskDoc = parseTaskDoc(taskText, taskFile, name);
    check(taskDoc.dispatch_id === id && taskDoc.task_id === task && taskDoc.role === role && taskDoc.session_id === session,
      `${taskFile} 与 manifest.tsv 身份不符`);
    check((taskDoc.predecessor ?? '-') === predecessor, `${taskFile} 与 manifest.tsv 前驱编号不符`);

    if (activeStatuses.has(status)) {
      check(!liveSessions.has(session), `重复在途派遣 ${liveSessions.get(session)} / ${id} session:${session}`);
      liveSessions.set(session, id);
      check(!liveTasks.has(task), `重复在途派遣 ${liveTasks.get(task)} / ${id} task:${task}`);
      liveTasks.set(task, id);
      if (taskDoc.mode === 'write') {
        const normWs = normalizeWorkspace(taskDoc.workspace);
        check(!liveWriteWorkspaces.has(normWs), `重复写入同一工作区 ${liveWriteWorkspaces.get(normWs)} / ${id} workspace:${taskDoc.workspace}`);
        liveWriteWorkspaces.set(normWs, id);
      }
    } else if (status === 'reported') {
      check(!liveTasks.has(task), `重复在途或待核验派遣 ${liveTasks.get(task)} / ${id} task:${task}`);
      liveTasks.set(task, id);
    }

    const hasReport = overrides.has(reportFile) || diskNames.has(reportFile);
    let reportDoc = null;
    if (['reported', 'accepted', 'rejected'].includes(status) || hasReport) {
      const reportText = overrides.has(reportFile) ? overrides.get(reportFile) : readUtf8Regular(dir, reportFile);
      reportDoc = parseReportDoc(reportText, reportFile, {
        topic: name, dispatch_id: id, task_id: task, session_id: session, baseline: taskDoc.baseline,
      });
      if (['reported', 'accepted', 'rejected'].includes(status)) {
        check(result === reportDoc.result, `manifest.tsv 第 ${id} 行 result（${result}）与 ${reportFile}（${reportDoc.result}）不符`);
      } else {
        check(result === '-' || result === reportDoc.result, `manifest.tsv 第 ${id} 行 result（${result}）与 ${reportFile}（${reportDoc.result}）不符`);
      }
      if (status === 'accepted') {
        check(reportDoc.result === 'DONE' || reportDoc.result === 'DONE_WITH_CONCERNS', `${reportFile} 结论为 ${reportDoc.result}，不可标记 accepted`);
      }
    } else {
      check(result === '-', `未交回报告时 manifest.tsv 第 ${id} 行 result 必须为 -`);
    }

    byId.set(id, row);
    records.push({ row, task: taskDoc, report: reportDoc });
  }

  for (const file of diskNames) {
    if (/^(task|report)\d+\.md$/i.test(file)) check(registered.has(file), '未登记文件 ' + file);
  }
  return records;
}

function inspectTopic(name) {
  validSegment(name, '主题目录名');
  const dir = safeDir(['.agents', 'skills-hub', 'agents', 'dispatch', name], false);
  const topicDoc = parseTopicDoc(readUtf8Regular(dir, 'topic.md'), name);
  const rows = parseManifest(readUtf8Regular(dir, 'manifest.tsv'));
  const records = validateRows(name, dir, rows);
  return { dir, topic: topicDoc, rows, records };
}

function nextDispatchId(rows) {
  if (!rows.length) return '01';
  const next = BigInt(rows.at(-1).dispatch_id) + 1n;
  return next < 10n ? '0' + String(next) : String(next);
}

function readTeamLimits(teamName) {
  if (!teamName) return { team: null, max_agents: null, autonomy: null, retry_budget: null, note: '未指定团队' };
  validSegment(teamName, '团队名');
  let dir;
  try { dir = safeDir(['.agents', 'skills-hub', 'agents', 'team'], false); }
  catch { return { team: teamName, max_agents: null, autonomy: null, retry_budget: null, note: '团队目录不存在，未核实上限' }; }
  const full = path.join(dir, teamName + '.md');
  const stat = fs.lstatSync(full, { throwIfNoEntry: false });
  if (!stat) return { team: teamName, max_agents: null, autonomy: null, retry_budget: null, note: `未找到团队文件 ${teamName}.md，未核实上限` };
  check(!stat.isSymbolicLink() && stat.isFile(), `拒绝链接或非普通团队文件：${teamName}.md`);
  const text = normalizeText(new TextDecoder('utf-8', { fatal: true }).decode(fs.readFileSync(full)));
  const { fields } = parseFrontmatter(text, teamName + '.md', teamKeys);
  const declared = getString(fields, 'team', teamName + '.md');
  check(declared === teamName, `团队文件 ${teamName}.md 的 team 字段不符`);
  return {
    team: teamName,
    max_agents: getPositiveInt(fields, 'max_agents', teamName + '.md', true),
    autonomy: getString(fields, 'autonomy', teamName + '.md', false) ?? 'supervised',
    retry_budget: getPositiveInt(fields, 'retry_budget', teamName + '.md', false) ?? 2,
    note: null,
  };
}

function scanSiblingActiveTopics(currentTopic) {
  const parent = safeDir(['.agents', 'skills-hub', 'agents', 'dispatch'], false);
  const siblings = [];
  for (const entry of fs.readdirSync(parent, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
    if (entry.name === currentTopic || entry.isSymbolicLink() || !entry.isDirectory()) continue;
    const subDir = path.join(parent, entry.name);
    const topicFile = path.join(subDir, 'topic.md');
    const manifestFile = path.join(subDir, 'manifest.tsv');
    const tStat = fs.lstatSync(topicFile, { throwIfNoEntry: false });
    const mStat = fs.lstatSync(manifestFile, { throwIfNoEntry: false });
    if (!tStat?.isFile() || tStat.isSymbolicLink() || !mStat?.isFile() || mStat.isSymbolicLink()) continue;
    try {
      const topicDoc = parseTopicDoc(readUtf8Regular(subDir, 'topic.md'), entry.name);
      if (topicDoc.status !== 'active') continue;
      const rows = parseManifest(readUtf8Regular(subDir, 'manifest.tsv'));
      const sessions = [...new Set(rows.filter(r => activeStatuses.has(r.status)).map(r => r.session_id))];
      siblings.push({ topic: entry.name, coordinator: topicDoc.coordinator, active_sessions: sessions });
    } catch {
      siblings.push({ topic: entry.name, coordinator: null, active_sessions: [], warning: '无法解析该同级主题，请单独执行 check 核对' });
    }
  }
  return siblings;
}

function buildStatus(name, teamOverride) {
  const { topic, records } = inspectTopic(name);
  const teamInfo = readTeamLimits(teamOverride ?? topic.team);
  const autonomy = topic.autonomy ?? teamInfo.autonomy ?? 'supervised';
  const retryBudget = topic.retry_budget ?? teamInfo.retry_budget ?? 2;

  const active = records.filter(r => activeStatuses.has(r.row.status));
  const reported = records.filter(r => r.row.status === 'reported');
  const activeSessions = [...new Set(active.map(r => r.row.session_id))];
  const siblings = scanSiblingActiveTopics(name);

  const allOccupied = new Set([topic.coordinator, ...activeSessions]);
  for (const sib of siblings) {
    if (sib.coordinator) allOccupied.add(sib.coordinator);
    for (const s of sib.active_sessions) allOccupied.add(s);
  }

  // 按 task_id 统计开放阻断门禁与连续失败/阻断熔断计数
  const byTask = new Map();
  for (const rec of records) {
    if (!byTask.has(rec.row.task_id)) byTask.set(rec.row.task_id, []);
    byTask.get(rec.row.task_id).push(rec);
  }

  const openBlockingGates = [];
  const circuitBreakerWarnings = [];
  for (const [taskId, list] of byTask.entries()) {
    let consecutiveFailures = 0;
    let latestBlocking = null;
    for (const rec of list) {
      if (rec.row.status === 'cancelled' || activeStatuses.has(rec.row.status)) continue;
      if (rec.row.status === 'rejected') {
        consecutiveFailures += 1;
        latestBlocking = { task_id: taskId, latest_dispatch_id: rec.row.dispatch_id, status: rec.row.status, result: rec.row.result };
      } else if (rec.row.status === 'reported' || rec.row.status === 'accepted') {
        if (rec.report?.effectiveBlocking) {
          consecutiveFailures += 1;
          latestBlocking = { task_id: taskId, latest_dispatch_id: rec.row.dispatch_id, status: rec.row.status, result: rec.row.result };
        } else if (rec.row.status === 'accepted') {
          consecutiveFailures = 0;
          latestBlocking = null;
        }
      }
    }
    if (latestBlocking) {
      openBlockingGates.push({ ...latestBlocking, consecutive_blocks: consecutiveFailures });
    }
    if (consecutiveFailures >= retryBudget) {
      circuitBreakerWarnings.push({ task_id: taskId, consecutive_failures: consecutiveFailures, retry_budget: retryBudget, latest_dispatch_id: latestBlocking?.latest_dispatch_id ?? list.at(-1).row.dispatch_id });
    }
  }

  return {
    topic: topic.topic,
    status: topic.status,
    coordinator: topic.coordinator,
    channel: topic.channel,
    origin_ref: topic.origin_ref ?? null,
    autonomy,
    retry_budget: retryBudget,
    team: teamInfo.team,
    max_agents: teamInfo.max_agents,
    team_note: teamInfo.note,
    total_dispatches: records.length,
    latest_baseline: records.at(-1)?.task.baseline ?? null,
    active_sessions: activeSessions,
    active_dispatches: active.map(r => ({
      dispatch_id: r.row.dispatch_id, task_id: r.row.task_id, role: r.row.role,
      session_id: r.row.session_id, status: r.row.status, mode: r.task.mode, workspace: r.task.workspace,
    })),
    reported_dispatches: reported.map(r => ({
      dispatch_id: r.row.dispatch_id, task_id: r.row.task_id, role: r.row.role,
      session_id: r.row.session_id, result: r.row.result, blocking: r.report.effectiveBlocking,
    })),
    sibling_active_topics: siblings,
    total_occupied_incl_coordinator: allOccupied.size,
    available_slots: teamInfo.max_agents === null ? null : Math.max(0, teamInfo.max_agents - allOccupied.size),
    open_blocking_gates: openBlockingGates,
    circuit_breaker_warnings: circuitBreakerWarnings,
  };
}

function formatStatus(summary) {
  const lines = [];
  lines.push(`Topic: ${summary.topic} (status: ${summary.status}, autonomy: ${summary.autonomy}, channel: ${summary.channel})`);
  lines.push(`Team:  ${summary.team ?? '(未选队)'}${summary.max_agents !== null ? ` (max_agents: ${summary.max_agents}, retry_budget: ${summary.retry_budget})` : ` (retry_budget: ${summary.retry_budget}${summary.team_note ? '; ' + summary.team_note : ''})`}`);
  lines.push(`Baseline: ${summary.latest_baseline ?? '(尚无派遣)'}  |  Dispatches: ${summary.total_dispatches}`);
  const capLabel = summary.max_agents !== null ? `${summary.total_occupied_incl_coordinator} / ${summary.max_agents}` : `${summary.total_occupied_incl_coordinator} / unknown`;
  lines.push(`Occupied sessions (incl. coordinator): ${capLabel}${summary.available_slots !== null ? `  |  Available slots: ${summary.available_slots}` : ''}`);
  lines.push(`  - ${summary.coordinator} [coordinator]`);
  for (const d of summary.active_dispatches) {
    lines.push(`  - ${d.session_id} [${d.status}] task=${d.task_id} role=${d.role} (${d.mode}: ${d.workspace})`);
  }
  if (summary.sibling_active_topics.length) {
    lines.push(`Sibling active topics (${summary.sibling_active_topics.length}):`);
    for (const sib of summary.sibling_active_topics) {
      lines.push(`  - ${sib.topic}: active_sessions=${sib.active_sessions.length ? sib.active_sessions.join(', ') : '(none)'}${sib.warning ? ' [' + sib.warning + ']' : ''}`);
    }
  }
  if (summary.reported_dispatches.length) {
    lines.push(`Pending audit (${summary.reported_dispatches.length}):`);
    for (const r of summary.reported_dispatches) {
      lines.push(`  - #${r.dispatch_id} task=${r.task_id} result=${r.result} blocking=${r.blocking}`);
    }
  }
  if (summary.open_blocking_gates.length) {
    lines.push(`Open blocking gates (${summary.open_blocking_gates.length}):`);
    for (const g of summary.open_blocking_gates) {
      lines.push(`  - ${g.task_id} latest=#${g.latest_dispatch_id} (${g.status}/${g.result}, consecutive=${g.consecutive_blocks}/${summary.retry_budget})`);
    }
  } else {
    lines.push('Open blocking gates (0): none');
  }
  if (summary.circuit_breaker_warnings.length) {
    lines.push(`Circuit-breaker warnings (${summary.circuit_breaker_warnings.length}):`);
    for (const w of summary.circuit_breaker_warnings) {
      lines.push(`  ! ${w.task_id} consecutive_failures=${w.consecutive_failures} >= retry_budget(${w.retry_budget}) — 停止扇出，请查根因或升级用户`);
    }
  } else {
    lines.push('Circuit-breaker warnings (0): none');
  }
  return lines.join('\n') + '\n';
}

function initTopic(name) {
  validSegment(name, '主题目录名');
  const text = normalizeText(new TextDecoder('utf-8', { fatal: true }).decode(fs.readFileSync(0))).trimEnd() + '\n';
  parseTopicDoc(text, name);
  const dispatchRoot = safeDir(['.agents', 'skills-hub', 'agents', 'dispatch'], true);
  const target = path.join(dispatchRoot, name);
  const folded = s => s.normalize('NFC').toLowerCase();
  for (const other of fs.readdirSync(dispatchRoot)) {
    check(folded(other) !== folded(name), `主题目录已存在或重名：${other}`);
  }
  fs.mkdirSync(target);
  try {
    fs.writeFileSync(path.join(target, 'topic.md'), text, { flag: 'wx' });
    fs.writeFileSync(path.join(target, 'manifest.tsv'), header + '\n', { flag: 'wx' });
  } catch (error) {
    try { fs.rmSync(target, { recursive: true, force: true }); } catch { /* ignore */ }
    throw error;
  }
  console.log(`已初始化派遣主题 ${target}`);
}

function prepareTask(name) {
  const { dir, topic, rows } = inspectTopic(name);
  check(topic.status === 'active', `主题 ${name} 已关闭（status: closed），不可新增派遣，请新建主题目录`);
  const text = normalizeText(new TextDecoder('utf-8', { fatal: true }).decode(fs.readFileSync(0))).trimEnd() + '\n';
  const expectedId = nextDispatchId(rows);
  const taskFile = `task${expectedId}.md`;
  const taskDoc = parseTaskDoc(text, taskFile, name);
  check(taskDoc.dispatch_id === expectedId, `dispatch_id 必须为下一递增编号 ${expectedId}（收到 ${taskDoc.dispatch_id}）`);
  const nextRow = {
    dispatch_id: taskDoc.dispatch_id,
    task_id: taskDoc.task_id,
    role: taskDoc.role,
    session_id: taskDoc.session_id,
    status: 'prepared',
    result: '-',
    predecessor: taskDoc.predecessor ?? '-',
  };
  const nextRows = [...rows, nextRow];
  validateRows(name, dir, nextRows, new Map([[taskFile, text]]));
  const taskPath = path.join(dir, taskFile);
  fs.writeFileSync(taskPath, text, { flag: 'wx' });
  try {
    writeManifestAtomic(dir, nextRows);
  } catch (error) {
    try { fs.unlinkSync(taskPath); } catch { /* ignore */ }
    throw error;
  }
  console.log(`已准备派遣 #${expectedId} (${taskDoc.task_id}) → ${taskPath}`);
}

function transitionStatus(name, id, nextStatus) {
  check(idPattern.test(id), `无效编号：${id}`);
  check(statuses.has(nextStatus), `未知派遣状态：${nextStatus}`);
  const { dir, rows } = inspectTopic(name);
  const index = rows.findIndex(r => r.dispatch_id === id);
  check(index >= 0, `清单中不存在编号：${id}`);
  const current = rows[index];
  check(!terminalStatuses.has(current.status), `终态 ${current.status} 不可迁移为 ${nextStatus}，请另开新编号`);
  check(!(current.status === 'running' && nextStatus === 'prepared'), '不可从 running 回退为 prepared');
  check(!(current.status === 'reported' && activeStatuses.has(nextStatus)), `不可从 reported 回退为 ${nextStatus}`);

  const reportFile = `report${id}.md`;
  const hasReport = fs.lstatSync(path.join(dir, reportFile), { throwIfNoEntry: false })?.isFile() ?? false;
  let nextResult = '-';
  if (['reported', 'accepted', 'rejected'].includes(nextStatus) || hasReport) {
    const taskDoc = parseTaskDoc(readUtf8Regular(dir, `task${id}.md`), `task${id}.md`, name);
    const reportDoc = parseReportDoc(readUtf8Regular(dir, reportFile), reportFile, {
      topic: name, dispatch_id: id, task_id: current.task_id, session_id: current.session_id, baseline: taskDoc.baseline,
    });
    nextResult = reportDoc.result;
  }
  const nextRows = rows.map((r, i) => i === index ? { ...r, status: nextStatus, result: nextResult } : r);
  validateRows(name, dir, nextRows);
  writeManifestAtomic(dir, nextRows);
  console.log(`已更新 #${id} 状态：${current.status} → ${nextStatus}（result: ${nextResult}）`);
}

function run(argv) {
  const [cmd, ...rest] = argv;
  if (cmd === 'check') {
    check(rest.length === 1, '用法为 dispatch.mjs check <主题名>');
    const { rows } = inspectTopic(rest[0]);
    console.log(`派遣记录结构检查通过，共 ${rows.length} 次派遣。实际会话、授权及成果需另行核实。`);
    return;
  }
  if (cmd === 'next-id') {
    check(rest.length === 1, '用法为 dispatch.mjs next-id <主题名>');
    const { rows } = inspectTopic(rest[0]);
    console.log(nextDispatchId(rows));
    return;
  }
  if (cmd === 'status') {
    let topicName = null;
    let teamName = undefined;
    let asJson = false;
    for (let i = 0; i < rest.length; i += 1) {
      const arg = rest[i];
      if (arg === '--json') asJson = true;
      else if (arg === '--team') { check(i + 1 < rest.length, '--team 需要团队名'); teamName = rest[++i]; }
      else if (!arg.startsWith('-') && !topicName) topicName = arg;
      else throw new Error('用法为 dispatch.mjs status <主题名> [--team <团队名>] [--json]');
    }
    check(topicName, '用法为 dispatch.mjs status <主题名> [--team <团队名>] [--json]');
    const summary = buildStatus(topicName, teamName);
    process.stdout.write(asJson ? JSON.stringify(summary, null, 2) + '\n' : formatStatus(summary));
    return;
  }
  if (cmd === 'init') {
    check(rest.length === 1, '用法为 dispatch.mjs init <主题名>（从 stdin 读取 topic.md）');
    return initTopic(rest[0]);
  }
  if (cmd === 'prepare') {
    check(rest.length === 1, '用法为 dispatch.mjs prepare <主题名>（从 stdin 读取 taskNN.md）');
    return prepareTask(rest[0]);
  }
  if (cmd === 'transition') {
    check(rest.length === 3, '用法为 dispatch.mjs transition <主题名> <编号> <状态>');
    return transitionStatus(rest[0], rest[1], rest[2]);
  }
  throw new Error('用法为 dispatch.mjs check|status|next-id|init|prepare|transition ...');
}

try {
  run(process.argv.slice(2));
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
