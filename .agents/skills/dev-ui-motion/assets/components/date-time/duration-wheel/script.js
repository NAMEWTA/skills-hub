/* @part duration-wheel */
function mountDurationWheel(node, options = {}) {
  const scope = new AbortController();
  const media = matchMedia('(prefers-reduced-motion: reduce)');
  const on = (el, type, fn) => el.addEventListener(type, fn, { signal: scope.signal });
  const ring = node.querySelector('.dw-ring circle:last-child');
  const presets = node.querySelector('.dw-presets');
  const steps = node.querySelectorAll('[data-step]');
  const max = 23*60 + 59;
  const clamp = n => Math.max(0, Math.min(max, Math.round(n)));
  const span = () => document.createElement('span');
  const fields = [...node.querySelectorAll('.dw-field')].map((el, i) => {
    const reel = el.querySelector('.dw-reel');
    reel.replaceChildren(...Array.from({ length: 5 }, span));
    return {
      el, reel, input: el.querySelector('input'), number: el.querySelector('.dw-number'),
      step: i ? 5 : 60, limit: i ? 59 : 23, unit: i ? '分钟' : '小时',
      read: n => i ? n % 60 : Math.floor(n / 60),
      format: n => String(n).padStart(i ? 2 : 1, '0')
    };
  });
  let value = 0, drag, snap, slow, buffer = '';
  function setTempo(show) {
    slow = !!show;
    node.style.setProperty('--dw-time', slow ? '390ms' : '240ms');
  }
  function progress(total) {
    const minutes = total % 60 || (total ? 60 : 0);
    ring.style.strokeDashoffset = 60 - minutes;
  }
  function renderDigits(field, text, direction) {
    const box = field.number;
    field.el.toggleAttribute('data-wide', text.length > 1);
    while (box.children.length > text.length) box.firstElementChild.remove();
    while (box.children.length < text.length) box.prepend(span());
    [...box.children].forEach((slot, i) => {
      const old = slot.lastElementChild;
      if (old?.textContent === text[i]) return;
      const digit = span();
      digit.textContent = text[i];
      slot.getAnimations({ subtree: true }).forEach(a => a.cancel());
      slot.replaceChildren(digit);
      if (!old || !direction || media.matches) return;
      slot.prepend(old);
      const timing = { duration: slow ? 390 : 240, easing: 'cubic-bezier(.18,.77,.25,1)' };
      const offset = sign => ({ transform: 'translateY(' + (sign * direction * 115) + '%)', opacity: 0 });
      const center = { transform: 'translateY(0)', opacity: 1 };
      old.animate([center, offset(-1)], timing).onfinish = () => old.remove();
      digit.animate([offset(1), center], timing);
    });
  }
  function paint(total, direction = 0) {
    for (const f of fields) {
      const n = f.read(total), text = f.format(n);
      renderDigits(f, text, direction);
      f.input.value = text;
      f.input.setAttribute('aria-valuemin', '0');
      f.input.setAttribute('aria-valuemax', f.limit);
      f.input.setAttribute('aria-valuenow', n);
      f.input.setAttribute('aria-valuetext', n + ' ' + f.unit);
    }
    progress(total);
    for (const el of presets.children) el.setAttribute('aria-pressed', String(+el.dataset.value === total));
    for (const el of steps) el.disabled = clamp(total + Number(el.dataset.step)) === total;
  }
  function commit(next, notify = true, roll = true) {
    const before = value;
    value = clamp(next);
    paint(value, roll ? Math.sign(value - before) : 0);
    if (notify && value !== before) options.onChange?.(value);
  }

  // 两个单位共用一个分钟值。窗口内只移动数字，单位和命中区固定。
  function project(track, delta) {
    const { field, start } = track;
    const minStep = Math.floor(-start/field.step);
    const maxStep = Math.ceil((max - start)/field.step);
    const pos = Math.min(maxStep, Math.max(minStep, delta));
    const nearest = Math.round(pos);
    const target = clamp(start + nearest * field.step);
    const fraction = media.matches ? 0 : pos - nearest;
    track.position = pos;
    track.nearest = nearest;
    [...field.reel.children].forEach((el,i) => {
      const step = nearest + i - 2;
      const total = clamp(start + step * field.step);
      const dist = i - 2 - fraction;
      const text = step < minStep || step > maxStep ? '' : field.format(field.read(total));
      if (el.textContent !== text) el.textContent = text;
      el.style.transform = 'translateY(' + dist*100 + '%) scale(' + Math.max(.8, 1 - .08*Math.abs(dist)) + ')';
      el.style.opacity = Math.max(0, 1 - .48*Math.abs(dist));
    });
    if (target !== track.target) {
      track.target = target;
      paint(target);
    }
  }
  function close() {
    cancelAnimationFrame(snap);
    snap = 0;
    node.removeAttribute('data-drag');
    presets.inert = false;
    fields.forEach(f => f.el.removeAttribute('data-rolling'));
  }
  function release(track) {
    drag = null;
    const el = track.field.input;
    if (el.hasPointerCapture(track.id)) el.releasePointerCapture(track.id);
  }
  function cancel() {
    if (drag) release(drag);
    close();
    paint(value);
  }
  function end(e) {
    if (!drag || drag.id !== e.pointerId) return;
    const track = drag;
    release(track);
    if (!track.active) {
      if (e.isTrusted) track.field.input.focus({ preventScroll: true });
      return;
    }
    const { position, nearest, target } = track;
    const time = performance.now();
    const duration = slow ? 270 : 155;
    function settle(now) {
      const t = media.matches ? 1 : Math.max(0, Math.min(1, (now - time)/duration));
      project(track, nearest + (position-nearest) * (1-t)**3);
      if (t < 1) snap = requestAnimationFrame(settle);
      else close();
    }
    settle(time);
    commit(target, true, false);
  }
  function begin(field, e) {
    if (e.button !== 0 || !e.isPrimary || drag) return;
    e.preventDefault();
    close();
    buffer = '';
    const el = field.input;
    if (e.isTrusted) el.setPointerCapture(e.pointerId);
    node.dataset.active = field.el.dataset.unit;
    drag = { field, id: e.pointerId, y: e.clientY, start: value, pitch: node.clientWidth / 14 };
  }
  function move(e) {
    if (!drag || e.pointerId !== drag.id) return;
    const dy = drag.y - e.clientY;
    if (!drag.active) {
      if (Math.abs(dy) < 4) return;
      drag.active = true;
      node.dataset.drag = drag.field.el.dataset.unit;
      drag.field.el.setAttribute('data-rolling', '');
      presets.inert = true;
      if (e.isTrusted) drag.field.input.focus({ preventScroll: true });
    }
    project(drag, dy / drag.pitch);
  }

  function type(field, raw) {
    if (drag || snap) cancel();
    const digits = raw.normalize('NFKC').replace(/\D/g, '');
    if (!digits) { paint(value); return; }
    let next = (buffer + digits).slice(-2);
    if (+next > field.limit) next = next.at(-1);
    const complete = next.length === 2 || Number(next + '0') > field.limit;
    buffer = complete ? '' : next;
    const minutes = field === fields[0] ? +next * 60 + value % 60 : value - value % 60 + Number(next);
    commit(minutes);
    if (complete && field === fields[0]) fields[1].input.focus({ preventScroll: true });
  }
  function key(field, e) {
    if (e.isComposing || e.ctrlKey || e.metaKey || e.altKey) return;
    const index = fields.indexOf(field);
    if (e.key === 'Escape' && (drag || snap || buffer)) {
      e.preventDefault();
      buffer = '';
      cancel();
      return;
    }
    if (e.key === 'Tab') {
      if (drag) cancel();
      return;
    }
    const choices = {
      ArrowUp: value + field.step, ArrowDown: value - field.step,
      Home: value - field.read(value) * (index ? 1 : 60),
      End: value + (field.limit - field.read(value)) * (index ? 1 : 60)
    };
    if (Object.hasOwn(choices, e.key)) {
      e.preventDefault();
      buffer = '';
      cancel();
      commit(choices[e.key]);
    } else if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      e.preventDefault();
      cancel();
      fields[e.key === 'ArrowRight' ? 1 : 0].input.focus();
    } else if (e.key === 'Enter') {
      e.preventDefault();
      cancel();
      field.input.blur();
    }
  }
  for (const field of fields) {
    const el = field.input;
    on(el, 'pointerdown', e => begin(field, e));
    on(el, 'pointermove', move);
    on(el, 'pointerup', end);
    for (const event of ['lostpointercapture', 'pointercancel']) {
      on(el, event, e => { if (drag?.id === e.pointerId) cancel(); });
    }
    on(el, 'focus', () => {
      node.dataset.active = field.el.dataset.unit;
      buffer = '';
    });
    on(el, 'blur', () => { buffer = ''; });
    on(el, 'keydown', e => key(field, e));
    on(el, 'input', e => {
      if (e.isComposing) return;
      if (e.inputType?.startsWith('delete')) {
        buffer = '';
        if (drag || snap) cancel();
        commit(value - field.read(value) * (field === fields[0] ? 60 : 1));
      } else type(field, e.data ?? el.value);
    });
    on(el, 'compositionend', () => type(field, el.value));
    on(el, 'wheel', e => {
      if (document.activeElement !== el || e.ctrlKey || !e.deltaY) return;
      e.preventDefault();
      cancel();
      buffer = '';
      commit(value - Math.sign(e.deltaY) * field.step);
    });
  }
  for (const el of [...steps, ...presets.children]) {
    on(el, 'click', () => {
      cancel();
      commit(el.hasAttribute('data-step') ? value + Number(el.dataset.step) : Number(el.dataset.value));
    });
  }
  on(window, 'blur', () => { if (drag) cancel(); });
  on(media, 'change', () => {
    if (!media.matches) return;
    cancel();
    node.getAnimations({ subtree: true }).forEach(a => a.finish());
  });
  function set(minutes) {
    if (scope.signal.aborted || !Number.isFinite(minutes)) return;
    buffer = '';
    if (drag || snap) cancel();
    commit(minutes, false, false);
  }
  node.removeAttribute('data-static');
  setTempo(options.show);
  set(options.value ?? 90);
  const focused = fields.find(f => f.input === document.activeElement);
  if (focused) node.dataset.active = focused.el.dataset.unit;
  return {
    set, setTempo,
    destroy() {
      scope.abort();
      node.setAttribute('data-static', '');
      cancel();
      node.getAnimations({ subtree: true }).forEach(a => a.cancel());
      for (const f of fields) {
        f.number.replaceChildren();
        f.reel.replaceChildren();
      }
      node.removeAttribute('data-active');
    }
  };
}
/* @end */

