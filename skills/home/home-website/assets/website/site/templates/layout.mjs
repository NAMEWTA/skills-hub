import { coverArt } from './art.mjs';
import { projectData } from './metrics.mjs';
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

export function mark(project, small = false, root='') {
  if (project.logo) return '<img class="project-logo" src="'+root+project.logo+'" alt="">';
  return `<span aria-hidden="true" class="project-mark tone-${project.color} ${small ? 'small' : ''}"><span class="motif motif-${project.mark}"><i></i><b></b></span></span>`;
}

export function projectChip(project) {
  return `<span class="project-chip tone-${project.color}"><i></i>${escapeHtml(project.name)}</span>`;
}

function header(root, section, siteTitle) {
  const nav = [['home', '首页', ''], ['projects', '项目', 'projects/'], ['changelog', '变更日志', 'changelog/'], ['contributors', '贡献者', 'contributors/']];
  return `<header class="masthead"><div class="wrap mast-inner">
    <a class="brand" href="${root}" aria-label="${escapeHtml(siteTitle)} 总览"><span class="brand-stamp" aria-hidden="true"><i></i><b></b></span><span>${escapeHtml(siteTitle)}</span></a>
    <nav aria-label="主导航" class="main-nav">${nav.map(([id,label,path]) => `<a href="${root}${path}"${section === id ? ' aria-current="page"' : ''}>${label}</a>`).join('')}</nav>
    <div class="mast-tools"><button type="button" class="search-open enhanced-only" data-open-search aria-label="搜索全站">${symbol('search')}<span>搜索全站</span><kbd>Ctrl K</kbd></button>
    <button type="button" class="icon-button theme-button enhanced-only" data-theme-toggle aria-label="切换深色模式" title="切换深色模式">${symbol('moon')}${symbol('sun')}</button></div>
  </div></header>`;
}

function searchDialog() {
  return `<dialog closedby="any" id="search-dialog" aria-labelledby="search-title"><h2 id="search-title" class="sr">搜索项目、贡献者或变更</h2>
    <div class="search-dialog-field">${symbol('search')}<input id="global-query" type="search" placeholder="搜索项目、贡献者或变更" aria-label="搜索项目、贡献者或变更" autocomplete="off">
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
<footer class="site-footer"><div class="wrap footer-inner"><a class="footer-brand" href="${base}">${escapeHtml(title)}</a><a href="#main">返回顶部 ↑</a></div></footer>
${searchDialog()}</div>`;
  return html.replace(/<a\b([^>]+)>/gu, (tag, attrs) => attrs.includes(' target=') ? tag : '<a target="_self"'+attrs+'>');
}

export function avatar(root, person) {
  const index = [...person.id].reduce((sum,s)=>sum+s.codePointAt(0),0) % 6;
  const glyph = person.pending ? '?' : [...person.name][0].toUpperCase();
  return `<span aria-hidden="true" class="avatar av-${index}">${person.avatar
    ? `<img loading="lazy" alt="" src="${root}${person.avatar}">` : escapeHtml(glyph)}</span>`;
}

export const personPath = (id, repo) => 'contributors/'+id+'/'+(repo ? '?project='+repo : '');
export const commitPath = (project, commit) => projectPath(project) + 'commits/#' + commit.key;
export function personLink(root,person,repo,compact=false) {
  return `<a class="person-link" href="${root}${personPath(person.id,repo)}"${compact?' aria-label="'+escapeHtml(person.name)+'" title="'+escapeHtml(person.name)+'"':''}>${avatar(root,person)}${compact?'':'<span>'+escapeHtml(person.name)+'</span>'}</a>`;
}

export function cover(root, project) {
  return `<div class="project-cover">${project.cover
    ? `<img alt="${escapeHtml(project.name)} 封面" loading="lazy" src="${root}${project.cover}">`
    : coverArt(project)}</div>`;
}

export function projectCard(root, project, { catalog = false } = {}) {
  const heading = catalog ? 'h2' : 'h3';
  const recent = periodsByEnd(project)[0];
  const { ranking } = projectData([project]);
  return `<article class="project-card tone-${project.color}" data-project="${escapeHtml(project.id)}" data-groups="${escapeHtml(JSON.stringify(project.groups))}">
    ${cover(root, project)}
    <div class="card-copy">
      <div class="card-identity">${mark(project,false,root)}<div><${heading} class="card-name"><a href="${escapeHtml(root+projectPath(project))}">${escapeHtml(project.name)}</a></${heading}>
      ${project.id!==project.name?`<span class="repo-id">${escapeHtml(project.id)}</span>`:''}</div>
      ${project.version || project.groups.length ? `<span class="card-tag">${escapeHtml(project.version ?? project.groups[0])}</span>`:''}</div>
      <p>${escapeHtml(project.purpose)}</p>
      <div class="card-foot"><dl><dt>仓库累计提交</dt><dd>${formatCount(project.headCommits)}</dd></dl>
        ${recent ? `<time title="最近记录" datetime="${recent.to}">${recent.to.replaceAll('-', '.')}</time>` : ''}
        ${ranking.length?`<div class="avatar-stack">${ranking.slice(0,3).map(p=>personLink(root,p,project.id,true)).join('')}</div>`:arrow}</div>
    </div>
  </article>`;
}

export function projectMetrics(project, className, stats = project.stats) {
  const rangeCount = className === 'detail-stats' && project.headCommits !== stats?.commits
    ? `<div><dt>记录区间提交</dt><dd>${formatCount(stats?.commits)}</dd></div>` : '';
  return `<dl class="${className}"><div><dt>仓库累计提交</dt><dd>${formatCount(project.headCommits)}</dd></div><div><dt>已记录任务</dt><dd>${formatCount(stats?.changes)}</dd></div>${rangeCount}</dl>`;
}

export function categoryBreakdown(stats) {
  const showAdded = stats.added != null && stats.byCategory?.['功能'] > 0;
  return `<dl aria-label="任务分类" class="mix-legend">${categories.map(category => `<div data-kind="${category}" data-stat="${category}"><dt>${category}</dt><dd>${formatCount(stats.byCategory?.[category])}</dd></div>`).join('')}
    <div data-stat="added"${showAdded ? '' : ' hidden'}><dt>功能中新增</dt><dd>${formatCount(stats.added)}</dd></div></dl>`;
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

export function statSummary(id, title, stats, scope, options) {
  return `<section class="stat-summary" id="${id}" aria-labelledby="${id}-title"><h2 id="${id}-title">${title}</h2>${scope ? `<p>${scope}</p>` : ''}${statStrip(stats, '记录区间提交', options)}<p class="metric-scope">代码行按各区间首尾的 Git 文本差异统计，含配置和文档。</p></section>`;
}

export function intervalCount(period) {
  if (period.baseline) return '零项基线';
  return `${period.items.length} 条变更`;
}
