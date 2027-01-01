/* @part agent-progress-pill */
function mountAgentProgressPill(node, options = {}) {
  const scope = new AbortController();
  const events = { signal: scope.signal };
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const toggle = node.querySelector('.ap-toggle');
  const branches = node.querySelector('.ap-branches');
  const title = toggle.querySelector('strong');
  const elapsed = toggle.querySelector('.ap-time');
  const cost = toggle.querySelector('.ap-cost');
  const count = toggle.querySelector('.ap-count b');
  const totalLabel = toggle.querySelector('.ap-count > span');
  const activity = branches.querySelector('.ap-activity svg');
  const defaultSteps = [4, 3, 4];
  function stepCount(candidate, fallback) {
    const n = Math.floor(Number(candidate));
    return Number.isFinite(n) && n >= 1 ? n : fallback;
  }
  const baseSteps = defaultSteps.map((fallback, i) => stepCount(options.steps?.[i], fallback));
  const tools = {
    code: 'M5.8 3.1 1 8l4.8 4.9 1.3-1.3L3.6 8l3.5-3.6zm4.4 0L15 8l-4.8 4.9-1.3-1.3L12.4 8 8.9 4.4z',
    wait: 'M1 7h3v3H1zm5.5 0h3v3h-3zM12 7h3v3h-3z',
    design: 'M8 1H5a2.3 2.3 0 0 0 0 4.6h3zM9 1h2.3a2.3 2.3 0 0 1 0 4.6H9zM8 6.3H5a2.1 2.1 0 0 0 0 4.2h3zm-3 5a2 2 0 1 0 3 1.9v-1.9zm6.3-5a2.2 2.2 0 1 0 .1 0z',
    database: 'M2 4a6 2.6 0 1 1 12 0A6 2.6 0 1 1 2 4zm0 2q6 3.5 12 0v3q-6 3.5-12 0zm0 4.5q6 3.5 12 0v2.2q-6 3.6-12 0z',
    preview: 'M1 14 8 2l7 12z',
    done: 'm1 8 1.5-1.5 3.6 3.7 7.3-7.4L15 4.4l-8.9 9z'
  };
  const rows = [...branches.querySelectorAll('.ap-row')].map((row, i) => {
    const bits = row.querySelector('.ap-bits');
    bits.replaceChildren(...Array.from({ length: baseSteps[i] ?? 4 }, () => document.createElement('i')));
    return {
      row, bits, button: row.querySelector('button'), name: row.querySelector('strong'),
      task: row.querySelector('.ap-task'), packet: row.querySelector('.ap-packet'),
      note: row.querySelector('.ap-note')
    };
  });
  const cells = Array.from({ length: 60 * 5 }, (_, i) => {
    const rect = document.createElementNS(activity.namespaceURI, 'rect');
    rect.setAttribute('x', Math.floor(i / 5) * 6 + 1);
    rect.setAttribute('y', 24 - (i % 5) * 6);
    rect.setAttribute('width', 4);
    rect.setAttribute('height', 4);
    rect.setAttribute('rx', 1);
    return rect;
  });
  activity.replaceChildren(...cells);
  let expanded = false, selected = null, speed = 1, ready = false;

  function motion(target, frames, duration, direction = 'normal') {
    if (!ready || reduced.matches) return;
    for (const a of target.getAnimations()) if (!(a instanceof CSSTransition)) a.cancel();
    const animation = target.animate(frames, { duration, direction, easing: 'cubic-bezier(.24,.7,.27,1)' });
    animation.playbackRate = 1 / speed;
  }
  function label(target, text) {
    if (target.textContent === text) return;
    target.textContent = text;
    target.title = text;
    if (expanded) motion(target, [{ opacity: .2, transform: 'translateY(3px)' }, { opacity: 1, transform: 'none' }], 190);
  }
  function roll(target, text, duration) {
    if (target.textContent === text) return;
    if (target.children.length !== text.length) {
      target.replaceChildren(...Array.from(text, () => {
        const slot = document.createElement('span');
        slot.className = 'ap-digit';
        slot.append(document.createElement('span'));
        return slot;
      }));
    }
    [...target.children].forEach((slot, i) => {
      const digit = slot.firstChild;
      if (digit.textContent === text[i]) return;
      digit.dataset.previous = digit.textContent;
      digit.textContent = text[i];
      if (expanded || target === count) motion(digit, [{ transform: 'translateY(100%)' }, { transform: 'translateY(0)' }], duration);
    });
  }
  function transfer(item, up) {
    if (!expanded) return;
    const offset = toggle.querySelector('.ap-face').getBoundingClientRect().bottom - item.packet.getBoundingClientRect().top;
    const path = [
      { opacity: 0, transform: 'translateY(' + offset + 'px)' },
      { opacity: 1, offset: .17 },
      { opacity: 1, offset: .82 },
      { opacity: 0, transform: 'translateX(9px)' }
    ];
    motion(item.packet, path, 510, up ? 'reverse' : 'normal');
  }
  function set(value = {}) {
    if (scope.signal.aborted) return;
    const lead = value.lead || '主任务';
    let done = 0, total = 0;
    rows.forEach((item, i) => {
      const { row, bits, button, name, task, note } = item;
      const agent = value.agents?.[i] || {};
      const limit = stepCount(agent.steps, baseSteps[i] ?? 4);
      if (bits.childElementCount !== limit) {
        bits.replaceChildren(...Array.from({ length: limit }, () => document.createElement('i')));
      }
      total += limit;
      const progress = Math.min(limit, Math.max(0, Number(agent.progress) || 0));
      const waiting = !!agent.waiting;
      const finished = progress === limit;
      const returned = finished && !row.hasAttribute('data-done');
      const started = !waiting && row.hasAttribute('data-wait');
      row.toggleAttribute('data-wait', waiting);
      row.toggleAttribute('data-done', finished);
      done += Math.floor(progress);
      const tool = agent.tool || (waiting ? 'wait' : finished ? 'done' : 'code');
      if (task.dataset.tool !== tool) {
        task.dataset.tool = tool;
        task.querySelector('path').setAttribute('d', Object.hasOwn(tools, tool) ? tools[tool] : tools.code);
      }
      label(task.lastElementChild, agent.task || (waiting ? '等待中' : finished ? '已完成' : '尚未开始'));
      label(note.firstElementChild, agent.from || lead);
      label(note.lastElementChild, agent.message || '暂无消息');
      button.setAttribute('aria-label', name.textContent + '，' + task.textContent + '，已完成 ' + Math.floor(progress) + '/' + limit + '，协作消息');
      [...bits.children].forEach((bit, j) => {
        const fill = String(Math.min(1, Math.max(0, progress - j)));
        if (bit.style.getPropertyValue('--fill') !== fill) {
          bit.style.setProperty('--fill', fill);
          if (fill === '1') motion(bit, [{ transform: 'scale(.7)' }, { transform: 'scale(1.2)' }, { transform: 'none' }], 245);
        }
      });
      if (returned || started) transfer(item, returned);
    });
    label(title, value.title || '协作任务');
    const seconds = Math.max(0, Math.floor(value.seconds || 0));
    const time = Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0');
    const price = value.cost == null ? '' : '$' + Number(value.cost).toFixed(2);
    roll(elapsed, time, 115);
    roll(cost, price, 180);
    roll(count, String(done), 220);
    if (totalLabel) totalLabel.textContent = '/' + total;
    toggle.setAttribute('aria-label', [lead, title.textContent, '已完成 ' + done + '/' + total, time, price].filter(Boolean).join('，'));

    // 每一列从下向上记录采样时实际活跃的分支，旧列不随当前任务状态重新着色。
    const history = (value.history || []).slice(-60);
    cells.forEach((cell, i) => {
      const lane = history[Math.floor(i / 5)]?.[i % 5];
      if (![0, 1, 2].includes(lane)) {
        if (cell.hasAttribute('data-lane')) cell.removeAttribute('data-lane');
      } else if (cell.dataset.lane !== String(lane)) {
        cell.dataset.lane = lane;
      }
    });
  }
  function expand(next) {
    if (scope.signal.aborted) return;
    expanded = !!next;
    if (!expanded && branches.contains(document.activeElement)) toggle.focus({ preventScroll: true });
    branches.inert = !expanded;
    branches.setAttribute('aria-hidden', String(!expanded));
    toggle.setAttribute('aria-expanded', String(expanded));
    node.toggleAttribute('data-open', expanded);
  }
  function select(index) {
    if (scope.signal.aborted) return;
    selected = Number.isInteger(index) && rows[index] ? index : null;
    node.toggleAttribute('data-detail', selected !== null);
    rows.forEach(({ row, button, note }, i) => {
      row.toggleAttribute('data-active', i === selected);
      button.setAttribute('aria-expanded', String(i === selected));
      note.setAttribute('aria-hidden', String(i !== selected));
    });
  }
  function setTempo(show) {
    if (scope.signal.aborted) return;
    speed = show ? 1.6 : 1;
    node.style.setProperty('--ap-speed', speed);
    for (const a of node.getAnimations({ subtree: true })) {
      if (!(a instanceof CSSTransition || a instanceof CSSAnimation)) a.updatePlaybackRate(1 / speed);
    }
  }
  function notify() { options.onChange?.({ expanded, selected }); }
  function cancel() { node.getAnimations({ subtree: true }).forEach(a => a.cancel()); }
  toggle.addEventListener('click', () => { expand(!expanded); notify(); }, events);
  rows.forEach(({ button }, i) => button.addEventListener('click', () => {
    select(i === selected ? null : i);
    notify();
  }, events));
  node.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || !expanded || event.isComposing) return;
    event.preventDefault();
    if (selected !== null) select(null);
    else expand(false);
    notify();
  }, events);
  reduced.addEventListener('change', () => { if (reduced.matches) cancel(); }, events);
  select(options.selected);
  expand(options.expanded);
  set(options.value);
  node.setAttribute('data-mounted', '');
  ready = true;
  return {
    set, select, expand, setTempo,
    destroy() {
      if (scope.signal.aborted) return;
      node.removeAttribute('data-mounted');
      expand(false);
      select(null);
      scope.abort();
      cancel();
      node.style.removeProperty('--ap-speed');
    }
  };
}
/* @end */

