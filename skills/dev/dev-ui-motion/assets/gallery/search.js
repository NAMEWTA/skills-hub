// file: 画廊用经典脚本，Node 可从 ESM 或 CommonJS 项目加载同一实现。
globalThis.searchMotionCatalog = function searchMotionCatalog(entries, query) {
  const cells = new Set();
  const rest = query.toLowerCase().replace(/第\s*(\d+)\s*格/g, (_, digits) => {
    cells.add('第 ' + digits.replace(/^0+(?=\d)/, '').padStart(2, '0') + ' 格');
    return ' ';
  });
  const terms = rest.split(/\s+/).filter(Boolean);
  const none = message => ({ hits: [], message: '无匹配。' + message });
  if (cells.size > 1) return none('一次只能查一格，请分别查询。');
  const [cell] = cells;
  const matches = (...fields) => {
    const text = fields.join('\n').toLowerCase();
    return terms.every(term => text.includes(term));
  };
  const hits = [], alternatives = [];
  let selected;
  for (const entry of entries) {
    const parts = [];
    if (cell || terms.length) {
      for (const part of entry.parts) {
        const key = part.usage.match(/^第 \d+ 格/)?.[0];
        if (cell && key === cell) selected = part;
        if (!matches(part.id, part.label, part.usage)) continue;
        if (!cell || key === cell) parts.push(part);
        else if (key) alternatives.push(key + '是' + part.label.split(' ')[0]);
      }
    }
    if (parts.length || (!cell && matches(entry.id, entry.category, entry.title, entry.group, entry.summary, entry.tags))) {
      hits.push({ entry, parts });
    }
  }
  if (hits.length) {
    // 先看精确片段，再按画廊的多片段组件优先顺序排列，同级保留目录顺序。
    const rank = hit => (hit.parts.length ? 2 : 0) + Number(hit.entry.parts.length > 1);
    return { hits: hits.sort((a, b) => rank(b) - rank(a)), message: '' };
  }
  if (cell && !selected) return none('当前范围没有' + cell + '，请核对格号或分类。');
  if (selected) {
    const hint = alternatives.length ? alternatives.slice(0, 3).join('，') : '请单独查动作或格号';
    return none(cell + '是' + selected.label.split(' ')[0] + '，与关键词不符。' + hint + '。');
  }
  if (terms.includes('减少动效')) return none('请先查控件，再在运行中切换系统动效偏好，检查中断和最终状态。');
  return none('请缩短关键词、换同义词或查阅 references/effects.md。');
};
