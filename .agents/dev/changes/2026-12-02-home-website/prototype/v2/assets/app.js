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
    const key = 'skills-hub.home-atlas.prototype.v2.theme';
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
    const category = one('#timeline-category'), input = one('#timeline-query'), expand = one('#expand-ledger');
    const limit = 8;
    const groups = all('.ledger-window').map(section => ({
      section, rows:[...section.querySelectorAll('tbody tr')], more:section.querySelector('.more-entries'), expanded:false
    }));
    const fields = [['repo',select],['category',category],['q',input]];
    let allExpanded = false;
    function restore() {
      const args = new URL(location.href).searchParams;
      const openAll = args.get('view') === 'all';
      if (openAll !== allExpanded) {
        allExpanded = openAll;
        for (const group of groups) group.expanded = openAll;
      }
      for (const [key,field] of fields) {
        const value=args.get(key) ?? '';
        field.value = field.tagName==='SELECT' && ![...field.options].some(o=>o.value===value) ? '' : value;
      }
    }
    // 折叠时让共享区间内的每段都能出现在预览，展开时仍保持源文件顺序。
    function preview(rows) {
      const buckets = new Map();
      for (const r of rows) {
        if (!buckets.has(r.dataset.period)) buckets.set(r.dataset.period,[]);
        buckets.get(r.dataset.period).push(r);
      }
      const result = new Set();
      for (let i=0; result.size<limit && result.size<rows.length; i++) {
        for (const bucket of buckets.values()) {
          if (bucket[i]) result.add(bucket[i]);
          if (result.size===limit) break;
        }
      }
      return result;
    }
    function render() {
      const query = normalize(input.value);
      let count=0, windows=0, clipped=0, open=0;
      for (const g of groups) {
        const matches=g.rows.filter(row=>(!select.value||row.dataset.repo===select.value) &&
          (!category.value||row.dataset.kind===category.value) && (!query||normalize(row.querySelector('.change-cell').textContent).includes(query)));
        const expanded=g.expanded || !!query || !!category.value;
        const visible = matches.length>limit && !expanded ? preview(matches) : new Set(matches);
        for (const row of g.rows) row.hidden=!visible.has(row);
        const entries=matches.filter(row=>row.hasAttribute('data-entry')).length;
        g.section.hidden=!matches.length;
        if (matches.length) windows++;
        count+=entries;
        const nProjects=new Set(matches.map(r=>r.dataset.repo)).size, nPeriods=new Set(matches.map(r=>r.dataset.period)).size;
        g.section.querySelector('.window-count').textContent=nProjects+' 个项目 · '+nPeriods+' 段 · '+entries+' 条变更';
        g.more.hidden=matches.length<=limit || !!query || !!category.value;
        if (!g.more.hidden) {clipped++; if(g.expanded) open++;}
        g.more.setAttribute('aria-expanded',String(expanded));
        g.more.textContent=g.expanded ? '收起区间 ↑' : '展开其余 '+(matches.length-limit)+' 行 ↓';
      }
      expand.disabled=clipped===0;
      expand.setAttribute('aria-pressed',String(clipped>0&&open===clipped));
      expand.textContent=clipped>0&&open===clipped ? '收起全部' : '展开全部';
      one('#timeline-count').textContent=windows+' 个日期区间 · '+count+' 条变更';
      one('#timeline-empty').hidden=windows!==0;
    }
    for(const g of groups) g.more.addEventListener('click',()=>{
      g.expanded=!g.expanded;
      if (allExpanded && !g.expanded) {allExpanded=false;setQueryParam('view','');}
      render();
    });
    expand.addEventListener('click',()=>{
      const next=expand.getAttribute('aria-pressed')!=='true';
      allExpanded=next;setQueryParam('view',next?'all':'');
      for(const g of groups)g.expanded=next;
      render();
    });
    for(const [key,field] of fields) field.addEventListener(field===input?'input':'change',()=>{
      setQueryParam(key,field.value);
      groups.forEach(g=>{g.expanded=allExpanded;});
      render();
    });
    one('#reset-timeline').addEventListener('click',()=>{
      for(const [key,field] of fields){field.value='';setQueryParam(key,'');}
      allExpanded=false;setQueryParam('view','');
      groups.forEach(g=>{g.expanded=false;});render();input.focus();
    });
    window.addEventListener('pageshow',()=>{restore();render();});
    restore();render();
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
    const initial = all('#demo-public li').map(row => ({id:row.dataset.id,name:row.dataset.name,ranges:Number(row.dataset.ranges)}));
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
