import { asOf, categories, projects, rangeLabel, periodTitle, timeline } from './fixture.mjs';
import { arrow, availableGroups, crumbs, escapeHtml as esc, external, intervalCount, logPath, mark, projectCard, projectChip, projectPath, shortDate, symbol } from './layout.mjs';

const records = timeline();
const countText = number => `<strong>${number}</strong>`;
const endDate = date => `<time datetime="${date}">${date.replaceAll('-', '.')}</time>`;
const day = 86400000;
const chartStart = '2026-11-19';

function chartLane(root, project) {
  const periods = project.periods.filter(period => period.to >= chartStart && period.to <= asOf);
  if (!periods.length) return '';
  const byDate = new Map();
  for (const period of periods) {
    if (!byDate.has(period.to)) byDate.set(period.to, []);
    byDate.get(period.to).push(period);
  }
  const x = date => 3 + 94 * Math.min(13, Math.max(0, (Date.parse(date) - Date.parse(chartStart)) / day)) / 13;
  const bars = periods.filter(period => period.from && period.from !== period.to).map(period => `<i class="range-bar" style="--left:${x(period.from).toFixed(2)}%;--width:${(x(period.to) - x(period.from)).toFixed(2)}%"></i>`).join('');
  const dots = [...byDate].map(([date, same]) => {
    const label = `${project.id}，${date}，${same.length} 个区间。${periodTitle(same[0])}`;
    return `<a class="plot-point${same[0].baseline ? ' baseline-point' : ''}${same.length > 1 ? ' multiple' : ''}" href="${root}${logPath(project, same[0])}" style="--x:${x(date).toFixed(2)}%" aria-label="${esc(label)}" title="${esc(label)}"><i></i></a>`;
  }).join('');
  return `<div class="chart-lane tone-${project.color}"><a href="${root}${projectPath(project)}" class="lane-name">${project.id}</a><div class="lane-track">${bars}${dots}</div></div>`;
}

function activityChart(root) {
  return `<figure class="activity-figure"><figcaption><span class="chart-label">${symbol('activity')}仓库活动</span><span class="chart-window">11.19 — 12.02</span></figcaption>
  <div class="lane-list">${projects.map(project => chartLane(root, project)).join('')}</div>
  <div class="chart-axis"><span>11.19</span><span>11.25</span><span>12.02</span></div>
  <div class="chart-key"><span><i class="key-line"></i>记录区间</span><span><i class="key-dot"></i>区间结束</span><span><i class="key-multi"></i>同日多段</span><span><i class="key-ring"></i>基线</span></div></figure>`;
}

function sectionHeading(title, url, label) {
  return `<div class="section-heading"><h2>${title}</h2><a class="text-link" href="${url}">${label} ${arrow}</a></div>`;
}

export function overview(root) {
  const recent = records.slice(0, 5);
  return `<section class="overview-hero" aria-labelledby="hero-title"><div class="hero-copy">
    <div class="hero-date"><i></i>样例数据 · 截至 ${endDate(asOf)}</div><h1 id="hero-title">项目总览</h1><p>我维护的项目、公开文档与各仓库的 Git 变更记录。</p>
    <dl class="hero-stats"><div><dt>登记项目</dt><dd>${projects.length}</dd></div><div><dt>有日志的项目</dt><dd>${projects.filter(p => p.periods.length).length}</dd></div><div><dt>记录区间</dt><dd>${records.length}</dd></div></dl>
    </div>${activityChart(root)}</section>
  <div class="overview-columns"><section class="home-catalog" aria-label="项目目录预览">
    ${sectionHeading('项目目录', root + 'projects/index.html', '全部项目')}
    <div class="project-grid home-grid">${projects.slice(0,4).map(p => projectCard(root,p)).join('')}</div></section>
    <section class="recent-panel" aria-label="最近变更"><div class="recent-heading"><span class="section-accent"></span><h2>最近变更</h2></div>
    <ol class="recent-list">${recent.map(({project,period}) => `<li class="tone-${project.color}"><a href="${root}${logPath(project,period)}"><div class="recent-meta"><time datetime="${period.to}">${shortDate(period.to)}</time>${projectChip(project)}</div><strong>${esc(periodTitle(period))}</strong><span class="recent-sub">${period.from ? esc(rangeLabel(period)) : '基线'} · ${intervalCount(period)}</span></a></li>`).join('')}</ol>
    <a class="text-link recent-all" href="${root}changelog/index.html">完整时间线 ${arrow}</a></section></div>`;
}

