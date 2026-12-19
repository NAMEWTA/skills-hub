// 由组件独立页生成，请勿手改
(() => {
/* @part rolling-digits */
// 传入已格式化字符串和整项变化方向，冒号、小数点与未变的位保持静止。
function rollDigits(root, text, direction = 1, ms = 220) {
  text = String(text);
  const canRoll = direction && ms > 0 && !matchMedia('(prefers-reduced-motion: reduce)').matches;
  const cells = [...root.children];
  if (cells.length !== text.length) {
    root.replaceChildren(...Array.from(text, value => {
      const cell = document.createElement('span');
      cell.textContent = value;
      return cell;
    }));
    return;
  }
  cells.forEach((cell, i) => {
    const previous = cell.firstChild.nodeValue;
    if (previous === text[i]) return;
    const carry = cell.getBoundingClientRect().top - root.getBoundingClientRect().top;
    cell.getAnimations().forEach(animation => animation.cancel());
    cell.textContent = text[i];
    if (!canRoll || !/^[0-9]$/.test(text[i])) return;
    const old = document.createElement('i');
    old.setAttribute('aria-hidden', 'true');
    old.textContent = previous;
    const distance = Math.sign(direction) * cell.offsetHeight;
    old.style.transform = 'translateY(' + -distance + 'px)';
    cell.append(old);
    const start = Math.sign(distance) * Math.min(Math.abs(distance), Math.max(0, Math.abs(distance) + Math.sign(distance) * carry));
    const motion = cell.animate([{ transform: 'translateY(' + start + 'px)' }, { transform: 'translateY(0)' }],
      { duration: ms, easing: 'cubic-bezier(.22,.65,.22,1)' });
    motion.onfinish = () => old.remove();
  });
}
/* @end */

/* @part linked-values */
function wakeTime(minutes) {
  const hour = Math.floor(minutes / 60);
  return (hour % 12 || 12) + ':' + String(minutes % 60).padStart(2, '0') + (hour < 12 ? ' AM' : ' PM');
}
function linkWakeValues(root, minutes, enabled) {
  for (const label of root.querySelectorAll('[data-offset]')) {
    const display = enabled ? wakeTime(minutes - Number(label.dataset.offset)) :
      label.closest('.wake-early') ? 'Paused' : 'Off';
    if (label.textContent !== display) label.textContent = display;
  }
}
/* @end */

/* @part arc-slider */
// 使用线性的小时刻度。曲线高度由横坐标决定，避免沿弧长移动导致中点附近的时间偏移。
function mountArc(arc, onValue) {
  const input = arc.querySelector('input');
  const svg = arc.querySelector('svg');
  const min = +input.min, max = +input.max, step = +input.step;
  const uid = 'dawn-' + Math.random().toString(36).slice(2);
  const curve = t => 148 - 88 * Math.sin(Math.PI * t);
  const line = (x, y, length, opacity) => `<path d="M${x} ${y}v${length}" stroke="#fff" opacity="${opacity}"/>`;
  const ticks = Array.from({length: 97}, (_, i) => {
    const t = i/96, x = 16 + 568*t, height = i%24 ? (i%6 ? 5 : 10) : 18;
    const label = i%24 ? '' : `<text x="${x}" y="197" fill="#bcbec0" font-size="15" text-anchor="middle">${String((min+t*(max-min))/60).padStart(2,'0')}</text>`;
    return line(x,165,-height,i%24 ? .25 : .72) + label;
  }).join('');
  const d = Array.from({length: 161}, (_,i) => (i ? 'L' : 'M') + (16+568*i/160) + ' ' + curve(i/160)).join('');
  const rays = Array.from({length: 241}, (_,i) =>
    line(16+568*i/240, curve(i/240), (i%10 === 0 ? 22 : 12) * (.32+.68*Math.sin(Math.PI*i/240)), i%10 ? .15 : .33)).join('');
  svg.innerHTML = `<defs><linearGradient id="${uid}">
    <stop stop-color="#bc83fb" stop-opacity=".18"/><stop offset=".16" stop-color="#ef9ac1"/>
    <stop offset=".43" stop-color="#ffddbb"/><stop offset=".55" stop-color="#fff9d9"/>
    <stop offset=".82" stop-color="#d9a0ff"/><stop offset="1" stop-color="#aa81ff" stop-opacity=".15"/>
    </linearGradient></defs>${ticks}
    <g>${rays}
      <path d="${d}" stroke="url(#${uid})" stroke-width="6" style="filter:blur(6px)"/>
      <path d="${d}" stroke="url(#${uid})" stroke-width="2"/>
    </g>`;
  const track = svg.querySelector('g');
  let pointer = null, current = +input.value;
  const events = new AbortController();
  function draw(raw, lift = 1) {
    const t = Math.min(1, Math.max(0, (raw-min)/(max-min)));
    const value = Math.round(t*(max-min)/step)*step + min;
    const x = 16+568*t, y = 148 + (curve(t)-148)*lift;
    arc.style.setProperty('--slope', (-26 * Math.cos(Math.PI*t)) + 'deg');
    arc.style.setProperty('--x', x/6+'%');
    arc.style.setProperty('--y', y/2+'%');
    track.setAttribute('transform', `translate(0 ${148*(1-lift)}) scale(1 ${lift})`);
    if (value !== current) {
      input.value = value;
      current = value;
      onValue(value);
    }
  }
  function move(e) {
    if (pointer !== e.pointerId) return;
    const rect = arc.getBoundingClientRect();
    const fraction = ((e.clientX-rect.left)/rect.width*600 - 16)/568;
    const before = current;
    draw(min+fraction*(max-min));
    if (before !== current) input.dispatchEvent(new Event('input', { bubbles: true }));
  }
  function release(e) {
    if (pointer === null || (e && e.pointerId !== pointer)) return;
    if (arc.hasPointerCapture(pointer)) arc.releasePointerCapture(pointer);
    pointer = null;
    draw(current);
    if (e?.type === 'pointerup') input.dispatchEvent(new Event('change', { bubbles: true }));
  }
  const listen = (node, type, fn) => node.addEventListener(type, fn, { signal: events.signal });
  listen(arc,'pointerdown', e => {
    if (input.disabled || pointer !== null || e.button !== 0) return;
    input.focus({ preventScroll: true });
    pointer = e.pointerId;
    arc.setPointerCapture(pointer);
    move(e);
  });
  listen(arc,'pointermove',move);
  for (const type of ['pointerup','pointercancel','lostpointercapture']) listen(arc,type,release);
  listen(input,'input',() => { if (pointer === null) draw(+input.value); });
  draw(current);
  return {
    draw, release, get value() { return current; },
    destroy() { release(); events.abort(); }
  };
}
/* @end */

/* @part resting-transition */
function mountWake(root) {
  const toggle = root.querySelector('button[role="switch"]');
  const digits = root.querySelector('.roll-digits');
  const input = root.querySelector('input[type=range]');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let enabled = toggle.getAttribute('aria-checked') === 'true';
  let last = +input.value, lift = 1, settling, idle, playback, pulse;
  const arc = mountArc(root.querySelector('.wake-arc'), update);
  function active() {
    clearTimeout(idle);
    root.classList.toggle('is-active', enabled);
    idle = setTimeout(() => root.classList.remove('is-active'), 850);
  }
  function update(minutes, animate = true) {
    const formatted = wakeTime(minutes);
    input.setAttribute('aria-valuetext', formatted);
    rollDigits(digits, formatted.split(' ')[0], animate ? minutes-last : 0, root.dataset.tempo === 'show' ? 260 : 155);
    last = minutes;
    linkWakeValues(root, minutes, enabled);
    active();
  }
  function setEnabled(next, animate = true) {
    enabled = next;
    arc.release();
    input.disabled = !enabled;
    toggle.setAttribute('aria-checked', String(enabled));
    root.classList.toggle('is-resting', !enabled);
    root.querySelectorAll('.wake-mode span').forEach((node,i) => node.setAttribute('aria-hidden', String(i === Number(enabled))));
    update(last);
    pulse?.cancel();
    if (animate && !reduced.matches) {
      pulse = toggle.animate([{ boxShadow: '0 0 0 0 #ffd1a488' }, { boxShadow: '0 0 0 2cqw #ffd1a400' }], { duration: 440 });
    }
    cancelAnimationFrame(settling);
    const start = performance.now(), from = lift, target = enabled ? 1 : .45;
    const duration = root.dataset.tempo === 'show' ? 490 : 240;
    function settle(now) {
      const t = animate && !reduced.matches ? Math.min(1,Math.max(0,now-start)/duration) : 1;
      lift = from + (target-from)*t*t*(3-2*t);
      arc.draw(last,lift);
      if (t < 1) settling = requestAnimationFrame(settle);
    }
    settle(start);
  }
  function interrupt() {
    cancelAnimationFrame(playback);
    if (enabled && lift !== 1) {
      cancelAnimationFrame(settling);
      lift = 1;
      arc.draw(last);
    }
  }
  function toggleWake() {
    cancelAnimationFrame(playback);
    setEnabled(!enabled);
    toggle.dispatchEvent(new Event('change', { bubbles: true }));
  }
  function reduce() {
    if (reduced.matches) {
      interrupt();
      digits.querySelectorAll('i').forEach(i => i.remove());
      digits.getAnimations({subtree:true}).forEach(a => a.cancel());
      setEnabled(enabled,false);
    }
  }
  root.addEventListener('pointerdown', interrupt, true);
  root.addEventListener('keydown', interrupt, true);
  toggle.addEventListener('click', toggleWake);
  reduced.addEventListener('change', reduce);
  setEnabled(enabled,false);
  root.classList.remove('is-active');
  // 原片只提供操作轨迹。所有演示值仍经过实际控件和设备联动逻辑。
  function replay() {
    interrupt();
    arc.release();
    arc.draw(435);
    setEnabled(true,false);
    if (reduced.matches) return;
    const sequence = [[0,435],[1000,435],[2850,375],[3260,375],[6150,420],
      [7800,420],[9480,470],[9980,470],[11300,425],[11750,425],[12300,435],[13200,435],[15150,375]];
    const start = performance.now();
    function play(now) {
      const time = Math.max(0,now-start);
      const i = sequence.findIndex(([ms]) => ms>time);
      const running = time < 6240 || time >= 7310;
      if (running !== enabled) setEnabled(running);
      if (i === -1) { arc.draw(375); return; }
      const [t,a] = sequence[i-1], [end,b] = sequence[i];
      if (running && a !== b) arc.draw(a+(b-a)*(time-t)/(end-t),lift);
      playback = requestAnimationFrame(play);
    }
    playback = requestAnimationFrame(play);
  }
  return {
    replay,
    destroy() {
      interrupt(); clearTimeout(idle); cancelAnimationFrame(settling);
      arc.destroy();
      pulse?.cancel();
      root.classList.remove('is-active');
      digits.getAnimations({subtree:true}).forEach(a => a.cancel());
      digits.querySelectorAll('i').forEach(i => i.remove());
      root.removeEventListener('pointerdown', interrupt, true);
      root.removeEventListener('keydown', interrupt, true);
      toggle.removeEventListener('click', toggleWake);
      reduced.removeEventListener('change', reduce);
    }
  };
}
/* @end */

function mountDemo(root, params) {
  const card = root.querySelector('.wake');
  const controls = root.querySelector('.wake-controls');
  controls.hidden = params.has('embed');
  const tempo = controls.querySelector('[data-speed]');
  function setTempo(show) {
    card.dataset.tempo = show ? 'show' : 'fast';
    tempo.textContent = show ? '演示节奏' : '实用节奏';
    tempo.setAttribute('aria-pressed', String(show));
  }
  setTempo(params.has('show'));
  const demo = mountWake(card);
  controls.querySelector('[data-replay]').onclick = demo.replay;
  tempo.onclick = () => setTempo(card.dataset.tempo !== 'show');
  if (params.has('replay')) demo.replay();
  return { ...demo, setTempo };
}

document.currentScript.preview = { mountDemo,
  html: "<main class=\"wake-demo\">\n    <!-- @part shell -->\n    <section class=\"wake\" lang=\"en\" aria-label=\"Morning routine\">\n      <!-- @part resting-transition -->\n      <header class=\"wake-head\">\n        <div class=\"wake-mode\">\n          <span><svg viewBox=\"0 0 32 32\"><path d=\"M5 24h22M9 29h14M8 20a8 8 0 0 1 16 0M16 3v4M3 10l3 3m20 0 3-3\"/></svg>Wake up</span>\n          <span><svg viewBox=\"0 0 32 32\"><path d=\"M28 19A12 12 0 0 1 13 4a12 12 0 1 0 15 15Z\"/></svg>Resting</span>\n        </div>\n        <span class=\"wake-meter\" aria-hidden=\"true\"><i></i><i></i><i></i><i></i><i></i><i></i><i></i></span>\n        <button type=\"button\" role=\"switch\" aria-label=\"Enable wake routine\" aria-checked=\"true\"></button>\n      </header>\n      <!-- @end -->\n      <div class=\"wake-readout\">\n        <!-- @part rolling-digits -->\n        <span class=\"roll-digits\">7:15</span>\n        <!-- @end -->\n        <span>AM</span>\n        <div class=\"wake-early\">Light starts<strong data-offset=\"30\">6:45 AM</strong></div>\n      </div>\n      <!-- @part arc-slider -->\n      <div class=\"wake-arc\">\n        <svg viewBox=\"0 0 600 200\" aria-hidden=\"true\"></svg>\n        <span class=\"wake-guide\"></span>\n        <!-- @part glowing-orb -->\n        <span class=\"wake-orb\" aria-hidden=\"true\"></span>\n        <!-- @end -->\n        <input aria-label=\"Wake up time\" type=\"range\" min=\"300\" max=\"540\" step=\"5\" value=\"435\" aria-valuetext=\"7:15 AM\">\n      </div>\n      <!-- @end -->\n      <!-- @part light-sweep -->\n      <div class=\"wake-beam\" aria-hidden=\"true\"></div>\n      <!-- @end -->\n      <!-- @part linked-values -->\n      <div class=\"wake-devices\">\n        <div>\n          <svg viewBox=\"0 0 32 32\"><path d=\"M5 6h22v3H5zM5 12h22v3H5zM5 18h22v3H5zM18 21v6m4-6v4\"/></svg>\n          Blinds<strong data-offset=\"30\">6:45 AM</strong>\n        </div>\n        <div>\n          <svg viewBox=\"0 0 32 32\"><path d=\"M10 5h12l5 15H5zM16 20v6m-6 0h12\"/></svg>\n          Bedside<strong data-offset=\"15\">7:00 AM</strong>\n        </div>\n        <div>\n          <svg viewBox=\"0 0 32 32\"><path d=\"M12 23V9l14-4v15M12 13l14-4\"/><ellipse cx=\"8\" cy=\"23\" rx=\"4\" ry=\"3\"/><ellipse cx=\"22\" cy=\"20\" rx=\"4\" ry=\"3\"/></svg>\n          Chimes<strong data-offset=\"0\">7:15 AM</strong>\n        </div>\n      </div>\n      <!-- @end -->\n    </section>\n    <!-- @end -->\n  </main>\n  <footer class=\"wake-controls\">\n    <button type=\"button\" data-replay>↻ 原片回放</button>\n    <button type=\"button\" data-speed aria-pressed=\"false\">实用节奏</button>\n  </footer>",
  css: "/* @part shell */\n.wake {\n  --wake-base: #191d1c;\n  --wake-ink: #eff4f2;\n  --wake-muted: #a7aeab;\n  --wake-duration: 230ms;\n  container-type: inline-size;\n  position: relative;\n  width: var(--wake-width, min(100%, 32rem));\n  aspect-ratio: 1.127;\n  border-radius: 8% / 9%;\n  overflow: hidden;\n  color: var(--wake-ink);\n  font-family: \"Segoe UI\", \"Helvetica Neue\", Arial, sans-serif;\n  background: var(--wake-base);\n  box-shadow: 0 15px 30px #0005, inset 0 1px 2px #ffffff15;\n  isolation: isolate;\n  font-variant-numeric: tabular-nums;\n}\n.wake[data-tempo=\"show\"] { --wake-duration: 470ms }\n.wake svg { display: block; fill: none; stroke: currentColor; stroke-linecap: round; stroke-linejoin: round; stroke-width: 2 }\n.wake-readout {\n  display: flex; align-items: baseline; gap: 2.5cqw; position: relative;\n  margin: 4.4cqw 8cqw 0 6.8cqw; font-size: 3.8cqw; font-weight: 600;\n}\n.wake-readout > span:nth-child(2) { opacity: .8 }\n.wake-early {\n  margin-left: auto; align-self: center; text-align: right;\n  font-size: 2.6cqw; color: var(--wake-muted); font-weight: 400;\n}\n.wake strong { display: block; color: var(--wake-ink); font-weight: 600; font-size: 3.3cqw; margin-top: .65cqw }\n.wake-early strong { font-size: 3.8cqw }\n/* @end */\n\n/* @part rolling-digits */\n.roll-digits {\n  display: inline-flex; font-variant-numeric: tabular-nums;\n  font-size: var(--digits-size, 1em); font-weight: 500; letter-spacing: -.035em;\n  line-height: 1.1; font-family: Arial, sans-serif;\n  overflow: hidden; height: 1.1em; align-items: baseline;\n  mask-image: linear-gradient(transparent,#000 17% 83%,transparent);\n}\n.roll-digits > span { display: inline-block; position: relative; white-space: pre }\n.roll-digits i { position: absolute; inset: 0; font-style: normal }\n.wake .roll-digits { --digits-size: 15.65cqw }\n/* @end */\n\n/* @part resting-transition */\n.wake-head {\n  display: flex; align-items: center; gap: 4.8cqw;\n  margin: 6.8cqw 7.4cqw 0; font-size: 4cqw; font-weight: 600;\n}\n.wake-mode { position: relative; margin-right: auto }\n.wake-mode span { display: flex; gap: 2cqw; align-items: center; white-space: nowrap }\n.wake-mode span + span { position: absolute; top: 0; opacity: 0; transform: translateY(65%) }\n.wake-mode svg { width: 5.6cqw; color: #ffb576; filter: drop-shadow(0 0 2cqw #ffad63a8) }\n.wake-mode span + span svg { color: #c6a7ff; filter: none }\n.wake-head button {\n  width: 10.2cqw; height: 5.8cqw; padding: 0; position: relative; border-radius: 8cqw;\n  cursor: pointer; background: #f9f9f7; border: 0; color: #211d1a;\n  touch-action: manipulation;\n}\n.wake-head button::after {\n  content: \"\"; position: absolute; top: 10%; left: 6%; height: 80%; aspect-ratio: 1;\n  border-radius: 50%; background: currentColor; transform: translateX(91%);\n  transition: transform var(--wake-duration) cubic-bezier(.2,.8,.25,1), background-color var(--wake-duration);\n}\n.wake-head button::before { content: \"\"; position: absolute; inset: -10px -6px }\n.wake-head button:focus-visible, .wake-arc:has(input:focus-visible) { outline: 2px solid #ffcb8a; outline-offset: 4px }\n.wake-meter { display: flex; height: 3.8cqw; align-items: center; gap: 1.45cqw; opacity: 0 }\n.wake-meter i { height: 100%; width: .55cqw; background: #fac2ac; border-radius: 1cqw }\n.wake-mode span, .wake-head button, .wake-readout, .wake-arc, .wake-devices, .wake-meter {\n  transition: opacity var(--wake-duration), transform var(--wake-duration), background-color var(--wake-duration);\n}\n.wake.is-resting .wake-head button { background: #393b42; color: #fafafa }\n.wake.is-resting .wake-head button::after { transform: translateX(0) }\n.wake.is-resting .wake-mode span:first-child { opacity: 0; transform: translateY(-65%) }\n.wake.is-resting .wake-mode span + span { opacity: .7; transform: translateY(0) }\n.wake.is-resting .wake-readout, .wake.is-resting .wake-devices { opacity: .6 }\n.wake.is-resting .wake-arc { opacity: .24; cursor: default }\n.wake.is-active .wake-meter { opacity: 1 }\n.wake.is-active .wake-meter i { animation: wake-bars 1s ease-in-out infinite alternate }\n.wake-meter i:nth-child(2n) { animation-delay: -.45s !important }\n.wake-meter i:nth-child(3n) { animation-delay: -.8s !important }\n@keyframes wake-bars { from { transform: scaleY(.3) } to { transform: scaleY(1) } }\n/* @end */\n\n/* @part arc-slider */\n.wake-arc {\n  position: absolute; top: 36.8%; left: 5.8%; width: 88.4%; aspect-ratio: 3;\n  cursor: ew-resize; touch-action: pan-y; user-select: none;\n}\n.wake-arc svg { width: 100%; overflow: visible; stroke: none }\n.wake-arc input { position: absolute; inset: 0; margin: 0; width: 100%; height: 100%; opacity: 0; pointer-events: none }\n.wake-guide {\n  position: absolute; left: var(--x); top: var(--y); bottom: 17.5%;\n  width: 1px; background: repeating-linear-gradient(#ffdcb2aa 0 2px,transparent 2px 6px);\n}\n.wake-guide::after {\n  content: \"\"; position: absolute; bottom: 0; width: .8cqw; aspect-ratio: 1;\n  border-radius: 50%; transform: translate(-40%,40%); background: #ffbf93;\n}\n/* @end */\n\n/* @part glowing-orb */\n.wake-orb {\n  position: absolute; top: var(--y,50%); left: var(--x,50%); width: 3.7%;\n  aspect-ratio: 1; transform: translate(-50%,-50%); border-radius: 50%;\n  background: #fff; color: var(--orb-gold,#ffb362); pointer-events: none;\n  box-shadow: 0 0 1cqw .6cqw #fffbc3,0 0 3cqw 1.5cqw currentColor,0 0 7cqw 3cqw #ff9966bd,0 0 18cqw 7cqw #ff97694a;\n  transition: opacity .25s, transform .32s;\n}\n.wake-orb::before, .wake-orb::after { content: \"\"; position: absolute; border-radius: 50% }\n.wake-orb::before {\n  inset: -1050% -1400%;\n  background: radial-gradient(ellipse 15% 7%,#ffffe8 4%,#fff8bba1 33%,transparent 95%),\n    radial-gradient(ellipse 11% 16%,#ffedaabb,#ffa07755 42%,transparent),\n    radial-gradient(ellipse,#ffbc693a,transparent 67%);\n  transform: rotate(var(--slope,0deg));\n  mix-blend-mode: screen;\n}\n.wake-orb::after {\n  inset: -105%; border: 1px dotted #fff6; box-shadow: 0 0 0 .55cqw #ffdfab25;\n  background: radial-gradient(closest-side,transparent 82%,#ffdfab30,transparent);\n}\n.wake:not(.is-active) .wake-orb { opacity: .9; transform: translate(-50%,-50%) scale(.46) }\n.wake.is-resting .wake-orb { opacity: .5 }\n.wake.is-active .wake-orb::after { animation: wake-pulse 1.8s ease-in-out infinite alternate }\n.wake.is-active .wake-orb {\n  box-shadow: 0 0 1.2cqw .8cqw #ffffc2,0 0 3cqw 2.2cqw currentColor,\n    0 0 7cqw 4cqw #ff916b99,0 0 19cqw 10cqw #ff966737;\n}\n@keyframes wake-pulse { to { transform: scale(1.25); opacity: .4 } }\n/* @end */\n\n/* @part light-sweep */\n.wake-beam {\n  position: absolute; top: 75%; left: 6%; width: 88%; height: 1px;\n  background: #ffffff0f;\n}\n.wake-beam::after {\n  content: \"\"; position: absolute; left: 0; top: -1cqw;\n  height: 2cqw; width: 30%; filter: blur(.3cqw);\n  background: radial-gradient(ellipse,#ffdcbe99,transparent 70%);\n  opacity: 0;\n}\n.is-active .wake-beam::after { animation: wake-sweep 2.7s linear infinite }\n@keyframes wake-sweep {\n  0% { transform: translateX(-65%); opacity: 0 }\n  15%,85% { opacity: 1 }\n  100% { transform: translateX(300%); opacity: 0 }\n}\n/* @end */\n\n/* @part linked-values */\n.wake-devices { position: absolute; inset: 80.8% 6.8% auto; display: grid; grid-template-columns: repeat(3,1fr); gap: 3cqw }\n.wake-devices > div {\n  display: grid; grid-template-columns: 8cqw 1fr; column-gap: 2.5cqw;\n  font-size: 2.55cqw; color: var(--wake-muted); align-items: center;\n}\n.wake-devices svg {\n  grid-row: span 2; color: #e9b699; width: 4.3cqw; padding: 1.85cqw;\n  border-radius: 50%; background: #fff1; stroke-width: 1.6;\n  box-sizing: content-box;\n}\n.wake-devices > div:nth-child(2) svg { color: #f4dcb5 }\n.wake-devices > div:last-child svg { color: #d4bbfc }\n.wake.is-active .wake-devices svg {\n  box-shadow: inset 0 0 0 1px currentColor, inset 0 0 1.5cqw #fff3;\n  filter: drop-shadow(0 0 1.5cqw currentColor);\n  animation: wake-ring 2.7s ease-out infinite;\n}\n.wake-devices > div:nth-child(2) svg { animation-delay: -.9s !important }\n.wake-devices > div:last-child svg { animation-delay: -1.8s !important }\n@keyframes wake-ring { 18% { outline: 1px solid currentColor; outline-offset: .9cqw } 38%,100% { outline: 1px solid transparent; outline-offset: 1.9cqw } }\n/* @end */\n\n.wake-demo { min-height: 100cqh; display: grid; place-items: center; background: #040706 }\nbody { margin: 0 }\n.wake-demo .wake { --wake-width: min(94cqw, 100cqh, 690px) }\n.wake-demo:has(+ .wake-controls:not([hidden])) .wake { --wake-width: min(94cqw, calc(108cqh - 84px), 690px) }\n.wake-controls {\n  position: fixed; bottom: 5px; left: 50%; transform: translateX(-50%); white-space: nowrap;\n}\n.wake-controls button { background: #161a1a; padding: 6px 14px; border: 0; border-radius: 30px; cursor: pointer; color: #ddd; font: 13px system-ui }\n.wake-controls button:hover,.wake-controls [aria-pressed=true] { background: #454039 }\n/* @part resting-transition */\n@media (prefers-reduced-motion: reduce) {\n  .wake *, .wake ::before, .wake ::after { transition: none !important; animation: none !important }\n}\n@media (forced-colors: active) {\n  .wake, .wake-head button { outline: 1px solid ButtonText }\n  .wake-head button::after { background: ButtonText }\n  .wake-arc input { opacity: 1 }\n}\n/* @end */\n"
};
})();
