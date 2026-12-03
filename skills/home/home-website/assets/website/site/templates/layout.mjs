import { categories, periodsByEnd } from './model.mjs';

export const escapeHtml = value => String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
export const shortDate = date => date.slice(5).replace('-', '.');
export const projectPath = project => 'projects/' + project.id + '/';
export const logPath = (project, period) => projectPath(project) + 'changelog/' + (period ? '#range-' + period.key : '');
export const availableGroups = (projects) => [...new Set(projects.flatMap(project => project.groups))];
export const arrow = '<span aria-hidden="true" class="arrow">→</span>';
export const external = '<span aria-hidden="true" class="external-arrow">↗</span>';
export const formatCount = value => value == null ? '未核实' : value.toLocaleString('zh-CN');

export function symbol(name) {
  return `<span class="symbol sym-${name}" aria-hidden="true"><i></i></span>`;
}

export function mark(project, small = false) {
  return `<span aria-hidden="true" class="project-mark tone-${project.color} ${small ? 'small' : ''}"><span class="motif motif-${project.mark}"><i></i><b></b></span></span>`;
}

export function projectChip(project) {
  return `<span class="project-chip tone-${project.color}"><i></i>${escapeHtml(project.name)}</span>`;
}

function header(root, section, siteTitle) {
  const nav = [['home', '总览', ''], ['projects', '项目目录', 'projects/'], ['changelog', '跨项目变更', 'changelog/']];
  return `<header class="masthead"><div class="wrap mast-inner">
    <a class="brand" href="${root}" aria-label="${escapeHtml(siteTitle)} 总览"><span class="brand-stamp" aria-hidden="true"><i></i><b></b></span><span>${escapeHtml(siteTitle)}</span></a>
    <nav aria-label="主导航" class="main-nav">${nav.map(([id,label,path]) => `<a href="${root}${path}"${section === id ? ' aria-current="page"' : ''}>${label}</a>`).join('')}</nav>
    <div class="mast-tools"><button type="button" class="search-open enhanced-only" data-open-search aria-label="搜索全站">${symbol('search')}<span>搜索</span><kbd>Ctrl K</kbd></button>
    <button type="button" class="icon-button theme-button enhanced-only" data-theme-toggle aria-label="切换深色模式" title="切换深色模式">${symbol('moon')}${symbol('sun')}</button></div>
  </div></header>`;
}

function searchDialog() {
  return `<dialog closedby="any" id="search-dialog" aria-labelledby="search-title"><h2 id="search-title" class="sr">搜索项目与变更</h2>
    <div class="search-dialog-field">${symbol('search')}<input id="global-query" type="search" placeholder="搜索项目、仓库 ID 或变更内容" aria-label="搜索项目与变更" autocomplete="off">
    <button class="close-search" type="button" data-close-search aria-label="关闭搜索">Esc</button></div>
    <p class="result-summary" aria-live="polite" id="search-summary"></p><div id="search-results"></div>
    <div class="search-help"><span><kbd>↑</kbd> <kbd>↓</kbd> 选择结果</span><span><kbd>Enter</kbd> 打开</span></div>
  </dialog>`;
}

export function crumbs(root, parts) {
  return `<nav class="crumbs" aria-label="当前位置"><a href="${root}">总览</a>${parts.map(([label, url]) => `<span aria-hidden="true">/</span>${url ? `<a href="${root}${url}">${escapeHtml(label)}</a>` : `<span aria-current="page">${escapeHtml(label)}</span>`}`).join('')}</nav>`;
}

export function frame({base, title, section, content}) {
  const html = `<div class="home-site" data-root="${base}"><a class="skip-link" href="#main">跳到正文</a>
${header(base, section, title)}
<main class="wrap main-content" id="main" tabindex="-1">${content}</main>
<footer class="site-footer"><div class="wrap footer-inner"><a class="footer-brand" href="${base}">${escapeHtml(title)}</a></div></footer>
${searchDialog()}</div>`;
  return html.replace(/<a\b([^>]+)>/gu, (tag, attrs) => attrs.includes(' target=') ? tag : '<a target="_self"'+attrs+'>');
}

export function projectCard(root, project) {
  const recent = periodsByEnd(project)[0];
  return `<article class="project-card tone-${project.color}" data-project="${escapeHtml(project.id)}" data-groups="${escapeHtml(JSON.stringify(project.groups))}">
    <div class="card-identity">${mark(project)}<div><h3><a href="${escapeHtml(root + projectPath(project))}">${escapeHtml(project.name)}</a></h3>
    ${project.id !== project.name ? `<span class="repo-id">${escapeHtml(project.id)}</span>` : ''}
    ${project.groups.length ? `<span class="detail-group">${escapeHtml(project.groups.join(" · "))}</span>` : ''}</div></div>
    <p>${escapeHtml(project.purpose)}</p>${projectMetrics(project, 'card-stats')}<div class="card-foot"><span>${recent ? `最近记录 <time datetime="${recent.to}">${recent.to.replaceAll('-', '.')}</time>` : '暂无变更记录'}</span>${arrow}</div>
  </article>`;
}

export function projectMetrics(project, className, stats = project.stats) {
  const rangeCount = className === 'detail-stats' && project.headCommits !== stats?.commits
    ? `<div><dt>记录区间提交</dt><dd>${formatCount(stats?.commits)}</dd></div>` : '';
  return `<dl class="${className}"><div><dt>仓库累计提交</dt><dd>${formatCount(project.headCommits)}</dd></div><div><dt>已记录任务</dt><dd>${formatCount(stats?.changes)}</dd></div>${rangeCount}</dl>`;
}

export function categoryBreakdown(stats) {
  return `<dl aria-label="任务分类" class="mix-legend">${categories.map(category => `<div data-kind="${category}" data-stat="${category}"><dt>${category}</dt><dd>${formatCount(stats.byCategory?.[category])}</dd></div>`).join('')}
    ${stats.added != null && stats.byCategory?.['功能'] > 0 ? `<div><dt>功能中新增</dt><dd>${formatCount(stats.added)}</dd></div>` : ''}</dl>`;
}

export function statStrip(stats, commitLabel = '记录区间提交', {headCommits} = {}) {
  const metrics = [
    ['commits', commitLabel, stats.commits],
    ['lines-added', '新增代码行', stats.linesAdded],
    ['lines-deleted', '删除代码行', stats.linesDeleted],
    ['changes', '已记录任务', stats.changes],
  ];
  if (headCommits != null && headCommits !== stats.commits) metrics.push(['head-commits', '仓库累计提交', headCommits]);
  return `<dl class="stat-strip">${metrics.map(([key,label,value]) =>
    `<div data-stat="${key}"><dt>${label}</dt><dd>${formatCount(value)}</dd></div>`).join('')}</dl>${categoryBreakdown(stats)}`;
}

export function statSummary(id, title, stats, scope) {
  return `<section class="stat-summary" id="${id}" aria-labelledby="${id}-title"><h2 id="${id}-title">${title}</h2>${scope ? `<p>${scope}</p>` : ''}${statStrip(stats)}<p class="metric-scope">代码行按各区间首尾的 Git 文本差异统计，含配置和文档。</p></section>`;
}

export function intervalCount(period) {
  if (period.baseline) return '零项基线';
  return `${period.items.length} 条变更`;
}
