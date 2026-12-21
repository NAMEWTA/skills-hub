import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { prefix } from '../../skills/dev/dev-ui-motion/scripts/motion.mjs';

export async function checkPrimitives({page,load,url,temp,installed,extract,checked,screenshot,tap,session,events,summary}) {
  const catalog = fs.readFileSync(path.join(installed,'assets/gallery/catalog.js'),'utf8').trim();
  const items = JSON.parse(catalog.slice(prefix.length,-1)).filter(e=>e.tags.includes('motion-primitives'));
  assert.equal(items.length,33);
  const root = id=>'.mp-'+id;
  const open = async (id,params = '?embed')=>{
    const item = items.find(e=>e.id===id);
    await load(url('.agents/skills/dev-ui-motion/assets/components/'+item.category+'/'+id+'/index.html')+params,360,296);
  };

  // 单独复制的画廊中没有 components、React 数据或外部页面。
  await page.emulateMedia({reducedMotion:'no-preference'});
  await load(url('gallery/index.html')+'?collection=motion-primitives',1120,860);
  const cards = page.locator('#list > article');
  assert.equal(await cards.count(),items.length);
  assert.equal(await page.locator('#primitives').getAttribute('aria-pressed'),'true');
  await cards.first().locator('.mp-stage').waitFor();
  await screenshot('primitives-gallery');
  await page.locator('#primitives').click();
  assert(await cards.count()>items.length);
  await page.locator('#primitives').click();
  const modal = page.locator('dialog');
  for (const {id,examples} of items) {
    await page.locator('.filters select').selectOption(id);
    assert.equal(await cards.count(),1,id);
    const selector = root(id);
    await cards.locator(selector).waitFor();
    await cards.locator('.info .replay').click();
    await cards.locator('.info .open').click();
    const detail = modal.locator(selector);
    await detail.waitFor();
    assert.equal(await modal.locator('#react code').innerText(),'node scripts/motion.mjs react '+id);
    assert.deepEqual(await modal.locator('#variants button[data-name]:not([data-name=""])').allTextContents(),examples);
    if (examples.length) {
      await modal.locator('#variants button').last().click();
      assert.equal(await modal.locator('#react code').innerText(),'node scripts/motion.mjs react '+id+' '+examples.at(-1));
    }
    assert.equal(await modal.locator('details[open] code').innerText(),'node scripts/motion.mjs extract '+id+' '+id);
    if (['dialog','morphing-dialog','morphing-popover'].includes(id)) {
      await detail.locator('.launch').click();
      assert.equal(await detail.locator('[role=dialog]').evaluate(el=>el.inert),false);
      await page.keyboard.press('Escape');
      assert(await modal.isVisible(),id+' should only close the inner panel');
      assert(await detail.locator('.launch').evaluate(el=>el.matches(':focus')));
      // 放大按钮在原卡片的弹出框外，只有非模态浮层在按下时自动收起。
      assert.equal(await cards.locator('.launch').getAttribute('aria-expanded'),String(id!=='morphing-popover'));
    }
    await modal.locator('.tools .tempo').click();
    await modal.locator('.tools .replay').click();
    assert.equal(await detail.evaluate(el=>el.style.getPropertyValue('--mp-rate')),'1.55');
    await modal.locator('.dialog-bar .close').click();
    await modal.locator('.preview .stage').waitFor({state:'detached'});
  }
  await page.locator('.filters select').selectOption('');
  await page.locator('.search input').fill('image-comparison-hover');
  assert.equal(await cards.count(),1);
  await cards.locator('.info .open').click();
  assert.match(await modal.locator('#react code').innerText(),/react image-comparison image-comparison-hover$/);
  await screenshot('primitives-example');
  await modal.locator('.dialog-bar .close').click();
  checked('33 offline gallery cards, independent replay, zoom, tempo, React example search and extract commands, nested Escape');

  // 每个独立页都用真实控件检查一次状态变化，不能只看页面挂载成功。
  const clicks = {
    accordion:['section:nth-child(2) button','aria-expanded'],
    'animated-background':['button:last-child'], 'animated-group':['[data-mode=flip]'],
    'border-trail':['button'], cursor:['button:first-child'], disclosure:['button','aria-expanded'],
    dock:['button:last-child'], 'glow-effect':['[data-mode=pulse]'], 'infinite-slider':['button'],
    magnetic:['button'], 'spinning-text':['.hold'], spotlight:['button'],
    'text-effect':['[data-by=line]'], 'text-loop':['button'], 'text-shimmer':['button'],
    'text-shimmer-wave':['button'], 'toolbar-expandable':['button:nth-child(3)','aria-expanded'],
    'transition-panel':['button:last-child']
  };
  for (const [id,[selector,attribute='aria-pressed']] of Object.entries(clicks)) {
    await open(id);
    const target = page.locator(root(id)).locator(selector);
    if (id==='cursor' || id==='magnetic') await tap(target);
    else await target.click();
    assert.equal(await target.getAttribute(attribute),'true',id);
    if (id==='spinning-text') {
      const ring = page.locator('.ring');
      // pause() 在下一帧才完成。等暂停落定后比较角度，0 和 1 对应同一位置。
      const position = async el=>{
        const animation = el.getAnimations()[0];
        await animation.ready;
        return {state:animation.playState,angle:animation.effect.getComputedTiming().progress};
      };
      const before = await ring.evaluate(position);
      assert.equal(before.state,'paused');
      await page.locator('.turn').click();
      const after = await ring.evaluate(position);
      assert.equal(after.state,'paused');
      const delta = Math.abs(before.angle-after.angle);
      assert(Math.min(delta,1-delta)<.001);
      await target.click();
      await page.emulateMedia({reducedMotion:'reduce'});
      await page.waitForFunction(()=>!document.querySelector('.ring').getAnimations().length);
      await page.emulateMedia({reducedMotion:'no-preference'});
      await page.waitForFunction(()=>document.querySelector('.ring').getAnimations().some(a=>
        a.playState==='running' && a.effect.getTiming().direction==='reverse' && a.currentTime>100));
    }
    if (id==='glow-effect') {
      for (const mode of ['breathe','colorShift','flowHorizontal','static','rotate']) {
        await page.locator('[data-mode='+mode+']').click();
        assert.equal(await page.locator('[data-mode][aria-pressed=true]').getAttribute('data-mode'),mode);
      }
    }
  }
  await open('carousel');
  const box = await page.locator('.viewport').boundingBox();
  await page.mouse.move(box.x+box.width*.75,box.y+box.height/2);
  await page.mouse.down();
  await page.mouse.move(box.x+box.width*.25,box.y+box.height/2,{steps:5});
  await page.mouse.up();
  assert.equal(await page.locator('.dot[aria-current=true]').getAttribute('aria-label'),'第 2 幅');
  await page.locator('.viewport').press('ArrowRight');
  assert(await page.locator('.arrows button:last-child').isDisabled());
  for (const [id,value] of [['image-comparison','100'],['progressive-blur','1.5'],['sliding-number','120']]) {
    await open(id);
    await page.locator('input').press('End');
    assert.equal(await page.locator('input').inputValue(),value);
    if (id==='image-comparison') {
      assert.equal(await page.locator(root(id)).evaluate(el=>el.style.getPropertyValue('--split')),'100%');
      await tap(page.locator('input'));
      assert(Math.abs(Number(await page.locator('input').inputValue())-50)<3);
    }
    if (id==='progressive-blur') assert.equal(await page.locator('i').last().evaluate(el=>el.style.backdropFilter),'blur(10.5px)');
    if (id==='sliding-number') assert.equal(await page.locator('output').getAttribute('aria-label'),'120.0');
  }
  await open('animated-number');
  await page.locator('.mp-animated-number button').last().click();
  assert.equal(await page.locator('output').getAttribute('aria-label'),'10,340');
  await open('in-view');
  await page.locator('.scroll').press('End');
  await page.locator('section:last-child:not(.waiting)').waitFor();
  await page.locator('section:first-child.waiting').waitFor();
  await open('scroll-progress');
  await page.locator('article').press('End');
  await page.waitForFunction(()=>document.querySelector('output').value==='100%');
  await open('toolbar-dynamic');
  await page.locator('[aria-expanded]').click();
  await page.keyboard.type('draft');
  await page.keyboard.press('Escape');
  await page.locator('[aria-expanded]').press('Enter');
  assert.equal(await page.locator('input').inputValue(),'draft');
  await page.mouse.click(3,3);
  assert(await page.locator('input').isHidden());
  for (const id of ['dialog','morphing-dialog','morphing-popover']) {
    await open(id);
    await page.locator('.launch').press('Enter');
    if (id==='morphing-popover') await page.keyboard.type('memo');
    await page.keyboard.press('Escape');
    assert(await page.locator('.launch').evaluate(el=>el.matches(':focus')));
    await page.locator('.launch').press('Space');
    if (id==='morphing-popover') assert.equal(await page.locator('textarea').inputValue(),'memo');
    await page.locator('.close').click();
  }
  await open('text-morph');
  await page.locator('.mp-text-morph button').click();
  assert.equal(await page.locator('.mp-text-morph button').getAttribute('aria-label'),'Reactive');
  await open('text-scramble');
  await page.locator('.mp-text-scramble button').click();
  await page.waitForFunction(()=>document.querySelector('.mp-text-scramble button').textContent==='Signal found');
  await open('text-roll');
  await page.locator('.mp-text-roll button').press('Enter');
  assert(await page.evaluate(()=>document.getAnimations().length>=2));
  await open('tilt');
  await page.locator('.mp-tilt button').hover({position:{x:12,y:12}});
  assert.match(await page.locator('.paper').evaluate(el=>el.style.transform),/rotateX\(-/);
  checked('standalone pointer, keyboard, touch, native scrolling, all glow modes, focus and drafts');

  // 用 CLI 三段输出建空页面。两个相同实例共享样式，分别挂载、销毁和重挂。
  await page.emulateMedia({reducedMotion:'reduce'});
  for (const {id} of items) {
    const [html,css,js] = extract(id,id);
    const mount = js.match(/function (mount\w+)\(node,/)[1];
    const file = 'extracted-'+id+'.html';
    fs.writeFileSync(path.join(temp,file),`<!doctype html><meta charset="utf-8">
      <style>body{margin:0}main{display:grid;place-items:center;width:330px;height:220px;container-type:size}${css}</style>
      <main>${html}</main><main>${html}</main><script>${js}
      const elements = [...document.querySelectorAll('main > div')];
      const demos = elements.map(el=>${mount}(el));
      demos[0].replay(); demos[0].replay(); demos[0].setTempo(true);
      demos[0].destroy(); demos[0] = ${mount}(elements[0]);
      demos[1].replay(); demos[1].destroy();
      window.testReady = true;
      </script>`);
    await load(url(file),340,480);
    assert(await page.evaluate(()=>window.testReady),id+' failed to mount twice');
    assert.equal(await page.evaluate(()=>document.getAnimations().filter(a=>a.playState==='running').length),0,id);
    assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),id);
    await page.evaluate(()=>demos[0].destroy());
  }
  checked('all 33 CLI fragments run in duplicate, replay, reduced motion, destroy and remount without page assets');
  await page.emulateMedia({reducedMotion:'no-preference'});
  events.length = 0;
  const end = new Promise(resolve=>session.once('Tracing.tracingComplete',resolve));
  await session.send('Tracing.start',{categories:'devtools.timeline,disabled-by-default-devtools.timeline.frame,benchmark',transferMode:'ReportEvents'});
  await open('morphing-dialog','?embed&replay');
  await page.waitForTimeout(500);
  await screenshot('primitives-dialog');
  await page.locator('.close').click();
  await page.waitForTimeout(450);
  await session.send('Tracing.end');
  await end;
  summary.primitivesTrace = Object.fromEntries(['DrawFrame','DroppedFrame','Paint','Layout','RasterTask'].map(k=>[k,events.filter(e=>e.name===k).length]));
  events.length = 0;
}
