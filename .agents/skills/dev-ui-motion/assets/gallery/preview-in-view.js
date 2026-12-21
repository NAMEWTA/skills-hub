// 由组件独立页生成，请勿手改
(() => {
/* @part in-view */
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
function mountInView(node, {show = false, once = false} = {}) {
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
    changeMotion();
  }

  const scroller = one('.scroll'), rows = all('section');
  const seen = new Set();
  function update(row,visible) {
    if (visible && once) seen.add(row);
    row.classList.toggle('waiting',!reduce.matches && !visible && !seen.has(row));
  }
  function measure() {
    const area = scroller.getBoundingClientRect();
    for (const row of rows) {
      const box = row.getBoundingClientRect();
      update(row,box.bottom>area.top && box.top<area.bottom);
    }
  }
  rows.forEach(row=>row.classList.add('waiting'));
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries=>{
      for (const entry of entries) update(entry.target,entry.isIntersecting);
    },{root:scroller});
    rows.forEach(row=>observer.observe(row));
    cleanup(()=>observer.disconnect());
  }
  // 部分本地预览器保留观察器接口，却不发送可见性通知。
  on(scroller,'scroll',measure);
  on(window,'resize',measure);
  function changeMotion() { measure(); }
  function play() {
    scroller.scrollTo({top:scroller.scrollTop ? 0 : scroller.scrollHeight,
      behavior:reduce.matches ? 'instant' : 'smooth'});
  }
  measure();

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
  const demo = mountInView(root.querySelector('.mp-in-view'), {show:params.has('show')});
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
  html: "<main class=\"mp-stage\">\n<!-- @part in-view -->\n<div class=\"mp-in-view\">\n  <header>图形手册 <small>向下滚动 <svg width=\"20\" height=\"20\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M5 9l7 7 7-7\"/></svg></small></header>\n  <div class=\"scroll\" tabindex=\"0\" role=\"region\" aria-label=\"图形手册，滚动查看\">\n    <section><div><svg class=\"art\" viewBox=\"-50 -50 100 100\" aria-hidden=\"true\" style=\"background:#ff5c29\"><g stroke=\"#fff3b7\" stroke-width=\"7\"><path transform=\"rotate(0)\" d=\"M0-34V34\"/><path transform=\"rotate(15)\" d=\"M0-34V34\"/><path transform=\"rotate(30)\" d=\"M0-34V34\"/><path transform=\"rotate(45)\" d=\"M0-34V34\"/><path transform=\"rotate(60)\" d=\"M0-34V34\"/><path transform=\"rotate(75)\" d=\"M0-34V34\"/><path transform=\"rotate(90)\" d=\"M0-34V34\"/><path transform=\"rotate(105)\" d=\"M0-34V34\"/><path transform=\"rotate(120)\" d=\"M0-34V34\"/><path transform=\"rotate(135)\" d=\"M0-34V34\"/><path transform=\"rotate(150)\" d=\"M0-34V34\"/><path transform=\"rotate(165)\" d=\"M0-34V34\"/></g></svg><span>01</span>星芒</div></section>\n    <section><div><svg class=\"art\" viewBox=\"-50 -50 100 100\" aria-hidden=\"true\" style=\"background:#2d4ed1\"><g fill=\"#e1e7fb\"><ellipse transform=\"rotate(0)\" cx=\"17\" rx=\"17\" ry=\"14\"/><ellipse transform=\"rotate(90)\" cx=\"17\" rx=\"17\" ry=\"14\"/><ellipse transform=\"rotate(180)\" cx=\"17\" rx=\"17\" ry=\"14\"/><ellipse transform=\"rotate(270)\" cx=\"17\" rx=\"17\" ry=\"14\"/></g></svg><span>02</span>花瓣</div></section>\n    <section><div><svg class=\"art\" viewBox=\"-50 -50 100 100\" aria-hidden=\"true\" style=\"background:#f1ca2a\"><path stroke=\"#2a271e\" stroke-width=\"8\" d=\"M-30 20l20-40v40l20-40v40l20-40\" fill=\"none\" stroke-linejoin=\"round\"/></svg><span>03</span>折线</div></section>\n    <section><div><svg class=\"art\" viewBox=\"-50 -50 100 100\" aria-hidden=\"true\" style=\"background:#d6ccf6\"><g stroke=\"#342066\" fill=\"none\" stroke-width=\"3\"><ellipse transform=\"rotate(0)\" rx=\"14\" ry=\"32\"/><ellipse transform=\"rotate(22.5)\" rx=\"14\" ry=\"32\"/><ellipse transform=\"rotate(45)\" rx=\"14\" ry=\"32\"/><ellipse transform=\"rotate(67.5)\" rx=\"14\" ry=\"32\"/><ellipse transform=\"rotate(90)\" rx=\"14\" ry=\"32\"/><ellipse transform=\"rotate(112.5)\" rx=\"14\" ry=\"32\"/><ellipse transform=\"rotate(135)\" rx=\"14\" ry=\"32\"/><ellipse transform=\"rotate(157.5)\" rx=\"14\" ry=\"32\"/></g></svg><span>04</span>环绕</div></section>\n    <section><div><svg class=\"art\" viewBox=\"-50 -50 100 100\" aria-hidden=\"true\" style=\"background:#232425\"><path d=\"M-28-28H28L-28 28H28Z\" fill=\"#e6e6e3\"/></svg><span>05</span>对角</div></section>\n    <section><div><svg class=\"art\" viewBox=\"-50 -50 100 100\" aria-hidden=\"true\" style=\"background:#b8dfab\"><path d=\"M0-34Q2-2 34 0Q2 2 0 34Q-2 2-34 0Q-2-2 0-34\" fill=\"#104f3f\"/></svg><span>06</span>四角星</div></section>\n  </div>\n</div>\n<!-- @end -->\n</main>\n<footer class=\"mp-tools\"><button type=\"button\">重播</button><button type=\"button\" aria-pressed=\"false\">慢速演示</button></footer>",
  css: "body { margin:0; background:#f1f0eb; }\n.mp-stage { position:absolute; inset:0; display:grid; place-items:center; container-type:size; background:#f1f0eb; overflow:hidden; }\nbody:has(.mp-tools:not([hidden])) .mp-stage { bottom:56px; }\n.mp-tools:not([hidden]) { position:fixed; inset:auto 0 0; height:56px; display:flex; align-items:center; justify-content:center; gap:8px; background:white; }\n.mp-tools button { font:14px system-ui; background:#f0f1f3; color:#24252a; border:0; border-radius:9px; padding:10px 18px; cursor:pointer; }\n.mp-tools [aria-pressed=true] { background:#222; color:white; }\n/* @part in-view */\n.mp-in-view {\n  position:relative;\n  color:#202127;\n  font:400 clamp(10px,min(3.6cqw,5.35cqh),24px)/1.45 system-ui, \"Microsoft YaHei\", sans-serif;\n  &, & * { box-sizing:border-box; }\n  & button, & input { color:inherit; font:inherit; }\n  & button { display:inline-flex; align-items:center; justify-content:center; border:0; background:none; padding:0; cursor:pointer; }\n  & button:disabled { cursor:default; }\n  & :focus-visible { outline:2px solid #4689ff; outline-offset:3px; }\n  & svg { display:block; flex:none; }\n  & svg:not(.art) { width:1.25em; height:1.25em; }\n  width:min(23em,92cqw); padding:1.3em; border-radius:1.25em; background:white; box-shadow:0 .6em 2.2em #191b2610;\n  & header, & small, & section div { display:flex; align-items:center; }\n  & header { justify-content:space-between; margin-bottom:1em; font-weight:650; }\n  & small, & span { color:#707178; font-weight:430; }\n  & small { gap:.4em; }\n  & .scroll { height:11.5em; overflow:auto; scrollbar-width:thin; overscroll-behavior:contain; }\n  & section div { height:4.6em; border-top:1px solid #ededed; gap:1em; font-weight:550; transition:opacity calc(.45s * var(--mp-rate)) ease; }\n  & section.waiting div { opacity:0; }\n  & .art { width:3.5em; height:3.5em; border-radius:.8em; }\n  & span { font-variant-numeric:tabular-nums; font-size:.85em; }\n}\n@media (prefers-reduced-motion:reduce) {\n  .mp-in-view, .mp-in-view * { animation:none !important; transition:none !important; }\n}\n/* @end */\n"
};
})();
