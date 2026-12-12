import { avatar, availableGroups, commitPath, crumbs, escapeHtml as esc, formatCount as count,
  logPath, personLink, projectChip, projectPath } from './layout.mjs';
import { metrics, projectData } from './metrics.mjs';

const plus = n => n == null ? '未核实' : '+' + count(n);
const select = (key, title, entries) => `<label><span class="sr">${title}</span><select data-filter="${key}" aria-label="${title}">
  ${entries.map(([value,name])=>`<option value="${esc(value)}">${esc(name)}</option>`).join('')}</select></label>`;
const chooseProject = projects => select('project','选择项目',[['','全部项目'],...projects.map(p=>[p.id,p.name])]);
const yearOptions = years => years.map(y=>[y,y+' 年']);
const chooseOrder = () => select('sort','排序指标',[['commits','按提交次数'],['additions','按新增行数']]);
const activityNote = '按作者统计。合并计一次提交，新增行不重复计入。';
const note = text => `<p class="metric-scope">${text}</p>`;

export function projectNav(root, project, active='overview') {
  const base = root + projectPath(project);
  const links = [['overview','项目概览',''],['changes','变更日志','#changes'],['commits','提交记录','commits/'],['contributors','贡献者','contributors/']];
  return `<nav class="project-nav" aria-label="项目导航">${links.map(([key,title,url])=>
    `<a data-section="${key}" href="${base}${url}"${key === active ? ' aria-current="page"' : ''}>${title}</a>`).join('')}</nav>`;
}

function coverage(projects) {
  const missing = projects.filter(p=>!p.activity || p.activity.coverage==='missing');
  if (missing.length===projects.length) return '尚未采集贡献明细。';
  const notes = [];
  if (missing.length) notes.push(`${missing.length} 个项目尚未采集贡献明细。`);
  if (projects.some(p=>p.activity?.coverage==='partial')) notes.push('部分项目只含指定起点后的提交。');
  return notes.join('');
}

export function compactRanks(root, ranking, project) {
  if (!ranking.length) return '<p class="empty-hint">尚无已记录的贡献。</p>';
  return `<ol class="mini-ranking">${ranking.slice(0,5).map((p,i)=>`<li>
    <span class="place">${String(i+1).padStart(2,'0')}</span>${personLink(root,p,project)}
    <span>${count(p.commits)} 次提交</span></li>`).join('')}</ol>`;
}

function rankingTable(root, projects, { ranking, years, through }, project) {
  if (!ranking.length) return `<p class="empty-panel">${coverage(projects) || '该范围内没有提交记录。'}</p>`;
  const groups = availableGroups(projects);
  const map = projects.map(p=>[p.id,p.groups]);
  return `<section data-ranking data-through="${through}" data-groups="${esc(JSON.stringify(map))}" data-project="${project?.id ?? ''}" aria-label="贡献者排名">
    <div class="rank-heading"><p data-result aria-live="polite">${ranking.length} 位贡献者</p>
    <div class="controls enhanced-only">
      ${!project && groups.length ? select('group','项目分类',[['','全部分类'],...groups.map(g=>[g,g])]) : ''}
      ${project ? '' : chooseProject(projects)}
      ${select('period','统计时间',[['','全部历史'],['week','最近 7 天'],['month','最近 30 天'],['year','本年度'],...yearOptions(years)])}
      ${chooseOrder()}
    </div></div>
    <div class="ranking-shell"><table class="ranking">
      <thead><tr><th scope="col">排名</th><th scope="col">贡献者</th>${!project?'<th class="project-count" scope="col">参与项目</th>':''}
        <th data-column="commits" aria-sort="descending" scope="col">提交次数</th><th data-column="additions" scope="col">新增行数</th></tr></thead>
      <tbody>${ranking.map((p,i)=>`<tr data-id="${p.id}" data-daily="${esc(JSON.stringify(p.rows))}">
        <td class="place">${i+1}</td><th scope="row">${personLink(root,p,project?.id)}
        <span class="rank-track" aria-hidden="true"><i style="width:${100*p.commits/ranking[0].commits}%"></i></span></th>
        ${!project?`<td class="project-count">${p.projects}</td>`:''}
        <td data-value="commits">${count(p.commits)}</td><td data-value="additions">${plus(p.additions)}</td></tr>`).join('')}</tbody>
    </table><p data-empty class="empty-hint" hidden>该时间或项目范围内没有提交。</p></div>
    ${note(`${activityNote} 统计截至 ${through}。${coverage(projects)}`)}
  </section>`;
}

