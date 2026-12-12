// Serialized as a classic script at build time so the same calendar and sorting
// rules work in server-rendered HTML and file:// without a network request.
export function createMetrics() {
  const day = 86400000;
  const iso = time => new Date(time).toISOString().slice(0, 10);
  function range(period, through) {
    if (period === 'week' || period === 'month') {
      return [iso(Date.parse(through) - (period === 'week' ? 6 : 29) * day), through];
    }
    if (period === 'rolling') {
      const start = new Date(through);
      const month = start.getUTCMonth();
      start.setUTCFullYear(start.getUTCFullYear() - 1);
      if (start.getUTCMonth() !== month) start.setUTCDate(0);
      return [iso(start.getTime() + day), through];
    }
    if (period === 'year') return [through.slice(0,4) + '-01-01', through];
    if (/^\d{4}$/u.test(period)) return [period+'-01-01', period+'-12-31'];
    return ['', '9999-12-31'];
  }
  function total(start, amount) {
    return start == null || amount == null || !Number.isSafeInteger(start + amount) ? null : start + amount;
  }
  function sum(rows) {
    const projects = new Set();
    let commits = 0, additions = 0;
    for (const [project, , count, added] of rows) {
      projects.add(project);
      commits += count;
      additions = total(additions, added);
    }
    return { commits, additions, projects: projects.size };
  }
  function compare(a,b,metric) {
    return (b[metric] ?? -1) - (a[metric] ?? -1) || b.commits - a.commits
      || (b.additions ?? -1) - (a.additions ?? -1) || a.id.localeCompare(b.id, 'en');
  }
  function days(rows) {
    const map = new Map();
    for (const [id, date, count] of rows) {
      if (!map.has(date)) map.set(date, new Map());
      const byProject = map.get(date);
      byProject.set(id, (byProject.get(id) ?? 0) + count);
    }
    return map;
  }
  function calendar(rows, period, through) {
    const [from, to] = range(period, through);
    const byDay = days(rows);
    const start = Date.parse(from), offset = (new Date(start).getUTCDay() + 6) % 7;
    const cells = [], months = [];
    let last = -4;
    for (let time = start; time <= Date.parse(to); time += day) {
      const date = iso(time);
      const pos = cells.length + offset;
      const column = Math.floor(pos/7) + 1;
      const counts = byDay.get(date) ?? new Map();
      const count = [...counts.values()].reduce((n,v)=>n+v,0);
      const level = count === 0 ? 0 : count < 3 ? 1 : count < 6 ? 2 : count < 10 ? 3 : 4;
      cells.push({ date, count, column, row:pos%7+1, level, projects:[...counts.keys()], future:date>through });
      if ((date === from || date.endsWith('-01')) && column-last >= 3) {
        months.push({ column, name:Number(date.slice(5,7))+'月' });
        last = column;
      }
    }
    const columns = cells.at(-1).column;
    return { cells, months:months.filter(m=>m.column<columns), columns };
  }
  return { range, sum, total, compare, calendar };
}

export const metrics = createMetrics();

export function projectData(projects) {
  const people = new Map();
  let through = '';
  for (const project of projects) {
    const { id, periods, activity } = project;
    if (activity?.asOf) {
      if (activity.asOf > through) through = activity.asOf;
    } else {
      for (const { to } of periods) if (to > through) through = to;
    }
    for (const person of activity?.people ?? []) {
      if (!people.has(person.id)) people.set(person.id, { ...person, rows: [] });
    }
    const daily = new Map();
    for (const { date, author, additions } of activity?.commits ?? []) {
      if (date > through) through = date;
      const key = author + ':' + date;
      if (!daily.has(key)) {
        const row = [id, date, 0, 0];
        people.get(author).rows.push(row);
        daily.set(key, row);
      }
      const row = daily.get(key);
      row[2]++;
      row[3] = metrics.total(row[3], additions);
    }
  }
  const ranking = [...people.values()].map(p=>({ ...p, ...metrics.sum(p.rows) }))
    .sort((a,b)=>metrics.compare(a,b,'commits'));
  const years = [...new Set(ranking.flatMap(p=>p.rows.map(row=>row[1].slice(0,4))))].sort().reverse();
  const totals = metrics.sum(ranking.flatMap(person=>person.rows));
  const complete = projects.length > 0 && projects.every(p=>p.activity?.coverage === 'complete');
  return { ranking, through, years, totals, complete };
}