function mountDemo(root, params) {
  const node = root.querySelector('.agent-pill');
  const stage = root.querySelector('.ap-stage');
  const tools = root.querySelector('.ap-tools');
  const tempo = tools.querySelector('[data-tempo]');
  const dark = tools.querySelector('[data-dark]');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const scope = new AbortController();
  const events = { signal: scope.signal };
  tools.hidden = params.has('embed');

  // 点阵只在演示页合成。蓝、紫、橙三路依次加入，每列最多五格。
  const samples = Array.from({ length: 60 }, (_, i) => {
    const lanes = [];
    if (i < 34) lanes.push(...Array(i % 11 === 0 ? 1 : 2).fill(0));
    if (i < 44) lanes.push(...Array([1, 1, 1, 0, 1, 2, 2, 1, 1, 2, 1, 1, 1, 1, 2, 3, 3, 2][i % 18]).fill(1));
    if (i >= 34) lanes.push(...Array([2, 3, 2, 1, 2][i % 5]).fill(2));
    return lanes.slice(0, 5);
  });
  function snapshot(t) {
    const sent = t >= 5.94, awake = t >= 6.44, review = t >= 9.94;
    return {
      lead: 'Claude',
      title: review ? '检查账单页面' : sent ? '检查回调事件' : '将账单迁移到 Stripe',
      seconds: 49 + Math.round(t * 9),
      cost: .16 + t * .027,
      agents: [
        {
          progress: sent ? 4 : t >= 3.13 ? 3 + (t - 3.13) / 3 : Math.min(2.99, 1.85 + t * .39),
          task: sent ? '回调处理器' : t >= 3.13 ? '运行 12 项测试' : '编写重试逻辑',
          from: sent ? 'GPT' : 'Claude',
          message: sent ? '已处理四种事件，12 项测试通过。' : '覆盖四种事件，失败重试两次。'
        },
        {
          progress: review ? 3 : t < .57 ? .85 : t < 5.4 ? 1 + (t - .57) / 4.84 : 2 + (t - 5.4) / 4.55,
          task: review ? '账单页面' : t >= 7.1 ? '检查预览' : t >= 4.12 ? '对齐税额行' : '编写 invoice.tsx',
          tool: review ? 'done' : t >= 7.1 ? 'preview' : t >= 4.12 ? 'design' : 'code',
          message: '在底部加一行税额即可。'
        },
        {
          progress: t >= 10.79 ? 2.24 : t >= 8.54 ? 1 + (t - 8.54) / 2.26 : awake ? (t - 6.44) / 2.11 : 0,
          task: !awake ? '等待 GPT' : t >= 10.79 ? '迁移账单记录' : t >= 8.45 ? '创建 1,204 个客户' : '统计旧账单',
          waiting: !awake, tool: awake ? 'database' : 'wait',
          message: awake ? '回调已接通，可以开始了。' : '等回调接通后再迁移旧账单。'
        }
      ],
      history: samples.slice(0, 16 + Math.floor(2.8 * t))
    };
  }
  const ui = mountAgentProgressPill(node, { value: snapshot(0) });
  let show = false, timer = null, time = 0, last = 0;
  function theme(value) {
    node.dataset.theme = value ? 'dark' : 'light';
    dark.setAttribute('aria-pressed', String(value));
  }
  function stop() {
    clearTimeout(timer);
    timer = null;
    stage.removeAttribute('data-playing');
  }
  function render(t) {
    theme(t >= 5.08);
    ui.expand((t >= .5 && t < 4.48) || (t >= 5.85 && t < 8.48) || t >= 9.18);
    ui.select(t < 1.72 ? null : t < 3.12 ? 1 : t < 7.1 ? 0 : 2);
    ui.set(snapshot(t));
  }
  function tick() {
    const now = performance.now();
    time = Math.min(11.25, time + (now - last) / (show ? 1600 : 1000));
    last = now;
    render(time);
    if (time < 11.25) timer = setTimeout(tick, (show ? 1600 : 1000) / 9);
    else stop();
  }
  function replay() {
    stop();
    if (reduced.matches) { render(11.25); return; }
    stage.setAttribute('data-playing', '');
    time = 0;
    last = performance.now();
    tick();
  }
  function setTempo(next) {
    show = !!next;
    ui.setTempo(show);
    tempo.textContent = show ? '演示节奏' : '实用节奏';
    tempo.setAttribute('aria-pressed', String(show));
  }
  node.addEventListener('pointerdown', stop, events);
  node.addEventListener('click', stop, events);
  node.addEventListener('keydown', stop, events);
  reduced.addEventListener('change', () => {
    if (reduced.matches && timer !== null) { stop(); render(11.25); }
  }, events);
  tools.querySelector('[data-replay]').addEventListener('click', replay, events);
  tempo.addEventListener('click', () => setTempo(!show), events);
  dark.addEventListener('click', () => { stop(); theme(node.dataset.theme !== 'dark'); }, events);
  theme(matchMedia('(prefers-color-scheme: dark)').matches);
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
