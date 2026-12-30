// 标准模板的可选助手。只在 create 时写一个新文件，已有文件由用户或 Agent 定向编辑。
import fs from 'node:fs';
import path from 'node:path';

const commonHeader = '## 通用派遣规则';
const template = fs.readFileSync(new URL('../assets/team.md', import.meta.url), 'utf8').replaceAll('\r\n', '\n');
const common = template.slice(template.indexOf(commonHeader)).trimEnd();

function requireValue(condition, message) {
  if (!condition) throw new Error(message);
}

function normalize(text) {
  return text.replace(/^\uFEFF/, '').replaceAll('\r\n', '\n').trimEnd() + '\n';
}

function validateCount(count, cap, role) {
  if (count === '按需') return;
  const m = /^(?:(最多|至少)\s*)?(\d+)(?:\s*[-–至]\s*(\d+))?$/.exec(count);
  requireValue(m && !(m[1] && m[3]), '人数写法无效 ' + role);
  const min = m[1] === '最多' ? 0 : Number(m[2]);
  const max = Number(m[3] ?? m[2]);
  requireValue(Number.isSafeInteger(max) && min <= max && min <= cap, '人数范围无效或下限超过团队上限 ' + role);
}

function validate(text) {
  requireValue(/^# \S/m.test(text) && !/〈[^〉]*〉/.test(text), '填写团队名称并替换模板提示');
  const headings = [...text.matchAll(/^## (.+)$/gm)];
  const blocks = new Map();
  for (const [i, h] of headings.entries()) {
    const title = h[1].trim();
    requireValue(!blocks.has(title), '重复章节 ' + title);
    blocks.set(title, text.slice(h.index + h[0].length, headings[i+1]?.index).trim());
  }
  for (const title of ['并行上限与角色人数', '派遣方式', '交流方式', '项目要求', '通用派遣规则']) {
    requireValue(blocks.get(title), '缺少内容 ' + title);
  }
  requireValue(commonHeader + '\n\n' + blocks.get('通用派遣规则') === common, '通用派遣规则与模板不一致，请核对原文');
  const section = blocks.get('并行上限与角色人数');
  const limits = [...section.matchAll(/^最大并行 Agent 数为\s*([1-9]\d*)(?=[，。 \n]|$)/gm)];
  const cap = Number(limits[0]?.[1]);
  requireValue(limits.length === 1 && Number.isSafeInteger(cap), '请按模板填写唯一的团队上限（正整数）');
  const rows = section.split('\n').map(s => s.trim()).filter(s => s.startsWith('|'));
  requireValue(rows.length >= 3 && rows[0].replace(/\s/g,'') === '|角色|并行人数|职责|' &&
    /^\|(?:\s*:?-{3,}:?\s*\|){3}$/.test(rows[1]), '请按模板填写角色表');
  const roles = new Set();
  for (const row of rows.slice(2)) {
    const cells = row.slice(1,-1).split('|').map(s => s.trim());
    requireValue(row.endsWith('|') && cells.length === 3 && cells.every(Boolean), '角色行缺项或列数不符 ' + row);
    const [role, count] = cells;
    requireValue(!roles.has(role), '重复角色 ' + role);
    roles.add(role);
    validateCount(count, cap, role);
  }
}

function teamPath(name, create) {
  requireValue(name && !/[<>:"/\\|?*\u0000-\u001f]/.test(name) && name.trim() === name &&
    !/^[.]|[.]$|\.md$/i.test(name) && !/^(?:con|prn|aux|nul|com[1-9¹²³]|lpt[1-9¹²³])(?:\s*\.|$)/i.test(name),
    '请使用不含路径和扩展名的有效团队名');
  let dir = fs.realpathSync('.');
  for (const segment of ['.agents','skills-hub','agents','team']) {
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
  requireValue(['create','preview','check'].includes(mode) && !extra.length, '用法为 team.mjs preview|create|check <团队名>');
  const file = teamPath(name, false);
  if (mode === 'check') {
    requireValue(fs.lstatSync(file).isFile(), '只检查普通文件');
    validate(normalize(fs.readFileSync(file, 'utf8')));
    console.log('标准结构检查通过 ' + file);
    return;
  }
  let text = normalize(new TextDecoder('utf-8', { fatal: true }).decode(fs.readFileSync(0)));
  // 允许只给组织要求。缺省不选择具体通道，显式写出的空段仍由结构检查报告。
  if (!/^## 派遣方式\s*$/m.test(text)) {
    text = text.replace(/^## (交流方式|项目要求)\s*$/m, '## 派遣方式\n\n执行时按当地约定确认。\n\n$&');
  }
  if (!/^## 交流方式\s*$/m.test(text)) {
    text = text.replace(/^## 项目要求\s*$/m, '## 交流方式\n\n执行时单独确认消息与回执要求。\n\n$&');
  }
  if (!/^## 通用派遣规则\s*$/m.test(text)) text += '\n' + common + '\n';
  validate(text);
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
