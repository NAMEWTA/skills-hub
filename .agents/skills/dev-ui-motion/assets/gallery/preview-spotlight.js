// 由组件独立页生成，请勿手改
(() => {
/* @part spotlight */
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
function mountSpotlight(node, {show = false, size = 200} = {}) {
  const life = new AbortController();
  const on = (el, type, fn) => el.addEventListener(type, fn, {signal:life.signal});
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const one = selector => node.querySelector(selector);
  const speed = () => show ? 1.55 : 1;
  function tween(el, frames, ms, delay = 0, easing = 'cubic-bezier(.22,.85,.28,1)') {
    if (reduce.matches) return;
    return el.animate(frames, {duration:ms*speed(), delay:delay*speed(), easing, fill:'backwards'});
  }
  function setTempo(value) {
    show = !!value;
    node.style.setProperty('--mp-rate', show ? '1.55' : '1');
  }
  function motionChanged() {
    if (reduce.matches) {
      for (const effect of node.getAnimations({subtree:true})) effect.cancel();
    }
    changeMotion();
  }

  const button = one('button'), light = one('i');
  node.style.setProperty('--diameter',size+'px');
  let sweep;
  function center() {
    sweep?.cancel();
    light.style.left = '50%';
    light.style.top = '50%';
    button.classList.remove('lit');
  }
  function move(e) {
    if (reduce.matches || button.getAttribute('aria-pressed')==='true') return;
    sweep?.cancel();
    const box = button.getBoundingClientRect();
    light.style.left = (e.clientX-box.left)+'px';
    light.style.top = (e.clientY-box.top)+'px';
    button.classList.add('lit');
  }
  on(button,'pointermove',move);
  on(button,'pointerleave',center);
  on(button,'pointercancel',center);
  on(button,'click',()=>{
    center();
    button.setAttribute('aria-pressed',String(button.getAttribute('aria-pressed')!=='true'));
  });
  function changeMotion() { center(); }
  function play() {
    center();
    sweep = tween(light,[{left:'12%',opacity:0},{left:'50%',opacity:1},{left:'88%',opacity:0}],1250,0,'ease-in-out');
  }

  setTempo(show);
  on(reduce, 'change', motionChanged);
  return {
    setTempo, replay() { play(); },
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
  const demo = mountSpotlight(root.querySelector('.mp-spotlight'), {show:params.has('show')});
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
  html: "<main class=\"mp-stage\">\n<!-- @part spotlight -->\n<div class=\"mp-spotlight\">\n  <button type=\"button\" aria-label=\"固定聚光\" aria-pressed=\"false\">\n    <i aria-hidden=\"true\"></i>\n    <svg width=\"20\" height=\"20\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M12 2c0 6 4 10 10 10-6 0-10 4-10 10 0-6-4-10-10-10 6 0 10-4 10-10Z\"/></svg><strong>观星计划</strong><small>天琴座　/　北纬 36°</small>\n  </button>\n</div>\n<!-- @end -->\n</main>\n<footer class=\"mp-tools\"><button type=\"button\">重播</button><button type=\"button\" aria-pressed=\"false\">慢速演示</button></footer>",
  css: "body { margin:0; background:#242631; }\n.mp-stage { position:absolute; inset:0; display:grid; place-items:center; container-type:size; background:#242631; overflow:hidden; }\nbody:has(.mp-tools:not([hidden])) .mp-stage { bottom:56px; }\n.mp-tools:not([hidden]) { position:fixed; inset:auto 0 0; height:56px; display:flex; align-items:center; justify-content:center; gap:8px; background:white; }\n.mp-tools button { font:14px system-ui; background:#f0f1f3; color:#24252a; border:0; border-radius:9px; padding:10px 18px; cursor:pointer; }\n.mp-tools [aria-pressed=true] { background:#222; color:white; }\n/* @part spotlight */\n.mp-spotlight {\n  position:relative;\n  color:#202127;\n  font:400 clamp(10px,min(3.6cqw,5.35cqh),24px)/1.45 system-ui, \"Microsoft YaHei\", sans-serif;\n  &, & * { box-sizing:border-box; }\n  & button, & input { color:inherit; font:inherit; }\n  & button { display:inline-flex; align-items:center; justify-content:center; border:0; background:none; padding:0; cursor:pointer; }\n  & button:disabled { cursor:default; }\n  & :focus-visible { outline:2px solid #4689ff; outline-offset:3px; }\n  & svg { display:block; flex:none; }\n  & svg:not(.art) { width:1.25em; height:1.25em; }\n  & button { overflow:hidden; isolation:isolate; position:relative; flex-direction:column; align-items:flex-start; padding:1.7em; width:min(21em,88cqw); height:12em; color:white; background:radial-gradient(#ffffff30 .065em,transparent .08em) 0 0 /.9em .9em,#12131a; border-radius:1.25em; box-shadow:inset 0 0 0 1px #ffffff25; }\n  & i { width:var(--diameter); aspect-ratio:1; position:absolute; left:50%; top:50%; translate:-50% -50%; background:radial-gradient(circle,#7798ffb0,#5262c666 45%,transparent 72%); opacity:0; z-index:-1; pointer-events:none; transition:opacity calc(.2s * var(--mp-rate)); }\n  & .lit i, & [aria-pressed=true] i, & :focus-visible i { opacity:1; }\n  & svg { font-size:1.7em; margin-bottom:auto; }\n  & strong { font-size:1.4em; }\n  & small { color:#dadbea; margin-top:.38em; }\n}\n@media (prefers-reduced-motion:reduce) {\n  .mp-spotlight, .mp-spotlight * { animation:none !important; transition:none !important; }\n}\n/* @end */\n"
};
})();
