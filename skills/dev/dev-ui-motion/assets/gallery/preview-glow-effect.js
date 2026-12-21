// 由组件独立页生成，请勿手改
(() => {
/* @part glow-effect */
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
function mountGlowEffect(node, {show = false, mode = 'rotate', duration = 5000} = {}) {
  const life = new AbortController();
  const on = (el, type, fn) => el.addEventListener(type, fn, {signal:life.signal});
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const one = selector => node.querySelector(selector);
  const all = selector => Array.from(node.querySelectorAll(selector));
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

  const control = one('button');
  let animations = [], paused = false;
  const color = one('i'), modes = all('[data-mode]');
  function build() {
    const frames = {
      rotate:{transform:['rotate(0deg)','rotate(360deg)']},
      pulse:{scale:[1,1.1,1],opacity:[.5,.8,.5],filter:['hue-rotate(0deg)','hue-rotate(360deg)']},
      breathe:{scale:[1,1.05,1],filter:['hue-rotate(0deg)','hue-rotate(360deg)']},
      colorShift:{filter:['hue-rotate(0deg)','hue-rotate(360deg)']},
      flowHorizontal:{backgroundPosition:['0% 0','100% 0']}
    };
    if (mode!=='static') animations.push(color.animate(frames[mode],{
      duration,iterations:Infinity,direction:mode==='rotate' ? 'normal' : 'alternate'
    }));
  }
  function select(key) {
    if (!modes.some(b=>b.dataset.mode===key)) return;
    mode = key;
    color.className = mode==='rotate' ? 'turn' : mode;
    modes.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mode===key)));
    control.disabled = mode==='static' || reduce.matches;
    paused = false;
    start();
  }
  modes.forEach(b=>on(b,'click',()=>select(b.dataset.mode)));
  function sync() {
    for (const anim of animations) {
      anim.playbackRate = 1/speed();
      if (paused || reduce.matches) anim.pause();
      else anim.play();
    }
    control.setAttribute('aria-pressed',String(paused));
  }
  function changeMotion() { select(mode); }
  function changeTempo() { sync(); }
  function start() {
    for (const anim of animations) anim.cancel();
    animations = [];
    if (!reduce.matches) build();
    sync();
  }
  function play() { paused = false; start(); }
  on(control,'click',()=>{ paused = !paused; sync(); });
  select(mode);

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
  const demo = mountGlowEffect(root.querySelector('.mp-glow-effect'), {show:params.has('show')});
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
  html: "<main class=\"mp-stage\">\n<!-- @part glow-effect -->\n<div class=\"mp-glow-effect\">\n  <div class=\"halo\">\n    <div class=\"light\" aria-hidden=\"true\"><i></i></div>\n    <button class=\"hold\" type=\"button\" aria-label=\"暂停光晕\" aria-pressed=\"false\"><svg width=\"20\" height=\"20\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M12 2c0 6 4 10 10 10-6 0-10 4-10 10 0-6-4-10-10-10 6 0 10-4 10-10Z\"/></svg><span>柔光</span><svg width=\"20\" height=\"20\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M8 5v14M16 5v14\"/></svg><svg width=\"20\" height=\"20\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M7 5l11 7-11 7Z\"/></svg></button>\n  </div>\n  <div class=\"modes\">\n    <button type=\"button\" data-mode=\"rotate\">旋转</button>\n    <button type=\"button\" data-mode=\"pulse\">脉冲</button>\n    <button type=\"button\" data-mode=\"breathe\">呼吸</button>\n    <button type=\"button\" data-mode=\"colorShift\">换色</button>\n    <button type=\"button\" data-mode=\"flowHorizontal\">横移</button>\n    <button type=\"button\" data-mode=\"static\">静止</button>\n  </div>\n</div>\n<!-- @end -->\n</main>\n<footer class=\"mp-tools\"><button type=\"button\">重播</button><button type=\"button\" aria-pressed=\"false\">慢速演示</button></footer>",
  css: "body { margin:0; background:#101115; }\n.mp-stage { position:absolute; inset:0; display:grid; place-items:center; container-type:size; background:#101115; overflow:hidden; }\nbody:has(.mp-tools:not([hidden])) .mp-stage { bottom:56px; }\n.mp-tools:not([hidden]) { position:fixed; inset:auto 0 0; height:56px; display:flex; align-items:center; justify-content:center; gap:8px; background:white; }\n.mp-tools button { font:14px system-ui; background:#f0f1f3; color:#24252a; border:0; border-radius:9px; padding:10px 18px; cursor:pointer; }\n.mp-tools [aria-pressed=true] { background:#222; color:white; }\n/* @part glow-effect */\n.mp-glow-effect {\n  position:relative;\n  color:#202127;\n  font:400 clamp(10px,min(3.6cqw,5.35cqh),24px)/1.45 system-ui, \"Microsoft YaHei\", sans-serif;\n  &, & * { box-sizing:border-box; }\n  & button, & input { color:inherit; font:inherit; }\n  & button { display:inline-flex; align-items:center; justify-content:center; border:0; background:none; padding:0; cursor:pointer; }\n  & button:disabled { cursor:default; }\n  & :focus-visible { outline:2px solid #4689ff; outline-offset:3px; }\n  & svg { display:block; flex:none; }\n  & svg:not(.art) { width:1.25em; height:1.25em; }\n  color:white; display:grid; justify-items:center; gap:3em;\n  & .halo { position:relative; margin-top:2em; }\n  & .hold { position:relative; background:#17171c; gap:.9em; border-radius:1em; padding:1.1em 1.55em; width:12em; box-shadow:inset 0 0 0 1px #ffffff50; }\n  & .hold[aria-pressed=false] svg:last-child, & .hold[aria-pressed=true] svg:nth-of-type(2), & .hold:disabled svg:not(:first-child) { display:none; }\n  & .light { position:absolute; inset:-.16em; border-radius:1em; filter:blur(.75em); }\n  & .light i { position:absolute; inset:0; border-radius:inherit; background:linear-gradient(90deg,#f65d42,#62edaa,#375cff,#ffd64e); }\n  & .light:has(.turn) { overflow:hidden; }\n  & .light .turn { width:115%; height:auto; aspect-ratio:1; inset:50% auto auto 50%; translate:-50% -50%; background:conic-gradient(#ff5733,#33ff57,#3357ff,#f1c40f,#ff5733); }\n  & .light .pulse, & .light .breathe { background:radial-gradient(#7ae5f5,#615aff 46%,transparent 72%); inset:-30%; }\n  & .light .colorShift { background:conic-gradient(#ff5833,#33ff57,#ff5833); }\n  & .light .flowHorizontal { background-size:230% 100%; }\n  & .modes { display:flex; gap:.16em; flex-wrap:wrap; justify-content:center; }\n  & .modes button { color:#c9c9cf; padding:.55em .8em; border-radius:.6em; font-size:.86em; }\n  & .modes [aria-pressed=true] { background:#33343c; color:white; }\n}\n@media (prefers-reduced-motion:reduce) {\n  .mp-glow-effect, .mp-glow-effect * { animation:none !important; transition:none !important; }\n}\n/* @end */\n"
};
})();
