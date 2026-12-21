// 由组件独立页生成，请勿手改
(() => {
/* @part scroll-progress */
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
function mountScrollProgress(node, {show = false} = {}) {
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

  const scroller = one('article'), bar = one('i'), output = one('output');
  output.setAttribute('aria-live','off');
  function update() {
    const range = scroller.scrollHeight-scroller.clientHeight;
    const progress = range>0 ? Math.min(1,Math.max(0,scroller.scrollTop/range)) : 0;
    bar.style.transform = 'scaleX('+progress+')';
    output.value = Math.round(progress*100)+'%';
  }
  on(scroller,'scroll',update);
  const observer = new ResizeObserver(update);
  observer.observe(scroller);
  observer.observe(one('article div'));
  cleanup(()=>observer.disconnect());
  function play() {
    const target = scroller.scrollTop>2 ? 0 : scroller.scrollHeight*.54;
    scroller.scrollTo({top:target,behavior:reduce.matches ? 'instant' : 'smooth'});
  }
  update();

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
  const demo = mountScrollProgress(root.querySelector('.mp-scroll-progress'), {show:params.has('show')});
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
  html: "<main class=\"mp-stage\">\n<!-- @part scroll-progress -->\n<div class=\"mp-scroll-progress\">\n  <header><b>山行手记</b><output>0%</output></header>\n  <div class=\"line\"><i></i></div>\n  <article tabindex=\"0\" aria-label=\"向下滚动阅读\">\n    <div>\n      <small>路线 07　/　北坡</small>\n      <h3>沿溪流向上</h3>\n      <p>清晨从石桥出发，水声就在右手边。沿着旧石阶，走过第一片杉树林。</p>\n      <svg class=\"art\" viewBox=\"0 0 400 250\" aria-hidden=\"true\" preserveAspectRatio=\"xMidYMid slice\"><rect width=\"400\" height=\"250\" fill=\"#fae2c3\"/><g><circle cx=\"239\" cy=\"98\" r=\"43\" fill=\"#e67437\"/><path d=\"M0 126 63 99 87 104 189 52 233 103 249 100 320 142 400 92V250H0Z\" fill=\"#afbc91\"/><path d=\"M0 83Q88 134 143 132T255 142Q289 150 400 111V250H0\" fill=\"#478177\"/><path d=\"M0 153Q94 133 223 165T400 137V250H0\" fill=\"#0e4540\"/><path d=\"M252 159C135 172 242 178 156 192S55 220 20 250H170C115 227 130 212 195 195S161 173 252 159\" fill=\"#fae2c3\"/><path d=\"m60 71 6-1 5 5 7-6 6 1m35-33 7 1 4 4 5-5 7-1m-52 17 4 1 4 3 4-4 5-1\" stroke=\"#0e4540\" stroke-width=\"2\" fill=\"none\"/></g></svg>\n      <h3>风口</h3>\n      <p>越过山脊时停一停。远处那条弯曲的银线，就是清晨经过的小溪。</p>\n      <p>回程从木屋旁的岔路下山。走到旧桥时，山坡已浸在暮色里。</p>\n    </div>\n  </article>\n</div>\n<!-- @end -->\n</main>\n<footer class=\"mp-tools\"><button type=\"button\">重播</button><button type=\"button\" aria-pressed=\"false\">慢速演示</button></footer>",
  css: "body { margin:0; background:#ecf2ef; }\n.mp-stage { position:absolute; inset:0; display:grid; place-items:center; container-type:size; background:#ecf2ef; overflow:hidden; }\nbody:has(.mp-tools:not([hidden])) .mp-stage { bottom:56px; }\n.mp-tools:not([hidden]) { position:fixed; inset:auto 0 0; height:56px; display:flex; align-items:center; justify-content:center; gap:8px; background:white; }\n.mp-tools button { font:14px system-ui; background:#f0f1f3; color:#24252a; border:0; border-radius:9px; padding:10px 18px; cursor:pointer; }\n.mp-tools [aria-pressed=true] { background:#222; color:white; }\n/* @part scroll-progress */\n.mp-scroll-progress {\n  position:relative;\n  color:#202127;\n  font:400 clamp(10px,min(3.6cqw,5.35cqh),24px)/1.45 system-ui, \"Microsoft YaHei\", sans-serif;\n  &, & * { box-sizing:border-box; }\n  & button, & input { color:inherit; font:inherit; }\n  & button { display:inline-flex; align-items:center; justify-content:center; border:0; background:none; padding:0; cursor:pointer; }\n  & button:disabled { cursor:default; }\n  & :focus-visible { outline:2px solid #4689ff; outline-offset:3px; }\n  & svg { display:block; flex:none; }\n  & svg:not(.art) { width:1.25em; height:1.25em; }\n  width:min(23em,92cqw); padding:1.3em; border-radius:1.25em; background:white; box-shadow:0 .6em 2.2em #191b2610; padding:0; overflow:hidden; width:min(21em,88cqw);\n  & header { display:flex; justify-content:space-between; padding:1em 1.4em; font-size:.87em; }\n  & output { font-variant-numeric:tabular-nums; color:#086458; }\n  & .line { background:#e7eeeb; height:.23em; }\n  & i { display:block; height:100%; background:#188272; transform-origin:left center; transform:scaleX(0); transition:transform calc(.15s * var(--mp-rate)) ease-out; }\n  & article { height:11.5em; overflow:auto; overscroll-behavior:contain; scrollbar-width:thin; outline-offset:-3px; }\n  & article div { padding:1.25em 1.4em; }\n  & small { color:#467369; font-size:.78em; }\n  & h3 { margin:.25em 0 0; font-size:1.45em; }\n  & p { font-size:.95em; color:#5e6265; line-height:1.85; margin:.75em 0 1em; }\n  & .art { width:100%; border-radius:.5em; margin-bottom:1em; }\n}\n@media (prefers-reduced-motion:reduce) {\n  .mp-scroll-progress, .mp-scroll-progress * { animation:none !important; transition:none !important; }\n}\n/* @end */\n"
};
})();
