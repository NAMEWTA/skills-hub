export const categories = ['功能', '修复', '重构', '优化', '维护'];

export function categoryCounts(types) {
  const counts = Object.fromEntries(categories.map(category => [category, 0]));
  for (const type of types) if (Object.hasOwn(counts, type)) counts[type]++;
  return counts;
}

function addCommits(first, second) {
  if (first == null || second == null || !Number.isSafeInteger(first + second)) return null;
  return first + second;
}

export function timeline(projects) {
  return projects.flatMap(project => project.periods.map((period, order) => ({project, period, order})))
    .sort((a, b) => b.period.to.localeCompare(a.period.to) || a.project.id.localeCompare(b.project.id, 'en') || a.order - b.order);
}

export function periodsByEnd(project) {
  return [...project.periods].sort((a, b) => b.to.localeCompare(a.to));
}

export function statistics(periods) {
  function sum(value) {
    let total = 0;
    for (const period of periods) {
      const count = value(period);
      if (!Number.isSafeInteger(count) || !Number.isSafeInteger(total + count)) return null;
      total += count;
    }
    return total;
  }
  const changes = sum(period => period.verified === false ? null : period.items.length);
  return {
    changes,
    commits: sum(period => period.commits),
    byCategory: changes === null ? null : Object.fromEntries(categories.map(category => [
      category, sum(period => period.items.filter(([type]) => type === category).length),
    ])),
    added: sum(period => period.added),
  };
}

export function observationWindows(projects) {
  const byEnd = new Map();
  for (const {project, period} of timeline(projects)) {
    if (!byEnd.has(period.to)) byEnd.set(period.to, new Map());
    const groups = byEnd.get(period.to);
    if (!groups.has(project.id)) groups.set(project.id, {project, periods:[]});
    groups.get(project.id).periods.push(period);
  }
  const ends = [...byEnd.keys()];
  return ends.map((to, index) => {
    const previous = ends[index + 1];
    const from = previous ? new Date(Date.parse(previous) + 86_400_000).toISOString().slice(0, 10) : null;
    const groups = [...byEnd.get(to).values()];
    const periods = groups.flatMap(group => group.periods);
    return {from, to, groups, rangeCount:periods.length, stats:statistics(periods)};
  });
}

export function periodTitle(period) {
  return period.items[0]?.[1] ?? (period.baseline ? '建立日志记录基线' : '完成本次区间核对');
}

export function rangeLabel(period) {
  return period.from ? period.from + ' 至 ' + period.to : period.to;
}

export function distinctRangeLabel(project, period) {
  const repeated = project.periods.some(p => p !== period && p.from === period.from && p.to === period.to);
  return rangeLabel(period) + (repeated ? ' · 第 ' + period.key.split('-').at(-1) + ' 段' : '');
}

export function itemId(period, index) {
  return period.items[index]?.[3]?.id ?? 'entry-' + period.key + '-' + (index + 1);
}

// Tasks use the Git date of the change. A legacy observation window has no known task dates.
export function activityMonths(projects) {
  const months = new Map();
  function groupAt(key, project) {
    if (!months.has(key)) months.set(key, new Map());
    const month = months.get(key);
    if (!month.has(project.id)) month.set(project.id, {project, commits:0, rows:[]});
    return month.get(project.id);
  }
  for (const project of projects) {
    for (const period of periodsByEnd(project)) {
      if (period.commitMonths) {
        for (const [month, count] of Object.entries(period.commitMonths)) {
          const group = groupAt(month, project);
          group.commits = addCommits(group.commits, count);
        }
      } else {
        const group = groupAt('undated', project);
        group.commits = addCommits(group.commits, period.commits);
      }
      period.items.forEach((item, index) => {
        const month = period.commitMonths ? item[3].date.slice(0,7) : 'undated';
        groupAt(month,project).rows.push({period,index});
      });
      if (!period.items.length && (!period.commitMonths || period.baseline)) {
        groupAt('undated',project).rows.push({period,index:-1});
      }
    }
    if (project.legacy) groupAt('undated',project);
  }
  const keys = [...months.keys()].sort((a,b) => a === b ? 0 : a === 'undated' ? 1 : b === 'undated' ? -1 : b.localeCompare(a));
  return keys.map(key => {
    const groups = [...months.get(key).values()];
    let commits = 0, changes = 0;
    for (const group of groups) {
      const rowDate = ({period,index}) => period.items[index]?.[3]?.date ?? period.to;
      group.rows.sort((a,b) => rowDate(b).localeCompare(rowDate(a)));
      const types = group.rows.filter(row => row.index >= 0).map(({period,index}) => period.items[index][0]);
      group.changes = types.length;
      group.byCategory = categoryCounts(types);
      changes += group.changes;
      commits = addCommits(commits, group.commits);
    }
    const byCategory = Object.fromEntries(categories.map(category => [
      category, groups.reduce((total, group) => total + group.byCategory[category], 0),
    ]));
    return {key,groups,commits,changes,byCategory};
  });
}