function projectHeader(root, project, section, label) {
  return `${crumbs(root,[['项目目录','projects/'],[project.name,projectPath(project)],[label]])}
    <header class="page-head"><h1>${esc(project.name)}</h1><p>${esc(project.purpose)}</p></header>
    ${projectNav(root,project,section)}`;
}

export function contributors(root, projects, stats, project) {
  const header = project ? projectHeader(root,project,'contributors','贡献者') :
    `${crumbs(root,[['贡献者']])}<header class="page-head"><h1>贡献者</h1>
      <p>查看每位贡献者在 ${count(projects.length)} 个项目中的提交记录与新增行数。</p></header>`;
  return header + rankingTable(root,projects,stats,project);
}

export function relatedCommits(root, project) {
  const map = new Map();
  if (!project.activity) return map;
  const profiles = new Map(project.activity.people.map(person=>[person.id,person]));
  for (const commit of project.activity.commits) {
    const person = profiles.get(commit.author);
    for (const task of commit.tasks) {
      if (!map.has(task)) map.set(task, []);
      map.get(task).push(`<li><a class="commit-link" href="${root}${commitPath(project,commit)}">${commit.short ?? commit.date} · ${esc(commit.title)}</a>${personLink(root,person,project.id)}</li>`);
    }
  }
  return map;
}

function logList(root, records, { personal = false } = {}) {
  if (!records.length) return '<p class="empty-hint">该范围内没有提交记录。</p>';
  return `<section class="commit-section" data-history>
    <div class="rank-heading"><h2 data-history-label>${personal ? '最近提交' : '提交记录'}</h2>
      <div class="controls enhanced-only"><label class="field"><input type="search" aria-label="筛选提交" placeholder="筛选提交" data-commit-query></label>
      <button class="secondary-button" type="button" data-clear-day hidden>清除日期</button></div></div>
    <ol class="commit-list">${records.map(({project,person,commit:c})=>{
      const repo = project.repoUrl && new URL(project.repoUrl);
      const link = c.short && repo && !repo.search && !repo.hash && ['github.com','gitlab.com'].includes(repo.hostname)
        ? repo.href.replace(/\/$/u,'').replace(/\.git$/u,'')+(repo.hostname==='gitlab.com'? '/-/commit/' : '/commit/')+c.short : null;
      const title = personal ? `<a href="${root}${commitPath(project,c)}">${esc(c.title)}</a>` : esc(c.title);
      return `<li id="${c.key}" data-date="${c.date}" data-repo="${project.id}">
        <div class="commit-title">${title} ${c.merge?'<span class="card-tag">合并</span>':''}</div>
        <div class="commit-info">${personal ? `<a href="${root}${projectPath(project)}">${projectChip(project)}</a>` : personLink(root,person,project.id)}
          <time datetime="${c.date}">${c.date}</time>
          ${c.short ? (link ? `<a href="${esc(link)}" target="_blank" rel="noopener noreferrer"><code>${c.short} ↗</code></a>` : `<code>${c.short}</code>`) : ''}
          ${c.tasks.map((id,i)=>`<a href="${root}${logPath(project)}#${id}">变更${c.tasks.length>1?' '+(i+1):''} ↗</a>`).join('')}
        </div><span class="positive">${plus(c.additions)} 行</span></li>`;
    }).join('')}</ol>
    <p class="empty-hint" data-no-commits hidden>没有匹配的提交记录。</p>
    <button class="secondary-button" type="button" data-more hidden>显示更多提交</button>
  </section>`;
}

