import { isDeepStrictEqual } from 'node:util';
import {
  dateAt, isDigest, requireThat, revisionOf,
} from './contract.mjs';
import { firstCommitAt, listCommits, point, shallowBoundaries } from './git.mjs';
import { commitCalendar } from './tasks.mjs';

export function revisionSnapshot(view, frozen, git, rangeId) {
  requireThat(isDigest(rangeId), 'ARGUMENT', '提供完整的成功区间 ID。');
  const record = view.project?.ranges.find(range => range.rangeId === rangeId);
  requireThat(record, 'RANGE_NOT_FOUND', '项目中没有该成功区间。');
  requireThat(record.sourceIdentity === frozen.binding.sourceIdentity, 'SOURCE_CHANGED', '当前已核实的项目来源与历史区间不同。');
  for (const saved of [record.from, record.to].filter(Boolean)) {
    requireThat(isDeepStrictEqual(saved, point(git, saved.commit, saved.observedAt)), 'GIT_RANGE_CHANGED', '历史提交与成功记录不同。');
  }
  const commits = record.coverage === 'complete'
    ? listCommits(git, record.from?.commit, record.to.commit, shallowBoundaries(git)) : [];
  const historyStart = record.kind === 'full-history' ? firstCommitAt(git, record.to.commit) : null;
  requireThat(commits.length === record.stats.rangeCommitCount && (!record.firstCommitAt || historyStart === record.firstCommitAt),
    'GIT_RANGE_CHANGED', '历史区间的提交数或首提交已变化。');
  if (record.ledger) {
    const { days, commitMonths } = commitCalendar(git, record, commits);
    requireThat(isDeepStrictEqual(commitMonths, record.ledger.commitMonths)
      && record.ledger.tasks.every(task => days.get(task.deliveredBy) === task.date && task.commits.every(commit => days.has(commit))),
      'GIT_RANGE_CHANGED', '任务证据与历史区间的提交或日期不同。');
  }
  return {
    status: 'ready', purpose: 'revision', repoId: frozen.repoId, record, commits, frozen, historyStart,
    expected: { projectRevision: revisionOf(view.project) },
  };
}

export function upgradeRange(record, historyStart) {
  if (!historyStart || record.firstCommitAt) return record;
  return { ...record, firstCommitAt: historyStart,
    displayDates: { ...record.displayDates, from: dateAt(historyStart, record.displayDates.timezone) } };
}
