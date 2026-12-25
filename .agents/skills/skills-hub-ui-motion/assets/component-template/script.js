/* @part feedback */
function mountFeedback(node, options = {}) {
  const scope = new AbortController();
  let pressed = !!options.value;
  function set(next) {
    pressed = !!next;
    node.setAttribute('aria-pressed', String(pressed));
  }
  set(pressed);
  node.addEventListener('click', () => {
    set(!pressed);
    options.onChange?.(pressed);
  }, { signal: scope.signal });
  return {
    set,
    destroy() { scope.abort(); node.getAnimations().forEach(animation => animation.cancel()); }
  };
}
/* @end */

function mountDemo(root, params) {
  const button = root.querySelector('.press-feedback');
  const tools = root.querySelector('.press-tools');
  const tempoBtn = root.querySelector('[data-tempo]');
  const scope = new AbortController();
  const demo = mountFeedback(button);
  let show = params.has('show');
  if (tools) tools.hidden = params.has('embed');
  function setTempo(next) {
    show = !!next;
    button.style.setProperty('--press-duration', show ? '350ms' : '160ms');
    if (tempoBtn) {
      tempoBtn.textContent = show ? '演示节奏' : '实用节奏';
      tempoBtn.setAttribute('aria-pressed', String(show));
    }
  }
  function replay() {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    button.getAnimations().forEach(animation => animation.cancel());
    button.animate([{ transform: 'scale(1)' }, { transform: 'scale(.96)' }, { transform: 'scale(1)' }],
      { duration: show ? 350 : 160, easing: 'ease-out' });
  }
  setTempo(show);
  root.querySelector('[data-replay]')?.addEventListener('click', replay, { signal: scope.signal });
  tempoBtn?.addEventListener('click', () => setTempo(!show), { signal: scope.signal });
  if (params.has('replay')) replay();
  return {
    setTempo, replay,
    destroy() {
      scope.abort();
      demo.destroy();
    }
  };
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