export function catalog(root) {
  return `${crumbs(root,[['项目目录']])}<header class="page-head"><h1>项目目录</h1><p>共 ${projects.length} 个登记项目。按用途查找项目，查看它的文档与变更。</p></header>
  <section aria-label="项目筛选"><div class="filter-bar enhanced-only"><div class="filter-pills" aria-label="选择项目分组">${['全部',...availableGroups].map((g,i) => `<button type="button" data-group-filter="${i ? g : ''}" aria-pressed="${i === 0}">${g}</button>`).join('')}</div>
  <label class="field search-field">${symbol('search')}<input id="catalog-query" type="search" aria-label="筛选项目" placeholder="名称、ID 或简介" autocomplete="off"></label></div>
  <p id="catalog-count" class="list-count" aria-live="polite">显示 ${projects.length} 个项目</p><div id="project-grid" class="project-grid catalog-grid">${projects.map(project => projectCard(root,project)).join('')}</div>
  <div class="empty-panel" id="catalog-empty" hidden><h2>没有匹配的项目</h2><p>换个关键词，或清除当前筛选。</p><button type="button" class="secondary-button" id="reset-catalog">清除筛选</button></div></section>`;
}

function timelineRow(root, project, period) {
  return `<a class="timeline-row" data-repo="${project.id}" href="${root}${logPath(project,period)}">${mark(project,true)}<div class="row-copy"><div class="row-label">${projectChip(project)}<span class="repo-id">${project.id}</span></div><h3>${esc(periodTitle(period))}</h3><span class="range-caption">${esc(rangeLabel(period))}</span></div><span class="row-count">${intervalCount(period)}</span>${arrow}</a>`;
}

export function changelog(root) {
  const dates = [...new Set(records.map(record => record.period.to))];
  return `${crumbs(root,[['变更时间线']])}<header class="page-head"><h1>变更时间线</h1><p>汇集各仓库已记录的变更，按区间结束日期排列。</p></header>
    <section aria-label="跨仓库变更"><div class="timeline-controls"><span id="timeline-count" class="list-count" aria-live="polite">${records.length} 个记录区间</span>
    <label class="select-field enhanced-only"><span>项目</span><select id="timeline-project" aria-label="按项目筛选时间线"><option value="">全部项目</option>${projects.map(p => `<option value="${p.id}">${esc(p.name)} · ${p.id}</option>`).join('')}</select></label></div>
    ${dates.map(date => `<section class="date-group" data-date="${date}"><h2>${endDate(date)}</h2><div>${records.filter(r=>r.period.to===date).map(r=>timelineRow(root,r.project,r.period)).join('')}</div></section>`).join('')}
    <div class="empty-panel" id="timeline-empty" hidden><h2>尚无已记录变更</h2><p>选中的项目已经登记，尚未保存日志区间。</p><button class="secondary-button" id="reset-timeline" type="button">显示全部项目</button></div></section>`;
}

function resourceButtons(root, project) {
  return [project.docs ? `<a class="secondary-button" href="${root}samples/${project.id}-docs.html" target="_blank" rel="noopener" aria-label="公开文档，另开窗口">公开文档 ${external}</a>` : '',project.source ? `<a class="secondary-button" href="${root}samples/${project.id}-source.html" target="_blank" rel="noopener" aria-label="源代码，另开窗口">源代码 ${external}</a>` : ''].join('');
}

