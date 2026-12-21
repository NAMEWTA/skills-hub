// 由组件独立页生成，请勿手改
(() => {
/* @part tilt */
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
function mountTilt(node, {show = false, rotationFactor = 15, reverse = false} = {}) {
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

  const card = one('.paper'), region = one('button');
  function turn(x,y) {
    const a = reduce.matches ? 0 : rotationFactor*(reverse ? -1 : 1);
    card.style.transform = 'rotateX('+y*a+'deg) rotateY('+(-x*a)+'deg)';
  }
  on(region,'pointermove',e=>{
    stopReplay();
    const r = region.getBoundingClientRect();
    turn(2*(e.clientX-r.left)/r.width-1,2*(e.clientY-r.top)/r.height-1);
  });
  function reset() { turn(0,0); }
  for (const type of ['pointercancel','pointerleave','blur']) on(region,type,reset);
  function changeMotion() { reset(); }
  function play() {
    stopReplay();
    if (reduce.matches) return;
    turn(-1,-.6);
    later(340,()=>turn(.85,.7));
    later(740,reset);
  }
  on(region,'click',play);
  on(region,'pointerdown',reset);
  cleanup(reset);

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
  const demo = mountTilt(root.querySelector('.mp-tilt'), {show:params.has('show')});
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
  html: "<main class=\"mp-stage\">\n<!-- @part tilt -->\n<div class=\"mp-tilt\">\n  <button type=\"button\" aria-label=\"倾斜预览，山野放映会入场券\">\n    <span class=\"paper\">\n      <small>山野放映会　/　入场券</small>\n      <strong>夜 航</strong>\n      <span class=\"date\">09 / 28　　19:30</span>\n      <svg class=\"art\" viewBox=\"-50 -50 100 100\" aria-hidden=\"true\" style=\"background:#d6ccf6\"><g stroke=\"#342066\" fill=\"none\" stroke-width=\"3\"><ellipse transform=\"rotate(0)\" rx=\"14\" ry=\"32\"/><ellipse transform=\"rotate(22.5)\" rx=\"14\" ry=\"32\"/><ellipse transform=\"rotate(45)\" rx=\"14\" ry=\"32\"/><ellipse transform=\"rotate(67.5)\" rx=\"14\" ry=\"32\"/><ellipse transform=\"rotate(90)\" rx=\"14\" ry=\"32\"/><ellipse transform=\"rotate(112.5)\" rx=\"14\" ry=\"32\"/><ellipse transform=\"rotate(135)\" rx=\"14\" ry=\"32\"/><ellipse transform=\"rotate(157.5)\" rx=\"14\" ry=\"32\"/></g></svg>\n    </span>\n  </button>\n</div>\n<!-- @end -->\n</main>\n<footer class=\"mp-tools\"><button type=\"button\">重播</button><button type=\"button\" aria-pressed=\"false\">慢速演示</button></footer>",
  css: "body { margin:0; background:#f2eff8; }\n.mp-stage { position:absolute; inset:0; display:grid; place-items:center; container-type:size; background:#f2eff8; overflow:hidden; }\nbody:has(.mp-tools:not([hidden])) .mp-stage { bottom:56px; }\n.mp-tools:not([hidden]) { position:fixed; inset:auto 0 0; height:56px; display:flex; align-items:center; justify-content:center; gap:8px; background:white; }\n.mp-tools button { font:14px system-ui; background:#f0f1f3; color:#24252a; border:0; border-radius:9px; padding:10px 18px; cursor:pointer; }\n.mp-tools [aria-pressed=true] { background:#222; color:white; }\n/* @part tilt */\n.mp-tilt {\n  position:relative;\n  color:#202127;\n  font:400 clamp(10px,min(3.6cqw,5.35cqh),24px)/1.45 system-ui, \"Microsoft YaHei\", sans-serif;\n  &, & * { box-sizing:border-box; }\n  & button, & input { color:inherit; font:inherit; }\n  & button { display:inline-flex; align-items:center; justify-content:center; border:0; background:none; padding:0; cursor:pointer; }\n  & button:disabled { cursor:default; }\n  & :focus-visible { outline:2px solid #4689ff; outline-offset:3px; }\n  & svg { display:block; flex:none; }\n  & svg:not(.art) { width:1.25em; height:1.25em; }\n  & button { perspective:1000px; color:#27213d; }\n  & .paper { display:grid; justify-items:start; align-content:space-between; width:min(20em,85cqw); height:12em; background:#d6ccf6; padding:1.3em; border-radius:.85em; transform-style:preserve-3d; box-shadow:0 1em 2em #26194830; transition:transform calc(.22s * var(--mp-rate)) ease-out; }\n  & strong { font-size:2.65em; font-weight:840; letter-spacing:-.07em; transform:translateZ(18px); }\n  & small, & .date { font-size:.82em; font-weight:550; }\n  & .art { width:9.6em; position:absolute; right:.25em; top:1.2em; pointer-events:none; }\n  & .date { font-family:ui-monospace,monospace; }\n}\n@media (prefers-reduced-motion:reduce) {\n  .mp-tilt, .mp-tilt * { animation:none !important; transition:none !important; }\n}\n/* @end */\n"
};
})();
