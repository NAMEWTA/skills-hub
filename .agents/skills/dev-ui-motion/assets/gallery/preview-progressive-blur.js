// 由组件独立页生成，请勿手改
(() => {
/* @part progressive-blur */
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
function mountProgressiveBlur(node, {show = false, direction = 'bottom', blurLayers = 8, blurIntensity = .25} = {}) {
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

  const slider = one('input'), stack = one('div');
  const count = Math.max(2,Math.floor(blurLayers));
  const angle = {top:0,right:90,bottom:180,left:270}[direction] ?? 180;
  const layers = Array.from({length:count},(_,i)=>{
    const layer = document.createElement('i');
    const stops = ['transparent','#000','#000','transparent'].map((color,k)=>
      color+' '+100*(i+k)/(count+1)+'%');
    layer.style.maskImage = 'linear-gradient('+angle+'deg,'+stops.join(',')+')';
    return layer;
  });
  stack.replaceChildren(...layers);
  function set(value) {
    slider.value = String(value);
    layers.forEach((layer,i)=>{
      layer.style.backdropFilter = 'blur('+i*slider.valueAsNumber+'px)';
    });
  }
  on(slider,'input',()=>set(slider.value));
  set(blurIntensity);
  function play() {
    set(slider.valueAsNumber<.8 ? 1.25 : .25);
    tween(stack,[{opacity:0},{opacity:1}],450);
  }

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
  const demo = mountProgressiveBlur(root.querySelector('.mp-progressive-blur'), {show:params.has('show')});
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
  html: "<main class=\"mp-stage\">\n<!-- @part progressive-blur -->\n<div class=\"mp-progressive-blur\">\n  <figure>\n    <svg class=\"art\" viewBox=\"0 0 400 250\" aria-hidden=\"true\" preserveAspectRatio=\"xMidYMid slice\"><rect width=\"400\" height=\"250\" fill=\"#c6e0e8\"/><g transform=\"translate(400) scale(-1 1)\"><circle cx=\"253\" cy=\"89\" r=\"43\" fill=\"#fffcdf\"/><path d=\"M0 126 63 99 87 104 189 52 233 103 249 100 320 142 400 92V250H0Z\" fill=\"#7398a5\"/><path d=\"M0 83Q88 134 143 132T255 142Q289 150 400 111V250H0\" fill=\"#315875\"/><path d=\"M0 153Q94 133 223 165T400 137V250H0\" fill=\"#142841\"/><path d=\"M252 159C135 172 242 178 156 192S55 220 20 250H170C115 227 130 212 195 195S161 173 252 159\" fill=\"#c6e0e8\"/><path d=\"m60 71 6-1 5 5 7-6 6 1m35-33 7 1 4 4 5-5 7-1m-52 17 4 1 4 3 4-4 5-1\" stroke=\"#142841\" stroke-width=\"2\" fill=\"none\"/></g></svg>\n    <div aria-hidden=\"true\"></div>\n    <figcaption>长夜将明<small>北境山影　/　04</small></figcaption>\n  </figure>\n  <label>虚化强度<input type=\"range\" min=\"0\" max=\"1.5\" step=\".05\" value=\".25\"></label>\n</div>\n<!-- @end -->\n</main>\n<footer class=\"mp-tools\"><button type=\"button\">重播</button><button type=\"button\" aria-pressed=\"false\">慢速演示</button></footer>",
  css: "body { margin:0; background:#eef3f7; }\n.mp-stage { position:absolute; inset:0; display:grid; place-items:center; container-type:size; background:#eef3f7; overflow:hidden; }\nbody:has(.mp-tools:not([hidden])) .mp-stage { bottom:56px; }\n.mp-tools:not([hidden]) { position:fixed; inset:auto 0 0; height:56px; display:flex; align-items:center; justify-content:center; gap:8px; background:white; }\n.mp-tools button { font:14px system-ui; background:#f0f1f3; color:#24252a; border:0; border-radius:9px; padding:10px 18px; cursor:pointer; }\n.mp-tools [aria-pressed=true] { background:#222; color:white; }\n/* @part progressive-blur */\n.mp-progressive-blur {\n  position:relative;\n  color:#202127;\n  font:400 clamp(10px,min(3.6cqw,5.35cqh),24px)/1.45 system-ui, \"Microsoft YaHei\", sans-serif;\n  &, & * { box-sizing:border-box; }\n  & button, & input { color:inherit; font:inherit; }\n  & button { display:inline-flex; align-items:center; justify-content:center; border:0; background:none; padding:0; cursor:pointer; }\n  & button:disabled { cursor:default; }\n  & :focus-visible { outline:2px solid #4689ff; outline-offset:3px; }\n  & svg { display:block; flex:none; }\n  & svg:not(.art) { width:1.25em; height:1.25em; }\n  width:min(21em,88cqw);\n  & figure { margin:0; position:relative; overflow:hidden; border-radius:1em; }\n  & .art { width:100%; height:12em; }\n  & figure div, & i { position:absolute; inset:0; pointer-events:none; }\n  & figcaption { position:absolute; inset:auto 0 0; padding:2em 1.1em .9em; color:white; background:linear-gradient(transparent,#091728ac); font-weight:650; font-size:1.24em; }\n  & small { display:block; font-size:.56em; letter-spacing:.13em; margin-top:.5em; font-weight:440; }\n  & label { display:flex; align-items:center; gap:1.2em; font-size:.85em; padding-top:1em; }\n  & input { flex:1; margin:0; accent-color:#254a66; }\n}\n@media (prefers-reduced-motion:reduce) {\n  .mp-progressive-blur, .mp-progressive-blur * { animation:none !important; transition:none !important; }\n}\n/* @end */\n"
};
})();
