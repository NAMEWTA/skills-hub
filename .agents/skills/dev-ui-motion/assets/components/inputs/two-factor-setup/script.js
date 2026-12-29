/* @part two-factor-setup */
function mountTwoFactorSetup(node, options = {}) {
  const find = selector => node.querySelector(selector);
  const input = find('input'), button = find('button'), code = find('.tfa-code');
  const row = find('.tfa-row'), cells = [...row.children];
  const corners = find('.tfa-corners'), result = find('.tfa-result');
  const scope = new AbortController();
  const media = matchMedia('(prefers-reduced-motion: reduce)');
  const on = (el, type, listener) => el.addEventListener(type, listener, { signal: scope.signal });
  const digits = text => text.normalize('NFKC').replace(/\D/g, '').slice(0, 6);
  const hint = options.hint ?? '请打开身份验证器应用';
  let phase, request, frame, previous = '', slow, alarms = [];
  const factor = () => slow ? 1.5 : 1;
  function setTempo(show) {
    slow = !!show;
    node.style.setProperty('--tfa-time', 180 * factor() + 'ms');
  }
  function after(ms, action) {
    alarms.push(setTimeout(action, ms * factor()));
  }
  function interrupt() {
    alarms.forEach(clearTimeout);
    alarms = [];
    node.removeAttribute('data-sweep');
    cancelAnimationFrame(frame);
  }
  function animate(el, frames, duration, delay = 0) {
    if (!media.matches && !node.hasAttribute('data-instant')) el.animate(frames, {
      duration: duration * factor(), delay: delay * factor(), fill: 'backwards', easing: 'ease-out'
    });
  }
  function label(el, value) {
    if (el.textContent === value) return;
    el.textContent = value;
    animate(el, [{ opacity: 0, filter: 'blur(5px)' }, { opacity: 1, filter: 'blur(0)' }], 220);
  }
  function state(next, message) {
    phase = node.dataset.phase = next;
    const active = ['enabled', 'disabling', 'kept'].includes(next);
    const scan = next === 'scan';
    const moveFocus = document.activeElement === input && (active || scan);
    code.setAttribute('aria-hidden', String(!scan));
    input.disabled = scan || active;
    input.readOnly = next === 'checking';
    input.setAttribute('aria-invalid', String(next === 'invalid'));
    node.setAttribute('aria-busy', String(next === 'checking' || next === 'disabling'));
    button.setAttribute('aria-disabled', String(next === 'disabling' || (active && !options.turnOff)));
    label(find('h2'), scan ? '扫码开启双重验证' : active ? '账户已受保护' : '输入 6 位验证码');
    label(find('p'), message ?? (scan ? options.scanHint ?? hint : active ? '每次登录时使用新的验证码' : hint));
    label(find('button span'), scan ? '我已扫码' : active ? next === 'disabling' ? '正在关闭…' : '关闭双重验证' : '返回');
    if (moveFocus) button.focus({ preventScroll: true });
  }

  // 同一坐标系内插值中心、半宽、半高、圆角、两条臂长和码图缩放。
  const scanBox = [152, 95, 95, 25, 40, 40, 1];
  const lineBox = [152, 157, 29, 16, 24, 23, 0];
  const closedBox = [152, 150.6, 20.6, 11, 151, 21, 0];
  const cellBox = (start, end = start) => [22 + 26 * (start + end), 26 + 26 * (end - start), 25, 14, 17, 17, 0];
  let shape = scanBox;
  function draw(box) {
    shape = box;
    const [x, w, h, r, arm, leg, zoom] = box;
    for (const [i, path] of [...corners.children].entries()) {
      const sx = i % 2 ? -1 : 1, sy = i < 2 ? 1 : -1;
      const a = x - sx * w, b = -sy * h;
      path.setAttribute('d', 'M' + (a + sx*arm) + ' ' + b + 'H' + (a + sx*r) +
        'A' + r + ' ' + r + ' 0 0 ' + (sx === sy ? 0 : 1) + ' ' + a + ' ' + (b + sy*r) + 'V' + (b + sy*leg));
    }
    code.style.transform = 'translateX(' + (x - 152) * 100 / 160 + '%) scale(' + zoom + ')';
    code.style.opacity = Math.min(1, Math.max(0, (zoom - .22) * 3.3));
  }
  function move(target, duration, tick) {
    cancelAnimationFrame(frame);
    const start = performance.now(), origin = shape;
    const ms = duration * factor();
    function step(now) {
      const t = !ms || media.matches ? 1 : Math.min(1, Math.max(0, (now - start) / ms));
      const progress = 1 - (1 + 8*t) * Math.exp(-8*t);
      draw(t === 1 ? target : target.map((v, i) => origin[i] + (v - origin[i]) * progress));
      tick?.(t);
      if (t < 1) frame = requestAnimationFrame(step);
    }
    step(start);
  }
  function showCells(show) {
    for (const el of cells) el.toggleAttribute('data-visible', show);
  }
  function compact(next, instant = false) {
    if (node.hasAttribute('data-compact') === next) return;
    const well = find('.tfa-well');
    const height = getComputedStyle(well).height;
    node.toggleAttribute('data-compact', next);
    well.getAnimations().forEach(a => a.cancel());
    if (!instant && !media.matches) well.animate([{ height }, { height: getComputedStyle(well).height }],
      { duration: 470 * factor(), easing: 'cubic-bezier(.23,.75,.2,1)' });
  }
  function selection() {
    if (phase !== 'entry') return;
    const first = Math.min(5, input.selectionStart), last = Math.max(first, input.selectionEnd - 1);
    cells.forEach((el, i) => el.toggleAttribute('data-selected', i >= input.selectionStart && i < input.selectionEnd));
    move(cellBox(first, last), 280);
  }
  function clear() {
    input.value = previous = '';
    for (const el of cells) {
      el.textContent = '';
      el.removeAttribute('data-selected');
      el.removeAttribute('data-error');
      el.getAnimations().forEach(a => a.cancel());
    }
  }
  function scan(instant = false) {
    request?.abort();
    interrupt();
    clear();
    showCells(false);
    const fromResult = result.style.visibility === 'visible';
    state('scan');
    function expand() {
      result.style.visibility = 'hidden';
      compact(false, instant);
      move(scanBox, instant ? 0 : 490);
    }
    if (fromResult && !instant && !media.matches) {
      find('.tfa-result i').style.clipPath = 'inset(0% round 11px)';
      animate(find('.tfa-result i'), [{ clipPath: 'inset(50% round 11px)' }, { clipPath: 'inset(0% round 11px)' }], 125);
      after(120, expand);
    } else expand();
  }
  function enter(focus) {
    interrupt();
    state('entry');
    result.style.visibility = 'hidden';
    if (focus) input.focus({ preventScroll: true });
    if (media.matches) return ready();
    node.setAttribute('data-sweep', '');
    move([152, 86, 86, 23, 36, 36, 1], 170);
    after(225, () => {
      node.removeAttribute('data-sweep');
      compact(true);
      move(cellBox(0), 510, () => {
        cells.forEach((el, i) => {
          if (i === 0 ? shape[6] < .22 : i * 52 + 4 > shape[0] + shape[1]) el.setAttribute('data-visible', '');
        });
      });
    });
  }
  function ready() {
    interrupt();
    compact(true);
    showCells(true);
    if (phase === 'invalid') {
      for (const el of [row, corners, ...cells]) el.getAnimations().forEach(a => a.cancel());
    }
    for (const el of cells) el.removeAttribute('data-error');
    state('entry');
    selection();
  }
  function invalid() {
    interrupt();
    state('invalid', '验证码有误，请重新输入');
    input.value = previous = '';
    if (media.matches) {
      clear();
      draw(cellBox(0));
      return;
    }
    cells.forEach(el => el.setAttribute('data-error', ''));
    move([152, 155, 25, 14, 19, 19, 0], 180);
    for (const el of [row, corners]) {
      animate(el, [0,-7,5,-4,2,0].map(x => ({ transform: 'translateX(' + x + 'px)' })), 270);
    }
    cells.forEach((el, i) => after(575 + (5-i)*50, () => {
      el.removeAttribute('data-error');
      animate(el, [{ opacity: 1 }, { opacity: 0, transform: 'translateY(6px)', filter: 'blur(3px)' }], 85);
      after(80, () => { el.textContent = ''; });
    }));
    after(575, () => move(cellBox(0), 470));
    after(1020, () => state('retry', '请重新输入验证码'));
  }
  function success(instant = false) {
    interrupt();
    state('enabled');
    compact(true, instant);
    input.value = previous = '';
    const finish = () => {
      showCells(false);
      clear();
      result.style.visibility = 'visible';
      find('.tfa-result i').style.clipPath = 'inset(50% round 11px)';
    };
    if (instant || media.matches) {
      draw(closedBox);
      finish();
      return;
    }
    move(closedBox, 310);
    after(100, () => showCells(false));
    after(210, () => {
      finish();
      animate(find('.tfa-result i'), [{ clipPath: 'inset(0% round 11px)' }, { clipPath: 'inset(50% round 11px)' }], 215);
      animate(find('.tfa-result span'), [{ opacity: 0, filter: 'blur(3px)' }, { opacity: 1, filter: 'blur(0)' }], 210, 225);
      [...result.querySelectorAll('path')].forEach((el, i) => animate(el, [{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], 180, 205+i*105));
    });
  }
  async function submit(disable = false) {
    if (phase === 'checking' || phase === 'disabling') return;
    interrupt();
    const controller = request = new AbortController();
    const { signal } = controller;
    if (disable) state('disabling');
    else {
      state('checking');
      move(lineBox, 325);
      after(620, () => label(find('p'), '正在验证…'));
    }
    try {
      const ok = await (disable ? options.turnOff({ signal }) : options.verify(input.value, { signal }));
      if (signal.aborted) return;
      request = null;
      if (disable) {
        if (ok === true) scan();
        else state('kept', '未能关闭，请重试');
      } else if (ok === true) success();
      else invalid();
    } catch {
      if (signal.aborted) return;
      request = null;
      interrupt();
      if (disable) state('kept', '未能关闭，请重试');
      else {
        state('retry', '验证未完成，按回车重试或修改验证码');
        if (document.activeElement === input) input.select();
        draw(lineBox);
      }
    }
  }
  function read() {
    if (input.disabled || input.readOnly) return;
    const pos = digits(input.value.slice(0, input.selectionStart)).length;
    const next = digits(input.value);
    if (next !== input.value) {
      input.value = next;
      input.setSelectionRange(pos, pos);
    }
    if (next === previous) return;
    ready();
    cells.forEach((el, i) => {
      const value = next[i] ?? '';
      if (el.textContent === value) return;
      el.textContent = value;
      if (value) animate(el, [{ transform: 'translateY(-5px)', opacity: .15, filter: 'blur(3px)' },
        { transform: 'translateY(0)', opacity: 1, filter: 'blur(0)' }], 130);
    });
    previous = next;
    if (next.length === 6) submit();
  }
  on(button, 'click', event => {
    if (button.getAttribute('aria-disabled') === 'true') return;
    if (phase === 'scan') enter(event.isTrusted);
    else if (phase === 'enabled' || phase === 'kept') submit(true);
    else scan();
  });
  on(node, 'keydown', e => {
    if (e.isComposing || input.disabled) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      scan();
    } else if (e.key === 'Enter' && e.target === input) {
      e.preventDefault();
      if (input.value.length === 6) submit();
    }
  });
  on(input, 'input', e => { if (!e.isComposing) read(); });
  on(input, 'compositionend', read);
  on(input, 'paste', e => {
    if (input.readOnly) return;
    const value = digits(e.clipboardData.getData('text'));
    if (value.length === 6) {
      e.preventDefault();
      input.value = value;
      read();
    }
  });
  on(input, 'click', e => {
    if (input.readOnly || !e.detail || input.selectionStart !== input.selectionEnd) return;
    const bounds = input.getBoundingClientRect();
    const i = Math.max(0, Math.min(input.value.length, Math.floor((e.clientX-bounds.left)/bounds.width*6)));
    input.setSelectionRange(i, Math.min(i+1, input.value.length));
  });
  on(input, 'selectionchange', () => {
    if (node.hasAttribute('data-compact') && !shape[6]) selection();
  });
  on(media, 'change', () => {
    if (!media.matches) return;
    interrupt();
    node.getAnimations({ subtree: true }).forEach(a => a.cancel());
    if (phase === 'scan') scan(true);
    else if (input.disabled) {
      const saved = phase, note = find('p').textContent;
      success(true);
      state(saved, note);
    } else {
      node.setAttribute('data-compact', '');
      showCells(true);
      if (phase === 'invalid') clear();
      if (phase === 'entry') selection();
      else draw(input.value.length === 6 ? lineBox : cellBox(0));
    }
  });
  function initialize(enabled = false) {
    if (scope.signal.aborted) return;
    node.setAttribute('data-instant', '');
    node.getAnimations({ subtree: true }).forEach(a => a.cancel());
    if (enabled) success(true);
    else scan(true);
    // 确立初态，避免首帧从透明按钮或上次预览的颜色过渡。
    void node.offsetWidth;
    node.removeAttribute('data-instant');
  }
  setTempo(options.show);
  initialize(options.enabled);
  return {
    setTempo,
    reset() { initialize(); },
    destroy() {
      scope.abort();
      request?.abort();
      interrupt();
      node.setAttribute('data-instant', '');
      clear();
      input.disabled = true;
      node.getAnimations({ subtree: true }).forEach(a => a.cancel());
    }
  };
}
/* @end */

