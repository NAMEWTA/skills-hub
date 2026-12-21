// 由组件独立页生成，请勿手改
(() => {
/* @part text-loop */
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
function mountTextLoop(node, {show = false, interval = 2000} = {}) {
  const life = new AbortController();
  const on = (el, type, fn) => el.addEventListener(type, fn, {signal:life.signal});
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const one = selector => node.querySelector(selector);
  const all = selector => Array.from(node.querySelectorAll(selector));
  const cleanup = fn => life.signal.addEventListener('abort', fn, {once:true});
  const speed = () => show ? 1.55 : 1;
  function tween(el, frames, ms, delay = 0, easing = 'cubic-bezier(.22,.85,.28,1)') {
    if (reduce.matches) return;
    return el.animate(frames, {duration:ms*speed(), delay:delay*speed(), easing, fill:'backwards'});
  }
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

  const button = one('button'), items = all('i');
  let index = items.findIndex(el=>!el.hidden), paused = false, timer;
  function next() {
    const old = items[index];
    index = (index+1)%items.length;
    const now = items[index];
    items.forEach(el=>{ el.hidden = el !== now; el.getAnimations().forEach(a=>a.cancel()); });
    tween(old,[{visibility:'visible',opacity:1,transform:'translateY(0)'},{visibility:'visible',opacity:0,transform:'translateY(-20px)'}],300);
    tween(now,[{opacity:0,transform:'translateY(20px)'},{opacity:1,transform:'none'}],300);
  }
  function sync() {
    clearInterval(timer);
    button.setAttribute('aria-pressed',String(paused));
    if (!paused && !reduce.matches) timer = setInterval(next,interval*speed());
  }
  function play() { next(); sync(); }
  function changeTempo() { sync(); }
  function changeMotion() { sync(); }
  on(button,'click',()=>{
    if (reduce.matches) next(); else paused = !paused;
    sync();
  });
  cleanup(()=>clearInterval(timer));

  setTempo(show);
  on(reduce, 'change', motionChanged);
  return {
    next, setTempo, replay() { play(); },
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
  const demo = mountTextLoop(root.querySelector('.mp-text-loop'), {show:params.has('show')});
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
  html: "<main class=\"mp-stage\">\n<!-- @part text-loop -->\n<div class=\"mp-text-loop\">\n  <button type=\"button\"><strong>设计</strong><span><i>界面</i><i hidden>动效</i><i hidden>体验</i></span><svg width=\"20\" height=\"20\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M8 5v14M16 5v14\"/></svg></button>\n</div>\n<!-- @end -->\n</main>\n<footer class=\"mp-tools\"><button type=\"button\">重播</button><button type=\"button\" aria-pressed=\"false\">慢速演示</button></footer>",
  css: "body { margin:0; background:#e3eee8; }\n.mp-stage { position:absolute; inset:0; display:grid; place-items:center; container-type:size; background:#e3eee8; overflow:hidden; }\nbody:has(.mp-tools:not([hidden])) .mp-stage { bottom:56px; }\n.mp-tools:not([hidden]) { position:fixed; inset:auto 0 0; height:56px; display:flex; align-items:center; justify-content:center; gap:8px; background:white; }\n.mp-tools button { font:14px system-ui; background:#f0f1f3; color:#24252a; border:0; border-radius:9px; padding:10px 18px; cursor:pointer; }\n.mp-tools [aria-pressed=true] { background:#222; color:white; }\n/* @part text-loop */\n.mp-text-loop {\n  position:relative;\n  color:#202127;\n  font:400 clamp(10px,min(3.6cqw,5.35cqh),24px)/1.45 system-ui, \"Microsoft YaHei\", sans-serif;\n  &, & * { box-sizing:border-box; }\n  & button, & input { color:inherit; font:inherit; }\n  & button { display:inline-flex; align-items:center; justify-content:center; border:0; background:none; padding:0; cursor:pointer; }\n  & button:disabled { cursor:default; }\n  & :focus-visible { outline:2px solid #4689ff; outline-offset:3px; }\n  & svg { display:block; flex:none; }\n  & svg:not(.art) { width:1.25em; height:1.25em; }\n  & button { gap:.38em; font-size:2.1em; font-weight:580; min-height:2em; }\n  & strong { font-weight:inherit; }\n  & span { display:grid; overflow:hidden; color:#165744; }\n  & i { grid-area:1/1; font-style:normal; display:block; }\n  & i[hidden] { visibility:hidden; }\n  & button svg { color:#41675b; width:.6em; height:.6em; }\n  & button[aria-pressed=true] svg { opacity:.45; }\n}\n@media (prefers-reduced-motion:reduce) {\n  .mp-text-loop, .mp-text-loop * { animation:none !important; transition:none !important; }\n}\n/* @end */\n"
};
})();
