import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { repositoryRoot, catalog, select } from '../install.mjs';
import { readMaterials } from '../scripts/materials-manifest.mjs';
import { officeResourceCheck, checkScriptFormats, runtimeIssues } from '../scripts/validate.mjs';
import { temporary, write } from './helpers.mjs';

test('offices installs runtime resources and tracks imported and original skills separately', () => {
  const { projects } = readMaterials(repositoryRoot);
  const skills = select(catalog(repositoryRoot), ['offices']);
  const upstream = {
    'offices-docx': ['anthropic-docx'],
    'offices-human': [], // Locally authored. Method references are in materials/methods.md.
    'offices-ocr': ['docling', 'glm-ocr'],
    'offices-pdf': ['anthropic-pdf', 'minimax-pdf', 'openai-pdf'],
    'offices-poster': ['designskills-infographic', 'designskills-poster-design'],
    'offices-pptx': ['anthropic-pptx'],
    'offices-status-video': [], // 自编入口，进展短片参考资料另有映射。
    'offices-xlsx': ['anthropic-xlsx', 'minimax-xlsx'],
  };
  assert.deepEqual(skills.map(s => s.name).sort(), Object.keys(upstream));
  const native = [];
  for (const { name, source } of skills) {
    const entry = 'skills/offices/' + name + '/SKILL.md';
    const origins = projects.filter(p => p.rows.some(r => r.runtime_paths.split(';').includes(entry)));
    assert.deepEqual(origins.map(p => p.project).sort(), upstream[name]);
    for (const file of fs.readdirSync(source, { recursive: true })) {
      assert.doesNotMatch(file, /(^|[\\/])(licenses|UPSTREAM\.json)($|[\\/])/i);
      if (/\.(py|sh)$/.test(file)) native.push(name + '/' + file.split(path.sep).join('/'));
    }
  }
  const records = fs.readFileSync(path.join(repositoryRoot, 'scripts/offices-tools.sha256'), 'utf8');
  assert.deepEqual(records.trim().split(/\r?\n/).map(line => line.split('  ')[1]).sort(), native.sort());
});

test('the native tool exception requires the reviewed path and exact SHA-256', t => {
  const root = temporary(t);
  const script = 'skills/offices/offices-pdf/scripts/page_ops.py';
  const data = fs.readFileSync(path.join(repositoryRoot, script));
  const copy = write(path.join(root, script), data);
  const manifest = 'scripts/offices-tools.sha256';
  write(path.join(root, manifest), fs.readFileSync(path.join(repositoryRoot, manifest)));
  const original = officeResourceCheck(root);
  assert.equal(original(script), true);
  assert.deepEqual(checkScriptFormats(root), []);
  write(copy, Buffer.concat([data, Buffer.from('\n')]));
  write(path.join(root, 'skills/offices/offices-pdf/scripts/other.py'), data);
  assert.equal(original(script), false);
  assert.equal(checkScriptFormats(root).length, 2);
});

test('only the GLM guide accepts the fixed OCR endpoint, never a documentation link or another host', () => {
  const endpoint = 'https://open.bigmodel.cn/api/paas/v4/layout_parsing';
  const options = { officeGuide: 'offices-ocr/references/cloud-glm.md' };
  assert.deepEqual(runtimeIssues(endpoint, options), []);
  assert.ok(runtimeIssues(endpoint).length);
  assert.ok(runtimeIssues(endpoint + '/other', options).length);
  assert.ok(runtimeIssues('[服务](' + endpoint + ')', options).length);
});

test('视频示例只豁免 SVG 根声明，不放行链接或其他资源', () => {
  const officeGuide = 'offices-status-video/assets/water.svg';
  const ns = 'http://www.w3.org/2000/svg';
  const start = '<svg xmlns="' + ns + '">';
  assert.deepEqual(runtimeIssues(start + '</svg>', {officeGuide}), []);
  assert.ok(runtimeIssues(start + '<a href="' + ns + '"/></svg>', {officeGuide}).length);
  assert.ok(runtimeIssues(start + '<image href="https://www.w3.org/resource.png"/></svg>', {officeGuide}).length);
  assert.ok(runtimeIssues(start + '</svg>', {officeGuide:'offices-status-video/SKILL.md'}).length);
});
