// 由组件独立页生成，请勿手改
(() => {
/* @part toolbar-dynamic */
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
function mountToolbarDynamic(node, {show = false} = {}) {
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
  }

  const short = one('.short'), long = one('.long'), input = one('input');
  const launch = one('[aria-expanded]');
  function setOpen(open,focus = true) {
    short.hidden = open;
    long.hidden = !open;
    launch.setAttribute('aria-expanded',String(open));
    if (focus) (open ? input : launch).focus({preventScroll:true});
    if (open) tween(input,[{opacity:0},{opacity:1}],155);
  }
  on(launch,'click',()=>setOpen(true));
  on(one('.long button'),'click',()=>setOpen(false));
  on(node,'keydown',e=>{
    if (e.key==='Escape' && !e.isComposing && !long.hidden) {
      e.preventDefault();
      e.stopPropagation();
      setOpen(false);
    }
  });
  on(document,'pointerdown',e=>{
    if (!long.hidden && !e.composedPath().includes(node)) setOpen(false,false);
  });
  function play() { setOpen(long.hidden,false); }

  setTempo(show);
  on(reduce, 'change', motionChanged);
  return {
    setOpen, setTempo, replay() { play(); },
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
  const demo = mountToolbarDynamic(root.querySelector('.mp-toolbar-dynamic'), {show:params.has('show')});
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
  html: "<main class=\"mp-stage\">\n<!-- @part toolbar-dynamic -->\n<div class=\"mp-toolbar-dynamic\">\n  <div class=\"short\">\n    <button type=\"button\" aria-label=\"个人资料\" disabled><svg width=\"20\" height=\"20\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M16 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0ZM4 21a8 6 0 1 1 16 0\"/></svg></button>\n    <button type=\"button\" aria-label=\"搜索笔记\" aria-expanded=\"false\"><svg width=\"20\" height=\"20\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0Zm-2 5 6 6\"/></svg></button>\n  </div>\n  <div class=\"long\" hidden>\n    <button type=\"button\" aria-label=\"返回\"><svg width=\"20\" height=\"20\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M20 12H4m7-7-7 7 7 7\"/></svg></button>\n    <input type=\"search\" placeholder=\"搜索笔记\" aria-label=\"搜索笔记\">\n  </div>\n</div>\n<!-- @end -->\n</main>\n<footer class=\"mp-tools\"><button type=\"button\">重播</button><button type=\"button\" aria-pressed=\"false\">慢速演示</button></footer>",
  css: "body { margin:0; background:#edeef1; }\n.mp-stage { position:absolute; inset:0; display:grid; place-items:center; container-type:size; background:#edeef1; overflow:hidden; }\nbody:has(.mp-tools:not([hidden])) .mp-stage { bottom:56px; }\n.mp-tools:not([hidden]) { position:fixed; inset:auto 0 0; height:56px; display:flex; align-items:center; justify-content:center; gap:8px; background:white; }\n.mp-tools button { font:14px system-ui; background:#f0f1f3; color:#24252a; border:0; border-radius:9px; padding:10px 18px; cursor:pointer; }\n.mp-tools [aria-pressed=true] { background:#222; color:white; }\n/* @part toolbar-dynamic */\n.mp-toolbar-dynamic {\n  position:relative;\n  color:#202127;\n  font:400 clamp(10px,min(3.6cqw,5.35cqh),24px)/1.45 system-ui, \"Microsoft YaHei\", sans-serif;\n  &, & * { box-sizing:border-box; }\n  & button, & input { color:inherit; font:inherit; }\n  & button { display:inline-flex; align-items:center; justify-content:center; border:0; background:none; padding:0; cursor:pointer; }\n  & button:disabled { cursor:default; }\n  & :focus-visible { outline:2px solid #4689ff; outline-offset:3px; }\n  & svg { display:block; flex:none; }\n  & svg:not(.art) { width:1.25em; height:1.25em; }\n  width:6.125em; max-width:90cqw; background:white; padding:.5em; border-radius:.9em; box-shadow:0 0 0 1px #0001,0 .5em 1.6em #0000000c; transition:width calc(.2s * var(--mp-rate)) cubic-bezier(.2,.8,.3,1.05);\n  &:has(.short[hidden]) { width:18.75em; }\n  & div:not([hidden]) { display:flex; gap:.5em; overflow:hidden; padding:.25em; margin:-.25em; }\n  & button { border-radius:.55em; height:2.3em; flex:0 0 2.3em; }\n  & button:disabled { color:#94979c; }\n  & button:enabled:hover { background:#f1f1f2; }\n  & input { min-width:0; width:100%; border:1px solid #ddd; border-radius:.55em; padding:0 .6em; font-size:.93em; }\n  & input:focus { outline-offset:0; }\n}\n@media (prefers-reduced-motion:reduce) {\n  .mp-toolbar-dynamic, .mp-toolbar-dynamic * { animation:none !important; transition:none !important; }\n}\n/* @end */\n"
};
})();
