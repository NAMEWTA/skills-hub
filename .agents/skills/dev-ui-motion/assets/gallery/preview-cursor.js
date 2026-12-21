// 由组件独立页生成，请勿手改
(() => {
/* @part cursor */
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
function mountCursor(node, {show = false} = {}) {
  const life = new AbortController();
  const on = (el, type, fn) => el.addEventListener(type, fn, {signal:life.signal});
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const one = selector => node.querySelector(selector);
  const all = selector => Array.from(node.querySelectorAll(selector));
  const cleanup = fn => life.signal.addEventListener('abort', fn, {once:true});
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
    changeMotion();
  }

  const area = one('.palette'), cursor = one('i'), chips = all('button');
  function reset() { area.classList.remove('tracking'); }
  function move(e) {
    if (reduce.matches || e.pointerType==='touch') return;
    cursor.getAnimations().forEach(a=>a.cancel());
    const bounds = area.getBoundingClientRect();
    cursor.style.left = (e.clientX-bounds.left)+'px';
    cursor.style.top = (e.clientY-bounds.top)+'px';
    area.classList.add('tracking');
  }
  function select(chip) {
    chips.forEach(el=>el.setAttribute('aria-pressed',String(el===chip)));
    one('output').value = chip.dataset.color;
  }
  chips.forEach((el,i)=>{
    on(el,'click',()=>select(el));
    on(el,'keydown',e=>{
      if (!['ArrowLeft','ArrowRight'].includes(e.key)) return;
      e.preventDefault();
      const next = chips[(i+(e.key==='ArrowLeft' ? -1 : 1)+chips.length)%chips.length];
      next.focus();
      select(next);
    });
  });
  for (const name of ['pointerenter','pointermove']) on(area,name,move);
  for (const name of ['pointercancel','pointerleave']) on(area,name,reset);
  function changeMotion() { reset(); }
  cleanup(reset);
  select(chips[1]);
  function play() {
    tween(cursor,[{left:'10%',top:'70%',opacity:1},{left:'90%',top:'30%',opacity:1}],950,0,'ease-in-out');
  }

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
  const demo = mountCursor(root.querySelector('.mp-cursor'), {show:params.has('show')});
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
  html: "<main class=\"mp-stage\">\n<!-- @part cursor -->\n<div class=\"mp-cursor\">\n  <div class=\"palette\" role=\"group\" aria-label=\"选择颜色\">\n    <button type=\"button\" style=\"background:#163B38\" data-color=\"#163B38\" aria-label=\"选择 #163B38\"></button>\n    <button type=\"button\" style=\"background:#257567\" data-color=\"#257567\" aria-label=\"选择 #257567\"></button>\n    <button type=\"button\" style=\"background:#96C8A9\" data-color=\"#96C8A9\" aria-label=\"选择 #96C8A9\"></button>\n    <button type=\"button\" style=\"background:#F9D99C\" data-color=\"#F9D99C\" aria-label=\"选择 #F9D99C\"></button>\n    <button type=\"button\" style=\"background:#E96C49\" data-color=\"#E96C49\" aria-label=\"选择 #E96C49\"></button>\n    <i aria-hidden=\"true\"></i>\n  </div>\n  <output></output>\n</div>\n<!-- @end -->\n</main>\n<footer class=\"mp-tools\"><button type=\"button\">重播</button><button type=\"button\" aria-pressed=\"false\">慢速演示</button></footer>",
  css: "body { margin:0; background:#f2efe7; }\n.mp-stage { position:absolute; inset:0; display:grid; place-items:center; container-type:size; background:#f2efe7; overflow:hidden; }\nbody:has(.mp-tools:not([hidden])) .mp-stage { bottom:56px; }\n.mp-tools:not([hidden]) { position:fixed; inset:auto 0 0; height:56px; display:flex; align-items:center; justify-content:center; gap:8px; background:white; }\n.mp-tools button { font:14px system-ui; background:#f0f1f3; color:#24252a; border:0; border-radius:9px; padding:10px 18px; cursor:pointer; }\n.mp-tools [aria-pressed=true] { background:#222; color:white; }\n/* @part cursor */\n.mp-cursor {\n  position:relative;\n  color:#202127;\n  font:400 clamp(10px,min(3.6cqw,5.35cqh),24px)/1.45 system-ui, \"Microsoft YaHei\", sans-serif;\n  &, & * { box-sizing:border-box; }\n  & button, & input { color:inherit; font:inherit; }\n  & button { display:inline-flex; align-items:center; justify-content:center; border:0; background:none; padding:0; cursor:pointer; }\n  & button:disabled { cursor:default; }\n  & :focus-visible { outline:2px solid #4689ff; outline-offset:3px; }\n  & svg { display:block; flex:none; }\n  & svg:not(.art) { width:1.25em; height:1.25em; }\n  width:min(22em,88cqw);\n  & .palette { display:flex; position:relative; overflow:hidden; border-radius:1.1em; }\n  & button { flex:1; height:10em; outline-offset:-4px; }\n  & button[aria-pressed=true]::after { content:\"\"; width:.6em; height:.6em; border-radius:50%; background:white; box-shadow:0 0 .5em #15271850; }\n  & i { position:absolute; pointer-events:none; width:1.65em; height:1.65em; translate:-50% -50%; background:#fff2; border:.2em solid white; box-shadow:0 0 .35em #0005; opacity:0; border-radius:50%; }\n  & .tracking button { cursor:none; }\n  & .tracking i { opacity:1; }\n  & output { display:block; margin-top:1em; text-align:center; font:600 1em ui-monospace,monospace; }\n}\n@media (prefers-reduced-motion:reduce) {\n  .mp-cursor, .mp-cursor * { animation:none !important; transition:none !important; }\n}\n/* @end */\n"
};
})();
