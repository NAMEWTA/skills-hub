import { categories, itemId, rangeLabel, periodTitle, timeline } from './model.mjs';
import { arrow, availableGroups, crumbs, escapeHtml as esc, external, intervalCount, logPath, mark, projectCard, projectChip, projectPath, shortDate, symbol } from './layout.mjs';

import { impactLabels } from './ledger.mjs';
const countText = number => `<strong>${number}</strong>`;
const endDate = date => `<time datetime="${date}">${date.replaceAll('-', '.')}</time>`;
const day = 86400000;
const chartDay = (asOf, offset) => new Date(Date.parse(asOf) + offset * day).toISOString().slice(0,10);

function chartLane(root, project, asOf) {
  const periods = project.periods.filter(period => period.to >= chartDay(asOf, -13) && period.to <= asOf);
  if (!periods.length) return '';
  const byDate = new Map();
  for (const period of periods) {
    if (!byDate.has(period.to)) byDate.set(period.to, []);
    byDate.get(period.to).push(period);
  }
  const x = date => 3 + 94 * Math.min(13, Math.max(0, (Date.parse(date) - Date.parse(chartDay(asOf, -13))) / day)) / 13;
  const bars = periods.filter(period => period.from && period.from !== period.to).map(period => `<i class="range-bar" style="--left:${x(period.from).toFixed(2)}%;--width:${(x(period.to) - x(period.from)).toFixed(2)}%"></i>`).join('');
  const dots = [...byDate].map(([date, same]) => {
    const label = `${project.id}，${date}，${same.length} 个区间。${periodTitle(same[0])}`;
    return `<a class="plot-point${same[0].baseline ? ' baseline-point' : ''}${same.length > 1 ? ' multiple' : ''}" href="${root}${logPath(project, same[0])}" style="--x:${x(date).toFixed(2)}%" aria-label="${esc(label)}" title="${esc(label)}"><i></i></a>`;
  }).join('');
  return `<div class="chart-lane tone-${project.color}"><a href="${root}${projectPath(project)}" class="lane-name">${project.id}</a><div class="lane-track">${bars}${dots}</div></div>`;
}

function activityChart(root, projects, asOf) {
  if (!asOf) return '';
  const dayLabel = offset => shortDate(chartDay(asOf, offset));
  return `<figure class="activity-figure"><figcaption><span class="chart-label">${symbol('activity')}仓库活动</span><span class="chart-window">${dayLabel(-13)} — ${dayLabel(0)}</span></figcaption>
  <div class="lane-list">${projects.map(project => chartLane(root, project, asOf)).join('')}</div>
  <div class="chart-axis"><span>${dayLabel(-13)}</span><span>${dayLabel(-7)}</span><span>${dayLabel(0)}</span></div>
  <div class="chart-key"><span><i class="key-line"></i>记录区间</span><span><i class="key-dot"></i>区间结束</span><span><i class="key-multi"></i>同日多段</span><span><i class="key-ring"></i>基线</span></div></figure>`;
}

function sectionHeading(title, url, label) {
  return `<div class="section-heading"><h2>${title}</h2><a class="text-link" href="${url}">${label} ${arrow}</a></div>`;
}

export function overview(root, projects) {
  const records = timeline(projects);
  const asOf = records[0]?.period.to;
  const recent = records.slice(0, 5);
  return `<section class="overview-hero" aria-labelledby="hero-title"><div class="hero-copy">
    <div class="hero-date"><i></i>${asOf ? '截至 '+endDate(asOf) : '项目与日志'}</div><h1 id="hero-title">项目总览</h1><p>我维护的项目、公开文档与各仓库的 Git 变更记录。</p>
    <dl class="hero-stats"><div><dt>登记项目</dt><dd>${projects.length}</dd></div><div><dt>有日志的项目</dt><dd>${projects.filter(p => p.periods.length).length}</dd></div><div><dt>记录区间</dt><dd>${records.length}</dd></div></dl>
    </div>${activityChart(root, projects, asOf)}</section>
  <div class="overview-columns"><section class="home-catalog" aria-label="项目目录预览">
    ${sectionHeading('项目目录', root + 'projects/', '全部项目')}
    <div class="project-grid home-grid">${projects.length ? projects.slice(0,4).map(p => projectCard(root,p)).join('') : '<p>尚无登记项目</p>'}</div></section>
    <section class="recent-panel" aria-label="最近变更"><div class="recent-heading"><span class="section-accent"></span><h2>最近变更</h2></div>
    <ol class="recent-list">${recent.map(({project,period}) => `<li class="tone-${project.color}"><a href="${root}${logPath(project,period)}"><div class="recent-meta"><time datetime="${period.to}">${shortDate(period.to)}</time>${projectChip(project)}</div><strong>${esc(periodTitle(period))}</strong><span class="recent-sub">${esc(rangeLabel(period))} · ${intervalCount(period)}</span></a></li>`).join('')}</ol>
    <a class="text-link recent-all" href="${root}changelog/">完整时间线 ${arrow}</a></section></div>`;
}

