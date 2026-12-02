(() => {
  'use strict';
  const one = selector => document.querySelector(selector);
  const all = selector => [...document.querySelectorAll(selector)];
  const root = document.body.dataset.root;
  const normalize = value => (value ?? '').normalize('NFKC').toLocaleLowerCase('zh-CN').trim();
  const searchIndex = window.homeSearchIndex ?? [];

  function setQueryParam(name, value) {
    const url = new URL(location.href);
    if (value) url.searchParams.set(name, value);
    else url.searchParams.delete(name);
    try { history.replaceState(null, '', url.href); } catch { /* Filtering also works when a local browser restricts history. */ }
  }

  function initTheme() {
    const toggle = one('[data-theme-toggle]');
    const key = 'skills-hub.home-atlas.prototype.v1.theme';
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
        const visible = (!group || card.dataset.group === group) && normalize(card.innerText || card.textContent).includes(q);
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
    const requested = new URL(location.href).searchParams.get('repo');
    if ([...select.options].some(option => option.value === requested)) select.value = requested;
    function filter(updateUrl = true) {
      let total = 0;
      for (const group of all('.date-group')) {
        let visibleCount = 0;
        for (const row of group.querySelectorAll('[data-repo]')) {
          row.hidden = !!select.value && select.value !== row.dataset.repo;
          if (!row.hidden) visibleCount++;
        }
        group.hidden = visibleCount === 0;
        total += visibleCount;
      }
      one('#timeline-count').textContent = total + ' 个记录区间';
      one('#timeline-empty').hidden = total !== 0;
      if (updateUrl) setQueryParam('repo',select.value);
    }
    select.addEventListener('change', () => filter());
    one('#reset-timeline').addEventListener('click', () => { select.value = ''; filter(); select.focus(); });
    filter(false);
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
        link.href = root + item.url;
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

  function initDemo() {
    if (!one('#demo-lab')) return;
    const initial = searchIndex.filter(item => item.kind === '项目').map(item => ({
      id:item.id,name:item.name,ranges:searchIndex.filter(result => result.kind === '变更' && result.id === item.id).length
    }));
    let source = [...initial], published = [...initial];
    const sum = items => items.reduce((total,item) => total + item.ranges,0);
    function render(message) {
      one('#demo-source').textContent = '已保存 ' + source.length + ' 个项目，' + sum(source) + ' 个区间。';
      one('#demo-count').textContent = published.length + ' 个项目 · ' + sum(published) + ' 个区间';
      const list = one('#demo-public');
      list.replaceChildren();
      if (!published.length) { const li = document.createElement('li'); li.textContent = '尚无登记项目'; list.append(li); }
      for (const item of published) {
        const li = document.createElement('li'), left = document.createElement('span'), id = document.createElement('small'), right = document.createElement('span');
        id.textContent = item.id;
        left.append(item.name + ' ', id); right.textContent = item.ranges + ' 个区间';
        li.append(left,right); list.append(li);
      }
      one('#demo-status').textContent = message;
    }
    one('#demo-save').addEventListener('click', () => {
      const action = one('input[name="change"]:checked').value;
      let message = '';
      if (action === 'add') {
        if (source.some(p=>p.id==='harbor')) message = 'Harbor 已登记，重复保存沿用现有记录。';
        else { source = [...source,{id:'harbor',name:'Harbor',ranges:1}]; message = '已登记 Harbor 并保存首段日志。'; }
      } else if (action === 'remove') {
        const exists = source.some(p=>p.id==='relay');
        source = source.filter(p=>p.id!=='relay');
        message = exists ? 'Relay 已解除登记，原日志仍保留。' : '当前登记中没有 Relay。';
      } else { source = []; message = '本次演示的登记清单已清空。'; }
      const changed = JSON.stringify(source) !== JSON.stringify(published);
      render(message + (changed ? ' 公开结果待刷新。' : ' 公开结果已是最新。'));
    });
    one('#demo-refresh').addEventListener('click', () => {
      if (one('#demo-fail').checked) {
        one('#demo-fail').checked = false;
        render('构建失败，仍展示上次成功结果。再次刷新可重试。');
      } else if (JSON.stringify(source) === JSON.stringify(published)) render('公开结果已是最新。');
      else { published = [...source]; render('刷新成功。公开项目和区间已同步。'); }
    });
    one('#demo-reset').addEventListener('click', () => {
      source = [...initial]; published = [...initial]; one('input[value="add"]').checked = true; one('#demo-fail').checked = false;
      render('已恢复初始样例。');
    });
  }

  initTheme();
  initCatalog();
  initTimeline();
  initSearch();
  initDemo();
})();
