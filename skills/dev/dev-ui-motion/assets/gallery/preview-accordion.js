// 由组件独立页生成，请勿手改
(() => {
/* @part accordion */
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
function mountAccordion(node, {show = false, onChange = () => {}} = {}) {
  const life = new AbortController();
  const on = (el, type, fn) => el.addEventListener(type, fn, {signal:life.signal});
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const all = selector => Array.from(node.querySelectorAll(selector));
  function setTempo(value) {
    show = !!value;
    node.style.setProperty('--mp-rate', show ? '1.55' : '1');
  }
  function motionChanged() {
    if (reduce.matches) {
      for (const effect of node.getAnimations({subtree:true})) effect.cancel();
    }
  }

  const buttons = all('button');
  let index = -1;
  function select(i) {
    index = i;
    buttons.forEach((b,n)=>{
      b.setAttribute('aria-expanded',String(n===i));
      b.nextElementSibling.inert = n!==i;
    });
    onChange(i);
  }
  buttons.forEach((b,i)=>{
    on(b,'click',()=>select(index===i?-1:i));
    on(b,'keydown',e=>{
      const n = {Home:0,End:buttons.length-1,ArrowUp:i-1,ArrowDown:i+1}[e.key];
      if (n==null) return;
      e.preventDefault();
      buttons[(n+buttons.length)%buttons.length].focus();
    });
  });
  select(0);
  function play() { select((index+1)%buttons.length); }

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
  const demo = mountAccordion(root.querySelector('.mp-accordion'), {show:params.has('show')});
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
  html: "<main class=\"mp-stage\">\n<!-- @part accordion -->\n<div class=\"mp-accordion\">\n  <section><button type=\"button\">可以离线使用吗？<svg width=\"20\" height=\"20\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M5 9l7 7 7-7\"/></svg></button><div class=\"fold\"><div><p>保存整个组件目录，直接打开 index.html 即可操作。</p></div></div></section>\n  <section><button type=\"button\">只想复用一段动效呢？<svg width=\"20\" height=\"20\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M5 9l7 7 7-7\"/></svg></button><div class=\"fold\"><div><p>在画廊打开详情，按片段名提取所需代码。</p></div></div></section>\n  <section><button type=\"button\">如何跟随系统减少动画？<svg width=\"20\" height=\"20\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M5 9l7 7 7-7\"/></svg></button><div class=\"fold\"><div><p>打开系统的减少动态效果选项，内容仍然可以展开。</p></div></div></section>\n</div>\n<!-- @end -->\n</main>\n<footer class=\"mp-tools\"><button type=\"button\">重播</button><button type=\"button\" aria-pressed=\"false\">慢速演示</button></footer>",
  css: "body { margin:0; background:#eef0f4; }\n.mp-stage { position:absolute; inset:0; display:grid; place-items:center; container-type:size; background:#eef0f4; overflow:hidden; }\nbody:has(.mp-tools:not([hidden])) .mp-stage { bottom:56px; }\n.mp-tools:not([hidden]) { position:fixed; inset:auto 0 0; height:56px; display:flex; align-items:center; justify-content:center; gap:8px; background:white; }\n.mp-tools button { font:14px system-ui; background:#f0f1f3; color:#24252a; border:0; border-radius:9px; padding:10px 18px; cursor:pointer; }\n.mp-tools [aria-pressed=true] { background:#222; color:white; }\n/* @part accordion */\n.mp-accordion {\n  position:relative;\n  color:#202127;\n  font:400 clamp(10px,min(3.6cqw,5.35cqh),24px)/1.45 system-ui, \"Microsoft YaHei\", sans-serif;\n  &, & * { box-sizing:border-box; }\n  & button, & input { color:inherit; font:inherit; }\n  & button { display:inline-flex; align-items:center; justify-content:center; border:0; background:none; padding:0; cursor:pointer; }\n  & button:disabled { cursor:default; }\n  & :focus-visible { outline:2px solid #4689ff; outline-offset:3px; }\n  & svg { display:block; flex:none; }\n  & svg:not(.art) { width:1.25em; height:1.25em; }\n  width:min(23em,92cqw); padding:1.3em; border-radius:1.25em; background:white; box-shadow:0 .6em 2.2em #191b2610;\n  padding:.55em 1.3em;\n  & section+section { border-top:1px solid #e3e4e9; }\n  & button { justify-content:space-between; width:100%; min-height:3em; text-align:left; font-weight:550; }\n  & button svg { transition:transform calc(.25s * var(--mp-rate)); }\n  & button[aria-expanded=true] svg { transform:rotate(180deg); }\n  & .fold { display:grid; grid-template-rows:0fr; opacity:0; transition:grid-template-rows calc(.3s * var(--mp-rate)) cubic-bezier(.2,.8,.3,1),opacity calc(.23s * var(--mp-rate)); }\n  & .fold > div { overflow:hidden; min-height:0; }\n  & [aria-expanded=true]+.fold { grid-template-rows:1fr; opacity:1; }\n  & p { color:#636670; font-size:.9em; margin:0 0 1em; }\n}\n@media (prefers-reduced-motion:reduce) {\n  .mp-accordion, .mp-accordion * { animation:none !important; transition:none !important; }\n}\n/* @end */\n"
};
})();
