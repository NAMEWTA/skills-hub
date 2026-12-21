// 由组件独立页生成，请勿手改
(() => {
/* @part text-effect */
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
function mountTextEffect(node, {show = false, speedReveal = 1, speedSegment = 1} = {}) {
  const life = new AbortController();
  const on = (el, type, fn) => el.addEventListener(type, fn, {signal:life.signal});
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const one = selector => node.querySelector(selector);
  const all = selector => Array.from(node.querySelectorAll(selector));
  const speed = () => show ? 1.55 : 1;
  function tween(el, frames, ms, delay = 0, easing = 'cubic-bezier(.22,.85,.28,1)') {
    if (reduce.matches) return;
    return el.animate(frames, {duration:ms*speed(), delay:delay*speed(), easing, fill:'backwards'});
  }
  const chars = text => Array.from(new Intl.Segmenter(undefined, {granularity:'grapheme'}).segment(text), p => p.segment);
  function setTempo(value) {
    show = !!value;
    node.style.setProperty('--mp-rate', show ? '1.55' : '1');
  }
  function motionChanged() {
    if (reduce.matches) {
      for (const effect of node.getAnimations({subtree:true})) effect.cancel();
    }
  }

  const text = one('.text');
  const lines = (text.getAttribute('aria-label') || text.textContent).split('\n');
  text.setAttribute('aria-label',lines.join('\n'));
  let by = 'word';
  function reveal(mode) {
    by = mode;
    all('[data-by]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.by===mode)));
    const nodes = [];
    for (const line of lines) {
      if (nodes.length) nodes.push(document.createElement('br'));
      const units = mode==='line' ? [line] : mode==='char' ? chars(line) :
        Array.from(new Intl.Segmenter('zh',{granularity:'word'}).segment(line),s=>s.segment);
      for (const unit of units) {
        const span = document.createElement('span');
        span.textContent = unit;
        nodes.push(span);
      }
    }
    text.replaceChildren(...nodes);
    const initial = {char:{transform:'scale(.3)'},word:{filter:'blur(12px)',transform:'translateY(20px)'},line:{}}[mode];
    const stagger = {char:30,word:50,line:100}[mode];
    all('span').forEach((el,i)=>tween(el,[{...initial,opacity:0},{opacity:1,transform:'none',filter:'blur(0px)'}],
      300/speedSegment,stagger*i/speedReveal));
  }
  function play() { reveal(by); }
  all('[data-by]').forEach(b=>on(b,'click',()=>reveal(b.dataset.by)));
  on(text,'click',play);
  play();

  setTempo(show);
  on(reduce, 'change', motionChanged);
  return {
    reveal, setTempo, replay() { play(); },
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
  const demo = mountTextEffect(root.querySelector('.mp-text-effect'), {show:params.has('show')});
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
  html: "<main class=\"mp-stage\">\n<!-- @part text-effect -->\n<div class=\"mp-text-effect\">\n  <button type=\"button\" class=\"text\">山海之间\n  A quiet crossing.</button>\n  <div><button type=\"button\" data-by=\"char\">按字</button><button type=\"button\" data-by=\"word\">按词</button><button type=\"button\" data-by=\"line\">按行</button></div>\n</div>\n<!-- @end -->\n</main>\n<footer class=\"mp-tools\"><button type=\"button\">重播</button><button type=\"button\" aria-pressed=\"false\">慢速演示</button></footer>",
  css: "body { margin:0; background:#f3eee6; }\n.mp-stage { position:absolute; inset:0; display:grid; place-items:center; container-type:size; background:#f3eee6; overflow:hidden; }\nbody:has(.mp-tools:not([hidden])) .mp-stage { bottom:56px; }\n.mp-tools:not([hidden]) { position:fixed; inset:auto 0 0; height:56px; display:flex; align-items:center; justify-content:center; gap:8px; background:white; }\n.mp-tools button { font:14px system-ui; background:#f0f1f3; color:#24252a; border:0; border-radius:9px; padding:10px 18px; cursor:pointer; }\n.mp-tools [aria-pressed=true] { background:#222; color:white; }\n/* @part text-effect */\n.mp-text-effect {\n  position:relative;\n  color:#202127;\n  font:400 clamp(10px,min(3.6cqw,5.35cqh),24px)/1.45 system-ui, \"Microsoft YaHei\", sans-serif;\n  &, & * { box-sizing:border-box; }\n  & button, & input { color:inherit; font:inherit; }\n  & button { display:inline-flex; align-items:center; justify-content:center; border:0; background:none; padding:0; cursor:pointer; }\n  & button:disabled { cursor:default; }\n  & :focus-visible { outline:2px solid #4689ff; outline-offset:3px; }\n  & svg { display:block; flex:none; }\n  & svg:not(.art) { width:1.25em; height:1.25em; }\n  text-align:center;\n  & .text { display:block; font:500 2em/1.4 Georgia,\"Songti SC\",serif; text-align:center; margin:auto; }\n  & .text span { display:inline-block; white-space:pre; }\n  & div { display:flex; justify-content:center; gap:.5em; margin-top:1.8em; }\n  & [data-by] { padding:.55em 1.1em; border-radius:2em; font-size:.86em; background:#fff; }\n  & [aria-pressed=true] { background:#202733; color:white; }\n}\n@media (prefers-reduced-motion:reduce) {\n  .mp-text-effect, .mp-text-effect * { animation:none !important; transition:none !important; }\n}\n/* @end */\n"
};
})();
