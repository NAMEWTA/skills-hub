import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { temporary, write } from './helpers.mjs';
import { persistenceIssues } from '../scripts/check-persistence-roots.mjs';
import { render } from '../skills/offices/offices-poster/scripts/render.mjs';
import { verifyPng } from '../skills/offices/offices-poster/scripts/validate.mjs';

test('海报的持久化目录与运行目录都在对应领域下', () => {
  for (const root of ['.agents', 'temp']) {
    assert.equal(persistenceIssues('x', root + '/offices/posters').length, 1);
    assert.deepEqual(persistenceIssues('x', root + '/skills-hub/offices/posters'), []);
  }
});

test('导出拒绝不完整 PNG、无效倍率和错误输出类型', async () => {
  assert.throws(() => verifyPng(Buffer.alloc(40), 1, 1), /PNG/);
  await assert.rejects(render('a.html', 'b.png', 360, 0), /用法/);
  await assert.rejects(render('a.html', 'a.html'), /用法/);
});

test('真实导出中文长图，拒绝外部资源、越界、缺图和覆盖', { skip: !process.env.UI_BROWSER_PREFIX }, async t => {
  const root = temporary(t);
  const runtime = path.resolve(process.env.UI_BROWSER_PREFIX);
  const scripts = fs.mkdtempSync(path.join(runtime, 'poster-test-'));
  t.after(() => fs.rmSync(scripts, { recursive: true, force: true }));
  const skill = path.resolve('skills/offices/offices-poster');
  fs.cpSync(path.join(skill, 'scripts'), scripts, { recursive: true });
  const trial = await import(pathToFileURL(path.join(scripts, 'render.mjs')).href);
  const file = path.join(root, '示例 长图.png');
  const src = path.join(skill, 'assets/templates/campaign.html');
  const { width, height } = await trial.render(src, file);
  assert.equal(width, 1080);
  assert.ok(height > width);
  const data = fs.readFileSync(file);
  assert.throws(() => verifyPng(data, width + 1, height), /尺寸/);
  await assert.rejects(trial.render(src, file), /EEXIST/);
  assert.deepEqual(fs.readFileSync(file), data);
  for (const [content, problem] of [
    ['<img src="data:image/png;base64,AAAA">', /图片/],
    ['<img src="https://example.invalid/blocked.png">', /图片|外部/],
    ['<b style="position:relative;left:400px">内容超长</b>', /超出/],
    ['<div style="height:5px;overflow:hidden">被裁切</div>', /裁切/],
    ['<script>throw Error()</script>', /静态/],
  ]) {
    const bad = write(path.join(root, 'bad.html'), '<body style="margin:0"><main id="poster">' + content + '</main>');
    const out = path.join(root, 'bad.png');
    await assert.rejects(trial.render(bad, out), problem);
    assert.ok(!fs.existsSync(out));
  }
});