export function commitsPage(root, project) {
  const people = new Map((project.activity?.people ?? []).map(p=>[p.id,p]));
  const records = (project.activity?.commits ?? []).map(commit=>({project,commit,person:people.get(commit.author)}));
  return projectHeader(root,project,'commits','提交记录') + note(coverage([project]) + activityNote) + logList(root,records);
}

export function heatmap(rows, through, names) {
  const { columns, cells, months } = metrics.calendar(rows, 'rolling', through);
  return `<div class="heat-scroll" tabindex="0" aria-label="每日提交热力图"><div class="heat-grid" style="--weeks:${columns}">
    ${months.map(m=>`<span class="month" style="grid-column:${m.column+1};grid-row:1">${m.name}</span>`).join('')}
    ${['一','三','五','日'].map((d,i)=>`<span class="weekday" style="grid-column:1;grid-row:${2+i*2}">${d}</span>`).join('')}
    ${cells.map(c=>{
      const label = c.date + ' · ' + c.count + ' 次提交' + c.projects.map(id=>' · '+names.get(id)).join('');
      return `<button class="day level-${c.level}" disabled style="grid-column:${c.column+1};grid-row:${c.row+1}" type="button" title="${esc(label)}" aria-label="${esc(label)}" data-date="${c.date}" aria-pressed="false" tabindex="-1"></button>`;
    }).join('')}</div></div>`;
}

export function profile(root, projects, person, through, timezone, records) {
  const byId = new Map(person.rows.map(([id])=>[id,[]]));
  for (const row of person.rows) byId.get(row[0]).push(row);
  const repos = projects.filter(p=>byId.has(p.id));
  const names = new Map(repos.map(p=>[p.id,p.name]));
  const stats = repos.map(p=>({project:p,id:p.id,...metrics.sum(byId.get(p.id))})).sort((a,b)=>metrics.compare(a,b,'commits'));
  const years = [...new Set(person.rows.map(row=>row[1].slice(0,4)))].sort().reverse();
  records.sort((a,b)=>b.commit.date.localeCompare(a.commit.date));
  return `${crumbs(root,[['贡献者','contributors/'],[person.name]])}
    <div data-profile data-through="${through}" data-daily="${esc(JSON.stringify(person.rows))}">
    <header class="profile-head">${avatar(root,person)}<div><h1>${esc(person.name)}</h1>
      <p>${person.pending?'待归并的 Git 身份':'@'+esc(person.id)} · 参与 ${stats.length} 个项目</p></div>
      <dl><div><dt>累计提交</dt><dd data-lifetime="commits">${count(person.commits)}</dd></div>
      <div><dt>累计新增行</dt><dd class="positive" data-lifetime="additions">${plus(person.additions)}</dd></div></dl></header>
    <section class="activity-block" aria-label="贡献活动">
      <div class="rank-heading"><h2>贡献活动</h2><div class="controls enhanced-only">${chooseProject(repos)}
        ${select('period','活动年份',[['rolling','最近 12 个月'],...yearOptions(years)])}</div></div>
      ${heatmap(person.rows,through,names)}
      <div class="heat-caption"><span data-heat-caption aria-live="polite">按提交日期统计 · ${esc(timezone ?? 'UTC')}</span>
        <div class="legend" aria-label="每日提交量从少到多">少 ${[0,1,2,3,4].map(i=>`<i class="level-${i}"></i>`).join('')} 多</div></div>
      ${note(coverage(repos) + '选择日期查看当日提交。统计截至 '+through+'（'+esc(timezone ?? 'UTC')+'）。')}
    </section>
    <section class="distribution"><div class="rank-heading"><h2>项目贡献分布</h2><div class="controls enhanced-only">${chooseOrder()}</div></div>
      <ul>${stats.map(p=>`<li data-breakdown="${p.id}"><a class="project-chip" href="${root}${projectPath(p.project)}contributors/">${esc(p.project.name)}</a>
        <span class="rank-track"><i style="width:${100*p.commits/stats[0].commits}%"></i></span>
        <span data-value="commits">${count(p.commits)} 次提交</span><span class="positive" data-value="additions">${plus(p.additions)} 行</span></li>`).join('')}</ul>
    </section>
    ${logList(root,records,{personal:true})}</div>`;
}
