import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { execFileSync } from 'node:child_process';
import { createInstaller, repositoryRoot } from '../../install.mjs';
import { openEvidenceBrowser } from './visual-refinement.mjs';
import { finishMotion, observeGallery, waitForPreviews } from './motion-gallery.mjs';
import { checkPrimitives } from './motion-primitives.mjs';
import { everydayCells, halfCells, dashboardIds } from '../ui-motion-ids.mjs';
import { prefix } from '../../skills/dev/dev-ui-motion/scripts/motion.mjs';
import { checkHalfSecond } from './half-second-actions.mjs';
import { checkDashboardMotion } from './dashboard-motion.mjs';
import { checkDateRangePicker } from './date-range-picker.mjs';
import { checkMotionFields } from './motion-fields.mjs';
import { checkAgentProgressPill } from './agent-progress-pill.mjs';

const temp = fs.mkdtempSync(path.join(os.tmpdir(),'skills-hub-motion-'));
const outputDir = process.env.UI_MOTION_OUTPUT || path.join(repositoryRoot,'temp/skills-hub/dev/ui-motion/browser');
const summary = { checks: [] };
const eventsLog = [];
let evidence, failure;
try {
  const installer = createInstaller({repository:repositoryRoot});
  installer.apply(installer.catalog().filter(s=>s.name==='dev-ui-motion'),temp);
  const installed = path.join(temp,'.agents/skills/dev-ui-motion');
  const url = file => pathToFileURL(path.join(temp,file)).href;
  const gallery = url('.agents/skills/dev-ui-motion/assets/gallery/index.html');
  for (const [dir,name] of [
    ['date-time/sunrise-time-picker','clock'],
    ['sliders/scene-lighting-panel','lighting'],
    ['progress/matrix-upload','upload'],['feedback/shape-hop-404','missing'],
    ['progress/rolling-logo-loader','loader'],
    ['visualization/pixel-water-tracker','water'],
    ['navigation/fluid-tab-bar','tabs'],['visualization/dither-weather','weather'],
    ['navigation/droplet-ripple-dock','droplet'],['switches/pixel-particle-switch','pixel']
  ]) {
    fs.cpSync(path.join(installed,'assets/components',dir),path.join(temp,name),{recursive:true});
  }
  const entries = JSON.parse(fs.readFileSync(path.join(installed,'assets/gallery/catalog.js'),'utf8').trim().slice(prefix.length,-1));
  for (const id of [...everydayCells, ...halfCells, ...dashboardIds, 'responsive-report-shell', 'agent-activity-ring', 'agent-progress-pill', 'date-range-picker', 'two-factor-setup', 'duration-wheel']) {
    const entry = entries.find(e => e.id === id);
    fs.cpSync(path.join(installed,'assets/components',entry.category,id),path.join(temp,id),{recursive:true});
  }
  const openItem = (id, params='?embed', width=590, height=393) => load(url(id+'/index.html')+params,width,height);
  evidence = await openEvidenceBrowser({siteRoot:temp,outputDir,summary});
  const {context,page,screenshot} = evidence;
  const markGallery = await observeGallery(page, eventsLog);
  const checked = label => { summary.checks.push(label); console.log('PASS',label); };
  const buttons = page.getByRole('switch');
  const slider = page.getByRole('slider');
  const waitFrames = async options => {
    await waitForPreviews(page, options);
    markGallery();
  };
  const load = async (href,width,height) => {
    if (page.url().includes('/gallery/index.html')) {
      await waitFrames();
      await page.goto('about:blank');
    }
    await page.setViewportSize({width,height});
    await page.goto(href);
    if (href.startsWith(gallery)) markGallery('navigation-returned');
    await page.evaluate(()=>document.fonts.ready);
    if (href.startsWith(gallery)) await waitFrames({ first: true });
  };
  const frameOf = scope => scope.frameLocator('iframe.ready').first();

  // 1) B1 验证：禁止嵌入 (frame-src 'none') 和单项脚本故障时，卡片独立链接始终可见、可聚焦、可点击，其余卡片仍可用。
  const restricted = path.join(temp,'restricted');
  fs.cpSync(path.join(installed,'assets'),restricted,{recursive:true});
  const cspGallery = path.join(restricted,'gallery/index.html');
  fs.writeFileSync(cspGallery,fs.readFileSync(cspGallery,'utf8').replace('<head>',
    `<head><meta http-equiv="Content-Security-Policy" content="frame-src 'none'">`));
  await page.setViewportSize({width:900,height:760});
  await page.goto(url('restricted/gallery/index.html'));
  const clockTitle = '昼夜弧形时间选择器';
  const cspClock = page.locator('article').filter({hasText:clockTitle});
  assert.equal(await cspClock.locator('iframe.ready').count(),0);
  const cspLink = cspClock.locator('.standalone');
  await cspLink.focus();
  assert(await cspLink.evaluate(el=>el===document.activeElement && el.getBoundingClientRect().width>20));
  const cspNewPage = context.waitForEvent('page');
  await cspLink.click();
  const cspSeparate = await cspNewPage;
  await cspSeparate.getByRole('slider').waitFor({timeout:5000});
  await cspSeparate.close();
  await page.goto('about:blank');
  // 仅消费本次刻意注入的 frame-src 'none' 预期拦截日志，其余控制台错误仍严格失败。
  const cspUrl = url('restricted/gallery/index.html');
  assert(summary.network.consoleErrors.length >= 1);
  assert(summary.network.consoleErrors.every(e => e.page === cspUrl && e.text.includes("frame-src 'none'")));
  summary.network.consoleErrors.length = 0;

  const broken = path.join(temp,'broken');
  fs.cpSync(path.join(installed,'assets'),broken,{recursive:true});
  fs.writeFileSync(path.join(broken,'components/date-time/sunrise-time-picker/script.js'),'// 模拟脚本未就绪\n');
  await page.setViewportSize({width:1280,height:940});
  await page.goto(url('broken/gallery/index.html'));
  const brokenClock = page.locator('article').filter({hasText:clockTitle});
  const brokenActions = page.locator('article').filter({hasText:'点赞爆发计数'});
  await frameOf(brokenActions).locator('.mx').waitFor({timeout:5000});
  assert.equal(await brokenClock.locator('iframe.ready').count(),0);
  assert.equal(await brokenClock.locator('iframe').evaluate(el=>getComputedStyle(el).visibility),'hidden');
  assert(await brokenClock.locator('.standalone').isVisible());
  await brokenClock.locator('.placeholder').filter({hasText:'请点击 ↗ 独立打开'}).waitFor({timeout:5000});
  await frameOf(brokenActions).locator('.mx').getByRole('button',{name:'点赞',exact:true}).click();
  await page.goto('about:blank');
  checked('blocked CSP and failed component iframe keep visible focusable standalone link, show timeout hint and keep peers interactive');

  // 2) 在停用可见性通知的窄窗口中验证画廊直接以 iframe 加载组件独立页，不依赖生成副本。
  await page.addInitScript(() => {
    if (location.search === '?no-io') {
      window.IntersectionObserver = class { observe() {} disconnect() {} };
    }
  });
  await load(gallery+'?no-io',656,888);
  assert.equal(await page.locator('#primitives').count(),0);
  assert.equal(await page.locator('select').count(),0);
  assert.equal(await page.locator('nav button').first().innerText(),'全部');
  assert.equal(await page.locator('#list > article').count(),entries.length);
  await page.evaluate(()=>scrollBy(0,document.querySelector('.preview').getBoundingClientRect().top-120));
  const clockCard = page.locator('article').filter({hasText:clockTitle});
  const lightingCard = page.locator('article').filter({hasText:'光感场景调灯面板'});
  const toggleCard = page.locator('article').filter({hasText:'像素粒子主题开关'});
  const actionsCard = page.locator('article').filter({hasText:'点赞爆发计数'});
  const clockFrame = frameOf(clockCard);
  const actionsFrame = frameOf(actionsCard);
  await clockFrame.getByRole('slider').waitFor({timeout:5000});
  await actionsFrame.locator('.mx').waitFor({timeout:5000});
  assert.match(await clockCard.locator('iframe.ready').getAttribute('src'),/\.\.\/components\/date-time\/sunrise-time-picker\/index\.html\?embed/);
  for (const control of [clockFrame.locator('.wake'),actionsFrame.locator('.mx')]) {
    const bounds = await control.boundingBox();
    assert(bounds.width>200 && bounds.width<620 && bounds.height>100);
  }
  await screenshot('gallery-narrow');
  const arc = await clockFrame.locator('.wake-arc').boundingBox();
  await page.mouse.move(arc.x+arc.width*.55,arc.y+arc.height/2);
  await page.mouse.down();
  await page.mouse.move(arc.x+arc.width/2,arc.y+arc.height/2,{steps:5});
  await page.mouse.up();
  assert.equal(await clockFrame.getByRole('slider').inputValue(),'720');
  await clockFrame.getByRole('slider').press('ArrowRight');
  assert.equal(await clockFrame.getByRole('slider').inputValue(),'721');
  await clockCard.locator('.open').click();
  const overlay = page.getByRole('dialog');
  const overlayFrame = frameOf(overlay);
  assert.equal(await overlayFrame.getByRole('slider').inputValue(),'140');
  // S7: 在子 iframe 内交互后按 Escape，外层弹窗关闭、节点卸载且焦点回到原卡片按钮。
  await overlayFrame.getByRole('slider').press('ArrowRight');
  assert.equal(await overlayFrame.getByRole('slider').inputValue(),'141');
  await overlay.locator('.tools .replay').click();
  await overlayFrame.getByRole('slider').waitFor();
  await overlayFrame.getByRole('slider').press('Escape');
  await overlay.waitFor({state:'hidden'});
  assert.equal(await page.locator('dialog iframe').count(),0);
  assert(await clockCard.locator('.open').evaluate(el=>el===document.activeElement));
  assert.equal(await clockFrame.getByRole('slider').inputValue(),'721');
  await actionsCard.scrollIntoViewIfNeeded();
  const like = scope => scope.locator('.mx').getByRole('button',{name:'点赞',exact:true});
  await like(actionsFrame).click();
  assert.equal(await like(actionsFrame).getAttribute('aria-pressed'),'true');
  // B2: 卡片已有操作后重播再接管，应保留原实例并回到原状态后响应新按键。
  await actionsCard.locator('.info .replay').click();
  await actionsFrame.locator('.mx[data-playing]').waitFor();
  await like(actionsFrame).press('Space');
  assert.equal(await actionsFrame.locator('[data-playing]').count(),0);
  assert.equal(await like(actionsFrame).getAttribute('aria-pressed'),'false');
  await like(actionsFrame).click();
  assert.equal(await like(actionsFrame).getAttribute('aria-pressed'),'true');
  await actionsCard.locator('.open').click();
  assert.equal(await like(overlayFrame).getAttribute('aria-pressed'),'false');
  await overlay.locator('.tools .replay').click();
  await overlayFrame.locator('.mx[data-playing]').waitFor();
  await like(overlayFrame).press('Space');
  assert.equal(await like(overlayFrame).getAttribute('aria-pressed'),'true');
  assert.equal(await overlayFrame.locator('[data-playing]').count(),0);
  await like(overlayFrame).press('Escape');
  await overlay.waitFor({state:'hidden'});
  assert.equal(await page.locator('dialog iframe').count(),0);
  assert.equal(await like(actionsFrame).getAttribute('aria-pressed'),'true');
  for (const [title,control,attribute,initial,changed] of [
    ['404 图形跳跃换位','.sh-mark','aria-pressed','false','true'],
    ['点阵粒子上传进度','.mu-head button','aria-label','Upload','Cancel upload'],
    ['门户滚动加载球','.rl-toggle','aria-pressed','false','true'],
    ['像素饮水记录卡','.pw-add','aria-disabled','false','true'],
    ['流体胶囊标签栏','.ft-tabs button:last-child','aria-current',null,'page'],
    ['抖色点阵天气卡','.dw-hours button:last-child','aria-pressed','false','true']
  ]) {
    const card = page.locator('article').filter({hasText:title});
    await card.scrollIntoViewIfNeeded();
    const cardFrame = frameOf(card);
    const button = cardFrame.locator(control);
    await button.waitFor({timeout:5000});
    const count = control === '.pw-add' ? 3 : 1;
    for (let i=0; i<count; i++) await button.press('Space');
    assert.equal(await button.getAttribute(attribute),changed);
    await card.locator('.open').click();
    assert.equal(await overlayFrame.locator(control).getAttribute(attribute),initial);
    await overlay.locator('.tools .replay').click();
    await overlayFrame.locator('[data-playing]').waitFor();
    if (title === '流体胶囊标签栏' || title === '抖色点阵天气卡') {
      // R2-4: 回放中首次 Escape 仅接管回放，第二次 Escape 才关闭详情并恢复焦点。
      await overlayFrame.locator(control).focus();
      await page.keyboard.press('Escape');
      assert.equal(await overlayFrame.locator('[data-playing]').count(),0);
      assert(await overlay.isVisible());
      await page.keyboard.press('Escape');
      await overlay.waitFor({state:'hidden'});
      assert.equal(await page.locator('dialog iframe').count(),0);
      assert(await card.locator('.open').evaluate(el=>el===document.activeElement));
    } else {
      await overlayFrame.locator(control).press('Enter');
      assert.equal(await overlayFrame.locator('[data-playing]').count(),0);
      await overlay.locator('.close').click();
      assert.equal(await page.locator('dialog iframe').count(),0);
    }
    assert.equal(await button.getAttribute(attribute),changed);
    await card.locator('.info .replay').click();
    await cardFrame.locator('[data-playing]').waitFor();
    assert.equal(await card.locator('iframe').count(),1);
  }
  checked('shape, upload, loader, water, tabs and weather gallery iframe controls, separate details, live replay and Escape');
  await lightingCard.scrollIntoViewIfNeeded();
  const lightingFrame = frameOf(lightingCard);
  await lightingFrame.getByRole('switch').waitFor({timeout:5000});
  const lampBounds = await lightingFrame.locator('.lc-panel').boundingBox();
  assert(lampBounds.width>300 && lampBounds.width<600 && lampBounds.height>100);
  const bulb = container => container.getByRole('slider',{name:'Bulb'});
  await bulb(lightingFrame).press('ArrowUp');
  assert.equal(await bulb(lightingFrame).inputValue(),'26');
  await lightingCard.locator('.open').click();
  const detail = page.getByRole('dialog');
  assert.equal(await bulb(overlayFrame).inputValue(),'25');
  await detail.locator('.tools .replay').click();
  await overlayFrame.locator('.lc-panel[data-playing]').waitFor();
  await bulb(overlayFrame).press('End');
  assert.equal(await bulb(overlayFrame).inputValue(),'100');
  await detail.locator('.close').click();
  assert.equal(await page.locator('dialog iframe').count(),0);
  assert.equal(await bulb(lightingFrame).inputValue(),'26');
  await lightingCard.locator('.info .replay').click();
  await lightingFrame.locator('.lc-panel[data-playing]').waitFor();
  await toggleCard.scrollIntoViewIfNeeded();
  const toggleFrame = frameOf(toggleCard);
  const trackBounds = await toggleFrame.locator('.pp-track').boundingBox();
  assert(trackBounds.width>300 && trackBounds.width<600 && trackBounds.height>100);
  await toggleFrame.getByRole('switch').click();
  assert.equal(await toggleFrame.getByRole('switch').getAttribute('aria-checked'),'true');
  await toggleCard.locator('.open').click();
  await detail.locator('.tools .replay').click();
  await detail.locator('.close').click();
  assert.equal(await page.locator('dialog iframe').count(),0);
  assert.equal(await toggleFrame.getByRole('switch').getAttribute('aria-checked'),'true');
  checked('narrow offline gallery directly embeds standalone HTML without IntersectionObserver');

  // 3) 桌面画廊、按用途精确搜索、复制反馈、滚动隔离、轻退与移动横滑。
  await load(gallery,1280,940);
  await clockFrame.getByRole('switch').waitFor({timeout:5000});
  await waitFrames();
  await screenshot('gallery');
  assert.equal(await clockCard.locator('.standalone').evaluate(a=>a.href),
    url('.agents/skills/dev-ui-motion/assets/components/date-time/sunrise-time-picker/index.html'));
  // S7: 打开弹窗后在遮罩上滚轮不滚动背景页。
  await page.evaluate(()=>scrollTo(0,320));
  const beforeScroll = await page.evaluate(()=>window.scrollY);
  await clockCard.locator('.open').click();
  await overlayFrame.getByRole('switch').waitFor({timeout:5000});
  await page.mouse.move(10,10);
  await page.mouse.wheel(0,400);
  await page.waitForTimeout(80);
  assert.equal(await page.evaluate(()=>window.scrollY),beforeScroll);
  // S1: 用测试替身验证目录与提取命令复制、连点不卡死、切换条目清空状态及拒绝降级。
  await page.evaluate(()=>{
    window.__copied = [];
    window.__rejectCopy = false;
    Object.defineProperty(navigator,'clipboard',{configurable:true,value:{
      writeText: text => window.__rejectCopy ? Promise.reject(new Error('denied')) : (window.__copied.push(text), Promise.resolve())
    }});
  });
  const folderCopy = detail.locator('aside .copy').first();
  await folderCopy.click();
  assert.equal(await folderCopy.innerText(),'已复制');
  await page.waitForTimeout(150);
  await folderCopy.click();
  assert.equal(await folderCopy.innerText(),'已复制');
  await page.waitForTimeout(1350);
  assert.equal(await folderCopy.innerText(),'复制');
  const extractCopy = detail.locator('details[open] .copy').first();
  await extractCopy.click();
  assert.equal(await extractCopy.innerText(),'已复制');
  assert.deepEqual(await page.evaluate(()=>window.__copied),[
    'assets/components/date-time/sunrise-time-picker/',
    'assets/components/date-time/sunrise-time-picker/',
    'node scripts/motion.mjs extract sunrise-time-picker shell'
  ]);
  await page.evaluate(()=>{ window.__rejectCopy = true; document.execCommand = () => false; });
  await extractCopy.click();
  assert.equal(await extractCopy.innerText(),'请手动复制');
  assert.equal(await page.evaluate(()=>getSelection().toString()),'node scripts/motion.mjs extract sunrise-time-picker shell');
  await page.evaluate(()=>{ window.__rejectCopy = false; });
  await folderCopy.click();
  assert.equal(await folderCopy.innerText(),'已复制');
  // R2-2: 过期异步复制拒绝（跨条目、同条目乱序、关闭后拒绝）均不得调用降级、修改选区或覆盖状态。
  await page.evaluate(()=>{
    window.__deferred = [];
    window.__execCalls = 0;
    document.execCommand = () => { window.__execCalls += 1; return true; };
    Object.defineProperty(navigator,'clipboard',{configurable:true,value:{
      writeText: text => new Promise((resolve,reject)=>window.__deferred.push({text,resolve,reject}))
    }});
  });
  await folderCopy.click();
  await page.mouse.click(4,4);
  await detail.waitFor({state:'hidden'});
  await page.locator('dialog iframe').waitFor({state:'detached'});
  await actionsCard.locator('.open').click();
  await overlayFrame.locator('.mx').waitFor({timeout:5000});
  assert.equal(await folderCopy.innerText(),'复制');
  await folderCopy.click();
  await page.evaluate(()=>{ window.__deferred[1].resolve(); window.__deferred[0].reject(new Error('stale A')); });
  await page.waitForTimeout(40);
  assert.equal(await page.evaluate(()=>window.__execCalls),0);
  assert.equal(await folderCopy.innerText(),'已复制');
  await folderCopy.click();
  await folderCopy.click();
  await page.evaluate(()=>{ window.__deferred[3].resolve(); window.__deferred[2].reject(new Error('stale same')); });
  await page.waitForTimeout(40);
  assert.equal(await page.evaluate(()=>window.__execCalls),0);
  assert.equal(await folderCopy.innerText(),'已复制');
  await folderCopy.click();
  await detail.locator('.close').click();
  await page.evaluate(()=>{ window.__deferred[4].reject(new Error('stale closed')); });
  await page.waitForTimeout(40);
  assert.equal(await page.evaluate(()=>window.__execCalls),0);

  // R2-1: 长列表滚动后仅改变窗口高度，不跳回顶部也不卸载当前卡片 iframe。
  await page.evaluate(()=>scrollTo(0,1200));
  await waitFrames();
  const scrollBeforeResize = await page.evaluate(()=>window.scrollY);
  const mountedBefore = await page.evaluate(()=>{
    const frame = [...document.querySelectorAll('#list iframe.ready')].find(f=>{
      const r = f.getBoundingClientRect();
      return r.top >= 0 && r.bottom <= innerHeight;
    });
    window.__keptFrame = frame;
    return !!frame;
  });
  assert(mountedBefore);
  await page.setViewportSize({width:1280,height:720});
  await page.waitForTimeout(60);
  assert.equal(await page.evaluate(()=>window.scrollY),scrollBeforeResize);
  assert.equal(await page.evaluate(()=>window.__keptFrame?.isConnected),true);
  await page.setViewportSize({width:1280,height:940});
  await page.evaluate(()=>scrollTo(0,0));
  // 回顶会重新挂载首屏，立即换分类会在本地脚本尚未完成时移除新帧。
  await waitFrames({ first: true });

  // R2-3: 直接点入兄弟卡片 iframe 时，自动收起另一张卡片的非模态浮层且保留草稿。
  await page.locator('nav').getByText('弹窗与浮层').click();
  await waitFrames();
  const popoverCard = page.locator('article').filter({hasText:'按钮展开编辑浮层'});
  const dialogCard = page.locator('article').filter({hasText:'淡入缩放弹窗'});
  const popoverFrame = frameOf(popoverCard);
  const dialogFrame = frameOf(dialogCard);
  await popoverFrame.locator('.launch').click();
  await popoverFrame.locator('textarea').fill('sibling-draft');
  await dialogFrame.locator('.launch').click();
  assert.equal(await dialogFrame.locator('.launch').getAttribute('aria-expanded'),'true');
  await popoverFrame.locator('.launch[aria-expanded="false"]').waitFor({timeout:2000});
  await popoverFrame.locator('.launch').click();
  assert.equal(await popoverFrame.locator('textarea').inputValue(),'sibling-draft');
  await page.locator('nav').getByText('全部').click();
  await waitFrames();

  const queryBox = page.getByRole('searchbox');
  const byId = id => page.locator('article').filter({has:page.locator('a[href*="/'+id+'/index.html"]')});
  for (const query of ['点赞 提交','半秒第12格','第11格','needs']) {
    await queryBox.fill(query);
    assert.equal(await page.locator('article').count(), 0);
    assert.match(await page.locator('#empty p').innerText(), /无匹配/);
  }
  for (const [query, card, id, part] of [
    ['验证码 粘贴', byId('otp-entry'), 'otp-entry', 'otp-entry'],
    ['滚动加载球', page.locator('article').filter({hasText:'门户滚动加载球'}), 'rolling-logo-loader', 'rolling-logo'],
    ['保存 重试', byId('submit-ring'), 'submit-ring', 'submit-ring'],
    ['点赞 计数', actionsCard, 'like-burst', 'like-burst'],
    ['拖动 时间', clockCard, 'sunrise-time-picker', 'arc-slider']
  ]) {
    await queryBox.fill(query);
    await card.locator('iframe.ready').waitFor();
    const href = await card.locator('.standalone').getAttribute('href');
    assert.equal(new URL(href, gallery).searchParams.get('part'), id === part ? null : part);
    assert.equal(new URL(await card.locator('iframe').getAttribute('src'), gallery).searchParams.get('part'), id === part ? null : part);
    await card.locator('.open').click();
    assert.equal(await detail.locator('.standalone').getAttribute('href'), href);
    await extractCopy.click();
    const copied = await page.evaluate(() => {
      const last = window.__deferred.at(-1);
      last.resolve();
      return last.text;
    });
    assert.equal(copied, 'node scripts/motion.mjs extract ' + id + ' ' + part);
    await overlayFrame.locator('body').waitFor({state:'attached'});
    await detail.locator('.close').click();
  }
  checked('direct component queries, named subparts and copied commands');
  for (const [query,id] of [['菜单 叉','menu-cross'],['铃铛','bell-notify'],['提交 等待','submit-ring'],['图钉','pin-lift']]) {
    await queryBox.fill(query);
    const card = byId(id);
    await frameOf(card).locator('[data-mx="'+id+'"]').waitFor();
    assert.equal(await card.locator('.standalone').getAttribute('href'),'../components/'+(id==='bell-notify'?'feedback':id==='menu-cross'?'navigation':'buttons')+'/'+id+'/index.html');
    await waitFrames();
  }
  await byId('pin-lift').locator('.open').click();
  await overlayFrame.locator('[data-mx="pin-lift"]').waitFor();
  assert.match(await detail.locator('details[open] code').innerText(),/extract pin-lift pin-lift/);
  await screenshot('actions-filter');
  await page.mouse.click(4,4);
  await detail.waitFor({state:'hidden'});
  await page.getByRole('searchbox').fill('数字滚动');
  await clockFrame.getByRole('switch').waitFor({timeout:5000});
  await waitFrames();
  await clockCard.locator('.open').click();
  assert.match(await detail.locator('details[open] code').first().innerText(),/extract sunrise-time-picker rolling-digits/);
  await overlayFrame.getByRole('switch').waitFor({timeout:5000});
  await detail.locator('.tempo').click();
  await overlayFrame.locator('[data-tempo="show"]').waitFor();
  await screenshot('detail');
  await detail.locator('.close').click();
  await page.getByRole('searchbox').fill('no-match-89234');
  await page.locator('#empty button').click();
  await clockFrame.getByRole('switch').waitFor({timeout:5000});
  await waitFrames();
  await page.locator('nav').getByText('开关与切换').click();
  await waitFrames();
  await page.setViewportSize({width:360,height:780});
  await toggleFrame.getByRole('switch').waitFor({timeout:5000});
  await waitFrames();
  assert(await page.evaluate(()=>{
    const navRect = document.querySelector('nav').getBoundingClientRect();
    const activeRect = document.querySelector('nav [aria-pressed="true"]').getBoundingClientRect();
    return document.documentElement.scrollWidth <= innerWidth &&
      activeRect.left >= navRect.left - 1 && activeRect.right <= navRect.right + 1;
  }));
  await screenshot('gallery-mobile');
  await page.locator('nav button').first().click();
  await waitFrames();
  for (const [term, selector] of [['像素粒子', '.pp-track'], ['液滴跃迁', '.dr-scene']]) {
    await page.getByRole('searchbox').fill(term);
    const card = page.locator('article').filter({hasText:term});
    await frameOf(card).locator(selector).waitFor();
    await card.locator('.replay').click();
    await frameOf(card).locator(selector+'[data-playing]').waitFor();
    await card.locator('.open').click();
    await overlayFrame.locator(selector).waitFor();
    await detail.locator('.tempo').click();
    await detail.locator('.tools .replay').click();
    await overlayFrame.locator('[data-playing]').waitFor();
    await overlayFrame.locator(selector === '.pp-track' ? selector : '.dr-deck button:last-child').click();
    assert.equal(await overlayFrame.locator('[data-playing]').count(),0);
    await screenshot(selector.slice(1)+'-detail');
    await detail.locator('.close').click();
    await waitFrames();
  }
  await page.setViewportSize({ width: 320, height: 728 });
  await queryBox.fill('Agent 加载圈');
  const activityCard = byId('agent-activity-ring');
  for (const scope of [activityCard, detail]) {
    if (scope === detail) await activityCard.locator('.open').click();
    const frame = frameOf(scope);
    await frame.locator('.agent-ring').waitFor();
    assert(await frame.locator('html').evaluate(el => el.scrollWidth <= innerWidth && el.scrollHeight <= innerHeight + 1));
    // 初始页已经显示终端。先切到等待，确保下次终端状态来自 iframe 收到的重播消息。
    await frame.getByRole('button',{name:'等待'}).click();
    await frame.locator('.agent-ring[data-activity="waiting"]').waitFor();
    await scope.locator('.replay').first().click();
    await frame.locator('.agent-ring[data-activity="terminal"]').waitFor();
    await frame.getByRole('button',{name:'Python'}).press('Space');
    assert.equal((await frame.getByRole('status').textContent()).trim(), '正在运行 Python');
    assert.equal(await frame.locator('.activity-context').evaluate(n => n.getAnimations().length), 0);
  }
  await detail.locator('.close').click();
  await waitFrames();
  for (const { id, narrowHeight } of entries.filter(e => e.narrowHeight)) {
    await queryBox.fill(id);
    const card = byId(id);
    for (const scope of [card, detail]) {
      if (scope === detail) await card.locator('.open').click();
      const preview = scope.locator('.preview');
      await preview.locator('iframe.ready').waitFor();
      assert(await preview.evaluate((el, h) => el.clientHeight >= h - 2 && el.offsetWidth <= el.parentElement.clientWidth, narrowHeight), id);
      await frameOf(scope).locator('body').evaluate(() => document.fonts.ready);
      assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), id);
      await frameOf(scope).locator('html').evaluate(async el => {
        const transitions = el.getAnimations({ subtree: true }).filter(a => a instanceof CSSTransition);
        await Promise.allSettled(transitions.map(a => a.finished));
      });
      const fits = await frameOf(scope).locator('html').evaluate(el =>
        el.scrollHeight <= innerHeight + 1 && el.scrollWidth <= innerWidth + 1);
      assert(fits, id + ' overflows the narrow preview');
    }
    await detail.locator('.close').click();
    await waitFrames();
  }
  checked('file gallery, component search, copy race/fallback, resize scroll stability, sibling dismiss, scroll lock, light-dismiss, tempo and mobile');

  // S5: 核对天气卡在 3:2 窄嵌入和 640px 边界下无额外纵向滚动条。
  for (const [w,h] of [[336,223],[588,391],[640,426],[641,427]]) {
    await load(url('weather/index.html')+'?embed',w,h);
    assert(await page.evaluate(()=>document.documentElement.scrollHeight <= window.innerHeight),`weather overflow at ${w}x${h}`);
  }
  checked('dither-weather embed fits without vertical scroll at narrow and 640px viewports');
  // 真实时间回放，采集浏览器呈现和绘制事件。绝对数量受硬件、并行负载和截图影响。
  const session = await context.newCDPSession(page);
  const events = [];
  const traceKeys = ['DrawFrame','DroppedFrame','Paint','Layout','RasterTask'];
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
    summary[name+'Trace'] = Object.fromEntries(traceKeys.map(key=>[key,events.filter(e=>e.name===key).length]));
    fs.writeFileSync(path.join(outputDir,name+'-trace.json'),JSON.stringify({traceEvents:events}));
    events.length = 0;
  }
  const tap = async element => {
    const {x,y,width,height} = await element.boundingBox();
    await session.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:x+width/2,y:y+height/2}]});
    await session.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  };
  for (const [width,height] of [[590,393],[430,287]]) {
    await openItem('agent-activity-ring','?embed&replay',width,height);
    const ring = page.locator('.agent-ring');
    await page.locator('[data-activity="terminal"]').waitFor();
    await tap(page.getByRole('button',{name:'Python'}));
    await page.locator('[data-activity="python"]').waitFor();
    assert.equal(await page.locator('.activity-context').evaluate(n => n.getAnimations().length),0);
    assert(await page.evaluate(()=>document.documentElement.scrollWidth===innerWidth && document.body.scrollHeight<=innerHeight+1));
    await page.emulateMedia({reducedMotion:'reduce',forcedColors:'active'});
    await page.waitForFunction(()=>!document.querySelector('.agent-ring').getAnimations({subtree:true}).length);
    assert.equal(await ring.locator('.ar-python').evaluate(n=>getComputedStyle(n).opacity),'1');
    await page.emulateMedia({reducedMotion:'no-preference',forcedColors:'none'});
  }
  const loaderStage = page.locator('.rl-stage');
  const loaderButton = page.getByRole('button',{name:'暂停动画'});
  await traceClip('loader',1512,764,async()=>{
    assert.equal(await page.getByRole('status').innerText(),'正在加载门户');
    await screenshot('loader-running');
  });
  await load(url('loader/index.html'),320,640);
  assert.equal((await page.locator('.rl-track').boundingBox()).width,272);
  await loaderStage.evaluate(el=>{
    for (const a of el.getAnimations({subtree:true})) a.currentTime=5100;
  });
  await page.locator('[data-replay]').click();
  await page.waitForFunction(()=>document.querySelector('.rl-ball').getAnimations()[0].currentTime>100);
  assert(await loaderStage.evaluate(el=>el.hasAttribute('data-playing')));
  await page.setViewportSize({width:320,height:240});
  await tap(loaderButton);
  await page.locator('.rl-stage[data-paused]').waitFor();
  const motionTimes = () => loaderStage.evaluate(async el=>{
    const animations=el.getAnimations({subtree:true});
    // CSS 暂停要等下一帧才生效，切速前后都读取已稳定的时间。
    await Promise.all(animations.map(a=>a.ready));
    return animations.map(a=>[a.effect.getComputedTiming().duration,a.effect.getComputedTiming().progress,a.playState]);
  });
  const original = await motionTimes();
  assert.equal(original.length,3);
  assert(original.every(([duration])=>duration===4800));
  await page.locator('[data-tempo]').press('Enter');
  for (const [duration,progress,state] of await motionTimes()) {
    assert.equal(duration,7200);
    assert.equal(state,'paused');
    assert(Math.abs(progress-original[0][1])<.001);
  }
  await page.locator('[data-replay]').dblclick();
  assert.equal(await loaderButton.getAttribute('aria-pressed'),'false');
  await page.locator('.rl-stage[data-playing]').waitFor();
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.locator('[data-playing]').waitFor({state:'detached'});
  assert.deepEqual(await motionTimes(),[]);
  assert(await page.getByRole('status').isVisible());
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth && document.documentElement.scrollHeight<=innerHeight));
  await screenshot('loader-reduced');
  await page.emulateMedia({reducedMotion:'no-preference'});
  assert.equal((await motionTimes()).length,3);
  checked('portal loader touch pause, phase-preserving tempo, rapid replay and live reduced motion');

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
    // 回落到六杯只持续约 460 ms，定位器退避轮询可能跨过整个可见窗口。
    const sixCups = () => page.waitForFunction(() => {
      const el = document.querySelector('.pw-card[data-cups="6"]');
      return el?.checkVisibility({visibilityProperty:true}) && el.offsetWidth > 0 && el.offsetHeight > 0;
    });
    await sixCups();
    await page.waitForTimeout(550);
    await screenshot('water-pour');
    await page.locator('[data-fish]').waitFor();
    await page.waitForTimeout(1310);
    await screenshot('water-jump');
    await sixCups();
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
  const pixel = page.locator('.pp-track');
  const day = () => pixel.getAttribute('aria-checked');
  await traceClip('pixel',496,300,async()=>{
    await page.locator('.pp-track[aria-checked=true]').waitFor();
    await page.locator('.pp-track[aria-checked=false]').waitFor();
    await screenshot('pixel-return');
  });
  assert.equal(await day(),'false');
  await load(url('pixel/index.html')+'?embed&show&replay',360,222);
  await tap(pixel);
  assert.equal(await page.locator('[data-playing]').count(),0);
  await pixel.press('ArrowRight');
  assert.equal(await day(),'true');
  await pixel.press('Space');
  assert.equal(await day(),'false');
  await pixel.press('Enter');
  assert.equal(await day(),'true');
  await pixel.press('ArrowLeft');
  await page.waitForFunction(()=>document.querySelector('.pp-track').style.getPropertyValue('--pp-light')==='0%');
  await page.evaluate(()=>{
    window.values=[];
    document.addEventListener('pointerdown',e=>{ window.capturedId=e.pointerId; });
    document.addEventListener('change',e=>values.push(e.target.getAttribute('aria-checked')));
  });
  const rail = await pixel.boundingBox();
  const dragX = ratio => rail.x+rail.width*(.25+.49*ratio);
  const dragY = rail.y+rail.height/2;
  await page.mouse.move(dragX(0),dragY);
  await page.mouse.down();
  await page.mouse.move(dragX(.52),dragY);
  const position = () => pixel.evaluate(el=>parseFloat(el.style.getPropertyValue('--pp-light')));
  assert(Math.abs(await position()-52)<1);
  assert.equal(await day(),'false');
  await screenshot('pixel-drag');
  await page.mouse.move(dragX(1.4),dragY);
  assert.equal(await position(),100);
  await page.mouse.up();
  assert.equal(await day(),'true');
  await page.mouse.move(dragX(1),dragY);
  await page.mouse.down();
  await page.mouse.move(dragX(.2),dragY);
  await pixel.evaluate(el=>el.releasePointerCapture(window.capturedId));
  await page.mouse.move(dragX(.1),dragY);
  await page.mouse.up();
  await page.waitForFunction(()=>document.querySelector('.pp-track').style.getPropertyValue('--pp-light')==='100%');
  const touchAt = (type,p) => session.send('Input.dispatchTouchEvent',{type,touchPoints:p==null?[]:[{x:dragX(p),y:dragY}]});
  await touchAt('touchStart',1);
  await touchAt('touchMove',.25);
  await touchAt('touchCancel');
  assert.equal(await day(),'true');
  assert.deepEqual(await page.evaluate(()=>values),['true']);
  await page.emulateMedia({reducedMotion:'reduce'});
  await pixel.press('ArrowLeft');
  assert.equal(await position(),0);
  await pixel.click();
  assert.equal(await position(),100);
  assert.deepEqual(await page.evaluate(()=>values),['true','false','true']);
  await page.emulateMedia({forcedColors:'active'});
  await screenshot('pixel-contrast');
  assert.equal(await page.locator('.pp-glyph').isVisible(),false);
  await page.emulateMedia({forcedColors:'none',reducedMotion:'no-preference'});
  checked('pixel switch replay, takeover, reversal, drag preview, capture loss, cancel, change count, reduced motion and contrast');

  const dockScene = page.locator('.dr-scene');
  const dockButtons = dockScene.locator('button');
  const selectedPage = () => dockScene.locator('[aria-current=page]').getAttribute('aria-label');
  await traceClip('droplet',648,810,async()=>{
    await page.locator('.dr-scene[data-phase=impact]').waitFor();
    await screenshot('droplet-impact');
    await page.locator('.dr-scene[data-phase=flight]').waitFor();
    await screenshot('droplet-flight');
  });
  assert.equal(await selectedPage(),'个人');
  await load(url('droplet/index.html')+'?show&replay&embed',336,224);
  await page.keyboard.press('Escape');
  assert.equal(await page.locator('[data-playing]').count(),0);
  await tap(dockButtons.nth(3));
  await dockButtons.nth(3).press('Home');
  await dockButtons.first().press('ArrowLeft');
  assert.equal(await selectedPage(),'个人');
  await dockButtons.last().press('ArrowRight');
  assert.equal(await selectedPage(),'首页');
  await dockButtons.first().press('End');
  assert(await dockButtons.last().evaluate(button=>button===document.activeElement));
  await page.locator('.dr-scene[data-phase=flight]').waitFor();
  await dockButtons.nth(1).press('Enter');
  assert.equal(await selectedPage(),'探索');
  await dockButtons.nth(2).press('Space');
  assert.equal(await selectedPage(),'收藏');
  await page.emulateMedia({reducedMotion:'reduce'});
  await dockButtons.last().click();
  assert.equal(await selectedPage(),'个人');
  assert.equal(await dockScene.getAttribute('data-phase'),null);
  assert(await dockScene.evaluate(el=>['.dr-arc','.dr-dots'].every(selector=>{
    const c=el.querySelector(selector);
    return !c.getContext('2d').getImageData(0,0,c.width,c.height).data.some(Boolean);
  })));
  await screenshot('droplet-narrow');
  await page.emulateMedia({reducedMotion:'no-preference'});
  checked('droplet gallery and replay, touch, arrow wrap, cross-page redirection, Escape and reduced motion');


  // 只将 CLI 输出写进空白页，不借助独立页的启动逻辑。
  async function fragment(id,part,setup,instances=1) {
    const [html,css,js=''] = extract(id,part);
    fs.writeFileSync(path.join(temp,part+'.html'),`<!doctype html><meta charset="utf-8"><style>body{width:344px;margin:0}${css}</style>
      ${html.repeat(instances)}<script>${js}\n${setup}</script>`);
    await load(url(part+'.html'),360,740);
  }
  await fragment('agent-activity-ring','agent-activity-ring',`
    const [one,two] = document.querySelectorAll('.agent-ring');
    const first = mountAgentActivityRing(one), second = mountAgentActivityRing(two,{state:'python'});
  `,2);
  assert.deepEqual(await page.evaluate(()=>{
    const orbit = one.querySelector('.ar-orbit');
    const spin = orbit.getAnimations()[0];
    const width = one.offsetWidth;
    first.set('terminal');
    first.set('python');
    first.set('python');
    first.setTempo(true);
    first.set('waiting');
    const kept = orbit.getAnimations()[0] === spin;
    first.set('idle');
    const stopped = !orbit.getAnimations().length && one.offsetWidth === width;
    first.set('terminal');
    first.destroy();
    first.set('python');
    const clean = !one.getAnimations({subtree:true}).length && !one.hasAttribute('data-activity');
    mountAgentActivityRing(one,{state:'terminal',labels:{terminal:'构建中'}});
    return [kept,stopped,clean,one.textContent.trim(),two.textContent.trim()];
  }),[true,true,true,'构建中','正在运行 Python']);
  checked('agent ring gallery, touch and keyboard takeover, continuous spin, reduced motion, idle and remount');
  for (const [id, part, setup] of [
    ['pixel-particle-switch','particle-glyph','const g = mountParticleGlyph(node); g.draw(.46); g.destroy(); mountParticleGlyph(node).draw(1);'],
    ['pixel-particle-switch','squircle-track','mountSquircleTrack(node).draw(.42);'],
    ['droplet-ripple-dock','icon-ripple-bg',"const bg = mountIconRippleBg(node); bg.draw({x:0,radius:240,color:'#fb7185'}); bg.destroy();"],
    ['droplet-ripple-dock','halftone-glow',"mountHalftoneGlow(node).draw(3,'#fbbf24');"],
    ['droplet-ripple-dock','droplet-arc',`
      const arc = mountDropletArc(node);
      const from={x:196,y:576,color:'#9b87f5'}, to={x:884,y:576,color:'#34d399'};
      const mid=arc.draw(from,to,.5);
      if(mid.x!==540 || mid.y>=576 || mid.color===from.color || mid.color===to.color) throw Error('arc');
      const redirected=arc.draw(mid,from,0);
      if(JSON.stringify(redirected)!==JSON.stringify(mid)) throw Error('redirect');
    `]
  ]) {
    await fragment(id,part,'const node=document.querySelector("canvas,button");'+setup);
    assert(await page.evaluate(()=>{
      const c=document.querySelector('canvas');
      if(!c) return document.querySelector('.pp-thumb').style.getPropertyValue('--pp-offset')!== '';
      return c.getContext('2d').getImageData(0,0,c.width,c.height).data.some(Boolean);
    }),part);
  }
  await fragment('rolling-logo-loader','rolling-logo','');
  const ballFrames = await page.locator('.rl-ball').evaluate(ball=>{
    const logo = ball.querySelector('.rl-logo');
    const motions = ball.getAnimations({subtree:true});
    for (const a of motions) a.pause();
    return [0,300,1200,2400,2700,3600,4800].map(ms=>{
      for (const a of motions) a.currentTime=ms;
      const {x,y,width} = ball.getBoundingClientRect();
      const style = getComputedStyle(logo);
      return {x,y,width,turn:style.transform,ring:getComputedStyle(ball,'::before').transform,
        diagonal:Math.hypot(parseFloat(style.width),parseFloat(style.height))};
    });
  });
  const [center,out,right,mid,back,left,end] = ballFrames;
  assert(Math.abs(center.width-320*.23)<.02);
  assert(Math.abs(right.x-center.x-1.4*center.width)<.02 && Math.abs(center.x-left.x-1.4*center.width)<.02);
  assert.equal(mid.x,center.x);
  assert.equal(end.x,center.x);
  assert.notEqual(out.turn,center.turn);
  assert.notEqual(back.turn,out.turn);
  for (const frame of ballFrames) {
    assert.equal(frame.turn,frame.ring);
    assert.equal(frame.y,center.y);
    assert(frame.diagonal<frame.width-4);
  }
  await fragment('rolling-logo-loader','wave-field',"drawLoaderWaves(document.querySelector('.rl-waves'))");
  assert.equal(await page.locator('.rl-waves path[d]').count(),4);
  await fragment('rolling-logo-loader','portal-loader',`
    const [one,two] = document.querySelectorAll('.rl-stage');
    const a = mountPortalLoader(one), b = mountPortalLoader(two);
    a.replay(); a.destroy(); b.pause(true);
  `,2);
  assert.deepEqual(await loaderStage.evaluateAll(stages=>stages.map(s=>s.getAnimations({subtree:true}).length)),[0,3]);
  await page.evaluate(()=>mountPortalLoader(one).replay());
  assert.deepEqual(await loaderStage.evaluateAll(stages=>stages.map(s=>s.hasAttribute('data-paused'))),[false,true]);
  assert.equal(await page.locator('.rl-waves path[d]').count(),8);
  checked('CSS-only loader keyframes, logo clearance, isolated wave field and independent loader remount');

  await fragment('pixel-particle-switch','pixel-theme-switch',`
    const nodes = [...document.querySelectorAll('.pp-track')];
    const a=mountPixelThemeSwitch(nodes[0]), b=mountPixelThemeSwitch(nodes[1]);
    a.replay(); a.destroy(); mountPixelThemeSwitch(nodes[0]);
  `,2);
  await pixel.first().click();
  assert.deepEqual(await pixel.evaluateAll(nodes=>nodes.map(n=>n.getAttribute('aria-checked'))),['true','false']);
  await fragment('droplet-ripple-dock','droplet-dock',`
    const nodes = [...document.querySelectorAll('.dr-scene')], changes = [];
    const opts = {onChange:i=>changes.push(i)};
    const app=mountDropletDock(nodes[0],opts);
    app.select(4); app.select(1); app.select(1); app.select(5); app.replay(); app.destroy();
    mountDropletDock(nodes[0],opts); mountDropletDock(nodes[1],{index:3});
  `,2);
  await dockScene.first().getByRole('button',{name:'收藏'}).click();
  assert.deepEqual(await page.evaluate(()=>changes),[4,1,2]);
  assert.deepEqual(await dockScene.locator('[aria-current=page]').evaluateAll(nodes=>nodes.map(n=>n.getAttribute('aria-label'))),['收藏','通知']);
  checked('seven isolated fragments, arc continuity, callback order, paired instances and remount');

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
  assert.equal(await digits.getAttribute('data-value'),'100');
  for (const n of [-99, -1, 0, 9, 199]) {
    await page.evaluate(n=>digits.show(n),n);
    assert.equal(await digits.getAttribute('data-value'),String(n));
  }
  await page.evaluate(()=>{digits.show(-100); digits.show(200); digits.show(1.5);});
  assert.equal(await digits.getAttribute('data-value'),'199');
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

  for (const [width,height] of [[304,202],[336,223],[588,391],[436,354]]) {
    await load(url('clock/index.html')+'?embed',width,height);
    assert(await page.evaluate(()=>document.documentElement.scrollHeight<=innerHeight && document.documentElement.scrollWidth<=innerWidth),`clock overflow ${width}`);
  }
  await screenshot('clock');
  const field = page.getByRole('textbox');
  const quick = page.locator('.wake-shortcuts button');
  const readClock = async (phase, time) => {
    assert.equal(await field.inputValue(),time);
    assert.equal(await page.locator('.roll-digits').textContent(),time);
    assert.equal(await page.locator('.wake-period').textContent(),phase);
    assert.equal(await slider.getAttribute('aria-valuetext'),phase+' '+time);
  };
  await readClock('夜间','02:20');
  assert(await buttons.isChecked());
  assert.deepEqual(await quick.locator('strong').allTextContents(),['02:05','02:00','02:35']);
  await quick.first().click();
  await readClock('夜间','02:05');
  await quick.last().click();
  await quick.nth(1).click();
  await readClock('夜间','02:00');
  await field.fill('24:00');
  assert(await field.evaluate(e=>!e.validity.valid));
  assert.equal(await slider.inputValue(),'120');
  await field.fill('05:59');
  await field.press('Enter');
  assert(await slider.evaluate(e=>e===document.activeElement));
  await slider.press('ArrowRight');
  await readClock('上午','06:00');
  await page.getByRole('button',{name:'提前一小时'}).click();
  await readClock('夜间','05:00');
  await page.getByRole('button',{name:'推后一小时'}).click();
  await slider.press('PageUp');
  await readClock('上午','07:00');
  await slider.press('PageDown');
  const box = await page.locator('.wake-arc').boundingBox();
  const point = ratio => [box.x + box.width * (.05 + .9 * ratio),box.y+box.height*.4];
  await page.mouse.move(...point(.25));
  await page.mouse.down();
  await page.mouse.move(...point(.5),{steps:9});
  await readClock('下午','12:00');
  assert.equal(await page.locator('.wake-arc').evaluate(el=>getComputedStyle(el).outlineStyle),'none');
  await page.mouse.move(...point(.75),{steps:9});
  await readClock('傍晚','18:00');
  await page.waitForTimeout(230);
  await screenshot('drag');
  await page.mouse.move(...point(.9));
  await page.mouse.up();
  await readClock('夜间','21:35');
  await buttons.click();
  assert(await slider.isEnabled());
  await readClock('夜间','21:35');
  await page.mouse.click(...point(.9));
  await readClock('夜间','21:36');
  await buttons.click();
  await slider.press('Home');
  await readClock('夜间','00:00');
  assert.equal(await page.locator('.wake-arc').evaluate(el=>getComputedStyle(el).outlineStyle),'solid');
  assert(await quick.first().isDisabled());
  assert(await page.getByRole('button',{name:'提前一小时'}).isDisabled());
  await page.mouse.move(...point(.5));
  await page.mouse.down();
  await page.mouse.move(box.x+box.width+8,box.y);
  await page.mouse.up();
  await readClock('夜间','23:59');
  assert(await quick.last().isDisabled());
  assert.equal(await quick.last().locator('strong').textContent(),'—');
  assert(await page.getByRole('button',{name:'推后一小时'}).isDisabled());
  checked('all-day arc, phase changes, exact input, 1/5 minute snap, keyboard, shortcut previews and bounds');
  await page.setViewportSize({width:390,height:780});
  const small = await page.locator('.wake-arc').boundingBox();
  const touch = (type,frac) => session.send('Input.dispatchTouchEvent',{type,touchPoints:frac===undefined?[]:[{x:small.x+small.width*frac,y:small.y+small.height/2}]});
  await touch('touchStart',.7);
  await touch('touchMove',.5);
  await touch('touchCancel');
  await readClock('夜间','23:59');
  await touch('touchStart',.5);
  await touch('touchEnd');
  await readClock('下午','12:00');
  await screenshot('touch');
  checked('emulated touch cancellation and recapture');
  await page.goto(url('clock/index.html')+'?embed&replay&show');
  await page.locator('.wake[data-playing][data-phase=morning]').waitFor();
  await slider.press('Home');
  assert.equal(await page.locator('[data-playing]').count(),0);
  await page.waitForTimeout(800);
  await readClock('夜间','00:00');
  await traceClip('clock',436,354,async()=>{
    await page.locator('.wake[data-phase=day]').waitFor();
    await screenshot('clock-day');
    await page.locator('.wake[data-phase=evening]').waitFor();
    await page.locator('.wake[data-phase=night]').waitFor();
  });
  await readClock('夜间','02:20');
  await page.locator('.wake:not(.is-active)').waitFor();
  checked('clock playback, reverse, idle and keyboard takeover');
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
  summary.lightingTrace = Object.fromEntries(traceKeys.map(name=>[name,events.filter(e=>e.name===name).length]));
  fs.writeFileSync(path.join(outputDir,'lighting-trace.json'),JSON.stringify({traceEvents:events}));
  events.length = 0;
  checked('lighting replay reaches Read, blackout, Saved, temperature peak and Dawn');
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.getByText('Read',{exact:true}).click();
  assert.deepEqual(await levels(),read);
  await page.goto(lighting+'?embed&replay');
  assert.deepEqual(await levels(),dawn);
  assert.equal(await page.locator('.lc-panel').evaluate(node=>node.getAnimations({subtree:true}).length),0);
  await page.goto(url('clock/index.html')+'?embed&replay');
  await buttons.click();
  await slider.press('PageUp');
  await readClock('夜间','03:20');
  assert.equal(await page.locator('.wake').evaluate(el=>el.getAnimations({subtree:true}).length),0);
  await page.emulateMedia({forcedColors:'active'});
  assert.equal(await slider.evaluate(el=>getComputedStyle(el).opacity),'1');
  await slider.press('End');
  await readClock('夜间','23:59');
  await page.emulateMedia({forcedColors:'none'});
  checked('reduced motion final states');
  await page.emulateMedia({reducedMotion:'no-preference'});
  function extract(id,part) {
    const output = execFileSync(process.execPath,['scripts/motion.mjs','extract',id,part],{cwd:installed,encoding:'utf8'});
    return [...output.matchAll(/```(?:html|css|js)\n([\s\S]*?)\n```/g)].map(m=>m[1]);
  }
  const tile = id => page.locator('[data-mx="'+id+'"]');
  const playing = page.locator('.mx[data-playing]');
  const endActions = new Promise(resolve=>session.once('Tracing.tracingComplete',resolve));
  await session.send('Tracing.start',{categories:'devtools.timeline,disabled-by-default-devtools.timeline.frame,benchmark',transferMode:'ReportEvents'});
  await openItem('like-burst','?embed&replay');
  await playing.waitFor();
  await screenshot('actions-start');
  await page.waitForTimeout(900);
  await screenshot('actions-turn');
  await playing.waitFor({state:'detached',timeout:16000});
  await session.send('Tracing.end');
  await endActions;
  summary.actionsTrace = Object.fromEntries(traceKeys.map(name=>[name,events.filter(e=>e.name===name).length]));
  fs.writeFileSync(path.join(outputDir,'actions-trace.json'),JSON.stringify({traceEvents:events}));
  events.length = 0;
  assert.equal(await like(page).getAttribute('aria-pressed'),'false');

  await like(page).click();
  await like(page).press('Space');
  assert.equal(await tile('like-burst').getByRole('status').textContent(),'128 人赞过');
  await openItem('count-stepper');
  await tile('count-stepper').getByRole('button',{name:'增加数量'}).dblclick();
  assert.equal(await tile('count-stepper').getByRole('status').textContent(),'数量 5');
  await openItem('check-mark');
  await page.getByRole('checkbox').press('Space');
  assert(await page.getByRole('checkbox').isChecked());
  await openItem('page-dots');
  await tile('page-dots').getByRole('button',{name:'第 4 页'}).press('Enter');
  assert.equal(await tile('page-dots').locator('[aria-pressed=true]').getAttribute('aria-label'),'第 4 页');
  await openItem('track-slider');
  await slider.press('End');
  assert.equal(await slider.inputValue(),'100');
  checked('28 live controls, full replay without submissions, toggle, count, choice and range');
  await openItem('like-burst','?replay',360,780);
  await playing.waitFor();
  const heart = await like(page).boundingBox();
  await session.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:heart.x+heart.width/2,y:heart.y+heart.height/2}]});
  await session.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  await tile('like-burst').locator('[aria-pressed=true]').waitFor();
  assert.equal(await playing.count(),0);
  assert(await page.locator('.mx-stage').evaluate(el=>el.scrollWidth===el.clientWidth));
  await screenshot('actions-mobile');
  await page.emulateMedia({reducedMotion:'reduce'});
  await openItem('like-burst');
  await like(page).click();
  assert.equal(await like(page).getAttribute('aria-pressed'),'true');
  await like(page).press('Space');
  assert.equal(await tile('like-burst').locator('svg text').first().textContent(),'128');
  checked('touch takeover, narrow layout, and reduced motion');

  // 从隔离安装逐个提取。独立页面没有画廊脚本或其他片段可供回退。
  for (const id of everydayCells) {
    const [markup,style,source] = extract(id,id);
    const mount = source.match(/function (mount\w+)\(host,/)[1];
    assert.equal(markup.match(/data-mx=/g).length,1);
    fs.writeFileSync(path.join(temp,id+'.html'),`<!doctype html><meta charset="utf-8"><style>${style}</style>${markup}
      <script>${source}
        const host = document.querySelector('.mx');
        const calls = [];
        const options = {run:signal=>new Promise((ok,fail)=>calls.push({signal,ok,fail}))};
        const mount = ${mount};
        let ui = mount(host,options);
      </script>`);
    await page.goto(url(id+'.html'));
    assert.equal(await tile(id).locator('svg').count(),1,id);
    if (id==='dash-ring') await page.evaluate(()=>ui.setBusy(true));
    else await tile(id).locator('button,input').first().press(id==='track-slider'?'ArrowRight':'Space');
    await page.evaluate(()=>{ ui.destroy(); ui = mount(host,options); });
    assert.equal(await tile(id).locator('svg').count(),1,id);
  }
  await page.goto(url('cart-drop.html'));
  await page.evaluate(async()=>{
    ui.destroy();
    ui = mount(host, { count:3, run:async()=>({count:12}) });
    await ui.start();
  });
  assert.equal(await page.locator('svg text').textContent(),'12');
  await page.goto(url('bell-notify.html'));
  await page.evaluate(()=>ui.set(4));
  assert.equal(await page.locator('svg text').textContent(),'4');
  await page.evaluate(()=>ui.set(0));
  assert.equal(await page.locator('svg text').getAttribute('opacity'),'0');
  await page.goto(url('path-trace.html'));
  await page.evaluate(()=>{
    ui.destroy();
    ui = mount(host,{ path:'M0 -24L20 12H-20Z', length:32 });
  });
  assert.equal(await page.locator('svg path').last().getAttribute('stroke-dasharray'),'32 68');
  checked('all 28 extracted fragments mount independently and support destroy and remount');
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
  await page.evaluate(()=>{ ui.destroy(); ui = mount(host,options); calls[3].ok(); });
  assert.equal(await submit.getAttribute('data-state'),'idle');
  await page.emulateMedia({reducedMotion:'no-preference'});
  await page.evaluate(()=>{ ui.destroy(); ui = mount(host,{run:()=>undefined}); });
  await save.click();
  assert.equal(await submit.getAttribute('data-state'),'error');
  checked('submission double-click, rejection, retry, cancellation and late completion after remount');

  {
    // 将同一片段放进宿主表单。原生 dialog 负责焦点，按 Esc 取消尚在进行的请求。
    const [buttonHTML, buttonCSS, buttonJS] = extract('submit-ring','submit-ring');
    fs.writeFileSync(path.join(temp,'draft.html'),`<!doctype html><meta charset="utf-8">
      <style>${buttonCSS}</style><button id="edit">编辑</button>${buttonHTML}
      <dialog><textarea aria-label="笔记" autofocus></textarea>${buttonHTML}<button id="cancel">取消</button></dialog>
      <script>${buttonJS}
        const modal = document.querySelector('dialog');
        const tasks = [];
        const [outside, inside] = [...document.querySelectorAll('.mx')].map(node =>
          mountSubmitRing(node, {run:signal=>new Promise(resolve=>tasks.push({signal,resolve}))}));
        document.querySelector('#edit').onclick = () => modal.showModal();
        document.querySelector('#cancel').onclick = () => modal.close();
        modal.onclose = () => inside.cancel();
      </script>`);
    await page.goto(url('draft.html'));
    const edit = page.locator('#edit'), field = page.locator('textarea'), action = page.locator('dialog .mx');
    const outside = page.locator('body > .mx');
    await outside.locator('button').click();
    await edit.click();
    await field.fill('修改记录');
    await field.press('Tab');
    assert(await action.locator('button').evaluate(node=>node===document.activeElement));
    const cancelBox = await page.locator('#cancel').boundingBox();
    await page.keyboard.press('Enter');
    assert.equal(await action.getAttribute('data-state'),'pending');
    assert.deepEqual(await page.locator('#cancel').boundingBox(), cancelBox);
    await page.keyboard.press('Tab');
    assert(await page.locator('#cancel').evaluate(node=>node===document.activeElement));
    await page.keyboard.press('Escape');
    await page.waitForFunction(()=>tasks[1]?.signal.aborted);
    assert(await edit.evaluate(node=>node===document.activeElement));
    await page.evaluate(()=>{ tasks[1].resolve(); tasks[0].resolve(); });
    assert.equal(await outside.getAttribute('data-state'),'done');
    await edit.click();
    assert.equal(await field.inputValue(),'修改记录');
    assert.equal(await action.getAttribute('data-state'),'idle');
    assert.equal(await page.evaluate(()=>tasks.length),2);
    checked('two submissions, dialog Tab order, stable cancel target, draft and late responses');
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
  const [ruler,rulerCSS,rulerJS] = extract('sunrise-time-picker','arc-slider');
  fs.writeFileSync(path.join(temp,'ruler.html'),`<!doctype html><style>body{container-type:inline-size;color:white;background:#141b2c}${rulerCSS}</style>${ruler}
    <script>${rulerJS}
      const values = [];
      const ruler = mountArc(document.querySelector('.wake-arc'),m=>values.push(m));
      ruler.draw(1019);
    </script>`);
  await page.goto(url('ruler.html'));
  await slider.press('ArrowRight');
  assert.equal(await slider.getAttribute('aria-valuetext'),'傍晚 17:00');
  await page.evaluate(()=>ruler.draw(1139));
  await slider.press('ArrowRight');
  assert.equal(await slider.getAttribute('aria-valuetext'),'夜间 19:00');
  assert.deepEqual(await page.evaluate(()=>values),[140,1019,1020,1139,1140]);
  checked('standalone arc extraction and evening/night boundaries');
  const [clock,clockCSS,clockJS] = extract('sunrise-time-picker','shell');
  const [track,trackCSS,trackJS] = extract('pixel-particle-switch','pixel-theme-switch');
  fs.writeFileSync(path.join(temp,'multiple.html'),`<!doctype html>
    <style>${clockCSS}\n${trackCSS}</style>${track}${track}${clock}${clock}
    <script>${clockJS}\n${trackJS}
      const clocks = [...document.querySelectorAll('.wake')].map(root=>mountWake(root));
      const toggles = [...document.querySelectorAll('.pp-track')].map(el=>mountPixelThemeSwitch(el));
    </script>`);
  await load(url('multiple.html'),1024,960);
  await page.locator('.pp-track').first().click();
  assert.deepEqual(await page.locator('.pp-track').evaluateAll(nodes=>nodes.map(n=>n.getAttribute('aria-checked'))),['true','false']);
  await slider.last().press('End');
  assert.equal(await slider.first().inputValue(),'140');
  assert.equal(await slider.last().inputValue(),'1439');
  assert.equal(await page.locator('.wake-orbit linearGradient').evaluateAll(els=>new Set(els.map(el=>el.id)).size),2);
  await page.evaluate(()=>{
    clocks[0].destroy();
    toggles[0].destroy();
    mountWake(document.querySelector('.wake'));
    mountPixelThemeSwitch(document.querySelector('.pp-track'));
  });
  await page.locator('.wake-head input').first().click();
  assert.deepEqual(await page.locator('.wake-snap span').allTextContents(),['1 分钟','5 分钟']);
  await page.locator('.wake-shortcuts button').first().click();
  assert.equal(await slider.first().inputValue(),'125');
  assert.equal(await slider.last().inputValue(),'1439');
  checked('combined excerpts, duplicate instances, destroy and remount');
  await checkHalfSecond({page,openItem,halfCells,load,url,gallery,fragment,checked,screenshot,tap,session,traceClip});
  await checkPrimitives({page,load,waitFrames,url,temp,installed,extract,checked,screenshot,tap,session,events,summary});
  await checkDashboardMotion({page,openItem,dashboardIds,load,url,temp,installed,extract,checked,screenshot});
  await checkDateRangePicker({page,openItem,load,url,gallery,temp,extract,checked,screenshot,tap});
  await checkMotionFields({page,openItem,load,url,gallery,temp,extract,checked,screenshot,tap,session});
  await checkAgentProgressPill({page,openItem,load,url,gallery,temp,extract,checked,screenshot,tap});
} catch (error) {
  failure = error;
}
await finishMotion({
  evidence, summary, events: eventsLog, outputDir, failure,
  cleanup: () => fs.rmSync(temp, { recursive:true, force:true, maxRetries:3 })
});