function mountDemo(root, params) {
  const node = root.querySelector('.dw');
  const ui = mountDurationWheel(node);
  const tools = root.querySelector('.dw-tools');
  const tempo = tools.querySelector('[data-tempo]');
  const scope = new AbortController();
  const { signal } = scope;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let slow = params.has('show'), alarms = [];
  tools.hidden = params.has('embed');
  function stop() {
    alarms.forEach(clearTimeout);
    alarms = [];
  }
  function setTempo(show) {
    slow = !!show;
    ui.setTempo(slow);
    tempo.textContent = slow ? '演示节奏' : '实用节奏';
    tempo.setAttribute('aria-pressed', String(slow));
  }
  for (const name of ['pointerdown', 'keydown', 'input', 'click', 'wheel']) {
    node.addEventListener(name, event => { if (event.isTrusted) stop(); }, { capture: true, signal });
  }
  motion.addEventListener('change', stop, { signal });
  tools.querySelector('[data-replay]').addEventListener('click', replay, { signal });
  tempo.addEventListener('click', () => setTempo(!slow), { signal });
  const fields = node.querySelectorAll('input');
  let running = false, raf;
  function takeOver() {
    if (!running) return;
    running = false;
    cancelAnimationFrame(raf);
    for (const el of fields) el.dispatchEvent(new PointerEvent('pointercancel', { pointerId: 900 }));
  }
  for (const event of ['keydown', 'pointerdown', 'wheel']) {
    node.addEventListener(event, e => { if (e.isTrusted) takeOver(); }, { capture: true, signal });
  }
  motion.addEventListener('change', takeOver, { signal });
  function replay() {
    stop();
    takeOver();
    ui.set(90);
    if (motion.matches) { ui.set(45); return; }
    const pace = slow ? 1.5 : 1;
    const later = (ms, task) => alarms.push(setTimeout(task, ms * pace));
    function roll(input, stops) {
      running = true;
      const start = performance.now();
      const send = (name, n) => input.dispatchEvent(new PointerEvent(name, {
        pointerId: 900, isPrimary: true, clientY: 240 - n * node.clientWidth / 14
      }));
      send('pointerdown', 0);
      function step(now) {
        const ms = (now - start) / pace;
        const i = stops.findIndex(([at]) => at > ms);
        if (i < 0) {
          send('pointermove', stops.at(-1)[1]);
          send('pointerup', stops.at(-1)[1]);
          running = false;
          return;
        }
        const [a, from] = stops[Math.max(0, i-1)], [b, to] = stops[i];
        const t = a === b ? 0 : (ms-a)/(b-a);
        send('pointermove', from + (to-from) * (1-Math.cos(Math.PI*t))/2);
        raf = requestAnimationFrame(step);
      }
      step(start);
    }
    later(370, () => roll(fields[1], [[0,0],[500,2],[930,2],[1190,2.46],[1890,-4.65],[2170,-4.7]]));
    const click = selector => node.querySelector(selector).click();
    [-5,-5,-5,5,5,5].forEach((step,i) => later(2980+i*325, () => click('[data-step="'+step+'"]')));
    [15,30,60,45].forEach((mins,i) => later(5100+i*395, () => click('[data-value="'+mins+'"]')));
    later(6850, () => roll(fields[0], [[0,0],[610,2.65],[915,2.85]]));
    later(8350, () => ui.set(252));
    [120,60,45].forEach((mins,i) => later(9280+i*470, () => click('[data-value="'+mins+'"]')));
  }
  setTempo(slow);
  if (params.has('replay')) replay();
  return {
    replay, setTempo,
    destroy() { scope.abort(); stop(); takeOver(); ui.destroy(); }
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
