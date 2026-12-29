import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { frame } from '../../skills/home/home-website/assets/website/site/templates/layout.mjs';
import { changelog } from '../../skills/home/home-website/assets/website/site/templates/ledger.mjs';
import { categories, observationWindows, statistics } from '../../skills/home/home-website/assets/website/site/templates/model.mjs';
import { detail } from '../../skills/home/home-website/assets/website/site/templates/pages.mjs';
import { openEvidenceBrowser } from './visual-refinement.mjs';

function project(id, previous, latest) {
  const periods = [latest, previous].map(([types, commits, linesAdded, linesDeleted, added], index) => ({
    key:'range-' + index, from:index ? '2025-01-01' : '2025-02-01', to:index ? '2025-02-01' : '2025-03-01',
    commits, linesAdded, linesDeleted, added, note:index ? '' : '本期附注',
    items:types.map((type, i) => [type, type + (i ? '搜索' : '表格') + '任务', []]),
  }));
  return {id, name:id, color:'teal', groups:[], mark:'code', purpose:'测试', headCommits:300, periods, stats:statistics(periods)};
}

function renderFixture(root) {
  const alpha = project('alpha', [['重构','优化','功能'],3,null,4,null], [['功能','修复','修复','维护'],5,100,2,1]);
  const beta = project('beta', [[],1,5,0,0], [['优化','功能','重构'],2,20,1,1]);
  const projects = [alpha,beta];
  const source = fileURLToPath(new URL('../../skills/home/home-website/assets/website/site/public/',import.meta.url));
  fs.cpSync(source, root, {recursive:true});
  function write(directory, section, content) {
    const dir = path.join(root,directory);
    const base = '../'.repeat(directory.split('/').length);
    fs.mkdirSync(dir,{recursive:true});
    fs.writeFileSync(path.join(dir,'index.html'), `<!doctype html><meta charset="utf-8">
      <link rel="stylesheet" href="${base}home-assets/site.css"><script defer src="${base}home-assets/app.js"></script>
      ${frame({base:'/',title:'项目进展',section,content})}`);
  }
  write('changelog','changelog',changelog('/',projects,observationWindows(projects),statistics(projects.flatMap(p=>p.periods))));
  write('projects/alpha','projects',detail('/',alpha,alpha.stats));
}

// A folded group still counts. Only filters and data-entry decide which rows are tasks.
async function check(page, expected, git, added) {
  const counts = await page.evaluate(kinds => {
    const summary = document.querySelector('.stat-summary');
    const stat = key => summary.querySelector('[data-stat="' + key + '"] dd').textContent;
    const inspect = (root, header) => {
      const rows = [...root.querySelectorAll('[data-entry]:not([hidden])')];
      return {
        actual:kinds.map(kind => rows.filter(row => row.dataset.kind === kind).length),
        reported:[...header.querySelectorAll('[data-category-count]')].map(cell=>Number(cell.textContent)),
        total:Number(header.querySelector('[data-metric="changes"]').textContent),
      };
    };
    const groups = [...document.querySelectorAll('.ledger-group:not([hidden])')];
    const windows = [...document.querySelectorAll('.ledger-window:not([hidden]) > header')];
    return {
      categories:kinds.map(key => Number(stat(key))), tasks:Number(stat('changes')),
      git:['commits','lines-added','lines-deleted'].map(stat),
      added:summary.querySelector('[data-stat="added"]:not([hidden]) dd')?.textContent,
      label:document.querySelector('#timeline-count').textContent,
      groups:groups.map(group=>inspect(group,group.querySelector('summary'))),
      windows:windows.map(header=>inspect(header.parentElement,header)),
    };
  }, categories);
  const sum = list => list.reduce((a,b) => a + b,0);
  assert.deepEqual(counts.categories,expected);
  assert.equal(counts.tasks,sum(expected));
  assert.ok(counts.label.endsWith(' · ' + counts.tasks + ' 项任务'), counts.label);
  assert.deepEqual(counts.git,git.map(String));
  assert.equal(counts.added,added?.toString());
  for (const {actual,reported,total} of [...counts.groups,...counts.windows]) {
    assert.deepEqual(reported,actual);
    assert.equal(total,sum(actual));
  }
  assert.deepEqual(categories.map((_,i) => sum(counts.groups.map(group=>group.actual[i]))),expected);
}

const siteRoot = fs.mkdtempSync(path.join(os.tmpdir(),'skills-hub-timeline-'));
const summary = {};
let test;
try {
  renderFixture(siteRoot);
  test = await openEvidenceBrowser({siteRoot,outputDir:siteRoot,summary});
  const {page,origin} = test;
  const none = [0,0,0,0,0];
  const recent = [7,120,3];
  await page.goto(origin + '/changelog/');
  await check(page,[3,2,2,2,1],[11,'未核实',7]);
  await page.selectOption('#timeline-window',{index:1});
  await check(page,[2,2,1,1,1],recent,2);
  await page.selectOption('#timeline-category','修复');
  await page.reload();
  await check(page,[0,2,0,0,0],recent);
  await page.fill('#timeline-query','无匹配');
  await check(page,none,recent);
  assert.equal(await page.isVisible('#timeline-empty'),true);
  await page.click('#reset-timeline');
  await check(page,[3,2,2,2,1],[11,'未核实',7]);
  await page.selectOption('#timeline-project','beta');
  await check(page,[1,0,1,1,0],[3,25,1],1);
  await page.fill('#timeline-query','表格');
  await check(page,[0,0,0,1,0],[3,25,1]);
  await page.fill('#timeline-query','');
  await page.selectOption('#timeline-window',{index:2});
  await check(page,none,[1,5,0]);
  assert.equal(await page.isVisible('#timeline-empty'),false);

  await page.setViewportSize({width:390,height:844});
  await page.goto(pathToFileURL(path.join(siteRoot,'projects/alpha/index.html')).href);
  await check(page,[2,2,1,1,1],[8,'未核实',6]);
  await page.selectOption('#timeline-window',{index:1});
  await check(page,[1,2,0,0,1],[5,100,2],1);
  await page.selectOption('#timeline-category','功能');
  await check(page,[1,0,0,0,0],[5,100,2],1);
  await page.fill('#timeline-query','表格');
  await check(page,[1,0,0,0,0],[5,100,2]);
  assert.equal(await page.textContent('[data-stat="head-commits"] dd'),'300');
  await page.click('#reset-timeline');
  await check(page,[2,2,1,1,1],[8,'未核实',6]);
  for (const [key,errors] of Object.entries(summary.network)) assert.deepEqual(errors,[],key);
  console.log('Home timeline totals and five categories agree with filtered rows on HTTP and file URLs.');
} finally {
  await test?.close();
  fs.rmSync(siteRoot,{recursive:true,force:true,maxRetries:3});
}
