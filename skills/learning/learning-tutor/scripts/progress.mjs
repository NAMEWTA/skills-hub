// 只回放文档中明确标注的证据。段落中的题目、代码和示范不参与判定。
const kinds = ['计划', '诊断', '课堂', '练习', '追问', '复习', '复盘', '调整', '评估', '结业'];
const initial = ['陌生', '听过', '跟做', '借助'];
const independent = ['独立', '回忆', '迁移', '讲授'];
const intervals = [1, 3, 7, 14, 30, 60];

export function dateValid(value) {
  return /^\d{4}-\d{2}-\d{2}$/.test(value) && Number.isFinite(Date.parse(value)) &&
    new Date(value).toISOString().slice(0, 10) === value;
}

function nextDate(date, days) {
  const time = new Date(date);
  time.setUTCDate(time.getUTCDate() + days);
  return time.toISOString().slice(0, 10);
}

export function parse(text) {
  const [titleLine, ...lines] = text.trim().split(/\r?\n/);
  const title = /^# (.+)/.exec(titleLine)?.[1].trim();
  const body = lines.indexOf('## 正文');
  if (!title || body < 0 || !lines.slice(body + 1).join('').trim()) throw Error('需要一级标题、## 正文及实际内容');
  const fields = new Map();
  const entries = [];
  for (const line of lines.slice(0, body).filter(s => s.trim())) {
    const match = /^- (类型|阶段|下一步|能力|表现|复习|综合)：(.+)$/.exec(line.trim());
    if (!match || !match[2].trim()) throw Error('无效记录行 ' + line);
    const [, key, raw] = match;
    const value = raw.trim();
    if (['能力', '表现', '复习'].includes(key)) {
      const parts = value.split('|').map(s => s.trim());
      if (parts.length !== (key === '表现' ? 3 : 2) || parts.some(s => !s)) throw Error('字段缺失或多出竖线 ' + line);
      entries.push([key, ...parts]);
    } else {
      if (fields.has(key)) throw Error('重复字段 ' + key);
      fields.set(key, value);
    }
  }
  const [kind, stage, next, final] = ['类型', '阶段', '下一步', '综合'].map(k => fields.get(k));
  if (!kinds.includes(kind) || !stage || !next) throw Error('需要有效类型、阶段和下一步');
  if (Boolean(final) !== (kind === '结业')) throw Error('仅结业需要综合任务证据');
  return { title, kind, stage, next, entries, final };
}

function observe(item, type, date) {
  if (independent.includes(type)) {
    item.checks++;
    item.recall ||= type === '回忆' && date > item.lastDay;
    item.transfer ||= type === '迁移';
    item.teach ||= type === '讲授';
    if (item.checks >= 2 && item.recall) item.level = item.transfer && item.teach ? 5 : 4;
  } else if (initial.includes(type) || type === '失误') {
    // 对同一标准需要帮助或复习失败，重新收集独立证据。
    if (type !== '失误') item.level = initial.indexOf(type);
    else if (item.level > 3) item.level = 3;
    Object.assign(item, { checks: 0, recall: false, transfer: false, teach: false });
  } else throw Error('未知表现 ' + type);
  item.lastDay = date;
  item.due = nextDate(date, intervals[Math.min(Math.max(0, item.checks - 1), intervals.length - 1)]);
}

