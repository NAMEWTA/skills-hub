import { categories, dateAt, digest, requireThat } from './contract.mjs';
import { commitDates } from './git.mjs';

export function commitCalendar(git, record, commits) {
  const times = commitDates(git, record);
  requireThat(times.size === commits.length && commits.every(oid => times.has(oid)), 'COVERAGE', '日期证据与冻结提交集合不一致。');
  const days = new Map();
  const commitMonths = {};
  for (const [oid, time] of times) {
    const day = dateAt(time, record.displayDates.timezone);
    days.set(oid, day);
    const month = day.slice(0, 7);
    commitMonths[month] = (commitMonths[month] ?? 0) + 1;
  }
  return { days, commitMonths };
}

export function taskLedger({ repoId, record, commits }, entries, git) {
  const { days, commitMonths } = commitCalendar(git, record, commits);
  const ids = new Set();
  const tasks = entries.map(entry => {
    // For a result with several supporting commits the writer identifies the one that delivers it.
    const deliveredBy = entry.deliveredBy ?? entry.commits[0];
    const area = entry.area?.trim() || null;
    const text = entry.text.trim();
    const identity = [repoId, record.rangeId, entry.category, area, text];
    const id = 'task-' + digest(JSON.stringify(identity)).slice(0, 16);
    requireThat(!ids.has(id), 'CANDIDATE', '同一区间有重复的模块、类别和任务描述：' + text);
    ids.add(id);
    return {
      id, category: entry.category, area, text, date: days.get(deliveredBy),
      markers: [...new Set(entry.markers)], commits: [...new Set(entry.commits)], deliveredBy,
      ...(entry.relatedCommits?.length ? { relatedCommits: [...new Set(entry.relatedCommits)] } : {}),
      ...(entry.added !== undefined ? { added: entry.added } : {}),
    };
  });
  tasks.sort((a, b) => categories.indexOf(a.category) - categories.indexOf(b.category) ||
    b.date.localeCompare(a.date) || (a.area ?? '').localeCompare(b.area ?? '', 'zh-CN'));
  return { version: 1, commitMonths, tasks };
}
