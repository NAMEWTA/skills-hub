import assert from 'node:assert/strict';
import test from 'node:test';
import { changelog } from '../skills/home/home-website/assets/website/site/templates/ledger.mjs';
import { categories, observationWindows, statistics, windowLabel } from '../skills/home/home-website/assets/website/site/templates/model.mjs';
import { detail, overview, repositoryLog } from '../skills/home/home-website/assets/website/site/templates/pages.mjs';

function project(id, color, task, commitMonths) {
  const periods = [{
    key:'first', from:'2026-08-01', to:'2026-11-09', commits:Object.values(commitMonths).reduce((sum, count) => sum + count, 0),
    linesAdded:30, linesDeleted:5, added:0, commitMonths, items:[task],
  }];
  return {id, name:id, color, groups:[], mark:'code', purpose:'测试项目', headCommits:42, periods, stats:statistics(periods)};
}

const projects = [
  project('Alpha', 'amber', ['修复','阻止空名称',[],{id:'task-alpha',date:'2026-11-03',area:'申请表'}], {'2026-09':1,'2026-11':5}),
  project('Beta', 'teal', ['功能','浏览进度',[],{id:'task-beta',date:'2026-11-05',area:'看板'}], {'2026-08':3,'2026-11':2}),
];
const stats = statistics(projects.flatMap(project => project.periods));
const prefix = '/demo/';

function counts(markup) {
  return [...markup.matchAll(/data-category-count="([^"]+)">([^<]+)</gu)].map(([, category, value]) => [category, Number(value)]);
}

test('execution and project summaries expose all metrics before any task is opened', () => {
  const html = changelog(prefix, projects, observationWindows(projects), stats);
  const window = html.match(/<section[^>]*id="window-2026-11-09"[^>]*>(.*?)<\/section>/su)[1];
  const header = window.match(/<header[^>]*>(.*?)<\/header>/su)[1];
  assert.deepEqual(counts(header), categories.map((category, index) => [category, index < 2 ? 1 : 0]));
  assert.match(header, /aria-expanded="false" aria-controls="window-2026-11-09-Alpha-tasks window-2026-11-09-Beta-tasks"/u);
  const metricOrder = markup => [...markup.matchAll(/data-metric="([^"]+)"|data-category-count="([^"]+)"/gu)]
    .map(([, metric, category]) => metric ?? category);
  const expectedOrder = ['changes','linesAdded','linesDeleted',...categories];
  assert.deepEqual(metricOrder(header),expectedOrder);
  assert.match(html, /data-stat="commits"><dt>记录区间提交<\/dt><dd>11<\/dd>/u);
  assert.match(header, /data-metric="linesAdded">60/u);
  assert.match(header, /data-metric="linesDeleted">10/u);
  const groups = [...window.matchAll(/<details([^>]*)>\s*<summary[^>]*>(.*?)<\/summary>(.*?)<\/details>/gsu)];
  assert.equal(groups.length, 2);
  assert.deepEqual(groups.map(([, attrs]) => JSON.parse(attrs.match(/data-totals="([^"]+)"/u)[1].replaceAll('&quot;', '"'))),
    projects.map(({stats:{commits,linesAdded,linesDeleted,added}}) => ({commits,linesAdded,linesDeleted,added})));
  assert.match(html, /data-stat="added"><dt>功能中新增<\/dt><dd>0<\/dd>/u);
  for (const [, , summary] of groups) assert.deepEqual(metricOrder(summary),expectedOrder);
  assert.ok(groups.every(([, attrs]) => !/\bopen\b/u.test(attrs)));
  assert.deepEqual(groups.map(([, , summary]) => counts(summary).map(([, value]) => value)), [[0,1,0,0,0],[1,0,0,0,0]]);
  const task = groups[0][3].match(/<li[^>]*data-entry[^>]*>.*?<\/li>/su)[0];
  assert.match(task, /data-search="修复 申请表 2026-11-03"/u);
  assert.match(task, /href="\/demo\/projects\/Alpha\/changelog\/#task-alpha">阻止空名称<\/a>/u);
  assert.equal(task.replace(/<[^>]+>/gu, '').trim(), '修复阻止空名称');
});

test('project and raw-data pages expose collection ranges, JSON, and task anchors', () => {
  const [alpha] = projects;
  const html = detail(prefix, alpha, alpha.stats);
  assert.match(html, /id="project-statistics-title">项目累计/u);
  assert.match(html, /data-stat="head-commits"><dt>仓库累计提交<\/dt><dd>42<\/dd>/u);
  assert.match(html, /<details[^>]*>\s*<summary class="window-head ledger-disclosure"[^>]*>\s*<span class="ledger-heading">2026-08-01 至 2026-11-09<\/span>/u);
  assert.doesNotMatch(html, /data-metric="commits"/u);
  assert.doesNotMatch(html, /data-window-toggle/u);
  assert.match(html, /href="\/demo\/data\/projects\/Alpha\.json">项目日志 JSON/u);
  const log = repositoryLog(prefix, alpha, alpha.stats);
  assert.match(log, /href="\/demo\/data\/projects\/Alpha\.json" download>下载 JSON/u);
  assert.match(log, /id="task-alpha">阻止空名称<\/li>/u);
  assert.doesNotMatch(log, /申请表|2026-11-03/u);
});

test('overview prioritizes Git and line counts and links directly to execution windows', () => {
  const page = overview(prefix, projects, stats);
  assert.match(page, /<h1 id="hero-title">项目进展总览<\/h1>/u);
  assert.match(page, /href="\/demo\/changelog\/">浏览变更区间/u);
  assert.doesNotMatch(page, /activity-figure|项目提交趋势/u);
  assert.match(page, /data-stat="commits"><dt>记录区间提交<\/dt><dd>11<\/dd>/u);
  assert.match(page, /data-stat="lines-added"><dt>新增代码行<\/dt><dd>60<\/dd>/u);
  assert.match(page, /data-stat="lines-deleted"><dt>删除代码行<\/dt><dd>10<\/dd>/u);
});

test('one collection combines different observed days and keeps a second execution on the same day distinct', () => {
  const first = '2026-11-09T14:00:00.000Z', second = '2026-11-09T14:30:00.000Z';
  const [alpha,beta] = projects;
  const executions = observationWindows([
    {...alpha,periods:[
      {...alpha.periods[0],collectionAt:second,timezone:'Asia/Taipei',linesAdded:null,linesDeleted:null},
      {...alpha.periods[0],collectionAt:first,timezone:'Asia/Taipei'},
    ]},
    {...beta,periods:[{...beta.periods[0],collectionAt:first,to:'2026-11-10',timezone:'Asia/Taipei'}]},
  ]);
  assert.deepEqual(executions.map(w=>[w.at,w.rangeCount,w.stats.linesAdded]), [[second,1,null],[first,2,60]]);
  assert.equal(windowLabel(executions[0]), '2026-11-09 22:00:00 至 2026-11-09 22:30:00');
  assert.equal(windowLabel(executions[1]), '2026-08-01 至 2026-11-09');
});
