// 由组件独立页生成，请勿手改
(() => {
/* @part sliding-number */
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
function mountSlidingNumber(node, {show = false} = {}) {
  const life = new AbortController();
  const on = (el, type, fn) => el.addEventListener(type, fn, {signal:life.signal});
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const one = selector => node.querySelector(selector);
  const speed = () => show ? 1.55 : 1;
  function tween(el, frames, ms, delay = 0, easing = 'cubic-bezier(.22,.85,.28,1)') {
    if (reduce.matches) return;
    return el.animate(frames, {duration:ms*speed(), delay:delay*speed(), easing, fill:'backwards'});
  }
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
  }

  const out = one('output'), slider = one('input');
  const reels = new Map();
  function set(n) {
    if (!Number.isFinite(n)) return;
    const [whole, frac] = Math.abs(n).toFixed(1).split('.');
    const text = (n<0?'−':'')+whole.padStart(2,'0')+'.'+frac;
    slider.value = n;
    out.setAttribute('aria-label',text);
    const row = Array.from(text,(ch,i) => {
      if (!/\d/.test(ch)) return document.createTextNode(ch);
      const place = text.length-i;
      const reel = reels.get(place) ?? document.createElement('i');
      const before = Number(reel.dataset.digit ?? ch);
      if (!reels.has(place)) {
        for (let d=0;d<10;d++) {
          const digit = document.createElement('b');
          digit.textContent = d;
          reel.append(digit);
        }
        reel.setAttribute('aria-hidden','true');
        reels.set(place,reel);
      }
      let delta = (+ch-before+10)%10;
      if (delta>5) delta -= 10;
      [...reel.children].forEach((digit,d) => {
        let offset = (d-ch+10)%10;
        if (offset>5) offset -= 10;
        const pos = n => 'translateY('+n*100+'%)';
        digit.getAnimations().forEach(a=>a.cancel());
        digit.style.transform = pos(offset);
        const from = offset+delta;
        if (delta && Math.abs(from)<=5) tween(digit,[{transform:pos(from)},{transform:pos(offset)}],380,0,'cubic-bezier(.2,1.25,.4,1)');
      });
      reel.dataset.digit = ch;
      return reel;
    });
    out.replaceChildren(...row);
  }
  function play() { if (reduce.matches) { set(107.2); return; } set(9.9); later(410,()=>set(10)); later(1130,()=>set(107.2)); }
  on(slider,'input',()=>set(Number(slider.value)));
  set(Number(slider.value));

  setTempo(show);
  on(reduce, 'change', motionChanged);
  return {
    set, setTempo, replay() { stopReplay(); play(); },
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
  const demo = mountSlidingNumber(root.querySelector('.mp-sliding-number'), {show:params.has('show')});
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
  html: "<main class=\"mp-stage\">\n<!-- @part sliding-number -->\n<div class=\"mp-sliding-number\">\n  <small>曝光补偿</small>\n  <output aria-live=\"off\"></output>\n  <input type=\"range\" min=\"-20\" max=\"120\" value=\"9.9\" step=\".1\" aria-label=\"曝光补偿\">\n</div>\n<!-- @end -->\n</main>\n<footer class=\"mp-tools\"><button type=\"button\">重播</button><button type=\"button\" aria-pressed=\"false\">慢速演示</button></footer>",
  css: "body { margin:0; background:#c6d6dd; }\n.mp-stage { position:absolute; inset:0; display:grid; place-items:center; container-type:size; background:#c6d6dd; overflow:hidden; }\nbody:has(.mp-tools:not([hidden])) .mp-stage { bottom:56px; }\n.mp-tools:not([hidden]) { position:fixed; inset:auto 0 0; height:56px; display:flex; align-items:center; justify-content:center; gap:8px; background:white; }\n.mp-tools button { font:14px system-ui; background:#f0f1f3; color:#24252a; border:0; border-radius:9px; padding:10px 18px; cursor:pointer; }\n.mp-tools [aria-pressed=true] { background:#222; color:white; }\n/* @part sliding-number */\n.mp-sliding-number {\n  position:relative;\n  color:#202127;\n  font:400 clamp(10px,min(3.6cqw,5.35cqh),24px)/1.45 system-ui, \"Microsoft YaHei\", sans-serif;\n  &, & * { box-sizing:border-box; }\n  & button, & input { color:inherit; font:inherit; }\n  & button { display:inline-flex; align-items:center; justify-content:center; border:0; background:none; padding:0; cursor:pointer; }\n  & button:disabled { cursor:default; }\n  & :focus-visible { outline:2px solid #4689ff; outline-offset:3px; }\n  & svg { display:block; flex:none; }\n  & svg:not(.art) { width:1.25em; height:1.25em; }\n  width:min(21em,91cqw); padding:1.45em; background:#fff; border:1px solid #171a2214; border-radius:1.2em; box-shadow:0 .8em 2.5em #20294210;\n  & small { color:#62656f; font-size:.88em; }\n  & output { display:flex; align-items:center; font:520 2.65em/1.2 system-ui; letter-spacing:-.045em; font-variant-numeric:tabular-nums; margin:.24em 0 .46em; }\n  background:#18202b; color:#fbfcff;\n  & small { color:#c9d5df; }\n  & input { width:100%; accent-color:#94ecce; height:2em; margin:0; }\n  & output { font-size:3.7em; line-height:1.12; color:#aff4dc; }\n  & i { position:relative; height:1.12em; width:1ch; overflow:hidden; }\n  & b { position:absolute; inset:0; font:normal 1em/1.12 system-ui; font-variant-numeric:tabular-nums; }\n}\n@media (prefers-reduced-motion:reduce) {\n  .mp-sliding-number, .mp-sliding-number * { animation:none !important; transition:none !important; }\n}\n/* @end */\n"
};
})();
