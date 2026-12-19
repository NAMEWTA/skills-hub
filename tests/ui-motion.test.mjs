import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { test } from 'node:test';
import { createInstaller, repositoryRoot } from '../install.mjs';
import { root, sync } from '../.agents/skills/skills-hub-ui-motion/scripts/build-catalog.mjs';
import { temporary, snapshot } from './helpers.mjs';

test('动效库的分发索引匹配当前源码，维护入口只在源仓可见', () => {
  sync(root);
  const names = createInstaller({repository:repositoryRoot}).catalog().map(s=>s.name);
  assert(names.includes('dev-ui-motion'));
  assert(!names.includes('skills-hub-ui-motion'));
});

test('从单装技能搜索、按依赖提取且不修改安装目录', t => {
  const folder = temporary(t);
  const installer = createInstaller({repository:repositoryRoot});
  installer.apply(installer.catalog().filter(e=>e.name==='dev-ui-motion'),folder);
  const cwd = path.join(folder,'.agents/skills/dev-ui-motion');
  const before = snapshot(cwd);
  function run(args, ok = true) {
    const result = spawnSync(process.execPath,['scripts/motion.mjs',...args],{cwd,encoding:'utf8'});
    assert.equal(result.status,ok?0:1,result.stderr);
    return result.stdout;
  }
  assert.match(run(['search','数字滚动']), /rolling-digits/);
  assert.match(run(['search','玻璃 开关']), /eclipse-theme-switch/);
  assert.match(run(['search','SLIDER']), /sunrise-time-picker/);
  assert.match(run(['search','no-such-motion-48328']), /无匹配/);
  const digits = run(['extract','sunrise-time-picker','rolling-digits']);
  assert.match(digits,/function rollDigits/);
  assert.doesNotMatch(digits,/mountArc|<section|<footer/);
  const full = run(['extract','eclipse-theme-switch','theme-transition']);
  assert.equal(full.match(/<span class="em-glass"/g).length,1);
  assert.match(full,/function mountEclipse/);
  assert.doesNotMatch(full,/function satin|@part/);
  run(['extract','../','part'],false);
  run(['extract','sunrise-time-picker','lost'],false);
  assert.deepEqual(snapshot(cwd),before);
});

test('新条目生成、移动、过期索引、重复名、片段缺失和循环依赖', t => {
  const base = temporary(t);
  const tile = path.join(base,'assets/components/buttons/press');
  fs.cpSync(path.join(repositoryRoot,'.agents/skills/skills-hub-ui-motion/assets/component-template'),tile,{recursive:true});
  sync(base,true);
  sync(base);
  const preview = path.join(base,'assets/gallery/preview-press.js');
  const rendered = fs.readFileSync(preview,'utf8');
  assert.match(rendered,/mountFeedback/);
  assert.doesNotMatch(rendered,/mountDemo\(document,/);
  const script = path.join(tile,'script.js');
  const source = fs.readFileSync(script,'utf8');
  fs.writeFileSync(script,source.replace('350ms','300ms'));
  assert.throws(()=>sync(base),/preview-press.js/);
  sync(base,true);
  assert.match(fs.readFileSync(preview,'utf8'),/300ms/);
  fs.writeFileSync(script,source.replace('mountDemo(document,','invalid(document,'));
  assert.throws(()=>sync(base),/mountDemo/);
  fs.writeFileSync(script,source);
  sync(base,true);
  const guide = path.join(tile,'guide.md');
  const original = fs.readFileSync(guide,'utf8');
  fs.writeFileSync(guide,original.replace('反馈','效果'));
  assert.throws(()=>sync(base),/索引未同步/);
  fs.writeFileSync(guide,original.replace('| - |','| missing |'));
  assert.throws(()=>sync(base),/找不到片段/);
  fs.writeFileSync(guide,original.replace('| - |','| feedback |'));
  assert.throws(()=>sync(base),/循环依赖/);
  fs.writeFileSync(guide,original.replace('| feedback |','| absent |'));
  assert.throws(()=>sync(base),/不匹配/);
  fs.writeFileSync(guide,original);
  fs.cpSync(tile,path.join(base,'assets/components/switches/press'),{recursive:true});
  assert.throws(()=>sync(base),/重复组件/);
  fs.rmSync(path.dirname(tile),{recursive:true});
  sync(base,true);
  assert(!fs.existsSync(path.join(base,'references/categories/buttons.md')));
  const renamed = path.join(base,'assets/components/switches/bookmark');
  fs.renameSync(path.join(base,'assets/components/switches/press'),renamed);
  sync(base,true);
  assert(!fs.existsSync(preview));
  assert(fs.existsSync(path.join(base,'assets/gallery/preview-bookmark.js')));
  sync(base);
  fs.writeFileSync(preview,'// 保留手写文件');
  assert.throws(()=>sync(base,true),/preview-press.js/);
  assert.equal(fs.readFileSync(preview,'utf8'),'// 保留手写文件');
});
