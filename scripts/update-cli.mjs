import { spawnSync } from 'node:child_process';
import { existsSync, realpathSync } from 'node:fs';
import { basename, dirname, join, resolve } from 'node:path';
import { findNpmCli, updateNpm } from './npm-cli.mjs';
import { displayProgress } from './install-progress.mjs';

const packageName = '@namewta/skills-hub';
const registry = 'https://registry.npmjs.org';
const stable = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/;

export function isNpmInstallation(root) {
  return basename(root) === 'skills-hub' && basename(dirname(root)) === '@namewta'
    && basename(dirname(dirname(root))) === 'node_modules';
}

export async function checkLatestVersion(version, request = fetch) {
  const [base, prerelease] = version.split('+', 1)[0].split('-', 2);
  const current = stable.exec(base);
  if (!current) return;
  const controller = new AbortController();
  const readLatest = async () => {
    const response = await request(`${registry}/@namewta%2Fskills-hub/latest`, { signal: controller.signal });
    if (!response.ok) return;
    const metadata = await response.json();
    const latest = typeof metadata?.version === 'string' && stable.exec(metadata.version);
    if (!latest || metadata.name !== packageName) return;
    const difference = latest.slice(1).map((part, i) => BigInt(part) - BigInt(current[i + 1])).find(part => part !== 0n);
    return { latest: metadata.version, hasUpdate: difference === undefined ? Boolean(prerelease) : difference > 0n };
  };
  let timer;
  try {
    // 即使请求或读取响应体未响应取消，3 秒后也继续启动。
    const deadline = new Promise(resolve => {
      timer = setTimeout(() => {
        resolve();
        controller.abort();
      }, 3_000);
    });
    return await Promise.race([deadline, readLatest()]);
  } catch {
    // 离线或注册表响应不可用时继续安装技能。
  } finally {
    clearTimeout(timer);
  }
}

export async function installUpdate(version, { root, project, argv, output }) {
  if (!stable.test(version)) throw new Error('无效的 npm 更新版本。');
  const view = output && displayProgress('正在定位 npm 安装目录', output);
  const globalRoot = (await updateNpm(['root', '--global'], project).finally(() => view?.stop())).stdout.trim();
  const globalPackage = join(globalRoot, packageName);
  const global = existsSync(globalPackage) && realpathSync(globalPackage) === realpathSync(root);
  const spec = `${packageName}@${version}`;
  const flags = ['--ignore-scripts', `--registry=${registry}`];
  let command;
  if (global) {
    const download = output && displayProgress('正在下载并更新 skills-hub ' + version, output);
    await updateNpm(['install', '--global', ...flags, '--no-audit', '--no-fund', spec], project)
      .finally(() => download?.stop());
    command = [resolve(globalPackage, 'install.mjs'), ...argv];
  } else {
    command = [findNpmCli(), 'exec', '--yes', ...flags, `--package=${spec}`, '--', 'skills-hub', ...argv];
  }
  output?.write((global ? '正在启动新版 ' : '由 npm 获取并启动新版 ') + version + '\n');
  const result = spawnSync(process.execPath, command, { cwd: project, windowsHide: true, stdio: 'inherit' });
  if (result.error) throw result.error;
  return result.status ?? 1;
}
