// 只核对一个主题的静态记录，不联系执行者，也不从清单推断宿主余量。
import fs from 'node:fs';
import path from 'node:path';

const header = fs.readFileSync(new URL('../assets/manifest.tsv', import.meta.url), 'utf8').trimEnd();
const states = new Set(['prepared', 'dispatched', 'running', 'reported', 'accepted', 'blocked', 'superseded', 'cancelled']);
const results = new Set(['DONE', 'DONE_WITH_CONCERNS', 'BLOCKED', 'NEEDS_CONTEXT']);

function check(ok, message) {
  if (!ok) throw new Error(message);
}

function checkTopic([name, ...extra]) {
  check(name && !extra.length && !/[<>:"/\\|?*\x00-\x1f]|^[.]|[. ]$/.test(name) &&
    !/^(con|prn|aux|nul|com[1-9¹²³]|lpt[1-9¹²³])(\s*\.|$)/i.test(name), '需提供一个有效的主题目录名');
  let dir = fs.realpathSync('.');
  for (const part of ['.agents', 'skills-hub', 'agents', 'dispatch', name]) {
    dir = path.join(dir, part);
    check(fs.lstatSync(dir).isDirectory(), '拒绝链接或非目录 ' + dir);
  }
  const names = new Set(fs.readdirSync(dir));
  function read(file) {
    const full = path.join(dir, file);
    check(names.has(file) && fs.lstatSync(full).isFile(), '缺少普通文件 ' + file);
    return new TextDecoder('utf-8', { fatal: true }).decode(fs.readFileSync(full)).replaceAll('\r\n', '\n');
  }
  function fields(file, expected, required) {
    const text = read(file);
    const values = new Map();
    for (const [, key, value] of text.split(/^## /m, 1)[0].matchAll(/^- ([a-z_]+) = (.+)$/gm)) {
      check(!values.has(key), file + ' 字段重复 ' + key);
      values.set(key, value);
    }
    for (const [key, value] of Object.entries(expected)) {
      check(values.get(key) === value, file + ' 身份或版本不符 ' + key);
    }
    const value = values.get(required);
    check(value && value.trim() === value && !/[〈〉\t]/.test(value), file + ' 未填写 ' + required);
    return value;
  }

  check(read('topic.md').trim(), '主题为空');
  const [first, ...lines] = read('manifest.tsv').replace(/\n$/, '').split('\n');
  check(first === header, '清单表头与模板不符');
  const live = new Map();
  const registered = new Set();
  let previous = 0n;
  for (const [index, line] of lines.entries()) {
    const row = line.split('\t');
    check(row.length === 6 && row.every(v => v && v.trim() === v && !/[\x00-\x1f〈〉]/.test(v)), '清单行无效 ' + (index + 2));
    const [id, task, worker, session, role, status] = row;
    check(/^(?:0[1-9]|[1-9]\d+)$/.test(id) && BigInt(id) > previous, '编号应递增且不重复 ' + id);
    previous = BigInt(id);
    check(states.has(status), '未知派遣状态 ' + status);
    const identity = { topic: name, dispatch_id: id, task_id: task, worker_id: worker, session_ref: session };
    const taskFile = 'task' + id + '.md';
    const reportFile = 'report' + id + '.md';
    registered.add(taskFile);
    registered.add(reportFile);
    const baseline = fields(taskFile, { ...identity, role }, 'baseline');
    if (['prepared', 'dispatched', 'running', 'blocked'].includes(status)) {
      for (const key of ['session:' + session, 'task:' + task]) {
        check(!live.has(key), '重复在途派遣 ' + live.get(key) + ' / ' + id + ' ' + key);
        live.set(key, id);
      }
    }
    if (['reported', 'accepted'].includes(status) || names.has(reportFile)) {
      const result = fields(reportFile, { ...identity, baseline }, 'result');
      check(results.has(result), reportFile + ' 未知执行结论');
      check(status !== 'accepted' || ['DONE', 'DONE_WITH_CONCERNS'].includes(result), reportFile + ' 阻塞或缺输入不能接受');
    }
  }
  for (const file of names) {
    if (/^(task|report)\d+\.md$/i.test(file)) check(registered.has(file), '未登记文件 ' + file);
  }
  console.log('派遣记录结构检查通过，共 ' + lines.length + ' 次派遣。实际会话、授权及成果需另行核实。');
}

try {
  checkTopic(process.argv.slice(2));
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
