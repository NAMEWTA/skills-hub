// 由组件独立页生成，请勿手改
(() => {
/* @part text-shimmer */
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
function mountTextShimmer(node, {show = false, duration = 2000, spread = 2} = {}) {
  const life = new AbortController();
  const on = (el, type, fn) => el.addEventListener(type, fn, {signal:life.signal});
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const one = selector => node.querySelector(selector);
  const speed = () => show ? 1.55 : 1;
  const chars = text => Array.from(new Intl.Segmenter(undefined, {granularity:'grapheme'}).segment(text), p => p.segment);
  function setTempo(value) {
    show = !!value;
    node.style.setProperty('--mp-rate', show ? '1.55' : '1');
    changeTempo();
  }
  function motionChanged() {
    if (reduce.matches) {
      for (const effect of node.getAnimations({subtree:true})) effect.cancel();
    }
    changeMotion();
  }

  const control = one('button');
  let animations = [], paused = false;
  control.style.setProperty('--spread',Math.max(16,chars(control.textContent).length*spread)+'px');
  function build() {
    animations.push(control.animate({backgroundPositionX:['100%','0%']},{duration,iterations:Infinity,easing:'linear'}));
  }
  function sync() {
    for (const anim of animations) {
      anim.playbackRate = 1/speed();
      if (paused || reduce.matches) anim.pause();
      else anim.play();
    }
    control.setAttribute('aria-pressed',String(paused));
  }
  function changeMotion() { if (!reduce.matches) start(); }
  function changeTempo() { sync(); }
  function start() {
    for (const anim of animations) anim.cancel();
    animations = [];
    if (!reduce.matches) build();
    sync();
  }
  function play() { paused = false; start(); }
  on(control,'click',()=>{ paused = !paused; sync(); });
  start();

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
  const demo = mountTextShimmer(root.querySelector('.mp-text-shimmer'), {show:params.has('show')});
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
  html: "<main class=\"mp-stage\">\n<!-- @part text-shimmer -->\n<div class=\"mp-text-shimmer\">\n  <button type=\"button\" aria-label=\"正在分析，暂停流光\">正在分析图像</button>\n</div>\n<!-- @end -->\n</main>\n<footer class=\"mp-tools\"><button type=\"button\">重播</button><button type=\"button\" aria-pressed=\"false\">慢速演示</button></footer>",
  css: "body { margin:0; background:#0e1117; }\n.mp-stage { position:absolute; inset:0; display:grid; place-items:center; container-type:size; background:#0e1117; overflow:hidden; }\nbody:has(.mp-tools:not([hidden])) .mp-stage { bottom:56px; }\n.mp-tools:not([hidden]) { position:fixed; inset:auto 0 0; height:56px; display:flex; align-items:center; justify-content:center; gap:8px; background:white; }\n.mp-tools button { font:14px system-ui; background:#f0f1f3; color:#24252a; border:0; border-radius:9px; padding:10px 18px; cursor:pointer; }\n.mp-tools [aria-pressed=true] { background:#222; color:white; }\n/* @part text-shimmer */\n.mp-text-shimmer {\n  position:relative;\n  color:#202127;\n  font:400 clamp(10px,min(3.6cqw,5.35cqh),24px)/1.45 system-ui, \"Microsoft YaHei\", sans-serif;\n  &, & * { box-sizing:border-box; }\n  & button, & input { color:inherit; font:inherit; }\n  & button { display:inline-flex; align-items:center; justify-content:center; border:0; background:none; padding:0; cursor:pointer; }\n  & button:disabled { cursor:default; }\n  & :focus-visible { outline:2px solid #4689ff; outline-offset:3px; }\n  & svg { display:block; flex:none; }\n  & svg:not(.art) { width:1.25em; height:1.25em; }\n  & button { font-size:2em; min-height:2em; font-weight:600; letter-spacing:.015em; color:#b0b4bf;\n    background:linear-gradient(100deg,#8e93a1 calc(50% - var(--spread)),#fff 50%,#8e93a1 calc(50% + var(--spread))) 100% center/250% 100%;\n    background-clip:text; -webkit-text-fill-color:transparent; }\n  @media (forced-colors:active) { & button { -webkit-text-fill-color:ButtonText; } }\n}\n@media (prefers-reduced-motion:reduce) {\n  .mp-text-shimmer, .mp-text-shimmer * { animation:none !important; transition:none !important; }\n}\n/* @end */\n"
};
})();
