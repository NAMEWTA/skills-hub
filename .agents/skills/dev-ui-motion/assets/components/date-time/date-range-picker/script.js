/* @part date-range-picker */
function mountDateRangePicker(root, options = {}) {
  const single = options.mode === 'single';
  const scope = new AbortController();
  const { signal } = scope;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const on = (node, type, fn, capture = false) => node.addEventListener(type, fn, { signal, capture });
  const find = css => root.querySelector(css);
  const panel = find('.drp-panel'), toggle = find('.drp-toggle');
  const fields = [...root.querySelectorAll('input')];
  const prev = find('.drp-prev'), next = find('.drp-next');
  const message = find('.drp-error'), status = find('.drp-live'), count = find('.drp-count');
  const presets = [...root.querySelectorAll('[data-range]')];

  // 本地时钟只用于确定“今天”。日期运算使用公历日序，避开夏令时跳变。
  const dayMs = 86400000;
  const asDate = d => new Date(d * dayMs);
  const iso = d => asDate(d).toISOString().slice(0, 10);
  const pad = n => String(n).padStart(2, '0');
  function parse(s) {
    if (typeof s !== 'string' || !/^[1-9]\d{3}-\d\d-\d\d$/.test(s)) return null;
    const d = Date.parse(s + 'T00:00:00Z') / dayMs;
    return Number.isInteger(d) && iso(d) === s ? d : null;
  }
  function required(s) {
    const d = parse(s);
    if (d == null) throw RangeError('无效日期 ' + s);
    return d;
  }
  const now = new Date();
  const today = required(options.today ?? [now.getFullYear(), pad(now.getMonth()+1), pad(now.getDate())].join('-'));
  const min = required(options.min ?? '1900-01-01'), max = required(options.max ?? '2100-12-31');
  if (min > max) throw RangeError('min 不能晚于 max');
  const blocked = new Set((options.disabled ?? []).map(required));
  const monthOf = d => asDate(d).getUTCFullYear() * 12 + asDate(d).getUTCMonth();
  const yearOf = m => Math.floor(m / 12);
  const first = m => Date.UTC(yearOf(m), m % 12, 1) / dayMs;
  const weekday = d => (asDate(d).getUTCDay() + 6) % 7;
  const clamp = (n, low, high) => Math.min(high, Math.max(low, n));
  const minMonth = monthOf(min), maxMonth = monthOf(max);
  const dayIn = (m, d) => clamp(Math.min(first(m+1)-1, first(m)+asDate(d).getUTCDate()-1), min, max);
  const sorted = (a, b) => a < b ? [a,b] : [b,a];
  function conflict(days) {
    const [a, b = a] = days;
    if (a < min || b > max) return '可选日期为 ' + iso(min) + ' 至 ' + iso(max);
    for (const d of blocked) if (d >= a && d <= b) return iso(d) + ' 不可选，请调整日期';
    return '';
  }
  function read(values) {
    if (!Array.isArray(values) || (values.length && values.length !== (single ? 1 : 2))) {
      throw RangeError(single ? '请传入一个日期或空数组' : '请传入起止日期或空数组');
    }
    const days = values.map(required).sort((a,b) => a-b);
    const error = conflict(days);
    if (error) throw RangeError(error);
    return days;
  }
  // value 只存上一次完整选择。预览、未完成的起点和手输草稿均不提交。
  let value = read(options.value ?? []);
  let anchor = null, preview = null, dirty = false;
  let cursor = value[0] ?? clamp(today, min, max);
  let width = 0, base = null, slow = false;
  const getValue = () => value.map(iso);
  function setTempo(show) {
    slow = !!show;
    root.toggleAttribute('data-slow', slow);
  }
  setTempo(options.show);
  fields[0].setAttribute('aria-label', single ? '日期' : '开始日期');
  fields[0].placeholder = single ? '选择日期' : '开始日期';
  fields[1].hidden = find('.drp-arrow').hidden = single;
  const shortcuts = {
    today: single ? [today] : [today, today],
    7: [today-6, today],
    30: [today-29, today],
    month: [first(monthOf(today)), first(monthOf(today)+1)-1]
  };
  for (const button of presets) {
    button.hidden = single && button.dataset.range !== 'today';
    button.disabled = !!conflict(shortcuts[button.dataset.range]);
  }
  function animate(node, frames, duration) {
    node.getAnimations().forEach(a => a.cancel());
    if (!reduce.matches && !signal.aborted && !panel.hidden) {
      node.animate(frames, { duration: duration * (slow ? 1.9 : 1), easing: 'cubic-bezier(.2,.76,.24,1)' });
    }
  }
  const stop = () => root.getAnimations({ subtree: true }).forEach(a => a.cancel());
  on(reduce, 'change', () => { if (reduce.matches) stop(); });
  function report(text = '', field) {
    message.textContent = text;
    for (const input of fields) {
      if (field === input) input.setAttribute('aria-invalid', 'true');
      else input.removeAttribute('aria-invalid');
    }
  }
  function write(days) {
    dirty = false;
    report();
    fields.forEach((input, i) => { input.value = days[i] == null ? '' : iso(days[i]); });
  }
  const weekdays = [...'一二三四五六日'];
  function append(parent, tag, role) {
    const el = document.createElement(tag);
    el.setAttribute('role', role);
    parent.append(el);
    return el;
  }
  function createMonth(index) {
    const month = find('template').content.firstElementChild.cloneNode(true);
    const [years, months] = month.querySelectorAll('select');
    const grid = month.querySelector('.drp-grid');
    const head = append(grid, 'div', 'row');
    grid.setAttribute('aria-multiselectable', String(!single));
    for (const name of weekdays) {
      const th = append(head, 'span', 'columnheader');
      th.textContent = name;
      th.setAttribute('aria-label', '星期' + name);
    }
    const rows = Array.from({ length: 6 }, () => {
      const row = append(grid, 'div', 'row');
      const band = append(row, 'span', 'presentation');
      band.className = 'drp-band';
      band.setAttribute('aria-hidden', 'true');
      const cells = Array.from({ length: 7 }, () => {
        const cell = append(row, 'button', 'gridcell');
        cell.type = 'button';
        return cell;
      });
      return { cells, band };
    });
    const lo = minMonth + index;
    for (let y = yearOf(lo); y <= yearOf(maxMonth); y++) years.add(new Option(y + ' 年', y));
    for (let i = 0; i < 12; i++) months.add(new Option(i+1 + ' 月', i));
    function change() {
      const m = clamp(Number(years.value) * 12 + Number(months.value), lo, lastBase()+index);
      browse(m-index, dayIn(m, cursor));
    }
    on(years, 'change', change);
    on(months, 'change', change);
    return { month, years, months, grid, rows };
  }
  const views = [createMonth(0), createMonth(1)];
  next.before(views[0].month);
  const shown = () => views.slice(0, width);
  const focusDay = () => find('.drp-grid [tabindex="0"]')?.focus({ preventScroll: true });
  const lastBase = () => maxMonth - width + 1;
  function home() {
    const a = monthOf(cursor);
    // 光标落在结束月时，把该月放在右侧，方便从左侧往前扩选。
    return width === 2 && value.length === 2 && monthOf(value[1]) === a ? a-1 : a;
  }
  function render(start, move = false) {
    const old = base;
    base = clamp(start, minMonth, lastBase());
    prev.disabled = base === minMonth;
    next.disabled = base === lastBase();
    shown().forEach(({ years, months, grid, rows }, index) => {
      const m = base + index, y = yearOf(m), offset = m % 12;
      const title = y + ' 年 ' + (offset+1) + ' 月';
      const side = width === 1 ? '' : index ? '右侧' : '左侧';
      grid.setAttribute('aria-label', title);
      years.setAttribute('aria-label', side + '年份');
      months.setAttribute('aria-label', side + '月份');
      years.value = String(y);
      months.value = String(offset);
      years.previousElementSibling.textContent = y + ' 年';
      months.previousElementSibling.textContent = offset+1 + ' 月';
      years.options[years.length-1].disabled = yearOf(lastBase()+index) < yearOf(maxMonth);
      for (const option of months.options) {
        const target = y * 12 + Number(option.value) - index;
        option.disabled = target < minMonth || target > lastBase();
      }
      const begin = first(m), end = first(m+1);
      let d = begin - weekday(begin);
      for (const row of rows) {
        row.start = d;
        row.from = Math.max(begin, d);
        row.to = Math.min(end-1, d+6);
        for (const cell of row.cells) {
          const outside = d < begin || d >= end;
          cell.disabled = outside;
          cell.toggleAttribute('data-outside', outside);
          cell.textContent = asDate(d).getUTCDate();
          cell.setAttribute('aria-label', iso(d) + ' 星期' + weekdays[weekday(d)]);
          if (outside) {
            cell.removeAttribute('data-date');
            cell.setAttribute('aria-hidden', 'true');
          } else {
            cell.dataset.date = iso(d);
            cell.removeAttribute('aria-hidden');
          }
          if (!outside && (blocked.has(d) || d < min || d > max)) cell.setAttribute('aria-disabled', 'true');
          else cell.removeAttribute('aria-disabled');
          if (d === today && !outside) cell.setAttribute('aria-current', 'date');
          else cell.removeAttribute('aria-current');
          d++;
        }
      }
      if (move && old !== base) {
        animate(grid, [{ translate: (base > old ? 9 : -9) + 'px', opacity: .42 }, { translate: '0px', opacity: 1 }], 180);
      }
    });
    paint();
  }
  function paint(land = null) {
    const draft = anchor != null;
    const [a, b = a] = dirty ? [] : draft ? sorted(anchor, preview ?? anchor) : value;
    panel.toggleAttribute('data-draft', draft);
    for (const { rows } of shown()) for (const { start, from, to, band, cells } of rows) {
      const left = Math.max(from, a), right = Math.min(to, b);
      const visible = left <= right && a !== b;
      if (visible) {
        // 端点只铺到格心，跨周或跨月时铺到本行有效日期的边缘。
        const l = (left-start+(left === a ? .5 : 0)) * 100/7;
        const r = (start+6-right+(right === b ? .5 : 0)) * 100/7;
        const reverse = draft ? anchor === b : land === a;
        band.style.setProperty('--drp-from', (reverse ? 100-r : l) + '%');
        band.style.setProperty('--drp-clip', 'inset(0 ' + r + '% 0 ' + l + '% round 7px)');
      }
      band.hidden = !visible;
      cells.forEach((cell,i) => {
        const d = start + i;
        const inside = !cell.disabled && d >= a && d <= b;
        const tip = inside && (draft ? d === anchor : d === a || d === b);
        cell.tabIndex = !cell.disabled && cursor === d ? 0 : -1;
        cell.setAttribute('aria-selected', String(inside && (!draft || tip)));
        cell.toggleAttribute('data-tip', tip);
        cell.toggleAttribute('data-preview', inside && draft && !tip && d === preview);
        if (tip && d === land && cell.hasAttribute('data-land')) {
          for (const effect of cell.getAnimations({subtree:true})) effect.currentTime = 0;
        }
        if (!tip || land != null) cell.toggleAttribute('data-land', tip && d === land);
      });
    }
    count.textContent = a == null ? '' : single ? iso(a) : draft && preview == null ? '选择结束日' : '共 ' + (b-a+1) + ' 天';
    for (const button of presets) {
      const [lo, hi = lo] = shortcuts[button.dataset.range];
      button.setAttribute('aria-pressed', String(!draft && a === lo && b === hi));
    }
  }
  function browse(start, day) {
    cursor = day;
    preview = null;
    render(start, true);
    status.textContent = shown().map(v => v.grid.getAttribute('aria-label')).join('，');
  }
  function resize(size) {
    const columns = size >= 516 && minMonth !== maxMonth ? 2 : 1;
    if (columns === width) return;
    const focused = root.contains(document.activeElement) &&
      (document.activeElement.matches('[data-date]') || views[1].month.contains(document.activeElement));
    if (columns === 1) views[1].month.remove();
    else next.before(views[1].month);
    width = columns;
    render(home());
    if (focused) focusDay();
  }
  function open(focus = false) {
    if (panel.hidden) {
      panel.hidden = false;
      toggle.setAttribute('aria-expanded', 'true');
      toggle.setAttribute('aria-label', '收起日历');
      animate(panel, [{ opacity: .35, translate: '0 -5px' }, { opacity: 1, translate: '0 0' }], 165);
    }
    if (focus) focusDay();
  }
  function dismiss() {
    preview = null;
    panel.hidden = true;
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', '打开日历');
    paint();
    stop();
  }
  function set(days) {
    value = read(days);
    anchor = preview = null;
    cursor = value[0] ?? clamp(today, min, max);
    write(value);
    render(home());
  }

  function finish(days, land, jump = false) {
    const changed = String(value) !== String(days);
    value = days;
    anchor = preview = null;
    cursor = land;
    write(days);
    if (jump) render(home(), true);
    paint(land);
    status.textContent = getValue().join(' 至 ') + '，' + count.textContent;
    if (changed) options.onChange?.(getValue());
  }
  function pick(d) {
    const days = single || anchor == null ? [d] : sorted(anchor, d);
    const error = conflict(days);
    if (error) { report(error); return; }
    if (single || anchor != null) finish(days, d);
    else {
      anchor = cursor = d;
      preview = null;
      write([d]);
      paint(d);
      status.textContent = '已选 ' + iso(d) + '，请选择结束日期';
    }
  }
  function highlight(d) {
    if (anchor == null || preview === d) return;
    preview = d == null || conflict(sorted(anchor,d)) ? null : d;
    paint();
  }
  function commitText() {
    if (!dirty) return true;
    const days = [];
    for (const input of fields) {
      if (input.hidden) continue;
      const text = input.value.trim().replace(/^(\d{4})(\d\d)(\d\d)$/, '$1-$2-$3');
      if (!text && days.length) break;
      const d = parse(text);
      const error = d == null ? '请输入有效日期，如 2026-12-29' : conflict([d]);
      if (error) { report(error, input); return false; }
      days.push(d);
    }
    if (days.length === 1 && !single) {
      cursor = anchor = days[0];
      write(days);
      render(monthOf(cursor), true);
      status.textContent = '请选择结束日期';
    } else {
      days.sort((a,b) => a-b);
      const error = conflict(days);
      if (error) { report(error, fields[1]); return false; }
      finish(days, days[0], true);
    }
    return true;
  }
  function query() {
    if (!commitText() || anchor != null || !value.length) {
      open();
      if (!dirty) report(anchor == null ? '请先选择日期' : '请选择结束日期', fields[anchor == null ? 0 : 1]);
      find('[aria-invalid=true]')?.focus();
      return;
    }
    dismiss();
    status.textContent = '查询日期 ' + getValue().join(' 至 ');
    options.onQuery?.(getValue());
  }
  function move(day) {
    cursor = clamp(day, min, max);
    const m = monthOf(cursor);
    if (m < base || m >= base + width) render(m < base ? m : m-width+1, true);
    preview = anchor != null && !conflict(sorted(anchor,cursor)) ? cursor : null;
    paint();
    focusDay();
  }
  on(toggle, 'click', () => panel.hidden ? open(true) : dismiss());
  on(find('.drp-query'), 'click', query);
  on(find('.drp-reset'), 'click', () => {
    const changed = value.length > 0;
    set([]);
    open();
    status.textContent = '已重置日期';
    if (changed) options.onChange?.([]);
    options.onReset?.();
  });
  on(prev, 'click', () => browse(base-1, dayIn(monthOf(cursor)-1, cursor)));
  on(next, 'click', () => browse(base+1, dayIn(monthOf(cursor)+1, cursor)));
  on(panel, 'click', e => {
    const cell = e.target.closest('[data-date]');
    if (cell) pick(parse(cell.dataset.date));
    const preset = e.target.closest('[data-range]');
    if (preset) {
      const days = shortcuts[preset.dataset.range];
      finish(days, days[0], true);
    }
  });
  on(panel, 'pointerover', e => {
    if (e.pointerType === 'touch') return;
    const cell = e.target.closest('[data-date]');
    highlight(cell ? parse(cell.dataset.date) : null);
  });
  on(panel, 'pointerleave', () => highlight(null));
  on(panel, 'animationend', e => {
    if (e.animationName === 'drp-echo') e.target.removeAttribute('data-land');
  });
  for (const input of fields) {
    on(input, 'focus', () => { open(); input.select(); });
    on(input, 'click', () => open());
    on(input, 'input', () => {
      anchor = preview = null;
      dirty = true;
      report();
      paint();
      open();
    });
    on(input, 'blur', e => {
      // 两个输入框共用一份草稿。换到另一端时，旧的结束日不能参与重新排序。
      if (fields.includes(e.relatedTarget) || e.relatedTarget?.matches('.drp-reset,.drp-query,[data-range]')) return;
      commitText();
    });
  }
  on(root, 'keydown', e => {
    if (e.isComposing || e.altKey || e.ctrlKey || e.metaKey) return;
    const key = e.key;
    if (key === 'Escape' && !panel.hidden) {
      e.preventDefault();
      set(getValue());
      dismiss();
      toggle.focus();
      status.textContent = '已收起日历';
    } else if (fields.includes(e.target) || e.target === toggle) {
      if (key === 'ArrowDown') {
        e.preventDefault();
        if (commitText()) open(true);
      } else if (key === 'Enter' && fields.includes(e.target)) {
        e.preventDefault();
        if (!e.repeat) query();
      }
    } else if (e.target.matches('[data-date]')) {
      const day = parse(e.target.dataset.date);
      const jumps = { ArrowUp: -7, ArrowDown: 7, ArrowLeft: -1, ArrowRight: 1, Home: -weekday(day), End: 6-weekday(day) };
      if (Object.hasOwn(jumps, key)) {
        e.preventDefault();
        move(day + jumps[key]);
      } else if (key === 'PageUp' || key === 'PageDown') {
        e.preventDefault();
        const offset = (key === 'PageUp' ? -1 : 1) * (e.shiftKey ? 12 : 1);
        move(dayIn(monthOf(day) + offset, day));
      } else if (e.repeat && (key === 'Enter' || key === ' ')) e.preventDefault();
    }
  });
  function outside(e) {
    if (!panel.hidden && !e.composedPath().includes(root) && !options.controls?.contains(e.target)) dismiss();
  }
  // 行内面板收起会改变后续控件的位置。等点击目标确定后再收起，避免吞掉这次点击。
  let pressing = false;
  on(document, 'pointerdown', () => { pressing = true; }, true);
  on(document, 'pointerup', () => { pressing = false; }, true);
  on(document, 'pointercancel', () => { pressing = false; }, true);
  on(document, 'click', outside, true);
  on(document, 'focusin', e => { if (!pressing) outside(e); }, true);
  write(value);
  resize(root.getBoundingClientRect().width);
  const observer = new ResizeObserver(([entry]) => resize(entry.contentRect.width));
  observer.observe(root);
  if (options.open) open();
  return {
    open, dismiss, getValue, set, setTempo,
    destroy() {
      if (signal.aborted) return;
      scope.abort();
      observer.disconnect();
      dismiss();
      for (const view of views) view.month.remove();
      report();
      status.textContent = '';
    }
  };
}
/* @end */

