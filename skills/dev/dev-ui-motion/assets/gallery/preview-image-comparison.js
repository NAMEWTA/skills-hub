// 由组件独立页生成，请勿手改
(() => {
/* @part image-comparison */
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
function mountImageComparison(node, {show = false, enableHover = false} = {}) {
  const life = new AbortController();
  const on = (el, type, fn) => el.addEventListener(type, fn, {signal:life.signal});
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const one = selector => node.querySelector(selector);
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
    changeMotion();
  }

  const range = one('input');
  let frame;
  function set(value) {
    cancelAnimationFrame(frame);
    range.value = String(value);
    node.style.setProperty('--split',range.value+'%');
    range.setAttribute('aria-valuetext',range.value+'% 黑白原片');
  }
  on(range,'input',()=>set(range.value));
  on(range,'pointermove',e=>{
    if (!enableHover || e.pointerType!=='mouse' || e.buttons) return;
    const box = range.getBoundingClientRect();
    set(100*(e.clientX-box.left)/box.width);
  });
  on(range,'pointerdown',()=>cancelAnimationFrame(frame));
  cleanup(()=>cancelAnimationFrame(frame));
  function changeMotion() { cancelAnimationFrame(frame); }
  function play() {
    set(50);
    if (reduce.matches) return;
    const start = performance.now();
    function tick(now) {
      const t = Math.min(1,Math.max(0,(now-start)/(1550*speed())));
      set(50+30*Math.sin(t*2*Math.PI));
      if (t<1) frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
  }
  set(range.value);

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
  const demo = mountImageComparison(root.querySelector('.mp-image-comparison'), {show:params.has('show')});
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
  html: "<main class=\"mp-stage\">\n<!-- @part image-comparison -->\n<div class=\"mp-image-comparison\">\n  <div class=\"frame\">\n    <svg class=\"art\" viewBox=\"0 0 400 250\" aria-hidden=\"true\" preserveAspectRatio=\"xMidYMid slice\"><rect width=\"400\" height=\"250\" fill=\"#ffc392\"/><g><circle cx=\"267\" cy=\"80\" r=\"43\" fill=\"#faf5ce\"/><path d=\"M0 126 63 99 87 104 189 52 233 103 249 100 320 142 400 92V250H0Z\" fill=\"#ea7645\"/><path d=\"M0 83Q88 134 143 132T255 142Q289 150 400 111V250H0\" fill=\"#b64136\"/><path d=\"M0 153Q94 133 223 165T400 137V250H0\" fill=\"#42223c\"/><path d=\"M252 159C135 172 242 178 156 192S55 220 20 250H170C115 227 130 212 195 195S161 173 252 159\" fill=\"#ffc392\"/><path d=\"m60 71 6-1 5 5 7-6 6 1m35-33 7 1 4 4 5-5 7-1m-52 17 4 1 4 3 4-4 5-1\" stroke=\"#42223c\" stroke-width=\"2\" fill=\"none\"/></g></svg>\n    <div class=\"before\"><svg class=\"art\" viewBox=\"0 0 400 250\" aria-hidden=\"true\" preserveAspectRatio=\"xMidYMid slice\"><rect width=\"400\" height=\"250\" fill=\"#ffc392\"/><g><circle cx=\"267\" cy=\"80\" r=\"43\" fill=\"#faf5ce\"/><path d=\"M0 126 63 99 87 104 189 52 233 103 249 100 320 142 400 92V250H0Z\" fill=\"#ea7645\"/><path d=\"M0 83Q88 134 143 132T255 142Q289 150 400 111V250H0\" fill=\"#b64136\"/><path d=\"M0 153Q94 133 223 165T400 137V250H0\" fill=\"#42223c\"/><path d=\"M252 159C135 172 242 178 156 192S55 220 20 250H170C115 227 130 212 195 195S161 173 252 159\" fill=\"#ffc392\"/><path d=\"m60 71 6-1 5 5 7-6 6 1m35-33 7 1 4 4 5-5 7-1m-52 17 4 1 4 3 4-4 5-1\" stroke=\"#42223c\" stroke-width=\"2\" fill=\"none\"/></g></svg></div>\n    <b>原片</b><b>调色</b>\n    <div class=\"grip\"><span><svg width=\"20\" height=\"20\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M15 5l-7 7 7 7\"/></svg><svg width=\"20\" height=\"20\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M9 5l7 7-7 7\"/></svg></span></div>\n  </div>\n  <input type=\"range\" min=\"0\" max=\"100\" value=\"50\" aria-label=\"黑白原片占比，右侧为彩色\">\n</div>\n<!-- @end -->\n</main>\n<footer class=\"mp-tools\"><button type=\"button\">重播</button><button type=\"button\" aria-pressed=\"false\">慢速演示</button></footer>",
  css: "body { margin:0; background:#f6ede5; }\n.mp-stage { position:absolute; inset:0; display:grid; place-items:center; container-type:size; background:#f6ede5; overflow:hidden; }\nbody:has(.mp-tools:not([hidden])) .mp-stage { bottom:56px; }\n.mp-tools:not([hidden]) { position:fixed; inset:auto 0 0; height:56px; display:flex; align-items:center; justify-content:center; gap:8px; background:white; }\n.mp-tools button { font:14px system-ui; background:#f0f1f3; color:#24252a; border:0; border-radius:9px; padding:10px 18px; cursor:pointer; }\n.mp-tools [aria-pressed=true] { background:#222; color:white; }\n/* @part image-comparison */\n.mp-image-comparison {\n  position:relative;\n  color:#202127;\n  font:400 clamp(10px,min(3.6cqw,5.35cqh),24px)/1.45 system-ui, \"Microsoft YaHei\", sans-serif;\n  &, & * { box-sizing:border-box; }\n  & button, & input { color:inherit; font:inherit; }\n  & button { display:inline-flex; align-items:center; justify-content:center; border:0; background:none; padding:0; cursor:pointer; }\n  & button:disabled { cursor:default; }\n  & :focus-visible { outline:2px solid #4689ff; outline-offset:3px; }\n  & svg { display:block; flex:none; }\n  & svg:not(.art) { width:1.25em; height:1.25em; }\n  width:min(22em,90cqw); --split:50%;\n  & .frame { position:relative; overflow:hidden; border-radius:1em; }\n  & .art { width:100%; }\n  & .before { position:absolute; inset:0; filter:grayscale(1); clip-path:inset(0 calc(100% - var(--split)) 0 0); }\n  & b { position:absolute; top:1em; left:1em; color:white; padding:.3em .7em; border-radius:2em; background:#1d142e99; font-size:.78em; font-weight:500; }\n  & b+b { left:auto; right:1em; }\n  & .grip { position:absolute; inset:0 auto 0 var(--split); width:2px; background:white; }\n  & span { position:absolute; left:50%; top:50%; transform:translate(-50%,-50%); display:flex; align-items:center; justify-content:center; background:white; width:2.7em; height:2.7em; border-radius:50%; box-shadow:0 .15em .8em #211b3944; }\n  & input { cursor:ew-resize; margin:0; opacity:0; position:absolute; inset:0; width:100%; height:100%; touch-action:pan-y; }\n  &:has(input:focus-visible) span { outline:3px solid #5b7dff; }\n}\n@media (prefers-reduced-motion:reduce) {\n  .mp-image-comparison, .mp-image-comparison * { animation:none !important; transition:none !important; }\n}\n/* @end */\n"
};
})();
