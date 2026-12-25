import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

export async function checkDashboardMotion({ page, load, url, temp, openItem, dashboardIds, extract, checked, screenshot }) {
  // 1) 点阵柱图与指标微卡：指标/粒度/明暗切换、键盘擦洗、回放接管与减少动效
  await openItem('dot-matrix-chart', '?embed', 860, 660);
  await page.locator('[data-metric="impact"]').click();
  assert.equal(await page.locator('[data-metric="impact"]').getAttribute('aria-pressed'), 'true');
  await page.locator('.dm-theme-btn').click();
  assert.equal(await page.locator('.dm-board').getAttribute('data-theme'), 'light');
  await page.locator('.dm-canvas-box').focus();
  await page.keyboard.press('ArrowRight');
  await page.locator('.dm-tip').waitFor({ state: 'visible' });
  await screenshot('dot-matrix-chart');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.locator('[data-gran="weekly"]').click();
  assert.equal(await page.locator('[data-gran="weekly"]').getAttribute('aria-pressed'), 'true');
  await page.emulateMedia({ reducedMotion: 'no-preference' });

  for (const id of ['kpi-balance-dots', 'kpi-income-bars', 'kpi-budget-meter']) {
    await openItem(id);
    const before = await page.locator('[data-val]').textContent();
    await page.locator('[data-metric=impact]').click();
    await page.waitForFunction(n => document.querySelector('[data-val]').textContent !== n, before);
    if (id === 'kpi-budget-meter') {
      const meter = page.locator('[data-spend-box]');
      await meter.press('Enter');
      assert.equal(await meter.getAttribute('aria-pressed'), 'true');
      await meter.press('Escape');
      assert.equal(await meter.getAttribute('aria-pressed'), 'false');
    } else {
      const plot = page.getByRole('slider');
      await plot.press('End');
      assert.equal(await plot.getAttribute('aria-valuenow'), await plot.getAttribute('aria-valuemax'));
    }
  }

  // 2) 斜纹阈值图与花瓣漏斗：键盘调阈值实时翻转达标柱体、花瓣聚焦
  await openItem('hatched-threshold-chart', '?embed', 860, 660);
  const aboveBefore = await page.locator('.ht-bar-track[data-above="true"]').count();
  await page.locator('.ht-thresh').focus();
  for (let i = 0; i < 10; i++) await page.keyboard.press('ArrowDown');
  const aboveAfter = await page.locator('.ht-bar-track[data-above="true"]').count();
  assert(aboveAfter > aboveBefore, 'lowering threshold should flip more bars above target');
  await screenshot('hatched-threshold-chart');
  await openItem('petal-funnel');
  await page.locator('.pf-petal').first().click();
  assert.equal(await page.locator('.pf-petal').first().getAttribute('data-active'), 'true');
  await screenshot('petal-funnel');

  // 3) 双期面积与砖纹归因图：图示菜单筛选淡退表格与弹出占比条
  await openItem('brick-attribution-bars', '?embed', 860, 660);
  await page.locator('[data-filter-btn]').click();
  await page.locator('[data-opt-cause="ranking"]').click();
  assert.equal(await page.locator('.bab-row[data-dim="true"]').count(), 4);
  await page.locator('[data-share-slot]').waitFor({ state: 'visible' });
  await screenshot('brick-attribution-bars');

  // 4) 3D 气泡矩阵与同心弧环：键盘遍历气泡、切换标签与胶囊柱
  await openItem('bubble-quadrant-chart', '?embed', 860, 660);
  await page.locator('.bqc-wrap').focus();
  await page.keyboard.press('ArrowRight');
  await page.locator('[data-btip]').waitFor({ state: 'visible' });
  await page.locator('[data-tab="questions"]').click();
  assert.equal(await page.locator('[data-tab="questions"]').getAttribute('aria-selected'), 'true');
  await screenshot('bubble-quadrant-chart');

  // 5) 竞品折线、韦恩与擦洗表：越过超越周次点亮徽章 + 行内折线擦洗改写关键词数
  await openItem('crossover-line-chart', '?embed', 860, 660);
  await page.locator('.clc-wrap').focus();
  await page.keyboard.press('End');
  assert.equal(await page.locator('[data-milestone]').getAttribute('data-reached'), 'true');
  await openItem('scrub-sparkline-table');
  const firstKw = page.locator('.sst-kw-val').first();
  const latestKw = await firstKw.textContent();
  await page.locator('.sst-spark-cell').first().focus();
  await page.keyboard.press('Home');
  assert.notEqual(await firstKw.textContent(), latestKw);
  await screenshot('scrub-sparkline-table');

  // 6) 财务双波与双向现金流：粒度切换、构成维度切换与导出轻提示
  await openItem('granularity-spline-chart', '?embed', 860, 660);
  await page.locator('[data-gran-btn]').click();
  await page.locator('[data-g="weekly"]').click();
  assert.equal(await page.locator('[data-gran-label]').textContent(), 'Weekly');
  await openItem('striped-breakdown-bars');
  await page.locator('[data-dim-btn]').click();
  await page.locator('[data-dim="payment"]').click();
  assert.equal(await page.locator('.sbb-name').first().textContent(), 'Card');
  await openItem('export-action-toast');
  await page.locator('[data-export-btn]').click();
  await page.locator('[data-exp="csv"]').click();
  await page.locator('[data-toast][data-open="true"]').waitFor({ state: 'visible' });
  await screenshot('export-action-toast');

  // 7) 三端容器响应报表台：预设切换驱动 @container 侧栏/底栏变形与筛选状态保持
  await openItem('responsive-report-shell', '?embed', 860, 660);
  assert.equal(await page.locator('.rr-sidebar').isVisible(), true);
  assert.equal(await page.locator('.rr-bottom-nav').isVisible(), false);
  assert(await page.locator('[data-preset="mobile"]').isHidden());
  await page.locator('.rr-sim').click();
  await page.locator('[data-preset="mobile"]').click();
  await page.waitForTimeout(480);
  assert.equal(await page.locator('.rr-sidebar').isVisible(), false);
  assert.equal(await page.locator('.rr-bottom-nav').isVisible(), true);
  await page.locator('[data-status="paid"]').click();
  assert.equal(await page.locator('[data-status="paid"]').getAttribute('aria-selected'), 'true');
  await screenshot('responsive-report-shell-mobile');

  for (const id of dashboardIds) {
    const [html, css, js] = extract(id, id);
    const name = js.match(/function (mount\w+)\(/)[1];
    const setup = 'const mount = '+name+'; const roots = [...document.querySelectorAll("main > :first-child")];'+
      'const items = roots.map(root => mount(root)); items[0].destroy(); items[0] = mount(roots[0]);';
    fs.writeFileSync(path.join(temp, id+'.html'), '<!doctype html><meta charset="utf-8"><style>'+css+'</style>'+
      ('<main>'+html+'</main>').repeat(2)+'<script>'+js+'\n'+setup+'</script>');
    await load(url(id+'.html'), 590, 820);
    assert.equal(await page.evaluate(()=>items.length), 2, id);
    assert(await page.evaluate(()=>{
      const ids = Array.from(document.querySelectorAll('svg [id]'), el=>el.id);
      return ids.length === new Set(ids).size;
    }), id+' duplicate SVG ids');
    const remount = async options => {
      await page.emulateMedia({reducedMotion:'reduce'});
      await page.evaluate(options => {
        items[0].destroy();
        items[0] = mount(roots[0], options);
      }, options);
    };
    if (id === 'dot-matrix-chart') {
      await remount({series:{'total-daily':[1,1,1], 'total-weekly':[2,null]}, dates:['A','B','C'], unitScale:24});
      const plot = page.locator('.dm-canvas-box').first();
      for (const key of ['Home','ArrowRight','ArrowRight']) {
        await plot.press(key);
        assert.equal(await page.locator('[data-tip-val]').first().textContent(),'$24K');
      }
      assert.equal(await page.locator('[data-sum]').first().textContent(),'$72K');
      await page.evaluate(()=>items[0].setData('total','weekly'));
      await plot.press('End');
      assert.equal(await plot.getAttribute('aria-valuemax'),'2');
      assert.equal(await page.locator('[data-tip-val]').first().textContent(),'—');
    }
    if (id === 'concentric-intent-arcs') {
      const ideas = [74,57,40].map((r,i)=>({
        r, count:[99,1,0][i], id:'group'+i, name:'Group '+i, short:'G'+i, sub:'', color:'#000'
      }));
      await remount({data:{ideas}});
      assert.deepEqual(await page.evaluate(()=>[...roots[0].querySelectorAll('.cia-fill')].map(arc=>
        Math.round(100*(1-Number(arc.getAttribute('stroke-dashoffset'))/(2*Math.PI*arc.r.baseVal.value))))),[99,1,0]);
      await remount({data:{ideas:ideas.map(item=>({...item,count:0}))}});
      assert.equal(await page.locator('main').first().locator('.cia-fill:visible').count(),0);
    }
    if (id === 'striped-breakdown-bars') {
      await remount({data:{channel:{label:'Total',items:[{name:'A',amount:0},{name:'B',amount:0}]}}});
      assert.equal(await page.locator('[data-vol-total]').first().textContent(),'$0');
    }
    if (id === 'granularity-spline-chart') {
      await remount({gran:'quarterly',data:{quarterly:{
        label:'季度',labels:['春','夏','秋','冬'],you:[4,9,12,16],sim:[3,4,5,6]
      }}});
      const labels = await page.locator('main').first().locator('svg text').allTextContents();
      assert.deepEqual(labels.slice(-4),['春','夏','秋','冬']);
      assert(labels.includes('16%'));
    }
    if (id === 'crossover-line-chart') {
      const weeks = Array.from({length:12}, (_,i)=>'W'+i);
      const series = ['r1','you'].map((id,i)=>({id,name:id,width:2,color:'#333',vals:weeks.map(()=>i?10:30)}));
      await remount({data:{google:{weeks,series,rivalId:'r1',crossIdx:6,milestone:'Passed A'}}});
      await page.locator('.clc-wrap').first().press('End');
      assert.equal(await page.locator('[data-milestone]').first().getAttribute('data-reached'),'false');
      assert.equal(await page.locator('main').first().locator('.clc-cross-marker').count(),0);
    }
    if (id === 'kpi-budget-meter') {
      for (const [income,spend,expected] of [[100,79,'79%'],[100,80,'80%'],[100,110,'110%'],[0,5,'—']]) {
        await remount({data:{total:{income,spend,targetPct:80}}});
        assert.equal(await page.locator('[data-pct]').first().textContent(),expected);
      }
    }
    await page.emulateMedia({reducedMotion:'no-preference'});
    if (id === 'venn-overlap-chart') assert.equal(await page.locator('.voc-svg clipPath').count(), 2);
    if (id === 'export-action-toast') {
      await page.evaluate(() => {
        items[0].destroy();
        window.jobs = [];
        items[0] = mount(roots[0], {
          onAction: (kind, signal) => new Promise((resolve, reject) => jobs.push({ kind, signal, resolve, reject }))
        });
      });
      const card = page.locator('main').first();
      const btn = card.locator('[data-export-btn]');
      const toast = card.locator('[data-toast]');
      const send = async kind => {
        await btn.click();
        await card.locator('[data-exp="' + kind + '"]').click();
        assert.equal(await btn.getAttribute('aria-busy'), 'true');
        assert(!await toast.isVisible());
      };
      await send('pdf');
      await send('csv');
      assert.deepEqual(await page.evaluate(() => jobs.map(job => [job.kind, job.signal.aborted])), [['pdf', true], ['csv', false]]);
      await page.evaluate(() => jobs[0].resolve('stale'));
      assert(!await toast.isVisible());
      await page.evaluate(() => jobs[1].reject(new Error('offline')));
      await card.locator('[data-toast][data-error]').waitFor();
      assert.equal(await toast.locator('.eat-toast-ico').textContent(), '!');
      await send('link');
      await page.evaluate(() => jobs[2].resolve('Copied'));
      await card.locator('[data-toast][data-open="true"]:not([data-error])').waitFor();
      assert.equal(await toast.locator('[data-toast-msg]').textContent(), 'Copied');
      await send('csv');
      await page.evaluate(() => { items[0].destroy(); jobs[3].resolve('late'); });
      assert(await page.evaluate(() => jobs[3].signal.aborted));
      assert(!await toast.isVisible());
    }
    await page.evaluate(() => items.forEach(ui => ui.destroy()));
  }
  checked('20 independent dashboard components and responsive report, interactive controls, responsive @container morphs and dual-instance SVG isolation');
}
