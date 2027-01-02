// 标准模板的可选助手。只在 create 时写一个新文件，已有文件由用户或 Agent 定向编辑。
import fs from 'node:fs';
import path from 'node:path';

const commonHeader = '## 通用派遣规则';
const template = fs.readFileSync(new URL('../assets/team.md', import.meta.url), 'utf8').replaceAll('\r\n', '\n');
const common = template.slice(template.indexOf(commonHeader)).trimEnd();
const allowedKeys = new Set(['team', 'max_agents', 'autonomy', 'retry_budget']);
const autonomies = new Set(['manual', 'supervised', 'auto']);

function requireValue(condition, message) {
  if (!condition) throw new Error(message);
}

function normalize(text) {
  return text.replace(/^\uFEFF/, '').replaceAll('\r\n', '\n').trimEnd() + '\n';
}

function parseScalar(raw, key) {
  const trimmed = raw.trim();
  requireValue(trimmed.length > 0, `YAML 字段不能为空：${key}`);
  requireValue(!/[\x00-\x08\x0b\x0c\x0e-\x1f]/.test(trimmed), `YAML 字段含控制字符：${key}`);
  requireValue(!/^[&*]/.test(trimmed), `YAML 不支持锚点或别名：${key}`);
  requireValue(!/〈[^〉]*〉/.test(trimmed), `请替换 YAML 模板占位符：${key}`);
  if ((trimmed.startsWith('"') && trimmed.endsWith('"')) || (trimmed.startsWith("'") && trimmed.endsWith("'"))) {
    requireValue(trimmed.length >= 2, `YAML 引号无效：${key}`);
    const inner = trimmed.slice(1, -1);
    requireValue(inner.trim().length > 0, `YAML 字段不能为空：${key}`);
    return inner;
  }
  requireValue(!/^(?:null|~)$/i.test(trimmed), `可选字段无值请直接省略，禁止填写 null：${key}`);
  return trimmed;
}

function parseFrontmatter(text) {
  const match = /^---\n([\s\S]*?)\n---(?:\n|$)/.exec(text);
  requireValue(match, '缺少合法的 YAML frontmatter（文件须以 --- 开头并以 --- 结束）');
  const fields = new Map();
  for (const rawLine of match[1].split('\n')) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    requireValue(!/^\s/.test(rawLine), 'YAML frontmatter 仅支持顶层标量字段，不支持缩进嵌套');
    const kv = /^([a-z][a-z0-9_]*):(.*)$/.exec(rawLine);
    requireValue(kv, `YAML frontmatter 行无效：${rawLine}`);
    const [, key, rest] = kv;
    requireValue(allowedKeys.has(key), `YAML frontmatter 不允许未知字段：${key}`);
    requireValue(!fields.has(key), `YAML frontmatter 字段重复：${key}`);
    fields.set(key, parseScalar(rest, key));
  }
  return { fields, body: text.slice(match[0].length) };
}

function parseCount(count, cap, role) {
  if (count === '按需') return { min: 0, max: cap, flexible: true };
  const m = /^(?:(最多|至少)\s*)?(\d+)(?:\s*[-–至]\s*(\d+))?$/.exec(count);
  requireValue(m && !(m[1] && m[3]), '人数写法无效 ' + role);
  const min = m[1] === '最多' ? 0 : Number(m[2]);
  const max = Number(m[3] ?? m[2]);
  requireValue(Number.isSafeInteger(max) && min <= max && min <= cap, '人数范围无效或下限超过团队上限 ' + role);
  return { min, max, flexible: m[1] === '最多' };
}

function commonRuleDiff(actualBody) {
  const expectedLines = common.split('\n').slice(1).map(s => s.trim()).filter(Boolean);
  const actualLines = actualBody.split('\n').map(s => s.trim()).filter(Boolean);
  const missing = expectedLines.filter(line => !actualLines.includes(line));
  const extra = actualLines.filter(line => !expectedLines.includes(line));
  const parts = [];
  if (missing.length) parts.push('缺少条款：' + missing.map(s => s.slice(0, 28) + '…').join('；'));
  if (extra.length) parts.push('多余或改动条款：' + extra.map(s => s.slice(0, 28) + '…').join('；'));
  return parts.join(' | ');
}

