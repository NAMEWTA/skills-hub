/* @part agent-activity-ring */
function mountAgentActivityRing(node, options = {}) {
  const orbit = node.querySelector('.ar-orbit');
  const status = node.querySelector('.ar-status');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const labels = { waiting: '等待中', terminal: '正在执行终端命令', python: '正在运行 Python' };
  let state, spin, visible = true, rate = 1, disposed = false;

  function syncSpin() {
    if (disposed || state === 'idle' || reduce.matches) {
      spin?.cancel();
      spin = null;
      return;
    }
    if (!visible) {
      spin?.pause();
      return;
    }
    if (!spin) {
      spin = orbit.animate(
        [{ transform: 'rotate(18deg)' }, { transform: 'rotate(378deg)' }],
        { duration: 900, iterations: Infinity }
      );
      spin.playbackRate = rate;
    } else if (spin.playState === 'paused') spin.play();
  }

  function set(next) {
    if (disposed || next === state) return;
    if (next !== 'idle' && !Object.hasOwn(labels, next)) throw new RangeError('未知的工具状态');
    state = next;
    node.dataset.activity = state;
    status.textContent = state === 'idle' ? '' : options.labels?.[state] ?? labels[state];
    syncSpin();
  }

  function setTempo(show) {
    if (disposed) return;
    rate = show ? 1 / 1.6 : 1;
    node.style.setProperty('--ar-rate', String(1 / rate));
    spin?.updatePlaybackRate(rate);
  }

  set(options.state ?? 'waiting');
  reduce.addEventListener('change', syncSpin);
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    syncSpin();
  });
  observer.observe(node);
  return {
    set, setTempo,
    destroy() {
      disposed = true;
      observer.disconnect();
      reduce.removeEventListener('change', syncSpin);
      syncSpin();
      node.removeAttribute('data-activity');
      node.style.removeProperty('--ar-rate');
      status.textContent = '';
    }
  };
}
/* @end */

function mountDemo(root, params) {
  const scope = new AbortController();
  const events = { signal: scope.signal };
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const node = root.querySelector('.agent-ring');
  const scene = root.querySelector('.activity-context');
  const tempo = root.querySelector('[data-tempo]');
  const choices = root.querySelectorAll('.activity-choices button');
  const ui = mountAgentActivityRing(node, { state: 'terminal' });
  const steps = [[200, 'terminal'], [3067, 'python'], [5150, 'waiting']];
  let show = false, timer, camera, step;
  root.querySelector('.activity-tools').hidden = params.has('embed');

  function select(state) {
    ui.set(state);
    for (const button of choices) button.setAttribute('aria-pressed', String(button.dataset.state === state));
  }
  function stop() {
    clearTimeout(timer);
    timer = null;
    if (!camera) return;
    camera.cancel();
    camera = null;
  }
  function schedule() {
    const [at, state] = steps[step];
    timer = setTimeout(() => {
      select(state);
      if (++step < steps.length) schedule();
      else stop();
    }, (at - camera.currentTime) / camera.playbackRate);
  }
  function replay() {
    stop();
    select('waiting');
    if (reduce.matches) return;
    for (const animation of node.getAnimations({ subtree: true })) {
      if (animation instanceof CSSTransition) animation.finish();
    }
    // 特写只属于回放，工具切换和圆环旋转始终各自独立。
    const wide = 'translate(0, 0) scale(1)';
    const close = 'translate(-14%, -23%) scale(2.72)';
    camera = scene.animate([
      { transform: wide },
      { transform: wide, offset: 1500 / 5150, easing: 'cubic-bezier(.6, 0, .4, 1)' },
      { transform: close, offset: 2980 / 5150 },
      { transform: close, offset: 4100 / 5150, easing: 'cubic-bezier(.45, 0, .35, 1)' },
      { transform: wide }
    ], 5150);
    camera.playbackRate = show ? 1 / 1.6 : 1;
    step = 0;
    schedule();
  }
  function setTempo(next) {
    show = !!next;
    ui.setTempo(show);
    tempo.textContent = show ? '演示节奏' : '实用节奏';
    tempo.setAttribute('aria-pressed', String(show));
    if (camera) {
      clearTimeout(timer);
      camera.playbackRate = show ? 1 / 1.6 : 1;
      schedule();
    }
  }

  for (const button of choices) {
    button.addEventListener('pointerdown', stop, events);
    button.addEventListener('click', () => { stop(); select(button.dataset.state); }, events);
  }
  root.addEventListener('keydown', event => {
    if (event.key === 'Escape' && timer != null) {
      event.preventDefault();
      stop();
    }
  }, events);
  reduce.addEventListener('change', () => { if (reduce.matches) stop(); }, events);
  root.querySelector('[data-replay]').addEventListener('click', replay, events);
  tempo.addEventListener('click', () => setTempo(!show), events);
  select('terminal');
  setTempo(params.has('show'));
  if (params.has('replay')) replay();
  return { setTempo, replay, destroy() { stop(); scope.abort(); ui.destroy(); } };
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
