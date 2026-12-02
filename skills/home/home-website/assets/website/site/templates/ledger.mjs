import { categories, distinctRangeLabel, itemId } from './model.mjs';
import { crumbs, escapeHtml as esc, logPath, projectPath, statStrip, statSummary, symbol } from './layout.mjs';

const date = value => `<time datetime="${value}">${value.replaceAll('-','.')}</time>`;
export const impactLabels = markers => (markers ?? []).map(name=>`<span class="impact-tag">${esc(name)}</span>`).join('');

function row(root, project, period, index) {
  const item = period.items[index];
  const [category,text,markers] = item ?? ['区间说明', period.note ||
    (period.baseline ? '建立记录基线，历史变更未回填' : '有 '+period.commits+' 次提交，无单列变更')];
  const target = item ? '#'+itemId(period,index) : '#range-'+period.key;
  return `<li class="ledger-entry" data-kind="${category}"${item ? ' data-entry' : ''}>
    <span class="type-label">${category}</span><a class="change-cell" href="${root}${logPath(project)}${target}">${impactLabels(markers)}${esc(text)}</a>
  </li>`;
}

function segment(root, project, period) {
  const rows = period.items.length ? period.items.map((_,index) => row(root,project,period,index)) : [row(root,project,period,-1)];
  const remaining = rows.slice(2);
  const qualifier = period.baseline ? '零项基线' : period.from ? '' : '仅记录截止日';
  return `<section class="ledger-period">
    <h4><a href="${root}${logPath(project,period)}">${esc(distinctRangeLabel(project,period))}</a>${qualifier ? ` <span>${qualifier}</span>` : ''}</h4>
    <ul class="ledger-lines" role="list">${rows.slice(0,2).join('')}</ul>
    ${remaining.length ? `<details class="more-entries"><summary><span class="show-more">展开其余 <span data-more-count>${remaining.length}</span> 条</span><span class="show-less">收起更多变更</span></summary><ul class="ledger-lines" role="list">${remaining.join('')}</ul></details>` : ''}
  </section>`;
}

function windowSection(root, window) {
  const {from,to,groups,rangeCount,stats} = window;
  const title = from ? date(from)+' <span class="date-divider">—</span> '+date(to) : '截至 '+date(to);
  return `<section class="ledger-window" id="window-${to}" aria-labelledby="dates-${to}">
    <header class="window-head"><h2 id="dates-${to}">${title}</h2><span class="window-count">${groups.length} 个项目 · ${rangeCount} 段 · ${stats.changes} 条变更</span></header>
    <details class="window-statistics"><summary>本窗全部记录统计</summary>${statStrip(stats)}</details>
    ${groups.map(({project,periods}) => `<section class="ledger-group tone-${project.color}" data-ledger-repo="${project.id}">
      <h3><a class="ledger-project" href="${root}${projectPath(project)}"><i></i>${esc(project.name)}</a>${project.id !== project.name ? ` <span class="repo-id">${project.id}</span>` : ''}</h3>
      ${periods.map(period => segment(root,project,period)).join('')}
    </section>`).join('')}
  </section>`;
}

export function changelog(root, projects, windows, stats) {
  const ranges = windows.reduce((sum,window) => sum + window.rangeCount,0);
  const count = windows.length+' 个窗口 · '+projects.length+' 个项目 · '+ranges+' 段 · '+stats.changes+' 条变更';
  return `${crumbs(root,[['变更时间线']])}<header class="ledger-intro"><h1>变更时间线</h1><p>按日志截止日划分观测窗口。每个窗口内按项目聚合，条目链接到原文。</p></header>
    ${statSummary('site-statistics','全部公开变更',stats,'汇总整个站点，筛选命中另行计数。')}
    <section class="ledger" aria-label="跨仓库变更"><div class="ledger-tools"><p class="ledger-count" id="timeline-count" aria-live="polite">${count}</p>
    <search class="ledger-filters enhanced-only" aria-label="筛选时间线"><label class="ledger-search">${symbol('search')}<input id="timeline-query" type="search" aria-label="筛选变更正文" placeholder="筛选变更正文" autocomplete="off"></label>
    <label><span class="sr">筛选项目</span><select id="timeline-project"><option value="">全部项目</option>${projects.map(p=>`<option value="${p.id}">${esc(p.id)}</option>`).join('')}</select></label>
    <label><span class="sr">筛选类别</span><select id="timeline-category"><option value="">全部类别</option>${[...categories,'区间说明'].map(c=>`<option>${c}</option>`).join('')}</select></label>
    <button type="button" class="ledger-toggle" id="expand-ledger" aria-pressed="false">展开全部</button></search></div>
    ${windows.map(window => windowSection(root,window)).join('')}
    <div id="timeline-empty" class="empty-panel"${windows.length ? ' hidden' : ''}><h2>没有匹配的变更记录</h2><p>${windows.length ? '可更换项目、类别或关键词。' : '暂无已保存且可公开的日志区间。'}</p><button type="button" id="reset-timeline" class="secondary-button enhanced-only">清除筛选</button></div></section>`;
}
