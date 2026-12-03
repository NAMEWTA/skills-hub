import { itemId, statistics } from './model.mjs';

export function validDay(day) {
  if (typeof day !== 'string' || !/^\d{4}-\d{2}-\d{2}$/u.test(day)) return false;
  const ms = Date.parse(day + 'T00:00:00Z');
  return Number.isFinite(ms) && new Date(ms).toISOString().slice(0,10) === day;
}

export function publicProject(project) {
  return {
    schemaVersion:2,id:project.id,name:project.name,purpose:project.purpose,headCommits:project.headCommits,
    groups:project.groups, ...(project.docsUrl ? {docsUrl:project.docsUrl} : {}), ...(project.repoUrl ? {repoUrl:project.repoUrl} : {}),
    stats:statistics(project.periods),
    ranges:project.periods.map(period=>({
      key:period.key,from:period.from,to:period.to,baseline:period.baseline,coverage:period.coverage,
      collectionAt:period.collectionAt ?? null,
      stats:statistics([period]),
      notes:period.notes ?? (period.note ? [period.note] : []),
      commitMonths:period.commitMonths ?? null,
      entries:period.items.map(([category,text,markers=[],meta],i)=>({
        key:itemId(period,i),category,text,markers,date:meta?.date ?? null,area:meta?.area ?? null,
      })),
    })),
    ...(project.legacy ? {legacy:project.legacy} : {}),
  };
}
