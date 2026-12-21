// 由组件独立页生成，请勿手改
(() => {
/* @part text-morph */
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
function mountTextMorph(node, {show = false} = {}) {
  const life = new AbortController();
  const on = (el, type, fn) => el.addEventListener(type, fn, {signal:life.signal});
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const one = selector => node.querySelector(selector);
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

  const word = one('button');
  let value;
  function set(text) {
    value = text;
    const old = new Map([...word.children].map(el=>[el.dataset.key, {box:el.getBoundingClientRect(),el}]));
    const counts = new Map();
    const letters = chars(text).map(ch=>{
      const key = ch.toLowerCase();
      counts.set(key,(counts.get(key)||0)+1);
      const letter = document.createElement('span');
      letter.dataset.key = key+':'+counts.get(key);
      letter.textContent = ch;
      return letter;
    });
    word.replaceChildren(...letters);
    word.setAttribute('aria-label',text);
    const boxes = letters.map(el=>el.getBoundingClientRect());
    letters.forEach((letter,i)=>{
      const before = old.get(letter.dataset.key)?.box;
      const x = before ? before.left-boxes[i].left : 0;
      const y = before ? before.top-boxes[i].top : 0;
      tween(letter,[{transform:'translate('+x+'px,'+y+'px)',opacity:before?1:0},{transform:'none',opacity:1}],420,0,'cubic-bezier(.2,1.12,.32,1)');
      old.delete(letter.dataset.key);
    });
    const base = word.getBoundingClientRect();
    if (!reduce.matches) for (const {el,box} of old.values()) {
      el.style.cssText = 'position:absolute;left:'+(box.left-base.left)+'px;top:'+(box.top-base.top)+'px';
      el.setAttribute('aria-hidden','true');
      delete el.dataset.key;
      word.append(el);
      const fade = tween(el,[{opacity:1},{opacity:0}],160);
      fade.onfinish = fade.oncancel = ()=>el.remove();
    }
  }
  function play() { set(value==='Creative'?'Reactive':'Creative'); }
  set(word.textContent);
  on(word,'click',play);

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
  const demo = mountTextMorph(root.querySelector('.mp-text-morph'), {show:params.has('show')});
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
  html: "<main class=\"mp-stage\">\n<!-- @part text-morph -->\n<div class=\"mp-text-morph\">\n  <button type=\"button\">Creative</button>\n</div>\n<!-- @end -->\n</main>\n<footer class=\"mp-tools\"><button type=\"button\">重播</button><button type=\"button\" aria-pressed=\"false\">慢速演示</button></footer>",
  css: "body { margin:0; background:#f7e7e8; }\n.mp-stage { position:absolute; inset:0; display:grid; place-items:center; container-type:size; background:#f7e7e8; overflow:hidden; }\nbody:has(.mp-tools:not([hidden])) .mp-stage { bottom:56px; }\n.mp-tools:not([hidden]) { position:fixed; inset:auto 0 0; height:56px; display:flex; align-items:center; justify-content:center; gap:8px; background:white; }\n.mp-tools button { font:14px system-ui; background:#f0f1f3; color:#24252a; border:0; border-radius:9px; padding:10px 18px; cursor:pointer; }\n.mp-tools [aria-pressed=true] { background:#222; color:white; }\n/* @part text-morph */\n.mp-text-morph {\n  position:relative;\n  color:#202127;\n  font:400 clamp(10px,min(3.6cqw,5.35cqh),24px)/1.45 system-ui, \"Microsoft YaHei\", sans-serif;\n  &, & * { box-sizing:border-box; }\n  & button, & input { color:inherit; font:inherit; }\n  & button { display:inline-flex; align-items:center; justify-content:center; border:0; background:none; padding:0; cursor:pointer; }\n  & button:disabled { cursor:default; }\n  & :focus-visible { outline:2px solid #4689ff; outline-offset:3px; }\n  & svg { display:block; flex:none; }\n  & svg:not(.art) { width:1.25em; height:1.25em; }\n  & button { position:relative; min-height:2em; font:540 3.5em/1.12 Georgia,\"Songti SC\",serif; color:#512435; letter-spacing:-.05em; }\n  & span { white-space:pre; display:inline-block; }\n}\n@media (prefers-reduced-motion:reduce) {\n  .mp-text-morph, .mp-text-morph * { animation:none !important; transition:none !important; }\n}\n/* @end */\n"
};
})();
