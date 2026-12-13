(() => {
  'use strict';
  const one = selector => document.querySelector(selector);
  const all = (selector, root = document) => [...root.querySelectorAll(selector)];
  const clean = text => text.trim().toLocaleLowerCase();
  const windows = all('[data-window]');
  const projectFilter = one('#timeline-project');
  const queryFilter = one('#timeline-query');
  const kindFilter = one('#timeline-kind');
  const expandAll = one('#expand-timeline');
  const openStates = new Map();
  let filteringContent = false;

  function setSummary() {
    const visible = all('[data-more]', one('#timeline')).filter(detail => !detail.closest('[hidden]'));
    const expanded = visible.length > 0 && visible.every(detail => detail.open);
    expandAll.textContent = expanded ? '收起全部' : '展开全部';
    expandAll.setAttribute('aria-pressed', String(expanded));
    expandAll.disabled = visible.length === 0;
    return visible;
  }

  function filterTimeline() {
    const query = clean(queryFilter.value);
    const kind = kindFilter.value;
    const searchContent = Boolean(query || kind);
    const enteringSearch = searchContent && !filteringContent;
    const leavingSearch = !searchContent && filteringContent;
    const totals = { windows: 0, entries: 0, periods: 0, projects: new Set() };

    for (const window of windows) {
      let groups = 0;
      let periods = 0;
      let entries = 0;
      for (const group of all('[data-group]', window)) {
        const matchesProject = !projectFilter.value || group.dataset.group === projectFilter.value;
        let groupPeriods = 0;
        let groupEntries = 0;
        for (const period of all('[data-period]', group)) {
          const rows = all('[data-kind]', period);
          for (const row of rows) {
            row.hidden = !matchesProject || Boolean(kind && kind !== row.dataset.kind)
              || Boolean(query && !clean(row.querySelector('a').textContent).includes(query));
          }
          period.hidden = rows.every(row => row.hidden);
          if (!period.hidden) groupPeriods += 1;
          groupEntries += rows.filter(row => !row.hidden && row.hasAttribute('data-entry')).length;

          const more = period.querySelector('[data-more]');
          if (more) {
            const remaining = all('[data-kind]:not([hidden])', more).length;
            if (enteringSearch) openStates.set(more, more.open);
            if (leavingSearch) more.open = openStates.get(more);
            if (searchContent && remaining) more.open = true;
            more.hidden = remaining === 0;
            more.querySelector('[data-more-count]').textContent = remaining;
          }
        }
        group.hidden = groupPeriods === 0;
        group.querySelector('[data-group-count]').textContent = `${groupPeriods} 段 · ${groupEntries} 条变更`;
        if (!group.hidden) {
          groups += 1;
          totals.projects.add(group.dataset.group);
          periods += groupPeriods;
          entries += groupEntries;
        }
      }
      window.hidden = groups === 0;
      window.querySelector('[data-window-count]').textContent = `${groups} 个项目 · ${periods} 段 · ${entries} 条变更`;
      if (!window.hidden) {
        totals.windows += 1;
        totals.periods += periods;
        totals.entries += entries;
      }
    }
    if (leavingSearch) openStates.clear();
    filteringContent = searchContent;
    one('#timeline-count').textContent = `${totals.windows} 个窗口 · ${totals.projects.size} 个项目 · ${totals.periods} 段 · ${totals.entries} 条变更`;
    one('#timeline-empty').hidden = totals.windows > 0;
    setSummary();
  }

  function clearTimeline() {
    queryFilter.value = projectFilter.value = kindFilter.value = '';
    filterTimeline();
  }

  one('#clear-timeline').addEventListener('click', () => {
    clearTimeline();
    queryFilter.focus();
  });
  for (const control of [queryFilter, projectFilter, kindFilter]) control.addEventListener('input', filterTimeline);
  one('#timeline').addEventListener('toggle', setSummary, true);
  expandAll.addEventListener('click', () => {
    const open = expandAll.getAttribute('aria-pressed') !== 'true';
    for (const detail of setSummary()) detail.open = open;
    setSummary();
  });

  const cards = all('#project-grid [data-card]');
  const catalogQuery = one('#catalog-query');
  catalogQuery.addEventListener('input', () => {
    const query = clean(catalogQuery.value);
    for (const card of cards) card.hidden = !clean(card.textContent).includes(query);
    const count = cards.filter(card => !card.hidden).length;
    one('#catalog-count').textContent = `显示 ${count} 个项目`;
    one('#catalog-empty').hidden = count > 0;
  });

  const views = all('[data-view]');
  function showFragment() {
    const fragment = location.hash.slice(1);
    const target = document.getElementById(!fragment || fragment === 'main' ? 'timeline' : fragment) ?? one('#unavailable');
    const view = target.closest('[data-view]');
    if (!view) return;
    for (const section of views) section.hidden = section !== view;
    for (const link of all('.main-nav a')) {
      if (link.hash === '#' + view.dataset.view) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    }
    const heading = view.querySelector('h1');
    document.title = heading.textContent + ' · Home Atlas';
    one('.skip-link').href = '#' + heading.id;
    const fromTimeline = view.id === 'timeline';
    if (fromTimeline && target.closest('[data-window][hidden]')) clearTimeline();
    if (fromTimeline) setSummary();
    if (target === view) {
      window.scrollTo(0, 0);
      if (fragment) heading.focus({ preventScroll: true });
    } else {
      target.focus({ preventScroll: true });
      target.scrollIntoView({ block: 'start' });
    }
  }

  const dialog = one('#site-search');
  const search = one('#search-query');
  const results = one('#search-results');
  const projects = new Map(cards.map(card => [card.dataset.card, card.querySelector('h2').textContent]));
  const searchIndex = [
    ...cards.map(card => ({ href: '#project-' + card.dataset.card, label: projects.get(card.dataset.card),
      text: clean(card.textContent), context: card.dataset.card })),
    ...all('.source-line').map(row => ({ href: '#' + row.id, label: row.querySelector('.source-text').textContent,
      text: clean(row.textContent + ' ' + row.dataset.project + ' ' + projects.get(row.dataset.project)),
      context: projects.get(row.dataset.project) + ' · ' + row.querySelector('.category').textContent })),
  ];

  function lookup() {
    const query = clean(search.value);
    const hits = query ? searchIndex.filter(item => item.text.includes(query)) : [];
    const rows = hits.slice(0, 24).map(item => {
      const li = document.createElement('li');
      const a = document.createElement('a');
      const small = document.createElement('small');
      a.href = item.href;
      a.textContent = item.label;
      small.textContent = item.context;
      a.append(small);
      li.append(a);
      return li;
    });
    results.replaceChildren(...rows);
    one('#search-count').textContent = hits.length > rows.length
      ? `${hits.length} 个结果 · 显示前 ${rows.length} 个`
      : query ? `${hits.length} 个结果` : '';
  }

  const openSearch = () => {
    if (!dialog.open) dialog.showModal();
    search.focus();
    search.select();
  };
  one('#open-search').addEventListener('click', openSearch);
  search.addEventListener('input', lookup);
  results.addEventListener('click', event => {
    if (event.target.closest('a')) dialog.close();
  });
  document.addEventListener('keydown', event => {
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault();
      openSearch();
    }
  });

  const theme = one('#theme');
  theme.addEventListener('click', () => {
    const dark = document.documentElement.dataset.theme !== 'dark';
    document.documentElement.dataset.theme = dark ? 'dark' : 'light';
    theme.setAttribute('aria-pressed', String(dark));
  });

  document.documentElement.classList.add('js');
  // Native fragment navigation keeps a single history and shares entry links across views.
  window.addEventListener('hashchange', showFragment);
  showFragment();
})();
