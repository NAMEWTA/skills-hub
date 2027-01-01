import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { test } from 'node:test';
import { createInstaller, repositoryRoot } from '../install.mjs';
import { root, sync } from '../.agents/skills/skills-hub-ui-motion/scripts/build-catalog.mjs';
import { temporary, snapshot } from './helpers.mjs';
import { prefix } from '../skills/dev/dev-ui-motion/scripts/motion.mjs';
import { retired, everydayCells, halfCells, dashboardIds } from './ui-motion-ids.mjs';

const adaptedIds = [
  'accordion', 'animated-background', 'animated-group', 'animated-number', 'border-trail',
  'carousel', 'dialog', 'disclosure', 'dock', 'image-comparison',
  'in-view', 'infinite-slider', 'magnetic', 'morphing-dialog', 'morphing-popover',
  'progressive-blur', 'scroll-progress', 'flow-counter', 'spotlight',
  'text-effect', 'text-roll',
  'tilt', 'toolbar-dynamic', 'toolbar-expandable', 'transition-panel'
];

test('组件库只保留纯原生 HTML/CSS/JS 组件与精简画廊，无外部源码和重复预览副本', () => {
  const read = name => fs.readFileSync(path.join(root, 'assets', name), 'utf8');
  const entries = JSON.parse(read('gallery/catalog.js').trim().slice(prefix.length, -1));
  assert.equal(entries.length, 110);
  const singles = new Set([...everydayCells, ...halfCells, ...dashboardIds]);
  assert.equal(singles.size, 70);
  assert.equal(entries.flatMap(e=>e.parts).length,141);
  assert.equal(entries.filter(e=>e.parts.length===1).length,99);
  for (const [id, replacement] of Object.entries(retired)) {
    assert(!entries.some(e=>e.id===id),id);
    if (replacement) assert(entries.some(e=>e.id===replacement),replacement);
  }
  for (const id of singles) {
    const entry = entries.find(e => e.id === id);
    assert.deepEqual(entry?.parts.map(p => p.id), [id], id);
    assert.deepEqual(entry.parts[0].needs, [], id);
    assert.equal(globalThis.searchMotionCatalog(entries, id).hits[0]?.entry.id, id);
  }
  assert.equal(fs.existsSync(path.join(root, 'assets/sources')), false);
  assert.equal(fs.existsSync(path.join(root, 'assets/shared')), false);
  assert.equal(fs.existsSync(path.join(root, 'references/primitives.md')), false);
  assert.deepEqual(
    fs.readdirSync(path.join(root, 'assets/gallery')).sort(),
    ['catalog.js', 'gallery.css', 'gallery.js', 'index.html', 'search.js']
  );
  const notice = fs.readFileSync(path.join(repositoryRoot, 'licenses/motion-primitives-MIT.txt'), 'utf8')
    .replaceAll('\r\n', '\n').split('app/page.tsx')[0].trim();
  const adaptedSet = new Set(adaptedIds);
  const foundAdapted = [];
  for (const entry of entries) {
    assert.equal(Object.hasOwn(entry, 'examples'), false, entry.id);
    assert.doesNotMatch(entry.tags, /\bmotion-primitives\b/, entry.id);
    const dir = path.join(root, 'assets/components', entry.category, entry.id);
    assert.deepEqual(fs.readdirSync(dir).sort(), ['guide.md', 'index.html', 'script.js', 'style.css']);
    const script = fs.readFileSync(path.join(dir, 'script.js'), 'utf8').replaceAll('\r\n', '\n');
    if (adaptedSet.has(entry.id)) {
      foundAdapted.push(entry.id);
      assert.deepEqual(entry.parts.map(p => p.id), [entry.id], entry.id);
      assert(script.includes(notice), entry.id + ' 缺少 MIT 许可正文');
    } else {
      assert(!script.includes(notice), entry.id + ' 不应携带第三方 MIT 许可');
    }
  }
  assert.deepEqual(foundAdapted.sort(), [...adaptedIds].sort());
});

