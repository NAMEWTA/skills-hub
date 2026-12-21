/* @part text-shimmer-wave */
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
function mountTextShimmerWave(node, {show = false, duration = 1000, spread = 1} = {}) {
  const life = new AbortController();
  const on = (el, type, fn) => el.addEventListener(type, fn, {signal:life.signal});
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const one = selector => node.querySelector(selector);
  const speed = () => show ? 1.55 : 1;
  const chars = text => Array.from(new Intl.Segmenter(undefined, {granularity:'grapheme'}).segment(text), p => p.segment);
  function setTempo(value) {
    show = !!value;
    node.style.setProperty('--mp-rate', show ? '1.55' : '1');
    changeTempo();
  }
  function motionChanged() {
    if (reduce.matches) {
      for (const effect of node.getAnimations({subtree:true})) effect.cancel();
    }
    changeMotion();
  }

  const control = one('button');
  let animations = [], paused = false;
  const text = control.textContent;
  control.setAttribute('aria-label',text+' 暂停波光');
  const letters = chars(text).map(ch=>{
    const span = document.createElement('span');
    span.textContent = ch;
    return span;
  });
  control.replaceChildren(...letters);
  function build() {
    letters.forEach((el,i)=>animations.push(el.animate([
      {color:'#655f75',transform:'none'},
      {color:'#aa39ce',transform:'translate3d(2px,-2px,10px) scale(1.1) rotateY(10deg)'},
      {color:'#655f75',transform:'none'}
    ],{duration,iterations:Infinity,delay:i*duration/(letters.length*spread),easing:'ease-in-out'})));
  }
  function sync() {
    for (const anim of animations) {
      anim.playbackRate = 1/speed();
      if (paused || reduce.matches) anim.pause();
      else anim.play();
    }
    control.setAttribute('aria-pressed',String(paused));
  }
  function changeMotion() { if (!reduce.matches) start(); }
  function changeTempo() { sync(); }
  function start() {
    for (const anim of animations) anim.cancel();
    animations = [];
    if (!reduce.matches) build();
    sync();
  }
  function play() { paused = false; start(); }
  on(control,'click',()=>{ paused = !paused; sync(); });
  start();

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
  const demo = mountTextShimmerWave(root.querySelector('.mp-text-shimmer-wave'), {show:params.has('show')});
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

{
  const demo = mountDemo(document, new URLSearchParams(location.search));
  if (parent !== window) {
    addEventListener('message', e => {
      if (e.source !== parent || !e.data || typeof e.data !== 'object') return;
      if (e.data.motion === 'replay') demo.replay?.();
      else if (e.data.motion === 'tempo') demo.setTempo?.(!!e.data.show);
      else if (e.data.motion === 'dismiss') demo.dismiss?.();
    });
    addEventListener('pointerdown', () => parent.postMessage({ motion: 'focus' }, '*'), true);
    addEventListener('keydown', e => {
      if (e.key === 'Escape' && !e.defaultPrevented && !e.isComposing) parent.postMessage({ motion: 'escape' }, '*');
    });
    parent.postMessage({ motion: 'ready' }, '*');
  }
}
