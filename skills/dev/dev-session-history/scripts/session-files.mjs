#!/usr/bin/env node
// 只接收宿主已按项目限定的属性，不枚举宿主存储根。
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';

function canonical(file) {
  if (typeof file !== 'string' || !path.isAbsolute(file) || /[\0\t\r\n]/.test(file)) return;
  try { return fs.realpathSync.native(file); } catch { return; }
}

export function listFiles(root, client, candidates, directory) {
  const cwd = canonical(path.resolve(root));
  const folder = directory && canonical(path.resolve(directory));
  if (!cwd || !fs.statSync(cwd).isDirectory() || (directory && !folder)) throw new Error('无效的项目或筛选目录');
  if (!['claude', 'codex', 'pi', 'agy'].includes(client) || !Array.isArray(candidates)) {
    throw new Error('指定 --client claude|codex|pi|agy，并从标准输入提供已经项目限定的候选数组');
  }
  const rows = new Map();
  const hostname = os.hostname();
  for (const item of candidates) {
    // 归属不符时，连候选路径的属性也不查询。
    if (!item || (item.hostname != null && item.hostname !== hostname) ||
        (item.client != null && item.client !== client) ||
        typeof item.cwd !== 'string' || !path.isAbsolute(item.cwd) ||
        ![cwd, path.resolve(root)].includes(path.resolve(item.cwd))) continue;
    const { id, path: file } = item;
    if (typeof id !== 'string' || !id.trim() || /[\0\t\r\n]/.test(id)) throw new Error('缺少已核验的会话 ID');
    if (typeof file !== 'string' || !path.isAbsolute(file) || !file.endsWith('.jsonl') || /[\0\t\r\n]/.test(file)) {
      throw new Error('本项目候选缺少有效的 JSONL 绝对路径');
    }
    const parent = canonical(path.dirname(file));
    if (!parent) throw new Error('本项目会话目录不可用');
    if (folder && parent !== folder) continue;
    const location = path.join(parent, path.basename(file));
    const stat = fs.lstatSync(location, { bigint: true, throwIfNoEntry: false });
    if (!stat?.isFile() || stat.nlink !== 1n) throw new Error('本项目会话不可用或文件归属不唯一');
    if (rows.has(id) && rows.get(id).path !== location) throw new Error('同一会话有多个原件，先核实主记录');
    const version = [stat.ctimeNs, stat.mtimeNs, stat.dev, stat.ino, stat.size].join(':');
    rows.set(id, { cwd, hostname, client, id, path: location, size: Number(stat.size),
      modified: new Date(Number(stat.mtimeMs)).toISOString(), version });
  }
  return [...rows.values()].sort((a, b) => b.modified.localeCompare(a.modified) || a.id.localeCompare(b.id));
}

if (process.argv[1] && fs.existsSync(process.argv[1]) && import.meta.url === pathToFileURL(fs.realpathSync(process.argv[1])).href) {
  if (process.argv.includes('--help')) {
    console.log(`Node.js 22.14+，从项目根运行
node session-files.mjs --client claude|codex|pi|agy [--root 项目] [--dir 直接父目录] [--json]
标准输入为宿主已限定到本工作区的 UTF-8 JSON 数组。每项只传 cwd（工作区绝对路径）、id 和 path（JSONL 绝对路径）。不要为未知文件补写归属。
默认按修改时间倒序列出文件属性。--dir 只筛选已有候选，--json 供工具读取身份与版本。

Shell
printf '%s' "$project_sessions" | node .agents/skills/dev-session-history/scripts/session-files.mjs --client codex

PowerShell
& {
  $OutputEncoding = [System.Text.UTF8Encoding]::new($false)
  $rows = @($projectSessions | Select-Object cwd, id, path)
  ConvertTo-Json -InputObject $rows -Compress | node .agents/skills/dev-session-history/scripts/session-files.mjs --client codex
}`);
    process.exit(0);
  }
  try {
    const { values } = parseArgs({ options: {
      root: { type: 'string', default: '.' }, client: { type: 'string' }, dir: { type: 'string' },
      json: { type: 'boolean' },
    } });
    let input;
    try { input = JSON.parse(fs.readFileSync(0, 'utf8').replace(/^\uFEFF/, '')); }
    catch { throw new Error('需要当前项目的候选数组，不能解析输入'); }
    const files = listFiles(values.root, values.client, input, values.dir);
    if (values.json) console.log(JSON.stringify(files));
    else {
      console.log('主机\t宿主\t修改时间 UTC\t字节\t绝对路径');
      for (const row of files) console.log([row.hostname, row.client, row.modified, row.size, row.path].join('\t'));
    }
  } catch (error) {
    console.error(error.code ? '列举失败，请核实本项目的目录和文件访问条件' : error.message);
    process.exitCode = 1;
  }
}
