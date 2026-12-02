// 本版本使用虚构项目和日志。区间在各项目内按原文从新到旧排列。
export let asOf = '2026-12-05';
export let sampleMode = true;
export const categories = ['功能', '修复', '重构', '优化', '维护'];

export let projects = [
  {
    id: 'atlas', name: 'Atlas', group: '开发工具', color: 'amber', mark: 'layers',
    purpose: '为本地工作区建立索引，快速定位分散在不同仓库里的项目和命令。',
    docs: 'Atlas 使用指南', source: true,
    periods: [
      { key: 'catalog', from: '2026-11-30', to: '2026-12-05', commits: 5,
        items: [['功能', '项目索引支持按分组筛选'], ['功能', '保留最近访问的项目目录'], ['功能', '允许按项目别名检索工作区'], ['功能', '在项目详情中复制常用命令'], ['功能', '提供项目目录的只读导出'], ['修复', '修正切换工作区时列表滚动位置丢失的问题'], ['修复', '修复筛选后返回目录时跳到首行的问题'], ['优化', '复用多次查询的索引结果'], ['维护', '补充迁移工作区的操作示例']] },
      { key: 'paths', from: '2026-11-30', to: '2026-12-05', commits: 2,
        items: [['修复', '修复包含空格的路径在 Windows 上打开失败的问题'], ['维护', '补充工作区迁移示例']] },
      { key: 'preview', from: '2026-11-20', to: '2026-11-25', commits: 4,
        items: [['功能', '在项目详情中预览常用命令'], ['优化', '缩短重复读取索引时的等待时间']] },
      { key: 'aliases', from: '2026-11-12', to: '2026-11-19', commits: 3,
        items: [['功能', '允许为同一项目登记多个别名'], ['重构', '合并目录读取和路径规范化逻辑']] }
    ]
  },
  {
    id: 'beacon', name: 'Beacon', group: '平台服务', color: 'teal', mark: 'signal',
    purpose: '汇集多个服务的运行事件，为每次变更保留可追溯的记录。',
    docs: 'Beacon 事件手册',
    periods: [
      { key: 'report', from: '2026-11-30', to: '2026-12-05', commits: 4,
        items: [['功能', '支持生成跨仓变更报告'], ['功能', '按来源服务筛选事件'], ['功能', '导出当前查询匹配的事件清单'], ['功能', '按授权范围读取事件明细', ['安全']], ['修复', '修复重新打开报告后筛选条件丢失的问题'], ['优化', '缩短事件列表的首次加载时间'], ['维护', '补充服务下线后的记录保留说明']] },
      { key: 'filters', from: '2026-11-19', to: '2026-11-24', commits: 3,
        items: [['功能', '增加按服务来源筛选事件的入口'], ['修复', '恢复跨日查询遗漏的最后一条记录']] },
      { key: 'events', from: '2026-11-10', to: '2026-11-17', commits: 2,
        items: [['功能', '记录事件的首次观测日期']] }
    ],
    legacy: '早期的事件说明由维护者手工汇总，记录保留了事件来源，未记录日期和提交数。'
  },
  {
    id: 'relay', name: 'Relay', group: '平台服务', color: 'coral', mark: 'route',
    purpose: '接收任务、分配队列并记录回执，让跨服务交付过程可以回看。',
    periods: [
      { key: 'receipts', from: '2026-11-23', to: '2026-11-30', commits: 3,
        items: [['功能', '任务回执增加来源队列'], ['修复', '修正重复投递时的状态回显']], note: '本次采用本地缓存，远端新鲜度未验证。' },
      { key: 'sync', from: '2026-11-18', to: '2026-11-22', commits: 2,
        items: [], note: '本区间有提交，没有需单列的变更。' }
    ]
  },
  {
    id: 'folio', name: 'Folio', group: '知识文档', color: 'plum', mark: 'folio',
    purpose: '把分散的写作规范和术语整理成一份可以长期查阅的手册。',
    periods: [
      { key: 'baseline', from: null, to: '2026-11-26', commits: 0, items: [], baseline: true,
        note: '从 2026-11-26 开始记录，之前的变更未回填。' }
    ]
  },
  {
    id: 'atlas-sdk', name: 'Atlas', group: '开发工具', color: 'blue', mark: 'code',
    purpose: '为工具作者提供读取项目索引的 JavaScript 接口，与同名命令行项目独立维护。',
    periods: [
      { key: 'iterator', from: '2026-11-22', to: '2026-11-28', commits: 3,
        items: [['功能', '提供按页遍历项目索引的接口'], ['维护', '补充异步迭代示例']] },
      { key: 'read', from: '2026-11-13', to: '2026-11-21', commits: 2,
        items: [['功能', '支持按项目 ID 读取索引']] }
    ]
  },
  {
    id: 'quiet', name: 'Quiet', group: '知识文档', color: 'moss', mark: 'book',
    purpose: '收集值得反复阅读的工程资料，用于团队参考与日常查阅。',
    periods: []
  }
];

export function timeline() {
  return projects.flatMap(project => project.periods.map((period, order) => ({ project, period, order })))
    .sort((a, b) => b.period.to.localeCompare(a.period.to) || a.project.id.localeCompare(b.project.id, 'en') || a.order - b.order);
}

export function useLocalHome(registered) {
  projects = registered;
  sampleMode = false;
  asOf = timeline()[0]?.period.to ?? '';
}

export function itemId(period, index) {
  return 'entry-' + period.key + '-' + (index + 1);
}

export function periodTitle(period) {
  return period.items[0]?.[1] ?? (period.baseline ? '建立日志记录基线' : '完成本次区间核对');
}

export function rangeLabel(period) {
  return period.from ? period.from + ' 至 ' + period.to : period.to;
}
