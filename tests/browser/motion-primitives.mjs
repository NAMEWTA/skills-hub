import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { prefix } from '../../skills/dev/dev-ui-motion/scripts/motion.mjs';

export async function checkPrimitives({page,load,url,temp,installed,extract,checked,screenshot,tap,session,events,summary}) {
  const catalog = fs.readFileSync(path.join(installed,'assets/gallery/catalog.js'),'utf8').trim();
  const entries = JSON.parse(catalog.slice(prefix.length,-1));
  const items = entries.filter(e =>
    fs.readFileSync(path.join(installed,'assets/components',e.category,e.id,'script.js'),'utf8')
      .includes('Copyright (c) 2024 ibelick'));
  assert.equal(items.length,25);
  const standalone = items.filter(e => e.id !== 'flow-counter');
  const root = id => id === 'flow-counter' ? '.hs:not([data-preview])' : '.mp-'+id;
  const open = async (id,params = '?embed')=>{
    const item = items.find(e=>e.id===id);
    await load(url('.agents/skills/dev-ui-motion/assets/components/'+item.category+'/'+id+'/index.html')+params,360,296);
  };

  // 在统一画廊中按搜索定位 25 个独立组件，直接通过 iframe 操作、原地重播/切节奏、跨帧收起和两级 Escape。
  await page.emulateMedia({reducedMotion:'no-preference'});
  await load(url('.agents/skills/dev-ui-motion/assets/gallery/index.html'),1120,860);
  await page.waitForFunction(() => document.querySelectorAll('iframe:not(.ready)').length === 0, null, { timeout: 6000 });
  const cards = page.locator('#list > article');
  assert.equal(await cards.count(),entries.length);
  const modal = page.locator('dialog');
  const modalFrame = modal.frameLocator('iframe.ready').first();
  for (const {id} of items) {
    await page.waitForFunction(() => document.querySelectorAll('iframe:not(.ready)').length === 0, null, { timeout: 6000 });
    await page.getByRole('searchbox').fill(id);
    const card = cards.filter({has: page.locator(`iframe[src*="/${id}/index.html"]`)}).first();
    const cardFrame = card.frameLocator('iframe.ready').first();
    const selector = root(id);
    await cardFrame.locator(selector).waitFor({timeout:5000});
    await page.waitForFunction(() => document.querySelectorAll('iframe:not(.ready)').length === 0, null, { timeout: 6000 });
    // Nit 1: 单片段卡隐藏的 .tags 不应占高度。
    assert.equal(await card.locator('.tags').evaluate(el=>el.getBoundingClientRect().height),0,id);
    if (['dialog','morphing-dialog','morphing-popover'].includes(id)) {
      await cardFrame.locator('.launch').click();
      if (id==='morphing-popover') await cardFrame.locator('textarea').fill('card-memo');
    } else {
      await card.locator('.info .replay').click();
    }
    await card.locator('.info .open').click();
    const detail = modalFrame.locator(selector);
    await detail.waitFor({timeout:5000});
    assert.equal(await modal.locator('#react').count(),0);
    assert.equal(await modal.locator('details[open] code').innerText(),'node scripts/motion.mjs extract '+id+' '+id);
    // B2: 切换节奏原地更新，保留滑块位置和输入草稿。
    if (id==='image-comparison') {
      await detail.locator('input').press('End');
      assert.equal(await detail.locator('input').inputValue(),'100');
    }
    if (id==='morphing-popover') {
      await detail.locator('.launch').click();
      await detail.locator('textarea').fill('modal-memo');
    }
    await modal.locator('.tools .tempo').click();
    assert.equal(await page.locator('dialog iframe').count(),1);
    if (id === 'flow-counter') {
      await modalFrame.locator('.hs[data-slow]').first().waitFor();
    } else if (id === 'toolbar-dynamic') {
      await detail.locator('[aria-expanded]').click();
      await detail.locator('input').fill('搜索草稿');
      await page.locator('dialog .tools .tempo').click();
      await modalFrame.locator(`${selector}[style*="--mp-rate: 1;"]`).waitFor();
      assert(await detail.locator('input').isVisible());
      assert.equal(await detail.locator('input').inputValue(), '搜索草稿');
    } else if (id === 'border-trail') {
      await detail.locator('button').focus();
      // 父页通过 postMessage 切速，等浏览器提交新的播放速率后再核对。
      const light = detail.locator('i');
      await modalFrame.locator('.mp-border-trail').evaluate(async el => {
        const start = performance.now();
        while (performance.now() - start < 1500) {
          const animation = el.querySelector('i').getAnimations()[0];
          if (animation && Math.abs(animation.playbackRate - 1 / 1.55) < .001) return;
          await new Promise(requestAnimationFrame);
        }
      });
      assert.equal(await light.evaluate(el=>el.getAnimations()[0]?.playbackRate),1 / 1.55);
    } else {
      await modalFrame.locator(`${selector}[style*="--mp-rate: 1.55"]`).waitFor({timeout:2000});
      assert.equal(await detail.evaluate(el=>el.style.getPropertyValue('--mp-rate')),'1.55',id);
    }
    if (id==='image-comparison') assert.equal(await detail.locator('input').inputValue(),'100');
    if (id==='morphing-popover') assert.equal(await detail.locator('textarea').inputValue(),'modal-memo');
    // S3 + S7: 非模态浮层点父页时自动收起并保留草稿；两级 Escape 依次关闭内层和外层弹窗并恢复焦点。
    if (['dialog','morphing-dialog','morphing-popover'].includes(id)) {
      if (id!=='morphing-popover') await detail.locator('.launch').click();
      else await detail.locator('textarea').focus();
      assert.equal(await detail.locator('[role=dialog]').evaluate(el=>el.inert),false);
      await page.keyboard.press('Escape');
      assert(await modal.isVisible(),id+' should only close the inner panel');
      assert(await detail.locator('.launch').evaluate(el=>el.matches(':focus')));
      assert.equal(await cardFrame.locator('.launch').getAttribute('aria-expanded'),String(id!=='morphing-popover'));
      await page.keyboard.press('Escape');
      await modal.waitFor({state:'hidden'});
      assert.equal(await page.locator('dialog iframe').count(),0);
      assert(await card.locator('.open').evaluate(el=>el===document.activeElement),id+' focus return');
      if (id==='morphing-popover') {
        await cardFrame.locator('.launch').click();
        assert.equal(await cardFrame.locator('textarea').inputValue(),'card-memo');
      }
      continue;
    }
    await modal.locator('.tools .replay').click();
    await modal.locator('.dialog-bar .close').click();
    assert.equal(await page.locator('dialog iframe').count(),0);
  }
  await page.waitForFunction(() => document.querySelectorAll('iframe:not(.ready)').length === 0, null, { timeout: 6000 });
  await page.getByRole('searchbox').fill('border-trail');
  await cards.first().frameLocator('iframe.ready').first().locator('.mp-border-trail').waitFor();
  await page.waitForFunction(() => document.querySelectorAll('iframe:not(.ready)').length === 0, null, { timeout: 6000 });
  await screenshot('atomic-gallery');
  checked('25 adapted components in unified iframe gallery: live tempo/state, cross-frame dismiss, double Escape, focus return');

  // 每个独立页都用真实控件检查一次状态变化，不能只看页面挂载成功。
  const clicks = {
    accordion:['section:nth-child(2) button','aria-expanded'],
    'animated-background':['button:last-child'], 'animated-group':['[data-mode=flip]'],
    disclosure:['button','aria-expanded'],
    dock:['button:last-child'],
    magnetic:['button'], spotlight:['button'],
    'text-effect':['[data-by=line]'], 'toolbar-expandable':['button:nth-child(3)','aria-expanded'],
    'transition-panel':['header button:last-of-type']
  };
  for (const [id,[selector,attribute='aria-pressed']] of Object.entries(clicks)) {
    await open(id);
    const target = page.locator(root(id)).locator(selector);
    if (id==='magnetic') await tap(target);
    else await target.click();
    assert.equal(await target.getAttribute(attribute),'true',id);
    if (id==='transition-panel') {
      await target.press('ArrowRight');
      assert.equal(await page.locator('.mp-transition-panel header button').first().getAttribute('aria-pressed'),'true');
      assert.equal(await page.locator('.mp-transition-panel section:not([inert])').count(),1);
    }
  }
  await open('border-trail');
  const trigger = page.locator('.mp-border-trail button');
  await trigger.click();
  assert.equal(await trigger.getAttribute('aria-busy'),'true');
  assert.equal(await trigger.locator('i').evaluate(el=>el.getAnimations().length),1);
  await open('infinite-slider');
  const scrollButton = page.locator('.mp-infinite-slider button');
  assert.equal(await scrollButton.getAttribute('aria-pressed'),'true');
  await scrollButton.click();
  assert.equal(await scrollButton.getAttribute('aria-pressed'),'false');
  await open('carousel');
  const box = await page.locator('.viewport').boundingBox();
  await page.mouse.move(box.x+box.width*.75,box.y+box.height/2);
  await page.mouse.down();
  await page.mouse.move(box.x+box.width*.25,box.y+box.height/2,{steps:5});
  await page.mouse.up();
  assert.equal(await page.locator('.dot[aria-current=true]').getAttribute('aria-label'),'第 2 幅');
  await page.locator('.viewport').press('ArrowRight');
  assert(await page.locator('.arrows button:last-child').isDisabled());
  for (const [id,value] of [['image-comparison','100'],['progressive-blur','1.5']]) {
    await open(id);
    await page.locator('input').press('End');
    assert.equal(await page.locator('input').inputValue(),value);
    if (id==='image-comparison') {
      assert.equal(await page.locator(root(id)).evaluate(el=>el.style.getPropertyValue('--split')),'100%');
      await tap(page.locator('input'));
      assert(Math.abs(Number(await page.locator('input').inputValue())-50)<3);
    }
    if (id==='progressive-blur') assert.equal(await page.locator('i').last().evaluate(el=>el.style.backdropFilter),'blur(10.5px)');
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
  await open('toolbar-dynamic', '');
  const launch = page.locator('[aria-expanded]');
  const query = page.locator('input');
  await launch.press('Enter');
  assert(await query.evaluate(el=>el.matches(':focus')));
  await query.fill('草稿');
  await query.dispatchEvent('compositionstart');
  await query.press('Escape');
  assert(await query.isVisible());
  assert.equal(await query.inputValue(),'草稿');
  await query.dispatchEvent('compositionend');
  await query.press('Escape');
  assert(await launch.evaluate(el=>el.matches(':focus')));
  await launch.click();
  assert.equal(await query.inputValue(),'草稿');
  await query.press('Tab');
  assert(await query.isHidden());
  assert(await page.locator('.mp-tools button').first().evaluate(el=>el.matches(':focus')));
  await launch.click();
  await page.mouse.click(3,3);
  assert(await query.isHidden());
  await launch.click();
  await page.getByRole('button',{name:'返回'}).click();
  assert(await launch.evaluate(el=>el.matches(':focus')));
  await page.getByRole('button',{name:'重播'}).click();
  assert(await query.isVisible());
  assert.equal(await query.inputValue(),'草稿');
  await open('text-roll');
  await page.locator('.mp-text-roll button').press('Enter');
  assert(await page.evaluate(()=>document.getAnimations().length>=2));
  await open('tilt');
  await page.locator('.mp-tilt button').hover({position:{x:12,y:12}});
  assert.match(await page.locator('.paper').evaluate(el=>el.style.transform),/rotateX\(-/);
  checked('standalone pointer, keyboard, touch, native scrolling, edge highlight, focus and drafts');

  // 用 CLI 三段输出建空页面。两个相同实例共享样式，分别挂载、销毁和重挂。
  await page.emulateMedia({reducedMotion:'reduce'});
  for (const {id} of standalone) {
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
    if (id === 'toolbar-dynamic') {
      await page.evaluate(() => {
        demos[0].destroy();
        window.queries = [];
        demos[0] = mountToolbarDynamic(elements[0], {onChange: value => queries.push(value)});
        demos[0].setOpen(true);
      });
      await session.send('Input.imeSetComposition', {text:'wan', selectionStart:3, selectionEnd:3});
      assert.deepEqual(await page.evaluate(()=>queries), []);
      await session.send('Input.insertText', {text:'晚'});
      assert.deepEqual(await page.evaluate(()=>queries), ['晚']);
      await page.locator('input').first().dispatchEvent('input');
      await session.send('Input.insertText', {text:'霞'});
      assert.deepEqual(await page.evaluate(()=>queries), ['晚','晚霞']);
    }
    await page.evaluate(()=>demos[0].destroy());
  }
  checked('24 standalone CLI fragments run in duplicate, replay, reduced motion, destroy and remount without page assets');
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
