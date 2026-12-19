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

mountDemo(document, new URLSearchParams(location.search));
