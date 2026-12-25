// 从本仓 pixel-particle-switch/particle-glyph、sunrise-time-picker/rolling-digits
// 提取后适配。来源、差异和复验见 ../prototype-review.md。
const preference = matchMedia('(prefers-reduced-motion: reduce)');
const isQuiet = () => preference.matches || document.documentElement.hasAttribute('data-quiet');

function mountParticleGlyph(canvas) {
  const ctx = canvas.getContext('2d');
  const moon = [], shade = [], sun = [];
  for (let y = -6; y <= 6; y++) {
    for (let x = -6; x <= 6; x++) {
      if (Math.hypot(x + 1, y - .5) < 5.25) {
        if (Math.hypot(x - 1.4, y + 2) > 4.6) moon.push([x, y]);
        else if ((x + y) % 2 === 0) shade.push([x, y]);
      }
      const a = Math.abs(x), b = Math.abs(y);
      if (Math.hypot(x, y) < 2.65 || (a === b && a >= 3 && a <= 4) ||
          (a + b >= 4 && a + b <= 5 && a * b === 0)) sun.push([x, y]);
    }
  }
  // 先按极角配对，点数较少的一侧允许重合。重合的副本只在途中出现。
  const angle = ([x, y]) => Math.atan2(y, x);
  for (const points of [sun, moon]) points.sort((a, b) => angle(a) - angle(b));
  const count = Math.max(sun.length, moon.length);
  const slot = (points, i) => Math.floor(i * points.length / count);
  const pairs = Array.from({length: count}, (_, i) => ({
    start: moon[slot(moon, i)], end: sun[slot(sun, i)],
    duplicateStart: slot(moon, i) === slot(moon, i - 1),
    duplicateEnd: slot(sun, i) === slot(sun, i - 1),
    phase: 2.4 * i, radius: 1.55 + (i * 37 % 11) * .34
  }));
  let progress = 0, sparkle = 0;
  function draw(p, glint = 0) {
    progress = Math.max(0, Math.min(1, p));
    sparkle = glint;
    const size = canvas.width, pitch = size / 17, mid = (size - pitch) / 2;
    ctx.clearRect(0, 0, size, size);
    const t = progress, spread = Math.sin(t * Math.PI);
    const fade = Math.max(0, 1 - 4 * t);
    function pixel(x, y, side, opacity, round = 0) {
      ctx.globalAlpha = opacity;
      const cx = mid + pitch * x + pitch / 2, cy = mid + pitch * y + pitch / 2;
      if (round > .12) {
        const r = side * .52;
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.fill();
      } else {
        const inset = Math.round((pitch - side) / 2);
        ctx.fillRect(mid + pitch * x + inset, mid + pitch * y + inset, side, side);
      }
    }
    if (fade) {
      ctx.fillStyle = '#fff';
      for (const [x, y] of shade) pixel(x, y, pitch * .92, fade * .068);
      const star = .72 + glint * .28;
      pixel(3.8, -3.8, pitch * .68, fade * star, 1);
      for (const [dx, dy] of [[0, .85], [.85, 0], [-.85, 0], [0, -.85]]) {
        pixel(3.8 + dx, -3.8 + dy, pitch * .38, fade * star * .45, 1);
      }
      pixel(1.6, -2.5, pitch * .42, fade * (.42 - glint * .18), 1);
    }
    for (const {start, end, phase, radius, duplicateStart, duplicateEnd} of pairs) {
      const k = Math.min(1, Math.max(0, (t - .44 + .045 * Math.sin(phase)) / .14));
      const color = [34, 36, 41].map(v => Math.round(255 + (v - 255) * k));
      ctx.fillStyle = 'rgb(' + color.join(',') + ')';
      const arc = phase + 3.2 * t;
      const x = Math.max(-7.4, Math.min(7.4, start[0] * (1 - t) + end[0] * t + Math.cos(arc) * spread * radius));
      const y = Math.max(-7.4, Math.min(7.4, start[1] * (1 - t) + end[1] * t + Math.sin(arc) * spread * radius));
      const side = Math.max(1, Math.round(pitch * (.9 - .08 * t) * (1 - spread * (.26 + .16 * Math.sin(phase)))));
      const alpha = (duplicateStart ? Math.min(1, 5 * t) : duplicateEnd ? Math.min(1, 5 * (1 - t)) : 1);
      const opacity = alpha * (1 - .28 * spread * Math.abs(Math.cos(phase)));
      if (spread > .14 && k < .45) pixel(x, y, side * 1.9, opacity * .22 * (1 - k * 2), 1);
      pixel(x, y, side, opacity, spread);
    }
    ctx.globalAlpha = 1;
  }
  function resize() {
    const step = Math.max(1, Math.ceil(canvas.clientWidth * devicePixelRatio / 17)) * 2;
    canvas.width = canvas.height = step * 17;
    draw(progress, sparkle);
  }
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  resize();
  return { draw, destroy() { observer.disconnect(); } };
}

