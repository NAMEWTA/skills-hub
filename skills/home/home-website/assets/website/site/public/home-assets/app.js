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
    const input = one('#timeline-query');
    if (!input) return;
    const project = one('#timeline-project');
    const month = one('#timeline-month');
    const category = one('#timeline-category');
    const fields = [['repo', project], ['month', month], ['category', category], ['q', input]].filter(([, field]) => field);
    const number = value => value.toLocaleString('zh-CN');
    const months = all('.ledger-window').map(section => ({
      section,
      key: section.dataset.month,
      count: section.querySelector('.window-count'),
      groups: [...section.querySelectorAll('.ledger-group')].map(group => ({
        group,
        id: group.dataset.ledgerRepo,
        projectText: normalize(group.dataset.ledgerRepo + ' ' + group.dataset.repoName),
        commits: Number(group.dataset.commits),
        rows: [...group.querySelectorAll('[data-kind]')].map(row => ({
          row,
          category: row.dataset.kind,
          text: normalize(row.textContent),
          task: row.hasAttribute('data-entry'),
        })),
      })),
    }));

    function restore() {
      const params = new URL(location.href).searchParams;
      for (const [key, field] of fields) {
        field.value = params.get(key) ?? '';
        if (field.tagName === 'SELECT' && field.selectedIndex < 0) field.value = '';
      }
    }

    function render() {
      const tokens = normalize(input.value).split(/\s+/u).filter(Boolean);
      const projects = new Set();
      let dated = 0, undated = false, tasks = 0;
      for (const entry of months) {
        let groups = 0, entries = 0, commits = 0;
        for (const group of entry.groups) {
          const matchesScope = (!project?.value || project.value === group.id) && (!month.value || month.value === entry.key);
          const visible = group.rows.filter(item => {
            item.row.hidden = !matchesScope || (category.value !== '' && category.value !== item.category)
              || !tokens.every(token => item.text.includes(token) || group.projectText.includes(token));
            return !item.row.hidden;
          });
          const commitOnly = !group.rows.length && !category.value && tokens.every(token => group.projectText.includes(token));
          group.group.hidden = !matchesScope || (!visible.length && !commitOnly);
          if (group.group.hidden) continue;
          groups++;
          projects.add(group.id);
          entries += visible.filter(item => item.task).length;
          commits += group.commits;
        }
        entry.section.hidden = groups === 0;
        if (!groups) continue;
        if (entry.key === 'undated') undated = true;
        else dated++;
        tasks += entries;
        const commitLabel = category.value || tokens.length
          ? `所示项目共 ${number(commits)} 次 Git 提交`
          : `${number(commits)} 次 Git 提交`;
        entry.count.textContent = `${number(entries)} 项任务 · ${commitLabel}`;
      }
      const monthCount = dated ? `${dated} 个月${undated ? '及日期未记录条目' : ''}` : undated ? '日期未记录条目' : '0 个月';
      const projectCount = project ? ` · ${projects.size} 个项目` : '';
      one('#timeline-count').textContent = `${monthCount}${projectCount} · ${number(tasks)} 项任务`;
      one('#timeline-empty').hidden = dated > 0 || undated;
    }

    for (const [key, field] of fields) field.addEventListener(field === input ? 'input' : 'change', () => {
      setQueryParam(key, field.value);
      render();
    });
    one('#reset-timeline').addEventListener('click', () => {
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
