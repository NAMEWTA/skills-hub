import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { execFileSync } from 'node:child_process';
import { createInstaller, repositoryRoot } from '../../install.mjs';
import { openEvidenceBrowser } from './visual-refinement.mjs';

const temp = fs.mkdtempSync(path.join(os.tmpdir(),'skills-hub-motion-'));
const outputDir = path.join(repositoryRoot,'temp/skills-hub/dev/ui-motion/browser');
const summary = { checks: [] };
let evidence;
try {
  const installer = createInstaller({repository:repositoryRoot});
  installer.apply(installer.catalog().filter(s=>s.name==='dev-ui-motion'),temp);
  const installed = path.join(temp,'.agents/skills/dev-ui-motion');
  const url = file => pathToFileURL(path.join(temp,file)).href;
  const gallery = url('.agents/skills/dev-ui-motion/assets/gallery/index.html');
  for (const [dir,name] of [['date-time/sunrise-time-picker','clock'],['switches/eclipse-theme-switch','toggle']]) {
    fs.cpSync(path.join(installed,'assets/components',dir),path.join(temp,name),{recursive:true});
  }
  evidence = await openEvidenceBrowser({siteRoot:temp,outputDir,summary});
  const {context,page,screenshot} = evidence;
  const checked = label => { summary.checks.push(label); console.log('PASS',label); };
  const buttons = page.getByRole('switch');
  const slider = page.getByRole('slider');
  const load = async (href,width,height) => {
    await page.setViewportSize({width,height});
    await page.goto(href);
    await page.evaluate(()=>document.fonts.ready);
  };
  // 仅复制画廊目录，模拟不能打开子页面、可见性通知迟迟不返回的本地预览器。
  const isolated = path.join(temp,'gallery');
  fs.cpSync(path.join(installed,'assets/gallery'),isolated,{recursive:true});
  const isolatedIndex = path.join(isolated,'index.html');
  fs.writeFileSync(isolatedIndex,fs.readFileSync(isolatedIndex,'utf8').replace('<head>',
    `<head><meta http-equiv="Content-Security-Policy" content="frame-src 'none'">`));
  await page.addInitScript(() => {
    if (location.search === '?restricted') {
      window.IntersectionObserver = class { observe() {} disconnect() {} };
    }
  });
  await load(url('gallery/index.html')+'?restricted',656,888);
  await page.evaluate(()=>scrollBy(0,document.querySelector('.preview').getBoundingClientRect().top-120));
  const clockCard = page.locator('article').filter({hasText:'日出弧形时间选择器'});
  const toggleCard = page.locator('article').filter({hasText:'日食玻璃主题开关'});
  await clockCard.getByRole('slider').waitFor({timeout:3000});
  await toggleCard.getByRole('switch').waitFor({timeout:3000});
  assert.equal(page.frames().length,1);
  for (const control of [clockCard.locator('.wake'),toggleCard.locator('.em-track')]) {
    const bounds = await control.boundingBox();
    assert(bounds.width>300 && bounds.width<600 && bounds.height>100);
  }
  await screenshot('gallery-restricted');
  const arc = await clockCard.locator('.wake-arc').boundingBox();
  await page.mouse.move(arc.x+arc.width*.55,arc.y+arc.height/2);
  await page.mouse.down();
  await page.mouse.move(arc.x+arc.width/2,arc.y+arc.height/2,{steps:5});
  await page.mouse.up();
  assert.equal(await clockCard.getByRole('slider').inputValue(),'420');
  await clockCard.getByRole('slider').press('ArrowRight');
  assert.equal(await clockCard.getByRole('slider').inputValue(),'425');
  await toggleCard.getByRole('switch').click();
  assert.equal(await toggleCard.getByRole('switch').getAttribute('aria-checked'),'false');
  await clockCard.locator('.open').click();
  assert.equal(await page.getByRole('dialog').getByRole('slider').inputValue(),'435');
  await page.locator('dialog .replay').click();
  await page.getByRole('dialog').getByRole('slider').waitFor();
  await page.keyboard.press('Escape');
  await page.locator('dialog .preview > *').waitFor({state:'detached'});
  assert.equal(await clockCard.getByRole('slider').inputValue(),'425');
  checked('narrow offline gallery with no child frames, no observer callbacks and no sibling files');

  // 用缺少入口的预览文件检查失败回退。独立页和另一张卡片仍应可用。
  const broken = path.join(temp,'broken');
  fs.cpSync(path.join(installed,'assets'),broken,{recursive:true});
  fs.writeFileSync(path.join(broken,'gallery/preview-sunrise-time-picker.js'),'// 缺少预览入口');
  await load(url('broken/gallery/index.html'),1280,940);
  await clockCard.getByText('预览加载失败').waitFor({timeout:3000});
  const fallback = clockCard.getByRole('link',{name:'独立打开 ↗'});
  assert.equal(await fallback.evaluate(a=>a.href),url('broken/components/date-time/sunrise-time-picker/index.html'));
  await toggleCard.getByRole('switch').click();
  const standalone = context.waitForEvent('page');
  await fallback.click();
  const separate = await standalone;
  await separate.getByRole('slider').waitFor({timeout:3000});
  await separate.close();
  checked('a broken preview offers a working standalone link and leaves other cards interactive');
  await load(gallery,1280,940);
  const waitCard = card => card.getByRole('switch').waitFor({timeout:5000});
  await waitCard(toggleCard);
  await waitCard(clockCard);
  await screenshot('gallery');
  await page.getByRole('searchbox').fill('数字滚动');
  await waitCard(clockCard);
  await page.locator('select').selectOption('rolling-digits');
  await waitCard(clockCard);
  await clockCard.locator('.open').click();
  assert.match(await page.locator('details[open] code').first().innerText(),/extract sunrise-time-picker rolling-digits/);
  await waitCard(page.getByRole('dialog'));
  await page.locator('.tempo').click();
  await page.locator('dialog [data-tempo="show"]').waitFor();
  await screenshot('detail');
  await page.keyboard.press('Escape');
  await page.getByRole('searchbox').fill('no-match-89234');
  await page.locator('#empty button').click();
  await waitCard(clockCard);
  await waitCard(toggleCard);
  await page.locator('nav').getByText('开关与切换').click();
  await page.setViewportSize({width:360,height:780});
  await waitCard(toggleCard);
  assert(await page.evaluate(()=>document.documentElement.scrollWidth <= innerWidth));
  await screenshot('gallery-mobile');
  checked('file gallery, search, effect, zoom, tempo and mobile');
  await load(url('toggle/index.html')+'?embed',1168,604);
  await screenshot('night');
  await buttons.click();
  await page.waitForTimeout(70);
  await buttons.press('Space');
  await page.waitForFunction(()=>document.querySelector('.em-track').style.getPropertyValue('--em-shift')==='100%');
  assert.equal(await buttons.getAttribute('aria-checked'),'true');
  await buttons.press('Enter');
  await page.waitForFunction(()=>document.querySelector('.em-track').style.getPropertyValue('--em-shift')==='0%');
  assert.equal(await buttons.getAttribute('aria-checked'),'false');
  await screenshot('day');
  checked('standalone switch reversal, Space and Enter');
  // 真实时间回放，采集浏览器呈现和绘制事件。绝对数量受硬件、并行负载和截图影响。
  const session = await context.newCDPSession(page);
  const events = [];
  session.on('Tracing.dataCollected', ({value})=>events.push(...value));
  const done = new Promise(resolve=>session.once('Tracing.tracingComplete',resolve));
  await session.send('Tracing.start',{categories:'devtools.timeline,disabled-by-default-devtools.timeline.frame,benchmark',transferMode:'ReportEvents'});
  await page.goto(url('toggle/index.html')+'?embed&replay');
  await page.waitForFunction(()=>getComputedStyle(document.querySelector('.em-ring')).opacity==='1');
  await screenshot('eclipse');
  await page.waitForFunction(()=>document.querySelector('.em-track').style.getPropertyValue('--em-shift')==='0%');
  await session.send('Tracing.end');
  await done;
  summary.trace = Object.fromEntries(['DrawFrame','DroppedFrame','Paint','Layout','RasterTask'].map(name=>[name,events.filter(e=>e.name===name).length]));
  fs.writeFileSync(path.join(outputDir,'trace.json'),JSON.stringify({traceEvents:events}));
  events.length = 0;
  checked('reference replay reaches eclipse and daylight');
  await load(url('clock/index.html')+'?embed',1016,956);
  await screenshot('clock');
  const box = await page.locator('.wake-arc').boundingBox();
  const point = ratio => [box.x + box.width * (16 + 568 * ratio)/600,box.y+box.height*.4];
  await page.mouse.move(...point(.5625));
  await page.mouse.down();
  await page.mouse.move(...point(.3125),{steps:9});
  await page.mouse.up();
  assert.equal(await slider.inputValue(),'375');
  assert.deepEqual(await page.locator('.wake-devices strong').allTextContents(),['5:45 AM','6:00 AM','6:15 AM']);
  await page.waitForTimeout(230);
  await screenshot('drag');
  await slider.press('ArrowRight');
  assert.equal(await slider.getAttribute('aria-valuetext'),'6:20 AM');
  await slider.press('End');
  assert.equal(await slider.inputValue(),'540');
  await slider.press('Home');
  assert.equal(await slider.inputValue(),'300');
  await buttons.click();
  assert(await slider.isDisabled());
  assert.deepEqual(await page.locator('.wake-devices strong').allTextContents(),['Off','Off','Off']);
  await buttons.click();
  assert.equal(await slider.inputValue(),'300');
  await page.mouse.move(...point(.5));
  await page.mouse.down();
  await page.mouse.move(box.x+box.width+8,box.y);
  await page.mouse.up();
  assert.equal(await slider.inputValue(),'540');
  checked('drag, capture outside track, keyboard bounds, pause and resume');
  await page.setViewportSize({width:390,height:780});
  const small = await page.locator('.wake-arc').boundingBox();
  const touch = (type,frac) => session.send('Input.dispatchTouchEvent',{type,touchPoints:frac===undefined?[]:[{x:small.x+small.width*frac,y:small.y+small.height/2}]});
  await touch('touchStart',.7);
  await touch('touchMove',.5);
  await touch('touchCancel');
  assert.equal(await slider.inputValue(),'420');
  await touch('touchStart',.3);
  await touch('touchEnd');
  assert(+await slider.inputValue()<420);
  await screenshot('touch');
  checked('emulated touch cancellation and recapture');
  await page.goto(url('clock/index.html')+'?embed&replay&show');
  await page.waitForFunction(()=>document.querySelector('input').disabled);
  assert.equal(await slider.inputValue(),'420');
  await page.waitForTimeout(540);
  await screenshot('paused');
  await page.waitForFunction(()=>!document.querySelector('input').disabled);
  await slider.press('Home');
  await page.waitForTimeout(800);
  assert.equal(await slider.inputValue(),'300');
  checked('clock playback, resume and keyboard takeover');
  await page.emulateMedia({reducedMotion:'reduce'});
  await buttons.click();
  assert.equal(await page.locator('.wake').evaluate(el=>el.getAnimations({subtree:true}).length),0);
  await page.goto(url('toggle/index.html')+'?embed');
  await buttons.click();
  assert.equal(await page.locator('.em-track').evaluate(el=>el.style.getPropertyValue('--em-shift')),'0%');
  checked('reduced motion final states');
  await page.emulateMedia({reducedMotion:'no-preference'});
  function extract(id,part) {
    const output = execFileSync(process.execPath,['scripts/motion.mjs','extract',id,part],{cwd:installed,encoding:'utf8'});
    return [...output.matchAll(/```(?:html|css|js)\n([\s\S]*?)\n```/g)].map(m=>m[1]);
  }
  const [html,css,js] = extract('sunrise-time-picker','rolling-digits');
  fs.writeFileSync(path.join(temp,'price.html'),`<!doctype html><style>body{font-size:48px}${css}</style>¥ ${html}<script>${js}
    const price=document.querySelector('.roll-digits');
    rollDigits(price,'129.00',0);
    rollDigits(price,'135.00',1,220);
    rollDigits(price,'115.50',-1,220);</script>`);
  await page.goto(url('price.html'));
  await page.waitForTimeout(400);
  assert.equal(await page.locator('.roll-digits').textContent(),'115.50');
  await screenshot('price');
  checked('extract and reuse digits in a separate price page');
  const [clock,clockCSS,clockJS] = extract('sunrise-time-picker','resting-transition');
  const [track,trackCSS,trackJS] = extract('eclipse-theme-switch','theme-transition');
  fs.writeFileSync(path.join(temp,'multiple.html'),`<!doctype html>
    <style>${clockCSS}\n${trackCSS}</style>${track}${track}${clock}${clock}
    <script>${clockJS}\n${trackJS}
      const clocks = [...document.querySelectorAll('.wake')].map(root=>mountWake(root));
      const toggles = [...document.querySelectorAll('.em-track')].map(el=>mountEclipse(el));
    </script>`);
  await load(url('multiple.html'),1024,960);
  await page.locator('.em-track').first().click();
  assert.deepEqual(await page.locator('.em-track').evaluateAll(nodes=>nodes.map(n=>n.getAttribute('aria-checked'))),['false','true']);
  await slider.last().press('End');
  assert.equal(await slider.first().inputValue(),'435');
  assert.equal(await slider.last().inputValue(),'540');
  await page.evaluate(()=>{
    clocks[0].destroy();
    toggles[0].destroy();
    mountWake(document.querySelector('.wake'));
    mountEclipse(document.querySelector('.em-track'));
  });
  await page.locator('.wake-head button').first().click();
  assert(await slider.first().isDisabled());
  assert(await slider.last().isEnabled());
  checked('combined excerpts, duplicate instances, destroy and remount');
  assert.deepEqual(summary.network,{externalRequests:[],failedRequests:[],badResponses:[],consoleErrors:[],pageErrors:[]});
  checked('no external network requests or script errors');
} finally {
  await evidence?.close();
  fs.mkdirSync(outputDir,{recursive:true});
  fs.writeFileSync(path.join(outputDir,'summary.json'),JSON.stringify(summary,null,2));
  fs.rmSync(temp,{recursive:true,force:true,maxRetries:3});
}
