import assert from 'node:assert/strict';

export async function checkHalfSecond({page,load,openItem,halfCells,gallery,fragment,checked,screenshot,tap,session,traceClip}) {
  const cell = id => page.locator('.hs[data-half="' + id + '"]:not([data-preview])');
  const button = id => cell(id).locator('button');
  await traceClip('claim-burst',590,393,async()=>{
    await page.locator('[data-preview][inert] i').first().waitFor();
    await screenshot('half-burst');
  });
  checked('isolated celebration trace');
  await load(gallery,1024,800);
  await page.getByRole('searchbox').fill('验证码 粘贴');
  const card = page.locator('article').filter({hasText:'四位验证码联动输入'});
  const frame = card.frameLocator('iframe.ready');
  const otp = frame.locator('.hs:not([data-preview]) input');
  await otp.fill('20');
  await card.locator('.info .replay').click();
  await frame.locator('[data-playing]').waitFor();
  await frame.locator('.hs:not([data-preview]) input:not([inert] *)').press('End');
  await otp.press('4');
  assert.equal(await otp.inputValue(),'204');
  await card.locator('.open').click();
  const detail = page.locator('dialog[open]');
  const large = detail.frameLocator('iframe.ready');
  await detail.locator('.tempo').click();
  await large.locator('.hs[data-slow]').waitFor();
  const separate = large.locator('.hs:not([data-preview]) input');
  assert.equal(await separate.inputValue(),'');
  await separate.press('Escape');
  await detail.waitFor({state:'hidden'});
  assert.equal(await otp.inputValue(),'204');
  checked('scoped gallery query, draft preserved through replay, independent dialog and tempo');

  for (const width of [320,336,390,768,1090,1600]) {
    await openItem('otp-entry','?embed',width,width<400 ? 320 : 900);
    assert(await page.evaluate(()=>{
      const page = document.querySelector('main');
      const match = page.querySelector('.hs').getBoundingClientRect();
      return page.scrollWidth === page.clientWidth && match.top >= -1 && match.bottom <= innerHeight+1 &&
        [...page.querySelectorAll('.hs-slot')].every(el=>el.scrollWidth<=el.clientWidth+1);
    }), 'layout at '+width);
    if (width===320) await screenshot('half-narrow');
  }
  await openItem('drag-reorder');
  const rows = button('drag-reorder');
  const order = () => rows.evaluateAll(nodes=>nodes.map(el=>el.dataset.key).join(''));
  const first = rows.first();
  await first.press('Space');
  await first.press('ArrowDown');
  await page.keyboard.press('Escape');
  assert.equal(await order(),'abc');
  await first.press('Space');
  await first.press('ArrowDown');
  await page.keyboard.press('Space');
  assert.equal(await order(),'bac');
  assert.equal(await page.evaluate(()=>document.activeElement.dataset.key),'a');
  const box = await first.boundingBox();
  const pt = {x:box.x+box.width/2,y:box.y+box.height/2};
  const touch = (type,dy=0) => session.send('Input.dispatchTouchEvent',{type,touchPoints:
    ['touchCancel','touchEnd'].includes(type) ? [] : [{x:pt.x,y:pt.y+dy}]});
  await touch('touchStart');
  await touch('touchMove',box.height*2);
  await touch('touchCancel');
  assert.equal(await order(),'bac');
  await page.mouse.move(pt.x,pt.y);
  await page.mouse.down();
  await page.mouse.move(pt.x,pt.y+box.height*2,{steps:4});
  await page.mouse.up();
  assert.equal(await order(),'acb');
  checked('grid widths, keyboard reorder and focus, emulated touch cancel and pointer commit');

  await openItem('otp-entry');
  const pin = cell('otp-entry').locator('input');
  await pin.fill('2x0');
  await pin.press('4');
  await pin.press('6');
  assert.equal(await pin.inputValue(),'2046');
  assert.equal(await cell('otp-entry').locator('[data-full]').count(),1);
  await pin.press('Backspace');
  assert.equal(await pin.inputValue(),'204');
  await pin.evaluate(el=>{
    const data = new DataTransfer();
    data.setData('text','０７-０５');
    el.dispatchEvent(new ClipboardEvent('paste',{clipboardData:data,cancelable:true}));
  });
  assert.equal(await pin.inputValue(),'0705');
  await openItem('reveal-password');
  const secret = cell('reveal-password').locator('input');
  await secret.evaluate(input=>input.setSelectionRange(1,4));
  await button('reveal-password').click();
  assert.deepEqual(await secret.evaluate(el=>[el.type,el.selectionStart,el.selectionEnd]),['text',1,4]);
  await button('reveal-password').press('Escape');
  assert.equal(await secret.getAttribute('type'),'password');
  await openItem('error-shake');
  const field = cell('error-shake').locator('input');
  await field.press('Enter');
  assert.equal(await field.getAttribute('aria-invalid'),'true');
  await field.fill('x');
  assert.equal(await field.getAttribute('aria-invalid'),'false');
  await openItem('hint-bubble');
  await button('hint-bubble').focus();
  await page.getByRole('tooltip').waitFor();
  await page.keyboard.press('Escape');
  assert.equal(await page.getByRole('tooltip').count(),0);
  await openItem('date-range');
  const days = button('date-range');
  await days.nth(14).click();
  await days.nth(14).press('ArrowUp');
  await page.keyboard.press('Enter');
  assert.equal(await cell('date-range').locator('[aria-pressed=true]').count(),8);
  assert.equal(await cell('date-range').locator('[data-start]').innerText(),'8');
  await openItem('price-switch');
  await button('price-switch').last().click();
  assert.match(await cell('price-switch').innerText(),/17%/);
  await button('price-switch').first().click();
  assert.match(await cell('price-switch').locator('.hs-number').getAttribute('aria-label'),/29$/);
  await openItem('weather-icon');
  await tap(button('weather-icon'));
  assert.equal(await button('weather-icon').getAttribute('data-sky'),'0');
  await openItem('claim-burst','');
  await page.locator('[data-emoji]').click();
  await cell('claim-burst').locator('.hs-spray i').first().waitFor();
  assert.match(await cell('claim-burst').locator('.hs-spray').innerText(),/🎉/);
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.waitForFunction(()=>!document.querySelector('.hs-spray i'));
  await openItem('typewriter');
  await button('typewriter').click();
  assert.equal(await button('typewriter').textContent(),'你好，Motion');
  await openItem('bounce-loader');
  await button('bounce-loader').click();
  assert.equal(await button('bounce-loader').getAttribute('aria-pressed'),'false');
  assert.equal(await page.evaluate(()=>document.getAnimations().length),0);
  await page.emulateMedia({reducedMotion:'no-preference'});
  checked('OTP edit and paste, reveal selection, invalid state, keyboard tooltip, reverse dates, billing, touch and reduced motion');

  for (const id of halfCells) {
    const mountName = 'mount'+id.split('-').map(w=>w[0].toUpperCase()+w.slice(1)).join('');
    await fragment(id,id,`
      const nodes = [...document.querySelectorAll('.hs')];
      window.requests = [];
      const mount = el => ${mountName}(el,{
        seconds:.12, onEnd() { window.ended = true; },
        run(signal, report) { return new Promise((resolve,reject)=>requests.push({signal,report,resolve,reject})); }
      });
      nodes.forEach(node=>mount(node).destroy());
      window.instances = nodes.map(mount);
    `,2);
    assert.equal(await page.evaluate(()=>window.instances?.length),2,id);
    if (id !== 'flow-counter') await page.evaluate(()=>{
      const first = document.querySelector('.hs');
      (first.querySelector('button') || first.querySelector('input')).click();
    });
    if (id==='upload-circle') {
      await page.evaluate(()=>{
        document.querySelector('button').click();
        requests[0].report(100);
      });
      assert.equal(await page.evaluate(()=>requests.length),1);
      assert.equal(await cell(id).first().getAttribute('data-state'),'pending');
      assert.equal(await cell(id).first().locator('b').textContent(),'100%');
      await page.evaluate(()=>{
        instances[0].cancel();
        instances[0].play();
        requests[0].report(87);
        requests[0].resolve();
        requests[1].report(12);
      });
      assert(await page.evaluate(()=>requests[0].signal.aborted));
      assert.equal(await cell(id).first().locator('b').textContent(),'12%');
      await page.evaluate(()=>requests[1].reject());
      assert.equal(await cell(id).first().getAttribute('data-state'),'error');
      await button(id).first().click();
      await page.evaluate(()=>requests[2].resolve());
      assert.equal(await cell(id).first().getAttribute('data-state'),'done');
      assert.equal(await cell(id).last().getAttribute('data-state'),'idle');
    } else if (id==='flow-counter') {
      await page.evaluate(()=>{for (const n of [999,1000,1289.2,1234.56]) instances[0].set(n);});
      await page.emulateMedia({reducedMotion:'reduce'});
      await page.waitForFunction(()=>[...document.querySelector('.hs').querySelectorAll('i')]
        .map(i=>i.textContent[0]).join('')==='123456');
      assert.equal(await cell(id).first().locator('[role=img]').getAttribute('aria-label'),'1,234.56');
      await page.emulateMedia({reducedMotion:'no-preference'});
      assert.equal(await cell(id).first().locator('button').count(),0);
      await page.evaluate(()=>instances[0].set(120.1, {scrubbing:true}));
      assert.equal(await cell(id).first().locator('[role=img]').getAttribute('aria-label'),'120.1');
    } else if (id==='deadline-ring') {
      await page.waitForFunction(()=>window.ended===true);
      assert.equal(await cell(id).first().locator('b').textContent(),'0');
    }
    await page.evaluate(()=>{
      instances.forEach(ui=>ui.destroy());
      requests.forEach(r=>r.resolve());
    });
    assert.equal(await page.evaluate(()=>document.querySelectorAll('[data-state=pending]').length),0,id);
  }
  checked('22 CLI fragments isolated in pairs, remount and destroy, counter reversal, actual timer, stale upload and retry');
}
