import { categories, distinctRangeLabel, itemId, periodTitle, statistics, timeline, windowLabel } from './model.mjs';
import { arrow, availableGroups, cover, crumbs, escapeHtml as esc, external, formatCount, logPath, mark, projectCard, projectChip, projectPath, statStrip, statSummary, symbol } from './layout.mjs';
import { heroArt } from './art.mjs';
import { compactRanks, projectNav, relatedCommits } from './people.mjs';
import { projectData } from './metrics.mjs';
import { rangeLedger } from './ledger.mjs';

const dataPath = (root, project) => esc(`${root}data/projects/${project.id}.json`);

function sectionHeading(title, url, label) {
  return `<div class="section-heading"><h2>${title}</h2><a class="text-link" href="${url}">${label} ${arrow}</a></div>`;
}

function latest(root, projects, limit=5) {
  const list = timeline(projects).flatMap(({project,period})=>period.items.map(([category,body,,meta],i)=>({
    project,category,body,day:meta?.date ?? period.to,url:root+logPath(project)+'#'+itemId(period,i),
  }))).sort((a,b)=>b.day.localeCompare(a.day)).slice(0,limit);
  return list.length ? `<ul class="latest-list">${list.map(({project,category,body,day,url})=>`<li>
    <div><a class="project-chip tone-${project.color}" href="${root}${projectPath(project)}">${esc(project.name)}</a>
      <span class="task-category" data-kind="${category}">${category}</span><time>${day}</time></div>
    <a class="update-title" href="${esc(url)}">${esc(body)}</a></li>`).join('')}</ul>`
    : '<p class="empty-hint">暂无变更记录</p>';
}

function homeMetric(icon,label,value) {
  const paths = {
    box:'M3 7l9-5 9 5v10l-9 5-9-5z M3 7l9 5 9-5 M12 12v10 M7.5 4.5l9 5',
    group:'M16 21v-2a5 5 0 0 0-5-5H7a5 5 0 0 0-5 5v2 M13 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0 M17 4a4 4 0 0 1 0 7.6 M22 21v-2a5 5 0 0 0-4-4.9',
    commit:'M2 12h5m10 0h5 M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0',
    code:'M7 7l-5 5 5 5m10-10 5 5-5 5M14 4l-4 16',
  };
  return `<div class="summary-metric"><dt><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[icon]}"/></svg>${label}</dt><dd>${formatCount(value)}</dd></div>`;
}

export function overview(root, projects, stats, site={}, people=projectData(projects)) {
  const { ranking, through, totals, complete } = people;
  const featured = projects.filter(p=>p.featured);
  const show = featured.length ? featured : projects.filter(p=>p.featured!==false).slice(0,6);
  const items = show.length ? show : projects.slice(0,6);
  return `<section class="overview-hero" aria-labelledby="hero-title"><div class="hero-copy">
    ${through ? `<div class="hero-date"><i></i>更新至 <time datetime="${through}">${through.replaceAll('-', '.')}</time></div>` : ''}
    <h1 id="hero-title">${esc(site.headline ?? '项目进展总览')}</h1>
    <p>${esc(site.intro ?? '了解我们正在构建的产品，查看最新变更，认识每一位贡献者。')}</p>
    <div class="button-row"><a class="primary-button" href="${root}projects/">浏览项目 ${arrow}</a>
      <a class="secondary-button" href="${root}changelog/">浏览变更区间 ${arrow}</a></div>
    </div>${heroArt()}</section>
    <dl class="summary-band" aria-label="项目统计">${homeMetric('box','公开项目',projects.length)}
      ${homeMetric('group','贡献者',ranking.length || (projects.some(p=>p.activity?.coverage==='missing') ? null : 0))}
      ${homeMetric('commit',complete?'累计提交':'记录区间提交',complete?totals.commits:stats.commits)}
      ${homeMetric('code',complete?'累计新增行':'区间新增行',complete?totals.additions:stats.linesAdded)}</dl>
    <section class="home-catalog" aria-label="项目进展">
      ${sectionHeading(featured.length || items.length<projects.length?'精选项目':'项目一览',root+'projects/','全部项目')}
      <div class="project-grid home-grid">${items.length ? items.map(project=>projectCard(root,project)).join('') : '<p class="empty-hint">暂无公开项目</p>'}</div>
    </section>
    <div class="home-feed"><section>${sectionHeading('最近更新',root+'changelog/','全部变更')}${latest(root,projects)}</section>
      <section>${sectionHeading('贡献者排行',root+'contributors/','完整榜单')}${compactRanks(root,ranking)}</section></div>
    <details class="all-stats"><summary>查看区间增删与任务统计</summary>${statSummary('home-statistics','全站累计',stats)}</details>`;
}

