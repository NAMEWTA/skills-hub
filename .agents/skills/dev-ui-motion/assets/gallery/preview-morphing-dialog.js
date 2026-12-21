// 由组件独立页生成，请勿手改
(() => {
/* @part morphing-dialog */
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
function mountMorphingDialog(node, {show = false} = {}) {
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
  const demo = mountMorphingDialog(root.querySelector('.mp-morphing-dialog'), {show:params.has('show')});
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
  html: "<main class=\"mp-stage\">\n<!-- @part morphing-dialog -->\n<div class=\"mp-morphing-dialog\">\n  <div class=\"sheet\">\n    <svg class=\"art\" viewBox=\"0 0 400 250\" aria-hidden=\"true\" preserveAspectRatio=\"xMidYMid slice\"><rect width=\"400\" height=\"250\" fill=\"#211f40\"/><g transform=\"translate(400) scale(-1 1)\"><circle cx=\"225\" cy=\"107\" r=\"43\" fill=\"#faefce\"/><path d=\"M0 126 63 99 87 104 189 52 233 103 249 100 320 142 400 92V250H0Z\" fill=\"#64618a\"/><path d=\"M0 83Q88 134 143 132T255 142Q289 150 400 111V250H0\" fill=\"#4a406b\"/><path d=\"M0 153Q94 133 223 165T400 137V250H0\" fill=\"#13152e\"/><path d=\"M252 159C135 172 242 178 156 192S55 220 20 250H170C115 227 130 212 195 195S161 173 252 159\" fill=\"#211f40\"/><path d=\"m60 71 6-1 5 5 7-6 6 1m35-33 7 1 4 4 5-5 7-1m-52 17 4 1 4 3 4-4 5-1\" stroke=\"#13152e\" stroke-width=\"2\" fill=\"none\"/></g></svg>\n    <strong>山谷夜曲</strong>\n    <small>野外录音集 · 第 3 期</small>\n    <button type=\"button\" class=\"launch\" aria-expanded=\"false\" aria-haspopup=\"dialog\" aria-label=\"查看山谷夜曲\"><svg width=\"20\" height=\"20\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M14 4h6v6m0-6-7 7m-3 9H4v-6m0 6 7-7\"/></svg></button>\n    <section role=\"dialog\" aria-label=\"山谷夜曲，野外录音集第 3 期\" inert>\n      <p>从山脚的溪流到入夜的松林，沿一条小路收录了六段夏夜的声音。</p>\n      <button type=\"button\" class=\"close\" aria-label=\"关闭详情\"><svg width=\"20\" height=\"20\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M6 6l12 12M18 6 6 18\"/></svg></button>\n    </section>\n  </div>\n</div>\n<!-- @end -->\n</main>\n<footer class=\"mp-tools\"><button type=\"button\">重播</button><button type=\"button\" aria-pressed=\"false\">慢速演示</button></footer>",
  css: "body { margin:0; background:#e9e8f2; }\n.mp-stage { position:absolute; inset:0; display:grid; place-items:center; container-type:size; background:#e9e8f2; overflow:hidden; }\nbody:has(.mp-tools:not([hidden])) .mp-stage { bottom:56px; }\n.mp-tools:not([hidden]) { position:fixed; inset:auto 0 0; height:56px; display:flex; align-items:center; justify-content:center; gap:8px; background:white; }\n.mp-tools button { font:14px system-ui; background:#f0f1f3; color:#24252a; border:0; border-radius:9px; padding:10px 18px; cursor:pointer; }\n.mp-tools [aria-pressed=true] { background:#222; color:white; }\n/* @part morphing-dialog */\n.mp-morphing-dialog {\n  position:relative;\n  color:#202127;\n  font:400 clamp(10px,min(3.6cqw,5.35cqh),24px)/1.45 system-ui, \"Microsoft YaHei\", sans-serif;\n  &, & * { box-sizing:border-box; }\n  & button, & input { color:inherit; font:inherit; }\n  & button { display:inline-flex; align-items:center; justify-content:center; border:0; background:none; padding:0; cursor:pointer; }\n  & button:disabled { cursor:default; }\n  & :focus-visible { outline:2px solid #4689ff; outline-offset:3px; }\n  & svg { display:block; flex:none; }\n  & svg:not(.art) { width:1.25em; height:1.25em; }\n  width:min(27em,100cqw); height:min(18em,100cqh); display:grid; place-items:center; isolation:isolate; border-radius:1.2em; transition:background calc(.2s * var(--mp-rate));\n  &.open { background:#1b202856; }\n  & .sheet { width:12em; height:11em; border-radius:1.2em; overflow:hidden; position:relative; background:white; box-shadow:0 .45em 1.4em #151b3520; transition:width calc(.38s * var(--mp-rate)),height calc(.38s * var(--mp-rate)),border-radius calc(.38s * var(--mp-rate)); }\n  &.open .sheet { width:min(22em,92%); height:16.4em; border-radius:1.5em; }\n  & .art { width:100%; height:6.7em; transition:height calc(.38s * var(--mp-rate)); }\n  &.open .art { height:8.25em; }\n  & strong, & small { display:block; margin-left:1rem; white-space:nowrap; }\n  & strong { font-size:1.05em; margin-top:.55em; transition:font-size calc(.38s * var(--mp-rate)); }\n  &.open strong { font-size:1.25em; }\n  & small { color:#646477; font-size:.78em; margin-top:.16em; }\n  & .launch { position:absolute; inset:0; width:100%; height:100%; align-items:flex-start; justify-content:flex-end; padding:.75em; color:white; }\n  & .launch:focus-visible { outline-offset:-3px; border-radius:inherit; }\n  & .launch[inert] { visibility:hidden; }\n  & section { transition:opacity calc(.18s * var(--mp-rate)) calc(.17s * var(--mp-rate)); }\n  & section[inert] { opacity:0; transition-delay:0s; pointer-events:none; }\n  & p { width:calc(100% - 2rem); margin:.7em 1rem; font-size:.87em; line-height:1.65; color:#484955; }\n  & .close { position:absolute; top:.8em; right:.8em; width:2.15em; height:2.15em; background:white; border-radius:50%; }\n}\n@media (prefers-reduced-motion:reduce) {\n  .mp-morphing-dialog, .mp-morphing-dialog * { animation:none !important; transition:none !important; }\n}\n/* @end */\n"
};
})();
