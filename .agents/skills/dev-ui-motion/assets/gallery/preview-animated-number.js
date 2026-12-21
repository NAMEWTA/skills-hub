// 由组件独立页生成，请勿手改
(() => {
/* @part animated-number */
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
function mountAnimatedNumber(node, {show = false, value = 9840, step = 500} = {}) {
  const life = new AbortController();
  const on = (el, type, fn) => el.addEventListener(type, fn, {signal:life.signal});
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const one = selector => node.querySelector(selector);
  const all = selector => Array.from(node.querySelectorAll(selector));
  const cleanup = fn => life.signal.addEventListener('abort', fn, {once:true});
  const speed = () => show ? 1.55 : 1;
  function setTempo(value) {
    show = !!value;
    node.style.setProperty('--mp-rate', show ? '1.55' : '1');
  }
  function motionChanged() {
    if (reduce.matches) {
      for (const effect of node.getAnimations({subtree:true})) effect.cancel();
    }
  }

  const out = one('output'), buttons = all('button');
  let goal = value, x = goal, v = 0, last, frame;
  const format = n => Math.round(n).toLocaleString('zh-CN');
  function draw() { out.textContent = format(x); }
  function tick(now) {
    const dt = Math.min(.032, (now-last)/1000) / speed();
    last = now;
    v += ((goal-x)*190 - v*24)*dt;
    x += v*dt;
    if (Math.abs(goal-x) + Math.abs(v) < .1 || reduce.matches) {
      x = goal; v = 0; frame = 0;
    } else frame = requestAnimationFrame(tick);
    draw();
  }
  function set(n) {
    if (!Number.isFinite(n)) return;
    goal = n;
    out.setAttribute('aria-label',format(n));
    out.setAttribute('aria-live','off');
    if (reduce.matches) { x = goal; v = 0; draw(); }
    else if (!frame && goal !== x) {
      last = performance.now(); frame = requestAnimationFrame(tick);
    }
  }
  function play() { set(goal+step); }
  on(buttons[0],'click',()=>set(goal-step));
  on(buttons[1],'click',play);
  set(value); draw();
  cleanup(()=>cancelAnimationFrame(frame));

  setTempo(show);
  on(reduce, 'change', motionChanged);
  return {
    set, setTempo, replay() { play(); },
    destroy() {
      life.abort();
      for (const effect of node.getAnimations({subtree:true})) effect.cancel();
    }
  };
}
/* @end */

function mountDemo(root, params) {
  const tools = root.querySelector('.mp-tools');
  tools.hidden = params.has('embed');
  const demo = mountAnimatedNumber(root.querySelector('.mp-animated-number'), {show:params.has('show')});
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
  html: "<main class=\"mp-stage\">\n<!-- @part animated-number -->\n<div class=\"mp-animated-number\">\n  <small>本月阅读量</small>\n  <output></output>\n  <div><button type=\"button\" aria-label=\"减少 500\"><svg width=\"20\" height=\"20\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M5 12h14\"/></svg></button><span>每次 500</span><button type=\"button\" aria-label=\"增加 500\"><svg width=\"20\" height=\"20\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M12 5v14M5 12h14\"/></svg></button></div>\n</div>\n<!-- @end -->\n</main>\n<footer class=\"mp-tools\"><button type=\"button\">重播</button><button type=\"button\" aria-pressed=\"false\">慢速演示</button></footer>",
  css: "body { margin:0; background:#e4ece9; }\n.mp-stage { position:absolute; inset:0; display:grid; place-items:center; container-type:size; background:#e4ece9; overflow:hidden; }\nbody:has(.mp-tools:not([hidden])) .mp-stage { bottom:56px; }\n.mp-tools:not([hidden]) { position:fixed; inset:auto 0 0; height:56px; display:flex; align-items:center; justify-content:center; gap:8px; background:white; }\n.mp-tools button { font:14px system-ui; background:#f0f1f3; color:#24252a; border:0; border-radius:9px; padding:10px 18px; cursor:pointer; }\n.mp-tools [aria-pressed=true] { background:#222; color:white; }\n/* @part animated-number */\n.mp-animated-number {\n  position:relative;\n  color:#202127;\n  font:400 clamp(10px,min(3.6cqw,5.35cqh),24px)/1.45 system-ui, \"Microsoft YaHei\", sans-serif;\n  &, & * { box-sizing:border-box; }\n  & button, & input { color:inherit; font:inherit; }\n  & button { display:inline-flex; align-items:center; justify-content:center; border:0; background:none; padding:0; cursor:pointer; }\n  & button:disabled { cursor:default; }\n  & :focus-visible { outline:2px solid #4689ff; outline-offset:3px; }\n  & svg { display:block; flex:none; }\n  & svg:not(.art) { width:1.25em; height:1.25em; }\n  width:min(21em,91cqw); padding:1.45em; background:#fff; border:1px solid #171a2214; border-radius:1.2em; box-shadow:0 .8em 2.5em #20294210;\n  & small { color:#62656f; font-size:.88em; }\n  & output { display:flex; align-items:center; font:520 2.65em/1.2 system-ui; letter-spacing:-.045em; font-variant-numeric:tabular-nums; margin:.24em 0 .46em; }\n  & div { display:flex; align-items:center; justify-content:space-between; color:#606573; font-size:.9em; }\n  & button { width:3em; height:3em; border-radius:50%; background:#f0f2f6; }\n  & button:last-child { background:#142622; color:white; }\n}\n@media (prefers-reduced-motion:reduce) {\n  .mp-animated-number, .mp-animated-number * { animation:none !important; transition:none !important; }\n}\n/* @end */\n"
};
})();
