import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { execFileSync } from 'node:child_process';
import { createInstaller, repositoryRoot } from '../../install.mjs';
import { openEvidenceBrowser } from './visual-refinement.mjs';
import { checkPrimitives } from './motion-primitives.mjs';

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
  for (const [dir,name] of [
    ['date-time/sunrise-time-picker','clock'],['switches/eclipse-theme-switch','toggle'],
    ['sliders/scene-lighting-panel','lighting'],['feedback/everyday-actions','actions'],
    ['progress/matrix-upload','upload'],['feedback/shape-hop-404','missing'],
    ['visualization/pixel-water-tracker','water'],
    ['navigation/fluid-tab-bar','tabs'],['visualization/dither-weather','weather']
  ]) {
    fs.cpSync(path.join(installed,'assets/components',dir),path.join(temp,name),{recursive:true});
  }
  evidence = await openEvidenceBrowser({siteRoot:temp,outputDir,summary});
  const {context,page,screenshot} = evidence;
  const checked = label => { summary.checks.push(label); console.log('PASS',label); };
  const buttons = page.getByRole('switch');
  const slider = page.getByRole('slider');
  const load = async (href,width,height) => {
    // 先等画廊已请求的预览结束，再离开当前页。直接调整旧画廊的宽度会触发一批
    // 新卡片加载，紧接着的导航会中止这些请求。损坏预览的回退仍由下方单独断言。
    if (page.url().includes('/gallery/index.html')) {
      await page.evaluate(async()=>{
        await new Promise(requestAnimationFrame);
        await Promise.allSettled(scripts.values());
      });
      await page.goto('about:blank');
    }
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
  const lightingCard = page.locator('article').filter({hasText:'光感场景调灯面板'});
  const toggleCard = page.locator('article').filter({hasText:'日食玻璃主题开关'});
  const actionsCard = page.locator('article').filter({hasText:'日常微交互 36 例'});
  await clockCard.getByRole('slider').waitFor({timeout:3000});
  await actionsCard.locator('.mx-board').waitFor({timeout:3000});
  assert.equal(page.frames().length,1);
  for (const control of [clockCard.locator('.wake'),actionsCard.locator('.mx-board')]) {
    const bounds = await control.boundingBox();
    assert(bounds.width>300 && bounds.width<620 && bounds.height>100);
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
  await clockCard.locator('.open').click();
  assert.equal(await page.getByRole('dialog').getByRole('slider').inputValue(),'435');
  await page.locator('dialog .replay').click();
  await page.getByRole('dialog').getByRole('slider').waitFor();
  await page.keyboard.press('Escape');
  await page.locator('dialog .preview > *').waitFor({state:'detached'});
  assert.equal(await clockCard.getByRole('slider').inputValue(),'425');
  await actionsCard.scrollIntoViewIfNeeded();
  const like = scope => scope.locator('.mx-board').getByRole('button',{name:'点赞',exact:true});
  await like(actionsCard).click();
  await actionsCard.locator('.open').click();
  const overlay = page.getByRole('dialog');
  assert.equal(await like(overlay).getAttribute('aria-pressed'),'false');
  await overlay.locator('.replay').click();
  await overlay.locator('.mx-board[data-playing]').waitFor();
  await like(overlay).press('Space');
  assert.equal(await like(overlay).getAttribute('aria-pressed'),'true');
  assert.equal(await overlay.locator('[data-playing]').count(),0);
  await page.keyboard.press('Escape');
  assert.equal(await like(actionsCard).getAttribute('aria-pressed'),'true');
  await actionsCard.locator('.replay').click();
  await actionsCard.locator('.mx-board[data-playing]').waitFor();
  for (const [title,control,attribute,initial,changed] of [
    ['404 图形跳跃换位','.sh-mark','aria-pressed','false','true'],
    ['点阵粒子上传进度','.mu-head button','aria-label','Upload','Cancel upload'],
    ['像素饮水记录卡','.pw-add','aria-disabled','false','true'],
    ['流体胶囊标签栏','.ft-tabs button:last-child','aria-current',null,'page'],
    ['抖色点阵天气卡','.dw-hours button:last-child','aria-pressed','false','true']
  ]) {
    const card = page.locator('article').filter({hasText:title});
    await card.scrollIntoViewIfNeeded();
    const button = card.locator(control);
    await button.waitFor({timeout:3000});
    const count = control === '.pw-add' ? 3 : 1;
    for (let i=0; i<count; i++) await button.press('Space');
    assert.equal(await button.getAttribute(attribute),changed);
    await card.locator('.open').click();
    assert.equal(await overlay.locator(control).getAttribute(attribute),initial);
    await overlay.locator('.replay').click();
    await overlay.locator('[data-playing]').waitFor();
    await overlay.locator(control).press('Enter');
    assert.equal(await overlay.locator('[data-playing]').count(),0);
    await overlay.locator('.close').click();
    await page.locator('dialog .preview > *').waitFor({state:'detached'});
    assert.equal(await button.getAttribute(attribute),changed);
    await card.locator('.replay').click();
    await card.locator('[data-playing]').waitFor();
  }
  checked('shape, upload, water, tabs and weather gallery controls, separate details, replay and takeover');
  await lightingCard.scrollIntoViewIfNeeded();
  await lightingCard.getByRole('switch').waitFor({timeout:3000});
  const lampBounds = await lightingCard.locator('.lc-panel').boundingBox();
  assert(lampBounds.width>300 && lampBounds.width<600 && lampBounds.height>100);
  const bulb = container => container.getByRole('slider',{name:'Bulb'});
  await bulb(lightingCard).press('ArrowUp');
  assert.equal(await bulb(lightingCard).inputValue(),'26');
  await lightingCard.locator('.open').click();
  const detail = page.getByRole('dialog');
  assert.equal(await bulb(detail).inputValue(),'25');
  await detail.locator('.replay').click();
  await detail.locator('.lc-panel[data-playing]').waitFor();
  await bulb(detail).press('End');
  assert.equal(await bulb(detail).inputValue(),'100');
  await page.keyboard.press('Escape');
  await page.locator('dialog .preview > *').waitFor({state:'detached'});
  assert.equal(await bulb(lightingCard).inputValue(),'26');
  await lightingCard.locator('.replay').click();
  await lightingCard.locator('.lc-panel[data-playing]').waitFor();
  await toggleCard.scrollIntoViewIfNeeded();
  const trackBounds = await toggleCard.locator('.em-track').boundingBox();
  assert(trackBounds.width>300 && trackBounds.width<600 && trackBounds.height>100);
  await toggleCard.getByRole('switch').click();
  assert.equal(await toggleCard.getByRole('switch').getAttribute('aria-checked'),'false');
  await toggleCard.locator('.open').click();
  await detail.locator('.replay').click();
  await page.keyboard.press('Escape');
  await page.locator('dialog .preview > *').waitFor({state:'detached'});
  assert.equal(await toggleCard.getByRole('switch').getAttribute('aria-checked'),'false');
  checked('narrow offline gallery with no child frames, no observer callbacks and no sibling files');

  // 用缺少入口的预览文件检查失败回退。独立页和另一张卡片仍应可用。
  const broken = path.join(temp,'broken');
  fs.cpSync(path.join(installed,'assets'),broken,{recursive:true});
  fs.writeFileSync(path.join(broken,'gallery/preview-sunrise-time-picker.js'),'// 缺少预览入口');
  await load(url('broken/gallery/index.html'),1280,940);
  await clockCard.getByText('预览加载失败').waitFor({timeout:3000});
  const fallback = clockCard.getByRole('link',{name:'独立打开 ↗'});
  assert.equal(await fallback.evaluate(a=>a.href),url('broken/components/date-time/sunrise-time-picker/index.html'));
  const standalone = context.waitForEvent('page');
  await fallback.click();
  const separate = await standalone;
  await separate.getByRole('slider').waitFor({timeout:3000});
  await separate.close();
  await toggleCard.scrollIntoViewIfNeeded();
  await toggleCard.getByRole('switch').click();
  checked('a broken preview offers a working standalone link and leaves other cards interactive');
  await load(gallery,1280,940);
  const waitCard = card => card.getByRole('switch').waitFor({timeout:5000});
  await waitCard(clockCard);
  await screenshot('gallery');
  await page.getByRole('searchbox').fill('第11格');
  await actionsCard.locator('[data-match] [data-mx="submit-ring"]').waitFor();
  await page.getByRole('searchbox').fill('图钉');
  await actionsCard.locator('[data-match] [data-mx="pin-lift"]').waitFor();
  await actionsCard.locator('.open').click();
  await detail.locator('[data-match] [data-mx="pin-lift"]').waitFor();
  assert.match(await detail.locator('details[open] code').innerText(),/extract everyday-actions pin-lift/);
  assert(await detail.locator('.mx-demo').evaluate(el=>el.scrollTop>0));
  await screenshot('actions-filter');
  await page.keyboard.press('Escape');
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
  // 独立目录里的回放按原片时间运行，逐项记录每个场景的开销。
  async function traceClip(name,width,height,verify) {
    await page.setViewportSize({width,height});
    const end = new Promise(resolve=>session.once('Tracing.tracingComplete',resolve));
    await session.send('Tracing.start',{categories:'devtools.timeline,disabled-by-default-devtools.timeline.frame,benchmark',transferMode:'ReportEvents'});
    await page.goto(url(name+'/index.html')+'?embed&replay');
    await page.locator('[data-playing]').waitFor();
    await verify();
    await page.locator('[data-playing]').waitFor({state:'detached',timeout:23000});
    await session.send('Tracing.end');
    await end;
    summary[name+'Trace'] = Object.fromEntries(['DrawFrame','DroppedFrame','Paint','Layout','RasterTask'].map(key=>[key,events.filter(e=>e.name===key).length]));
    fs.writeFileSync(path.join(outputDir,name+'-trace.json'),JSON.stringify({traceEvents:events}));
    events.length = 0;
  }
  const tap = async element => {
    const {x,y,width,height} = await element.boundingBox();
    await session.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:x+width/2,y:y+height/2}]});
    await session.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  };
  const upload = page.locator('.mu-card'), send = upload.getByRole('button');
  await traceClip('upload',1080,1080,async()=>{
    await page.waitForFunction(()=>Number(document.querySelector('.mu-grid').ariaValueNow)>=60);
    await screenshot('upload-trail');
    await page.locator('[data-state=done]').waitFor();
    await page.waitForTimeout(1290);
    await screenshot('upload-check');
    assert.equal(await upload.getByRole('progressbar').getAttribute('aria-valuenow'),'100');
  });
  assert.equal(await send.innerText(),'Upload');
  await page.setViewportSize({width:360,height:720});
  await tap(send);
  await page.locator('[data-state=loading]').waitFor();
  await send.press('Escape');
  assert.equal(await upload.getByRole('status').textContent(),'Canceled');
  await send.press('Enter');
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.locator('[data-state=done]').waitFor();
  await screenshot('upload-small');
  await page.emulateMedia({reducedMotion:'no-preference'});
  checked('upload replay, particle trail, check, reset, touch, cancel and reduced motion');
  const mark = page.locator('.sh-mark');
  await page.mouse.move(1,1);
  await traceClip('missing',1376,864,async()=>{
    await page.waitForTimeout(330);
    await screenshot('missing-hop');
    await page.locator('[data-layout=grid]').waitFor();
    await page.waitForTimeout(400);
    await screenshot('missing-grid');
    await page.locator('[data-layout=row]').waitFor();
    await page.locator('[data-layout=grid]').waitFor();
  });
  const heading = await page.locator('h1').boundingBox();
  await mark.hover();
  assert.equal(await mark.getAttribute('data-layout'),'grid');
  await page.mouse.move(2,2);
  assert.equal(await mark.getAttribute('data-layout'),'row');
  await mark.press('Enter');
  await mark.press('Escape');
  assert.equal(await mark.getAttribute('aria-pressed'),'false');
  assert.deepEqual(await page.locator('h1').boundingBox(),heading);
  await page.locator('.sh-home').click();
  assert.equal(await page.locator('h1').innerText(),'Home');
  await page.locator('.sh-home').click();
  await load(url('missing/index.html')+'?replay',360,640);
  await tap(mark);
  await page.locator('.sh-mark[aria-pressed=true]').waitFor();
  assert.equal(await page.locator('[data-playing]').count(),0);
  await page.emulateMedia({reducedMotion:'reduce'});
  await mark.press('Space');
  assert.equal(await mark.evaluate(n=>n.getAnimations({subtree:true}).length),0);
  await page.emulateMedia({reducedMotion:'no-preference'});
  checked('two logo hover cycles, interruption, keyboard, touch lock and local return');
  const card = page.locator('.pw-card'), add = page.locator('.pw-add'), undo = page.locator('.pw-undo');
  await traceClip('water',760,760,async()=>{
    await page.locator('[data-cups="6"]').waitFor();
    await page.waitForTimeout(550);
    await screenshot('water-pour');
    await page.locator('[data-fish]').waitFor();
    await page.waitForTimeout(1310);
    await screenshot('water-jump');
    await page.locator('[data-cups="6"]').waitFor();
    await screenshot('water-drain');
  });
  assert.equal(await card.getAttribute('data-cups'),'5');
  await load(url('water/index.html')+'?show&replay',360,680);
  await tap(add);
  await page.locator('.pw-card:not([data-playing])').waitFor();
  await add.press('Space');
  await add.press('Enter');
  assert.equal(await card.getAttribute('data-cups'),'8');
  await page.locator('[data-fish]').waitFor();
  await undo.press('Space');
  await page.locator('[data-fish]').waitFor({state:'detached'});
  assert.equal(await card.getAttribute('data-cups'),'7');
  const tankBounds = await page.locator('.pw-tank').boundingBox();
  const dragWater = (type,x) => session.send('Input.dispatchTouchEvent',{type,touchPoints:x===undefined?[]:[{
    x:tankBounds.x+tankBounds.width*x,y:tankBounds.y+tankBounds.height*.7
  }]});
  await dragWater('touchStart',.35);
  await dragWater('touchMove',.65);
  await page.waitForFunction(()=>document.querySelector('.pw-card').style.transform!=='');
  await dragWater('touchCancel');
  await page.waitForFunction(()=>!document.querySelector('.pw-card').style.transform);
  await page.emulateMedia({reducedMotion:'reduce'});
  for (let i=0; i<8; i++) await undo.press('Enter');
  assert.equal(await card.getAttribute('data-cups'),'0');
  assert.match(await card.getByRole('status').innerText(),/0.00 L/);
  await screenshot('water-empty');
  await page.emulateMedia({reducedMotion:'no-preference'});
  checked('water pour, goal, fish interruption, reverse drain, touch cancellation and empty limit');

  const tabBar = page.locator('.ft-tabs'), tabs = tabBar.locator('button');
  const currentTab = tabBar.locator('[aria-current=page]');
  await traceClip('tabs',1280,720,async()=>{
    await tabBar.locator('button:nth-of-type(2)[aria-current=page]').waitFor();
    await tabBar.locator('button:last-child[aria-current=page]').waitFor();
    await tabBar.locator('button:first-of-type[aria-current=page]').waitFor();
    await page.waitForTimeout(228);
    await screenshot('tabs-drop');
  });
  assert.equal(await currentTab.innerText(),'Notification');
  await load(url('tabs/index.html')+'?show&replay',360,710);
  await tap(tabs.last());
  await tabBar.locator('button:last-child[aria-current=page]').waitFor();
  assert.equal(await page.locator('[data-playing]').count(),0);
  await tabs.last().press('Home');
  await tabs.first().press('ArrowRight');
  assert(await tabs.nth(1).evaluate(el=>el===document.activeElement));
  await tabs.nth(1).press('End');
  await page.emulateMedia({reducedMotion:'reduce'});
  await tabs.last().press('ArrowRight');
  assert.equal(await currentTab.innerText(),'Home');
  await screenshot('tabs-small');
  await page.emulateMedia({reducedMotion:'no-preference'});
  checked('liquid tabs across, reverse, touch takeover, keyboard focus and reduced motion');

  const hours = page.locator('.dw-hours button'), sky = page.locator('.dw-sky');
  const unit = page.locator('.dw-unit'), digits = page.locator('.dw-digits');
  await traceClip('weather',1440,1080,async()=>{
    for (const name of ['sunny','shower','sunset','storm','night','cloudy']) {
      await page.locator('.dw-sky[data-scene='+name+']').waitFor();
      await page.waitForTimeout(620);
      await screenshot('weather-'+name);
    }
    await page.locator('.dw-digits[data-value="66"]').waitFor();
    assert.equal(await page.locator('.dw-range').innerText(),'H 81° · L 61°');
    assert.deepEqual(await hours.evaluateAll(nodes=>nodes.map(b=>b.lastChild.data)),['66°','75°','70°','64°','59°','54°']);
  });
  assert.equal(await digits.getAttribute('data-value'),'19');
  await load(url('weather/index.html')+'?replay',360,710);
  await tap(hours.nth(2));
  await page.locator('.dw-sky[data-scene=shower]').waitFor();
  assert.equal(await page.locator('[data-playing]').count(),0);
  await unit.click();
  assert.equal(await digits.getAttribute('data-value'),'70');
  assert.equal(await page.locator('.dw-precip').textContent(),'30% precip · 15h');
  await page.locator('.dw-live').press('Enter');
  assert.equal(await digits.getAttribute('data-value'),'66');
  await hours.first().press('ArrowLeft');
  await hours.last().press('ArrowLeft');
  await page.emulateMedia({reducedMotion:'reduce'});
  const still = await sky.evaluate(el=>new Promise(resolve=>requestAnimationFrame(()=>resolve(el.toDataURL()))));
  await page.waitForTimeout(190);
  assert.equal(await sky.evaluate((el,frame)=>el.toDataURL()===frame,still),true);
  assert.equal(await sky.getAttribute('data-scene'),'storm');
  assert.equal(await digits.getAttribute('data-value'),'59');
  await screenshot('weather-small');
  await page.emulateMedia({reducedMotion:'no-preference'});
  checked('six weather scenes, unit conversion, mobile touch, live reset, rapid changes and reduced motion');

  // 只将 CLI 输出写进空白页，不借助独立页的启动逻辑。
  async function fragment(id,part,setup,instances=1) {
    const [html,css,js] = extract(id,part);
    fs.writeFileSync(path.join(temp,part+'.html'),`<!doctype html><meta charset="utf-8"><style>body{width:344px;margin:0}${css}</style>
      ${html.repeat(instances)}<script>${js}\n${setup}</script>`);
    await load(url(part+'.html'),360,740);
  }
  await fragment('fluid-tab-bar','liquid-pill',`
    const pill = mountLiquidPill(document.querySelector('canvas'));
    pill.begin(); pill.draw(0,2,.5);
  `);
  assert.deepEqual(await page.evaluate(()=>[pill.covers(285),pill.covers(390),pill.covers(720)]),[true,false,true]);
  await page.evaluate(()=>pill.destroy());
  await fragment('fluid-tab-bar','fluid-tabs',`
    const nodes = [...document.querySelectorAll('.ft-tabs')], changes = [];
    const options = {onChange:i=>changes.push(i)};
    let first = mountFluidTabs(nodes[0],options);
    const second = mountFluidTabs(nodes[1],{index:1});
  `,2);
  await page.evaluate(()=>{
    first.select(2); first.select(0); first.select(0); first.select(4); first.replay();
    first.destroy(); first = mountFluidTabs(nodes[0],options);
  });
  await tabBar.first().locator('button').last().press('Space');
  assert.deepEqual(await page.evaluate(()=>changes),[2,0,2]);
  assert.deepEqual(await currentTab.allInnerTexts(),['Notification','Meetings']);
  await fragment('dither-weather','weather-scene',`
    const scene = mountWeatherScene(document.querySelector('canvas'));
    scene.show('night',0);
  `);
  assert.equal(await sky.getAttribute('data-scene'),'night');
  await page.evaluate(()=>scene.destroy());
  await fragment('dither-weather','dot-temperature',`
    const digits = mountDotTemperature(document.querySelector('canvas'));
    digits.show(21); digits.show(100);
  `);
  assert.equal(await digits.getAttribute('data-value'),'21');
  await page.evaluate(()=>digits.destroy());
  await fragment('dither-weather','hourly-weather',`
    const nodes = [...document.querySelectorAll('.dw-card')], changes = [];
    const options = {index:2,onChange:state=>changes.push(state)};
    let first = mountDitherWeather(nodes[0],options);
    const second = mountDitherWeather(nodes[1],{index:3});
  `,2);
  await page.evaluate(()=>{ first.destroy(); first = mountDitherWeather(nodes[0],options); first.replay(); });
  await unit.first().press('Space');
  assert.deepEqual(await page.evaluate(()=>changes),[{index:2,unit:'F'}]);
  assert.deepEqual(await digits.evaluateAll(nodes=>nodes.map(n=>n.dataset.value)),['70','18']);
  assert.equal(await hours.count(),12);
  checked('all five tab and weather excerpts, separate instances, callbacks and remount');
  await fragment('matrix-upload','dot-progress',`
    const dots = mountDotProgress(document.querySelector('.mu-grid'));
    dots.draw(.68,5.2);
  `);
  assert.equal(await page.getByRole('progressbar').getAttribute('aria-valuenow'),'68');
  await page.evaluate(()=>{ dots.draw(1,0,2.3); dots.destroy(); });
  await fragment('matrix-upload','upload-card',`
    const node = document.querySelector('.mu-card'), jobs = [];
    const options = {sizeMB:600,run:(signal,report)=>new Promise((ok,fail)=>jobs.push({signal,report,ok,fail}))};
    let task = mountMatrixUpload(node,options);
  `);
  await send.click();
  await page.evaluate(()=>jobs[0].report(600,120));
  await page.getByText('Finalizing').waitFor();
  assert.equal(await upload.getAttribute('data-state'),'loading');
  await page.evaluate(()=>jobs[0].fail());
  assert.equal(await send.innerText(),'Retry');
  assert(await send.evaluate(el=>el===document.activeElement));
  await send.press('Enter');
  await send.press('Space');
  assert(await page.evaluate(()=>jobs[1].signal.aborted));
  await send.click();
  await page.evaluate(()=>{ jobs[1].report(600); jobs[1].ok(); });
  assert.equal(await upload.getAttribute('data-state'),'loading');
  await page.evaluate(()=>jobs[2].ok());
  assert.equal(await upload.getAttribute('data-state'),'done');
  await send.click();
  await page.evaluate(()=>{ task.destroy(); task=mountMatrixUpload(node,options); jobs[3].ok(); });
  assert.equal(await upload.getAttribute('data-state'),'idle');
  checked('isolated dots, finalizing, failure, retry, aborted and stale upload promises');
  await fragment('shape-hop-404','shape-hop',`
    const [one,two] = document.querySelectorAll('.sh-mark');
    const left = mountShapeHop(one), right = mountShapeHop(two);
    left.replay(); left.destroy(); mountShapeHop(one);
  `,2);
  await mark.first().press('Space');
  assert.deepEqual(await mark.evaluateAll(nodes=>nodes.map(e=>e.dataset.layout)),['grid','row']);
  await fragment('pixel-water-tracker','pixel-tank',`
    const tank = mountPixelTank(document.querySelector('.pw-tank'));
    tank.draw(1.5,{drain:.7,tilt:5});`);
  assert.equal(await page.locator('canvas').evaluate(c=>c.width),344);
  await page.evaluate(()=>tank.destroy());
  await fragment('pixel-water-tracker','fish-jump',`drawFishJump(document.querySelector('canvas'),1.4);`);
  assert(await page.locator('canvas').evaluate(c=>c.getContext('2d').getImageData(0,0,90,100).data.some(x=>x)));
  await fragment('pixel-water-tracker','water-tracker',`
    const [one,two] = document.querySelectorAll('.pw-card'), changes=[];
    const a = mountWaterTracker(one), b = mountWaterTracker(two);
    a.replay(); a.destroy();
    const c = mountWaterTracker(one,{cups:7,onChange:n=>changes.push(n)});
    c.replay();`,2);
  await page.evaluate(()=>{ const button=one.querySelector('.pw-add'); button.click(); button.click(); one.querySelector('.pw-undo').click(); });
  assert.deepEqual(await page.evaluate(()=>changes),[8,7]);
  assert.deepEqual(await card.evaluateAll(nodes=>nodes.map(e=>e.dataset.cups)),['7','5']);
  checked('isolated logo, tank, fish and water controls, independent instances, bounds and remount');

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
  const lighting = url('lighting/index.html');
  const levels = () => slider.evaluateAll(nodes=>nodes.map(el=>el.valueAsNumber));
  const dawn = [25,70,40,85,15,3200];
  const read = [75,46,24,32,94,5400];
  const waitLevels = expected => page.waitForFunction(values =>
    [...document.querySelectorAll('input')].every((input,i)=>input.valueAsNumber===values[i]),expected);
  const temperature = page.getByRole('slider',{name:'Color temperature'});
  await load(lighting+'?embed',1800,1200);
  assert.deepEqual(await levels(),dawn);
  await screenshot('lighting-dawn');
  const lamp = await bulb(page).boundingBox();
  await page.mouse.move(lamp.x+lamp.width/2,lamp.y+lamp.height*.5);
  await page.mouse.down();
  await page.mouse.move(lamp.x,lamp.y-10,{steps:5});
  await page.mouse.up();
  assert.equal(await bulb(page).inputValue(),'100');
  await bulb(page).press('ArrowDown');
  assert.equal(await bulb(page).getAttribute('aria-valuetext'),'99%');
  const arcBounds = await temperature.boundingBox();
  await page.mouse.click(arcBounds.x+arcBounds.width/2,arcBounds.y+40);
  assert.equal(await temperature.inputValue(),'4250');
  await temperature.press('ArrowRight');
  assert.equal(await temperature.getAttribute('aria-valuetext'),'4300 K');
  await page.locator('.lc-save').click();
  assert.equal(await page.locator('.lc-save').innerText(),'Saved');
  await page.getByText('Read',{exact:true}).click();
  await waitLevels(read);
  await page.getByText('Dawn',{exact:true}).click();
  const custom = [99,70,40,85,15,4300];
  await waitLevels(custom);
  await buttons.click();
  assert(await bulb(page).isDisabled());
  await buttons.click();
  await waitLevels(custom);
  await buttons.click();
  await waitLevels([0,0,0,0,0,4300]);
  await temperature.press('Home');
  await buttons.click();
  await waitLevels([99,70,40,85,15,2000]);
  await page.locator('.lc-plus').click();
  await waitLevels([100,75,45,90,20,2000]);
  await page.locator('.lc-more').click();
  await page.getByText('Dim all by 5%').click();
  await waitLevels([95,70,40,85,15,2000]);
  for (const room of ['Office','Loft','Studio']) {
    await page.locator('.lc-room').click();
    await page.getByText(room,{exact:true}).waitFor();
    await waitLevels(room==='Studio'?custom:dawn);
  }
  await page.locator('.lc-more').click();
  await page.getByText('Reset scene').click();
  await waitLevels(dawn);
  checked('lamp drag, kelvin arc, per-room scene save and reset, power reversal and dimming');
  await page.setViewportSize({width:390,height:780});
  await page.goto(lighting);
  const mobileLamp = await bulb(page).boundingBox();
  const dragLamp = (type,y) => session.send('Input.dispatchTouchEvent',{type,touchPoints:y===undefined?[]:
    [{x:mobileLamp.x+mobileLamp.width/2,y:mobileLamp.y+mobileLamp.height*y}]});
  await dragLamp('touchStart',.2);
  await dragLamp('touchMove',.85);
  await dragLamp('touchCancel');
  assert.equal(await bulb(page).inputValue(),'0');
  await dragLamp('touchStart',.1);
  await dragLamp('touchEnd');
  assert.equal(await bulb(page).inputValue(),'100');
  await page.locator('[data-speed]').click();
  await page.locator('.lc-panel[data-tempo="show"]').waitFor();
  await page.locator('[data-replay]').click();
  await page.locator('.lc-scenes button:nth-child(2)[aria-pressed=true]').waitFor();
  await bulb(page).press('Home');
  await page.waitForTimeout(600);
  assert.equal(await bulb(page).inputValue(),'0');
  await screenshot('lighting-mobile');
  checked('mobile lighting controls, cancelled touch, recapture and playback takeover');
  await page.setViewportSize({width:1800,height:1200});
  const traced = new Promise(resolve=>session.once('Tracing.tracingComplete',resolve));
  await session.send('Tracing.start',{categories:'devtools.timeline,disabled-by-default-devtools.timeline.frame,benchmark',transferMode:'ReportEvents'});
  await page.goto(lighting+'?embed&replay');
  await page.waitForFunction(()=>document.querySelector('.lc-fader input').valueAsNumber>=75);
  await screenshot('lighting-read');
  await page.waitForFunction(()=>[...document.querySelectorAll('.lc-fader input')].every(input=>input.disabled && input.value==='0'));
  await screenshot('lighting-off');
  await page.locator('.lc-room').getByText('Loft').waitFor();
  await page.locator('.lc-save[data-saved]').waitFor();
  await page.waitForFunction(()=>document.querySelector('.lc-kelvin input').valueAsNumber>=6100);
  await screenshot('lighting-saved');
  await page.locator('.lc-panel[data-playing]').waitFor({state:'detached'});
  assert.deepEqual(await levels(),dawn);
  await session.send('Tracing.end');
  await traced;
  summary.lightingTrace = Object.fromEntries(Object.keys(summary.trace).map(name=>[name,events.filter(e=>e.name===name).length]));
  fs.writeFileSync(path.join(outputDir,'lighting-trace.json'),JSON.stringify({traceEvents:events}));
  events.length = 0;
  checked('lighting replay reaches Read, blackout, Saved, temperature peak and Dawn');
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.getByText('Read',{exact:true}).click();
  assert.deepEqual(await levels(),read);
  await page.goto(lighting+'?embed&replay');
  assert.deepEqual(await levels(),dawn);
  assert.equal(await page.locator('.lc-panel').evaluate(node=>node.getAnimations({subtree:true}).length),0);
  await page.goto(url('clock/index.html')+'?embed');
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
  const actions = url('actions/index.html');
  const tile = id => page.locator('[data-mx="'+id+'"]');
  const playing = page.locator('.mx-board[data-playing]');
  await load(actions+'?embed',1080,1350);
  const ids = await page.locator('.mx-board [data-mx]').evaluateAll(nodes=>nodes.map(node=>node.dataset.mx));
  assert.equal(new Set(ids).size,36);
  assert.equal(await page.locator('.mx-board svg').count(),36);
  const endActions = new Promise(resolve=>session.once('Tracing.tracingComplete',resolve));
  await session.send('Tracing.start',{categories:'devtools.timeline,disabled-by-default-devtools.timeline.frame,benchmark',transferMode:'ReportEvents'});
  await page.goto(actions+'?embed&replay');
  await playing.waitFor();
  await screenshot('actions-start');
  await page.waitForTimeout(900);
  await screenshot('actions-turn');
  await playing.waitFor({state:'detached',timeout:16000});
  await session.send('Tracing.end');
  await endActions;
  summary.actionsTrace = Object.fromEntries(Object.keys(summary.trace).map(name=>[name,events.filter(e=>e.name===name).length]));
  fs.writeFileSync(path.join(outputDir,'actions-trace.json'),JSON.stringify({traceEvents:events}));
  events.length = 0;
  assert.equal(await like(page).getAttribute('aria-pressed'),'false');
  assert.equal(await page.locator('.mx[data-state=idle]').count(),6);
  await like(page).click();
  await like(page).press('Space');
  assert.equal(await tile('like-burst').getByRole('status').textContent(),'128 人赞过');
  await tile('count-stepper').getByRole('button',{name:'增加数量'}).dblclick();
  assert.equal(await tile('count-stepper').getByRole('status').textContent(),'数量 5');
  await page.getByRole('checkbox').press('Space');
  assert(await page.getByRole('checkbox').isChecked());
  await tile('segment-glide').getByRole('button',{name:'网格'}).click();
  assert.equal(await tile('segment-glide').locator('[aria-pressed=true]').getAttribute('aria-label'),'网格');
  await tile('page-dots').getByRole('button',{name:'第 4 页'}).press('Enter');
  assert.equal(await tile('page-dots').locator('[aria-pressed=true]').getAttribute('aria-label'),'第 4 页');
  await slider.press('End');
  assert.equal(await slider.inputValue(),'100');
  checked('36 live controls, full replay without submissions, toggle, count, choice and range');
  await load(actions+'?replay',360,780);
  await playing.waitFor();
  const heart = await like(page).boundingBox();
  await session.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:heart.x+heart.width/2,y:heart.y+heart.height/2}]});
  await session.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  await tile('like-burst').locator('[aria-pressed=true]').waitFor();
  assert.equal(await playing.count(),0);
  assert(await page.locator('.mx-demo').evaluate(el=>el.scrollWidth===el.clientWidth));
  await screenshot('actions-mobile');
  const searchButton = tile('search-expand').getByRole('button');
  await searchButton.press('Enter');
  const query = tile('search-expand').getByRole('searchbox');
  assert(await query.evaluate(node=>node===document.activeElement));
  await query.fill('草稿');
  await query.press('Escape');
  assert(await searchButton.evaluate(node=>node===document.activeElement));
  await searchButton.click();
  assert.equal(await query.inputValue(),'草稿');
  await page.locator('[data-speed]').click();
  await page.locator('[data-replay]').click();
  await playing.waitFor();
  await page.emulateMedia({reducedMotion:'reduce'});
  await playing.waitFor({state:'detached'});
  assert.equal(await query.inputValue(),'草稿');
  assert.equal(await like(page).getAttribute('aria-pressed'),'true');
  await like(page).press('Space');
  assert.equal(await tile('like-burst').locator('svg text').first().textContent(),'128');
  checked('touch takeover, narrow layout, search draft, Escape focus and reduced motion during playback');

  // 从隔离安装逐个提取。独立页面没有画廊脚本或其他片段可供回退。
  for (const id of ids) {
    const [markup,style,source] = extract('everyday-actions',id);
    assert.equal(markup.match(/data-mx=/g).length,1);
    fs.writeFileSync(path.join(temp,id+'.html'),`<!doctype html><meta charset="utf-8"><style>${style}</style>${markup}
      <script>${source}
        const host = document.querySelector('.mx');
        const calls = [];
        const options = {run:signal=>new Promise((ok,fail)=>calls.push({signal,ok,fail}))};
        let ui = mountMoment(host,options);
      </script>`);
    await page.goto(url(id+'.html'));
    assert.equal(await tile(id).locator('svg').count(),1,id);
    await tile(id).locator('button,input').first().press(id==='track-slider'?'ArrowRight':'Space');
    await page.evaluate(()=>{ ui.destroy(); ui = mountMoment(host,options); });
    assert.equal(await tile(id).locator('svg').count(),1,id);
  }
  checked('all 36 extracted fragments mount independently and support destroy and remount');
  await page.goto(url('submit-ring.html'));
  const submit = tile('submit-ring'), save = submit.getByRole('button');
  await save.dblclick();
  assert.equal(await page.evaluate(()=>calls.length),1);
  assert.equal(await submit.getAttribute('data-state'),'pending');
  await page.evaluate(()=>calls[0].fail());
  assert.equal(await submit.getAttribute('data-state'),'error');
  assert(await save.evaluate(el=>el===document.activeElement));
  await save.press('Enter');
  await page.evaluate(()=>ui.cancel());
  assert(await page.evaluate(()=>calls[1].signal.aborted));
  await save.click();
  await page.evaluate(()=>calls[1].ok());
  assert.equal(await submit.getAttribute('data-state'),'pending');
  await page.evaluate(()=>calls[2].ok());
  assert.equal(await submit.getAttribute('data-state'),'done');
  await save.click();
  await page.evaluate(()=>{ ui.destroy(); ui = mountMoment(host,options); calls[3].ok(); });
  assert.equal(await submit.getAttribute('data-state'),'idle');
  await page.emulateMedia({reducedMotion:'no-preference'});
  checked('submission double-click, rejection, retry, cancellation and late completion after remount');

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
  for (const [id,selector,mount,value] of [['light-fader','.lc-fader','mountLightFader',44],['kelvin-arc','.lc-kelvin','mountKelvinArc',4100]]) {
    const [markup,style,source] = extract('scene-lighting-panel',id);
    fs.writeFileSync(path.join(temp,id+'.html'),`<!doctype html><style>body{width:240px}${style}</style>${markup}
      <script>${source}
        const demo = ${mount}(document.querySelector('${selector}'),v=>window.received=v);
        demo.draw(${value});
      </script>`);
    await page.goto(url(id+'.html'));
    assert.equal(await slider.inputValue(),String(value));
    await slider.press('End');
    assert.equal(await page.evaluate(()=>window.received),Number(await slider.getAttribute('max')));
    assert(await page.locator('canvas').evaluate(el=>el.width===240));
  }
  const [panel,panelCSS,panelJS] = extract('scene-lighting-panel','scene-switch');
  fs.writeFileSync(path.join(temp,'lighting-pair.html'),`<!doctype html><style>${panelCSS}</style>${panel}${panel}
    <script>${panelJS}
      const panels = [...document.querySelectorAll('.lc-panel')].map(node=>mountLighting(node));
    </script>`);
  await load(url('lighting-pair.html'),700,990);
  await page.evaluate(()=>{ panels[0].replay(); panels[0].destroy(); mountLighting(document.querySelector('.lc-panel')); });
  await buttons.first().click();
  assert(await bulb(page).first().isDisabled());
  assert(await bulb(page).last().isEnabled());
  checked('isolated fader, color temperature and two remounted lighting panels');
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
  await checkPrimitives({page,load,url,temp,installed,extract,checked,screenshot,tap,session,events,summary});
  assert.deepEqual(summary.network,{externalRequests:[],failedRequests:[],badResponses:[],consoleErrors:[],pageErrors:[]});
  checked('no external network requests or script errors');
} finally {
  await evidence?.close();
  fs.mkdirSync(outputDir,{recursive:true});
  fs.writeFileSync(path.join(outputDir,'summary.json'),JSON.stringify(summary,null,2));
  fs.rmSync(temp,{recursive:true,force:true,maxRetries:3});
}
