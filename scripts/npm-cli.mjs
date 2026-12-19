import { existsSync, realpathSync } from 'node:fs';
import { delimiter, dirname, join } from 'node:path';
import { execFile, spawnSync } from 'node:child_process';
import { promisify } from 'node:util';

export function findNpmCli(environment = process.env) {
  const candidates = [
    environment.npm_execpath,
    join(dirname(process.execPath), 'node_modules/npm/bin/npm-cli.js'),
    join(dirname(process.execPath), '../lib/node_modules/npm/bin/npm-cli.js'),
  ];
  for (const directory of (environment.PATH ?? environment.Path ?? '').split(delimiter)) {
    if (!directory) continue;
    candidates.push(join(directory, 'npm'), join(directory, 'node_modules/npm/bin/npm-cli.js'));
  }
  for (const candidate of candidates.filter(Boolean)) {
    if (!existsSync(candidate)) continue;
    const resolved = realpathSync(candidate);
    if (resolved.endsWith('npm-cli.js')) return resolved;
  }
  throw new Error('未找到随 Node.js 安装的 npm CLI；请使用完整的 Node.js 发行版。');
}

// 交互更新期间让主线程继续刷新。发布和打包沿用同步调用约定。
export async function updateNpm(args, cwd) {
  try {
    return await promisify(execFile)(process.execPath, [findNpmCli(), ...args], {
      cwd, timeout: 120_000, windowsHide: true, maxBuffer: 32 * 1024 * 1024,
    });
  } catch (error) {
    if (error.killed) throw new Error(`npm ${args[0]} 等待超过 120 秒，请核对更新结果。`);
    throw error;
  }
}

export function runNpm(arguments_, options = {}) {
  const result = spawnSync(process.execPath, [findNpmCli(options.env), ...arguments_], {
    windowsHide: true,
    encoding: 'utf8', maxBuffer: 32 * 1024 * 1024, ...options,
  });
  if (result.error) throw result.error;
  if (result.status !== 0) {
    throw new Error(`npm ${arguments_[0]} 失败（${result.status}）：\n${result.stdout ?? ''}${result.stderr ?? ''}`);
  }
  return result;
}
