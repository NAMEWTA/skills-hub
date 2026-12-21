// 由组件独立页生成，请勿手改
(() => {
/* @part dock */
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
function mountDock(node, {show = false, magnification = 80, distance = 150} = {}) {
  const life = new AbortController();
  const on = (el, type, fn) => el.addEventListener(type, fn, {signal:life.signal});
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const one = selector => node.querySelector(selector);
  const all = selector => Array.from(node.querySelectorAll(selector));
  const speed = () => show ? 1.55 : 1;
  const timers = new Set();
  function stopReplay() {
    for (const timer of timers) clearTimeout(timer);
    timers.clear();
  }
  function later(ms, fn) {
    const timer = setTimeout(() => { timers.delete(timer); fn(); }, ms * speed());
    timers.add(timer);
  }
  on(node, 'pointerdown', stopReplay);
  on(node, 'keydown', stopReplay);
  on(node, 'click', stopReplay);
  function setTempo(value) {
    show = !!value;
    node.style.setProperty('--mp-rate', show ? '1.55' : '1');
  }
  function motionChanged() {
    if (reduce.matches) {
      for (const effect of node.getAnimations({subtree:true})) effect.cancel();
      stopReplay();
    }
    changeMotion();
  }

  const buttons = all('button'), panel = one('.panel');
  function magnify(position,active) {
    const unit = parseFloat(getComputedStyle(node).fontSize);
    const centers = buttons.map(b=>{
      const box = b.getBoundingClientRect();
      return box.left+box.width/2;
    });
    const sizes = centers.map(center=>40+(magnification-40)*Math.max(0,1-Math.abs(center-position)*16/(unit*distance)));
    const available = node.parentElement.clientWidth/unit-4;
    const fit = Math.min(1,Math.max(10,available)*16/sizes.reduce((a,b)=>a+b,0));
    buttons.forEach((button,i)=>{
      button.style.setProperty('--size',(reduce.matches ? 2.5 : sizes[i]/16*fit)+'em');
      button.classList.toggle('near',button===active);
    });
  }
  function hover(button) {
    const box = button.getBoundingClientRect();
    magnify(box.left+box.width/2,button);
  }
  function reset() { magnify(Infinity); }
  function select(active) {
    buttons.forEach(b=>b.setAttribute('aria-pressed',String(active===b)));
  }
  buttons.forEach(b=>{
    on(b,'focus',()=>{ stopReplay(); hover(b); });
    on(b,'click',()=>{ select(b); hover(b); });
  });
  on(panel,'pointermove',e=>{
    stopReplay();
    magnify(e.clientX,e.target.closest('button'));
  });
  for (const name of ['pointerleave','pointercancel','focusout']) on(panel,name,reset);
  function changeMotion() { reset(); }
  function play() {
    if (reduce.matches) return;
    buttons.forEach((b,i)=>later(i*210,()=>hover(b)));
    later(buttons.length*210+250,reset);
  }
  select(buttons[0]);

  setTempo(show);
  on(reduce, 'change', motionChanged);
  return {
    setTempo, replay() { stopReplay(); play(); },
    destroy() {
      life.abort();
      stopReplay();
      for (const effect of node.getAnimations({subtree:true})) effect.cancel();
    }
  };
}
/* @end */

function mountDemo(root, params) {
  const tools = root.querySelector('.mp-tools');
  tools.hidden = params.has('embed');
  const demo = mountDock(root.querySelector('.mp-dock'), {show:params.has('show')});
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
  html: "<main class=\"mp-stage\">\n<!-- @part dock -->\n<div class=\"mp-dock\">\n  <div class=\"panel\" role=\"group\" aria-label=\"快捷入口\">\n    <button type=\"button\" style=\"--tile:#304238\" aria-label=\"首页\"><svg width=\"20\" height=\"20\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M3 10 12 3l9 7v10H3ZM9 20v-7h6v7\"/></svg><span>首页</span></button>\n    <button type=\"button\" style=\"--tile:#206bc0\" aria-label=\"文件\"><svg width=\"20\" height=\"20\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M3 6a2 2 0 0 1 2-2h5l2 3h7a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z\"/></svg><span>文件</span></button>\n    <button type=\"button\" style=\"--tile:#535b67\" aria-label=\"相机\"><svg width=\"20\" height=\"20\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M3 8h4l2-3h6l2 3h4v12H3zM16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0Z\"/></svg><span>相机</span></button>\n    <button type=\"button\" style=\"--tile:#be384c\" aria-label=\"音乐\"><svg width=\"20\" height=\"20\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M9 17V6l11-3v12M9 17a3 3 0 1 1-6 0 3 3 0 1 1 6 0Zm11-2a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z\"/></svg><span>音乐</span></button>\n    <button type=\"button\" style=\"--tile:#715bb3\" aria-label=\"邮件\"><svg width=\"20\" height=\"20\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M3 5h18v14H3zM3 6l9 8 9-8\"/></svg><span>邮件</span></button>\n  </div>\n</div>\n<!-- @end -->\n</main>\n<footer class=\"mp-tools\"><button type=\"button\">重播</button><button type=\"button\" aria-pressed=\"false\">慢速演示</button></footer>",
  css: "body { margin:0; background:linear-gradient(135deg,#d3e5e1,#e1ddea); }\n.mp-stage { position:absolute; inset:0; display:grid; place-items:center; container-type:size; background:linear-gradient(135deg,#d3e5e1,#e1ddea); overflow:hidden; }\nbody:has(.mp-tools:not([hidden])) .mp-stage { bottom:56px; }\n.mp-tools:not([hidden]) { position:fixed; inset:auto 0 0; height:56px; display:flex; align-items:center; justify-content:center; gap:8px; background:white; }\n.mp-tools button { font:14px system-ui; background:#f0f1f3; color:#24252a; border:0; border-radius:9px; padding:10px 18px; cursor:pointer; }\n.mp-tools [aria-pressed=true] { background:#222; color:white; }\n/* @part dock */\n.mp-dock {\n  position:relative;\n  color:#202127;\n  font:400 clamp(10px,min(3.6cqw,5.35cqh),24px)/1.45 system-ui, \"Microsoft YaHei\", sans-serif;\n  &, & * { box-sizing:border-box; }\n  & button, & input { color:inherit; font:inherit; }\n  & button { display:inline-flex; align-items:center; justify-content:center; border:0; background:none; padding:0; cursor:pointer; }\n  & button:disabled { cursor:default; }\n  & :focus-visible { outline:2px solid #4689ff; outline-offset:3px; }\n  & svg { display:block; flex:none; }\n  & svg:not(.art) { width:1.25em; height:1.25em; }\n  padding-top:3em;\n  & .panel { display:flex; align-items:flex-end; gap:.42em; height:4em; padding:0 .75em .75em; background:#ffffffb0; border-radius:1.25em; box-shadow:0 .9em 2em #2f374721,inset 0 0 0 1px #fffd; }\n  & button { position:relative; width:var(--size,2.5em); height:var(--size,2.5em); border-radius:26%; background:var(--tile); color:white; transition:width calc(.17s * var(--mp-rate)),height calc(.17s * var(--mp-rate)); }\n  & button svg:not(.art) { width:52%; height:52%; }\n  & [aria-pressed=true]::after { content:\"\"; position:absolute; bottom:-.5em; width:.26em; height:.26em; border-radius:50%; background:#30323b; }\n  & span { position:absolute; bottom:100%; white-space:nowrap; font-size:.78em; padding:.35em .65em; background:#25252a; border-radius:.65em; opacity:0; pointer-events:none; transition:all calc(.2s * var(--mp-rate)); }\n  & .near span, & :focus-visible span { opacity:1; transform:translateY(-.8em); }\n}\n@media (prefers-reduced-motion:reduce) {\n  .mp-dock, .mp-dock * { animation:none !important; transition:none !important; }\n}\n/* @end */\n"
};
})();
