// Optional acceptance test for the isolated demo. The installed skill has no browser dependency.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE ?? 'playwright');
const [site, address] = process.argv.slice(2);
const dist = path.resolve(site, 'dist');
const root = new URL(address);
const offline = pathToFileURL(path.join(dist,'index.html')).href;
const { contributors } = JSON.parse(fs.readFileSync(path.join(dist,'data/contributors.json')));
const wta = contributors.find(p=>p.id==='wta');
const atlas = wta.projects.find(p=>p.id==='atlas');
const browser = await chromium.launch({ executablePath:process.env.CHROME_BIN });
const errors = [];
function watch(page) {
  page.setDefaultTimeout(5000);
  page.on('pageerror',e=>errors.push(e.message));
  page.on('request',r=>{
    if (!['data:','file:'].includes(new URL(r.url()).protocol) && new URL(r.url()).origin!==root.origin) errors.push(r.url());
  });
  page.on('response',r=>{ if (r.status() >= 400 && !r.url().includes('intentionally-missing')) errors.push(r.url()); });
  return page;
}
const n = text => Number(text.replace(/[^\d]/gu,''));
const labels = async (page,selector) => (await page.locator(selector).allTextContents()).map(n);
try {
  const p = watch(await browser.newPage({viewport:{width:1280,height:900},reducedMotion:'reduce'}));
  const goto = route => p.goto(new URL(route,root).href);
  const count = selector => p.locator(selector).count();
  await goto('');
  assert.equal(await count('.home-grid .project-card'),3);
  assert.deepEqual(await labels(p,'.summary-band dd'),[6,6,1279,94553]);
  await p.click('[data-theme-toggle]');
  assert.equal(await p.getAttribute('html','data-theme'),'dark');
  await p.click('.project-card[data-project=atlas] h3 a');
  assert.equal(await p.textContent('h1'),'Atlas Kit');
  assert.equal(await p.getAttribute('html','data-theme'),'dark');
  await p.click('[data-section="changes"]');
  assert.equal(await p.getAttribute('[data-section=changes]','aria-current'),'location');
  await p.click('.ledger-disclosure');
  assert.ok(await p.isVisible('.ledger-entry'));
  await p.click('[data-section="contributors"]');
  const wtaCount = () => labels(p,'.ranking tr[data-id=wta] [data-value]');
  assert.deepEqual(await wtaCount(),[atlas.commits,atlas.additions]);
  await p.click('.ranking tr[data-id=wta] a');
  assert.equal(await p.inputValue('[data-filter=project]'),'atlas');
  await p.locator('.day:enabled').first().waitFor();
  assert.deepEqual(await labels(p,'[data-lifetime]'),[atlas.commits,atlas.additions]);
  await goto('projects/');
  await p.click('[data-group-filter=开发工具]');
  assert.equal(await count('.project-card:visible'),3);
  await p.fill('#catalog-query','atlas');
  assert.equal(await count('.project-card:visible'),1);
  await p.fill('#catalog-query','xxx-unmatched');
  await p.click('#reset-catalog');
  assert.equal(await count('.project-card:visible'),6);
  await goto('changelog/');
  await p.selectOption('#timeline-project','atlas');
  await p.fill('#timeline-query','键盘');
  assert.equal(await count('.ledger-entry:visible'),1);
  await p.selectOption('#timeline-category','修复');
  assert.ok(await p.isVisible('#timeline-empty'));
  await p.selectOption('#timeline-category','功能');
  await p.click('.ledger-entry:visible a');
  assert.match(p.url(),/\/changelog\/#task-/u);
  await p.locator('.log-entry:target').waitFor({state:'visible'});
  await p.click('.log-entry:target summary');
  await p.click('.log-entry:target a.commit-link');
  await p.locator('.commit-list li:target').waitFor({state:'visible'});
  assert.equal(await count('.commit-list li:visible'),30);
  await p.click('[data-more]');
  assert.equal(await count('.commit-list li:visible'),60);
  const hash = await p.locator('.commit-list li').last().getAttribute('id');
  await goto('projects/atlas/commits/#'+hash);
  await p.locator('.commit-list li:target').waitFor({state:'visible'});
  await p.fill('[data-commit-query]','_no-match_');
  assert.ok(await p.isVisible('[data-no-commits]'));
  console.log('Home, theme, catalog, interval ledger, linked tasks, deep commits and project ranking passed.');
  await goto('contributors/');
  assert.deepEqual(await wtaCount(),[wta.commits,wta.additions]);
  const choose = (key,value) => p.selectOption('[data-filter='+key+']',value);
  await choose('sort','additions');
  const added = await labels(p,'tbody tr:visible [data-value=additions]');
  assert.deepEqual(added,[...added].sort((a,b)=>b-a));
  await choose('group','开发工具');
  assert.equal((await wtaCount())[0],wta.projects.filter(p=>['atlas','pilot','orbit'].includes(p.id)).reduce((n,p)=>n+p.commits,0));
  await choose('project','atlas');
  assert.deepEqual(await wtaCount(),[atlas.commits,atlas.additions]);
  for (const period of ['week','month','year']) {
    await choose('period',period);
    const actual = await p.evaluate(()=>{
      const root = document.querySelector('[data-ranking]');
      const period = root.querySelector('[data-filter=period]').value;
      const through = root.dataset.through;
      const from = period==='year' ? through.slice(0,4)+'-01-01' :
        new Date(Date.parse(through)-(period==='month'?29:6)*86400000).toISOString().slice(0,10);
      return [...root.querySelectorAll('tbody tr')].every(el=>{
        const daily = JSON.parse(el.dataset.daily).filter(([id,d])=>id==='atlas' && d>=from && d<=through);
        const count = daily.reduce((n,r)=>n+r[2],0);
        return count ? !el.hidden && String(count)===el.querySelector('[data-value=commits]').textContent.replaceAll(',','') : el.hidden;
      });
    });
    assert.ok(actual,period);
  }
  await choose('group','数据分析');
  assert.equal(await p.inputValue('[data-filter=project]'),'');
  await p.keyboard.press('Control+k');
  await p.fill('#global-query','WTA');
  await p.keyboard.press('Enter');
  await p.waitForURL('**/contributors/wta/');
  assert.equal(await p.textContent('h1'),'WTA');
  console.log('Global totals, sort, group, repository, 7/30-day and year filters, keyboard search passed.');
  await p.setViewportSize({width:390,height:844});
  const year = await p.locator('[data-filter=period] option').nth(1).getAttribute('value');
  await choose('period',year);
  const day = p.locator('.day.level-3:enabled,.day.level-2:enabled').last();
  const date = await day.getAttribute('data-date');
  const amount = Number((await day.getAttribute('aria-label')).match(/· (\d+) 次提交/u)[1]);
  await day.click();
  assert.equal(await count('.commit-list li:visible'),amount);
  assert.equal(await count('.commit-list li:visible[data-date="'+date+'"]'),amount);
  assert.equal(new URL(p.url()).searchParams.get('day'),date);
  await p.reload();
  await p.locator('[data-clear-day]').waitFor();
  assert.equal(await count('.commit-list li:visible'),amount);
  await p.click('[data-clear-day]');
  assert.equal(await count('.day[aria-pressed=true]'),0);
  assert.equal(await p.getAttribute('.day:focus','data-date'),date);
  await p.keyboard.press('ArrowLeft');
  const prior = await p.getAttribute('.day:focus','data-date');
  assert.equal(Date.parse(date)-Date.parse(prior),7*86400000);
  await p.keyboard.press('Enter');
  assert.equal(await p.getAttribute('.day[aria-pressed=true]','data-date'),prior);
  await choose('project','atlas');
  assert.equal(await count('[data-breakdown]:visible'),1);
  assert.equal(await count('.day[aria-pressed=true]'),0);
  console.log('Year and repository heatmap, daily drill-down, refresh, reset and keyboard movement passed.');
  await p.goto(offline);
  await p.click('.project-card[data-project=atlas] h3 a');
  assert.match(p.url(),/\/projects\/atlas\/index\.html$/u);
  await p.click('[data-section=contributors]');
  await p.click('[data-id=wta] a');
  assert.match(p.url(),/\/contributors\/wta\/index\.html\?project=atlas/u);
  await p.locator('.day:enabled').first().waitFor();
  assert.deepEqual(await labels(p,'[data-lifetime]'),[atlas.commits,atlas.additions]);
  assert.ok(await count('.day')>=365);
  await p.click('[data-open-search]');
  await p.fill('#global-query','键盘导航');
  await p.keyboard.press('Enter');
  await p.waitForURL('**/projects/atlas/changelog/index.html#task-*');
  await p.click('.log-entry:target summary');
  await p.click('.log-entry:target a.commit-link');
  await p.locator('.commit-list li:target').waitFor({state:'visible'});
  const missing = await goto('intentionally-missing/');
  assert.equal(missing.status(),404);
  assert.ok(await p.isVisible('h1'));
  await p.close();
  const staticPage = watch(await browser.newPage({javaScriptEnabled:false}));
  for (const [route,selector] of [['','.project-card'],['changelog/','.ledger-disclosure'],['contributors/','.ranking'],
    ['contributors/wta/','.day'],['projects/atlas/commits/','.commit-list li']]) {
    await staticPage.goto(new URL(route,root).href);
    assert.ok(await staticPage.isVisible(selector));
  }
  await staticPage.close();
  console.log('Static HTML without JavaScript, offline links, search, project drill-down and HTTP 404 passed.');
  const routes = ['','projects/','projects/atlas/','projects/atlas/changelog/','projects/atlas/commits/',
    'projects/atlas/contributors/','changelog/','contributors/','contributors/wta/'];
  for (const width of [320,390,768,1024,1440]) {
    const page = watch(await browser.newPage({viewport:{width,height:860},colorScheme:width===390 || width===1024?'dark':'light'}));
    for (const route of routes) {
      const response = await page.goto(new URL(route,root).href);
      assert.equal(response.status(),200);
      const { actual, duplicates } = await page.evaluate(()=>{
        const ids = Array.from(document.querySelectorAll('[id]'),el=>el.id);
        return { actual:document.documentElement.scrollWidth,duplicates:ids.length-new Set(ids).size };
      });
      assert.equal(actual,width,route+' at '+width+' overflows to '+actual);
      assert.equal(duplicates,0,route);
    }
    await page.close();
  }
  assert.deepEqual(errors,[]);
  console.log('All nine layouts at five breakpoints passed without off-site requests or uncaught browser errors.');
} finally {
  await browser.close();
}
