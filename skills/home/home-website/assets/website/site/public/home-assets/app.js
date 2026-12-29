(() => {
  'use strict';
  const one = selector => document.querySelector(selector);
  const all = selector => [...document.querySelectorAll(selector)];
  const root = one('.home-site')?.dataset.root;
  const normalize = value => (value ?? '').normalize('NFKC').toLocaleLowerCase('zh-CN').trim();
  if (!root) return;
  const fileRoot = location.protocol === 'file:' ? new URL('../', document.currentScript.src) : null;

  function routeHref(href) {
    if (!fileRoot || !href.startsWith(root) || href.startsWith('//')) return href;
    const target = new URL(href.slice(root.length), fileRoot);
    if (target.pathname.endsWith('/')) target.pathname += 'index.html';
    return target.href;
  }

  if (fileRoot) {
    for (const link of all('.home-site a[href^="/"]')) link.href = routeHref(link.getAttribute('href'));
  }
  document.documentElement.classList.add('enhanced');
  const searchIndex = window.homeSearchIndex ?? [];

  function setQueryParam(name, value) {
    const url = new URL(location.href);
    if (value) url.searchParams.set(name, value);
    else url.searchParams.delete(name);
    try { history.replaceState(null, '', url.href); } catch { /* Filtering also works when a local browser restricts history. */ }
  }

  function initTheme() {
    const toggle = one('[data-theme-toggle]');
    const key = 'skills-hub.home-website.theme';
    function updateLabel() {
      const dark = document.documentElement.dataset.theme === 'dark';
      const label = dark ? '切换浅色模式' : '切换深色模式';
      toggle.setAttribute('aria-label', label);
      toggle.title = label;
    }
    updateLabel();
    toggle.addEventListener('click', () => {
      const choice = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
      document.documentElement.dataset.theme = choice;
      try { localStorage.setItem(key,choice); } catch {}
      updateLabel();
    });
    window.addEventListener('pageshow', updateLabel);
  }

  function initGallery() {
    const dialog = one('.image-viewer');
    if (!dialog?.showModal) return;
    const slides = all('.screenshot');
    const picture = dialog.querySelector('img');
    let current = 0;
    function show(index) {
      current = (index + slides.length) % slides.length;
      const link = slides[current];
      picture.src = link.href;
      picture.alt = link.querySelector('img').alt;
      one('[data-viewer-position]').textContent = '产品截图 ' + (current + 1) + ' / ' + slides.length;
    }
    slides.forEach((link,index)=>{
      link.setAttribute('aria-haspopup','dialog');
      link.addEventListener('click',event=>{
        if (event.altKey || event.metaKey || event.ctrlKey || event.shiftKey) return;
        event.preventDefault();
        show(index);
        dialog.showModal();
      });
    });
    one('[data-prev]')?.addEventListener('click',()=>show(current-1));
    one('[data-next]')?.addEventListener('click',()=>show(current+1));
    one('[data-dismiss]').addEventListener('click',()=>dialog.close());
    dialog.addEventListener('keydown',event=>{
      if (event.key==='ArrowLeft' || event.key==='ArrowRight') {
        event.preventDefault();
        show(current + (event.key==='ArrowRight' ? 1 : -1));
      }
    });
  }

  function initCatalog() {
    const input = one('#catalog-query');
    if (!input) return;
    const cards = all('#project-grid .project-card');
    const buttons = all('[data-group-filter]');
    const params = new URL(location.href).searchParams;
    let group = buttons.find(button => button.dataset.groupFilter === params.get('group'))?.dataset.groupFilter ?? '';
    input.value = params.get('q') ?? '';
    function filter(updateUrl = true) {
      const q = normalize(input.value);
      let count = 0;
      for (const card of cards) {
        const visible = (!group || JSON.parse(card.dataset.groups).includes(group)) && normalize(card.innerText || card.textContent).includes(q);
        card.hidden = !visible;
        if (visible) count++;
      }
      buttons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.groupFilter === group)));
      one('#catalog-count').textContent = '显示 ' + count + ' 个项目';
      one('#catalog-empty').hidden = count !== 0;
      if (updateUrl) { setQueryParam('group', group); setQueryParam('q', input.value.trim()); }
    }
    buttons.forEach(button => button.addEventListener('click', () => { group = button.dataset.groupFilter; filter(); }));
    input.addEventListener('input', () => filter());
    one('#reset-catalog').addEventListener('click', () => { group = ''; input.value = ''; filter(); input.focus(); });
    filter(false);
  }

  function initTimeline() {
    const input = one('#timeline-query');
    if (!input) return;
    const project = one('#timeline-project');
    const range = one('#timeline-window');
    const category = one('#timeline-category');
    const reset = one('#reset-timeline');
    const fields = [['repo', project], ['window', range], ['category', category], ['q', input]].filter(([, field]) => field);
    const number = value => value == null ? '未核实' : value.toLocaleString('zh-CN');
    const lineMetrics = ['linesAdded', 'linesDeleted'];
    const summary = one('#site-statistics') ?? one('#changes .stat-summary');
    const title = summary?.querySelector('h2');
    const note = summary?.querySelector('.metric-scope');
    const originalTitle = title?.textContent, originalNote = note?.textContent;
    const cells = [...(summary?.querySelectorAll('[data-stat]') ?? [])]
      .map(cell => ({cell, key:cell.dataset.stat, value:cell.querySelector('dd')}));

    function totals() {
      return {commits:0, linesAdded:0, linesDeleted:0, added:0};
    }
    function addMetrics(target, source) {
      for (const key of Object.keys(target)) {
        const a = target[key], b = source[key];
        target[key] = a == null || b == null || !Number.isSafeInteger(a + b) ? null : a + b;
      }
    }
    function addCounts(target, counts) {
      for (const [kind, count] of counts) target.set(kind, (target.get(kind) ?? 0) + count);
    }
    function taskCount(counts) {
      return [...counts.values()].reduce((sum, count) => sum + count, 0);
    }
    function updateSummary(counts, metrics, hasQuery) {
      const labels = [project, range, category].filter(field => field?.value)
        .map(field => field.selectedOptions[0].textContent);
      if (hasQuery) labels.push('关键词筛选');
      if (title) title.textContent = labels.join(' · ') || originalTitle;
      if (note) note.textContent = category.value || hasQuery
        ? '类别和关键词只筛选任务。提交和代码行按所选项目与区间统计。' : originalNote;
      const values = {changes:taskCount(counts), commits:metrics.commits, added:metrics.added,
        'lines-added':metrics.linesAdded, 'lines-deleted':metrics.linesDeleted};
      for (const {cell,key,value} of cells) {
        if (!value || (!Object.hasOwn(values,key) && !cell.dataset.kind)) continue;
        // Legacy logs may only have an aggregate for new features, not a flag on each task.
        if (key === 'added') cell.hidden = hasQuery || !counts.get('功能') || metrics.added == null;
        value.textContent = number(cell.dataset.kind ? counts.get(cell.dataset.kind) ?? 0 : values[key]);
      }
    }
    function statFields(container) {
      return {
        metrics: new Map([...container.querySelectorAll('[data-metric]')].map(element => [element.dataset.metric, element])),
        categories: [...container.querySelectorAll('[data-category-count]')],
      };
    }
    const windows = all('.ledger-window').map(section => {
      const header = section.querySelector('header');
      const groups = [...section.querySelectorAll('.ledger-group')].map(group => ({
        group,
        id: group.dataset.ledgerRepo,
        projectText: normalize(group.dataset.ledgerRepo + ' ' + group.dataset.repoName),
        metrics: JSON.parse(group.dataset.totals),
        stats: statFields(group.querySelector('summary')),
        rows: [...group.querySelectorAll('.ledger-entry')].map(row => ({
          row,
          category: row.dataset.kind,
          text: normalize(row.textContent + ' ' + (row.dataset.search ?? '')),
          task: row.hasAttribute('data-entry'),
        })),
      }));
      const toggle = header?.querySelector('[data-window-toggle]');
      function updateToggle() {
        if (!toggle) return;
        const allOpen = groups.every(({group}) => group.hidden || group.open);
        toggle.textContent = allOpen ? '收起全部' : '展开全部';
        toggle.setAttribute('aria-label', toggle.dataset.windowLabel + '，' + toggle.textContent + '项目任务');
        toggle.setAttribute('aria-expanded', String(allOpen));
      }
      toggle?.addEventListener('click', () => {
        const shouldOpen = groups.some(({group}) => !group.hidden && !group.open);
        for (const {group} of groups) if (!group.hidden) group.open = shouldOpen;
        updateToggle();
      });
      for (const {group} of groups) group.addEventListener('toggle', updateToggle);
      return {section, key:section.dataset.window, groups, stats:header && statFields(header), updateToggle};
    });
    let savedOpen = null;

    function restore() {
      const params = new URL(location.href).searchParams;
      for (const [key, field] of fields) {
        field.value = params.get(key) ?? '';
        if (field.tagName === 'SELECT' && field.selectedIndex < 0) field.value = '';
      }
    }

    function updateStats(stats, counts, values) {
      stats.metrics.get('changes').textContent = number(taskCount(counts));
      for (const key of lineMetrics) stats.metrics.get(key).textContent = number(values[key]);
      for (const element of stats.categories) element.textContent = number(counts.get(element.dataset.categoryCount) ?? 0);
    }

    function render() {
      const tokens = normalize(input.value).split(/\s+/u).filter(Boolean);
      const filtering = Boolean(project?.value || range.value || category.value || tokens.length);
      if (filtering && !savedOpen) savedOpen = new Map(windows.flatMap(entry =>
        entry.groups.map(({group}) => [group, group.open])));
      const projects = new Set();
      let visibleWindows = 0;
      const selected = totals(), selectedCounts = new Map();
      for (const entry of windows) {
        let groups = 0;
        const windowMetrics = totals();
        const windowCounts = new Map();
        for (const group of entry.groups) {
          const matchesScope = (!project?.value || project.value === group.id) && (!range.value || range.value === entry.key);
          // Each project interval contributes Git totals once, even when a task filter hides its rows.
          if (matchesScope) addMetrics(windowMetrics, group.metrics);
          const visible = group.rows.filter(item => {
            item.row.hidden = !matchesScope || (category.value !== '' && category.value !== item.category)
              || !tokens.every(token => item.text.includes(token) || group.projectText.includes(token));
            return !item.row.hidden;
          });
          const commitOnly = !group.rows.length && !category.value && tokens.every(token => group.projectText.includes(token));
          group.group.hidden = !matchesScope || (!visible.length && !commitOnly);
          if (filtering) group.group.open = !group.group.hidden && visible.length > 0;
          else if (savedOpen) group.group.open = savedOpen.get(group.group);
          if (group.group.hidden) continue;
          groups++;
          projects.add(group.id);
          const counts = new Map();
          for (const item of visible) {
            if (!item.task) continue;
            counts.set(item.category, (counts.get(item.category) ?? 0) + 1);
          }
          addCounts(windowCounts, counts);
          updateStats(group.stats, counts, group.metrics);
        }
        addMetrics(selected, windowMetrics);
        entry.section.hidden = groups === 0;
        entry.updateToggle();
        if (!groups) continue;
        visibleWindows++;
        addCounts(selectedCounts, windowCounts);
        if (entry.stats) updateStats(entry.stats, windowCounts, windowMetrics);
      }
      updateSummary(selectedCounts, selected, tokens.length > 0);
      if (!filtering) savedOpen = null;
      reset.hidden = !filtering;
      const projectCount = project ? ` · ${projects.size} 个项目` : '';
      one('#timeline-count').textContent = `${visibleWindows} 个区间${projectCount} · ${number(taskCount(selectedCounts))} 项任务`;
      one('#timeline-empty').hidden = visibleWindows > 0;
    }

    for (const [key, field] of fields) field.addEventListener(field === input ? 'input' : 'change', () => {
      setQueryParam(key, field.value);
      render();
    });
    reset.addEventListener('click', () => {
      for (const [key, field] of fields) {
        field.value = '';
        setQueryParam(key, '');
      }
      render();
      input.focus();
    });
    window.addEventListener('pageshow', event => {
      if (event.persisted) {
        restore();
        render();
      }
    });
    restore();
    render();
  }
  function addHighlighted(parent, value, needle) {
    // The source index is text. Insert text nodes even when a phrase looks like markup.
    const position = needle ? value.toLocaleLowerCase('zh-CN').indexOf(needle) : -1;
    if (position < 0) { parent.textContent = value; return; }
    parent.append(value.slice(0,position));
    const highlight = document.createElement('mark');
    highlight.textContent = value.slice(position,position + needle.length);
    parent.append(highlight,value.slice(position + needle.length));
  }

  function initSearch() {
    const dialog = one('#search-dialog'), input = one('#global-query'), results = one('#search-results');
    const opener = one('[data-open-search]');
    let restoreFocus = opener, selected = -1;
    function showResults() {
      selected = -1;
      const query = normalize(input.value);
      const tokens = query.split(/\s+/u).filter(Boolean);
      const found = searchIndex.filter(item => {
        if (!tokens.length) return item.kind === '项目';
        const haystack = normalize([item.name,item.id,item.title,item.text,item.group,item.date].filter(Boolean).join(' '));
        return tokens.every(token => haystack.includes(token));
      });
      results.replaceChildren();
      one('#search-summary').textContent = query
        ? (found.length ? '找到 ' + found.length + ' 个结果' : '没有匹配的结果，试试其他项目名或变更关键词。')
        : '直接前往项目';
      for (const item of found) {
        const link = document.createElement('a');
        link.className = 'search-result';
        link.href = routeHref(root + item.url);
        link.target = '_self';
        const label = document.createElement('small');
        const task = item.kind === '变更' || item.kind === '任务';
        label.textContent = task ? item.name : item.kind + ' · ' + item.id;
        const title = document.createElement('strong');
        addHighlighted(title,item.title,tokens[0]);
        link.append(label,title);
        if (!task && item.text) {
          const desc = document.createElement('span');
          addHighlighted(desc,item.text,tokens[0]);
          link.append(desc);
        }
        results.append(link);
      }
      results.scrollTop = 0;
    }
    function open(trigger) {
      if (dialog.open) return;
      restoreFocus = trigger instanceof HTMLElement ? trigger : opener;
      input.value = '';
      showResults();
      dialog.showModal();
      input.focus();
    }
    opener.addEventListener('click', () => open(opener));
    one('[data-close-search]').addEventListener('click', () => dialog.close());
    dialog.addEventListener('close', () => restoreFocus?.focus({ preventScroll:true }));
    dialog.addEventListener('click', event => {
      if (event.target !== dialog) return;
      const box = dialog.getBoundingClientRect();
      if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) dialog.close();
    });
    document.addEventListener('keydown', event => {
      if (one('.image-viewer[open]')) return;
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        if (dialog.open) dialog.close(); else open(document.activeElement === document.body ? opener : document.activeElement);
      }
    });
    input.addEventListener('input',showResults);
    dialog.addEventListener('keydown', event => {
      if (event.key === 'Escape') {
        event.preventDefault();
        dialog.close();
        return;
      }
      const links = [...results.querySelectorAll('a')];
      if (!links.length) return;
      if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
        event.preventDefault();
        const start = links.indexOf(document.activeElement);
        if (start >= 0) selected = start;
        selected = event.key === 'ArrowDown' ? (selected + 1) % links.length : (selected <= 0 ? links.length - 1 : selected - 1);
        links.forEach((link,index) => link.classList.toggle('is-selected',index === selected));
        links[selected].focus({preventScroll:true});
        links[selected].scrollIntoView({block:'nearest'});
      } else if (event.key === 'Enter' && event.target === input) {
        event.preventDefault(); links[0].click();
      }
    });
    results.addEventListener('click', event => { if (event.target.closest('a')) dialog.close(); });
  }

  initTheme();
  initGallery();
  initCatalog();
  initTimeline();
  initSearch();
})();