function mountDemo(root, params) {
  const node = root.querySelector('.tfa'), input = node.querySelector('input');
  const qr = node.querySelector('.tfa-code');
  qr.setAttribute('aria-label', '二维码示意图，无需扫描');
  // 固定点阵只作示意，不编码账户或密钥。
  const tiles = [];
  for (let y = 0; y < 25; y++) for (let x = 0; x < 25; x++) {
    if ((x < 8 && (y < 8 || y > 16)) || (x > 16 && y < 8) || (x >= 15 && x <= 21 && y >= 15 && y <= 21)) continue;
    const sample = Math.sin(x*12.9898+y*78.233)*43758.54;
    if (sample - Math.floor(sample) > .49) tiles.push('<rect x="'+x+'" y="'+y+'" width=".86" height=".86" rx=".22"/>');
  }
  for (const [x,y,size] of [[0,0,7],[18,0,7],[0,18,7],[16,16,5]]) {
    tiles.push('<g transform="translate('+x+' '+y+')"><rect width="'+size+'" height="'+size+'" rx="2"/>' +
      '<rect x="1" y="1" width="'+(size-2)+'" height="'+(size-2)+'" rx="1.15" fill="white"/>' +
      '<rect x="2" y="2" width="'+(size-4)+'" height="'+(size-4)+'" rx=".68"/></g>');
  }
  qr.innerHTML = '<svg viewBox="0 0 25 25" fill="currentColor">' + tiles.join('') + '</svg>';
  const ui = mountTwoFactorSetup(node, {
    scanHint: '演示图案，无需实际扫码', hint: '请输入演示码 482917',
    verify(value, { signal }) {
      return new Promise(resolve => {
        const timer = setTimeout(() => resolve(value === '482917'), slow ? 555 : 370);
        signal.addEventListener('abort', () => { clearTimeout(timer); resolve(false); }, { once: true });
      });
    },
    turnOff: () => true
  });
  const tools = root.querySelector('.tfa-tools');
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
  function replay() {
    stop();
    ui.reset();
    const press = () => node.querySelector('button').click();
    function type(value) {
      input.value = value;
      input.dispatchEvent(new Event('input'));
    }
    if (motion.matches) { press(); type('482917'); return; }
    const later = (ms, task) => alarms.push(setTimeout(task, ms * (slow ? 1.5 : 1)));
    for (const ms of [650, 7420, 8800]) later(ms, press);
    for (const [start, value] of [[1530,'482971'], [4180,'482917'], [9630,'482917']]) {
      [0,200,370,780,920,1110].forEach((offset,i) => later(start+offset, () => type(value.slice(0, i+1))));
    }
  }
  setTempo(slow);
  if (params.has('replay')) replay();
  return {
    replay, setTempo,
    destroy() { scope.abort(); stop(); ui.destroy(); }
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
