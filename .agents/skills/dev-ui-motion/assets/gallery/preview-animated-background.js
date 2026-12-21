// 由组件独立页生成，请勿手改
(() => {
/* @part animated-background */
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
function mountAnimatedBackground(node, {show = false, enableHover = true} = {}) {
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

  const buttons = all('button'), plate = one('i');
  let index;
  function move(i) {
    const b = buttons[i];
    plate.style.width = b.offsetWidth+'px';
    plate.style.transform = 'translateX('+b.offsetLeft+'px)';
  }
  function select(i) {
    if (!buttons[i]) return;
    index = i;
    buttons.forEach((b,n)=>b.setAttribute('aria-pressed',String(i===n)));
    move(i);
  }
  buttons.forEach((b,i)=>{
    on(b,'click',()=>select(i));
    on(b,'pointerenter',e=>{ if (enableHover && e.pointerType==='mouse') move(i); });
    on(b,'focus',()=>{ if (enableHover) move(i); });
  });
  on(node,'pointerleave',()=>move(index));
  on(node,'focusout',()=>move(index));
  const observer = new ResizeObserver(()=>move(index));
  observer.observe(node);
  cleanup(()=>observer.disconnect());
  select(0);
  function play() { select(index===0?buttons.length-1:0); }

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
  const demo = mountAnimatedBackground(root.querySelector('.mp-animated-background'), {show:params.has('show')});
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
  html: "<main class=\"mp-stage\">\n<!-- @part animated-background -->\n<div class=\"mp-animated-background\">\n  <i aria-hidden=\"true\"></i>\n  <button type=\"button\">全部</button><button type=\"button\">图片</button><button type=\"button\">视频</button><button type=\"button\">设计稿</button>\n</div>\n<!-- @end -->\n</main>\n<footer class=\"mp-tools\"><button type=\"button\">重播</button><button type=\"button\" aria-pressed=\"false\">慢速演示</button></footer>",
  css: "body { margin:0; background:#eaebef; }\n.mp-stage { position:absolute; inset:0; display:grid; place-items:center; container-type:size; background:#eaebef; overflow:hidden; }\nbody:has(.mp-tools:not([hidden])) .mp-stage { bottom:56px; }\n.mp-tools:not([hidden]) { position:fixed; inset:auto 0 0; height:56px; display:flex; align-items:center; justify-content:center; gap:8px; background:white; }\n.mp-tools button { font:14px system-ui; background:#f0f1f3; color:#24252a; border:0; border-radius:9px; padding:10px 18px; cursor:pointer; }\n.mp-tools [aria-pressed=true] { background:#222; color:white; }\n/* @part animated-background */\n.mp-animated-background {\n  position:relative;\n  color:#202127;\n  font:400 clamp(10px,min(3.6cqw,5.35cqh),24px)/1.45 system-ui, \"Microsoft YaHei\", sans-serif;\n  &, & * { box-sizing:border-box; }\n  & button, & input { color:inherit; font:inherit; }\n  & button { display:inline-flex; align-items:center; justify-content:center; border:0; background:none; padding:0; cursor:pointer; }\n  & button:disabled { cursor:default; }\n  & :focus-visible { outline:2px solid #4689ff; outline-offset:3px; }\n  & svg { display:block; flex:none; }\n  & svg:not(.art) { width:1.25em; height:1.25em; }\n  display:flex; gap:.2em; background:#fff; padding:.28em; border-radius:.95em; box-shadow:0 .5em 2em #20263a14;\n  & button { position:relative; min-height:2.9em; padding:0 1.05em; font-size:.94em; border-radius:.7em; }\n  & i { pointer-events:none; position:absolute; inset:.28em auto .28em 0; border-radius:.7em; background:#e3e7f2; transition:transform calc(.32s * var(--mp-rate)) cubic-bezier(.23,1.15,.32,1),width calc(.26s * var(--mp-rate)); }\n  & [aria-pressed=true] { font-weight:600; }\n}\n@media (prefers-reduced-motion:reduce) {\n  .mp-animated-background, .mp-animated-background * { animation:none !important; transition:none !important; }\n}\n/* @end */\n"
};
})();
