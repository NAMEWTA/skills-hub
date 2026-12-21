// 由组件独立页生成，请勿手改
(() => {
/* @part toolbar-expandable */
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
function mountToolbarExpandable(node, {show = false} = {}) {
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
  }
  function motionChanged() {
    if (reduce.matches) {
      for (const effect of node.getAnimations({subtree:true})) effect.cancel();
    }
  }

  const buttons = all('button'), sections = all('section'), content = one('.content');
  let active = -1;
  function size() {
    content.style.height = (sections[active]?.offsetHeight || 0)+'px';
  }
  function select(index) {
    active = sections[index] ? index : -1;
    buttons.forEach((button,i)=>{
      button.setAttribute('aria-expanded',String(i===active));
      sections[i].hidden = i!==active;
    });
    size();
    if (active>=0) tween(sections[active],[{opacity:0},{opacity:1}],220);
  }
  const observer = new ResizeObserver(size);
  sections.forEach(el=>observer.observe(el));
  cleanup(()=>observer.disconnect());
  buttons.forEach((b,i)=>on(b,'click',()=>select(active===i ? -1 : i)));
  on(document,'pointerdown',e=>{
    if (active!==-1 && !e.composedPath().includes(node)) select(-1);
  });
  on(node,'keydown',e=>{
    if (active!==-1 && e.key==='Escape') {
      e.preventDefault();
      e.stopPropagation();
      buttons[active].focus();
      select(-1);
    }
  });
  function play() { select(active===buttons.length-1 ? -1 : active+1); }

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
  const demo = mountToolbarExpandable(root.querySelector('.mp-toolbar-expandable'), {show:params.has('show')});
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
  html: "<main class=\"mp-stage\">\n<!-- @part toolbar-expandable -->\n<div class=\"mp-toolbar-expandable\">\n  <div class=\"content\">\n    <section hidden><b>林小雨</b><br>摄影组 · 编辑</section>\n    <section hidden>有 3 条未读消息</section>\n    <section hidden><b>近期文件</b><br>春季选片.pdf<br>外拍清单.md</section>\n    <section hidden>出行余额 <b>¥ 268.00</b></section>\n  </div>\n  <div class=\"row\">\n    <button type=\"button\" aria-expanded=\"false\" aria-label=\"用户\"><svg width=\"20\" height=\"20\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M16 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0ZM4 21a8 6 0 1 1 16 0\"/></svg><span>用户</span></button>\n    <button type=\"button\" aria-expanded=\"false\" aria-label=\"消息\"><svg width=\"20\" height=\"20\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M21 11a9 8 0 0 1-12 8l-6 2 2-5a9 8 0 1 1 16-5Z\"/></svg><span>消息</span></button>\n    <button type=\"button\" aria-expanded=\"false\" aria-label=\"文件\"><svg width=\"20\" height=\"20\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M3 6a2 2 0 0 1 2-2h5l2 3h7a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z\"/></svg><span>文件</span></button>\n    <button type=\"button\" aria-expanded=\"false\" aria-label=\"钱包\"><svg width=\"20\" height=\"20\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M19 7H5a2 2 0 0 1 0-4h13v4M3 5v13a2 2 0 0 0 2 2h15V7M20 11h-5v5h5\"/></svg><span>钱包</span></button>\n  </div>\n</div>\n<!-- @end -->\n</main>\n<footer class=\"mp-tools\"><button type=\"button\">重播</button><button type=\"button\" aria-pressed=\"false\">慢速演示</button></footer>",
  css: "body { margin:0; background:#eeeff3; }\n.mp-stage { position:absolute; inset:0; display:grid; place-items:center; container-type:size; background:#eeeff3; overflow:hidden; }\nbody:has(.mp-tools:not([hidden])) .mp-stage { bottom:56px; }\n.mp-tools:not([hidden]) { position:fixed; inset:auto 0 0; height:56px; display:flex; align-items:center; justify-content:center; gap:8px; background:white; }\n.mp-tools button { font:14px system-ui; background:#f0f1f3; color:#24252a; border:0; border-radius:9px; padding:10px 18px; cursor:pointer; }\n.mp-tools [aria-pressed=true] { background:#222; color:white; }\n/* @part toolbar-expandable */\n.mp-toolbar-expandable {\n  position:relative;\n  color:#202127;\n  font:400 clamp(10px,min(3.6cqw,5.35cqh),24px)/1.45 system-ui, \"Microsoft YaHei\", sans-serif;\n  &, & * { box-sizing:border-box; }\n  & button, & input { color:inherit; font:inherit; }\n  & button { display:inline-flex; align-items:center; justify-content:center; border:0; background:none; padding:0; cursor:pointer; }\n  & button:disabled { cursor:default; }\n  & :focus-visible { outline:2px solid #4689ff; outline-offset:3px; }\n  & svg { display:block; flex:none; }\n  & svg:not(.art) { width:1.25em; height:1.25em; }\n  background:white; padding:.5em; border-radius:1.1em; box-shadow:0 0 0 1px #0001,0 .5em 1.6em #0001; width:min(16em,90cqw);\n  & .row { display:flex; justify-content:space-between; gap:.25em; }\n  & .content { height:0; overflow:hidden; transition:height calc(.25s * var(--mp-rate)) cubic-bezier(.15,.75,.3,1.04); }\n  & section { padding:.75em .8em 1.25em; font-size:.94em; line-height:1.8; }\n  & button { border-radius:.7em; padding:.8em; }\n  & button:hover { background:#f1f2f6; }\n  & button[aria-expanded=true] { background:#27282c; color:white; }\n  & span { white-space:nowrap; overflow:hidden; width:0; font-size:.88em; opacity:0; transition:width calc(.25s * var(--mp-rate)),opacity calc(.2s * var(--mp-rate)); }\n  & [aria-expanded=true] span { width:2.75em; text-align:right; opacity:1; }\n}\n@media (prefers-reduced-motion:reduce) {\n  .mp-toolbar-expandable, .mp-toolbar-expandable * { animation:none !important; transition:none !important; }\n}\n/* @end */\n"
};
})();