test('动效库的分发索引匹配当前源码，维护入口只在源仓可见', () => {
  sync(root);
  const names = createInstaller({ repository: repositoryRoot }).catalog().map(s => s.name);
  assert(names.includes('dev-ui-motion'));
  assert(!names.includes('skills-hub-ui-motion'));
});

test('从单装技能搜索、按依赖提取且不修改安装目录', t => {
  const folder = temporary(t);
  const installer = createInstaller({ repository: repositoryRoot });
  installer.apply(installer.catalog().filter(e => e.name === 'dev-ui-motion'), folder);
  const cwd = path.join(folder, '.agents/skills/dev-ui-motion');
  const before = snapshot(cwd);
  const notice = fs.readFileSync(path.join(repositoryRoot, 'licenses/motion-primitives-MIT.txt'), 'utf8')
    .replaceAll('\r\n', '\n').split('app/page.tsx')[0].trim();
  function run(args, ok = true) {
    const result = spawnSync(process.execPath, ['scripts/motion.mjs', ...args], { cwd, encoding: 'utf8' });
    assert.equal(result.status, ok ? 0 : 1, result.stderr);
    return result.stdout;
  }
  assert.match(run(['search', '数字滚动']), /rolling-digits/);
  for (const query of ['日期组件', '双月 日期', '跨月 端点', '单日 禁选日', 'date range picker']) {
    assert.match(run(['search', query]), /date-time\/date-range-picker\/guide/);
  }
  const dates = run(['extract', 'date-range-picker']);
  assert.match(dates, /<template>[\s\S]*@keyframes drp-land[\s\S]*function mountDateRangePicker/);
  assert.doesNotMatch(dates, /drp-tools|drp-stage|drp-preview|mountDemo|data-replay|postMessage/);
  assert.match(run(['search', 'SLIDER']), /sunrise-time-picker/);
  assert.match(run(['search', '灯光面板 场景']), /scene-lighting-panel/);
  for (const term of ['Agent 加载圈', '终端 Python', '工具调用 等待', 'tool spinner']) {
    assert.match(run(['search', term]), /progress\/agent-activity-ring\/guide/);
  }
  const ring = run(['extract', 'agent-activity-ring']);
  assert.match(ring, /function mountAgentActivityRing/);
  assert.doesNotMatch(ring, /activity-context|activity-badge|data-replay|mountDemo|setTimeout|postMessage/);
  assert.match(run(['search', '液面']), /liquid-level/);
  assert.match(run(['search', '展开搜索框']), /toolbar-dynamic/);
  const heart = run(['search', '点赞 计数联动']);
  assert.match(heart, /like-burst/);
  assert.doesNotMatch(heart, /thumb-plus/);
  assert.match(run(['search', '验证码 粘贴']), /inputs\/otp-entry\/guide/);
  for (const [id, queries, mount] of [
    ['agent-progress-pill', ['Agent 进度胶囊', '多智能体 活动点阵', '分支交接', 'multi-agent progress pill'], 'mountAgentProgressPill'],
    ['two-factor-setup', ['双重验证 扫码', '2FA', '六位验证码', 'two-factor authentication'], 'mountTwoFactorSetup'],
    ['duration-wheel', ['时长 滚轮', '分钟 拖动', 'duration picker'], 'mountDurationWheel']
  ]) {
    for (const query of queries) assert(run(['search',query]).includes('/'+id+'/guide.md'), query);
    const source = run(['extract',id]);
    assert(source.includes('function '+mount+'('));
    assert.doesNotMatch(source, /482917|482971|mountDemo|data-replay|postMessage|-(tools|stage)\b|invoice\.tsx|function snapshot\(/);
    if (id === 'agent-progress-pill') {
      assert.doesNotMatch(source, /\/11|'Claude'/);
    }
  }
  assert.match(run(['search', '撒花 领取']), /feedback\/claim-burst\/guide/);
  for (const query of ['点赞 提交', '第3格 第11格', '半秒第12格', '6×6']) {
    assert.match(run(['search', query]), /无匹配/);
  }
  const reward = run(['extract', 'claim-burst']);
  assert.equal(reward, run(['extract', 'claim-burst', 'claim-burst']));
  assert.match(reward, /function mountClaimBurst/);
  assert.doesNotMatch(reward, /demoRun|data-replay|submit-morph|halfRing|mountDemo|postMessage/);
  run(['extract', 'sunrise-time-picker'], false);
  assert.match(run(['search', '保存 重试']), /submit-ring/);
  assert.match(run(['search', '提交 失败']), /submit-ring/);
  assert.match(run(['search', '拖动 时间']), /arc-slider/);
  assert.match(run(['search', '像素']), /pixel-water-tracker/);
  run(['search', '  '], false);
  const imported = spawnSync(process.execPath, ['--input-type=module', '-'], {
    cwd, encoding: 'utf8', input: "import './scripts/motion.mjs'"
  });
  assert.equal(imported.status, 0, imported.stderr);
  assert.equal(imported.stdout, '');
  assert.match(run(['search', 'needs']), /无匹配/);
  assert.match(run(['search', '提交 等待']), /submit-ring/);
  assert.match(run(['search', 'PAGE DOTS']), /page-dots/);
  assert.match(run(['search', 'color temperature']), /kelvin-arc/);
  assert.match(run(['search', '文件上传 进度条']), /matrix-upload/);
  assert.match(run(['search', '点阵上传']), /matrix-upload/);
  assert.match(run(['search', '点阵打勾']), /matrix-check/);
  assert.match(run(['search', '正在加载门户']), /整件.*rolling-logo-loader/);
  assert.match(run(['search', 'Logo 同步旋转']), /  rolling-logo /);
  assert.match(run(['search', '底部波浪']), /wave-field/);
  assert.match(run(['search', '滚动加载球 上传速度']), /无匹配/);
  const ball = run(['extract', 'rolling-logo-loader', 'rolling-logo']);
  assert.match(ball, /role="status"[\s\S]*@keyframes rl-turn/);
  assert.doesNotMatch(ball, /rl-waves|script\.js|rl-tools/);
  const loader = run(['extract', 'rolling-logo-loader', 'portal-loader']);
  assert.match(loader, /rl-ball[\s\S]*function drawLoaderWaves[\s\S]*function mountPortalLoader/);
  assert.doesNotMatch(loader, /mountDemo|postMessage|data-replay/);
  assert.match(run(['search', '404 换位']), /shape-hop-404/);
  assert.match(run(['search', '悬停 方阵']), /shape-hop/);
  assert.match(run(['search', '饮水 达标']), /pixel-water-tracker/);
  assert.match(run(['search', '鱼跃']), /fish-jump/);
  assert.match(run(['search', '底部导航 胶囊']), /fluid-tab-bar/);
  assert.match(run(['search', '水滴分离']), /liquid-pill/);
  assert.match(run(['search', '液滴 玻璃导航']), /droplet-ripple-dock/);
  assert.match(run(['search', '半调圆点']), /halftone-glow/);
  assert.match(run(['search', '像素粒子 拖动']), /pixel-particle-switch/);
  assert.match(run(['search', '微涡旋']), /particle-glyph/);
  const catalog = JSON.parse(fs.readFileSync(path.join(cwd, 'assets/gallery/catalog.js'), 'utf8')
    .trim().slice(prefix.length, -1));
  for (const [id, parts] of [
    ['droplet-ripple-dock', ['icon-ripple-bg', 'halftone-glow', 'droplet-arc', 'droplet-dock']],
    ['pixel-particle-switch', ['squircle-track', 'particle-glyph', 'pixel-theme-switch']]
  ]) {
    const entry = catalog.find(e => e.id === id);
    assert.deepEqual(entry.parts.map(p => p.id), parts);
    for (const part of parts) {
      const out = run(['extract', id, part]);
      const files = [...out.matchAll(/### ([\w.]+)\r?\n```\w+\r?\n([\s\S]*?)\r?\n```/g)];
      assert.deepEqual(files.map(m => m[1]), ['index.html', 'style.css', 'script.js'], part);
      if (part === 'squircle-track') assert.doesNotMatch(files[0][2], /canvas/);
      assert.doesNotMatch(out, /@part|@end|postMessage|mountDemo|data-replay/);
      const mounts = files[2][2].match(/function mount\w+\(/g);
      assert.equal(mounts.length, part === parts.at(-1) ? parts.length : 1);
      assert.equal(new Set(mounts).size, mounts.length);
      assert.doesNotThrow(() => new Function(files[2][2]), part);
    }
  }
  assert.match(run(['search', '点阵天气']), /dither-weather/);
  assert.match(run(['search', '彩虹 日落']), /weather-scene/);
  assert.match(run(['search', '摄氏 华氏']), /dot-temperature/);
  assert.match(run(['search', '星形路径']), /path-trace/);
  for (const id of Object.keys(retired)) run(['extract', id], false);
  assert.match(run(['search', '拖动对比']), /image-comparison/);
  assert.match(run(['search', 'TextRoll']), /text-roll/);
  for (const id of adaptedIds) {
    const out = run(['extract', id, id]);
    assert(out.includes(notice), id + ' 提取结果缺少 MIT 许可');
    assert.doesNotMatch(out, /postMessage|mountDemo/, id + ' 提取结果不应混入画廊桥接代码');
  }
  run(['react', 'image-comparison'], false);
  assert.match(run(['search', 'no-such-motion-48328']), /无匹配/);
  assert.match(run(['search', '添加提醒 昼夜']), /sunrise-time-picker/);
  assert.match(run(['search', '五分钟吸附']), /snap-switch/);
  const picker = run(['extract', 'sunrise-time-picker', 'shell']);
  assert.match(picker, /function mountWake/);
  assert.equal(picker.match(/function wakeTime\(/g).length, 1);
  assert.equal(picker.match(/type="range"/g).length, 1);
  assert.doesNotMatch(picker, /mountDemo|postMessage|data-replay|resting-transition|wake-devices/);
  const digits = run(['extract', 'sunrise-time-picker', 'rolling-digits']);
  assert.match(digits, /function rollDigits/);
  assert.doesNotMatch(digits, /mountArc|<section|<footer|postMessage/);
  const fader = run(['extract', 'scene-lighting-panel', 'light-fader']);
  assert.equal(fader.match(/type="range"/g).length, 1);
  assert.match(fader, /function drawLightBeam/);
  assert.match(fader, /function drawLiquidLevel/);
  assert.doesNotMatch(fader, /mountLighting|mountKelvinArc|lc-demo/);
  const lighting = run(['extract', 'scene-lighting-panel', 'scene-switch']);
  assert.equal(lighting.match(/function mountLightRange/g).length, 1);
  assert.equal(lighting.match(/type="range"/g).length, 6);
  const like = run(['extract', 'like-burst']);
  assert.equal(like.match(/function mountLikeBurst/g).length, 1);
  assert.match(like, /function mxNumber/);
  assert.doesNotMatch(like, /mxTask|mxTracks|submit-ring|mountDemo|@part/);
  const submit = run(['extract', 'submit-ring']);
  assert.match(submit, /await pending/);
  assert.doesNotMatch(submit, /mxToggle|mxNumber|simulate|mxTracks/);
  const dots = run(['extract', 'matrix-upload', 'dot-progress']);
  assert.match(dots, /function drawMatrixCheck/);
  assert.doesNotMatch(dots, /mountMatrixUpload|mountDemo|mu-card/);
  const mark = run(['extract', 'shape-hop-404', 'shape-hop']);
  assert.match(mark, /function mountShapeHop/);
  assert.doesNotMatch(mark, /sh-home|mountDemo|<h1/);
  const water = run(['extract', 'pixel-water-tracker', 'pixel-tank']);
  assert.match(water, /function drawWaterDigits/);
  assert.doesNotMatch(water, /mountWaterTracker|drawFishJump|pw-demo/);
  const tabs = run(['extract', 'fluid-tab-bar', 'fluid-tabs']);
  assert.equal(tabs.match(/function mountLiquidPill/g).length, 1);
  assert.equal(tabs.match(/<button/g).length, 3);
  const pill = run(['extract', 'fluid-tab-bar', 'liquid-pill']);
  assert.doesNotMatch(pill, /mountFluidTabs|mountDemo|<button/);
  const weather = run(['extract', 'dither-weather', 'hourly-weather']);
  assert.equal(weather.match(/<canvas/g).length, 2);
  assert.match(weather, /function mountDotTemperature/);
  assert.match(weather, /function mountWeatherScene/);
  assert.doesNotMatch(run(['extract', 'dither-weather', 'weather-scene']), /mountDotTemperature|mountDemo|forecast/);
  assert.doesNotMatch(run(['extract', 'dither-weather', 'dot-temperature']), /mountWeatherScene|mountDemo|forecast/);
  for (const [query, id] of [
    ['点阵柱图', 'dot-matrix-chart'], ['指标微卡', 'kpi-balance-dots'], ['收入频谱', 'kpi-income-bars'], ['预算光点', 'kpi-budget-meter'],
    ['斜纹阈值 可拖动', 'hatched-threshold-chart'], ['六瓣状态分布', 'petal-funnel'],
    ['砖纹归因', 'brick-attribution-bars'], ['3D 气泡 象限', 'bubble-quadrant-chart'],
    ['同心多环', 'concentric-intent-arcs'], ['行内擦洗 折线', 'scrub-sparkline-table'],
    ['韦恩重叠', 'venn-overlap-chart'], ['双向镜像 现金流', 'mirror-cashflow-chart'],
    ['容器查询 表格转卡片', 'adaptive-report-table']
  ]) assert.match(run(['search', query]), new RegExp(id), query);

  const singleScripts = [];
  for (const [id, parts] of [
    ...[...everydayCells, ...halfCells, ...dashboardIds].map(id => [id, [id]]),
    ['responsive-report-shell', ['filter-chip-bar', 'adaptive-report-table', 'device-drag-frame', 'responsive-report']]
  ]) {
    const entry = catalog.find(e => e.id === id);
    assert.deepEqual(entry.parts.map(p => p.id), parts, id);
    for (const part of parts) {
      const out = run(['extract', id, part]);
      const files = [...out.matchAll(/### ([\w.]+)\r?\n```\w+\r?\n([\s\S]*?)\r?\n```/g)];
      assert.deepEqual(files.map(m => m[1]), ['index.html', 'style.css', 'script.js'], id + '/' + part);
      assert.doesNotMatch(out, /@part|@end|postMessage|mountDemo|data-replay/, id + '/' + part);
      assert.doesNotThrow(() => new Function(files[2][2]), id + '/' + part);
      if (parts.length === 1) singleScripts.push(files[2][2]);
    }
  }
  const mixed = singleScripts.join('\n');
  const mounts = [...mixed.matchAll(/^function (mount\w+)\(/gm)].map(m => m[1]);
  assert.equal(new Set(mounts).size, singleScripts.length);
  assert.doesNotThrow(() => new Function(mixed));
  run(['extract', '../', 'part'], false);
  run(['extract', 'sunrise-time-picker', 'lost'], false);
  assert.deepEqual(snapshot(cwd), before);
});

test('新条目生成、移动、头部引用检查、过期索引、重复名、片段缺失和循环依赖', t => {
  const base = temporary(t);
  const tile = path.join(base, 'assets/components/buttons/press');
  fs.cpSync(path.join(repositoryRoot, '.agents/skills/skills-hub-ui-motion/assets/component-template'), tile, { recursive: true });
  sync(base, true);
  sync(base);
  const legacyPreview = path.join(base, 'assets/gallery/preview-press.js');
  assert.equal(fs.existsSync(legacyPreview), false);
  fs.writeFileSync(legacyPreview, '// 由组件独立页生成，请勿手改\n// legacy\n');
  assert.throws(() => sync(base), /preview-press.js/);
  sync(base, true);
  assert.equal(fs.existsSync(legacyPreview), false);
  const htmlFile = path.join(tile, 'index.html');
  const htmlSource = fs.readFileSync(htmlFile, 'utf8');
  fs.writeFileSync(htmlFile, htmlSource.replace('style.css', 'wrong.css'));
  assert.throws(() => sync(base), /style\.css/);
  fs.writeFileSync(htmlFile, htmlSource.replace('script.js', 'wrong.js'));
  assert.throws(() => sync(base), /script\.js/);
  fs.writeFileSync(htmlFile, htmlSource.replace(' defer', ''));
  assert.throws(() => sync(base), /defer/);
  fs.writeFileSync(htmlFile, htmlSource);
  const script = path.join(tile, 'script.js');
  const source = fs.readFileSync(script, 'utf8');
  fs.writeFileSync(script, source.replace('mountDemo(document,', 'invalid(document,'));
  assert.throws(() => sync(base), /mountDemo/);
  fs.writeFileSync(script, source.replace("if (e.data.motion === 'replay') demo.replay?.();", ''));
  assert.throws(() => sync(base), /嵌入通信/);
  fs.writeFileSync(script, source.replace("parent.postMessage({ motion: 'ready' }, '*')", ''));
  assert.throws(() => sync(base), /嵌入通信/);
  fs.writeFileSync(script, source);
  sync(base, true);
  const guide = path.join(tile, 'guide.md');
  const original = fs.readFileSync(guide, 'utf8');
  fs.writeFileSync(guide, original + '\n窄屏高度｜-10\n');
  assert.throws(() => sync(base), /窄屏高度须为正整数/);
  fs.writeFileSync(guide, original + '\n窄屏高度｜325\n');
  sync(base, true);
  assert.match(fs.readFileSync(path.join(base, 'assets/gallery/catalog.js'), 'utf8'), /"narrowHeight":\s*325/);
  fs.writeFileSync(guide, original + '\n| unrelated | 第二个示例 | - | 单独挂载 |\n');
  fs.writeFileSync(script, '/* @part unrelated */\nfunction mountOther() {}\n/* @end */\n' + source);
  assert.throws(() => sync(base), /拆分独立示例/);
  fs.writeFileSync(script, source);
  fs.writeFileSync(guide, original.replace('反馈', '效果'));
  assert.throws(() => sync(base), /索引未同步/);
  fs.writeFileSync(guide, original.replace('| - |', '| missing |'));
  assert.throws(() => sync(base), /找不到片段/);
  fs.writeFileSync(guide, original.replace('| - |', '| feedback |'));
  assert.throws(() => sync(base), /循环依赖/);
  fs.writeFileSync(guide, original.replace('| feedback |', '| absent |'));
  assert.throws(() => sync(base), /不匹配/);
  fs.writeFileSync(guide, original);
  fs.cpSync(tile, path.join(base, 'assets/components/switches/press'), { recursive: true });
  assert.throws(() => sync(base), /重复组件/);
  fs.rmSync(path.dirname(tile), { recursive: true });
  sync(base, true);
  assert(!fs.existsSync(path.join(base, 'references/categories/buttons.md')));
  const renamed = path.join(base, 'assets/components/switches/bookmark');
  fs.renameSync(path.join(base, 'assets/components/switches/press'), renamed);
  sync(base, true);
  sync(base);
  fs.writeFileSync(legacyPreview, '// 保留手写文件');
  assert.throws(() => sync(base, true), /preview-press.js/);
  assert.equal(fs.readFileSync(legacyPreview, 'utf8'), '// 保留手写文件');
});