export function detail(root, project) {
  const recent = project.periods[0];
  const total = project.periods.reduce((sum, p) => sum + p.items.length,0);
  return `${crumbs(root,[['项目目录','projects/index.html'],[project.name]])}<header class="detail-head tone-${project.color}"><div class="detail-intro">${mark(project)}<div><span class="detail-group">${project.group}</span><h1>${project.name}</h1><span class="repo-id">${project.id}</span></div></div>
  <p>${esc(project.purpose)}</p><div class="button-row">${recent ? `<a class="primary-button" href="${root}${logPath(project)}">阅读完整日志 ${arrow}</a>` : ''}${resourceButtons(root,project)}</div></header>
  <dl class="detail-stats"><div><dt>记录区间</dt><dd>${countText(project.periods.length)}</dd></div><div><dt>已列变更</dt><dd>${countText(total)}</dd></div><div><dt>最近区间结束</dt><dd>${recent ? endDate(recent.to) : '—'}</dd></div></dl>
  <section class="detail-recent"><div class="section-heading"><h2>最近记录</h2>${recent ? `<a class="text-link" href="${root}changelog/index.html?repo=${project.id}">在时间线中查看 ${arrow}</a>` : ''}</div>
  ${recent ? project.periods.slice(0,3).map(period => timelineRow(root,project,period)).join('') : `<div class="empty-panel"><span class="empty-book">${symbol('book')}</span><h3>尚无已记录变更</h3><p>这个项目已经登记。首段 Git 日志保存后，会出现在这里。</p><a class="text-link" href="${root}projects/index.html">返回项目目录 ${arrow}</a></div>`}</section>`;
}

function logPeriod(project, period) {
  const stats = [['变更总数',period.items.length],...categories.map(name=>[name,period.items.filter(([c])=>c===name).length]),['本次提交',period.commits]];
  return `<article id="range-${period.key}" class="log-period tone-${project.color}"><div class="period-heading">${projectChip(project)}<span>${period.baseline ? '基线' : 'Git 区间'}</span></div><h2>${esc(rangeLabel(period))}</h2><p class="period-title">${esc(periodTitle(period))}</p>
    ${period.note ? `<p class="period-note">${esc(period.note)}</p>` : ''}<dl class="stat-strip">${stats.map(([k,v])=>`<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>
    ${categories.map(category => {const items=period.items.filter(([c])=>c===category);return items.length ? `<section class="category-block"><h3>${category}</h3><ul>${items.map(([,txt])=>`<li>${esc(txt)}</li>`).join('')}</ul></section>` : '';}).join('')}</article>`;
}

export function repositoryLog(root, project) {
  return `${crumbs(root,[['项目目录','projects/index.html'],[project.name,projectPath(project)],['变更日志']])}<header class="page-head"><span class="detail-group">${project.id}</span><h1>${project.name} 变更日志</h1><p>${project.periods.length} 个记录区间，按项目日志原序展示。</p></header>
  <div class="log-layout"><nav class="log-index" aria-label="本仓区间"><h2>本仓区间</h2>${project.periods.map(p=>`<a href="#range-${p.key}"><time>${p.to}</time><span>${esc(periodTitle(p))}</span></a>`).join('')}${project.legacy ? '<a href="#legacy">历史补记</a>' : ''}</nav>
  <div class="log-content">${project.periods.map(p=>logPeriod(project,p)).join('')}${project.legacy ? `<article id="legacy" class="log-period"><h2>历史补记</h2><p>${esc(project.legacy)}</p><small>日期、变更总数和提交数均未提供。</small></article>` : ''}</div></div>`;
}

export function sample(root, project, type) {
  const docs = type === 'docs';
  return `${crumbs(root,[['项目目录','projects/index.html'],[project.name,projectPath(project)],['外链样例']])}<article class="sample-sheet"><p class="detail-group">公开${docs ? '文档' : '源代码'} · 本地样例</p><h1>${docs ? esc(project.docs) : project.name+' 源代码'}</h1>
  <p>这个页面演示访客从项目详情打开其独立的公开资源。</p>${docs ? (project.id==='atlas' ? '<h2>查阅工作区项目</h2><ol><li>打开已登记的工作区。</li><li>按项目名称或分组筛选索引。</li><li>在条目中查看项目入口和最近记录。</li></ol>' : '<h2>事件记录</h2><p>每条记录保留来源服务、观测时间和变更摘要。使用服务筛选器可以只查看一个来源。</p>') : '<h2>仓库目录</h2><pre>README.md\nsrc/\n  index.js\n  registry.js</pre>'}
  <a class="text-link" href="${root}${projectPath(project)}">返回 ${project.name} 项目 ${arrow}</a></article>`;
}
