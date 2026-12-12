(() => {
  'use strict';
  const metrics = window.homeMetrics;
  const one = (selector, parent=document) => parent.querySelector(selector);
  const all = (selector, parent=document) => [...parent.querySelectorAll(selector)];
  const number = n => n == null ? '未核实' : n.toLocaleString('zh-CN');
  const added = n => n == null ? '未核实' : '+'+number(n);
  const tab = one('.project-nav [data-section="overview"][aria-current]');
  if (tab) {
    const update = () => {
      const active = location.hash === '#changes' || location.hash.startsWith('#window-');
      tab.toggleAttribute('aria-current', !active);
      const changes = one('[data-section="changes"]');
      changes.toggleAttribute('aria-current', active);
      (active ? changes : tab).setAttribute('aria-current','location');
    };
    window.addEventListener('hashchange', update);
    update();
  }
  if (!metrics) return;
  function filters(root, onChange) {
    const controls = all('[data-filter]', root);
    const params = new URL(location.href).searchParams;
    const fields = {};
    for (const field of controls) {
      const key = field.dataset.filter;
      fields[key] = field;
      if ([...field.options].some(o=>o.value===params.get(key))) field.value = params.get(key);
      field.addEventListener('change', () => onChange(key));
    }
    return fields;
  }

  function save(fields, day) {
    const url = new URL(location.href);
    for (const [key,field] of Object.entries(fields)) {
      if (!field.value || field.selectedIndex===0) url.searchParams.delete(key);
      else url.searchParams.set(key, field.value);
    }
    if (day) url.searchParams.set('day',day);
    else url.searchParams.delete('day');
    try { history.replaceState(null, '', url); } catch { /* A local file may disallow history updates. */ }
  }

  function drawValues(sorted, metric, parent, isTable) {
    const max = sorted[0]?.[metric] || 1;
    for (const [index, item] of sorted.entries()) {
      const row = item.element;
      row.hidden = false;
      if (isTable) {
        one('.place',row).textContent = String(index+1);
        const projects = one('.project-count',row);
        if (projects) projects.textContent = number(item.projects);
      }
      one('[data-value="commits"]',row).textContent = number(item.commits) + (isTable ? '' : ' 次提交');
      one('[data-value="additions"]',row).textContent = added(item.additions) + (isTable ? '' : ' 行');
      one('.rank-track i',row).style.width = 100*(item[metric] ?? 0)/max+'%';
      parent.append(row);
    }
  }

  function rank(root) {
    const fields = filters(root, refresh);
    const groups = new Map(JSON.parse(root.dataset.groups));
    const rows = all('tbody tr',root).map(element=>({
      element, id:element.dataset.id, daily:JSON.parse(element.dataset.daily),
    }));
    function refresh() {
      const group = fields.group?.value;
      const matches = id => !group || groups.get(id)?.includes(group);
      if (fields.project) {
        for (const option of fields.project.options) option.disabled = !!option.value && !matches(option.value);
        if (fields.project.selectedOptions[0]?.disabled) fields.project.value = '';
      }
      const repo = root.dataset.project || fields.project?.value;
      const [from,to] = metrics.range(fields.period.value,root.dataset.through);
      const sort = fields.sort.value;
      const rankings = [];
      for (const { element,id,daily } of rows) {
        const totals = metrics.sum(daily.filter(([project,date])=>
          (!repo || repo===project) && matches(project) && date>=from && date<=to));
        element.hidden = !totals.commits;
        if (!totals.commits) continue;
        const link = one('.person-link',element);
        const url = new URL(link.href);
        if (repo) url.searchParams.set('project',repo);
        else url.searchParams.delete('project');
        if (/^\d{4}$/.test(fields.period.value)) url.searchParams.set('period',fields.period.value);
        else url.searchParams.delete('period');
        link.href = url.href;
        rankings.push({ element,id,...totals });
      }
      rankings.sort((a,b)=>metrics.compare(a,b,sort));
      drawValues(rankings,sort,one('tbody',root),true);
      for (const column of all('[data-column]',root)) {
        if (column.dataset.column===sort) column.setAttribute('aria-sort','descending');
        else column.removeAttribute('aria-sort');
      }
      one('[data-result]',root).textContent = number(rankings.length)+' 位贡献者';
      one('[data-empty]',root).hidden = !!rankings.length;
      save(fields);
    }
    refresh();
  }

  function historyList(root) {
    const input = one('[data-commit-query]',root);
    const rows = all('.commit-list>li',root);
    const more = one('[data-more]',root);
    const empty = one('[data-no-commits]',root);
    const clear = one('[data-clear-day]',root);
    const caption = one('[data-history-label]',root);
    const initial = caption.textContent;
    const batch = 30;
    let limit = batch, scope = () => true;
    function update() {
      const q = input.value.trim().toLowerCase();
      let n = 0;
      for (const row of rows) {
        if (!scope(row.dataset) || q && !row.textContent.toLowerCase().includes(q)) row.hidden = true;
        else row.hidden = ++n > limit;
      }
      more.hidden = n<=limit;
      more.textContent = '显示更多提交（还剩 '+number(Math.max(0,n-limit))+' 条）';
      empty.hidden = !!n;
    }
    function target() {
      const row = document.getElementById(location.hash.slice(1));
      const index = rows.indexOf(row);
      if (index >= 0) {
        limit = Math.max(limit, index+1);
        input.value = '';
        update();
        row.scrollIntoView({block:'center'});
      }
    }
    more.addEventListener('click',()=>{ limit += batch; update(); });
    input.addEventListener('input',()=>{ limit = batch; update(); });
    if (!one('[data-profile]')) {
      window.addEventListener('hashchange', target);
      update();
      target();
    }
    return (filter,day,reset) => {
      limit = batch;
      scope = filter;
      if (day) input.value = '';
      clear.hidden = !day;
      clear.onclick = reset;
      caption.textContent = day ? day+' 的提交' : initial;
      update();
    };
  }

  function profile(root, updateList) {
    const grid = one('.heat-grid',root);
    const caption = one('[data-heat-caption]',root);
    const daily = JSON.parse(root.dataset.daily);
    const through = root.dataset.through;
    let chosen = new URL(location.href).searchParams.get('day') || '';
    const fields = filters(root, key => {
      if (key !== 'sort') chosen = '';
      refresh(key !== 'sort');
    });
    const projects = new Map([...fields.project.options].map(o=>[o.value,o.textContent]));
    const history = one('[data-history]',root);
    const distribution = one('.distribution',root);
    const breakdown = all('[data-breakdown]',root);
    let cells = [], selected, summary, allowed;

    function select(day) {
      chosen = day;
      selected?.setAttribute('aria-pressed','false');
      selected = cells.find(cell=>cell.dataset.date===chosen);
      if (selected) selected.setAttribute('aria-pressed','true');
      else chosen = '';
      caption.textContent = selected ? selected.getAttribute('aria-label') : summary;
      if (chosen) distribution.before(history);
      else distribution.after(history);
      updateList(({date,repo})=>allowed(repo,date) && (!chosen || chosen===date),chosen,()=>{
        const previous = selected;
        select('');
        previous?.focus();
      });
      save(fields,chosen);
    }
    function drawCalendar(rows) {
      const data = metrics.calendar(rows,fields.period.value,through);
      grid.style.setProperty('--weeks',data.columns);
      const fragment = document.createDocumentFragment();
      function add(tag,cls,x,y,text) {
        const item = document.createElement(tag);
        item.className = cls;
        item.style.gridColumn = x;
        item.style.gridRow = y;
        if (text) item.textContent = text;
        fragment.append(item);
        return item;
      }
      for (const m of data.months) add('span','month',m.column+1,1,m.name);
      ['一','三','五','日'].forEach((name,i)=>add('span','weekday',1,2+2*i,name));
      cells = [];
      for (const c of data.cells) {
        const b = add('button','day level-'+c.level,c.column+1,c.row+1);
        const label = c.date + ' · ' + number(c.count)+' 次提交' + c.projects.map(id=>' · '+projects.get(id)).join('');
        b.type = 'button';
        b.disabled = c.future;
        b.dataset.date = c.date;
        b.setAttribute('aria-label',label);
        b.setAttribute('aria-pressed','false');
        b.title = label;
        b.tabIndex = -1;
        if (!c.future) cells.push(b);
      }
      grid.replaceChildren(fragment);
      const focus = cells.find(c=>c.dataset.date===chosen) ?? cells.at(-1);
      if (focus) {
        focus.tabIndex = 0;
        grid.parentElement.scrollLeft = focus.offsetLeft - grid.parentElement.clientWidth + 40;
      }
    }
    grid.addEventListener('click',event=>{
      const date = event.target.dataset.date;
      if (date) select(date===chosen?'':date);
    });
    function highlight(event) {
      if (!event.target.dataset.date) return;
      caption.textContent = event.target.getAttribute('aria-label');
      if (event.type==='focusin') {
        for (const cell of cells) cell.tabIndex = cell===event.target ? 0 : -1;
      }
    }
    const reset = () => { caption.textContent = selected?.getAttribute('aria-label') ?? summary; };
    grid.addEventListener('pointerover',highlight);
    grid.addEventListener('focusin',highlight);
    grid.addEventListener('pointerleave',reset);
    grid.addEventListener('focusout',reset);
    grid.addEventListener('keydown',event=>{
      const index = cells.indexOf(event.target);
      if (index<0) return;
      const delta = { ArrowDown:1, ArrowUp:-1, ArrowRight:7, ArrowLeft:-7, Home:-index, End:cells.length-index-1 }[event.key];
      if (!Number.isInteger(delta)) return;
      event.preventDefault();
      cells[Math.min(cells.length-1,Math.max(0,index+delta))].focus();
    });

    function refresh(redraw=true) {
      const project = fields.project.value;
      const [from,to] = metrics.range(fields.period.value,through);
      const matches = id => !project || project===id;
      allowed = (id,date) => matches(id) && date>=from && date<=to;
      const rows = daily.filter(([id,date])=>allowed(id,date));
      const lifetime = metrics.sum(daily.filter(([id])=>matches(id)));
      one('[data-lifetime="commits"]',root).textContent = number(lifetime.commits);
      one('[data-lifetime="additions"]',root).textContent = added(lifetime.additions);
      const sort = fields.sort.value;
      const totals = breakdown.flatMap(element=>{
        const id = element.dataset.breakdown;
        element.hidden = !matches(id);
        return element.hidden ? [] : [{ element,id,...metrics.sum(rows.filter(r=>r[0]===id)) }];
      }).sort((a,b)=>metrics.compare(a,b,sort));
      drawValues(totals,sort,one('.distribution ul',root),false);
      if (redraw) {
        summary = '所选期间共 '+number(metrics.sum(rows).commits)+' 次提交';
        drawCalendar(rows);
        select(chosen);
      } else save(fields,chosen);
    }
    refresh();
  }
  const table = one('[data-ranking]');
  if (table) rank(table);
  const historyRoot = one('[data-history]');
  if (historyRoot) {
    const update = historyList(historyRoot);
    if (one('[data-profile]')) profile(one('[data-profile]'),update);
  }
})();