export function replay(records) {
  const skills = new Map();
  let passed = false;
  let previous = '';
  for (const [index, row] of records.entries()) {
    const { kind, entries, date, file } = row;
    if ((index === 0) !== (kind === '计划')) throw Error('必须以唯一的计划开课');
    if (!dateValid(date) || date < previous) throw Error('请核对本地日期和记录顺序 ' + file);
    previous = date;
    const tested = new Set();
    const seen = new Set();
    const ready = skills.size && [...skills.values()].every(s => s.level >= s.target);
    // 显式安排始终覆盖自动日期，与元数据在文档中的书写顺序无关。
    const rank = { 能力: 0, 表现: 1, 复习: 2 };
    for (const [key, name, value, reason] of entries.slice().sort((a, b) => rank[a[0]] - rank[b[0]])) {
      const tag = key + ':' + name;
      if (seen.has(tag)) throw Error('同一记录中重复 ' + tag);
      seen.add(tag);
      const item = skills.get(name);
      if (key === '能力') {
        if (!['计划', '调整'].includes(kind) || !/^[45]$/.test(value)) throw Error('仅计划或调整可定义能力，目标为 4 或 5');
        skills.set(name, { ...(item || { checks: 0 }), target: Number(value) });
        passed = false;
      } else if (!item) throw Error('未定义能力 ' + name);
      else if (key === '表现') {
        if (kind === '计划') throw Error('计划不能预填表现');
        observe(item, value, date);
        Object.assign(item, { evidence: reason, type: value, file });
        if (independent.includes(value)) tested.add(name);
        if (!(item.level >= item.target)) passed = false;
      } else {
        if (!dateValid(value) || value < date) throw Error('无效复习日期 ' + value);
        item.due = value;
      }
    }
    if (!skills.size) throw Error('请先定义至少一项能力');
    if (kind === '结业') {
      if (!ready || tested.size !== skills.size) throw Error('结业前须已逐项达标，本次还须每项独立通过并有综合任务证据');
      passed = true;
    }
  }
  return { skills, passed };
}

const escape = text => String(text).replace(/[&<>|[\]\\*_\x60]/gu, c => '&#' + c.codePointAt(0) + ';');
const link = (name, file) => '[' + escape(name) + '](./' + file + ')';

export function summarize(id, records, today) {
  const { skills, passed } = replay(records);
  const last = records.at(-1);
  const title = records[0].title;
  const ordered = [...skills].sort((a, b) => (a[1].due || '9999').localeCompare(b[1].due || '9999', 'en'));
  const due = ordered.filter(([, s]) => s.due <= today).map(([name]) => name);
  const count = ordered.filter(([, s]) => s.level >= s.target).length;
  const state = passed ? '综合评估已通过' : count === skills.size ? '待综合评估' : '学习中';
  const summary = state + ' · 达标 ' + count + '/' + skills.size + ' · ' + escape(last.stage);
  const recent = records.slice().reverse();
  const adjustments = recent.filter(r => ['调整', '复盘', '评估', '结业'].includes(r.kind));
  const difficulties = recent.flatMap(r => r.entries
    .filter(([key, , type]) => key === '表现' && ['失误', '借助', '跟做'].includes(type))
    .map(([, name, type, reason]) => '- ' + r.date + ' · ' + link(name + ' · ' + type, r.file) + ' · ' + escape(reason)));
  const overview = [
    '# ' + escape(title), '', summary + ' · 记录数 ' + records.length, '',
    [link('原始计划', records[0].file), link('最近记录', last.file),
      ...(adjustments.length ? [link('最近调整或总结', adjustments[0].file)] : [])].join(' · '), '',
    '下一步：' + escape(last.next), '', '## 能力与复习', '',
    '| 能力 | 等级 / 目标 | 下次复习 | 最近表现与证据 |',
    '| --- | --- | --- | --- |',
    ...ordered.map(([name, item]) => '| ' + [escape(name), (item.level ?? '未定') + ' / ' + item.target,
      item.due || '待诊断', item.file ? link(item.type, item.file) + ' · ' + escape(item.evidence) : '待作答'].join(' | ') + ' |'),
    '',
  ].join('\n');
  const content = [
    overview,
    ...(difficulties.length ? ['## 错题与提示记录', '', ...difficulties, ''] : []),
    '## 历次文档', '',
    ...recent.map(r => '- ' + r.date + ' · ' + r.kind + ' · ' + link(r.title, r.file)), '',
  ].join('\n');
  return { content, overview, due, line: '- ' + link(title, id + '/AGENTS.md') + ' · ' + summary + ' · ' + last.date };
}