function validate(text, expectedName) {
  const { fields, body } = parseFrontmatter(text);
  const declaredTeam = fields.get('team');
  requireValue(declaredTeam === expectedName, `YAML team（${declaredTeam ?? '缺失'}）必须与团队名（${expectedName}）一致`);
  const capRaw = fields.get('max_agents');
  requireValue(capRaw && /^[1-9]\d*$/.test(capRaw), 'YAML max_agents 必须是正整数');
  const cap = Number(capRaw);
  requireValue(Number.isSafeInteger(cap), 'YAML max_agents 超出安全整数范围');
  if (fields.has('autonomy')) {
    requireValue(autonomies.has(fields.get('autonomy')), `YAML autonomy 必须为 manual / supervised / auto，收到：${fields.get('autonomy')}`);
  }
  if (fields.has('retry_budget')) {
    requireValue(/^[1-9]\d*$/.test(fields.get('retry_budget')), 'YAML retry_budget 必须是正整数');
  }

  requireValue(/^# \S/m.test(body) && !/〈[^〉]*〉/.test(body), '填写团队名称并替换全部模板提示');
  const headings = [...body.matchAll(/^## (.+)$/gm)];
  const blocks = new Map();
  for (const [i, h] of headings.entries()) {
    const title = h[1].trim();
    requireValue(!blocks.has(title), '重复章节 ' + title);
    blocks.set(title, body.slice(h.index + h[0].length, headings[i + 1]?.index).trim());
  }
  for (const title of ['并行上限与角色人数', '派遣与自治边界', '交流与拓扑', '项目要求', '通用派遣规则']) {
    requireValue(blocks.get(title), '缺少内容 ' + title);
  }
  if (commonHeader + '\n\n' + blocks.get('通用派遣规则') !== common) {
    const detail = commonRuleDiff(blocks.get('通用派遣规则'));
    throw new Error('通用派遣规则与模板不一致，请核对原文' + (detail ? '（' + detail + '）' : ''));
  }

  const section = blocks.get('并行上限与角色人数');
  const limits = [...section.matchAll(/^最大并行 Agent 数为\s*([1-9]\d*)(?=[，。 \n]|$)/gm)];
  const proseCap = Number(limits[0]?.[1]);
  requireValue(limits.length === 1 && proseCap === cap, `正文首句“最大并行 Agent 数为 ${cap}”必须与 YAML max_agents 一致`);
  const rows = section.split('\n').map(s => s.trim()).filter(s => s.startsWith('|'));
  requireValue(rows.length >= 3 && rows[0].replace(/\s/g, '') === '|角色|并行人数|权限与隔离|职责|' &&
    /^\|(?:\s*:?-{3,}:?\s*\|){4}$/.test(rows[1]), '请按四列模板填写角色表（角色 | 并行人数 | 权限与隔离 | 职责）');
  const roles = new Set();
  let simultaneousMin = 0;
  let allMin = 0;
  for (const row of rows.slice(2)) {
    const cells = row.slice(1, -1).split('|').map(s => s.trim());
    requireValue(row.endsWith('|') && cells.length === 4 && cells.every(Boolean), '角色行缺项或列数不符 ' + row);
    const [role, count, isolation, duty] = cells;
    requireValue(!roles.has(role), '重复角色 ' + role);
    roles.add(role);
    const parsed = parseCount(count, cap, role);
    allMin += parsed.min;
    const desc = isolation + ' ' + duty;
    const alwaysRequired = /(?:全程|同时)(?:在场|必需|必须|启用)/.test(desc) && !/(?:错峰|分批|按需)/.test(desc);
    if (alwaysRequired) simultaneousMin += parsed.min;
  }
  requireValue(simultaneousMin <= cap, `同时必需角色最低人数之和（${simultaneousMin}）超过团队上限（${cap}）`);
  return { cap, allMin, simultaneousMin };
}

function teamPath(name, create) {
  requireValue(name && !/[<>:"/\\|?*\u0000-\u001f]/.test(name) && name.trim() === name &&
    !/^[.]|[.]$|\.md$/i.test(name) && !/^(?:con|prn|aux|nul|com[1-9¹²³]|lpt[1-9¹²³])(?:\s*\.|$)/i.test(name),
    '请使用不含路径和扩展名的有效团队名');
  let dir = fs.realpathSync('.');
  for (const segment of ['.agents', 'skills-hub', 'agents', 'team']) {
    dir = path.join(dir, segment);
    const entry = fs.lstatSync(dir, { throwIfNoEntry: false });
    if (!entry && create) fs.mkdirSync(dir);
    else if (entry) requireValue(entry.isDirectory() && !entry.isSymbolicLink(), '拒绝链接或非目录 ' + dir);
  }
  const file = name + '.md';
  if (fs.existsSync(dir)) {
    const folded = s => s.normalize('NFC').toLowerCase();
    for (const other of fs.readdirSync(dir)) {
      if (folded(other) === folded(file)) requireValue(!create && other === file, '已存在同名团队 ' + other);
    }
  }
  return path.join(dir, file);
}

function run([mode, name, ...extra]) {
  requireValue(['create', 'preview', 'check'].includes(mode) && !extra.length, '用法为 team.mjs preview|create|check <团队名>');
  const file = teamPath(name, false);
  if (mode === 'check') {
    requireValue(fs.lstatSync(file).isFile(), '只检查普通文件');
    const summary = validate(normalize(fs.readFileSync(file, 'utf8')), name);
    if (summary.allMin > summary.cap) {
      process.stderr.write(`提示：全部角色下限之和（${summary.allMin}）大于团队上限（${summary.cap}），不可同时全开，须错峰或按需启用。\n`);
    }
    console.log('标准结构检查通过 ' + file);
    return;
  }
  let text = normalize(new TextDecoder('utf-8', { fatal: true }).decode(fs.readFileSync(0)));
  // 允许只给组织要求。缺省不选择具体通道，显式写出的空段仍由结构检查报告。
  if (!/^## 派遣与自治边界\s*$/m.test(text)) {
    text = text.replace(/^## (交流与拓扑|项目要求)\s*$/m, '## 派遣与自治边界\n\n执行时按当地约定确认。自治档位仅在用户已授权范围内生效。\n\n$&');
  }
  if (!/^## 交流与拓扑\s*$/m.test(text)) {
    text = text.replace(/^## 项目要求\s*$/m, '## 交流与拓扑\n\n执行时单独确认消息拓扑与回执要求。\n\n$&');
  }
  if (!/^## 通用派遣规则\s*$/m.test(text)) text += '\n' + common + '\n';
  const summary = validate(text, name);
  if (summary.allMin > summary.cap) {
    process.stderr.write(`提示：全部角色下限之和（${summary.allMin}）大于团队上限（${summary.cap}），不可同时全开，须错峰或按需启用。\n`);
  }
  if (mode === 'preview') return process.stdout.write(text);
  fs.writeFileSync(teamPath(name, true), text, { flag: 'wx' });
  console.log('已新建 ' + file);
}

try {
  run(process.argv.slice(2));
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
