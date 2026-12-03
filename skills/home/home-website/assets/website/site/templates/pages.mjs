import { categories, distinctRangeLabel, itemId, periodTitle, statistics, timeline, windowLabel } from './model.mjs';
import { arrow, availableGroups, crumbs, escapeHtml as esc, external, formatCount, logPath, mark, projectCard, projectChip, projectPath, statStrip, statSummary, symbol } from './layout.mjs';
import { rangeLedger } from './ledger.mjs';

const dataPath = (root, project) => esc(`${root}data/projects/${project.id}.json`);

function sectionHeading(title, url, label) {
  return `<div class="section-heading"><h2>${title}</h2><a class="text-link" href="${url}">${label} ${arrow}</a></div>`;
}

export function overview(root, projects, stats) {
  const asOf = timeline(projects)[0]?.period.to;
  return `<section class="overview-hero" aria-labelledby="hero-title"><div class="hero-copy">
    ${asOf ? `<div class="hero-date"><i></i>记录截至 <time datetime="${asOf}">${asOf.replaceAll('-', '.')}</time></div>` : ''}
    <h1 id="hero-title">项目进展总览</h1>
    <p>${formatCount(projects.length)} 个公开项目 · <a class="hero-link" href="${root}changelog/">浏览变更区间 ${arrow}</a></p>
    </div></section>
    ${statSummary('home-statistics','全站累计',stats)}
    <section class="home-catalog" aria-label="项目进展">
      ${sectionHeading('项目进展', root + 'projects/', '查找项目')}
      <div class="project-grid home-grid">${projects.length ? projects.map(project => projectCard(root, project)).join('') : '<p>暂无公开项目</p>'}</div>
    </section>`;
}

export function catalog(root, projects) {
  return `${crumbs(root,[['项目目录']])}<header class="page-head"><h1>项目目录</h1><p>共 ${projects.length} 个公开项目。打开项目可按采集区间查看任务和提交。</p></header>
  <section aria-label="项目筛选"><div class="filter-bar enhanced-only"><div class="filter-pills" aria-label="选择项目分组">${['全部',...availableGroups(projects)].map((g,i) => `<button type="button" data-group-filter="${i ? esc(g) : ''}" aria-pressed="${i === 0}">${esc(g)}</button>`).join('')}</div>
  <label class="field search-field">${symbol('search')}<input id="catalog-query" type="search" aria-label="筛选项目" placeholder="名称、ID 或简介" autocomplete="off"></label></div>
  <p id="catalog-count" class="list-count" aria-live="polite">显示 ${projects.length} 个项目</p><div id="project-grid" class="project-grid catalog-grid">${projects.map(project => projectCard(root,project)).join('')}</div>
  <div class="empty-panel" id="catalog-empty"${projects.length ? ' hidden' : ''}><h2>没有匹配的项目</h2><p>${projects.length ? '换个关键词，或清除当前筛选。' : '暂无已保存且可公开的项目日志。'}</p><button type="button" class="secondary-button enhanced-only" id="reset-catalog">清除筛选</button></div></section>`;
}

function resourceButtons(project) {
  return [[project.docsUrl, '公开文档'], [project.repoUrl, '源代码']].filter(([url]) => url).map(([url, label]) =>
    `<a class="secondary-button" href="${esc(url)}" target="_blank" rel="noopener noreferrer">${label} ${external}</a>`).join('');
}

export function detail(root, project, stats, projects = []) {
  const relatives = projects.filter(other => other.parent === project.id || other.id === project.parent);
  const related = relatives.map(other => `<a class="secondary-button" href="${esc(root + projectPath(other))}">${other.id === project.parent ? '父项目' : '子模块'} · ${esc(other.name)}</a>`).join('');
  const windows = project.periods.map((period,index) => {
    const previous = project.periods[index+1];
    const {key, from, to, collectionAt:at, timezone} = period;
    const label = at && from === to
      ? windowLabel({from,to,at,timezone,fromAt:previous?.collectionAt,fromTimezone:previous?.timezone})
      : distinctRangeLabel(project,period);
    return {key, label, groups:[{project, periods:[period]}], stats:statistics([period])};
  });
  return `${crumbs(root,[['项目目录','projects/'],[project.name]])}<header class="detail-head tone-${project.color}"><div class="detail-intro">${mark(project)}<div>${project.groups.length ? `<span class="detail-group">${esc(project.groups.join(' · '))}</span>` : ''}<h1>${esc(project.name)}</h1>${project.id !== project.name ? `<span class="repo-id">${esc(project.id)}</span>` : ''}</div></div>
  <p>${esc(project.purpose)}</p>${statStrip(stats, '记录区间提交', {headCommits:project.headCommits})}
  <div class="button-row"><a class="secondary-button" href="${dataPath(root, project)}">项目日志 JSON ${arrow}</a><a class="secondary-button" href="${root}${logPath(project)}">按区间浏览日志 ${arrow}</a>${resourceButtons(project)}${related}</div></header>
  ${rangeLedger(root, [project], windows, {showProject:false})}`;
}

function logPeriod(project, period) {
  const groups = categories.map(category => {
    const entries = period.items.map(([type, text], index) => {
      if (type !== category) return '';
      return `<li class="log-entry" id="${esc(itemId(period, index))}">${esc(text)}</li>`;
    }).join('');
    return entries ? `<section class="category-block"><h3>${category}</h3><ul>${entries}</ul></section>` : '';
  }).join('');
  return `<article id="range-${period.key}" class="log-period tone-${project.color}"><div class="period-heading">${projectChip(project)}<span>${period.baseline ? '基线 · 未回填历史任务' : 'Git 区间'}</span></div><h2>${esc(distinctRangeLabel(project,period))}</h2>
    ${period.note ? `<p class="period-note">${esc(period.note)}</p>` : ''}${statStrip(statistics([period]),'本次提交')}
    ${groups}</article>`;
}

export function repositoryLog(root, project, stats) {
  return `${crumbs(root,[['项目目录','projects/'],[project.name,projectPath(project)],['变更日志']])}<header class="page-head"><span class="detail-group">${esc(project.id)}</span><h1>${esc(project.name)} 变更日志</h1><p>${project.periods.length} 个记录区间，按项目日志原序展示。</p><div class="button-row"><a class="secondary-button" href="${dataPath(root, project)}">查看日志 JSON</a><a class="secondary-button" href="${dataPath(root, project)}" download>下载 JSON</a></div></header>
  ${statSummary('project-statistics','本项目统计',stats,`汇总本项目 ${project.periods.length} 个公开区间。`)}
  <div class="log-layout"><nav class="log-index" aria-label="本仓区间"><h2>本仓区间</h2>${project.periods.map(p=>`<a href="#range-${p.key}"><time>${p.to}</time><span>${esc(periodTitle(p))}</span></a>`).join('')}${project.legacy ? '<a href="#legacy">历史补记</a>' : ''}</nav>
  <div class="log-content">${project.periods.map(p=>logPeriod(project,p)).join('')}${project.legacy ? `<article id="legacy" class="log-period"><h2>历史补记</h2><p class="legacy-text">${esc(project.legacy)}</p><small>历史原文保留在此页。</small></article>` : ''}</div></div>`;
}
