import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

export async function checkDateRangePicker({page,openItem,load,url,gallery,temp,extract,checked,screenshot,tap}) {
  const id = 'date-range-picker';
  const live = page.locator('.drp:not(.drp-preview)').first();
  const date = (day, scope = live) => scope.locator('[data-date="'+day+'"]');
  const values = () => live.locator('input').evaluateAll(nodes => nodes.map(n => n.value));
  const fits = scope => scope.locator('.drp-panel').evaluate(panel => {
    const bounds = panel.getBoundingClientRect();
    return bounds.top >= 0 && bounds.bottom <= innerHeight+1 && document.documentElement.scrollWidth <= innerWidth;
  });
  for (const [w,h,months] of [[590,393,2],[430,287,1]]) {
    await openItem(id,'?embed',w,h);
    assert.equal(await live.locator('[role=grid]:visible').count(),months);
    assert(await fits(live));
    assert.deepEqual(await values(),['2026-12-29','2026-12-31']);
    await screenshot('date-picker-'+w);
    await tap(date('2026-12-03'));
    await live.locator('.drp-panel[data-draft]').waitFor();
    await tap(date('2026-12-03'));
    await live.locator('.drp-count').getByText('共 1 天').waitFor();
  }
  await openItem(id,'?embed&show&replay');
  await page.locator('.drp-preview [data-draft]').waitFor();
  await date('2026-12-31').click();
  assert.equal(await page.locator('.drp-preview').count(),0);
  await date('2026-11-29').hover();
  assert.equal(await live.locator('[data-preview]').getAttribute('data-date'),'2026-11-29');
  assert.equal(await live.locator('[aria-selected=true]').count(),1);
  assert.equal(await live.locator('.drp-count').textContent(),'共 33 天');
  await date('2026-11-29').click();
  assert.deepEqual(await values(),['2026-11-29','2026-12-31']);
  assert.equal(await live.locator('[aria-selected=true]').count(),33);
  assert.equal(await live.locator('[data-tip]').count(),2);
  await live.evaluate(root => Promise.allSettled(root.getAnimations({subtree:true}).map(a=>a.finished)));
  await screenshot('date-picker-reverse');
  await date('2026-12-31').press('Space');
  await page.keyboard.press('ArrowRight');
  assert.equal(await page.locator(':focus').getAttribute('data-date'),'2027-01-01');
  await page.keyboard.press('Enter');
  assert.deepEqual(await values(),['2026-12-31','2027-01-01']);
  await page.setViewportSize({width:390,height:600});
  await page.waitForFunction(()=>document.querySelectorAll('.drp-month').length===1);
  assert.equal(await live.locator('[data-date="2027-01-01"]').count(),1);
  assert.equal(await live.locator('[data-date]:focus').getAttribute('data-date'),'2027-01-01');
  await page.setViewportSize({width:590,height:393});
  await page.waitForFunction(()=>document.querySelectorAll('.drp-month').length===2);
  await page.keyboard.press('PageDown');
  await page.keyboard.press('Space');
  await page.keyboard.press('Escape');
  assert(await live.locator('.drp-toggle:focus').count());
  assert.deepEqual(await values(),['2026-12-31','2027-01-01']);
  await live.locator('.drp-toggle').click();
  await live.getByLabel('右侧年份').selectOption('2028');
  await live.getByLabel('右侧月份').selectOption('1');
  await date('2028-02-29').press('Shift+PageDown');
  assert.equal(await page.locator(':focus').getAttribute('data-date'),'2029-02-28');
  await page.keyboard.press('Home');
  assert.equal(await page.locator(':focus').getAttribute('data-date'),'2029-02-26');
  await page.keyboard.press('End');
  assert.equal(await page.locator(':focus').getAttribute('data-date'),'2029-03-04');
  await page.emulateMedia({ reducedMotion:'reduce',forcedColors:'active' });
  await date('2029-03-04').click();
  await date('2029-03-09').click();
  await page.waitForFunction(() => !document.querySelector('.drp').getAnimations({subtree:true}).length);
  await screenshot('date-picker-contrast');
  await page.emulateMedia({ reducedMotion:'no-preference',forcedColors:'none' });
  const query = live.locator('.drp-query');
  await query.hover();
  await query.evaluate(node => Promise.allSettled(node.getAnimations().map(a=>a.finished)));
  assert.equal(await query.evaluate(node => getComputedStyle(node).color),'rgb(255, 255, 255)');
  await query.click();
  assert.match(await page.locator('.drp-result').innerText(),/2029-03-04 至 2029-03-09/);
  await live.locator('input').first().fill('20300102');
  await live.locator('input').last().fill('20300106');
  await live.locator('input').last().press('Enter');
  assert.deepEqual(await values(),['2030-01-02','2030-01-06']);
  checked('date picker bounds, touch, replay takeover, preview, reverse range, year rollover, leap day and keyboard');

  await load(gallery,320,800);
  await page.waitForFunction(() => !document.querySelector('iframe:not(.ready)'));
  await page.getByRole('searchbox').fill('双月 日期');
  const card = page.locator('article').filter({hasText:'双月日期范围选择器'});
  const frame = card.frameLocator('iframe.ready');
  await frame.locator('.drp-panel').waitFor();
  assert(await fits(frame));
  await date('2026-12-12',frame).click();
  await page.getByRole('searchbox').click();
  await frame.locator('.drp-panel').waitFor({state:'hidden'});
  await frame.locator('.drp-toggle').click();
  assert.equal(await frame.locator('input').first().inputValue(),'2026-12-12');
  await card.locator('.open').click();
  const detail = page.locator('dialog').frameLocator('iframe.ready');
  await detail.locator('.drp-panel').waitFor();
  assert(await fits(detail));
  await date('2026-12-12',detail).click();
  assert(await fits(detail));
  await date('2026-12-18',detail).click();
  assert.equal(await detail.locator('.drp-count').textContent(),'共 7 天');
  await detail.locator('.drp').evaluate(root=>Promise.allSettled(root.getAnimations({subtree:true}).map(a=>a.finished)));
  await screenshot('date-picker-detail');
  await page.locator('dialog .close').click();
  checked('date picker mobile gallery, detail and cross-frame dismissal with draft');

  const [html,css,js] = extract(id,id);
  const [ring,ringCss,ringJs] = extract('agent-activity-ring','agent-activity-ring');
  fs.writeFileSync(path.join(temp,'picker-host.html'),`<!doctype html><meta charset="utf-8">
    <style>${css}\n${ringCss}</style>${html.repeat(2)}${ring}
    <script>${js}\n${ringJs}
    const [one,two] = document.querySelectorAll('.drp');
    const events = [];
    const first = mountDateRangePicker(one,{open:true, today:'2028-03-03', min:'2028-01-01',max:'2028-03-31',
      disabled:['2028-02-21'],onChange:v=>events.push(['change',...v]),onQuery:v=>events.push(['query',...v])});
    const second = mountDateRangePicker(two,{mode:'single', value:['2028-05-05']});
    const activity = mountAgentActivityRing(document.querySelector('.agent-ring'));
    </script>`);
  await load(url('picker-host.html'),800,960);
  const start = live.locator('input').first(), end = live.locator('input').last();
  await date('2028-02-19').click();
  await date('2028-02-25').click();
  assert.match(await live.getByRole('alert').innerText(),/2028-02-21/);
  assert.deepEqual(await page.evaluate(()=>events),[]);
  await date('2028-02-20').click();
  await start.fill('2028-02-30');
  await start.press('Enter');
  assert.equal(await start.getAttribute('aria-invalid'),'true');
  assert.deepEqual(await page.evaluate(()=>events),[['change','2028-02-19','2028-02-20']]);
  await live.locator('.drp-reset').click();
  await start.fill('20280229');
  await end.fill('20280302');
  await end.press('Enter');
  assert.deepEqual(await page.evaluate(()=>events.slice(-2)),[
    ['change','2028-02-29','2028-03-02'],['query','2028-02-29','2028-03-02']
  ]);
  await live.locator('.drp-toggle').click();
  await live.locator('[data-range="7"]').click();
  assert.deepEqual(await values(),['2028-02-26','2028-03-03']);
  assert(await live.locator('[data-range="30"]').isDisabled());
  const other = page.locator('.drp').last();
  await other.locator('.drp-toggle').click();
  await date('2028-05-09',other).click();
  assert.deepEqual(await page.evaluate(()=>second.getValue()),['2028-05-09']);
  assert.deepEqual(await page.evaluate(()=>first.getValue()),['2028-02-26','2028-03-03']);
  assert.deepEqual(await page.evaluate(()=>{
    let rejected = 0;
    for (const pair of [['2028-02-19','2028-02-25'],['2028-01-01','2028-04-01'],['2028-02-30','2028-03-01']]) {
      try { first.set(pair); } catch (e) { if (e instanceof RangeError) rejected++; }
    }
    first.open();
    const old = first.getValue();
    one.querySelector('[data-date="2028-03-01"]').click();
    const names = one.getAnimations({subtree:true}).map(a=>a.animationName);
    first.destroy();
    const animations = one.getAnimations({subtree:true}).length;
    mountDateRangePicker(one,{open:true,today:'2028-04-01'});
    return [old,rejected,names.includes('drp-land'),animations,one.querySelectorAll('.drp-month').length];
  }),[['2028-02-26','2028-03-03'],3,true,0,2]);
  await date('2028-04-01').click();
  await date('2028-04-05').click();
  assert.deepEqual(await values(),['2028-04-01','2028-04-05']);
  checked('extracted date picker, manual validation, disabled dates, callbacks, single mode, independent instances and remount');
}
