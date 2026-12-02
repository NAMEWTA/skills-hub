import { writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { fixture } from './fixture.mjs';

const escape = value => String(value).replace(/[&<>"']/gu, char => (
  { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]
));
const colors = ['amber', 'teal', 'blue', 'plum', 'coral', 'moss'];
const categories = ['功能', '修复', '重构', '优化', '维护', '区间说明'];
const join = items => items.join('\n');
const date = day => `<time datetime="${escape(day)}">${escape(day.replaceAll('-', '.'))}</time>`;
const rangeDate = range => range.from ? `${date(range.from)} <span class="dash">—</span> ${date(range.to)}` : date(range.to);
const nextDay = day => new Date(Date.parse(day + 'T00:00:00Z') + 86400000).toISOString().slice(0, 10);
const count = ranges => ranges.reduce((sum, range) => sum + range.entries.length, 0);
const rangeId = (item, range) => 'range-' + item.id + '-' + range.key;
const entryId = (item, entry) => item.id + '-' + entry.key;
const arrow = '<span aria-hidden="true" class="arrow">→</span>';
const markers = entry => entry.markers.map(mark => `<span class="impact">${escape(mark)}</span> `).join('');
const tone = item => colors.includes(item.color) ? item.color : colors[0];
const projectCount = (projects, ranges) => `${projects} 个项目 · ${ranges.length} 段 · ${count(ranges)} 条变更`;
const caption = range => range.baseline ? '零项基线' : range.entries.length + ' 条变更';

function displayRange(item, range) {
  const repeated = item.ranges.some(other => other !== range && other.from === range.from && other.to === range.to);
  return rangeDate(range) + (repeated ? ` <span class="range-occurrence">第 ${escape(range.key.split('-').at(-1))} 段</span>` : '');
}

function crumbs(parts) {
  return `<nav class="crumbs" aria-label="当前位置">${[
    ['总览', 'overview'], ...parts,
  ].map(([label, id]) => id ? `<a href="#${escape(id)}">${escape(label)}</a>` : `<span aria-current="page">${escape(label)}</span>`).join('<span aria-hidden="true">/</span>')}</nav>`;
}

function title(id, label, intro, sampleLabel = '') {
  return `<header class="page-heading">
  <h1 id="title-${id}" tabindex="-1">${escape(label)}</h1>
  <p>${escape(intro)}</p>
  ${sampleLabel ? `<p class="sample-label">${escape(sampleLabel)}</p>` : ''}
</header>`;
}

function card(item) {
  const id = escape(item.id);
  return `<article class="project-card tone-${tone(item)}" data-card="${id}">
  <a class="card-link" href="#project-${id}">
    <span class="project-mark" aria-hidden="true"><i></i><b></b></span>
    <h2>${escape(item.name)}</h2>
    ${item.name === item.id ? '' : `<p class="repo-id">${id}</p>`}
    <p class="card-purpose">${escape(item.purpose)}</p>
    <div class="card-foot"><span>最近记录 ${date(item.ranges[0].to)}</span>${arrow}</div>
  </a>
</article>`;
}

function overview(projects, windows, sampleLabel) {
  const ranges = projects.flatMap(item => item.ranges);
  return `<section data-view="overview" id="overview">
  ${title('overview', 'Home Atlas', '从项目目录查阅单仓记录，或按观测窗口浏览跨仓变更。', sampleLabel)}
  <dl class="overview-stats"><div><dt>公开项目</dt><dd>${projects.length}</dd></div><div><dt>观测窗口</dt><dd>${windows.length}</dd></div><div><dt>具体变更</dt><dd>${count(ranges)}</dd></div></dl>
  <div class="section-heading"><h2>项目目录</h2><a href="#catalog">全部项目 ${arrow}</a></div>
  <div class="project-grid">${join(projects.slice(0, 3).map(card))}</div>
  <p class="more-nav"><a class="button primary" href="#timeline">查看变更时间线 ${arrow}</a></p>
</section>`;
}

function catalog(projects, sampleLabel) {
  return `<section data-view="catalog" id="catalog">
  ${crumbs([['项目目录']])}
  ${title('catalog', '项目目录', '选择项目，按截止日期倒序查阅该仓的日志区间。', sampleLabel)}
  <div class="toolbar">
    <p class="muted" id="catalog-count" role="status">显示 ${projects.length} 个项目</p>
    <search class="controls enhanced" aria-label="目录筛选">
      <label class="search-field"><span class="glass" aria-hidden="true"></span><span class="sr">筛选项目</span><input type="search" id="catalog-query" placeholder="名称、ID 或简介"></label>
    </search>
  </div>
  <p class="empty" id="catalog-empty"${projects.length ? ' hidden' : ''}>没有匹配的项目。</p>
  <div class="project-grid" id="project-grid">${join(projects.map(card))}</div>
</section>`;
}

export function observationWindows(projects) {
  const byEnd = new Map();
  for (const item of projects) {
    for (const range of item.ranges) {
      if (!byEnd.has(range.to)) byEnd.set(range.to, new Map());
      const groups = byEnd.get(range.to);
      if (!groups.has(item.id)) groups.set(item.id, { item, ranges: [] });
      groups.get(item.id).ranges.push(range);
    }
  }
  const days = [...byEnd.keys()].sort();
  return days.map((to, index) => ({
    to, after: days[index - 1], groups: [...byEnd.get(to).values()],
  })).reverse();
}

function changeRow(item, entry) {
  return `<li class="change-row" data-kind="${escape(entry.category)}" data-entry>
  <span class="category">${escape(entry.category)}</span>
  <a href="#${escape(entryId(item, entry))}">${markers(entry)}${escape(entry.text)}</a>
</li>`;
}

function timelineRange(item, range) {
  const from = range.from ? '' : ' <span class="muted">' + (range.baseline ? '基线' : '仅记录截止日') + '</span>';
  const all = range.entries.map(entry => changeRow(item, entry));
  const preview = all.slice(0, 2);
  const extra = all.slice(2);
  const summary = range.notes[0] ?? '本区间没有需单列的具体变更。';
  return `<section class="timeline-range" data-period>
  <h4><a href="#${escape(rangeId(item, range))}">${displayRange(item, range)}</a>${from}</h4>
  <ul class="change-list" role="list">${preview.length ? join(preview) : `<li class="change-row" data-kind="区间说明"><span class="category">区间说明</span><a href="#${escape(rangeId(item, range))}">${escape(summary)}</a></li>`}</ul>
  ${extra.length ? `<details data-more><summary><span class="more-label">展开其余 <span data-more-count>${extra.length}</span> 条</span><span class="less-label">收起更多变更</span></summary><ul class="change-list" role="list">${join(extra)}</ul></details>` : ''}
</section>`;
}

function windowSection(window) {
  const ranges = window.groups.flatMap(group => group.ranges);
  const label = window.after ? `${date(nextDay(window.after))} <span class="dash">—</span> ${date(window.to)}` : `截至 ${date(window.to)}`;
  return `<section class="window" id="window-${window.to}" data-window tabindex="-1">
  <header class="window-head"><h2>${label}</h2><p data-window-count>${projectCount(window.groups.length, ranges)}</p></header>
  ${join(window.groups.map(({ item, ranges }) => `<section class="project-group tone-${tone(item)}" data-group="${escape(item.id)}">
    <header class="group-head"><h3><a class="project-link" href="#project-${escape(item.id)}"><span class="dot" aria-hidden="true"></span>${escape(item.name)}</a></h3><p data-group-count>${ranges.length} 段 · ${count(ranges)} 条变更</p></header>
    ${join(ranges.map(range => timelineRange(item, range)))}
  </section>`))}
</section>`;
}

function timeline(projects, windows, sampleLabel) {
  const ranges = projects.flatMap(item => item.ranges);
  return `<section data-view="timeline" id="timeline">
  ${crumbs([['变更时间线']])}
  ${title('timeline', '变更时间线', '按观测窗口查阅变更，每个项目保留原始日志区间。点击条目可定位到原文。', sampleLabel)}
  <div class="toolbar timeline-toolbar">
    <p id="timeline-count" role="status">${windows.length} 个窗口 · ${projectCount(projects.length, ranges)}</p>
    <search class="controls enhanced" aria-label="时间线筛选">
      <label class="search-field"><span class="glass" aria-hidden="true"></span><span class="sr">筛选变更正文</span><input type="search" id="timeline-query" placeholder="筛选变更正文"></label>
      <label><span class="sr">筛选项目</span><select id="timeline-project"><option value="">全部项目</option>${projects.map(item => `<option value="${escape(item.id)}">${escape(item.name)}</option>`).join('')}</select></label>
      <label><span class="sr">筛选类别</span><select id="timeline-kind"><option value="">全部类别</option>${categories.map(category => `<option>${category}</option>`).join('')}</select></label>
      <button type="button" id="expand-timeline" aria-pressed="false">展开全部</button>
    </search>
  </div>
  <div class="empty" id="timeline-empty"${windows.length ? ' hidden' : ''}>
    <p>没有匹配的变更记录。</p><button type="button" class="enhanced" id="clear-timeline">清除筛选</button>
  </div>
  ${join(windows.map(windowSection))}
</section>`;
}

function detail(item) {
  const id = escape(item.id);
  return `<section data-view="catalog" id="project-${id}">
  ${crumbs([['项目目录', 'catalog'], [item.name]])}
  ${title('project-' + id, item.name, item.purpose)}
  <div class="section-heading"><h2>记录区间</h2><a href="#log-${id}">全部日志 ${arrow}</a></div>
  <ol class="range-list" role="list">${join(item.ranges.map(range => `<li><a href="#${escape(rangeId(item, range))}">
    <span class="range-date">${displayRange(item, range)}</span><span class="range-total">${caption(range)}</span>${arrow}
  </a></li>`))}</ol>
</section>`;
}

function log(item) {
  const id = escape(item.id);
  return `<section data-view="catalog" id="log-${id}">
  ${crumbs([['项目目录', 'catalog'], [item.name, 'project-' + item.id], ['变更日志']])}
  ${title('log-' + id, item.name + ' 变更日志', item.ranges.length + ' 个原始记录区间')}
  ${join(item.ranges.map(range => `<article class="source-range" id="${escape(rangeId(item, range))}" tabindex="-1">
    <header class="window-head"><h2>${displayRange(item, range)}</h2><p>${caption(range)}${range.stats.commits === null ? '' : ' · ' + range.stats.commits + ' 次提交'}</p></header>
    ${range.notes.length ? `<div class="log-notes">${join(range.notes.map(note => `<p>${escape(note)}</p>`))}</div>` : ''}
    ${range.entries.length ? `<ol class="change-list" role="list">${join(range.entries.map(entry => `<li class="change-row source-line" data-project="${id}" id="${escape(entryId(item, entry))}" tabindex="-1">
      <span class="category">${escape(entry.category)}</span><p>${markers(entry)}<span class="source-text">${escape(entry.text)}</span></p>
    </li>`))}</ol>` : range.notes.length ? '' : '<p class="log-notes">本区间没有需单列的变更。</p>'}
  </article>`))}
</section>`;
}

export function renderAtlas({ projects: input, sampleLabel }) {
  const projects = [...input].sort((a, b) => a.id.localeCompare(b.id, 'en')).map(item => ({
    ...item, ranges: [...item.ranges].sort((a, b) => b.to.localeCompare(a.to)),
  }));
  const windows = observationWindows(projects);
  return `<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>变更时间线 · Home Atlas</title>
  <link rel="stylesheet" href="atlas.css">
  <script src="atlas.js" defer></script>
</head>
<body>
<a class="skip-link" href="#main">跳到正文</a>
<header class="mast">
  <div class="wrap mast-inner">
    <a class="brand" href="#overview"><span class="brand-mark" aria-hidden="true"><i></i><b></b></span>Home Atlas</a>
    <nav class="main-nav" aria-label="主导航">
      <a href="#overview">总览</a><a href="#catalog">项目目录</a><a href="#timeline">变更时间线</a>
    </nav>
    <div class="mast-tools">
      <button type="button" class="enhanced search-open" id="open-search" aria-label="搜索全站"><span class="glass" aria-hidden="true"></span><span class="search-label">搜索</span><kbd aria-hidden="true">Ctrl K</kbd></button>
      <button type="button" class="enhanced theme-toggle" id="theme" aria-label="深色模式" aria-pressed="false"><span class="moon" aria-hidden="true"></span></button>
    </div>
  </div>
</header>
<main class="wrap" id="main" tabindex="-1">
${timeline(projects, windows, sampleLabel)}
${catalog(projects, sampleLabel)}
${overview(projects, windows, sampleLabel)}
${join(projects.map(item => detail(item) + '\n' + log(item)))}
<section data-view="catalog" id="unavailable" hidden>
  ${title('unavailable', '找不到对应记录', '该链接没有可浏览的项目或日志。')}
  <p class="more-nav"><a class="button" href="#catalog">返回项目目录 ${arrow}</a></p>
</section>
</main>
<footer class="footer"><div class="wrap"><a href="#overview">Home Atlas</a><span>${escape(sampleLabel)}</span></div></footer>
<dialog id="site-search" aria-labelledby="search-title" closedby="any">
  <div class="dialog-head"><h2 id="search-title">搜索 Home Atlas</h2><form method="dialog"><button>关闭</button></form></div>
  <label for="search-query">项目名、ID 或变更正文</label>
  <input id="search-query" type="search" autofocus>
  <p id="search-count" role="status"></p>
  <ul id="search-results" role="list"></ul>
</dialog>
</body>
</html>
`.replace(/^[ \t]+$/gmu, '');
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  writeFileSync(new URL('index.html', import.meta.url), renderAtlas(fixture));
}
