import { activityMonths, categories, distinctRangeLabel, itemId, periodTitle, statistics, timeline } from './model.mjs';
import { arrow, availableGroups, categoryBreakdown, crumbs, escapeHtml as esc, external, formatCount, logPath, mark, projectCard, projectChip, projectMetrics, projectPath, statStrip, statSummary, symbol } from './layout.mjs';
import { impactLabels, monthlyLedger, monthLabel } from './ledger.mjs';

function activitySummary(root, projects) {
  const months = activityMonths(projects).filter(({key}) => key !== 'undated').slice(0, 4);
  if (!months.length) return projects.some(project => project.periods.length || project.legacy)
    ? `<div class="activity-figure"><p>已有记录保留在变更明细中。</p><a class="text-link" href="${root}changelog/#month-undated">查看变更明细 ${arrow}</a></div>`
    : '';
  const maximum = Math.max(1,...months.map(month => month.changes));
  return `<figure class="activity-figure"><figcaption class="chart-label">近期项目活动</figcaption>
    <table class="activity-table"><thead><tr><th scope="col">月份</th><th scope="col">任务</th><th scope="col">Git 提交</th></tr></thead>
    <tbody>${months.map(({key, changes, commits}) => `<tr><th scope="row"><a href="${root}changelog/#month-${key}">${monthLabel(key)}</a></th><td><span class="activity-value"><i aria-hidden="true" style="--share:${(100*changes/maximum).toFixed(1)}%"></i>${formatCount(changes)}</span></td><td>${formatCount(commits)}</td></tr>`).join('')}</tbody></table>
    <a class="text-link" href="${root}changelog/">查看全部月份 ${arrow}</a></figure>`;
}

function sectionHeading(title, url, label) {
  return `<div class="section-heading"><h2>${title}</h2><a class="text-link" href="${url}">${label} ${arrow}</a></div>`;
}

export function overview(root, projects, windows, stats) {
  const asOf = timeline(projects)[0]?.period.to;
  const activity = activitySummary(root, projects);
  return `<section class="overview-hero${activity ? '' : ' hero-no-activity'}" aria-labelledby="hero-title"><div class="hero-copy">
    ${asOf ? `<div class="hero-date"><i></i>记录截至 <time datetime="${asOf}">${asOf.replaceAll('-', '.')}</time></div>` : ''}
    <h1 id="hero-title">项目进展总览</h1>
    <dl class="hero-stats"><div><dt>公开项目</dt><dd>${formatCount(projects.length)}</dd></div><div><dt>记录区间提交</dt><dd>${formatCount(stats.commits)}</dd></div><div><dt>已记录任务</dt><dd>${formatCount(stats.changes)}</dd></div></dl>
    </div>${activity}</section>
    <section class="home-catalog" aria-label="项目进展">
      ${sectionHeading('项目进展', root + 'projects/', '查找项目')}
      <div class="project-grid home-grid">${projects.length ? projects.map(project => projectCard(root, project)).join('') : '<p>暂无公开项目</p>'}</div>
    </section>`;
}

export function catalog(root, projects) {
  return `${crumbs(root,[['项目目录']])}<header class="page-head"><h1>项目目录</h1><p>共 ${projects.length} 个公开项目。打开项目可按月份查看任务和提交。</p></header>
  <section aria-label="项目筛选"><div class="filter-bar enhanced-only"><div class="filter-pills" aria-label="选择项目分组">${['全部',...availableGroups(projects)].map((g,i) => `<button type="button" data-group-filter="${i ? esc(g) : ''}" aria-pressed="${i === 0}">${esc(g)}</button>`).join('')}</div>
  <label class="field search-field">${symbol('search')}<input id="catalog-query" type="search" aria-label="筛选项目" placeholder="名称、ID 或简介" autocomplete="off"></label></div>
  <p id="catalog-count" class="list-count" aria-live="polite">显示 ${projects.length} 个项目</p><div id="project-grid" class="project-grid catalog-grid">${projects.map(project => projectCard(root,project)).join('')}</div>
  <div class="empty-panel" id="catalog-empty"${projects.length ? ' hidden' : ''}><h2>没有匹配的项目</h2><p>${projects.length ? '换个关键词，或清除当前筛选。' : '暂无已保存且可公开的项目日志。'}</p><button type="button" class="secondary-button enhanced-only" id="reset-catalog">清除筛选</button></div></section>`;
}

