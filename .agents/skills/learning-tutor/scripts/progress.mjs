// 只回放文档中明确标注的证据。段落中的题目、代码和示范不参与判定。
const kinds = ['背景', '问答', '计划', '诊断', '课堂', '练习', '追问', '复习', '复盘', '调整', '评估', '结业'];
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

export function parse(text, { legacy = false } = {}) {
  const [titleLine, ...lines] = text.trim().split(/\r?\n/);
  const title = /^# (.+)/.exec(titleLine)?.[1].trim();
  const body = lines.indexOf('## 正文');
  if (!title || body < 0 || !lines.slice(body + 1).join('').trim()) throw Error('需要一级标题、## 正文及实际内容');
  const fields = new Map();
  const entries = [];
  for (const line of lines.slice(0, body).filter(s => s.trim())) {
    const match = /^- (类型|知识点|问题|待答|作答|阶段|下一步|能力|表现|复习|综合)：(.+)$/.exec(line.trim());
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
  const [kind, stage, next, final, topic, question, pending, answer] =
    ['类型', '阶段', '下一步', '综合', '知识点', '问题', '待答', '作答'].map(k => fields.get(k));
  if (!kinds.includes(kind)) throw Error('需要有效类型');
  if ((kind === '问答' && !question) || ((question || pending) && !topic)) throw Error('问题需有知识点，问答需有原问题，待答需有知识点');
  if (['背景', '问答'].includes(kind) && (entries.length || answer)) throw Error('背景与问答只记讲解，不登记作答、能力、表现或复习');
  if (kind === '计划' && (answer || entries.some(([key]) => key === '表现'))) throw Error('计划不能预填作答或表现');
  if (!legacy && !answer && entries.some(([key]) => key === '表现')) throw Error('记表现前请附实际作答或作品依据');
  if (Boolean(final) !== (kind === '结业')) throw Error('仅结业需要综合任务证据');
  return { title, kind, stage, next, entries, final, topic, question, pending, answer };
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
  const waiting = new Map();
  const inquiry = records[0]?.kind === '背景';
  let passed = false;
  let planned = false;
  let previous = '';
  for (const [index, row] of records.entries()) {
    const { kind, entries, date, file } = row;
    if (index === 0 && !inquiry && kind !== '计划') throw Error('先保存学习背景或明确要求的计划');
    if (index > 0 && kind === '背景') throw Error('背景只在首次建立，变化用调整记录');
    if (kind === '计划') {
      if (planned) throw Error('已有计划，变更用调整记录');
      planned = true;
    }
    if (!dateValid(date) || date < previous) throw Error('请核对本地日期和记录顺序 ' + file);
    previous = date;
    if (row.pending === '已结束') {
      if (!waiting.delete(row.topic)) throw Error('该知识点没有待答题');
    } else if (row.pending) {
      waiting.set(row.topic, { text: row.pending, file });
    }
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
        const firstCheck = !item && ['诊断', '练习', '复习', '评估'].includes(kind) &&
          row.answer && entries.some(([k, n]) => k === '表现' && n === name);
        if ((!['计划', '调整'].includes(kind) && !firstCheck) || !/^[45]$/.test(value)) {
          throw Error('在计划、调整或首次实际作答时定义能力，目标为 4 或 5');
        }
        skills.set(name, { ...(item || { checks: 0 }), target: Number(value) });
        passed = false;
      } else if (!item) throw Error('未定义能力 ' + name);
      else if (key === '表现') {
        observe(item, value, date);
        Object.assign(item, { evidence: reason, type: value, file });
        if (independent.includes(value)) tested.add(name);
        if (!(item.level >= item.target)) passed = false;
      } else {
        if (!dateValid(value) || value < date) throw Error('无效复习日期 ' + value);
        item.due = value;
      }
    }
    if (kind === '计划' && !skills.size) throw Error('计划至少定义一项能力，只定方向请用背景');
    if (kind === '结业') {
      if (!ready || tested.size !== skills.size) throw Error('结业前须已逐项达标，本次还须每项独立通过并有综合任务证据');
      passed = true;
    }
  }
  return { skills, passed, waiting };
}

const escape = text => String(text).replace(/[&<>|[\]\\*_\x60]/gu, c => '&#' + c.codePointAt(0) + ';');
const link = (name, file) => '[' + escape(name) + '](./' + file + ')';

export function summarize(id, records, today) {
  const { skills, passed, waiting } = replay(records);
  const last = records.at(-1);
  const title = records[0].title;
  const ordered = [...skills].sort((a, b) => (a[1].due || '9999').localeCompare(b[1].due || '9999', 'en'));
  const due = ordered.filter(([, s]) => s.due <= today).map(([name]) => name);
  const count = ordered.filter(([, s]) => s.level >= s.target).length;
  const state = passed ? '综合评估已通过（仅限已验收能力）' : count === skills.size ? '待综合评估' : '学习中';
  const summary = [
    skills.size ? state + ' · 达标 ' + count + '/' + skills.size : '学习背景已保存 · 尚未检验',
    last.stage || last.topic || last.kind,
  ].map(escape).join(' · ');
  const recent = records.slice().reverse();
  const adjustments = recent.filter(r => ['调整', '复盘', '评估', '结业'].includes(r.kind));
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
    .map(([, name, type, reason]) => '- ' + r.date + ' · ' + link(name + ' · ' + type, r.file) + ' · ' + escape(reason)));
  const overview = [
    '# ' + escape(title), '', summary + ' · 记录数 ' + records.length, '',
    [first.kind === '背景' && link('学习背景', first.file), plan && link('原始计划', plan.file), link('最近记录', last.file),
      adjustments.length > 0 && link('最近调整或总结', adjustments[0].file)].filter(Boolean).join(' · '), '',
    ...(question ? ['最近提问：' + link(question.question, question.file), ''] : []),
    ...[...waiting].map(([topic, item]) => '- 待答 · ' + escape(topic) + ' · ' + link(item.text, item.file)),
    ...(waiting.size ? [''] : []),
    ...(last.next ? ['下一步：' + escape(last.next), ''] : []),
  ];
  if (skills.size) overview.push('## 能力与复习', '',
    '| 能力 | 等级 / 目标 | 下次复习 | 最近表现与证据 |',
    '| --- | --- | --- | --- |',
    ...ordered.map(([name, item]) => '| ' + [escape(name), (item.level ?? '未定') + ' / ' + item.target,
      item.due || '待诊断', item.file ? link(item.type, item.file) + ' · ' + escape(item.evidence) : '待作答'].join(' | ') + ' |'),
    '',
  );
  const intro = overview.join('\n');
  const content = [
    intro,
    ...(topics.size ? ['## 知识点回看', '', ...[...topics].flatMap(([name, lines]) => ['### ' + escape(name), '', ...lines, ''])] : []),
    ...(difficulties.length ? ['## 错题与提示记录', '', ...difficulties, ''] : []),
    '## 历次文档', '',
    ...recent.map(r => '- ' + r.date + ' · ' + r.kind + ' · ' + link(r.title, r.file)), '',
  ].join('\n');
  return { content, overview: intro, due, line: '- ' + link(title, id + '/AGENTS.md') + ' · ' + summary + ' · ' + last.date };
}
