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
    const select = one('#timeline-project');
    if (!select) return;
    const category = one('#timeline-category'), input = one('#timeline-query'), expand = one('#expand-ledger');
    const fields = [['repo',select],['category',category],['q',input]];
    const count = one('#timeline-count'), empty = one('#timeline-empty');
    const windows = all('.ledger-window').map(section => ({
      section, count:section.querySelector('.window-count'),
      groups:[...section.querySelectorAll('.ledger-group')].map(group => ({
        group, id:group.dataset.ledgerRepo,
        periods:[...group.querySelectorAll('.ledger-period')].map(period => ({
          period,
          more:period.querySelector('.more-entries'),
          rows:[...period.querySelectorAll('[data-kind]')].map(row => ({
            row, category:row.dataset.kind, text:normalize(row.querySelector('.change-cell').textContent),
            entry:row.hasAttribute('data-entry'),
          })),
        })),
      })),
    }));
    let requestedAll = false;

    function restore() {
      const args = new URL(location.href).searchParams;
      const openAll = args.get('view') === 'all';
      const changed = openAll !== requestedAll;
      requestedAll = openAll;
      for (const [key,field] of fields) {
        field.value = args.get(key) ?? '';
        if (field.tagName === 'SELECT' && field.selectedIndex < 0) field.value = '';
      }
      return changed;
    }

    function syncExpand() {
      const visible = all('.more-entries').filter(detail => !detail.closest('[hidden]'));
      const expanded = visible.length > 0 && visible.every(detail => detail.open);
      expand.textContent = expanded ? '收起全部' : '展开全部';
      expand.setAttribute('aria-pressed',String(expanded));
      expand.disabled = visible.length === 0;
      return visible;
    }

    function render(resetOpen = false) {
      const query = normalize(input.value);
      const filtered = Boolean(select.value || category.value || query);
      const projects = new Set();
      let windowCount = 0, periodCount = 0, entryCount = 0;
      for (const window of windows) {
        let groupCount = 0, periods = 0, entries = 0;
        for (const group of window.groups) {
          const matchProject = !select.value || select.value === group.id;
          let matches = 0;
          for (const {period,more,rows} of group.periods) {
            const visible = rows.filter(item => {
              item.row.hidden = !matchProject || Boolean(category.value && category.value !== item.category)
                || Boolean(query && !item.text.includes(query));
              return !item.row.hidden;
            });
            period.hidden = !visible.length;
            if (visible.length) {
              matches += 1;
              entries += visible.filter(item => item.entry).length;
            }
            if (more) {
              const remaining = visible.filter(item => more.contains(item.row)).length;
              more.hidden = remaining === 0;
              more.querySelector('[data-more-count]').textContent = remaining;
              if (resetOpen) more.open = requestedAll || Boolean(remaining && (query || category.value));
            }
          }
          group.group.hidden = matches === 0;
          if (matches) {
            groupCount += 1;
            periods += matches;
            projects.add(group.id);
          }
        }
        window.section.hidden = groupCount === 0;
        window.count.textContent = `${filtered ? '匹配 ' : ''}${groupCount} 个项目 · ${periods} 段 · ${entries} 条变更`;
        if (groupCount) windowCount += 1;
        periodCount += periods;
        entryCount += entries;
      }
      count.textContent = `${filtered ? '匹配 ' : ''}${windowCount} 个窗口 · ${projects.size} 个项目 · ${periodCount} 段 · ${entryCount} 条变更`;
      empty.hidden = windowCount !== 0;
      syncExpand();
    }

    one('.ledger').addEventListener('toggle', event => {
      if (!event.target.matches('.more-entries')) return;
      if (requestedAll && !event.target.open && !event.target.closest('[hidden]')) {
        requestedAll = false;
        setQueryParam('view','');
      }
      syncExpand();
    },true);
    expand.addEventListener('click', () => {
      const next = expand.getAttribute('aria-pressed') !== 'true';
      requestedAll = next;
      setQueryParam('view',next ? 'all' : '');
      for (const detail of syncExpand()) detail.open = next;
      syncExpand();
    });
    for (const [key,field] of fields) field.addEventListener(field === input ? 'input' : 'change', () => {
      setQueryParam(key,field.value);
      render(true);
    });
    one('#reset-timeline').addEventListener('click', () => {
      for (const [key,field] of fields) { field.value = ''; setQueryParam(key,''); }
      requestedAll = false;
      setQueryParam('view','');
      render(true);
      input.focus();
    });
    window.addEventListener('pageshow', event => {
      if (event.persisted) render(restore());
    });
    restore();
    render(true);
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
        label.textContent = item.kind + ' · ' + item.id + (item.date ? ' · ' + item.date : '');
        const title = document.createElement('strong');
        addHighlighted(title,item.title,tokens[0]);
        const desc = document.createElement('span');
        const excerpt = item.text.split(' · ').find(text => tokens.length && tokens.some(token => normalize(text).includes(token))) ?? item.text.split(' · ')[0];
        addHighlighted(desc,excerpt,tokens[0]);
        link.append(label,title,desc);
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
  initCatalog();
  initTimeline();
  initSearch();
})();