function resourceButtons(project) {
  return [[project.docsUrl, '公开文档'], [project.repoUrl, '源代码']].filter(([url]) => url).map(([url, label]) =>
    `<a class="secondary-button" href="${esc(url)}" target="_blank" rel="noopener noreferrer">${label} ${external}</a>`).join('');
}

export function detail(root, project, stats) {
  return `${crumbs(root,[['项目目录','projects/'],[project.name]])}<header class="detail-head tone-${project.color}"><div class="detail-intro">${mark(project)}<div>${project.groups.length ? `<span class="detail-group">${esc(project.groups.join(' · '))}</span>` : ''}<h1>${esc(project.name)}</h1>${project.id !== project.name ? `<span class="repo-id">${esc(project.id)}</span>` : ''}</div></div>
  <p>${esc(project.purpose)}</p>${projectMetrics(project, 'detail-stats', stats)}${categoryBreakdown(stats)}
  <div class="button-row"><a class="secondary-button" href="${root}${logPath(project)}">项目日志原文 ${arrow}</a>${resourceButtons(project)}</div></header>
  ${monthlyLedger(root, [project], {showProject:false})}`;
}

function logPeriod(project, period) {
  const groups = categories.map(category => {
    const entries = period.items.map(([type, text, markers, meta], index) => {
      if (type !== category) return '';
      const date = meta?.date ? `<time datetime="${esc(meta.date)}">${esc(meta.date)}</time>` : '';
      const area = meta?.area ? `<span>${esc(meta.area)}</span>` : '';
      return `<li class="log-entry" id="${esc(itemId(period, index))}">${impactLabels(markers)}${esc(text)}${date || area ? `<div class="entry-context">${date}${area}</div>` : ''}</li>`;
    }).join('');
    return entries ? `<section class="category-block"><h3>${category}</h3><ul>${entries}</ul></section>` : '';
  }).join('');
  return `<article id="range-${period.key}" class="log-period tone-${project.color}"><div class="period-heading">${projectChip(project)}<span>${period.baseline ? '基线' : 'Git 区间'}</span></div><h2>${esc(distinctRangeLabel(project,period))}</h2><p class="period-title">${esc(periodTitle(period))}</p>
    ${period.note ? `<p class="period-note">${esc(period.note)}</p>` : ''}${statStrip(statistics([period]),'本次提交')}
    ${groups}</article>`;
}

export function repositoryLog(root, project, stats) {
  return `${crumbs(root,[['项目目录','projects/'],[project.name,projectPath(project)],['变更日志']])}<header class="page-head"><span class="detail-group">${project.id}</span><h1>${esc(project.name)} 变更日志</h1><p>${project.periods.length} 个记录区间，按项目日志原序展示。</p></header>
  ${statSummary('project-statistics','本项目统计',stats,`汇总本项目 ${project.periods.length} 个公开区间。`)}
  <div class="log-layout"><nav class="log-index" aria-label="本仓区间"><h2>本仓区间</h2>${project.periods.map(p=>`<a href="#range-${p.key}"><time>${p.to}</time><span>${esc(periodTitle(p))}</span></a>`).join('')}${project.legacy ? '<a href="#legacy">历史补记</a>' : ''}</nav>
  <div class="log-content">${project.periods.map(p=>logPeriod(project,p)).join('')}${project.legacy ? `<article id="legacy" class="log-period"><h2>历史补记</h2><p class="legacy-text">${esc(project.legacy)}</p><small>历史原文保留在此页。</small></article>` : ''}</div></div>`;
}
