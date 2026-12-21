// 由组件独立页生成，请勿手改
(() => {
/* @part disclosure */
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
function mountDisclosure(node, {show = false} = {}) {
  const life = new AbortController();
  const on = (el, type, fn) => el.addEventListener(type, fn, {signal:life.signal});
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const one = selector => node.querySelector(selector);
  function setTempo(value) {
    show = !!value;
    node.style.setProperty('--mp-rate', show ? '1.55' : '1');
  }
  function motionChanged() {
    if (reduce.matches) {
      for (const effect of node.getAnimations({subtree:true})) effect.cancel();
    }
  }

  const button = one('button'), panel = one('.fold');
  function set(open) {
    button.setAttribute('aria-expanded',String(open));
    panel.inert = !open;
  }
  function play() { set(button.getAttribute('aria-expanded')!=='true'); }
  set(false);
  on(button,'click',play);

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
  const demo = mountDisclosure(root.querySelector('.mp-disclosure'), {show:params.has('show')});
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
  html: "<main class=\"mp-stage\">\n<!-- @part disclosure -->\n<div class=\"mp-disclosure\">\n  <div class=\"line\"><strong>春季画册</strong><small>已付款</small></div>\n  <div class=\"price\">¥ 128.00</div>\n  <button type=\"button\">订单明细<svg width=\"20\" height=\"20\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M5 9l7 7 7-7\"/></svg></button>\n  <div class=\"fold\"><div><p class=\"line\">印制费<span>¥ 120.00</span></p><p class=\"line\">配送费<span>¥ 8.00</span></p></div></div>\n</div>\n<!-- @end -->\n</main>\n<footer class=\"mp-tools\"><button type=\"button\">重播</button><button type=\"button\" aria-pressed=\"false\">慢速演示</button></footer>",
  css: "body { margin:0; background:#e2ebe8; }\n.mp-stage { position:absolute; inset:0; display:grid; place-items:center; container-type:size; background:#e2ebe8; overflow:hidden; }\nbody:has(.mp-tools:not([hidden])) .mp-stage { bottom:56px; }\n.mp-tools:not([hidden]) { position:fixed; inset:auto 0 0; height:56px; display:flex; align-items:center; justify-content:center; gap:8px; background:white; }\n.mp-tools button { font:14px system-ui; background:#f0f1f3; color:#24252a; border:0; border-radius:9px; padding:10px 18px; cursor:pointer; }\n.mp-tools [aria-pressed=true] { background:#222; color:white; }\n/* @part disclosure */\n.mp-disclosure {\n  position:relative;\n  color:#202127;\n  font:400 clamp(10px,min(3.6cqw,5.35cqh),24px)/1.45 system-ui, \"Microsoft YaHei\", sans-serif;\n  &, & * { box-sizing:border-box; }\n  & button, & input { color:inherit; font:inherit; }\n  & button { display:inline-flex; align-items:center; justify-content:center; border:0; background:none; padding:0; cursor:pointer; }\n  & button:disabled { cursor:default; }\n  & :focus-visible { outline:2px solid #4689ff; outline-offset:3px; }\n  & svg { display:block; flex:none; }\n  & svg:not(.art) { width:1.25em; height:1.25em; }\n  width:min(23em,92cqw); padding:1.3em; border-radius:1.25em; background:white; box-shadow:0 .6em 2.2em #191b2610;\n  width:20em; padding-bottom:.45em; position:absolute; top:14%; left:50%; transform:translateX(-50%);\n  & .line { display:flex; align-items:center; justify-content:space-between; }\n  & small { color:#10664e; }\n  & .price { font:580 2em/1.65 system-ui; margin-bottom:.28em; letter-spacing:-.04em; border-bottom:1px dashed #cfd6d7; }\n  & button { justify-content:space-between; width:100%; min-height:3em; text-align:left; font-weight:550; }\n  & button svg { transition:transform calc(.25s * var(--mp-rate)); }\n  & button[aria-expanded=true] svg { transform:rotate(180deg); }\n  & .fold { display:grid; grid-template-rows:0fr; opacity:0; transition:grid-template-rows calc(.3s * var(--mp-rate)) cubic-bezier(.2,.8,.3,1),opacity calc(.23s * var(--mp-rate)); }\n  & .fold > div { overflow:hidden; min-height:0; }\n  & [aria-expanded=true]+.fold { grid-template-rows:1fr; opacity:1; }\n  & p { color:#636670; font-size:.9em; margin:0 0 1em; }\n}\n@media (prefers-reduced-motion:reduce) {\n  .mp-disclosure, .mp-disclosure * { animation:none !important; transition:none !important; }\n}\n/* @end */\n"
};
})();
