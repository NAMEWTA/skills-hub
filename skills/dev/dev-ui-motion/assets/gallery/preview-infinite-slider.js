// 由组件独立页生成，请勿手改
(() => {
/* @part infinite-slider */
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
function mountInfiniteSlider(node, {show = false, pixelsPerSecond = 100, speedOnHover = 24, reverse = false} = {}) {
  const life = new AbortController();
  const on = (el, type, fn) => el.addEventListener(type, fn, {signal:life.signal});
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const one = selector => node.querySelector(selector);
  const cleanup = fn => life.signal.addEventListener('abort', fn, {once:true});
  const speed = () => show ? 1.55 : 1;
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

  const track = one('.track'), view = one('.window'), group = one('.set');
  const copy = group.cloneNode(true);
  copy.setAttribute('aria-hidden','true');
  copy.inert = true;
  track.append(copy);
  const control = one('button');
  let loop, width, hover = false, paused = false;
  function sync() {
    control.setAttribute('aria-pressed',String(paused));
    if (!loop) return;
    loop.updatePlaybackRate((hover ? speedOnHover : pixelsPerSecond)/pixelsPerSecond/speed());
    if (paused) loop.pause();
    else loop.play();
  }
  function start(reset = false) {
    const progress = reset ? 0 : loop?.effect.getComputedTiming().progress || 0;
    loop?.cancel();
    loop = null;
    width = group.getBoundingClientRect().width;
    if (reduce.matches || !width) return;
    view.scrollLeft = 0;
    const duration = width*1000/pixelsPerSecond;
    const frames = [{transform:'translateX(0)'},{transform:'translateX(-50%)'}];
    loop = track.animate(reverse ? frames.reverse() : frames,{duration,iterations:Infinity});
    loop.currentTime = progress*duration;
    sync();
  }
  const resize = new ResizeObserver(()=>{
    if (group.getBoundingClientRect().width!==width) start();
  });
  resize.observe(group);
  cleanup(()=>{ resize.disconnect(); loop?.cancel(); copy.remove(); });
  on(view,'pointerenter',()=>{ hover = true; sync(); });
  on(view,'pointerleave',()=>{ hover = false; sync(); });
  on(control,'click',()=>{ paused = !paused; sync(); });
  function changeTempo() { sync(); }
  function changeMotion() { start(true); }
  function play() { paused = false; start(true); }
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
  const demo = mountInfiniteSlider(root.querySelector('.mp-infinite-slider'), {show:params.has('show')});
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
  html: "<main class=\"mp-stage\">\n<!-- @part infinite-slider -->\n<div class=\"mp-infinite-slider\">\n  <div class=\"window\" tabindex=\"0\" role=\"group\" aria-label=\"图形集，六枚几何图标\">\n    <div class=\"track\"><div class=\"set\">\n      <svg class=\"art\" viewBox=\"-50 -50 100 100\" aria-hidden=\"true\" style=\"background:#ff5c29\"><g stroke=\"#fff3b7\" stroke-width=\"7\"><path transform=\"rotate(0)\" d=\"M0-34V34\"/><path transform=\"rotate(15)\" d=\"M0-34V34\"/><path transform=\"rotate(30)\" d=\"M0-34V34\"/><path transform=\"rotate(45)\" d=\"M0-34V34\"/><path transform=\"rotate(60)\" d=\"M0-34V34\"/><path transform=\"rotate(75)\" d=\"M0-34V34\"/><path transform=\"rotate(90)\" d=\"M0-34V34\"/><path transform=\"rotate(105)\" d=\"M0-34V34\"/><path transform=\"rotate(120)\" d=\"M0-34V34\"/><path transform=\"rotate(135)\" d=\"M0-34V34\"/><path transform=\"rotate(150)\" d=\"M0-34V34\"/><path transform=\"rotate(165)\" d=\"M0-34V34\"/></g></svg>\n      <svg class=\"art\" viewBox=\"-50 -50 100 100\" aria-hidden=\"true\" style=\"background:#2d4ed1\"><g fill=\"#e1e7fb\"><ellipse transform=\"rotate(0)\" cx=\"17\" rx=\"17\" ry=\"14\"/><ellipse transform=\"rotate(90)\" cx=\"17\" rx=\"17\" ry=\"14\"/><ellipse transform=\"rotate(180)\" cx=\"17\" rx=\"17\" ry=\"14\"/><ellipse transform=\"rotate(270)\" cx=\"17\" rx=\"17\" ry=\"14\"/></g></svg>\n      <svg class=\"art\" viewBox=\"-50 -50 100 100\" aria-hidden=\"true\" style=\"background:#f1ca2a\"><path stroke=\"#2a271e\" stroke-width=\"8\" d=\"M-30 20l20-40v40l20-40v40l20-40\" fill=\"none\" stroke-linejoin=\"round\"/></svg>\n      <svg class=\"art\" viewBox=\"-50 -50 100 100\" aria-hidden=\"true\" style=\"background:#d6ccf6\"><g stroke=\"#342066\" fill=\"none\" stroke-width=\"3\"><ellipse transform=\"rotate(0)\" rx=\"14\" ry=\"32\"/><ellipse transform=\"rotate(22.5)\" rx=\"14\" ry=\"32\"/><ellipse transform=\"rotate(45)\" rx=\"14\" ry=\"32\"/><ellipse transform=\"rotate(67.5)\" rx=\"14\" ry=\"32\"/><ellipse transform=\"rotate(90)\" rx=\"14\" ry=\"32\"/><ellipse transform=\"rotate(112.5)\" rx=\"14\" ry=\"32\"/><ellipse transform=\"rotate(135)\" rx=\"14\" ry=\"32\"/><ellipse transform=\"rotate(157.5)\" rx=\"14\" ry=\"32\"/></g></svg>\n      <svg class=\"art\" viewBox=\"-50 -50 100 100\" aria-hidden=\"true\" style=\"background:#232425\"><path d=\"M-28-28H28L-28 28H28Z\" fill=\"#e6e6e3\"/></svg>\n      <svg class=\"art\" viewBox=\"-50 -50 100 100\" aria-hidden=\"true\" style=\"background:#b8dfab\"><path d=\"M0-34Q2-2 34 0Q2 2 0 34Q-2 2-34 0Q-2-2 0-34\" fill=\"#104f3f\"/></svg>\n    </div></div>\n  </div>\n  <button type=\"button\" aria-label=\"暂停滚动\" aria-pressed=\"false\"><svg width=\"20\" height=\"20\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M8 5v14M16 5v14\"/></svg><svg width=\"20\" height=\"20\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M7 5l11 7-11 7Z\"/></svg></button>\n</div>\n<!-- @end -->\n</main>\n<footer class=\"mp-tools\"><button type=\"button\">重播</button><button type=\"button\" aria-pressed=\"false\">慢速演示</button></footer>",
  css: "body { margin:0; background:#f1f0eb; }\n.mp-stage { position:absolute; inset:0; display:grid; place-items:center; container-type:size; background:#f1f0eb; overflow:hidden; }\nbody:has(.mp-tools:not([hidden])) .mp-stage { bottom:56px; }\n.mp-tools:not([hidden]) { position:fixed; inset:auto 0 0; height:56px; display:flex; align-items:center; justify-content:center; gap:8px; background:white; }\n.mp-tools button { font:14px system-ui; background:#f0f1f3; color:#24252a; border:0; border-radius:9px; padding:10px 18px; cursor:pointer; }\n.mp-tools [aria-pressed=true] { background:#222; color:white; }\n/* @part infinite-slider */\n.mp-infinite-slider {\n  position:relative;\n  color:#202127;\n  font:400 clamp(10px,min(3.6cqw,5.35cqh),24px)/1.45 system-ui, \"Microsoft YaHei\", sans-serif;\n  &, & * { box-sizing:border-box; }\n  & button, & input { color:inherit; font:inherit; }\n  & button { display:inline-flex; align-items:center; justify-content:center; border:0; background:none; padding:0; cursor:pointer; }\n  & button:disabled { cursor:default; }\n  & :focus-visible { outline:2px solid #4689ff; outline-offset:3px; }\n  & svg { display:block; flex:none; }\n  & svg:not(.art) { width:1.25em; height:1.25em; }\n  width:min(26em,95cqw); text-align:center;\n  & .window { overflow:hidden; mask-image:linear-gradient(90deg,transparent,#000 10% 90%,transparent); }\n  & .track, & .set { width:max-content; display:flex; }\n  & .set { gap:16px; padding-right:16px; }\n  & .art { width:5.25em; height:5.25em; border-radius:1.25em; }\n  & button { display:inline-flex; margin-top:1.8em; border-radius:50%; width:2.7em; height:2.7em; background:white; }\n  & [aria-pressed=false] svg+svg, & [aria-pressed=true] svg:first-child { display:none; }\n  @media (prefers-reduced-motion: reduce) {\n    & .set+.set, & button { display:none; }\n    & .window { overflow:auto; mask-image:none; }\n  }\n}\n@media (prefers-reduced-motion:reduce) {\n  .mp-infinite-slider, .mp-infinite-slider * { animation:none !important; transition:none !important; }\n}\n/* @end */\n"
};
})();
