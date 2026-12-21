// 由组件独立页生成，请勿手改
(() => {
/* @part liquid-pill */
function mountLiquidPill(canvas) {
  const ctx = canvas.getContext('2d');
  // 892 × 208 的内轨。每行依次为进度、主体左右端、半高、尾滴圆心和半径。
  const adjacent = [
    [0,0,456,104,104,0], [.07,0,477,99,102,98], [.14,8,535,96,104,96],
    [.22,16,606,97,112,95], [.30,63,658,99,121,92], [.37,109,684,101,140,89],
    [.45,143,696,103,160,81], [.58,199,693,104,193,68], [.72,224,680,104,239,53],
    [.85,225,674,104,278,42], [1,218,674,104,322,0]
  ];
  const across = [
    [0,0,456,104,104,0], [.06,0,506,99,102,97], [.12,6,652,95,102,94],
    [.18,45,766,94,111,92], [.24,125,856,95,137,89], [.30,223,935,96,179,85],
    [.36,310,978,99,198,83], [.43,381,982,101,236,77], [.49,421,955,103,281,71],
    [.56,446,910,104,337,66], [.62,458,890,104,391,59], [.68,454,876,104,428,51],
    [.75,445,877,104,426,42], [.88,432,894,104,475,30], [1,436,892,104,540,0]
  ];
  function shape(from, to, t) {
    const step = Math.abs(to-from);
    if (!step || t>=1) return [218*to,218*to+456,104,218*to+104,0];
    const keys = step===1 ? adjacent : across;
    const end = keys.findIndex(k => k[0]>t);
    const a = keys[end-1], b = keys[end], u = (t-a[0])/(b[0]-a[0]);
    const [l,r,h,c,s] = a.slice(1).map((v,i) => v+(b[i+1]-v)*u);
    if (from < to) return [218*from+l,218*from+r,h,218*from+c,s];
    const origin = 218*from+456;
    return [origin-r,origin-l,h,origin-c,s];
  }
  let last = shape(0,0,1), start = last;
  // 对圆和圆角矩形的半高平方做平滑并集。间距增大时自然断开为两条轮廓。
  function half(x) {
    const [l,r,h,c,s] = last;
    const body = h*h - Math.max(0,l+h-x,x-r+h)**2;
    if (!s) return body;
    const tail = s*s - (x-c)**2, k = Math.min(6000,s*s*1.6);
    return Math.max(body,tail) + Math.max(0,k-Math.abs(body-tail))**2/(4*k);
  }
  function paint() {
    const scale = canvas.width/922;
    ctx.setTransform(scale,0,0,scale,0,0);
    ctx.clearRect(0,0,922,238);
    ctx.save();
    ctx.translate(15,119);
    ctx.beginPath();
    ctx.roundRect(-5,-109,902,218,109);
    ctx.clip();
    const [l,r] = last;
    const fill = ctx.createLinearGradient(l,0,r,0);
    fill.addColorStop(0,'#f5ffac');
    fill.addColorStop(.56,'#ceff58');
    fill.addColorStop(1,'#dbff99');
    const shine = ctx.createLinearGradient(0,-104,0,104);
    shine.addColorStop(0,'#fffef5d9');
    shine.addColorStop(.26,'#ffffee00');
    shine.addColorStop(.72,'#fcffce00');
    shine.addColorStop(1,'#83c4087d');
    ctx.beginPath();
    let edge = [];
    function close() {
      ctx.lineTo(edge.at(-1)[0]+.85,0);
      for (let i=edge.length-1;i>=0;i--) ctx.lineTo(edge[i][0],edge[i][1]);
      ctx.closePath();
      edge = [];
    }
    for (let x=-6;x<=898;x++) {
      const y = half(x);
      if (y>0) {
        const height = Math.sqrt(y);
        if (!edge.length) ctx.moveTo(x-.85,0);
        ctx.lineTo(x,-height);
        edge.push([x,height]);
      } else if (edge.length) close();
    }
    if (edge.length) close();
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.fillStyle = shine;
    ctx.fill();
    ctx.restore();
  }
  function resize() {
    canvas.width = Math.max(1,Math.round(canvas.clientWidth*devicePixelRatio));
    canvas.height = Math.ceil(canvas.width*238/922);
    paint();
  }
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  resize();
  return {
    begin() { start = last; },
    draw(from,to,progress) {
      const t = Math.max(0,Math.min(1,progress)), target = shape(from,to,t);
      const blend = 1-(1-Math.min(1,t/.36))**3;
      const origin = shape(from,to,0);
      last = target.map((v,i) => v+(start[i]-origin[i])*(1-blend));
      paint();
    },
    covers(x) { return half(x)>0; },
    destroy() { observer.disconnect(); }
  };
}
/* @end */

/* @part fluid-tabs */
function mountFluidTabs(node,{index=0,onChange}={}) {
  const buttons = Array.from(node.querySelectorAll('button'));
  const labels = buttons.map(b=>b.querySelector('span'));
  const icons = buttons.map(b=>b.querySelector('svg'));
  const pill = mountLiquidPill(node.querySelector('.ft-ink'));
  const events = new AbortController(), reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const listen = (el,name,fn) => el.addEventListener(name,fn,{signal:events.signal});
  const valid = i => Number.isInteger(i) && i>=0 && i<3;
  let current = valid(index) ? index : 0;
  let weights = buttons.map((_,i)=>Number(i===current)), words = weights.slice();
  let widths, frame, timer, motion;
  function measure() {
    const unit = node.getBoundingClientRect().width/922;
    if (!unit) return;
    widths = labels.map(span=>span.getBoundingClientRect().width/unit);
    layout();
  }
  function layout() {
    if (!widths) return;
    let left = 0;
    for (const [i,button] of buttons.entries()) {
      const w = 208+248*weights[i], text = Math.min(338,widths[i]), visible = words[i];
      const x = (w-(text+32)*visible)/2;
      button.style.left = (left+15)/9.22+'%';
      button.style.width = w/9.22+'%';
      button.style.color = pill.covers(left+x) ? '#000' : '';
      button.style.setProperty('--rim',1-weights[i]);
      icons[i].style.left = (x-21)/9.22+'cqw';
      const label = labels[i];
      label.style.left = (x+53)/9.22+'cqw';
      label.style.opacity = visible;
      label.style.clipPath = 'inset(0 '+(100*(1-visible))+'% 0 0)';
      label.style.filter = visible>0 && visible<1 ? 'blur('+(1-visible)*.75+'cqw)' : '';
      left += w+10;
    }
  }
  function semantics() {
    buttons.forEach((button,i) => {
      if (i===current) button.setAttribute('aria-current','page');
      else button.removeAttribute('aria-current');
    });
  }
  function settle(i) {
    cancelAnimationFrame(frame);
    motion = null;
    current = i;
    weights = buttons.map((_,j)=>Number(j===i));
    words = weights.slice();
    semantics();
    pill.draw(i,i,1);
    layout();
  }
  function animate(now) {
    if (reduced.matches) { stop(); settle(current); return; }
    const {start,duration,from,initial,captions} = motion;
    const t = Math.min(1,Math.max(0,(now-start)/duration));
    if (t===1) return settle(current);
    const ease = x => {
      const v = Math.max(0,Math.min(1,x));
      return v*v*(3-2*v);
    };
    const p = ease(t/.63);
    weights = initial.map((w,i)=>w+(Number(i===current)-w)*p);
    words = captions.map((w,i)=>i===current ? w+(1-w)*ease((t-.27)/.41) : w*(1-ease(t/.31)));
    pill.draw(from,current,t);
    layout();
    frame = requestAnimationFrame(animate);
  }
  function stop() {
    clearTimeout(timer);
    node.removeAttribute('data-playing');
  }
  function select(i,auto=false) {
    if (!valid(i)) return;
    if (!auto) stop();
    if (i===current) return;
    const from = current, across = Math.abs(i-from)===2;
    const slow = auto || node.dataset.tempo==='show';
    cancelAnimationFrame(frame);
    current = i;
    semantics();
    if (reduced.matches) settle(i);
    else {
      pill.begin();
      motion = {from,start:performance.now(),duration:(across?540:460)*(slow?1:.62),initial:weights,captions:words};
      frame = requestAnimationFrame(animate);
    }
    if (!auto) onChange?.(i);
  }
  buttons.forEach((button,i) => {
    listen(button,'click',()=>select(i));
    listen(button,'keydown',e => {
      if (e.key==='Escape') { stop(); settle(current); return; }
      const next = {ArrowLeft:(i+2)%3,ArrowRight:(i+1)%3,Home:0,End:2}[e.key];
      if (!valid(next)) return;
      e.preventDefault();
      buttons[next].focus();
      select(next);
    });
  });
  listen(reduced,'change',()=>{ stop(); settle(current); });
  const observer = new ResizeObserver(measure);
  observer.observe(node);
  settle(current);
  measure();
  return {
    select(i) { select(i); },
    replay() {
      if (onChange) return;
      stop();
      if (reduced.matches) return settle(2);
      settle(0);
      node.setAttribute('data-playing','');
      const track = [[835,1],[2570,2],[4400,0],[6235,2],[8000,1],[9590,0],[11200,1],[12440,2]];
      const start = performance.now();
      function queue(n) {
        const entry = track[n];
        timer = setTimeout(()=>{
          if (!entry) return stop();
          select(entry[1],true);
          queue(n+1);
        },(entry?.[0] ?? 14233)+start-performance.now());
      }
      queue(0);
    },
    destroy() {
      stop();
      cancelAnimationFrame(frame);
      events.abort();
      observer.disconnect();
      pill.destroy();
    }
  };
}
/* @end */

function mountDemo(root, params) {
  const tools = root.querySelector('.ft-tools');
  const speed = tools.querySelector('[data-speed]');
  const play = tools.querySelector('[data-replay]');
  tools.hidden = params.has('embed');
  const node = root.querySelector('.ft-tabs');
  const demo = mountFluidTabs(node);
  function setTempo(show) {
    node.dataset.tempo = show ? 'show' : 'fast';
    speed.textContent = show ? '演示节奏' : '实用节奏';
    speed.setAttribute('aria-pressed', String(show));
  }
  setTempo(params.has('show'));
  speed.onclick = () => setTempo(node.dataset.tempo !== 'show');
  play.onclick = demo.replay;
  if (params.has('replay')) demo.replay();
  return {
    replay: demo.replay, setTempo,
    destroy() { speed.onclick = play.onclick = null; demo.destroy(); }
  };
}

document.currentScript.preview = { mountDemo,
  html: "<main class=\"ft-demo\">\n    <!-- @part fluid-tabs -->\n    <nav class=\"ft-tabs\" lang=\"en\" aria-label=\"Main\">\n      <!-- @part liquid-pill -->\n      <canvas class=\"ft-ink\" aria-hidden=\"true\"></canvas>\n      <!-- @end -->\n      <button type=\"button\" aria-current=\"page\">\n        <svg aria-hidden=\"true\" viewBox=\"0 0 24 24\"><path d=\"M1 11.5 11 1.8Q12 .8 13 1.8L23 11.5Q23.5 12.2 22.5 12.2H20V22Q20 23 19 23H13.5V16.2H10.5V23H5Q4 23 4 22V12.2H1.5Q.5 12.2 1 11.5Z\"/></svg>\n        <span>Home</span>\n      </button>\n      <button type=\"button\">\n        <svg aria-hidden=\"true\" viewBox=\"0 0 24 24\"><path d=\"M1.4 8.5Q1.4 5 5.5 4.6V2a1.35 1.35 0 0 1 2.7 0v2.6h7.6V2a1.35 1.35 0 0 1 2.7 0v2.6q4.1.4 4.1 3.9V9H1.4ZM1.4 11.4h21.2V19q0 4-4 4H5.4q-4 0-4-4Z\"/></svg>\n        <span>Meetings</span>\n      </button>\n      <button type=\"button\">\n        <svg aria-hidden=\"true\" viewBox=\"0 0 24 24\"><path d=\"M12 1a7.2 7.2 0 0 1 7.2 7.2v4.5c0 2.8 3 3.6 3 5.4q0 1-1.5 1H3.3q-1.5 0-1.5-1c0-1.8 3-2.6 3-5.4V8.2A7.2 7.2 0 0 1 12 1ZM8.8 21h6.4q-.9 2.5-3.2 2.5T8.8 21Z\"/></svg>\n        <span>Notification</span>\n      </button>\n    </nav>\n    <!-- @end -->\n  </main>\n  <footer class=\"ft-tools\">\n    <button type=\"button\" data-speed>实用节奏</button>\n    <button type=\"button\" data-replay>原片回放</button>\n  </footer>",
  css: "/* @part liquid-pill */\n.ft-ink {\n  display: block; width: 100%; aspect-ratio: 922 / 238; pointer-events: none;\n  filter: drop-shadow(0 .45em .65em #c6ff392e) drop-shadow(0 0 .2em #eeff990e);\n}\n/* @end */\n/* @part fluid-tabs */\n.ft-tabs {\n  position: relative; isolation: isolate; container-type: inline-size;\n  width: min(100%,var(--ft-width,460px)); aspect-ratio: 922 / 238; border-radius: 999px;\n  font: 500 16px/1 \"Segoe UI\",system-ui,sans-serif;\n  background: linear-gradient(#060608,#000003);\n  box-shadow: inset 0 0 0 max(1px,.045em) #232327, inset 0 5px 4px #ffffff08;\n  -webkit-tap-highlight-color: transparent; user-select: none;\n}\n.ft-tabs .ft-ink { position: absolute; inset: 0; z-index: -1; font-size: 4.8cqw }\n.ft-tabs button {\n  box-sizing: border-box; position: absolute; top: 6.3%; height: 87.4%; padding: 0;\n  border-radius: 999px; border: none; background: none; color: #99999c;\n  font: inherit; font-size: 5.1cqw; line-height: 1.15; letter-spacing: -.035em;\n  cursor: pointer; touch-action: manipulation; overflow: clip;\n}\n.ft-tabs button::before, .ft-tabs button::after {\n  content: \"\"; position: absolute; inset: 0; border-radius: inherit; z-index: -2;\n  background: linear-gradient(#ffffff04,#0000); opacity: var(--rim,1);\n  box-shadow: inset 0 0 0 max(1px,.22cqw) #141416, inset 0 .48cqw .2cqw #ffffff08;\n}\n.ft-tabs button::after { inset: 1.66cqw; background: none; box-shadow: inset 0 0 0 max(1px,.22cqw) #ffffff09 }\n.ft-tabs button:hover::after { box-shadow: inset 0 0 0 max(1px,.22cqw) #ffffff29 }\n.ft-tabs button:focus-visible { outline: max(2px,.32cqw) solid white; outline-offset: .42cqw }\n.ft-tabs svg, .ft-tabs span {\n  position: absolute; top: 50%; transform: translateY(-50%); pointer-events: none;\n}\n.ft-tabs svg { width: 4.55cqw; height: 4.55cqw; fill: currentColor }\n.ft-tabs span {\n  width: max-content; max-width: 36.66cqw; text-align: left; color: #000;\n  overflow: hidden; text-overflow: ellipsis; white-space: nowrap; padding-bottom: .05em;\n}\n/* @end */\n\nbody { margin: 0; background: #000 }\n.ft-demo {\n  display: grid; place-items: center; grid-template-columns: 100%; overflow: hidden;\n  min-height: 100cqh; background: #000;\n}\n.ft-demo:has(+ .ft-tools:not([hidden])) { min-height: calc(100cqh - 56px) }\n.ft-tools:not([hidden]) {\n  display: flex; justify-content: center; align-items: start; gap: 10px; height: 56px;\n}\n.ft-tools button {\n  font: 14px/1.3 system-ui,sans-serif; cursor: pointer; color: #dedee4;\n  padding: 9px 16px; border: 1px solid #fff2; border-radius: 24px; background: #ffffff0c;\n}\n.ft-tools button:is(:hover,[aria-pressed=true]) { background: #eee; color: #171717 }\n\n.ft-demo .ft-tabs { --ft-width: min(72.04cqw,280cqh,1120px) }\n@media (max-width: 640px) { .ft-demo .ft-tabs { --ft-width: 90cqw } }\n@container (width < 640px) { .ft-demo .ft-tabs { --ft-width: 90cqw } }\n"
};
})();
