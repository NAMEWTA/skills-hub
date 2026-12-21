// 由组件独立页生成，请勿手改
(() => {
/* @part carousel */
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
function mountCarousel(node, {show = false, initialIndex = 0, disableDrag = false} = {}) {
  const life = new AbortController();
  const on = (el, type, fn) => el.addEventListener(type, fn, {signal:life.signal});
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const one = selector => node.querySelector(selector);
  const all = selector => Array.from(node.querySelectorAll(selector));
  const cleanup = fn => life.signal.addEventListener('abort', fn, {once:true});
  function setTempo(value) {
    show = !!value;
    node.style.setProperty('--mp-rate', show ? '1.55' : '1');
  }
  function motionChanged() {
    if (reduce.matches) {
      for (const effect of node.getAnimations({subtree:true})) effect.cancel();
    }
  }

  const view = one('.viewport'), strip = one('.strip');
  const pages = all('figure'), dots = all('.dot');
  const prev = one('button:first-child'), next = one('button:last-child');
  let index = 0, pointer, start;
  function select(i) {
    index = Math.max(0,Math.min(pages.length-1,i));
    strip.style.transition = '';
    strip.style.transform = 'translateX('+(-100*index)+'%)';
    prev.disabled = index===0;
    next.disabled = index===pages.length-1;
    dots.forEach((el,k)=>el.setAttribute('aria-current',String(k===index)));
    pages.forEach((el,k)=>el.inert = k!==index);
  }
  on(prev,'click',()=>select(index-1));
  on(next,'click',()=>select(index+1));
  dots.forEach((el,i)=>on(el,'click',()=>select(i)));
  on(node,'keydown',e=>{
    if (e.key!=='ArrowLeft' && e.key!=='ArrowRight') return;
    e.preventDefault();
    select(index+(e.key==='ArrowLeft' ? -1 : 1));
  });
  on(view,'pointerdown',e=>{
    if (disableDrag || pointer!=null || e.button!==0) return;
    pointer = e.pointerId;
    start = e.clientX;
    view.setPointerCapture(pointer);
    strip.style.transition = 'none';
  });
  on(view,'pointermove',e=>{
    if (pointer!==e.pointerId) return;
    strip.style.transform = 'translateX(calc('+(-100*index)+'% + '+((e.clientX-start)*.28)+'px))';
  });
  function finish(e) {
    if (pointer!==e.pointerId) return;
    pointer = null;
    const delta = e.type==='pointerup' ? e.clientX-start : 0;
    select(index-(Math.abs(delta)>=10 ? Math.sign(delta) : 0));
  }
  for (const type of ['pointerup','lostpointercapture','pointercancel']) on(view,type,finish);
  cleanup(()=>{
    if (pointer!=null && view.hasPointerCapture(pointer)) view.releasePointerCapture(pointer);
    strip.style.transition = '';
  });
  select(initialIndex);
  function play() { select((index+1)%pages.length); }

  setTempo(show);
  on(reduce, 'change', motionChanged);
  return {
    select, setTempo, replay() { play(); },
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
  const demo = mountCarousel(root.querySelector('.mp-carousel'), {show:params.has('show')});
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
  html: "<main class=\"mp-stage\">\n<!-- @part carousel -->\n<div class=\"mp-carousel\">\n  <div class=\"viewport\" role=\"group\" aria-label=\"山野画册\" tabindex=\"0\">\n    <div class=\"strip\">\n      <figure><svg class=\"art\" viewBox=\"0 0 400 250\" aria-hidden=\"true\" preserveAspectRatio=\"xMidYMid slice\"><rect width=\"400\" height=\"250\" fill=\"#fae2c3\"/><g><circle cx=\"239\" cy=\"98\" r=\"43\" fill=\"#e67437\"/><path d=\"M0 126 63 99 87 104 189 52 233 103 249 100 320 142 400 92V250H0Z\" fill=\"#afbc91\"/><path d=\"M0 83Q88 134 143 132T255 142Q289 150 400 111V250H0\" fill=\"#478177\"/><path d=\"M0 153Q94 133 223 165T400 137V250H0\" fill=\"#0e4540\"/><path d=\"M252 159C135 172 242 178 156 192S55 220 20 250H170C115 227 130 212 195 195S161 173 252 159\" fill=\"#fae2c3\"/><path d=\"m60 71 6-1 5 5 7-6 6 1m35-33 7 1 4 4 5-5 7-1m-52 17 4 1 4 3 4-4 5-1\" stroke=\"#0e4540\" stroke-width=\"2\" fill=\"none\"/></g></svg><figcaption>春日 · 溪谷</figcaption></figure>\n      <figure><svg class=\"art\" viewBox=\"0 0 400 250\" aria-hidden=\"true\" preserveAspectRatio=\"xMidYMid slice\"><rect width=\"400\" height=\"250\" fill=\"#ffc392\"/><g><circle cx=\"267\" cy=\"80\" r=\"43\" fill=\"#faf5ce\"/><path d=\"M0 126 63 99 87 104 189 52 233 103 249 100 320 142 400 92V250H0Z\" fill=\"#ea7645\"/><path d=\"M0 83Q88 134 143 132T255 142Q289 150 400 111V250H0\" fill=\"#b64136\"/><path d=\"M0 153Q94 133 223 165T400 137V250H0\" fill=\"#42223c\"/><path d=\"M252 159C135 172 242 178 156 192S55 220 20 250H170C115 227 130 212 195 195S161 173 252 159\" fill=\"#ffc392\"/><path d=\"m60 71 6-1 5 5 7-6 6 1m35-33 7 1 4 4 5-5 7-1m-52 17 4 1 4 3 4-4 5-1\" stroke=\"#42223c\" stroke-width=\"2\" fill=\"none\"/></g></svg><figcaption>秋日 · 赤霞</figcaption></figure>\n      <figure><svg class=\"art\" viewBox=\"0 0 400 250\" aria-hidden=\"true\" preserveAspectRatio=\"xMidYMid slice\"><rect width=\"400\" height=\"250\" fill=\"#211f40\"/><g transform=\"translate(400) scale(-1 1)\"><circle cx=\"225\" cy=\"107\" r=\"43\" fill=\"#faefce\"/><path d=\"M0 126 63 99 87 104 189 52 233 103 249 100 320 142 400 92V250H0Z\" fill=\"#64618a\"/><path d=\"M0 83Q88 134 143 132T255 142Q289 150 400 111V250H0\" fill=\"#4a406b\"/><path d=\"M0 153Q94 133 223 165T400 137V250H0\" fill=\"#13152e\"/><path d=\"M252 159C135 172 242 178 156 192S55 220 20 250H170C115 227 130 212 195 195S161 173 252 159\" fill=\"#211f40\"/><path d=\"m60 71 6-1 5 5 7-6 6 1m35-33 7 1 4 4 5-5 7-1m-52 17 4 1 4 3 4-4 5-1\" stroke=\"#13152e\" stroke-width=\"2\" fill=\"none\"/></g></svg><figcaption>冬日 · 暮色</figcaption></figure>\n    </div>\n  </div>\n  <div class=\"arrows\">\n    <button type=\"button\" aria-label=\"上一幅\"><svg width=\"20\" height=\"20\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M15 5l-7 7 7 7\"/></svg></button>\n    <button class=\"dot\" type=\"button\" aria-label=\"第 1 幅\"></button>\n    <button class=\"dot\" type=\"button\" aria-label=\"第 2 幅\"></button>\n    <button class=\"dot\" type=\"button\" aria-label=\"第 3 幅\"></button>\n    <button type=\"button\" aria-label=\"下一幅\"><svg width=\"20\" height=\"20\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M9 5l7 7-7 7\"/></svg></button>\n  </div>\n</div>\n<!-- @end -->\n</main>\n<footer class=\"mp-tools\"><button type=\"button\">重播</button><button type=\"button\" aria-pressed=\"false\">慢速演示</button></footer>",
  css: "body { margin:0; background:#f1f1ef; }\n.mp-stage { position:absolute; inset:0; display:grid; place-items:center; container-type:size; background:#f1f1ef; overflow:hidden; }\nbody:has(.mp-tools:not([hidden])) .mp-stage { bottom:56px; }\n.mp-tools:not([hidden]) { position:fixed; inset:auto 0 0; height:56px; display:flex; align-items:center; justify-content:center; gap:8px; background:white; }\n.mp-tools button { font:14px system-ui; background:#f0f1f3; color:#24252a; border:0; border-radius:9px; padding:10px 18px; cursor:pointer; }\n.mp-tools [aria-pressed=true] { background:#222; color:white; }\n/* @part carousel */\n.mp-carousel {\n  position:relative;\n  color:#202127;\n  font:400 clamp(10px,min(3.6cqw,5.35cqh),24px)/1.45 system-ui, \"Microsoft YaHei\", sans-serif;\n  &, & * { box-sizing:border-box; }\n  & button, & input { color:inherit; font:inherit; }\n  & button { display:inline-flex; align-items:center; justify-content:center; border:0; background:none; padding:0; cursor:pointer; }\n  & button:disabled { cursor:default; }\n  & :focus-visible { outline:2px solid #4689ff; outline-offset:3px; }\n  & svg { display:block; flex:none; }\n  & svg:not(.art) { width:1.25em; height:1.25em; }\n  width:min(21em,90cqw);\n  & .viewport { overflow:hidden; border-radius:1em; touch-action:pan-y; cursor:grab; user-select:none; }\n  & .viewport:active { cursor:grabbing; }\n  & .strip { display:flex; transition:transform calc(.38s * var(--mp-rate)) cubic-bezier(.18,.77,.3,1); }\n  & figure { margin:0; flex:0 0 100%; position:relative; }\n  & .art { width:100%; height:11.8em; }\n  & figcaption { position:absolute; bottom:.85em; left:1em; font-size:.9em; color:white; text-shadow:0 1px 4px #0009; }\n  & .arrows { display:flex; align-items:center; margin-top:.75em; }\n  & button { width:2.5em; height:2.5em; background:white; border-radius:50%; }\n  & button:first-child { margin-right:auto; }\n  & button:last-child { margin-left:auto; }\n  & button:disabled { opacity:.4; }\n  & .dot { width:1.65em; background:none; }\n  & .dot::before { content:\"\"; background:#c6c7cc; width:.55em; height:.55em; border-radius:50%; }\n  & [aria-current=true]::before { background:#242427; }\n}\n@media (prefers-reduced-motion:reduce) {\n  .mp-carousel, .mp-carousel * { animation:none !important; transition:none !important; }\n}\n/* @end */\n"
};
})();