export function catalog(root, projects) {
  return `${crumbs(root,[['项目目录']])}<header class="page-head"><h1>项目目录</h1><p>共 ${projects.length} 个公开项目。打开项目可按采集区间查看任务和提交。</p></header>
  <section aria-label="项目筛选"><div class="filter-bar enhanced-only"><div class="filter-pills" aria-label="选择项目分组">${['全部',...availableGroups(projects)].map((g,i) => `<button type="button" data-group-filter="${i ? esc(g) : ''}" aria-pressed="${i === 0}">${esc(g)}</button>`).join('')}</div>
  <label class="field search-field">${symbol('search')}<input id="catalog-query" type="search" aria-label="筛选项目" placeholder="名称、ID 或简介" autocomplete="off"></label></div>
  <p id="catalog-count" class="list-count" aria-live="polite">显示 ${projects.length} 个项目</p><div id="project-grid" class="project-grid catalog-grid">${projects.map(project => projectCard(root,project,{catalog:true})).join('')}</div>
  <div class="empty-panel" id="catalog-empty"${projects.length ? ' hidden' : ''}><h2>没有匹配的项目</h2><p>${projects.length ? '换个关键词，或清除当前筛选。' : '暂无已保存且可公开的项目日志。'}</p><button type="button" class="secondary-button enhanced-only" id="reset-catalog">清除筛选</button></div></section>`;
}

function resourceButtons(project) {
  return [[project.docsUrl, '公开文档'], [project.repoUrl, '源代码']].filter(([url]) => url).map(([url, label]) =>
    `<a class="secondary-button" href="${esc(url)}" target="_blank" rel="noopener noreferrer">${label} ${external}</a>`).join('');
}

function gallery(root, project) {
  const files = project.screenshots ?? [];
  if (!files.length) return '';
  return `<div class="screenshots">${files.map((file,index)=>`<a class="screenshot" href="${root}${file}" target="_blank" rel="noopener noreferrer">
    <img src="${root}${file}" alt="${esc(project.name)} 产品截图 ${index+1}" loading="lazy"></a>`).join('')}</div>
    <dialog class="image-viewer" aria-label="${esc(project.name)} 产品截图" closedby="any">
      <div class="viewer-bar">
        <span data-viewer-position aria-live="polite"></span>
        ${files.length>1?'<button class="secondary-button" type="button" data-prev aria-label="上一张">←</button><button class="secondary-button" type="button" data-next aria-label="下一张">→</button>':''}
        <button class="secondary-button" type="button" data-dismiss autofocus>关闭</button>
      </div>
      <img alt="">
    </dialog>`;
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
  const { ranking, totals } = projectData([project]);
  return `${crumbs(root,[['项目目录','projects/'],[project.name]])}
    <header class="project-hero tone-${project.color}"><div>
      <div class="detail-intro">${mark(project,false,root)}<div>${project.groups.length ? `<span class="detail-group">${esc(project.groups.join(' · '))}</span>` : ''}
        <h1>${esc(project.name)}</h1>${project.id !== project.name ? `<span class="repo-id">${esc(project.id)}</span>` : ''}
        ${project.version?`<span class="card-tag">${esc(project.version)}</span>`:''}</div></div>
      <p>${esc(project.purpose)}</p>
      <div class="button-row"><a class="primary-button" href="#changes">查看变更 ${arrow}</a>${resourceButtons(project)}${related}
        <a class="secondary-button" href="${dataPath(root,project)}">项目日志 JSON ${arrow}</a></div></div>
      ${cover(root,project)}</header>
    ${projectNav(root,project)}
    <section class="project-overview">
      ${ranking.length ? `<dl class="summary-band project-metrics" aria-label="已采集的贡献数据">
        ${homeMetric('group','项目贡献者',ranking.length)}
        ${homeMetric('commit','提交次数',totals.commits)}${homeMetric('code','新增行数',totals.additions)}</dl>
        ${project.activity.coverage==='partial'?'<p class="metric-scope">仅统计指定起点后的提交。</p>':''}` : ''}
      ${project.description ? `<h2>项目介绍</h2><p>${esc(project.description)}</p>` : ''}
      ${gallery(root,project)}
      <div class="home-feed"><section>${sectionHeading('最近更新','#changes','按区间查看')}${latest(root,[project],3)}</section>
        <section>${sectionHeading('项目贡献者',root+projectPath(project)+'contributors/','项目排名')}${compactRanks(root,ranking,project.id)}</section></div>
    </section>
    <section id="changes">
      ${sectionHeading('变更日志',root+logPath(project),'按区间浏览日志')}
      <div class="stat-summary">${statStrip(stats, '记录区间提交', {headCommits:project.headCommits})}
        <p class="metric-scope">按区间首尾统计文本增删，包含配置和文档。</p></div>
      ${rangeLedger(root, [project], windows, {showProject:false})}
    </section>`;
}

