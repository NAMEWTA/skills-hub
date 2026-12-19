// 由组件独立页生成，请勿手改
(() => {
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

document.currentScript.preview = { mountDemo,
  html: "<main class=\"eclipse-demo\">\n    <canvas aria-hidden=\"true\"></canvas>\n    <!-- @part glass-track -->\n    <button class=\"em-track\" type=\"button\" role=\"switch\" aria-checked=\"true\" aria-label=\"深色模式\">\n      <svg viewBox=\"0 0 40 40\" class=\"em-day\" aria-hidden=\"true\">\n        <circle cx=\"20\" cy=\"20\" r=\"7.5\"/><path d=\"M20 3v5m0 24v5M3 20h5m24 0h5M8 8l3.5 3.5m17 17L32 32M8 32l3.5-3.5m17-17L32 8\"/>\n      </svg>\n      <svg viewBox=\"0 0 40 40\" class=\"em-night\" aria-hidden=\"true\">\n        <path d=\"M35 21A16 16 0 1 1 19 5A11 11 0 0 0 35 21Z\"/>\n      </svg>\n      <!-- @part glass-thumb -->\n      <span class=\"em-glass\" aria-hidden=\"true\">\n        <!-- @part eclipse-morph -->\n        <span class=\"em-orbit\">\n          <span class=\"em-moon\"></span>\n          <span class=\"em-ring\"></span>\n          <!-- @part rim-highlight -->\n          <span class=\"em-flare\"></span>\n          <!-- @end -->\n          <span class=\"em-sun\"></span>\n        </span>\n        <!-- @end -->\n      </span>\n      <!-- @end -->\n    </button>\n    <!-- @end -->\n  </main>\n  <footer class=\"em-controls\">\n    <button type=\"button\" data-replay>↻ 原片回放</button>\n    <button type=\"button\" data-speed aria-pressed=\"false\">实用节奏</button>\n  </footer>",
  css: "/* @part glass-track */\n.em-track {\n  --em-duration: 320;\n  --em-ink: #2b201b;\n  color: var(--em-ink);\n  --em-shine: #ffdea0;\n  display: block;\n  position: relative;\n  isolation: isolate;\n  box-sizing: border-box;\n  width: var(--em-width, 12rem);\n  aspect-ratio: 2.32;\n  border: 0;\n  border-radius: 999px;\n  padding: 0;\n  cursor: pointer;\n  touch-action: manipulation;\n  background: linear-gradient(135deg,#fff1,#fff0 50%,#ffffff09);\n  box-shadow: 0 5px 14px #25150524, inset 0 0 16px #fff2;\n  backdrop-filter: blur(var(--em-blur, 9px)) saturate(.78);\n  -webkit-tap-highlight-color: transparent;\n  container-type: inline-size;\n}\n.em-track::before, .em-glass::before {\n  content: \"\"; position: absolute; inset: 0;\n  padding: max(1px,.33cqw);\n  border-radius: inherit;\n  background: linear-gradient(152deg,#fff 9%,#fff6 26%,#fff3 56%,#fffc 83%,#fff);\n  mask: linear-gradient(black 0 0) content-box exclude, linear-gradient(black 0 0);\n}\n.em-track:focus-visible { outline: 3px solid #68afff; outline-offset: 5px }\n.em-track svg {\n  position: absolute; width: 10%; top: 50%; transform: translate(-50%,-50%);\n  stroke: currentColor; stroke-width: 2; stroke-linecap: round; fill: none;\n}\n.em-day { left: 26%; color: white; opacity: var(--em-day,.74) }\n.em-night { left: 74%; color: var(--em-ink); opacity: var(--em-night,0) }\n/* @end */\n\n/* @part glass-thumb */\n.em-glass {\n  position: absolute; left: 2.4%; top: 5.8%; width: 47.6%; height: 88.4%;\n  border-radius: 999px;\n  transform: translateX(var(--em-shift,100%)) scaleX(var(--em-stretch,1));\n  background:\n    radial-gradient(ellipse at 32% 7%,#fff2, transparent 38%),\n    linear-gradient(155deg,#ffffff16,transparent 60%,#ffffff20);\n  box-shadow: 0 .6cqw 2.4cqw #12080350, inset 0 1cqw 2cqw #0f050845,\n    inset 0 -1cqw 2cqw #10050524, inset .4cqw .45cqw .9cqw #fffb,\n    inset -.25cqw -.35cqw .65cqw #fff7;\n  backdrop-filter: blur(1.35cqw);\n  pointer-events: none;\n}\n.em-glass::before { background: linear-gradient(150deg,#fff 12%,#fff4 30%,#fff2 62%,#fff 89%) }\n.em-glass::after {\n  content: \"\"; position: absolute; inset: 3%; border-radius: inherit;\n  background: linear-gradient(155deg,#fff9,transparent 16% 80%,#fff6);\n  filter: blur(.6cqw);\n}\n/* @end */\n\n/* @part eclipse-morph */\n.em-orbit {\n  position: absolute; width: 25.5%; aspect-ratio: 1;\n  top: 50%; left: 50%; transform: translate(-50%,-50%);\n}\n.em-orbit > span { position: absolute; inset: 0; border-radius: 50% }\n.em-moon {\n  background: #fffefd;\n  mask: radial-gradient(circle at var(--em-cut-x,79%) var(--em-cut-y,21%),\n    transparent var(--em-cut,40%),#000 calc(var(--em-cut,40%) + 2%));\n  opacity: var(--em-crescent,1);\n  box-shadow: inset 0 -.8cqw 1.4cqw rgb(255 207 113 / var(--em-warm,0));\n}\n.em-ring {\n  opacity: var(--em-totality,0);\n  background: radial-gradient(ellipse at 65% 45%,#30252177,#10070799);\n  box-shadow: inset 0 0 0 max(.6px,.4cqw) #fff5df, 0 0 1.2cqw #ffe6b888,0 0 4cqw #ffab4d44;\n}\n.em-sun {\n  opacity: var(--em-sun,0);\n  transform: scale(var(--em-disc,.56));\n  background: var(--em-ink,#2b201b);\n}\n.em-sun::after {\n  content: \"\"; position: absolute; inset: -54%;\n  background: repeating-conic-gradient(from -4deg,currentColor 0 8deg,transparent 8deg 45deg);\n  color: inherit;\n  mask: radial-gradient(closest-side,transparent 70%,#000 73% 95%,transparent 99%);\n  transform: scale(var(--em-rays,0));\n}\n/* @end */\n\n/* @part rim-highlight */\n.em-flare {\n  opacity: var(--em-totality,0);\n  transform: rotate(var(--em-angle,45deg));\n  background: conic-gradient(var(--em-shine,#ffdea0),transparent 16% 78%,var(--em-shine,#ffdea0));\n  mask: radial-gradient(closest-side,transparent 85%,#000 98%);\n}\n.em-orbit::after {\n  content: \"\"; position: absolute; inset: 0; border-radius: 50%;\n  opacity: var(--em-totality,0); transform: rotate(var(--em-angle,45deg));\n  background: radial-gradient(circle at 50% 0,white 2%,transparent 8%);\n  filter: drop-shadow(0 0 .9cqw white) drop-shadow(0 0 2cqw #ffcf88);\n}\n/* @end */\n\n/* 以下用于独立页和画廊展示。 */\nbody { margin: 0; background: #0f0d0e }\n.eclipse-demo {\n  position: relative; display: grid; place-items: center; min-height: 100cqh;\n  overflow: hidden; background: radial-gradient(ellipse at 49% 55%, #fffdf8, #fff5ee 85%);\n}\n.eclipse-demo canvas { position: absolute; width: 100%; height: 100% }\n.eclipse-demo .em-track {\n  --em-width: min(61.5cqw, 119cqh, 760px);\n  --em-blur: min(.85cqw,10px);\n  color: var(--em-ink);\n  transform: translateY(12%);\n}\n.em-controls {\n  position: fixed; bottom: 12px; left: 50%; transform: translateX(-50%);\n  display: flex; border-radius: 30px; background: #201917b8; padding: 3px;\n  backdrop-filter: blur(12px); white-space: nowrap;\n}\n.em-controls button { font: 13px system-ui; cursor: pointer; color: #fff; border: 0; background: transparent; padding: 7px 14px; border-radius: 21px }\n.em-controls button:hover, .em-controls [aria-pressed=true] { background: #fff2 }\n.em-controls[hidden] { display: none }\n/* @part glass-track */\n@media (forced-colors: active) {\n  .em-track, .em-glass { border: 2px solid ButtonText }\n  .em-track:focus-visible { outline-color: Highlight }\n}\n/* @end */\n"
};
})();