function mountDemo(root, params) {
  const stage = root.querySelector('.drp-stage');
  const slot = stage.querySelector('.drp-slot');
  const el = slot.querySelector('.drp');
  const template = el.cloneNode(true);
  const result = stage.querySelector('.drp-result');
  const tempo = stage.querySelector('[data-tempo]');
  const media = matchMedia('(prefers-reduced-motion: reduce)');
  const scope = new AbortController();
  const { signal } = scope;
  const initial = ['2026-12-29', '2026-12-31'];
  const live = mountDateRangePicker(el, {
    value: initial, open: true, controls: slot,
    onChange() { result.textContent = ''; },
    onQuery(days) { result.textContent = '查询范围　' + days.join(' 至 '); },
    onReset() { result.textContent = ''; }
  });
  stage.querySelector('.drp-tools').hidden = params.has('embed');
  let slow, preview, timers = [];
  function stop() {
    timers.forEach(clearTimeout);
    timers = [];
    if (preview) {
      preview.ui.destroy();
      preview.node.remove();
      slot.removeAttribute('data-playing');
      preview = null;
    }
  }
  function setTempo(next) {
    stop();
    slow = !!next;
    live.setTempo(slow);
    tempo.setAttribute('aria-pressed', String(slow));
    tempo.textContent = slow ? '演示节奏' : '实用节奏';
  }
  function replay() {
    stop();
    if (media.matches || signal.aborted) return;
    live.open();
    const node = template.cloneNode(true);
    node.inert = true;
    node.classList.add('drp-preview');
    slot.append(node);
    const ui = mountDateRangePicker(node, { open: true, value: initial, show: slow });
    preview = { node, ui };
    slot.setAttribute('data-playing', '');
    const cell = date => node.querySelector('[data-date="' + date + '"]');
    const start = cell('2026-11-27') ? '2026-11-27' : '2026-12-04';
    function after(ms, fn) { timers.push(setTimeout(fn, ms * (slow ? 1.7 : 1))); }
    after(320, () => cell(start)?.click());
    ['2026-12-06', '2026-12-09', '2026-12-12'].forEach((date, i) => {
      after(650 + i*180, () => cell(date)?.dispatchEvent(new PointerEvent('pointerover', { bubbles: true })));
    });
    after(1280, () => cell('2026-12-12')?.click());
    after(2120, stop);
  }
  for (const event of ['pointerdown','keydown','input','focusin']) slot.addEventListener(event, stop, { capture: true, signal });
  media.addEventListener('change', stop, { signal });
  tempo.addEventListener('click', () => setTempo(!slow), { signal });
  stage.querySelector('[data-replay]').addEventListener('click', replay, { signal });
  setTempo(params.has('show'));
  if (params.has('replay')) replay();
  return {
    replay, setTempo,
    dismiss() { stop(); live.dismiss(); },
    destroy() { stop(); scope.abort(); live.destroy(); }
  };
}

{
  const demo = mountDemo(document, new URLSearchParams(location.search));
  if (parent !== window) {
    addEventListener('message', e => {
      if (e.source !== parent || !e.data || typeof e.data !== 'object') return;
      if (e.data.motion === 'replay') demo.replay?.();
      else if (e.data.motion === 'tempo') demo.setTempo?.(!!e.data.show);
      else if (e.data.motion === 'dismiss') demo.dismiss?.();
    });
    addEventListener('pointerdown', () => parent.postMessage({ motion: 'focus' }, '*'), true);
    addEventListener('keydown', e => {
      if (e.key === 'Escape' && !e.defaultPrevented && !e.isComposing) parent.postMessage({ motion: 'escape' }, '*');
    });
    parent.postMessage({ motion: 'ready' }, '*');
  }
}
