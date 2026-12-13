function range(from, to, occurrence, rows, { baseline = false, notes = [], commits = rows.length } = {}) {
  const key = (from ?? 'single') + '_' + to + '-' + occurrence;
  const entries = rows.map(([category, text, markers = []], index) => ({
    key: 'entry-' + key + '-' + (index + 1), category, text, markers
  }));
  return { key, from, to, entries, stats: { changes: entries.length, commits }, baseline, notes };
}

const project = (id, name, purpose, color, ranges) => ({ id, name, purpose, color, ranges });

const beacon = project('beacon-api', 'Beacon API', '提供只读数据接口与用量管理。', 'amber', [
  range(null, '2026-12-08', 1, [
    ['功能', '为数据导出新增作业进度查询接口'],
    ['修复', '统一没有记录时的分页响应'],
    ['优化', '在游标响应中提示下一页是否可用'],
  ]),
  range('2026-10-23', '2026-12-01', 1, [
    ['功能', '增加按数据集浏览记录的入口'],
    ['功能', '提供游标分页并返回下一页游标'],
    ['修复', '拒绝将已过期的游标用于新查询', ['安全']],
    ['优化', '限制过深的偏移分页并提示使用游标'],
    ['维护', '补充只读查询接口的示例'],
  ], { commits: 8 }),
]);

const folio = project('folio-docs', 'Folio Docs', '维护项目文档与版本说明。', 'teal', [
  range('2026-10-02', '2026-12-04', 1, [
    ['功能', '从历史文档补录旧版安装方式'],
    ['修复', '修正版本索引指向已归档文档的问题'],
  ], { notes: ['这段历史覆盖了前一个观测窗口，整段按截止日归组。'] }),
  range('2026-10-15', '2026-12-01', 1, [
    ['功能', '为每个版本生成可浏览的参考目录'],
    ['修复', '保留示例代码块中的空白行'],
    ['维护', '补齐命令参数的中文说明'],
  ]),
]);

const kiln = project('kiln-build', 'Kiln Build', '为发布产物生成可回溯的构建记录。', 'blue', [
  range('2026-09-28', '2026-12-01', 1, [
    ['重构', '由同一个构建输入生成索引和清单'],
    ['修复', '在上次运行中断后清理未完成制品'],
    ['优化', '复用内容相同的下载缓存'],
  ]),
]);

const meridian = project('meridian-cli', 'Meridian CLI', '提供本地工作区的查询与归档命令。', 'plum', [
  range('2026-12-01', '2026-12-08', 2, [
    ['修复', '允许在包含空格的目录中打开归档'],
    ['维护', '将路径示例更新为与命令输出一致'],
    ['功能', '为归档结果输出可复制的日志锚点'],
  ]),
  range('2026-12-01', '2026-12-08', 1, [
    ['功能', '为归档清单提供按项目筛选的命令'],
    ['重构', '合并重复的工作区路径检查'],
  ]),
  range('2026-09-17', '2026-12-01', 1, [
    ['功能', '查看工作区中已生成的归档清单'],
    ['修复', '首次运行时提示创建归档目录'],
  ]),
]);

const relay = project('relay-index', 'Relay Index', '在离线环境中检索项目和变更正文。', 'coral', [
  range('2026-04-15', '2026-12-01', 1, [
    ['功能', '支持从搜索结果跳到对应变更原文'],
    ['优化', '减少长日志索引中的重复字段'],
  ]),
]);

const quiet = project('quiet-base', 'Quiet Base', '记录共享组件的发布基线。', 'moss', [
  range(null, '2026-12-04', 1, [], { baseline: true, notes: ['从 2026-12-04 建立日志基线，历史未回填。'] }),
]);

const excluded = (id, flags) => ({ ...beacon, id, name: id, ...flags });
export const candidates = [
  ...[beacon, folio, kiln, meridian, relay, quiet].map(item => ({ ...item, registered: true, saved: true })),
  excluded('unlogged-helper', { registered: true, saved: false, ranges: [] }),
  excluded('markdown-only', { registered: true, saved: false }),
  excluded('retired-console', { registered: false, saved: true }),
  excluded('internal-map', { registered: true, saved: true, hidden: true }),
  excluded('silent-service', { registered: true, saved: true, showChangelog: false }),
];

// Fixture records model a completed snapshot. The Home writer and build recovery are outside the prototype.
export const fixture = {
  sampleLabel: '交互原型 · 虚构样例',
  projects: candidates.filter(item => item.registered && item.saved && !item.hidden
    && item.showChangelog !== false && item.ranges.length),
};
