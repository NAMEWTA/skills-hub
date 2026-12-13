import { asOf, projects, sampleMode } from './fixture.mjs';

export const escapeHtml = value => String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
export const shortDate = date => date.slice(5).replace('-', '.');
export const projectPath = project => `projects/${project.id}/index.html`;
export const logPath = (project, period) => `projects/${project.id}/changelog/index.html${period ? '#range-' + period.key : ''}`;
export const availableGroups = () => [...new Set(projects.map(project => project.group).filter(Boolean))];
export const arrow = '<span aria-hidden="true" class="arrow">→</span>';
export const external = '<span aria-hidden="true" class="external-arrow">↗</span>';

export function symbol(name) {
  return `<span class="symbol sym-${name}" aria-hidden="true"><i></i></span>`;
}

export function mark(project, small = false) {
  return `<span aria-hidden="true" class="project-mark tone-${project.color} ${small ? 'small' : ''}"><span class="motif motif-${project.mark}"><i></i><b></b></span></span>`;
}

export function projectChip(project) {
  return `<span class="project-chip tone-${project.color}"><i></i>${escapeHtml(project.name)}${project.id === 'atlas-sdk' ? ' <small>sdk</small>' : ''}</span>`;
}

function header(root, section) {
  const nav = [['home', '总览', 'index.html'], ['projects', '项目目录', 'projects/index.html'], ['changelog', '变更时间线', 'changelog/index.html']];
  return `<header class="masthead"><div class="wrap mast-inner">
    <a class="brand" href="${root}index.html" aria-label="Home Atlas 总览"><span class="brand-stamp" aria-hidden="true"><i></i><b></b></span><span>Home Atlas</span></a>
    <nav aria-label="主导航" class="main-nav">${nav.map(([id,label,path]) => `<a href="${root}${path}"${section === id ? ' aria-current="page"' : ''}>${label}</a>`).join('')}</nav>
    <div class="mast-tools"><button type="button" class="search-open enhanced-only" data-open-search aria-label="搜索全站">${symbol('search')}<span>搜索</span><kbd>Ctrl K</kbd></button>
    <button type="button" class="icon-button theme-button enhanced-only" data-theme-toggle aria-label="切换深色模式" title="切换深色模式">${symbol('moon')}${symbol('sun')}</button></div>
  </div></header>`;
}

function searchDialog() {
  return `<dialog id="search-dialog" aria-labelledby="search-title"><h2 id="search-title" class="sr">搜索项目与变更</h2>
    <div class="search-dialog-field">${symbol('search')}<input id="global-query" type="search" placeholder="搜索项目、仓库 ID 或变更内容" aria-label="搜索项目与变更" autocomplete="off">
    <button class="close-search" type="button" data-close-search aria-label="关闭搜索">Esc</button></div>
    <p class="result-summary" aria-live="polite" id="search-summary"></p><div id="search-results"></div>
    <div class="search-help"><span><kbd>↑</kbd> <kbd>↓</kbd> 选择结果</span><span><kbd>Enter</kbd> 打开</span></div>
  </dialog>`;
}

export function crumbs(root, parts) {
  return `<nav class="crumbs" aria-label="当前位置"><a href="${root}index.html">总览</a>${parts.map(([label, url]) => `<span aria-hidden="true">/</span>${url ? `<a href="${root}${url}">${escapeHtml(label)}</a>` : `<span aria-current="page">${escapeHtml(label)}</span>`}`).join('')}</nav>`;
}

export function frame({ file, title, section, content }) {
  const depth = file.split('/').length - 1;
  const root = depth ? '../'.repeat(depth) : './';
  return `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light dark"><title>${escapeHtml(title)} · Home Atlas</title>
<link rel="icon" href="data:,">
<script src="${root}assets/start.js"></script><link rel="stylesheet" href="${root}assets/site.css">
<script defer src="${root}assets/search-index.js"></script><script defer src="${root}assets/app.js"></script>
</head>
<body data-root="${root}"><a class="skip-link" href="#main">跳到正文</a>
${header(root, section)}
<main class="wrap main-content" id="main" tabindex="-1">${content(root)}</main>
<footer class="site-footer"><div class="wrap footer-inner"><a class="footer-brand" href="${root}index.html">Home Atlas</a><span>${sampleMode ? '虚构样例' : '本机 Home 预览'}${asOf ? ' · '+asOf : ''}</span>${sampleMode ? `<a href="${root}demo/index.html">原型演示 ${arrow}</a>` : ''}</div></footer>
${searchDialog()}
</body></html>
`;
}

export function projectCard(root, project) {
  const recent = project.periods[0];
  return `<a class="project-card tone-${project.color}" data-project="${project.id}" data-group="${project.group}"
    href="${root}${projectPath(project)}" aria-label="查看 ${project.name}（${project.id}）">
    <div class="card-top">${mark(project)}${project.group ? `<span class="group-tag">${escapeHtml(project.group)}</span>` : ''}</div>
    <h3>${project.name}</h3><span class="repo-id">${project.id}</span>
    <p>${escapeHtml(project.purpose)}</p><div class="card-foot"><span>${recent ? `${symbol('clock')} <time datetime="${recent.to}">${recent.to.replaceAll('-', '.')}</time>` : `${symbol('clock')} 尚无已记录变更`}</span>${arrow}</div>
  </a>`;
}

export function intervalCount(period) {
  if (period.baseline) return '零项基线';
  return `${period.items.length} 条变更`;
}
