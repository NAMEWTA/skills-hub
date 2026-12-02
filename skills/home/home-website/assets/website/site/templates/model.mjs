export const categories = ['功能', '修复', '重构', '优化', '维护'];

export function timeline(projects) {
  return projects.flatMap(project => project.periods.map((period, order) => ({project, period, order})))
    .sort((a, b) => b.period.to.localeCompare(a.period.to) || a.project.id.localeCompare(b.project.id, 'en') || a.order - b.order);
}

export function periodTitle(period) {
  return period.items[0]?.[1] ?? (period.baseline ? '建立日志记录基线' : '完成本次区间核对');
}

export function rangeLabel(period) {
  return period.from ? period.from + ' 至 ' + period.to : period.to;
}

export function itemId(period, index) {
  return 'entry-' + period.key + '-' + (index + 1);
}
