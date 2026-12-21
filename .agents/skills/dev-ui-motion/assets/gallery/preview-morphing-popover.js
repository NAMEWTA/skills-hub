// 由组件独立页生成，请勿手改
(() => {
/* @part morphing-popover */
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
function mountMorphingPopover(node, {show = false} = {}) {
  const life = new AbortController();
  const on = (el, type, fn) => el.addEventListener(type, fn, {signal:life.signal});
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const one = selector => node.querySelector(selector);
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

  const launch = one('.launch'), panel = one('section'), input = one('textarea');
  function setOpen(open,focus = true) {
    node.classList.toggle('open',open);
    launch.setAttribute('aria-expanded',String(open));
    launch.inert = open;
    panel.inert = !open;
    if (focus) (open ? input : launch).focus({preventScroll:true});
  }
  on(launch,'click',()=>setOpen(true));
  on(one('.close'),'click',()=>setOpen(false));
  on(one('.save'),'click',()=>{
    one('span').textContent = input.value.trim() ? '改便签' : '写便签';
    node.dispatchEvent(new CustomEvent('notechange',{detail:input.value,bubbles:true}));
    setOpen(false);
  });
  on(document,'pointerdown',e=>{
    if (!panel.inert && !e.composedPath().includes(node)) setOpen(false,false);
  });
  on(node,'keydown',e=>{
    if (!panel.inert && e.key==='Escape' && !e.isComposing) {
      e.preventDefault();
      e.stopPropagation();
      setOpen(false);
    }
  });
  function play() { setOpen(panel.inert,false); }
  setOpen(false,false);
  cleanup(()=>setOpen(false,false));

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
  const demo = mountMorphingPopover(root.querySelector('.mp-morphing-popover'), {show:params.has('show')});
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
  html: "<main class=\"mp-stage\">\n<!-- @part morphing-popover -->\n<div class=\"mp-morphing-popover\">\n  <button type=\"button\" class=\"launch\" aria-expanded=\"false\" aria-haspopup=\"dialog\"><svg width=\"20\" height=\"20\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M12 5v14M5 12h14\"/></svg><span>写便签</span></button>\n  <section role=\"dialog\" aria-label=\"编辑便签\" inert>\n    <textarea rows=\"3\" aria-label=\"便签内容\" placeholder=\"写下你的想法…\"></textarea>\n    <div>\n      <button type=\"button\" class=\"close\">取消</button>\n      <button type=\"button\" class=\"save\">保存</button>\n    </div>\n  </section>\n</div>\n<!-- @end -->\n</main>\n<footer class=\"mp-tools\"><button type=\"button\">重播</button><button type=\"button\" aria-pressed=\"false\">慢速演示</button></footer>",
  css: "body { margin:0; background:#f0efeb; }\n.mp-stage { position:absolute; inset:0; display:grid; place-items:center; container-type:size; background:#f0efeb; overflow:hidden; }\nbody:has(.mp-tools:not([hidden])) .mp-stage { bottom:56px; }\n.mp-tools:not([hidden]) { position:fixed; inset:auto 0 0; height:56px; display:flex; align-items:center; justify-content:center; gap:8px; background:white; }\n.mp-tools button { font:14px system-ui; background:#f0f1f3; color:#24252a; border:0; border-radius:9px; padding:10px 18px; cursor:pointer; }\n.mp-tools [aria-pressed=true] { background:#222; color:white; }\n/* @part morphing-popover */\n.mp-morphing-popover {\n  position:relative;\n  color:#202127;\n  font:400 clamp(10px,min(3.6cqw,5.35cqh),24px)/1.45 system-ui, \"Microsoft YaHei\", sans-serif;\n  &, & * { box-sizing:border-box; }\n  & button, & input { color:inherit; font:inherit; }\n  & button { display:inline-flex; align-items:center; justify-content:center; border:0; background:none; padding:0; cursor:pointer; }\n  & button:disabled { cursor:default; }\n  & :focus-visible { outline:2px solid #4689ff; outline-offset:3px; }\n  & svg { display:block; flex:none; }\n  & svg:not(.art) { width:1.25em; height:1.25em; }\n  width:8em; max-width:90cqw; height:3.4em; position:relative; overflow:hidden; background:white; border-radius:2em; box-shadow:0 .3em 1.5em #17171716,inset 0 0 0 1px #0001; transition:width calc(.4s * var(--mp-rate)),height calc(.4s * var(--mp-rate)),border-radius calc(.4s * var(--mp-rate));\n  &.open { width:21em; height:13.2em; border-radius:1.2em; }\n  & .launch { position:absolute; top:0; left:0; height:3.4em; width:8em; gap:.5em; white-space:nowrap; font-weight:570; border-radius:inherit; outline-offset:-3px; }\n  & section { padding:3.4em 1em 1em; transition:opacity calc(.16s * var(--mp-rate)) calc(.18s * var(--mp-rate)); }\n  & section[inert] { opacity:0; visibility:hidden; pointer-events:none; transition-delay:0s; }\n  & textarea { border:0; padding:.65em; width:100%; height:5.5em; display:block; font:inherit; resize:none; background:#f5f5f4; border-radius:.65em; }\n  & section div { display:flex; justify-content:flex-end; margin-top:.7em; gap:.5em; }\n  & section button { padding:.55em .9em; font-size:.9em; border-radius:.7em; }\n  & .save { background:#242420; color:white; }\n}\n@media (prefers-reduced-motion:reduce) {\n  .mp-morphing-popover, .mp-morphing-popover * { animation:none !important; transition:none !important; }\n}\n/* @end */\n"
};
})();
