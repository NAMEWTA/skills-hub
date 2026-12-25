// 原始素材中的顺序，便于逐项核对拆分结果。
const originalEveryday = [
  'orbit-pair', 'stretch-switch', 'like-burst', 'play-pause', 'check-mark', 'dash-ring',
  'send-arrow', 'segment-glide', 'bookmark-fill', 'search-expand', 'submit-ring', 'menu-cross',
  'copy-roll', 'track-slider', 'sun-moon', 'wire-cube', 'cart-drop', 'follow-tick',
  'pendulum', 'download-ring', 'twist-lines', 'favorite-star', 'dot-ring', 'mute-wave',
  'count-stepper', 'page-dots', 'star-trace', 'bell-notify', 'refresh-turn', 'hinge-lock',
  'dot-grid', 'add-check', 'constellation', 'pin-lift', 'thumb-plus', 'square-trace'
];

const originalHalf = [
  'claim-burst', 'flow-counter', 'submit-morph', 'error-shake', 'tap-ripple', 'upload-circle',
  'drag-reorder', 'skeleton-swap', 'bounce-loader', 'weather-icon', 'reveal-password', 'otp-entry',
  'step-track', 'archive-drop', 'hint-bubble', 'avatar-fan', 'price-switch', 'date-range',
  'deadline-ring', 'spark-draw', 'bar-growth', 'face-scan', 'typewriter', 'shine-upgrade'
];

// 原始顺序仅用于对照，现役列表按组件当前实现选择对应的挂载测试。
export const retired = {
  'submit-morph':'submit-ring', 'sliding-number':'flow-counter', 'segment-glide':'animated-background',
  'search-expand':'toolbar-dynamic', 'shine-upgrade':'border-trail', 'dot-ring':'dash-ring',
  'square-trace':'path-trace', 'star-trace':'path-trace',
  'glow-effect':null, constellation:null, pendulum:null, 'twist-lines':null,
  'orbit-pair':null, 'spinning-text':null, 'text-scramble':null
};
export const everydayCells = originalEveryday.filter(id => !(id in retired) || id === 'square-trace')
  .map(id => retired[id] ?? id);
export const halfCells = originalHalf.filter(id => !(id in retired));

export const dashboardIds = [
  'kpi-balance-dots', 'kpi-income-bars', 'kpi-budget-meter',
  'export-action-toast', 'workload-rings',
  'brick-attribution-bars', 'bubble-quadrant-chart', 'capsule-week-bars',
  'comparison-area-chart', 'concentric-intent-arcs', 'crossover-line-chart',
  'dot-matrix-chart', 'granularity-spline-chart', 'hatched-threshold-chart',
  'leader-proportion-bar', 'mirror-cashflow-chart', 'petal-funnel',
  'scrub-sparkline-table', 'striped-breakdown-bars', 'venn-overlap-chart'
];
