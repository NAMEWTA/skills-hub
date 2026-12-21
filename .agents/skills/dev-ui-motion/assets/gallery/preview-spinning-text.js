// 由组件独立页生成，请勿手改
(() => {
/* @part spinning-text */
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
function mountSpinningText(node, {show = false, duration = 10000, radius = 8, reverse = false} = {}) {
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

  const control = one('.hold');
  let animations = [], paused = false;
  const ring = one('.ring');
  ring.replaceChildren(...chars(ring.textContent).map((ch,i,letters)=>{
    const letter = document.createElement('span');
    letter.textContent = ch;
    letter.style.transform = 'translate(-50%,-50%) rotate('+360*i/letters.length+'deg) translateY(-'+radius+'ch)';
    return letter;
  }));
  function build() {
    animations.push(ring.animate({transform:['rotate(0)','rotate(360deg)']},{
      duration,iterations:Infinity,direction:reverse ? 'reverse' : 'normal'
    }));
  }
  on(one('.turn'),'click',()=>{
    reverse = !reverse;
    // 无限循环不能从负速的时间终点启动。翻转方向时将本轮时间映射回同一角度。
    for (const anim of animations) {
      const elapsed = (anim.currentTime || 0)%duration;
      anim.effect.updateTiming({direction:reverse ? 'reverse' : 'normal'});
      anim.currentTime = duration-elapsed;
    }
  });
  function sync() {
    for (const anim of animations) {
      anim.playbackRate = 1/speed();
      if (paused || reduce.matches) anim.pause();
      else anim.play();
    }
    control.setAttribute('aria-pressed',String(paused));
  }
  function changeMotion() { start(); }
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
  const demo = mountSpinningText(root.querySelector('.mp-spinning-text'), {show:params.has('show')});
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
  html: "<main class=\"mp-stage\">\n<!-- @part spinning-text -->\n<div class=\"mp-spinning-text\">\n  <div class=\"ring\" aria-label=\"STUDIO ORBIT · DESIGN CLUB · \">STUDIO ORBIT · DESIGN CLUB · </div>\n  <button type=\"button\" class=\"turn\" aria-label=\"反转方向\"><svg width=\"20\" height=\"20\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M12 2c0 6 4 10 10 10-6 0-10 4-10 10 0-6-4-10-10-10 6 0 10-4 10-10Z\"/></svg></button>\n  <button type=\"button\" class=\"hold\" aria-label=\"暂停旋转\"><svg width=\"20\" height=\"20\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M8 5v14M16 5v14\"/></svg></button>\n</div>\n<!-- @end -->\n</main>\n<footer class=\"mp-tools\"><button type=\"button\">重播</button><button type=\"button\" aria-pressed=\"false\">慢速演示</button></footer>",
  css: "body { margin:0; background:#e3dfd8; }\n.mp-stage { position:absolute; inset:0; display:grid; place-items:center; container-type:size; background:#e3dfd8; overflow:hidden; }\nbody:has(.mp-tools:not([hidden])) .mp-stage { bottom:56px; }\n.mp-tools:not([hidden]) { position:fixed; inset:auto 0 0; height:56px; display:flex; align-items:center; justify-content:center; gap:8px; background:white; }\n.mp-tools button { font:14px system-ui; background:#f0f1f3; color:#24252a; border:0; border-radius:9px; padding:10px 18px; cursor:pointer; }\n.mp-tools [aria-pressed=true] { background:#222; color:white; }\n/* @part spinning-text */\n.mp-spinning-text {\n  position:relative;\n  color:#202127;\n  font:400 clamp(10px,min(3.6cqw,5.35cqh),24px)/1.45 system-ui, \"Microsoft YaHei\", sans-serif;\n  &, & * { box-sizing:border-box; }\n  & button, & input { color:inherit; font:inherit; }\n  & button { display:inline-flex; align-items:center; justify-content:center; border:0; background:none; padding:0; cursor:pointer; }\n  & button:disabled { cursor:default; }\n  & :focus-visible { outline:2px solid #4689ff; outline-offset:3px; }\n  & svg { display:block; flex:none; }\n  & svg:not(.art) { width:1.25em; height:1.25em; }\n  width:15em; height:15em; display:grid; place-items:center; border-radius:50%; background:#faec83; color:#241d14;\n  & .ring { position:absolute; inset:0; pointer-events:none; }\n  & span { position:absolute; top:50%; left:50%; font:bold 1.2em/1.1 ui-monospace,monospace; white-space:pre; }\n  & .turn { border-radius:50%; background:#222018; color:#faec83; width:4.6em; height:4.6em; }\n  & .turn svg { width:3em; height:3em; }\n  & .hold { position:absolute; bottom:0; right:-3.2em; width:2.65em; height:2.65em; border-radius:50%; background:#fff; }\n  & .hold[aria-pressed=true] { background:#222018; color:#faec83; }\n}\n@media (prefers-reduced-motion:reduce) {\n  .mp-spinning-text, .mp-spinning-text * { animation:none !important; transition:none !important; }\n}\n/* @end */\n"
};
})();
