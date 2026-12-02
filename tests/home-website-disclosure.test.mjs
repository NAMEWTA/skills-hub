import assert from 'node:assert/strict';
import test from 'node:test';
import { changelog } from '../skills/home/home-website/assets/website/site/templates/ledger.mjs';
import { activityMonths, categories, observationWindows, statistics } from '../skills/home/home-website/assets/website/site/templates/model.mjs';
import { detail, overview, repositoryLog } from '../skills/home/home-website/assets/website/site/templates/pages.mjs';

function project(id, color, task, commitMonths) {
  const periods = [{
    key:'first', from:'2026-08-01', to:'2026-11-09', commits:Object.values(commitMonths).reduce((sum, count) => sum + count, 0),
    added:0, commitMonths, items:[task],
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

test('month and project summaries expose all categories before any task is opened', () => {
  const [november] = activityMonths(projects);
  assert.equal(november.changes, 2);
  assert.equal(november.commits, 7);
  assert.deepEqual(Object.values(november.byCategory), [1,1,0,0,0]);

  const html = changelog(prefix, projects, observationWindows(projects), stats);
  const window = html.match(/<section[^>]*id="month-2026-11"[^>]*>(.*?)<\/section>/su)[1];
  const header = window.match(/<header[^>]*>(.*?)<\/header>/su)[1];
  assert.deepEqual(counts(header), categories.map((category, index) => [category, index < 2 ? 1 : 0]));
  assert.match(header, /aria-expanded="false" aria-controls="month-2026-11-Alpha-tasks month-2026-11-Beta-tasks"/u);
  const groups = [...window.matchAll(/<details([^>]*)>\s*<summary[^>]*>(.*?)<\/summary>(.*?)<\/details>/gsu)];
  assert.equal(groups.length, 2);
  assert.ok(groups.every(([, attrs]) => !/\bopen\b/u.test(attrs)));
  assert.deepEqual(groups.map(([, , summary]) => counts(summary).map(([, value]) => value)), [[0,1,0,0,0],[1,0,0,0,0]]);
  const task = groups[0][3].match(/<li[^>]*data-entry[^>]*>.*?<\/li>/su)[0];
  assert.match(task, /data-search="修复 申请表 2026-11-03"/u);
  assert.match(task, /href="\/demo\/projects\/Alpha\/changelog\/#task-alpha">阻止空名称<\/a>/u);
  assert.equal(task.replace(/<[^>]+>/gu, '').trim(), '阻止空名称');
});

test('project and raw-data pages expose native months, JSON, and task anchors', () => {
  const [alpha] = projects;
  const html = detail(prefix, alpha, alpha.stats);
  assert.match(html, /<details[^>]*>\s*<summary class="window-head ledger-disclosure"[^>]*>\s*<span class="ledger-heading">2026 年 11 月<\/span>/u);
  assert.doesNotMatch(html, /data-month-toggle/u);
  assert.match(html, /href="\/demo\/data\/projects\/Alpha\.json">项目日志 JSON/u);
  const log = repositoryLog(prefix, alpha, alpha.stats);
  assert.match(log, /href="\/demo\/data\/projects\/Alpha\.json" download>下载 JSON/u);
  assert.match(log, /id="task-alpha">阻止空名称<\/li>/u);
  assert.doesNotMatch(log, /申请表|2026-11-03/u);
});

test('overview uses site title and charts four consecutive months by project Git commits', () => {
  const page = overview(prefix, projects, stats);
  assert.match(page, /<h1 id="hero-title">项目进展总览<\/h1>/u);
  const chart = page.match(/<figure[^>]*class="activity-figure"[^>]*>(.*?)<\/figure>/su)[1];
  assert.deepEqual([...chart.matchAll(/<time datetime="([^"]+)">/gu)].map(([, month]) => month), [
    '2026-08','2026-09','2026-10','2026-11',
  ]);
  for (const [name, plottedMonths] of [['Alpha', [90, 210]], ['Beta', [30, 210]]]) {
    const row = chart.match(new RegExp(`<h3><a href="/demo/projects/${name}/">${name}</a></h3>(.*?)</ul>`, 'su'))[1];
    assert.match(row, /<svg class="activity-trend"/u);
    assert.deepEqual([...row.matchAll(/<circle cx="([^"]+)"/gu)].map(([, position]) => Number(position)), plottedMonths);
    assert.doesNotMatch(row, /<path d="[^"]*L/u);
    assert.match(row, /2026 年 10 月 <\/span><span aria-hidden="true">—<\/span><span class="sr">无月度数据/u);
  }
  assert.match(chart, /2026 年 11 月 <\/span>5<\/li>/u);
  assert.match(chart, /2026 年 11 月 <\/span>2<\/li>/u);
  assert.doesNotMatch(chart, /<table|阻止空名称|浏览进度/u);
});