export function catalog(root, projects) {
  return `${crumbs(root,[['项目目录']])}<header class="page-head"><h1>项目目录</h1><p>共 ${projects.length} 个登记项目。按用途查找项目，查看它的文档与变更。</p></header>
  <section aria-label="项目筛选"><div class="filter-bar enhanced-only"><div class="filter-pills" aria-label="选择项目分组">${['全部',...availableGroups(projects)].map((g,i) => `<button type="button" data-group-filter="${i ? esc(g) : ''}" aria-pressed="${i === 0}">${esc(g)}</button>`).join('')}</div>
  <label class="field search-field">${symbol('search')}<input id="catalog-query" type="search" aria-label="筛选项目" placeholder="名称、ID 或简介" autocomplete="off"></label></div>
  <p id="catalog-count" class="list-count" aria-live="polite">显示 ${projects.length} 个项目</p><div id="project-grid" class="project-grid catalog-grid">${projects.map(project => projectCard(root,project)).join('')}</div>
  <div class="empty-panel" id="catalog-empty" hidden><h2>没有匹配的项目</h2><p>换个关键词，或清除当前筛选。</p><button type="button" class="secondary-button" id="reset-catalog">清除筛选</button></div></section>`;
}

function timelineRow(root, project, period) {
  return `<a class="timeline-row" data-repo="${project.id}" href="${root}${logPath(project,period)}">${mark(project,true)}<div class="row-copy"><div class="row-label">${projectChip(project)}<span class="repo-id">${project.id}</span></div><h3>${esc(periodTitle(period))}</h3><span class="range-caption">${esc(rangeLabel(period))}</span></div><span class="row-count">${intervalCount(period)}</span>${arrow}</a>`;
}

function resourceButtons(project) {
  return [[project.docsUrl, '公开文档'], [project.repoUrl, '源代码']].filter(([url]) => url).map(([url, label]) =>
    `<a class="secondary-button" href="${esc(url)}" target="_blank" rel="noopener noreferrer">${label} ${external}</a>`).join('');
}

export function detail(root, project) {
  const recent = project.periods[0];
  const total = project.periods.reduce((sum, p) => sum + p.items.length,0);
  return `${crumbs(root,[['项目目录','projects/'],[project.name]])}<header class="detail-head tone-${project.color}"><div class="detail-intro">${mark(project)}<div>${project.groups.length ? `<span class="detail-group">${esc(project.groups.join(" · "))}</span>` : ''}<h1>${esc(project.name)}</h1><span class="repo-id">${project.id}</span></div></div>
  <p>${esc(project.purpose)}</p><div class="button-row">${recent || project.legacy ? `<a class="primary-button" href="${root}${logPath(project)}">阅读完整日志 ${arrow}</a>` : ''}${resourceButtons(project)}</div></header>
  <dl class="detail-stats"><div><dt>记录区间</dt><dd>${countText(project.periods.length)}</dd></div><div><dt>已列变更</dt><dd>${countText(total)}</dd></div><div><dt>最近区间结束</dt><dd>${recent ? endDate(recent.to) : '—'}</dd></div></dl>
  <section class="detail-recent"><div class="section-heading"><h2>最近记录</h2>${recent ? `<a class="text-link" href="${root}changelog/?repo=${project.id}">在时间线中查看 ${arrow}</a>` : ''}</div>
  ${recent ? project.periods.slice(0,3).map(period => timelineRow(root,project,period)).join('') : `<div class="empty-panel"><span class="empty-book">${symbol('book')}</span><h3>${project.showChangelog ? '尚无已记录变更' : '尚无公开变更'}</h3><a class="text-link" href="${root}projects/">返回项目目录 ${arrow}</a></div>`}</section>`;
}

function logPeriod(project, period) {
  const known = value => period.verified === false ? '未核实' : value;
  const stats = [['变更总数',known(period.items.length)],...categories.map(name=>[name,known(period.items.filter(([c])=>c===name).length)]),['本次提交',period.commits ?? '未提供']];
  return `<article id="range-${period.key}" class="log-period tone-${project.color}"><div class="period-heading">${projectChip(project)}<span>${period.baseline ? '基线' : 'Git 区间'}</span></div><h2>${esc(rangeLabel(period))}</h2><p class="period-title">${esc(periodTitle(period))}</p>
    ${period.note ? `<p class="period-note">${esc(period.note)}</p>` : ''}<dl class="stat-strip">${stats.map(([k,v])=>`<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>
    ${categories.map(category => {const items=period.items.map(([c,text,markers],i)=>({c,text,markers,i})).filter(item=>item.c===category);return items.length ? `<section class="category-block"><h3>${category}</h3><ul>${items.map(({text,markers,i})=>`<li class="log-entry" id="${itemId(period,i)}">${impactLabels(markers)}${esc(text)}</li>`).join('')}</ul></section>` : '';}).join('')}</article>`;
}

export function repositoryLog(root, project) {
  return `${crumbs(root,[['项目目录','projects/'],[project.name,projectPath(project)],['变更日志']])}<header class="page-head"><span class="detail-group">${project.id}</span><h1>${esc(project.name)} 变更日志</h1><p>${project.periods.length} 个记录区间，按项目日志原序展示。</p></header>
  <div class="log-layout"><nav class="log-index" aria-label="本仓区间"><h2>本仓区间</h2>${project.periods.map(p=>`<a href="#range-${p.key}"><time>${p.to}</time><span>${esc(periodTitle(p))}</span></a>`).join('')}${project.legacy ? '<a href="#legacy">历史补记</a>' : ''}</nav>
  <div class="log-content">${project.periods.map(p=>logPeriod(project,p)).join('')}${project.legacy ? `<article id="legacy" class="log-period"><h2>历史补记</h2><p class="legacy-text">${esc(project.legacy)}</p><small>历史原文保留在此页。</small></article>` : ''}</div></div>`;
}
