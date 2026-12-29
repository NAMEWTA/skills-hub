import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

export async function checkMotionFields({page,openItem,load,url,gallery,temp,extract,checked,screenshot,tap,session}) {
  const factor = 'two-factor-setup', wheel = 'duration-wheel';
  const card = page.locator('.tfa').first();
  const phase = name => page.locator('.tfa[data-phase="'+name+'"]').first().waitFor();
  const field = page.locator('.dw').first();
  const values = () => field.locator('input').evaluateAll(inputs => inputs.map(el=>el.value));
  const fits = scope => scope.locator('html').evaluate(el => el.scrollWidth <= innerWidth+1 && el.scrollHeight <= innerHeight+1);
  for (const [w,h] of [[590,393],[430,287]]) {
    for (const id of [factor,wheel]) {
      await openItem(id,'?embed',w,h);
      assert(await fits(page),id+' '+w);
      await screenshot(id+'-'+w);
    }
  }

  await openItem(factor);
  const code = card.locator('input');
  await tap(card.locator('button'));
  await phase('entry');
  assert(await code.evaluate(el => document.activeElement === el));
  await page.keyboard.type('482971');
  await phase('invalid');
  assert.equal(await code.getAttribute('aria-invalid'),'true');
  assert.match(await card.locator('p').innerText(),/有误/);
  await screenshot('two-factor-error');
  await phase('retry');
  assert.equal(await card.locator('.tfa-row').textContent().then(s=>s.trim()),'');
  await code.evaluate(el => {
    const data = new DataTransfer();
    data.setData('text/plain','４８２-９１７');
    el.dispatchEvent(new ClipboardEvent('paste',{clipboardData:data,bubbles:true,cancelable:true}));
  });
  await phase('enabled');
  await card.locator('.tfa-result').waitFor();
  assert.equal(await code.inputValue(),'');
  assert.equal(await card.locator('button:focus').count(),1);
  await card.evaluate(n=>Promise.allSettled(n.getAnimations({subtree:true}).map(a=>a.finished)));
  await screenshot('two-factor-success');
  await page.keyboard.press('Space');
  await phase('scan');
  await card.locator('button').press('Enter');
  await code.fill('000000');
  await phase('invalid');
  await code.press('7');
  await page.emulateMedia({forcedColors:'active',reducedMotion:'reduce'});
  await code.press('0');
  assert.equal(await code.inputValue(),'70');
  assert.equal(await card.locator('.tfa-row').textContent().then(s=>s.trim()),'70');
  await code.press('Escape');
  await phase('scan');
  await page.emulateMedia({forcedColors:'none',reducedMotion:'no-preference'});
  checked('two-factor scan, invalid sweep, paste, success, disable, fast retry, media change and Escape');

  await openItem(wheel);
  const hour = field.getByRole('spinbutton',{name:'小时'});
  const minute = field.getByRole('spinbutton',{name:'分钟'});
  const {x,y,width,height} = await minute.boundingBox();
  const pitch = (await field.boundingBox()).width/14;
  const point = n => ({x:x+width/2,y:y+height/2-n*pitch});
  const move = n => page.mouse.move(point(n).x,point(n).y,{steps:5});
  await move(0);
  await page.mouse.down();
  await move(2);
  assert.deepEqual(await values(),['1','40']);
  assert.deepEqual((await field.locator('[data-rolling] .dw-reel span').allTextContents()).slice(1,4),['35','40','45']);
  await field.evaluate(n=>Promise.allSettled(n.querySelector('.dw-highlight').getAnimations().map(a=>a.finished)));
  await screenshot('duration-rolling');
  await move(-4.8);
  await page.mouse.up();
  await page.locator('.dw:not([data-drag])').waitFor();
  assert.deepEqual(await values(),['1','05']);
  const less = field.locator('[data-step="-5"]'), more = field.locator('[data-step="5"]');
  await less.dblclick();
  assert.deepEqual(await values(),['0','55']);
  await more.click();
  assert.equal(await field.locator('[data-value="60"]').getAttribute('aria-pressed'),'true');
  await tap(field.locator('[data-value="45"]'));
  await hour.click();
  await page.keyboard.type('412');
  assert.deepEqual(await values(),['4','12']);
  await minute.press('ArrowDown');
  assert.deepEqual(await values(),['4','07']);
  const touch = (type,step) => session.send('Input.dispatchTouchEvent',{type,touchPoints:step == null ? [] : [point(step)]});
  await touch('touchStart',0);
  await touch('touchMove',2);
  await page.locator('.dw[data-drag="minute"]').waitFor();
  await touch('touchCancel');
  assert.deepEqual(await values(),['4','07']);
  await page.emulateMedia({forcedColors:'active',reducedMotion:'reduce'});
  await more.click();
  assert.deepEqual(await values(),['4','12']);
  await screenshot('duration-contrast');
  await page.emulateMedia({forcedColors:'none',reducedMotion:'no-preference'});
  checked('duration adjacent ticks, reverse drag, carry, borrow, exact typing, preset, touch cancellation and contrast');

  await load(gallery,320,800);
  await page.waitForFunction(()=>!document.querySelector('iframe:not(.ready)'));
  for (const [query,selector] of [['2FA 扫码','.tfa'],['时长 滚轮','.dw']]) {
    await page.getByRole('searchbox').fill(query);
    const article = page.locator('article');
    const small = article.frameLocator('iframe.ready');
    await small.locator(selector).waitFor();
    assert(await fits(small));
    await article.locator('.open').click();
    const dialog = page.locator('dialog[open]');
    const large = dialog.frameLocator('iframe.ready');
    await large.locator(selector).waitFor();
    assert(await fits(large));
    await dialog.locator('.tempo').click();
    await dialog.locator('.replay').first().click();
    if (selector === '.tfa') {
      await large.locator('.tfa[data-phase="entry"]').waitFor();
      await large.locator('input').fill('09');
      await large.locator('input').press('Escape');
      await large.locator('.tfa[data-phase="scan"]').waitFor();
    } else {
      await large.locator('.dw[data-drag]').waitFor();
      await large.locator('[data-step="5"]').click();
      assert.equal(await large.locator('[data-drag]').count(),0);
      assert.equal(await large.getByRole('spinbutton',{name:'分钟'}).inputValue(),'35');
    }
    await dialog.locator('.close').click();
  }
  checked('two-factor and duration mobile gallery cards, detail, tempo, replay and manual takeover');

  const [form,formCss,formJs] = extract(factor,factor);
  const [timer,timerCss,timerJs] = extract(wheel,wheel);
  fs.writeFileSync(path.join(temp,'motion-fields.html'),`<!doctype html><meta charset="utf-8">
    <style>body{display:grid;grid-template-columns:1fr 1fr;gap:1em}${formCss}\n${timerCss}</style>
    ${form.repeat(2)}${timer.repeat(2)}
    <script>${formJs}\n${timerJs}
      const requests = [], changes = [];
      const handlers = {
        verify(value,{signal}) {
          return new Promise((resolve,reject)=>requests.push({value,signal,resolve,reject}));
        },
        turnOff: () => false
      };
      const first = document.querySelector('.tfa');
      let ui = mountTwoFactorSetup(first,handlers);
      mountTwoFactorSetup(document.querySelectorAll('.tfa')[1],{enabled:true});
      const time = document.querySelector('.dw');
      const opts = {value:55,onChange:n=>changes.push(n)};
      let wheel = mountDurationWheel(time,opts);
      mountDurationWheel(document.querySelectorAll('.dw')[1],{value:12});
    </script>`);
  await load(url('motion-fields.html'),840,720);
  const status = () => card.getAttribute('data-phase');
  await card.locator('button').click();
  await code.fill('001234');
  await code.press('Enter');
  assert.deepEqual(await page.evaluate(()=>requests.map(r=>r.value)),['001234']);
  await code.press('Escape');
  await page.evaluate(()=>requests[0].resolve(true));
  assert.equal(await status(),'scan');
  assert(await page.evaluate(()=>requests[0].signal.aborted));
  await card.locator('button').click();
  await code.fill('123456');
  await page.evaluate(()=>requests[1].reject(new Error('offline')));
  assert.equal(await status(),'retry');
  assert.equal(await code.inputValue(),'123456');
  await code.press('Enter');
  await page.evaluate(()=>requests[2].resolve(true));
  assert.equal(await status(),'enabled');
  await card.locator('.tfa-result').waitFor();
  await card.locator('button').click();
  assert.equal(await status(),'kept');
  await page.evaluate(()=>ui.reset());
  await card.locator('button').click();
  await code.fill('654321');
  assert.equal(await page.evaluate(()=>{
    ui.destroy();
    requests[3].resolve(true);
    return first.getAnimations({subtree:true}).length;
  }),0);
  await page.evaluate(()=>{ui=mountTwoFactorSetup(first,handlers)});
  assert.deepEqual(await page.locator('.tfa').evaluateAll(ns=>ns.map(n=>n.dataset.phase)),['scan','enabled']);
  await more.click();
  await page.evaluate(()=>wheel.set(1439));
  assert(await more.isDisabled());
  await page.evaluate(()=>wheel.set(0));
  assert(await less.isDisabled());
  await minute.press('ArrowUp');
  assert.deepEqual(await page.evaluate(()=>changes),[60,5]);
  assert.equal(await page.locator('.dw').last().getByRole('spinbutton',{name:'分钟'}).inputValue(),'12');
  const box = await minute.boundingBox();
  await page.mouse.move(box.x+10,box.y+10);
  await page.mouse.down();
  await page.mouse.move(box.x+10,box.y-50);
  assert.equal(await field.getAttribute('data-drag'),'minute');
  assert.equal(await page.evaluate(()=>{
    wheel.destroy();
    return time.getAnimations({subtree:true}).length;
  }),0);
  await page.mouse.up();
  await page.evaluate(()=>{wheel=mountDurationWheel(time,opts)});
  await more.click();
  assert.deepEqual(await page.evaluate(()=>changes),[60,5,60]);
  checked('extracted pairs, delayed responses, rejection, retry, disable refusal, silent sync, limits and remount');
}