// 旧字放在格外，不改变读数。反向时从上一段已经走过的距离接手，不排队。
function rollDigits(root, text, direction = 1, ms = 155) {
  text = String(text);
  if (root.children.length !== text.length) {
    root.replaceChildren(...Array.from(text, value => {
      const cell = document.createElement('span');
      cell.textContent = value;
      return cell;
    }));
    return;
  }
  const animate = direction && ms > 0 && !isQuiet();
  [...root.children].forEach((cell, i) => {
    const old = cell.textContent;
    if (old === text[i] && animate) return;
    const previous = cell.getAnimations()[0];
    const progress = previous?.effect.getComputedTiming().progress ?? 1;
    previous?.cancel();
    delete cell.dataset.old;
    if (old === text[i]) return;
    cell.textContent = text[i];
    if (!animate || !/\d/.test(text[i])) return;
    const distance = Math.sign(direction) * 100;
    cell.dataset.old = old;
    cell.style.setProperty('--offset', -distance + '%');
    const motion = cell.animate([
      { transform: `translateY(${distance * Math.max(.25, progress)}%)` },
      { transform: 'translateY(0)' }
    ], { duration: ms, easing: 'cubic-bezier(.22,.65,.22,1)' });
    motion.onfinish = () => { if (cell.textContent === text[i]) delete cell.dataset.old; };
  });
}

// 业务选择即时生效。粒子进度仅处理按键或点击后的绘制，可从任意帧接手。
function themeButton(button) {
  const glyph = mountParticleGlyph(button.querySelector('canvas'));
  const thumb = button.querySelector('span');
  let pos = 1, target = 1, frame = 0;
  function paint(t) {
    pos = t;
    glyph.draw(t);
    thumb.style.transform = 'translateX(' + (25*(1-t)) + 'px)';
  }
  function set(dark, instant = false) {
    target = Number(!dark);
    document.documentElement.toggleAttribute('data-dark', dark);
    button.setAttribute('aria-checked',String(dark));
    cancelAnimationFrame(frame);
    if (isQuiet() || target === pos || instant) return paint(target);
    const start = performance.now(), from = pos;
    const duration = 310*Math.sqrt(Math.abs(target-from));
    function next(now) {
      const u = Math.min(1,Math.max(0,(now-start)/duration));
      paint(from+(target-from)*u*u*(3-2*u));
      if (u<1) frame = requestAnimationFrame(next);
    }
    frame = requestAnimationFrame(next);
  }
  button.onclick = () => set(Boolean(target));
  set(false, true);
  return {set, finish:() => set(!target,true)};
}

// 以真实输入框为语义入口。指针坐标、曲线、极值按钮都用同一份分钟值。
function mountRuler(input, select, current) {
  let pointer = null, origin = 0;
  function point(e) {
    const rect = input.getBoundingClientRect();
    const t = Math.max(0, Math.min(1,(e.clientX-rect.left)/rect.width));
    select(Math.min(1435,Math.round(t*288)*5), false);
  }
  function cancel() {
    if (pointer===null) return;
    const id = pointer;
    pointer = null;
    if (input.hasPointerCapture(id)) input.releasePointerCapture(id);
    select(origin,false);
  }
  input.addEventListener('pointerdown', e => {
    if (!e.isPrimary || e.button || pointer!==null || matchMedia('(forced-colors: active)').matches) return;
    e.preventDefault();
    input.focus({preventScroll:true});
    pointer = e.pointerId;
    origin = current();
    input.setPointerCapture(pointer);
    point(e);
  });
  input.addEventListener('pointermove',e => { if (e.pointerId===pointer) point(e); });
  input.addEventListener('pointerup',e => {
    if (e.pointerId!==pointer) return;
    point(e);
    pointer=null;
    if (input.hasPointerCapture(e.pointerId)) input.releasePointerCapture(e.pointerId);
  });
  for (const type of ['pointercancel','lostpointercapture']) {
    input.addEventListener(type, e => { if (e.pointerId===pointer) cancel(); });
  }
  input.addEventListener('input',() => {if (pointer===null) select(input.valueAsNumber,true);});
  input.addEventListener('keydown',e => {
    if (e.key==='Escape') return cancel();
    if (pointer !== null) {e.preventDefault();return;}
    if (e.key==='PageUp' || e.key==='PageDown') {
      e.preventDefault();
      select(Math.min(1435,Math.max(0,current()+(e.key==='PageUp'?60:-60))), true);
    }
  });
  window.addEventListener('blur',cancel);
  return cancel;
}
