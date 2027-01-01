import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

export async function checkAgentProgressPill({page,openItem,load,url,gallery,temp,extract,checked,screenshot,tap}) {
  const id = 'agent-progress-pill';
  const toggle = page.locator('.ap-toggle').first();
  const pick = page.locator('.ap-pick');
  const fits = scope => scope.locator('html').evaluate(el => el.scrollWidth <= innerWidth+1 && el.scrollHeight <= innerHeight+1);
  const settle = scope => scope.locator('.agent-pill').first().evaluate(el =>
    Promise.allSettled(el.getAnimations({subtree:true}).filter(a => a instanceof CSSTransition).map(a => a.finished)));
  for (const [w,h] of [[590,393],[430,287]]) {
    await openItem(id,'?embed',w,h);
    assert.equal(await page.getByRole('button').count(),1);
    await tap(toggle);
    await settle(page);
    await pick.nth(1).click();
    await pick.first().press('Space');
    await settle(page);
    assert.equal(await page.locator('.ap-row[data-active] strong').first().textContent(),'GPT');
    assert(await page.locator('.ap-note[aria-hidden="false"] span').evaluate(el=>el.scrollWidth <= el.clientWidth+1));
    assert(await fits(page));
    await screenshot('agent-pill-'+w);
    await toggle.press('Enter');
    await toggle.press('Space');
    assert.equal(await pick.first().getAttribute('aria-expanded'),'true');
    await pick.first().press('Escape');
    assert.equal(await pick.first().getAttribute('aria-expanded'),'false');
    await page.keyboard.press('Escape');
    assert(await toggle.evaluate(el => el === document.activeElement && el.ariaExpanded === 'false'));
  }
  checked('progress pill touch, switch message, fast reversal, retained selection and keyboard focus');

  await openItem(id,'?embed&replay');
  await page.locator('[data-playing] [data-active] .ap-label strong').filter({hasText:'Gemini'}).waitFor();
  await page.locator('[data-playing] [data-active] .ap-label strong').filter({hasText:'GPT'}).waitFor();
  await page.locator('.agent-pill[data-detail]:not([data-open])').waitFor();
  await page.locator('.agent-pill[data-theme="dark"][data-open] [data-done][data-active]').waitFor();
  await page.locator('.ap-row:nth-child(3)[data-active]:not([data-wait])').waitFor();
  await page.emulateMedia({reducedMotion:'reduce',forcedColors:'active'});
  await page.waitForFunction(()=>!document.querySelector('[data-playing]') && document.querySelector('.ap-count b').textContent === '9');
  assert.equal(await page.locator('.agent-pill').evaluate(n=>n.getAnimations({subtree:true}).length),0);
  assert(await page.locator('.ap-activity [data-lane="2"]').count()>0);
  await pick.last().press('Enter');
  assert.equal(await page.locator('.ap-row[data-active]').count(),0);
  await screenshot('agent-pill-contrast');
  await page.emulateMedia({reducedMotion:'no-preference',forcedColors:'none'});
  checked('progress pill replay, handoff while folded, dark theme, reduced motion and contrast');

  await load(gallery,320,800);
  await page.waitForFunction(()=>!document.querySelector('iframe:not(.ready)'));
  await page.getByRole('searchbox').fill('Agent 进度胶囊');
  const article = page.locator('article');
  const dialog = page.locator('dialog[open]');
  for (const scope of [article, dialog]) {
    if (scope === dialog) {
      await article.locator('.open').click();
      await dialog.locator('.tempo').click();
    }
    const frame = scope.frameLocator('iframe.ready');
    await scope.locator('.replay').first().click();
    await frame.locator('[data-playing] [data-open]').waitFor();
    await settle(frame);
    await frame.locator('.ap-pick').last().click();
    assert.equal(await frame.locator('[data-playing]').count(),0);
    await settle(frame);
    assert.equal(await frame.locator('.ap-pick').last().getAttribute('aria-expanded'),'true');
    assert(await fits(frame));
  }
  await screenshot('agent-pill-mobile');
  await dialog.locator('.close').click();
  checked('progress pill mobile gallery, detail, tempo, replay and manual takeover');

  const [html,css,js] = extract(id,id);
  const [ring,ringCss,ringJs] = extract('agent-activity-ring','agent-activity-ring');
  fs.writeFileSync(path.join(temp,'pills.html'),`<!doctype html><meta charset="utf-8">
    <style>body{display:flex;gap:8px;align-items:start}${css}\n${ringCss}</style>
    ${html.repeat(2)}${ring}
    <script>${js}\n${ringJs}
      const [first,second] = document.querySelectorAll('.agent-pill');
      const changes = [];
      const options = {onChange:s=>changes.push(s)};
      let ui = mountAgentProgressPill(first,options);
      const other = mountAgentProgressPill(second,{expanded:true});
      const tool = mountAgentActivityRing(document.querySelector('.agent-ring'),{state:'terminal'});
    </script>`);
  await load(url('pills.html'),920,500);
  await toggle.click();
  await pick.first().click();
  await toggle.click();
  await page.evaluate(()=>ui.set({
    title:'<i>宿主任务</i>', seconds:61, cost:.23, history:[[0,1,2]],
    agents:[{progress:3.9, message:'<b>外部消息</b>'},{progress:4},{waiting:true}]
  }));
  assert.match(await toggle.getAttribute('aria-label'),/^主任务，<i>宿主任务<\/i>，已完成 6\/11，1:01，\$0.23$/);
  assert.equal(await page.locator('.ap-count .ap-total').first().textContent(),'/11');
  assert.equal(await page.locator('.ap-count b').last().textContent(),'0');
  assert.equal(await page.locator('.agent-ring').getAttribute('data-activity'),'terminal');
  await toggle.click();
  assert.equal(await page.locator('.ap-note[aria-hidden="false"] span').textContent(),'<b>外部消息</b>');
  assert.equal(await page.locator('.ap-note b').count(),0);
  assert.equal(await page.locator('.ap-activity [data-lane]').count(),3);
  assert.deepEqual(await page.evaluate(()=>changes),[
    {expanded:true,selected:null},{expanded:true,selected:0},{expanded:false,selected:0},{expanded:true,selected:0}
  ]);
  await page.evaluate(()=>other.set({
    lead:'调度器', title:'自定义步数', seconds:12,
    agents:[{steps:2, progress:9},{steps:5, progress:2.5},{steps:3, progress:4}]
  }));
  assert.equal(await page.locator('.agent-pill').last().locator('.ap-bits i').count(),10);
  assert.equal(await page.locator('.ap-count .ap-total').last().textContent(),'/10');
  assert.equal(await page.locator('.ap-count b').last().textContent(),'7');
  assert.match(await page.locator('.ap-toggle').last().getAttribute('aria-label'),/^调度器，自定义步数，已完成 7\/10，0:12$/);
  assert.equal(await page.evaluate(()=>{
    ui.set({agents:[{progress:4}]});
    ui.destroy();
    ui.set({title:'迟到快照'});
    return first.getAnimations({subtree:true}).length;
  }),0);
  await toggle.click();
  assert.equal(await toggle.getAttribute('aria-expanded'),'false');
  assert.doesNotMatch(await toggle.getAttribute('aria-label'),/迟到/);
  await page.evaluate(()=>{ ui = mountAgentProgressPill(first,options); });
  await toggle.click();
  assert.equal(await page.evaluate(()=>changes.length),5);
  assert.equal(await page.locator('.ap-bits i').count(),21);
  assert.equal(await page.locator('.ap-activity rect').count(),600);
  await page.evaluate(()=>{ui.destroy();other.destroy();tool.destroy();});
  checked('progress pill paired excerpts, dynamic steps, safe text, callbacks, destroy and remount');
}
