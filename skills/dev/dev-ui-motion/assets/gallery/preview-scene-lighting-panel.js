// 由组件独立页生成，请勿手改
(() => {
/* @part light-drag */
// 画布在固定坐标系内绘图。输入的步长、边界、键盘行为和读屏值都来自同一个 range。
function mountLightRange(node, { width, height, project, unit, paint }, onInput) {
  const input = node.querySelector('input');
  const label = node.querySelector('span');
  const canvas = node.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  const events = new AbortController();
  const { signal } = events;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let pointer = null, start, settle, state = [0,0,0];
  canvas.width = 0;

  function render() {
    const value = input.valueAsNumber;
    const text = value + unit;
    if (label.textContent !== text) label.textContent = text;
    if (input.getAttribute('aria-valuetext') !== text) input.setAttribute('aria-valuetext',text);
    if (!canvas.width) return;
    ctx.clearRect(0,0,width,height);
    paint(ctx,value,...state);
  }
  function draw(value, glow = 0, wave = 0, phase = 0) {
    cancelAnimationFrame(settle);
    input.valueAsNumber = value;
    state = [glow,wave,phase];
    render();
  }
  const observer = new ResizeObserver(([entry]) => {
    const scale = Math.min(2,window.devicePixelRatio);
    canvas.width = Math.max(1,Math.round(entry.contentRect.width*scale));
    canvas.height = Math.max(1,Math.round(entry.contentRect.height*scale));
    ctx.setTransform(canvas.width/width,0,0,canvas.height/height,0,0);
    render();
  });
  observer.observe(node);
  // 真实输入立即决定液面位置，只给余波和反光留收束时间。
  function illuminate() {
    cancelAnimationFrame(settle);
    const startTime = performance.now();
    function tick(now) {
      const t = reduced.matches ? 1 : Math.min(1,Math.max(0,now-startTime)/270);
      const glow = pointer !== null ? 1 : 1-t;
      state = [glow,.65*(1-t)*Math.sin(Math.PI*t),now/110];
      render();
      if (t < 1) settle = requestAnimationFrame(tick);
    }
    tick(startTime);
  }
  function move(event) {
    if (pointer !== event.pointerId) return;
    const box = node.getBoundingClientRect();
    const fraction = project((event.clientX-box.left)/box.width,(event.clientY-box.top)/box.height);
    input.valueAsNumber = +input.min + fraction*(input.max-input.min);
    input.dispatchEvent(new Event('input',{ bubbles:true }));
  }
  function release(event) {
    if (pointer === null || (event && event.pointerId !== pointer)) return;
    const id = pointer;
    pointer = null;
    if (input.hasPointerCapture(id)) input.releasePointerCapture(id);
    if (event) {
      illuminate();
      if (start !== input.value) input.dispatchEvent(new Event('change',{ bubbles:true }));
    }
  }
  input.addEventListener('pointerdown', event => {
    if (input.disabled || event.button !== 0 || pointer !== null) return;
    event.preventDefault();
    input.focus({ preventScroll:true });
    pointer = event.pointerId;
    input.setPointerCapture(pointer);
    start = input.value;
    move(event);
  },{ signal });
  input.addEventListener('pointermove',move,{ signal });
  // Chrome 仍可能在 pointer 处理之后按原生轨道重算触点，覆盖带端距的投影。
  input.addEventListener('touchstart',event=>event.preventDefault(),{ passive:false,signal });
  for (const type of ['pointerup','pointercancel','lostpointercapture']) input.addEventListener(type,release,{ signal });
  input.addEventListener('input',() => {
    onInput?.(input.valueAsNumber);
    illuminate();
  },{ signal });
  reduced.addEventListener('change',() => { if (reduced.matches) illuminate(); },{ signal });
  render();
  return {
    input, draw, release,
    destroy() { release(); cancelAnimationFrame(settle); events.abort(); observer.disconnect(); }
  };
}
/* @end */

/* @part light-beam */
// 在当前坐标系内叠加一束光。光锥的底边跟随液面，亮斑跟随光源。
function drawLightBeam(ctx, color, surface, strength) {
  if (strength <= 0) return;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.globalAlpha = strength;
  const cone = ctx.createLinearGradient(112,72,112,surface);
  cone.addColorStop(0,color+'05');
  cone.addColorStop(.78,color+'5a');
  cone.addColorStop(1,color+'0a');
  ctx.fillStyle = cone;
  ctx.beginPath();
  ctx.moveTo(112,64);
  ctx.lineTo(12,surface+12);
  ctx.lineTo(212,surface+12);
  ctx.fill();
  const source = ctx.createRadialGradient(112,86,0,112,86,108);
  source.addColorStop(0,color+'44');
  source.addColorStop(1,color+'00');
  ctx.fillStyle = source;
  ctx.fillRect(0,0,224,200);
  ctx.restore();
}
/* @end */

/* @part liquid-level */
function drawLiquidLevel(ctx, color, surface, glow, wave, phase) {
  // 拉伸径向渐变，分别画玻璃背光、液面折射与游走的高光。
  function bloom(x,y,rx,ry,tint,opacity) {
    if (opacity <= 0) return;
    ctx.save();
    ctx.translate(x,y);
    ctx.scale(rx,ry);
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha *= opacity;
    const gradient = ctx.createRadialGradient(0,0,0,0,0,1);
    gradient.addColorStop(0,tint);
    gradient.addColorStop(1,tint+'00');
    ctx.fillStyle = gradient;
    ctx.fillRect(-1,-1,2,2);
    ctx.restore();
  }
  ctx.save();
  ctx.globalAlpha = Math.min(1,(504-surface)/40);
  bloom(76,surface,180,126,color,.22);
  bloom(112,surface,160,123,color,.39*glow);
  const edge = new Path2D();
  edge.moveTo(0,593);
  edge.lineTo(0,surface+32);
  edge.arcTo(0,surface,32,surface,32);
  for (let x=32; x<=192; x+=4) {
    const t = (x-32)/160;
    edge.lineTo(x,surface+wave*11*Math.sin(t*Math.PI)*Math.sin(t*8+phase));
  }
  edge.arcTo(224,surface,224,surface+32,32);
  edge.lineTo(224,593);
  const liquid = ctx.createLinearGradient(112,surface,112,592);
  liquid.addColorStop(0,color+'a3');
  liquid.addColorStop(1,color+'28');
  ctx.fillStyle = liquid;
  ctx.fill(edge);
  ctx.save();
  ctx.clip(edge);
  bloom(35,surface,145,87,color,.32);
  const reflection = 112 + 65*Math.sin(phase*.65);
  bloom(reflection,surface+10,90,Math.min(276,570-surface),color,glow*.64);
  ctx.restore();
  ctx.lineWidth = 1.8;
  ctx.strokeStyle = '#fffef9ed';
  ctx.stroke(edge);
  bloom(112,surface,88,39,'#fff8ea',glow*.37);
  bloom(reflection,surface,61,10,color,.31*glow);
  bloom(reflection,surface,15,15,'#ffffff',.5*glow);
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.roundRect(73-5*wave,surface-4.7,78+10*wave,9.4,5);
  ctx.fill();
  ctx.restore();
}
/* @end */

/* @part light-fader */
function mountLightFader(node, onInput) {
  const icon = node.querySelector('svg');
  const color = node.dataset.light;
  return mountLightRange(node,{
    width:224, height:592, unit:'%',
    project:(_,y) => (504-y*592)/414,
    paint(ctx,value,glow,wave,phase) {
      const surface = 504-value*4.14;
      const strength = glow * Math.sqrt(value/100);
      icon.style.opacity = .38 + .62*Math.min(1,value/15);
      icon.style.transform = 'rotate('+wave*10*Math.sin(phase*.47)+'deg) scale('+(1+strength*.13)+')';
      if (!value) return;
      drawLightBeam(ctx,color,surface,strength);
      drawLiquidLevel(ctx,color,surface,glow*(.4+.35*value/100+.25*wave),wave,phase);
    }
  },onInput);
}
/* @end */

/* @part kelvin-arc */
function mountKelvinArc(node, onInput) {
  const range = node.querySelector('input');
  // 光谱轨道只在尺寸变化时重画。拖动时只合成轨道、暖光和滑块。
  const track = document.createElement('canvas');
  track.width = 0;
  function renderTrack(canvas) {
    track.width = canvas.width;
    track.height = canvas.height;
    const ctx = track.getContext('2d');
    ctx.scale(track.width/1020,track.height/156);
    const spectrum = ctx.createLinearGradient(130,0,890,0);
    ['#ff795500','#ff8e60','#ffdb7a','#ffa9be','#b577ff','#9269ff00'].forEach((c,i)=>spectrum.addColorStop(i/5,c));
    ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = spectrum;
    ctx.beginPath();
    ctx.moveTo(130,88);
    ctx.quadraticCurveTo(510,16,890,88);
    for (const [width,blur,alpha] of [[32,19,.26],[13,7,.48],[5,2,.68],[2,0,1]]) {
      ctx.lineWidth = width;
      ctx.globalAlpha = alpha;
      ctx.filter = blur ? 'blur('+blur*track.width/1020+'px)' : 'none';
      ctx.stroke();
    }
  }
  return mountLightRange(node,{
    width:1020, height:156, unit:' K',
    project:x => (x*1020-130)/760,
    paint(ctx,value,glow) {
      const t = (value-range.min)/(range.max-range.min);
      const x = 130+760*t, y = 88-144*t*(1-t);
      if (track.width !== ctx.canvas.width || track.height !== ctx.canvas.height) renderTrack(ctx.canvas);
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.drawImage(track,0,0,1020,156);
      const light = ctx.createRadialGradient(x,y,0,x,y,142);
      light.addColorStop(0,'#ffd7b4');
      light.addColorStop(.32,'#ffb16d67');
      light.addColorStop(1,'#ffab5c00');
      ctx.globalAlpha = .65+glow*.35;
      ctx.fillStyle = light;
      ctx.fillRect(x-142,0,284,156);
      ctx.restore();
      ctx.beginPath();
      ctx.arc(x,y,20,0,2*Math.PI);
      const thumb = ctx.createLinearGradient(x,y-18,x+6,y+20);
      thumb.addColorStop(0,'#fff');
      thumb.addColorStop(.7,glow ? '#fff' : '#d4d8eb');
      thumb.addColorStop(1,'#fff');
      ctx.fillStyle = thumb;
      ctx.fill();
    }
  },onInput);
}
/* @end */

/* @part scene-switch */
function mountLighting(root) {
  const find = selector => root.querySelector(selector);
  const power = find('.lc-power'), room = find('.lc-room'), save = find('.lc-save');
  const plus = find('.lc-plus'), more = find('.lc-more'), options = find('.lc-options');
  const scenes = [...root.querySelectorAll('.lc-scenes button')];
  const lights = [...root.querySelectorAll('.lc-fader')].map(node => mountLightFader(node,manual));
  const kelvin = mountKelvinArc(find('.lc-kelvin'),manual);
  const ranges = [...lights,kelvin];
  const rooms = ['Studio','Office','Loft'];
  const presets = [[25,70,40,85,15,3200],[75,46,24,32,94,5400],[18,18,10,5,25,2450]];
  const saved = new Map();
  const events = new AbortController();
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const long = () => root.dataset.tempo === 'show';
  const current = () => ranges.map(control => control.input.valueAsNumber);
  const key = () => locationIndex+'-'+scene;
  const listen = (el,type,fn,capture=false) => el.addEventListener(type,fn,{ capture,signal:events.signal });
  let scene = 0, locationIndex = 0, enabled = true, goal = presets[0];
  let frame, feedback;

  function animate(el,frames,duration) {
    if (!reduced.matches) el.animate(frames,{duration,easing:'ease-out'});
  }
  function flash(button) {
    animate(button,[
      {transform:'scale(.95)',boxShadow:'inset 0 0 1.3em #a4eaffb0'},
      {transform:'scale(1.035)',boxShadow:'inset 0 0 .6em #badfff55',offset:.45},
      {transform:'scale(1)',boxShadow:'inset 0 0 0 transparent'}
    ],long() || root.hasAttribute('data-playing') ? 520 : 280);
  }
  function select(index) {
    scene = index;
    scenes.forEach((button,i) => button.setAttribute('aria-pressed',String(i === scene)));
  }
  function changeRoom(index) {
    locationIndex = index;
    const text = room.querySelector('span');
    if (text.textContent === rooms[index]) return;
    text.textContent = rooms[index];
    animate(text,[{opacity:0,transform:'translateY(70%)'},{opacity:1,transform:'none'}],320);
    animate(room.lastElementChild,[{rotate:'0deg'},{rotate:'90deg'},{rotate:'0deg'}],600);
  }
  function setPower(on) {
    enabled = on;
    power.setAttribute('aria-checked',String(on));
    for (const lamp of lights) lamp.input.disabled = !on;
    plus.disabled = find('[data-dim]').disabled = !on;
  }
  function showSaved(done) {
    if (save.hasAttribute('data-saved') === done) return;
    save.toggleAttribute('data-saved',done);
    const text = save.querySelector('span');
    text.textContent = done ? 'Saved' : 'Save scene';
    animate(text,[{opacity:0,transform:'translateY(55%)'},{opacity:1,transform:'none'}],230);
  }
  function menu(open) {
    options.hidden = !open;
    more.setAttribute('aria-expanded',String(open));
  }
  function draw(values, glow = 0, waves = [], seconds = 0) {
    ranges.forEach((control,i) => control.draw(values[i],glow,waves[i] || 0,seconds*8+i*1.7));
  }
  function stop() {
    cancelAnimationFrame(frame);
    frame = null;
    clearTimeout(feedback);
    root.removeAttribute('data-playing');
    showSaved(false);
  }
  function takeOver() {
    if (root.hasAttribute('data-playing')) manual();
  }
  function manual() {
    const moving = frame != null;
    stop();
    const values = current();
    goal = enabled ? values : [...goal.slice(0,5),values[5]];
    if (moving) draw(enabled ? values : [0,0,0,0,0,values[5]]);
  }
  // 从当下亮度接管，目标另存。关灯尚未结束时再次开灯也能恢复。
  function transition(target, reverse = false) {
    stop();
    ranges.forEach(control => control.release());
    if (reduced.matches) { draw(target); return; }
    const before = current(), start = performance.now();
    const duration = long() ? 1080 : 300, delay = long() ? 145 : 27;
    function step(now) {
      const elapsed = Math.max(0,now-start);
      const end = duration+delay*4;
      const progress = elapsed/end;
      if (progress >= 1) { frame = null; draw(target); return; }
      const waves = [];
      const values = before.map((v,i) => {
        const offset = i === 5 ? 0 : delay*(reverse ? 4-i : i);
        const t = Math.max(0,Math.min(1,(elapsed-offset)/duration));
        const delta = target[i]-v;
        const ripple = Math.sin(t*Math.PI);
        waves[i] = ripple*Math.min(1,Math.abs(delta)/18);
        const ease = t*t*(3-2*t) + .5*ripple*ripple*t;
        return v + delta*(target[i] === 0 ? t*t*(3-2*t) : ease);
      });
      draw(values,Math.min(1,progress*6,(1-progress)*5),waves,elapsed/1000);
      frame = requestAnimationFrame(step);
    }
    frame = requestAnimationFrame(step);
  }
  function recall(index) {
    select(index);
    setPower(true);
    goal = saved.get(key()) ?? presets[index];
    transition(goal,index === 2);
    flash(scenes[index]);
  }
  function adjust(delta) {
    if (!enabled) return;
    goal = goal.map((v,i) => i === 5 ? v : Math.max(0,Math.min(100,v+delta)));
    transition(goal);
    flash(delta > 0 ? plus : more);
  }
  listen(root,'pointerdown',event => {
    takeOver();
    if (!more.contains(event.target) && !options.contains(event.target)) menu(false);
  },true);
  listen(root,'keydown',event => {
    takeOver();
    if (event.key === 'Escape' && !options.hidden) {
      event.preventDefault();
      menu(false);
      more.focus();
    }
  },true);
  listen(root,'click',takeOver,true);
  scenes.forEach((button,i) => listen(button,'click',()=>recall(i)));
  listen(power,'click',() => {
    setPower(!enabled);
    transition(enabled ? goal : [0,0,0,0,0,goal[5]],enabled);
    flash(power);
  });
  listen(room,'click',() => {
    changeRoom((locationIndex+1)%rooms.length);
    goal = saved.get(key()) ?? presets[scene];
    transition(enabled ? goal : [0,0,0,0,0,goal[5]]);
  });
  listen(plus,'click',()=>adjust(5));
  listen(more,'click',()=>menu(options.hidden));
  listen(root,'focusout',event => {
    if (!options.contains(event.relatedTarget) && event.relatedTarget !== more) menu(false);
  });
  listen(find('[data-dim]'),'click',() => { menu(false); more.focus(); adjust(-5); });
  listen(find('[data-reset]'),'click',() => {
    menu(false);
    more.focus();
    saved.delete(key());
    recall(scene);
  });
  listen(save,'click',() => {
    saved.set(key(),goal.slice());
    clearTimeout(feedback);
    showSaved(true);
    flash(save);
    feedback = setTimeout(()=>showSaved(false),1100);
  });
  listen(reduced,'change',() => {
    if (!reduced.matches) return;
    if (root.hasAttribute('data-playing')) replay();
    else { stop(); draw(enabled ? goal : [0,0,0,0,0,goal[5]]); }
    root.getAnimations({subtree:true}).forEach(animation => animation.cancel());
  });

  // 秒、从左到右的五路百分比、开尔文。保留两次 Read 的不同色温与回弹。
  const path = [
    [0,...presets[0]], [.25,...presets[0]],
    [.5,34,69,40,85,15,3400], [.75,49,63,38,84,15,3900],
    [1,65,55,33,72,22,4500], [1.25,77,48,28,56,44,5100],
    [1.5,75,45,24,38,69,5500], [1.75,75,46,24,30,93,5450],
    [2,75,46,24,32,96,5400], [2.25,75,46,24,32,93,5400],
    [2.5,...presets[1]], [2.75,...presets[1]],
    [3,75,46,24,31,83,5100], [3.25,75,45,23,25,63,4450],
    [3.5,70,40,19,17,40,3650], [3.75,53,31,15,8,23,2900],
    [4,28,21,12,5,24,2350], [4.13,11,13,10,5,25,2350],
    [4.3,1,4,5,3,17,2450], [4.5,0,0,0,0,3,2500],
    [4.63,0,0,0,0,0,2450], [5,0,0,0,0,0,2450],
    [5.25,1,3,3,3,13,2500], [5.5,8,18,11,6,25,2800],
    [5.75,18,38,18,12,25,3300], [6,24,55,27,32,23,3850],
    [6.25,26,70,36,58,20,4250], [6.5,25,71,41,82,17,4250],
    [6.75,25,70,40,87,15,4000], [7,25,70,40,84,15,3500],
    [7.25,25,70,40,85,15,2950], [7.5,25,70,40,85,15,2900],
    [7.75,25,70,40,85,18,2900], [8,25,70,40,79,36,3150],
    [8.25,25,68,37,64,61,3950], [8.5,33,62,32,47,87,4900],
    [8.75,48,54,26,32,97,5850], [9,65,47,23,31,93,6200],
    [9.25,77,45,24,32,94,6050], [9.5,75,46,24,32,94,6050],
    [9.75,74,46,24,32,94,6050], [10,63,48,24,32,94,5750],
    [10.25,48,55,27,35,94,5100], [10.5,31,62,32,48,83,4350],
    [10.75,23,70,37,65,60,3600], [11,25,71,41,82,34,3100],
    [11.25,25,70,40,87,13,3150], [11.5,25,70,40,84,14,3250],
    [11.75,...presets[0]], [12,...presets[0]]
  ];
  function replay() {
    ranges.forEach(control => control.release());
    replayEnd();
    root.getAnimations({subtree:true}).forEach(animation => animation.cancel());
    if (reduced.matches) return;
    root.setAttribute('data-playing','');
    const choose = i => { select(i); flash(scenes[i]); };
    const toggle = on => { setPower(on); flash(power); };
    const cues = [
      [.25,()=>choose(1)], [2.43,()=>changeRoom(1)], [2.75,()=>choose(2)],
      [3.88,()=>{ goal=presets[2]; toggle(false); }], [4.8,()=>changeRoom(2)],
      [5,()=>toggle(true)], [5.18,()=>choose(0)], [7.68,()=>choose(1)],
      [8.48,()=>{ showSaved(true); flash(save); }], [9.48,()=>changeRoom(0)],
      [9.62,()=>showSaved(false)], [9.73,()=>choose(0)]
    ];
    const start = performance.now();
    function play(now) {
      const time = Math.max(0,(now-start)/1000);
      if (time >= 12) { replayEnd(); return; }
      while (cues.length && time >= cues[0][0]) cues.shift()[1]();
      const i = path.findIndex(row => row[0]>time);
      const a = path[i-1], b = path[i];
      const ratio = (time-a[0])/(b[0]-a[0]);
      const values = a.slice(1).map((v,j)=>v+(b[j+1]-v)*ratio);
      const waves = lights.map((_,j) => {
        const speed = k => {
          const left = path[Math.max(0,k-1)], right = path[Math.min(path.length-1,k+1)];
          return Math.min(1,Math.abs(right[j+1]-left[j+1])/((right[0]-left[0])*52));
        };
        return (1-ratio)*speed(i-1)+ratio*speed(i);
      });
      draw(values,Math.min(1,time*2.6,(12-time)*2.3),waves,time);
      frame = requestAnimationFrame(play);
    }
    frame = requestAnimationFrame(play);
  }
  function replayEnd() {
    stop();
    menu(false);
    changeRoom(0);
    select(0);
    setPower(true);
    goal = presets[0];
    draw(goal);
  }
  replayEnd();
  return {
    replay,
    destroy() {
      stop();
      events.abort();
      ranges.forEach(control => control.destroy());
      root.getAnimations({subtree:true}).forEach(animation => animation.cancel());
    }
  };
}
/* @end */

function mountDemo(root, params) {
  const panel = root.querySelector('.lc-panel');
  const controls = root.querySelector('.lc-controls');
  const tempo = controls.querySelector('[data-speed]');
  const replayButton = controls.querySelector('[data-replay]');
  const lighting = mountLighting(panel);
  controls.hidden = params.has('embed');
  function setTempo(show) {
    panel.dataset.tempo = show ? 'show' : 'fast';
    tempo.textContent = show ? '演示节奏' : '实用节奏';
    tempo.setAttribute('aria-pressed',String(show));
  }
  setTempo(params.has('show'));
  tempo.onclick = () => setTempo(panel.dataset.tempo !== 'show');
  replayButton.onclick = lighting.replay;
  if (params.has('replay')) lighting.replay();
  return {
    replay:lighting.replay, setTempo,
    destroy() { tempo.onclick = replayButton.onclick = null; lighting.destroy(); }
  };
}

document.currentScript.preview = { mountDemo,
  html: "<main class=\"lc-demo\">\n    <!-- @part scene-switch -->\n    <section class=\"lc-panel\" lang=\"en\" aria-label=\"Lighting\">\n      <div class=\"lc-head\">\n        <button type=\"button\" class=\"lc-glass lc-room\" title=\"Next room\">\n          <svg viewBox=\"0 0 32 32\" aria-hidden=\"true\"><path d=\"M2 11 16 3l14 8-14 8zM2 18l14 8 14-8\"/></svg>\n          <span>Studio</span>\n          <svg viewBox=\"0 0 20 20\" aria-hidden=\"true\"><path d=\"m6 3 7 7-7 7\"/></svg>\n        </button>\n        <button type=\"button\" role=\"switch\" class=\"lc-glass lc-power\" aria-checked=\"true\">\n          <svg viewBox=\"0 0 32 32\" aria-hidden=\"true\"><path d=\"M16 2v15M9 6a13 13 0 1 0 14 0\"/></svg>\n          All lights<i aria-hidden=\"true\"></i>\n        </button>\n        <button type=\"button\" class=\"lc-glass lc-plus\" aria-label=\"Brighten all by 5%\" title=\"Brighten all by 5%\">\n          <svg viewBox=\"0 0 32 32\" aria-hidden=\"true\"><path d=\"M16 3v26M3 16h26\"/></svg>\n        </button>\n        <button type=\"button\" class=\"lc-glass lc-more\" aria-label=\"More options\" aria-expanded=\"false\" title=\"More options\">\n          <svg viewBox=\"0 0 32 32\" aria-hidden=\"true\"><circle cx=\"4\" cy=\"16\" r=\"2.7\"/><circle cx=\"16\" cy=\"16\" r=\"2.7\"/><circle cx=\"28\" cy=\"16\" r=\"2.7\"/></svg>\n        </button>\n        <div class=\"lc-options\" hidden>\n          <button type=\"button\" class=\"lc-glass\" data-dim>Dim all by 5%</button>\n          <button type=\"button\" class=\"lc-glass\" data-reset>Reset scene</button>\n        </div>\n      </div>\n      <div class=\"lc-bank\">\n        <div class=\"lc-scenes\" role=\"group\" aria-label=\"Scenes\">\n          <button type=\"button\" class=\"lc-glass\" aria-pressed=\"true\">\n            <svg viewBox=\"0 0 32 32\" aria-hidden=\"true\"><path d=\"M3 22h26M7 27h18M9 18a7 7 0 0 1 14 0M16 3v3M4 9l2 2m20 0 2-2\"/></svg>Dawn\n          </button>\n          <button type=\"button\" class=\"lc-glass\" aria-pressed=\"false\">\n            <svg viewBox=\"0 0 32 32\" aria-hidden=\"true\"><path d=\"M16 8Q10 4 3 7v19q7-3 13 1 6-4 13-1V7q-7-3-13 1v19\"/></svg>Read\n          </button>\n          <button type=\"button\" class=\"lc-glass\" aria-pressed=\"false\">\n            <svg viewBox=\"0 0 32 32\" aria-hidden=\"true\"><path d=\"M27 18A11 11 0 0 1 14 5a11 11 0 1 0 13 13Z\"/></svg>Sleep\n          </button>\n        </div>\n        <!-- @part light-fader -->\n        <div class=\"lc-glass lc-fader\" data-light=\"#ffa05a\">\n          <canvas aria-hidden=\"true\"></canvas>\n          <svg viewBox=\"0 0 32 32\" aria-hidden=\"true\"><path d=\"M12 23c0-5-5-5-5-12a9 9 0 1 1 18 0c0 7-5 7-5 12zM12 27h8m-6 4h4\"/></svg>\n          <span aria-hidden=\"true\">25%</span>\n          <input type=\"range\" min=\"0\" max=\"100\" value=\"25\" aria-label=\"Bulb\" aria-orientation=\"vertical\">\n        </div>\n        <!-- @end -->\n        <div class=\"lc-glass lc-fader\" data-light=\"#ffdfb6\">\n          <canvas aria-hidden=\"true\"></canvas>\n          <svg viewBox=\"0 0 32 32\" aria-hidden=\"true\"><path d=\"M16 1v7M5 20a11 11 0 0 1 22 0zM8 22l-2 5m10-5v6m8-6 2 5\"/></svg>\n          <span aria-hidden=\"true\">70%</span>\n          <input type=\"range\" min=\"0\" max=\"100\" value=\"70\" aria-label=\"Pendant\" aria-orientation=\"vertical\">\n        </div>\n        <div class=\"lc-glass lc-fader\" data-light=\"#b9bcff\">\n          <canvas aria-hidden=\"true\"></canvas>\n          <svg viewBox=\"0 0 32 32\" aria-hidden=\"true\"><path d=\"M8 2h16M16 2v5M11 7h10v14H11zM11 25l-1 4m6-4v5m5-5 1 4\"/></svg>\n          <span aria-hidden=\"true\">40%</span>\n          <input type=\"range\" min=\"0\" max=\"100\" value=\"40\" aria-label=\"Spotlight\" aria-orientation=\"vertical\">\n        </div>\n        <div class=\"lc-glass lc-fader\" data-light=\"#91c5ff\">\n          <canvas aria-hidden=\"true\"></canvas>\n          <svg viewBox=\"0 0 32 32\" aria-hidden=\"true\"><path d=\"M16 2v15M6 17v-5h20v5\"/><circle cx=\"6\" cy=\"21\" r=\"4\"/><circle cx=\"16\" cy=\"21\" r=\"4\"/><circle cx=\"26\" cy=\"21\" r=\"4\"/></svg>\n          <span aria-hidden=\"true\">85%</span>\n          <input type=\"range\" min=\"0\" max=\"100\" value=\"85\" aria-label=\"Chandelier\" aria-orientation=\"vertical\">\n        </div>\n        <div class=\"lc-glass lc-fader\" data-light=\"#c59aff\">\n          <canvas aria-hidden=\"true\"></canvas>\n          <svg viewBox=\"0 0 32 32\" aria-hidden=\"true\"><path d=\"M5 28h22M11 28 5 14l12-8m-2 6q7-12 14 0zM20 16l-1 3m6-3 1 3\"/></svg>\n          <span aria-hidden=\"true\">15%</span>\n          <input type=\"range\" min=\"0\" max=\"100\" value=\"15\" aria-label=\"Desk lamp\" aria-orientation=\"vertical\">\n        </div>\n      </div>\n      <div class=\"lc-base\">\n        <!-- @part kelvin-arc -->\n        <div class=\"lc-glass lc-kelvin\">\n          <canvas aria-hidden=\"true\"></canvas>\n          <svg viewBox=\"0 0 32 32\" aria-hidden=\"true\"><circle cx=\"16\" cy=\"16\" r=\"6.5\"/><path d=\"M16 2v2m0 24v2M2 16h2m24 0h2M6 6l1.5 1.5m17 17L26 26M6 26l1.5-1.5m17-17L26 6\"/></svg>\n          <svg viewBox=\"0 0 32 32\" aria-hidden=\"true\"><circle cx=\"16\" cy=\"16\" r=\"7\"/><path d=\"M16 1v3m0 24v3M1 16h3m24 0h3M5 5l2 2m18 18 2 2M5 27l2-2M25 7l2-2\"/></svg>\n          <span aria-hidden=\"true\">3200 K</span>\n          <input type=\"range\" min=\"2000\" max=\"6500\" step=\"50\" value=\"3200\" aria-label=\"Color temperature\">\n        </div>\n        <!-- @end -->\n        <button type=\"button\" class=\"lc-glass lc-save\">\n          <svg viewBox=\"0 0 32 32\" aria-hidden=\"true\"><path d=\"M13 5Q12 16 2 17q10 1 11 12 1-11 11-12Q14 16 13 5ZM24 2v7m-3.5-3.5h7\"/></svg>\n          <svg viewBox=\"0 0 32 32\" aria-hidden=\"true\"><path d=\"m4 16 8 8L28 8\"/></svg>\n          <span aria-live=\"polite\">Save scene</span>\n        </button>\n      </div>\n    </section>\n    <!-- @end -->\n  </main>\n  <footer class=\"lc-controls\">\n    <button type=\"button\" data-replay>↻ 原片回放</button>\n    <button type=\"button\" data-speed aria-pressed=\"false\">实用节奏</button>\n  </footer>",
  css: "/* @part glass-rim */\n.lc-glass {\n  position: relative;\n  isolation: isolate;\n  box-sizing: border-box;\n  padding: 0;\n  border: 0;\n  overflow: hidden;\n  background: var(--lc-tint,linear-gradient(transparent,transparent)), linear-gradient(115deg,#101419,#0b0d0f 51%,#101116);\n  color: #fbfdff;\n  font: 600 1em/1 \"Segoe UI\",system-ui,sans-serif;\n  letter-spacing: .005em;\n  user-select: none;\n  -webkit-tap-highlight-color: transparent;\n}\n.lc-glass::before, .lc-glass::after {\n  content: \"\";\n  position: absolute;\n  inset: 0;\n  border-radius: inherit;\n  pointer-events: none;\n  z-index: 1;\n}\n.lc-glass::before {\n  box-shadow: inset .12em .2em .56em -.24em #a6d7ff3b, inset -.12em -.18em .54em -.22em #c2abff52,\n    inset 0 0 .15em #faf8ff40;\n  background: radial-gradient(ellipse 50% 27% at 6% -9%,#9ed6ff29,transparent),\n              radial-gradient(ellipse 56% 32% at 92% 109%,#ad8cff2b,transparent);\n}\n.lc-glass::after {\n  padding: max(.75px,.038em);\n  background: radial-gradient(ellipse 63% 55% at 5% 0,#e2faff,#9cd4ffb0 32%,transparent 68%),\n    radial-gradient(ellipse 64% 78% at 97% 99%,#faf7ff,#c5adffbf 37%,transparent 72%),\n    linear-gradient(174deg,#ffffff6b,transparent 55%,#fff5);\n  mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);\n  mask-composite: exclude;\n}\n.lc-glass svg {\n  display: block;\n  fill: none;\n  stroke: currentColor;\n  stroke-width: 2;\n  stroke-linecap: round;\n  stroke-linejoin: round;\n  pointer-events: none;\n}\n.lc-glass:focus-visible, .lc-glass:has(input:focus-visible) {\n  outline: max(2px,.075em) solid #aff2ff;\n  outline-offset: max(1px,.09em);\n}\n/* @end */\n\n/* @part light-drag */\n.lc-glass canvas, .lc-glass input[type=range] {\n  position: absolute;\n  inset: 0;\n  width: 100%;\n  height: 100%;\n  margin: 0;\n}\n.lc-glass input[type=range] {\n  touch-action: none;\n  opacity: 0;\n  cursor: pointer;\n  z-index: 2;\n}\n.lc-glass input:disabled { cursor: default }\n.lc-glass:has(input:enabled:hover)::after, .lc-glass:has(input:active)::after { background-color: #c0dfff87 }\n/* @end */\n\n/* @part light-fader */\n.lc-fader {\n  width: 100%;\n  aspect-ratio: 223/592;\n  border-radius: 25% / 9.45%;\n  container-type: inline-size;\n}\n.lc-fader svg {\n  position: absolute;\n  width: 27%;\n  left: 36.5%;\n  top: 5.6%;\n  transform-origin: 50% 0;\n}\n.lc-fader span {\n  position: absolute;\n  text-align: center;\n  width: 100%;\n  bottom: 6.4%;\n  left: 0;\n  font-size: 18.85cqw;\n  font-variant-numeric: tabular-nums;\n  text-shadow: 0 .05em .32em #0004;\n}\n.lc-fader input[type=range] { writing-mode: vertical-lr; direction: rtl; cursor: ns-resize }\n.lc-fader input:disabled { cursor: default }\n/* @end */\n\n/* @part kelvin-arc */\n.lc-kelvin {\n  container-type: inline-size;\n  width: 100%;\n  aspect-ratio: 1020/156;\n  border-radius: 999px;\n}\n.lc-kelvin svg { position: absolute; top: 32%; left: 5.1%; width: 5.75% }\n.lc-kelvin svg + svg { left: auto; right: 4.65%; width: 6.2%; top: 31% }\n.lc-kelvin span {\n  position: absolute;\n  width: 100%;\n  text-align: center;\n  left: 0;\n  bottom: 15%;\n  font-size: 3.85cqw;\n  font-variant-numeric: tabular-nums;\n}\n.lc-kelvin input[type=range] { cursor: ew-resize }\n/* @end */\n\n/* @part scene-switch */\n.lc-panel {\n  width: var(--lc-width,100%);\n  aspect-ratio: 1560/1026;\n  display: grid;\n  grid-template-rows: 13.26% 57.7% 15.2%;\n  align-content: space-between;\n  container-type: inline-size;\n  color-scheme: dark;\n  --lc-speed: 240ms;\n}\n.lc-panel[data-tempo=show], .lc-panel[data-playing] { --lc-speed: 480ms }\n.lc-panel .lc-glass { font-size: 2.84cqw }\n.lc-panel button {\n  cursor: pointer;\n  display: flex;\n  align-items: center;\n  justify-content: center;\n  white-space: nowrap;\n  gap: 2.35cqw;\n  transition: transform var(--lc-speed) cubic-bezier(.18,1.55,.34,1), box-shadow var(--lc-speed);\n}\n.lc-panel button:hover { box-shadow: inset 0 0 1.25em #a3c8ff29 }\n.lc-panel button:active { transform: scale(.94); transition-duration: 80ms }\n.lc-panel button svg { width: 3.93cqw }\n.lc-panel button:disabled { cursor: default; opacity: .6 }\n.lc-head, .lc-base, .lc-bank, .lc-scenes { display: grid; min-height: 0 }\n.lc-panel .lc-head {\n  position: relative;\n  z-index: 3;\n  grid-template-columns: 33.97% 4.62% 35.38% 4.68% 8.85% 3.65% 8.85%;\n}\n.lc-head > button { border-radius: 999px }\n.lc-head .lc-room { font-size: 3.3cqw; justify-content: start; padding-left: 3.34cqw; gap: 3.05cqw }\n.lc-room svg + span { display: block }\n.lc-room svg:last-child { position: absolute; right: 3.48cqw; width: 2.45cqw; stroke-width: 1.6 }\n.lc-head .lc-power { grid-column: 3; gap: 2.5cqw; justify-content: start; padding-left: 3.27cqw }\n.lc-head .lc-power svg { width: 3.14cqw }\n.lc-power i {\n  display: block;\n  position: absolute;\n  right: 5.4%;\n  width: 28.8%;\n  height: 64%;\n  border-radius: 999px;\n  background: linear-gradient(168deg,#30416d,#242238 48%,#463049);\n  box-shadow: inset 0 .055em .066em #d6efff, inset 0 -.035em .05em #d9c3ff, inset 0 0 .34em #8d93e8;\n}\n.lc-power i::after {\n  content: \"\";\n  position: absolute;\n  inset: 7% auto 7% 4%;\n  aspect-ratio: 1;\n  border-radius: 50%;\n  background: linear-gradient(168deg,white 12%,#eeeefd 50%,#d4d6ed 72%,#fff 96%);\n  box-shadow: .02em .035em .18em #0005,0 0 .42em #def5ff66;\n  transition: transform var(--lc-speed) cubic-bezier(.28,0,.1,1);\n}\n.lc-power[aria-checked=true] i::after { transform: translateX(95%) }\n.lc-power[aria-checked=false] i { background: linear-gradient(160deg,#182431,#433039) }\n.lc-head .lc-plus, .lc-head .lc-more { grid-column: 5; border-radius: 34% }\n.lc-head .lc-more { grid-column: 7 }\n.lc-head .lc-more svg, .lc-head .lc-plus svg { width: 3.16cqw }\n.lc-head .lc-more svg { stroke: none; fill: currentColor; width: 3.97cqw }\n.lc-options:not([hidden]) {\n  position: absolute;\n  top: 109%;\n  right: 0;\n  display: grid;\n  gap: .6cqw;\n  padding: .9cqw;\n  background: #08090bef;\n  border-radius: 2.4cqw;\n  box-shadow: 0 1cqw 3cqw #0009;\n}\n.lc-options button { padding: 1.6cqw 3cqw; border-radius: 1.6cqw }\n.lc-bank { grid-template-columns: 17% repeat(5,14.3%); column-gap: 2.3% }\n.lc-scenes { width: 85.3%; gap: 5.4%; grid-template-rows: repeat(3,1fr) }\n.lc-bank .lc-fader { height: 100%; min-height: 0; aspect-ratio: auto }\n.lc-scenes button.lc-glass { flex-direction: column; gap: .68cqw; padding-bottom: .6cqw; border-radius: 20% / 26%; font-size: 2.23cqw }\n.lc-scenes button[aria-pressed=true], .lc-save[data-saved] {\n  --lc-tint: radial-gradient(ellipse 64% 39% at 15% 102%,#ffbcec 4%,#ff75ce96 17%,transparent 43%),\n    radial-gradient(ellipse 58% 74% at 8% 79%,#ef50d6bf,#b545c654 40%,transparent 79%),\n    radial-gradient(ellipse 92% 106% at -5% 0,#a694ff,#4439d7a6 35%,#403b883f 71%,transparent);\n}\n.lc-scenes button[aria-pressed=true]::after, .lc-save[data-saved]::after {\n  background: linear-gradient(125deg,#fff,#c1caff87 34%,#fff1 52%,#c3acffb8 93%),\n              linear-gradient(25deg,white,transparent 30%);\n}\n.lc-base { grid-template-columns: 65.32% 30.7%; justify-content: space-between }\n.lc-base .lc-save { border-radius: 999px; padding-left: 5.2cqw }\n.lc-save svg { position: absolute; left: 12.6% }\n.lc-save:not([data-saved]) svg + svg, .lc-save[data-saved] svg:first-child { display: none }\n@media (prefers-reduced-motion: no-preference) {\n  .lc-panel[data-playing] .lc-plus svg { animation: lc-turn 3.8s ease-in-out 3 }\n  .lc-panel[data-playing] .lc-more svg { animation: lc-bob 1.55s ease-in-out 7 }\n  .lc-panel[data-playing] .lc-glass::after {\n    background-color: #ebf7ff42;\n    animation: lc-glint 3s ease-in-out 4;\n  }\n  .lc-panel[data-playing] .lc-fader:nth-child(even)::after { animation-delay: -.9s }\n  .lc-panel[data-playing] .lc-power[aria-checked=true] svg { filter: drop-shadow(0 0 .24em #ffc585) }\n}\n@keyframes lc-turn { 50%,65% { rotate: 45deg } }\n@keyframes lc-bob { 25% { rotate: 14deg } 75% { rotate: -14deg } }\n@keyframes lc-glint {\n  0%, 48%, 100% { opacity: .68 }\n  25%, 76% { opacity: 1 }\n}\n@media (prefers-reduced-motion: reduce) {\n  .lc-panel button, .lc-power i::after { transition: none }\n  .lc-panel button:active { transform: none }\n}\n/* @end */\n\nbody { margin: 0; background: #000 }\n.lc-demo {\n  container: lc-stage / size;\n  display: grid;\n  width: 100cqw;\n  height: 100cqh;\n  place-items: center;\n  background: #000;\n  --lc-width: min(86.6667cqw,130cqh);\n}\n.lc-demo:has(+ .lc-controls:not([hidden])) { height: calc(100cqh - 58px); --lc-width: min(90cqw,134cqh) }\n@container lc-stage (width < 570px) and (aspect-ratio < 1) {\n  .lc-demo .lc-panel { width: min(92cqw,78cqh); aspect-ratio: 1/1.2; grid-template-rows: 10% 59% 26% }\n  .lc-head .lc-room { font-size: 3.95cqw; padding-left: 2.6cqw; gap: 2cqw }\n  .lc-head .lc-room svg:last-child { right: 2cqw }\n  .lc-head .lc-power { font-size: 3.38cqw; gap: 1.5cqw; padding-left: 2.5cqw }\n  .lc-head .lc-power i { height: auto; aspect-ratio: 1.83 }\n  .lc-head .lc-plus svg, .lc-head .lc-more svg { width: 5cqw }\n  .lc-head .lc-options button { font-size: 3.8cqw; min-height: 11cqw }\n  .lc-bank { grid-template-columns: repeat(5,1fr); grid-template-rows: 18% 76%; align-content: space-between }\n  .lc-scenes { grid-column: 1/-1; width: 100%; grid-template-columns: repeat(3,1fr); grid-template-rows: 100%; gap: 3% }\n  .lc-scenes button.lc-glass { flex-direction: row; font-size: 3.9cqw; gap: 1.7cqw; border-radius: 4cqw }\n  .lc-scenes button svg { width: 5.8cqw }\n  .lc-fader span { font-size: 21cqw }\n  .lc-base { grid-template-columns: 100%; grid-template-rows: 49% 40%; align-content: space-between }\n  .lc-base .lc-save { width: 56%; justify-self: center; font-size: 4.2cqw; padding-left: 6.5cqw }\n  .lc-base .lc-save svg { width: 5.6cqw }\n}\n.lc-controls:not([hidden]) { height: 54px; display: flex; justify-content: center; gap: 12px; align-items: start }\n.lc-controls button {\n  font: 14px/1.2 system-ui,sans-serif;\n  background: #15161c;\n  border: 1px solid #ffffff38;\n  color: #f1f3ff;\n  border-radius: 30px;\n  padding: 9px 16px;\n  cursor: pointer;\n}\n.lc-controls button:hover, .lc-controls button[aria-pressed=true] { background: #393453 }\n"
};
})();
