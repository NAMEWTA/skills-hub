// 由组件独立页生成，请勿手改
(() => {
/* @part magnetic */
/*
MIT License

Copyright (c) 2024 ibelick

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
*/
function mountMagnetic(node, {show = false, intensity = .6, range = 100} = {}) {
  const life = new AbortController();
  const on = (el, type, fn) => el.addEventListener(type, fn, {signal:life.signal});
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const one = selector => node.querySelector(selector);
  const cleanup = fn => life.signal.addEventListener('abort', fn, {once:true});
  const speed = () => show ? 1.55 : 1;
  const timers = new Set();
  function stopReplay() {
    for (const timer of timers) clearTimeout(timer);
    timers.clear();
  }
  function later(ms, fn) {
    const timer = setTimeout(() => { timers.delete(timer); fn(); }, ms * speed());
    timers.add(timer);
  }
  on(node, 'pointerdown', stopReplay);
  on(node, 'keydown', stopReplay);
  on(node, 'click', stopReplay);
  function setTempo(value) {
    show = !!value;
    node.style.setProperty('--mp-rate', show ? '1.55' : '1');
  }
  function motionChanged() {
    if (reduce.matches) {
      for (const effect of node.getAnimations({subtree:true})) effect.cancel();
      stopReplay();
    }
    changeMotion();
  }

  const button = one('button'), face = one('span');
  let x = 0, y = 0, vx = 0, vy = 0, targetX = 0, targetY = 0, frame, last;
  function step(now) {
    const dt = Math.min(.032,Math.max(0,(now-last)/1000))/speed();
    last = now;
    vx += (26.7*(targetX-x)-4.1*vx)/.2*dt;
    vy += (26.7*(targetY-y)-4.1*vy)/.2*dt;
    x += vx*dt;
    y += vy*dt;
    if (Math.hypot(x-targetX,y-targetY,vx,vy)<.05) {
      x = targetX; y = targetY;
      vx = vy = 0;
      frame = null;
    } else frame = requestAnimationFrame(step);
    face.style.transform = 'translate('+x+'px,'+y+'px)';
  }
  function attract(dx,dy) {
    if (reduce.matches) return;
    const factor = intensity*Math.max(0,1-Math.hypot(dx,dy)/range);
    targetX = dx*factor;
    targetY = dy*factor;
    if (frame==null) {
      last = performance.now();
      frame = requestAnimationFrame(step);
    }
  }
  on(button,'pointermove',e=>{
    stopReplay();
    const box = button.getBoundingClientRect();
    attract(e.clientX-box.left-box.width/2,e.clientY-box.top-box.height/2);
  });
  for (const type of ['pointercancel','pointerleave','pointerup']) on(button,type,()=>attract(0,0));
  on(button,'click',()=>{
    const saved = button.getAttribute('aria-pressed')!=='true';
    button.setAttribute('aria-pressed',String(saved));
    one('b').textContent = saved ? '已收藏' : '收藏';
    attract(0,0);
  });
  function changeMotion() {
    cancelAnimationFrame(frame);
    frame = null;
    x = y = targetX = targetY = vx = vy = 0;
    face.style.transform = '';
  }
  cleanup(changeMotion);
  function play() {
    if (reduce.matches) return;
    attract(45,-22);
    later(440,()=>attract(-45,15));
    later(900,()=>attract(0,0));
  }

  setTempo(show);
  on(reduce, 'change', motionChanged);
  return {
    setTempo, replay() { stopReplay(); play(); },
    destroy() {
      life.abort();
      stopReplay();
      for (const effect of node.getAnimations({subtree:true})) effect.cancel();
    }
  };
}
/* @end */

function mountDemo(root, params) {
  const tools = root.querySelector('.mp-tools');
  tools.hidden = params.has('embed');
  const demo = mountMagnetic(root.querySelector('.mp-magnetic'), {show:params.has('show')});
  const [replay, tempo] = tools.querySelectorAll('button');
  replay.onclick = () => demo.replay();
  tempo.setAttribute('aria-pressed', String(params.has('show')));
  tempo.onclick = () => {
    const slow = tempo.getAttribute('aria-pressed') !== 'true';
    tempo.setAttribute('aria-pressed', String(slow));
    demo.setTempo(slow);
  };
  if (params.has('replay')) demo.replay();
  return { ...demo, destroy() { replay.onclick = tempo.onclick = null; demo.destroy(); } };
}

document.currentScript.preview = { mountDemo,
  html: "<main class=\"mp-stage\">\n<!-- @part magnetic -->\n<div class=\"mp-magnetic\">\n  <button type=\"button\" aria-pressed=\"false\" aria-label=\"收藏\">\n    <span><svg width=\"20\" height=\"20\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M12 2c0 6 4 10 10 10-6 0-10 4-10 10 0-6-4-10-10-10 6 0 10-4 10-10Z\"/></svg><svg width=\"20\" height=\"20\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M4 12l5 5L20 6\"/></svg><b>收藏</b></span>\n  </button>\n</div>\n<!-- @end -->\n</main>\n<footer class=\"mp-tools\"><button type=\"button\">重播</button><button type=\"button\" aria-pressed=\"false\">慢速演示</button></footer>",
  css: "body { margin:0; background:#f2f1ed; }\n.mp-stage { position:absolute; inset:0; display:grid; place-items:center; container-type:size; background:#f2f1ed; overflow:hidden; }\nbody:has(.mp-tools:not([hidden])) .mp-stage { bottom:56px; }\n.mp-tools:not([hidden]) { position:fixed; inset:auto 0 0; height:56px; display:flex; align-items:center; justify-content:center; gap:8px; background:white; }\n.mp-tools button { font:14px system-ui; background:#f0f1f3; color:#24252a; border:0; border-radius:9px; padding:10px 18px; cursor:pointer; }\n.mp-tools [aria-pressed=true] { background:#222; color:white; }\n/* @part magnetic */\n.mp-magnetic {\n  position:relative;\n  color:#202127;\n  font:400 clamp(10px,min(3.6cqw,5.35cqh),24px)/1.45 system-ui, \"Microsoft YaHei\", sans-serif;\n  &, & * { box-sizing:border-box; }\n  & button, & input { color:inherit; font:inherit; }\n  & button { display:inline-flex; align-items:center; justify-content:center; border:0; background:none; padding:0; cursor:pointer; }\n  & button:disabled { cursor:default; }\n  & :focus-visible { outline:2px solid #4689ff; outline-offset:3px; }\n  & svg { display:block; flex:none; }\n  & svg:not(.art) { width:1.25em; height:1.25em; }\n  & button { width:15em; height:10em; border-radius:4em; }\n  & span { display:flex; align-items:center; justify-content:center; gap:.65em; background:#1c1b1b; color:#fff; width:9em; height:3.7em; border-radius:2em; pointer-events:none; box-shadow:0 .55em .95em #16161424; }\n  & b { font-weight:520; }\n  & [aria-pressed=true] span { color:#1d211e; background:#cbf074; }\n  & [aria-pressed=true] svg:first-child, & [aria-pressed=false] svg+svg { display:none; }\n}\n@media (prefers-reduced-motion:reduce) {\n  .mp-magnetic, .mp-magnetic * { animation:none !important; transition:none !important; }\n}\n/* @end */\n"
};
})();
