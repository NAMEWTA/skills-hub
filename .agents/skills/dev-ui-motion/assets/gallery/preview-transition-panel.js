// 由组件独立页生成，请勿手改
(() => {
/* @part transition-panel */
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
function mountTransitionPanel(node, {show = false} = {}) {
  const life = new AbortController();
  const on = (el, type, fn) => el.addEventListener(type, fn, {signal:life.signal});
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const all = selector => Array.from(node.querySelectorAll(selector));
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

  const tabs = all('button'), panels = all('section');
  let active = 0;
  function select(index) {
    if (!panels[index]) return;
    const previous = active;
    active = index;
    const d = Math.sign(index-previous)*28;
    tabs.forEach((b,i)=>{
      b.setAttribute('aria-pressed',String(i===index));
      panels[i].inert = i!==index;
      panels[i].getAnimations().forEach(a=>a.cancel());
    });
    if (!d) return;
    tween(panels[previous],[{visibility:'visible',opacity:1},{visibility:'visible',opacity:0,transform:'translateX('+(-d)+'px)'}],160);
    tween(panels[index],[{opacity:0,transform:'translateX('+d+'px)'},{opacity:1,transform:'none'}],260,70);
  }
  tabs.forEach((b,i)=>on(b,'click',()=>select(i)));
  select(0);
  function play() { select((active+1)%tabs.length); }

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
  const demo = mountTransitionPanel(root.querySelector('.mp-transition-panel'), {show:params.has('show')});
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
  html: "<main class=\"mp-stage\">\n<!-- @part transition-panel -->\n<div class=\"mp-transition-panel\">\n  <header><button type=\"button\">构图</button><button type=\"button\">光线</button><button type=\"button\">色彩</button></header>\n  <div><section><svg class=\"art\" viewBox=\"0 0 400 250\" aria-hidden=\"true\" preserveAspectRatio=\"xMidYMid slice\"><rect width=\"400\" height=\"250\" fill=\"#ffc392\"/><g><circle cx=\"267\" cy=\"80\" r=\"43\" fill=\"#faf5ce\"/><path d=\"M0 126 63 99 87 104 189 52 233 103 249 100 320 142 400 92V250H0Z\" fill=\"#ea7645\"/><path d=\"M0 83Q88 134 143 132T255 142Q289 150 400 111V250H0\" fill=\"#b64136\"/><path d=\"M0 153Q94 133 223 165T400 137V250H0\" fill=\"#42223c\"/><path d=\"M252 159C135 172 242 178 156 192S55 220 20 250H170C115 227 130 212 195 195S161 173 252 159\" fill=\"#ffc392\"/><path d=\"m60 71 6-1 5 5 7-6 6 1m35-33 7 1 4 4 5-5 7-1m-52 17 4 1 4 3 4-4 5-1\" stroke=\"#42223c\" stroke-width=\"2\" fill=\"none\"/></g></svg><div><strong>留出呼吸</strong><p>把地平线移到画面下方，让天空占据主要篇幅。</p></div></section>\n  <section><svg class=\"art\" viewBox=\"0 0 400 250\" aria-hidden=\"true\" preserveAspectRatio=\"xMidYMid slice\"><rect width=\"400\" height=\"250\" fill=\"#c6e0e8\"/><g transform=\"translate(400) scale(-1 1)\"><circle cx=\"253\" cy=\"89\" r=\"43\" fill=\"#fffcdf\"/><path d=\"M0 126 63 99 87 104 189 52 233 103 249 100 320 142 400 92V250H0Z\" fill=\"#7398a5\"/><path d=\"M0 83Q88 134 143 132T255 142Q289 150 400 111V250H0\" fill=\"#315875\"/><path d=\"M0 153Q94 133 223 165T400 137V250H0\" fill=\"#142841\"/><path d=\"M252 159C135 172 242 178 156 192S55 220 20 250H170C115 227 130 212 195 195S161 173 252 159\" fill=\"#c6e0e8\"/><path d=\"m60 71 6-1 5 5 7-6 6 1m35-33 7 1 4 4 5-5 7-1m-52 17 4 1 4 3 4-4 5-1\" stroke=\"#142841\" stroke-width=\"2\" fill=\"none\"/></g></svg><div><strong>等待斜阳</strong><p>沿河道向西走，逆光会勾出树梢的轮廓。</p></div></section>\n  <section><svg class=\"art\" viewBox=\"0 0 400 250\" aria-hidden=\"true\" preserveAspectRatio=\"xMidYMid slice\"><rect width=\"400\" height=\"250\" fill=\"#fae2c3\"/><g><circle cx=\"239\" cy=\"98\" r=\"43\" fill=\"#e67437\"/><path d=\"M0 126 63 99 87 104 189 52 233 103 249 100 320 142 400 92V250H0Z\" fill=\"#afbc91\"/><path d=\"M0 83Q88 134 143 132T255 142Q289 150 400 111V250H0\" fill=\"#478177\"/><path d=\"M0 153Q94 133 223 165T400 137V250H0\" fill=\"#0e4540\"/><path d=\"M252 159C135 172 242 178 156 192S55 220 20 250H170C115 227 130 212 195 195S161 173 252 159\" fill=\"#fae2c3\"/><path d=\"m60 71 6-1 5 5 7-6 6 1m35-33 7 1 4 4 5-5 7-1m-52 17 4 1 4 3 4-4 5-1\" stroke=\"#0e4540\" stroke-width=\"2\" fill=\"none\"/></g></svg><div><strong>寻找邻色</strong><p>用两种接近的暖色表现远山，再用冷色强调前景。</p></div></section></div>\n</div>\n<!-- @end -->\n</main>\n<footer class=\"mp-tools\"><button type=\"button\">重播</button><button type=\"button\" aria-pressed=\"false\">慢速演示</button></footer>",
  css: "body { margin:0; background:#edf0f4; }\n.mp-stage { position:absolute; inset:0; display:grid; place-items:center; container-type:size; background:#edf0f4; overflow:hidden; }\nbody:has(.mp-tools:not([hidden])) .mp-stage { bottom:56px; }\n.mp-tools:not([hidden]) { position:fixed; inset:auto 0 0; height:56px; display:flex; align-items:center; justify-content:center; gap:8px; background:white; }\n.mp-tools button { font:14px system-ui; background:#f0f1f3; color:#24252a; border:0; border-radius:9px; padding:10px 18px; cursor:pointer; }\n.mp-tools [aria-pressed=true] { background:#222; color:white; }\n/* @part transition-panel */\n.mp-transition-panel {\n  position:relative;\n  color:#202127;\n  font:400 clamp(10px,min(3.6cqw,5.35cqh),24px)/1.45 system-ui, \"Microsoft YaHei\", sans-serif;\n  &, & * { box-sizing:border-box; }\n  & button, & input { color:inherit; font:inherit; }\n  & button { display:inline-flex; align-items:center; justify-content:center; border:0; background:none; padding:0; cursor:pointer; }\n  & button:disabled { cursor:default; }\n  & :focus-visible { outline:2px solid #4689ff; outline-offset:3px; }\n  & svg { display:block; flex:none; }\n  & svg:not(.art) { width:1.25em; height:1.25em; }\n  width:min(23em,92cqw); padding:1.3em; border-radius:1.25em; background:white; box-shadow:0 .6em 2.2em #191b2610;\n  & header { display:flex; gap:1.2em; border-bottom:1px solid #dedee5; }\n  & button { font-size:.92em; min-height:2.9em; color:#6a6b78; border-bottom:2px solid transparent; padding:0 .2em; }\n  & button[aria-pressed=true] { color:#15151c; border-color:currentColor; }\n  & > div { display:grid; overflow:hidden; margin-top:1.3em; }\n  & section { display:grid; grid-template-columns:6em 1fr; grid-area:1/1; gap:1em; align-items:center; }\n  & section[inert] { visibility:hidden; }\n  & .art { width:6em; height:7em; border-radius:.6em; }\n  & p { font-size:.88em; margin:.5em 0 0; color:#515567; }\n}\n@media (prefers-reduced-motion:reduce) {\n  .mp-transition-panel, .mp-transition-panel * { animation:none !important; transition:none !important; }\n}\n/* @end */\n"
};
})();
