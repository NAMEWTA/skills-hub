import { categories, itemId, statistics, windowLabel } from './model.mjs';
import { crumbs, escapeHtml as esc, formatCount, logPath, projectPath, statSummary, symbol } from './layout.mjs';

function row(root, project, {period, index}) {
  const item = period.items[index];
  const [category, text, markers, meta] = item ?? [
    '区间说明', period.note || (period.baseline ? '建立日志记录基线' : '完成本次区间核对'),
  ];
  const url = root + logPath(project) + (item ? '#' + itemId(period, index) : '#range-' + period.key);
  return `<li class="ledger-entry" data-kind="${esc(category)}"${item ? ' data-entry' : ''} data-search="${esc([category, meta?.area, meta?.date, ...(markers ?? [])].filter(Boolean).join(' '))}">
    ${item ? `<span class="task-category">${esc(category)}</span>` : ''}<a class="change-cell" href="${esc(url)}">${esc(text)}</a></li>`;
}

const totals = [
  ['changes', '任务'], ['linesAdded', '新增代码行'], ['linesDeleted', '删除代码行'],
];

function ledgerStats(stats) {
  return `<span class="ledger-totals">${totals.map(([key, label]) => `<span class="ledger-measure measure-${key}"><span>${label}</span><b data-metric="${key}">${formatCount(stats[key])}</b></span>`).join('')}</span>
    <span class="ledger-categories">${categories.map(category => `<span data-kind="${category}">${category} <b data-category-count="${category}">${formatCount(stats.byCategory?.[category])}</b></span>`).join('')}</span>`;
}

function groupDetails(root, key, {project, periods}, showProject, label) {
  const id = `window-${key}-${project.id}`;
  const stats = statistics(periods);
  const rows = periods.flatMap(period => {
    const tasks = period.items.map((item, index) => ({period,index}));
    if (period.note || period.baseline || !tasks.length) tasks.push({period,index:-1});
    return tasks;
  });
  const {commits, linesAdded, linesDeleted, added} = stats;
  return `<details class="ledger-group tone-${project.color}" data-ledger-repo="${esc(project.id)}" data-repo-name="${esc(project.name)}" data-totals="${esc(JSON.stringify({commits, linesAdded, linesDeleted, added}))}">
    <summary class="${showProject ? 'ledger-group-head' : 'window-head'} ledger-disclosure" id="${esc(id)}">
      <span class="ledger-heading">${showProject ? `<i></i>${esc(project.name)}` : esc(label)}</span>
      ${ledgerStats(stats)}
    </summary>
    <div class="ledger-group-body" id="${esc(id)}-tasks"><ul class="ledger-lines" role="list">
      ${rows.map(item => row(root, project, item)).join('')}
    </ul>${showProject ? `<a class="ledger-project" href="${esc(root + projectPath(project))}">查看项目</a>` : ''}</div>
  </details>`;
}

function windowSection(root, window, showProject) {
  const {key, groups} = window;
  const label = window.label ?? windowLabel(window);
  const labelId = showProject ? `window-title-${key}` : `window-${key}-${groups[0].project.id}`;
  return `<section class="ledger-window" id="window-${esc(key)}" data-window="${esc(key)}" aria-labelledby="${esc(labelId)}">
    ${showProject ? `<header class="window-head"><div class="ledger-heading"><h3 id="${esc(labelId)}">${esc(label)}</h3><button type="button" class="interval-toggle enhanced-only" data-window-toggle data-window-label="${esc(label)}" aria-label="${esc(label)}，展开全部项目任务" aria-expanded="false" aria-controls="${esc(groups.map(({project}) => `window-${key}-${project.id}-tasks`).join(' '))}">展开全部</button></div>${ledgerStats(window.stats)}</header>` : ''}
    ${groups.map(group => groupDetails(root, key, group, showProject, label)).join('')}
  </section>`;
}

export function rangeLedger(root, projects, windows, {showProject = true} = {}) {
  const taskCount = windows.reduce((total, window) => total + window.stats.changes, 0);
  const projectCount = new Set(windows.flatMap(window => window.groups.map(group => group.project.id))).size;
  return `<section class="ledger" aria-labelledby="ledger-title"><h2 id="ledger-title">区间明细</h2>
    <div class="ledger-tools"><p class="ledger-count" id="timeline-count" aria-live="polite">${windows.length} 个区间${showProject ? ` · ${projectCount} 个项目` : ''} · ${formatCount(taskCount)} 项任务</p>
    ${windows.length ? `<search class="ledger-filters enhanced-only" aria-label="筛选区间明细">
      <label class="ledger-search">${symbol('search')}<input id="timeline-query" type="search" aria-label="筛选关键词" placeholder="筛选关键词" autocomplete="off"></label>
      ${showProject ? `<label><span class="sr">项目</span><select id="timeline-project"><option value="">全部项目</option>${projects.map(p => `<option value="${esc(p.id)}">${esc(p.name)}</option>`).join('')}</select></label>` : ''}
      <label><span class="sr">区间</span><select id="timeline-window"><option value="">全部区间</option>${windows.map(window => `<option value="${esc(window.key)}">${esc(window.label ?? windowLabel(window))}</option>`).join('')}</select></label>
      <label><span class="sr">类别</span><select id="timeline-category"><option value="">全部类别</option>${[...categories, '区间说明'].map(c => `<option>${esc(c)}</option>`).join('')}</select></label>
      <button type="button" id="reset-timeline" class="interval-toggle" hidden>清除筛选</button>
    </search>` : ''}</div>
    ${windows.map(window => windowSection(root, window, showProject)).join('')}
    <div id="timeline-empty" class="empty-panel"${windows.length ? ' hidden' : ''}><h3>${windows.length ? '没有符合条件的记录' : '暂无区间记录'}</h3></div>
  </section>`;
}

export function changelog(root, projects, windows, stats) {
  return `${crumbs(root, [['跨项目变更']])}<header class="page-head"><h1>跨项目变更</h1><p>按采集区间查看各项目的任务和 Git 变更。</p></header>
    ${statSummary('site-statistics', '全站累计', stats)}
    ${rangeLedger(root, projects, windows)}`;
}
