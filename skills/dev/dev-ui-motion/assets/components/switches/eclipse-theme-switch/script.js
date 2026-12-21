/* @part theme-transition */
// p 从深色 0 到浅色 1。滑块、光环与环境共用这一条时间轴。
function mountEclipse(button, onLight = () => {}) {
  const media = matchMedia('(prefers-reduced-motion: reduce)');
  const clamp = x => Math.min(1, Math.max(0, x));
  const smooth = x => clamp(x) ** 2 * (3 - 2 * clamp(x));
  const duration = Number(getComputedStyle(button).getPropertyValue('--em-duration')) || 320;
  let progress = button.getAttribute('aria-checked') === 'true' ? 0 : 1;
  let goal = progress, frame, last, speed;
  const set = (name, value) => button.style.setProperty('--em-' + name, value);
  function paint(p) {
    progress = p;
    const fade = (a,b) => smooth((p-a)/(b-a));
    const left = fade(.064,.5), right = fade(.54,.99);
    const light = fade(.60,.94);
    set('shift', (100 - 50 * (left + right)) + '%');
    set('stretch', 1 + .035 * fade(.06,.27) * (1-fade(.79,.98)));
    set('day', .74 * (1-fade(.14,.29)));
    set('night', .76 * fade(.78,.94));
    const cut = fade(.30,.445);
    set('cut-x', (79 - 29 * cut) + '%');
    set('cut-y', (21 + 29 * cut) + '%');
    set('cut', (40 + 31 * cut) + '%');
    set('warm', .76 * (fade(0,.07) - fade(.07,.17)) + .9 * cut);
    set('crescent', 1-fade(.395,.45));
    set('totality', fade(.35,.44) - fade(.65,.715));
    set('angle', (-130 + 270 * fade(.385,.71)) + 'deg');
    set('sun', fade(.63,.71));
    set('disc', 1 - .44 * fade(.67,.845));
    set('rays', fade(.63,.71) * (.5 + .5 * fade(.68,.82)) * (1 + .21 * (fade(.71,.76)-fade(.76,.85))));
    onLight(light, fade(.18,.45) - fade(.6,.78));
  }
  function stop() { cancelAnimationFrame(frame); }
  function tick(now) {
    const step = Math.max(0, now - last) / speed;
    last = now;
    paint(goal ? Math.min(1, progress + step) : Math.max(0, progress - step));
    if (progress !== goal) frame = requestAnimationFrame(tick);
  }
  function change(next, ms, wait = 0) {
    stop();
    goal = next;
    button.setAttribute('aria-checked', String(goal === 0));
    if (media.matches || ms <= 0) return paint(goal);
    speed = ms;
    last = performance.now() + wait;
    const start = last;
    const begin = now => {
      if (now < start) frame = requestAnimationFrame(begin);
      else tick(now);
    };
    frame = requestAnimationFrame(begin);
  }
  function toggle() {
    change(1-goal, button.dataset.tempo === 'show' ? 4450 : duration);
    button.dispatchEvent(new Event('change', { bubbles: true }));
  }
  function reduce() { if (media.matches) change(goal,0); }
  button.addEventListener('click', toggle);
  media.addEventListener('change', reduce);
  paint(progress);
  return {
    replay() { paint(0); change(1,4450,650); },
    destroy() {
      stop();
      button.removeEventListener('click', toggle);
      media.removeEventListener('change', reduce);
    }
  };
}
/* @end */

// 演示背景。根据三条弧线的有向距离绘制缎面褶皱和沿纹理分布的细丝，只计算一次。
function satin(canvas) {
  const w = canvas.width = Math.max(480,Math.min(1440,Math.round(canvas.clientWidth * devicePixelRatio)));
  const h = canvas.height = Math.round(w*.56);
  const ctx = canvas.getContext('2d');
  const pixels = ctx.createImageData(w, h);
  const glow = n => Math.exp(-Math.abs(n));
  const grain = n => { const x = Math.sin(n * 71.318) * 43758.545; return x - Math.floor(x) - .5; };
  const ridge = Array.from({length: h * 5}, (_,i) => grain(i));
  for (let i = 0; i < w; i++) {
    const x = i/w;
    for (let j = 0; j < h; j++) {
      const y = j/h;
      const d = y - (.13 + .16 * Math.cos(3.25*x-.18));
      const a = y - (1.39*x + .09*x*x - .157);
      const b = y - (1.56 - 1.12*x - .10*x*x);
      let shade = 5 + (5+100*glow((x-.82)*6))*glow(d*18) + 28*glow(d*6);
      if (d > 0) shade += 14+24*glow((d-.27)*8);
      if (a > 0) {
        shade = 14+190*glow(a*115)+96*glow(a*12)+75*glow((a-.31)*4);
        shade *= .34+.82*glow((x-.02)*3);
      }
      if (b > -.24) {
        const mix = Math.min(1,(b+.24)*4.17);
        const v = 20 + 178*glow(b*130) + 65*glow(b*14) + (b>0 ? 40*glow((b-.13)*7) : 14);
        shade += (v-shade)*mix;
      }
      const fiber = b>-.12 ? b : a>0 ? a : d;
      const noise = (ridge[Math.floor((fiber+2)*h)] + grain(i+j*w)) * (2+shade*.092);
      const n = shade + noise + (a>0 ? 75*glow((a-.33)*3)*glow(x*6) : 0);
      const off = (j*w+i)*4;
      pixels.data[off] = n*1.07+3;
      pixels.data[off+1] = n*.961+2;
      pixels.data[off+2] = n*.9+5;
      pixels.data[off+3] = 255;
    }
  }
  ctx.putImageData(pixels,0,0);
}

function mountDemo(root, params) {
  const stage = root.querySelector('.eclipse-demo');
  const fabric = stage.querySelector('canvas');
  satin(fabric);
  const toggle = stage.querySelector('.em-track');
  const controls = root.querySelector('.em-controls');
  controls.hidden = params.has('embed');
  const demo = mountEclipse(toggle, (light, dim) => {
    fabric.style.filter = 'brightness(' + (1 + light*.32 - dim*.48) + ')';
    fabric.style.opacity = 1 - light*.88;
  });
  const tempo = controls.querySelector('[data-speed]');
  function setTempo(show) {
    toggle.dataset.tempo = show ? 'show' : 'fast';
    tempo.textContent = show ? '演示节奏' : '实用节奏';
    tempo.setAttribute('aria-pressed', String(show));
  }
  setTempo(params.has('show'));
  tempo.onclick = () => setTempo(toggle.dataset.tempo !== 'show');
  controls.querySelector('[data-replay]').onclick = demo.replay;
  if (params.has('replay')) demo.replay();
  return { ...demo, setTempo };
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
