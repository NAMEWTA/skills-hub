// 由组件独立页生成，请勿手改
(() => {
/* @part dialog */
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
function mountDialog(node, {show = false} = {}) {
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

  const launch = one('.launch'), panel = one('[role=dialog]');
  const close = one('.close');
  function setOpen(open,focus = true) {
    node.classList.toggle('open',open);
    launch.setAttribute('aria-expanded',String(open));
    launch.inert = open;
    panel.inert = !open;
    if (focus) (open ? close : launch).focus({preventScroll:true});
  }
  on(launch,'click',()=>setOpen(true));
  on(close,'click',()=>setOpen(false));
  on(node,'click',e=>{
    if (e.target===node && !panel.inert) setOpen(false);
  });
  on(node,'keydown',e=>{
    if (panel.inert) return;
    if (e.key==='Escape') {
      e.preventDefault();
      e.stopPropagation();
      setOpen(false);
    }
    if (e.key==='Tab') {
      const actions = all('[role=dialog] button');
      const index = actions.indexOf(e.target);
      const delta = e.shiftKey ? -1 : 1;
      e.preventDefault();
      actions[(index+delta+actions.length)%actions.length].focus();
    }
  });
  function play() { setOpen(panel.inert,false); }
  setOpen(false,false);
  cleanup(()=>setOpen(false,false));
  let saved = false;
  on(one('.accept'),'click',()=>{
    saved = !saved;
    one('.launch span').textContent = saved ? '移出书单' : '加入书单';
    one('strong').textContent = saved ? '移出周末书单？' : '加入周末书单？';
    one('p').textContent = saved ? '原书和你的笔记会保留。' : '下次可以在书单中找到《荒野之声》。';
    one('.accept').textContent = saved ? '移出' : '加入';
    setOpen(false);
  });

  setTempo(show);
  on(reduce, 'change', motionChanged);
  return {
    setOpen, setTempo, replay() { play(); },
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
  const demo = mountDialog(root.querySelector('.mp-dialog'), {show:params.has('show')});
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
  html: "<main class=\"mp-stage\">\n<!-- @part dialog -->\n<div class=\"mp-dialog\">\n  <button class=\"launch\" type=\"button\" aria-haspopup=\"dialog\" aria-expanded=\"false\"><svg width=\"20\" height=\"20\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M3 6a2 2 0 0 1 2-2h5l2 3h7a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z\"/></svg><span>加入书单</span></button>\n  <section role=\"dialog\" aria-label=\"更改书单\" inert>\n    <strong>加入周末书单？</strong>\n    <p>下次可以在书单中找到《荒野之声》。</p>\n    <div><button type=\"button\" class=\"close\">取消</button><button type=\"button\" class=\"accept\">加入</button></div>\n  </section>\n</div>\n<!-- @end -->\n</main>\n<footer class=\"mp-tools\"><button type=\"button\">重播</button><button type=\"button\" aria-pressed=\"false\">慢速演示</button></footer>",
  css: "body { margin:0; background:#efeff1; }\n.mp-stage { position:absolute; inset:0; display:grid; place-items:center; container-type:size; background:#efeff1; overflow:hidden; }\nbody:has(.mp-tools:not([hidden])) .mp-stage { bottom:56px; }\n.mp-tools:not([hidden]) { position:fixed; inset:auto 0 0; height:56px; display:flex; align-items:center; justify-content:center; gap:8px; background:white; }\n.mp-tools button { font:14px system-ui; background:#f0f1f3; color:#24252a; border:0; border-radius:9px; padding:10px 18px; cursor:pointer; }\n.mp-tools [aria-pressed=true] { background:#222; color:white; }\n/* @part dialog */\n.mp-dialog {\n  position:relative;\n  color:#202127;\n  font:400 clamp(10px,min(3.6cqw,5.35cqh),24px)/1.45 system-ui, \"Microsoft YaHei\", sans-serif;\n  &, & * { box-sizing:border-box; }\n  & button, & input { color:inherit; font:inherit; }\n  & button { display:inline-flex; align-items:center; justify-content:center; border:0; background:none; padding:0; cursor:pointer; }\n  & button:disabled { cursor:default; }\n  & :focus-visible { outline:2px solid #4689ff; outline-offset:3px; }\n  & svg { display:block; flex:none; }\n  & svg:not(.art) { width:1.25em; height:1.25em; }\n  width:min(27em,100cqw); height:min(18em,100cqh); display:grid; place-items:center; isolation:isolate; border-radius:1.2em; transition:background calc(.2s * var(--mp-rate));\n  &.open { background:#1b202856; }\n  & button { border-radius:.7em; background:#eeeef0; padding:.65em 1.1em; gap:.6em; }\n  & .launch, & .accept { color:white; background:#25252b; }\n  &.open .launch { visibility:hidden; }\n  & section { position:absolute; width:min(21em,88%); padding:1.35em; background:white; border-radius:1.1em; box-shadow:0 1em 3em #14181c29; transition:opacity calc(.2s * var(--mp-rate)),transform calc(.2s * var(--mp-rate)); }\n  & section[inert] { opacity:0; transform:scale(.9); pointer-events:none; }\n  & strong { font-size:1.2em; }\n  & p { margin:.6em 0 1.8em; font-size:.92em; color:#62646b; }\n  & section div { display:flex; justify-content:flex-end; gap:.6em; font-size:.93em; }\n}\n@media (prefers-reduced-motion:reduce) {\n  .mp-dialog, .mp-dialog * { animation:none !important; transition:none !important; }\n}\n/* @end */\n"
};
})();