function logPeriod(project, period, related) {
  const groups = categories.map(category => {
    const entries = period.items.map(([type, text], index) => {
      if (type !== category) return '';
      const id = itemId(period,index), links = related.get(id);
      return `<li class="log-entry" id="${esc(id)}">${esc(text)}${links
        ? '<details class="related-commits"><summary>'+links.length+' 条关联提交</summary><ul>'+links.join('')+'</ul></details>' : ''}</li>`;
    }).join('');
    return entries ? `<section class="category-block"><h3>${category}</h3><ul>${entries}</ul></section>` : '';
  }).join('');
  return `<article id="range-${period.key}" class="log-period tone-${project.color}"><div class="period-heading">${projectChip(project)}<span>${period.baseline ? '基线 · 未回填历史任务' : 'Git 区间'}</span></div><h2>${esc(distinctRangeLabel(project,period))}</h2>
    ${period.note ? `<p class="period-note">${esc(period.note)}</p>` : ''}${statStrip(statistics([period]),'本次提交')}
    ${groups}</article>`;
}

export function repositoryLog(root, project, stats) {
  const related = relatedCommits(root,project);
  return `${crumbs(root,[['项目目录','projects/'],[project.name,projectPath(project)],['变更日志']])}<header class="page-head"><span class="detail-group">${esc(project.id)}</span><h1>${esc(project.name)} 变更日志</h1><p>${project.periods.length} 个记录区间，按项目日志原序展示。</p><div class="button-row"><a class="secondary-button" href="${dataPath(root, project)}">查看日志 JSON</a><a class="secondary-button" href="${dataPath(root, project)}" download>下载 JSON</a></div></header>
  ${projectNav(root,project,'changes')}
  ${statSummary('project-statistics','本项目统计',stats,`汇总本项目 ${project.periods.length} 个公开区间。`)}
  <div class="log-layout"><nav class="log-index" aria-label="本仓区间"><h2>本仓区间</h2>${project.periods.map(p=>`<a href="#range-${p.key}"><time>${p.to}</time><span>${esc(periodTitle(p))}</span></a>`).join('')}${project.legacy ? '<a href="#legacy">历史补记</a>' : ''}</nav>
  <div class="log-content">${project.periods.map(p=>logPeriod(project,p,related)).join('')}${project.legacy ? `<article id="legacy" class="log-period"><h2>历史补记</h2><p class="legacy-text">${esc(project.legacy)}</p><small>历史原文保留在此页。</small></article>` : ''}</div></div>`;
}
