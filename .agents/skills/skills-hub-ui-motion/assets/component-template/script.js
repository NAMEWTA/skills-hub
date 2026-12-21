/* @part feedback */
function mountFeedback(node) {
  function toggle() {
    node.setAttribute('aria-pressed', String(node.getAttribute('aria-pressed') !== 'true'));
  }
  node.addEventListener('click', toggle);
  return { destroy() { node.removeEventListener('click', toggle); } };
}
/* @end */
function mountDemo(root, params) {
  const button = root.querySelector('.press-feedback');
  const demo = mountFeedback(button);
  function setTempo(show) {
    button.style.setProperty('--press-duration', show ? '350ms' : '150ms');
  }
  function replay() {
    button.setAttribute('aria-pressed','false');
    button.click();
  }
  setTempo(params.has('show'));
  if (params.has('replay')) replay();
  return { ...demo, setTempo, replay };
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
