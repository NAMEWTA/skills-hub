import { categories, itemId, timeline } from './model.mjs';
import { crumbs, escapeHtml as esc, logPath, projectPath, symbol } from './layout.mjs';

const date = value => `<time datetime="${value}">${value.replaceAll('-','.')}</time>`;
export const impactLabels = markers => (markers ?? []).map(name=>`<span class="impact-tag">${esc(name)}</span>`).join('');

function windows(projects) {
  const groups = new Map();
  for (const record of timeline(projects)) {
    const {from,to} = record.period;
    const key = (from ?? 'single')+'_'+to;
    if (!groups.has(key)) groups.set(key,{key,from,to,records:[]});
    groups.get(key).records.push(record);
  }
  return [...groups.values()].sort((a,b)=>b.to.localeCompare(a.to) || (b.from ?? '').localeCompare(a.from ?? ''));
}
function row(root,project,period,index) {
  const item = period.items[index];
  const [category,text,markers] = item ?? ['区间说明',
    period.verified===false ? '区间统计未核实，查看项目原文' : period.baseline ? '建立记录基线，历史变更未回填' : '本区间有 '+(period.commits ?? '未提供数量的')+' 次提交，无单列变更'];
  const target = item ? '#'+itemId(period,index) : '#range-'+period.key;
  return `<tr data-repo="${project.id}" data-kind="${category}" data-period="${project.id}/${period.key}"${item ? ' data-entry' : ''}>
    <td class="repo-cell"><a class="ledger-project tone-${project.color}" href="${root}${projectPath(project)}"><i></i>${esc(project.id)}</a></td>
    <td class="type-cell"><span class="type-label">${category}</span></td>
    <td class="change-cell"><a href="${root}${logPath(project)}${target}">${impactLabels(markers)}${esc(text)}</a></td></tr>`;
}
function windowTable(root,group) {
  const ids = new Set(group.records.map(r=>r.project.id));
  const n = group.records.reduce((sum,r)=>sum+r.period.items.length,0);
  const title = group.from ? date(group.from)+' <span class="date-divider">—</span> '+date(group.to) : date(group.to);
  const rows = group.records.flatMap(({project,period})=>period.items.length
    ? period.items.map((_,i)=>row(root,project,period,i)) : [row(root,project,period,-1)]).join('');
  return `<section class="ledger-window" id="window-${group.key}" aria-labelledby="dates-${group.key}">
    <header class="window-head"><h2 id="dates-${group.key}">${title}</h2><span class="window-count">${ids.size} 个项目 · ${group.records.length} 段 · ${n} 条变更</span></header>
    <table class="ledger-table"><caption class="sr">${group.from ? group.from+' 至 ' : ''}${group.to} 的变更</caption><colgroup><col class="repo-col"><col class="type-col"><col></colgroup>
    <thead><tr><th scope="col">项目</th><th scope="col">类别</th><th scope="col">具体变更</th></tr></thead><tbody>${rows}</tbody></table>
    <button type="button" class="more-entries" aria-expanded="false" hidden>展开区间</button></section>`;
}
export function changelog(root, projects) {
  const groups=windows(projects), n=groups.reduce((sum,g)=>sum+g.records.reduce((a,r)=>a+r.period.items.length,0),0);
  const count=groups.length+' 个日期区间 · '+n+' 条变更';
  return `${crumbs(root,[['变更时间线']])}<header class="ledger-intro"><h1>变更时间线</h1><p>按各仓日志的运行区间查阅变更，点击条目可定位到项目原文。</p></header>
    <section class="ledger" aria-label="跨仓库变更"><div class="ledger-tools"><p class="ledger-count" id="timeline-count" aria-live="polite">${count}</p>
    <div class="ledger-filters enhanced-only"><label class="ledger-search">${symbol('search')}<input id="timeline-query" type="search" aria-label="筛选变更正文" placeholder="筛选变更正文" autocomplete="off"></label>
    <label><span class="sr">筛选项目</span><select id="timeline-project"><option value="">全部项目</option>${projects.map(p=>`<option value="${p.id}">${esc(p.id)}</option>`).join('')}</select></label>
    <label><span class="sr">筛选类别</span><select id="timeline-category"><option value="">全部类别</option>${[...categories,'区间说明'].map(c=>`<option>${c}</option>`).join('')}</select></label>
    <button type="button" class="ledger-toggle" id="expand-ledger" aria-pressed="false">展开全部</button></div></div>
    ${groups.map(g=>windowTable(root,g)).join('')}
    <div id="timeline-empty" class="empty-panel"${groups.length ? ' hidden' : ''}><h2>没有匹配的变更记录</h2><p>可更换项目、类别或关键词。</p><button type="button" id="reset-timeline" class="secondary-button enhanced-only">清除筛选</button></div></section>`;
}
