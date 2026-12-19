import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { command, temporary, write } from './helpers.mjs';
import { cleanMergedBranches } from '../scripts/cleanup-merged-branches.mjs';
import { requestJson } from '../scripts/release.mjs';

test('检查器报告失败阶段和耗时，首错后不继续执行', t => {
  const root = temporary(t);
  write(path.join(root, 'skills/dev/dev-trial/SKILL.md'), '---\nname: dev-trial\ndescription: 示例\n---\n正文\n');
  write(path.join(root, 'scripts/validate.mjs'), 'process.exitCode = 7;');
  write(path.join(root, 'scripts/check-persistence-roots.mjs'), 'console.log("unexpected");');
  const result = command(process.execPath, [path.join(import.meta.dirname, '../scripts/check.mjs'), '--root', root]);
  assert.equal(result.status, 1);
  assert.match(result.stdout, /入口预算检查耗时 \d+ ms/);
  assert.match(result.stderr, /独立包、元数据和本地引用失败，耗时 \d+ ms，退出码 7/);
  assert.doesNotMatch(result.stdout, /unexpected|检查通过/);
});

test('发布只读请求遇到网关故障只重试一次，并共用超时预算', async () => {
  const signals = [];
  const request = async (_, { signal }) => {
    signals.push(signal);
    return new Response(null, { status: 502 });
  };
  await assert.rejects(requestJson('https://example.invalid/', { request }), /502/);
  assert.equal(signals.length, 2);
  assert.equal(signals[0], signals[1]);
});

test('发布写入和受限查询不盲目重试', async () => {
  for (const method of ['POST', 'PATCH', 'DELETE', 'GET']) {
    let calls = 0;
    const request = async () => {
      calls++;
      return new Response(null, { status: 503, headers: method === 'GET' ? { 'Retry-After': '90' } : {} });
    };
    await assert.rejects(requestJson('https://example.invalid/', { request, method }), /503/);
    assert.equal(calls, 1);
  }
});

test('分支删除回应丢失时保留进度，停止后续删除', async () => {
  const mainSha = 'a'.repeat(40);
  const current = { name: 'feature', commit: { sha: 'b'.repeat(40) } };
  const messages = [];
  let deletes = 0;
  await assert.rejects(cleanMergedBranches({
    repository: 'NAMEWTA/skills-hub', mainSha, output: message => messages.push(message),
    api: async (method, route) => {
      if (method === 'DELETE') { deletes++; throw new Error('timeout'); }
      if (route.endsWith('/branches/main')) return { commit: { sha: mainSha } };
      if (route.includes('/branches?')) return [current, { ...current, name: 'later' }];
      if (route.includes('/compare/')) return { status: 'ahead', behind_by: 0 };
      return current;
    },
  }), /feature 删除结果未确认/);
  assert.equal(deletes, 1);
  assert.ok(messages.some(line => line.includes('1/2')));
  assert.ok(!messages.some(line => line.includes('已删除')));
});

test('导航同步不改写相同文件，拒绝覆盖目录', t => {
  const root = temporary(t);
  const run = () => command(process.execPath, ['scripts/sync-doctor.mjs'], { cwd: root });
  write(path.join(root, 'scripts/init-persistence.mjs'), 'export const targets = []');
  fs.copyFileSync(new URL('../scripts/sync-doctor.mjs', import.meta.url), path.join(root, 'scripts/sync-doctor.mjs'));
  const template = write(path.join(root, 'scripts/persistence/skills-hub.md'), 'old');
  const target = path.join(root, 'skills/tools/tools-doctor/assets/navigation/skills-hub.md');
  assert.equal(run().status, 0);
  fs.utimesSync(target, 1000000000, 1000000000);
  const initialTime = fs.statSync(target).mtimeMs;
  assert.equal(run().status, 0);
  assert.equal(fs.statSync(target).mtimeMs, initialTime);
  write(template, 'new');
  assert.equal(run().status, 0);
  assert.equal(fs.readFileSync(target, 'utf8'), 'new');
  fs.unlinkSync(target);
  fs.mkdirSync(target);
  assert.match(run().stderr, /常规文件/);
});
