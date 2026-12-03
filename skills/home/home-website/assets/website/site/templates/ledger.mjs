import { activityMonths, categories, itemId } from './model.mjs';
import { crumbs, escapeHtml as esc, formatCount, logPath, projectPath, statSummary, symbol } from './layout.mjs';

export const monthLabel = key => key === 'undated' ? '日期未记录' : `${key.slice(0, 4)} 年 ${Number(key.slice(5))} 月`;

function row(root, project, {period, index}) {
  const item = period.items[index];
  const [category, text, markers, meta] = item ?? [
    '区间说明', period.note || (period.baseline ? '建立日志记录基线' : '完成本次区间核对'),
  ];
  const url = root + logPath(project) + (item ? '#' + itemId(period, index) : '#range-' + period.key);
  return `<li class="ledger-entry" data-kind="${esc(category)}"${item ? ' data-entry' : ''} data-search="${esc([category, meta?.area, meta?.date, ...(markers ?? [])].filter(Boolean).join(' '))}">
    ${item ? `<span class="task-category">${esc(category)}</span>` : ''}<a class="change-cell" href="${esc(url)}">${esc(text)}</a></li>`;
}

function ledgerStats({changes, commits, byCategory}) {
  return `<span class="ledger-categories">${categories.map(category => `<span data-kind="${category}">${category} <b data-category-count="${category}">${formatCount(byCategory[category])}</b></span>`).join('')}</span>
    <span class="ledger-totals"><span><b data-task-count>${formatCount(changes)}</b> 项任务</span><span><b data-commit-count>${formatCount(commits)}</b> 次 Git 提交</span></span>`;
}

function groupDetails(root, key, group, showProject) {
  const {project, rows, commits} = group;
  const legacy = key === 'undated' && project.legacy;
  const id = `month-${key}-${project.id}`;
  return `<details class="ledger-group tone-${project.color}" data-ledger-repo="${esc(project.id)}" data-commits="${commits ?? ''}" data-repo-name="${esc(project.name)}">
    <summary class="${showProject ? 'ledger-group-head' : 'window-head'} ledger-disclosure" id="${esc(id)}">
      <span class="ledger-heading">${showProject ? `<i></i>${esc(project.name)}` : monthLabel(key)}</span>
      ${ledgerStats(group)}
    </summary>
    <div class="ledger-group-body" id="${esc(id)}-tasks">${rows.length || legacy ? `<ul class="ledger-lines" role="list">
      ${rows.map(item => row(root, project, item)).join('')}
      ${legacy ? `<li class="ledger-entry" data-kind="区间说明"><a class="change-cell" href="${esc(root + logPath(project))}#legacy">历史补记</a><p class="legacy-text">${esc(legacy)}</p></li>` : ''}
    </ul>` : '<p class="commit-only">此月暂无任务记录。</p>'}
    ${showProject ? `<a class="ledger-project" href="${esc(root + projectPath(project))}">查看项目</a>` : ''}
    </div>
  </details>`;
}

function monthSection(root, month, showProject, undatedAnchors) {
  const {key, groups} = month;
  const labelId = showProject ? `month-title-${key}` : `month-${key}-${groups[0].project.id}`;
  return `<section class="ledger-window" id="month-${key}" data-month="${key}" aria-labelledby="${esc(labelId)}">
    ${key === 'undated' ? undatedAnchors.map(to => `<span id="window-${esc(to)}" class="legacy-window-anchor" aria-hidden="true"></span>`).join('') : ''}
    ${showProject ? `<header class="window-head"><div class="ledger-heading"><h3 id="${labelId}">${monthLabel(key)}</h3><button type="button" class="month-toggle enhanced-only" data-month-toggle data-month-label="${monthLabel(key)}" aria-label="${monthLabel(key)}，展开全部项目任务" aria-expanded="false" aria-controls="${esc(groups.map(({project}) => `month-${key}-${project.id}-tasks`).join(' '))}">展开全部</button></div>${ledgerStats(month)}</header>` : ''}
    ${groups.map(group => groupDetails(root, key, group, showProject)).join('')}
  </section>`;
}

export function monthlyLedger(root, projects, {showProject = true, undatedAnchors = []} = {}) {
  const months = activityMonths(projects);
  const monthCount = months.filter(({key}) => key !== 'undated').length;
  const taskCount = months.reduce((total, month) => total + month.changes, 0);
  const projectCount = new Set(months.flatMap(month => month.groups.map(group => group.project.id))).size;
  const hasUndated = months.some(({key}) => key === 'undated');
  const count = monthCount || !hasUndated
    ? `${monthCount} 个月${hasUndated ? '及日期未记录条目' : ''}`
    : '日期未记录条目';
  return `<section class="ledger" aria-labelledby="ledger-title"><h2 id="ledger-title">月度明细</h2>
    <div class="ledger-tools"><p class="ledger-count" id="timeline-count" aria-live="polite">${count}${showProject ? ` · ${projectCount} 个项目` : ''} · ${formatCount(taskCount)} 项任务</p>
    ${months.length ? `<search class="ledger-filters enhanced-only" aria-label="筛选月度明细">
      <label class="ledger-search">${symbol('search')}<input id="timeline-query" type="search" aria-label="筛选关键词" placeholder="筛选关键词" autocomplete="off"></label>
      ${showProject ? `<label><span class="sr">项目</span><select id="timeline-project"><option value="">全部项目</option>${projects.map(p => `<option value="${esc(p.id)}">${esc(p.name)}</option>`).join('')}</select></label>` : ''}
      <label><span class="sr">月份</span><select id="timeline-month"><option value="">全部月份</option>${months.map(({key}) => `<option value="${key}">${monthLabel(key)}</option>`).join('')}</select></label>
      <label><span class="sr">类别</span><select id="timeline-category"><option value="">全部类别</option>${[...categories, '区间说明'].map(c => `<option>${esc(c)}</option>`).join('')}</select></label>
      <button type="button" id="reset-timeline" class="month-toggle" hidden>清除筛选</button>
    </search>` : ''}</div>
    ${months.map(month => monthSection(root, month, showProject, undatedAnchors)).join('')}
    <div id="timeline-empty" class="empty-panel"${months.length ? ' hidden' : ''}><h3>${months.length ? '没有符合条件的记录' : '暂无月度记录'}</h3></div>
  </section>`;
}

export function changelog(root, projects, windows, stats) {
  const undatedAnchors = windows.filter(window => window.groups.some(group =>
    group.periods.some(period => !period.commitMonths))).map(window => window.to);
  return `${crumbs(root, [['跨项目变更']])}<header class="page-head"><h1>跨项目变更</h1><p>按月份查看任务与 Git 提交，可按项目、类别及关键词筛选。</p></header>
    ${statSummary('site-statistics', '全站累计', stats)}
    ${monthlyLedger(root, projects, {undatedAnchors})}`;
}
