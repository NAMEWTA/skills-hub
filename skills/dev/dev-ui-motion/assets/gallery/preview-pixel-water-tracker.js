// 由组件独立页生成，请勿手改
(() => {
/* @part waterline-digits */
function drawWaterDigits(ctx, liters, line, clip) {
  // 每 50 ml 翻动变化的位。上下两次绘字共用切过水面的同一个像素路径。
  const units = Math.min(40, Math.max(0, liters * 20));
  const before = (Math.floor(units) / 20).toFixed(2);
  const after = (Math.ceil(units) / 20).toFixed(2);
  const mix = Math.min(1, Math.max(0, (units % 1 - .24) / .52));
  // 空杯时把读数留在卡面内，避免下半行被圆角裁掉。
  const center = Math.min(875,line[27] * 10 + 4);
  const tilt = liters <= .25 ? 0 : Math.atan2(line[44] - line[10], 34);
  function write(color) {
    ctx.save();
    ctx.translate(266,center);
    ctx.rotate(tilt);
    ctx.translate(-200, 0);
    ctx.fillStyle = color;
    ctx.font = '900 220px "Arial Black","Segoe UI",sans-serif';
    ctx.textAlign = 'center';
    const widths = [116,48,122,122];
    let x = 0;
    for (let i=0; i<4; i++) {
      const w = widths[i];
      const cx = x + w / 2;
      if (i === 1) {
        ctx.beginPath();
        ctx.arc(cx,63,19,0,Math.PI*2);
        ctx.fill();
      } else if (before[i] === after[i]) ctx.fillText(before[i],cx,82,w+4);
      else {
        ctx.save();
        ctx.beginPath();
        ctx.rect(x-4,-89,w+8,183);
        ctx.clip();
        ctx.fillText(before[i],cx,82-mix*188,w+4);
        ctx.fillText(after[i],cx,270-mix*188,w+4);
        ctx.restore();
      }
      x += w;
    }
    ctx.font = '900 84px "Segoe UI",sans-serif';
    ctx.fillText('L', x+43,82);
    ctx.restore();
  }
  ctx.save();
  write('#0a1c50');
  ctx.clip(clip);
  write('#ffdf42');
  ctx.restore();
}
/* @end */

/* @part pixel-tank */
function mountPixelTank(canvas) {
  const ctx = canvas.getContext('2d');
  const layer = document.createElement('canvas');
  layer.width = 90;
  layer.height = 100;
  const pixels = layer.getContext('2d');
  const bitmap = pixels.createImageData(90,100);
  const line = new Array(90);
  const colors = [[244,214,64],[255,255,245],[105,205,225],[26,88,198],[11,30,80]];
  const bayer = [0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
  let last = [1.25,{}];
  function draw(liters, options = {}) {
    last = [liters,options];
    const {time = 0, tilt = 0, pour = 0, impact = 0, drain = 0, splash = 0} = options;
    const level = 100 - Math.max(0, Math.min(2, liters)) * 32;
    const water = new Path2D();
    for (let x = 0; x < 90; x++) {
      const distance = Math.abs(x-67);
      const crest = .52*Math.sin(x*.14+time*3) + .19*Math.sin(x*.39-time*4);
      const slope = tilt * ((x-44)/44 + .18*Math.sin(x*.16-time*6));
      const wake = impact * Math.sin(distance*.66-time*12)*2.1*Math.exp(-distance/14);
      const funnel = drain * (29 * Math.exp(-distance/1.66) + 6 * Math.exp(-distance/9));
      const y0 = Math.round(level + crest + slope + wake + funnel - splash*4*Math.exp(-Math.abs(x-78)/6));
      line[x] = y0;
      if (x === 0) water.moveTo(0,y0*10+5);
      else water.lineTo(x*10,y0*10+5);
      water.lineTo((x+1)*10,y0*10+5);
      const shadow = level + 31 + 3.6*Math.sin(x*.14-time*1.6) + 1.9*Math.cos(x*.26+time);
      const foam = level + 11 + Math.sin(x*.18+time*2)*3;
      const light = (x - 54) * .25 + 3*Math.cos(x*.22 + time*3);
      for (let y=0; y<100; y++) {
        const dither = bayer[(y%4)*4 + x%4];
        let swatch = 0;
        if (y === y0 && level < 100) swatch = 1;
        if (y > y0 && level < 100) {
          swatch = dither < (y-shadow)*.66 + 8 ? 4 : 3;
          if (y-level < 18 && (dither < light-(y-level)*.98+5 ||
              dither < 5 - Math.abs(y-foam)*1.28)) swatch = 2;
          if (y-level < 16 && Math.abs(y-foam) < 2 && dither === 0) swatch = 3;
        }
        if (x >= 75 && y > y0 && y < 95 && y%8 >= 2 && y%8 <= 6 && swatch === 2) swatch = 3;
        const color = colors[swatch], pos = (y*90+x)*4;
        bitmap.data[pos] = color[0];
        bitmap.data[pos+1] = color[1];
        bitmap.data[pos+2] = color[2];
        bitmap.data[pos+3] = 255;
      }
    }
    water.lineTo(900,1000);
    water.lineTo(0,1000);
    water.closePath();
    pixels.putImageData(bitmap,0,0);
    // 水柱、气泡和回吸都以按钮下方第 67 列为中心。
    const fill = (x,y,i,w=1,h=1) => {
      pixels.fillStyle = ['#f4d640','#fffef6','#6bd1e6','#1958c6','#0b1e50'][i];
      pixels.fillRect(Math.round(x),Math.round(y),w,h);
    };
    if (pour > 0) {
      const top = 17, bottom = top + (line[67]-top+1) * pour;
      for (let y=top; y<=bottom; y++) {
        const offset = y < 25 ? Math.floor((25-y)/4) : 0;
        fill(66-offset,y,1,3+2*offset);
        fill(67-offset,y,2,2+offset);
        fill(68+offset,y,3);
        if ((Math.floor(time*44)-y)%7 === 0) fill(67,y,1);
      }
    }
    if (impact || drain || splash) {
      for (let j=0; j<75; j++) {
        const u = (time*2 + j*.618) % 1;
        const side = Math.sin(j*17.29), distance = Math.cos(j*12.2);
        if (impact) {
          const x = 67 + side*(2+7*u)*impact;
          const dy = j%3 ? u*16 : -4*u*(1-u)*(5+distance*4);
          fill(x,line[67]+dy*impact, j%4 ? 2 : 1);
        }
        if (drain) fill(67+side*(1+u*4),level+u*31*drain, j%3 ? 2 : 1);
        if (splash) fill(78+side*u*13,line[78]-u*(1-u)*(34+14*distance)*splash,j%3 ? 2 : 1);
      }
    }
    ctx.setTransform(canvas.width/900,0,0,canvas.height/1000,0,0);
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(layer,0,0,900,1000);
    drawWaterDigits(ctx, liters, line, water);
    ctx.font = '800 34px "Segoe UI",sans-serif';
    ctx.textAlign = 'right';
    for (let tick=1; tick<=8; tick++) {
      const y = 1000-tick*80;
      const below = y > line[82]*10 + 6;
      const major = tick%2 === 0;
      ctx.fillStyle = below ? '#fff' : '#0a1c50';
      ctx.globalAlpha = below ? 1 : .36;
      ctx.fillRect(860-(major ? 40 : 22),y-5,major ? 40 : 22,10);
      if (major) {
        ctx.globalAlpha = below ? 1 : .68;
        ctx.fillText(tick === 8 ? '2 L' : String(tick/4),804,y+11);
      }
    }
    ctx.globalAlpha = 1;
  }
  function resize() {
    const width = Math.max(90,Math.round(canvas.clientWidth * Math.min(2,devicePixelRatio)));
    if (canvas.width !== width) {
      canvas.width = width;
      canvas.height = Math.round(width*10/9);
    }
    draw(...last);
  }
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  resize();
  return { draw, destroy() { observer.disconnect(); } };
}
/* @end */

/* @part fish-jump */
function drawFishJump(canvas, seconds) {
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0,0,90,100);
  if (seconds < 0 || seconds > 2.4) return;
  // 前段在水下摆尾上游，越过水线后沿抛物线下落，入水后减速。
  function position(t) {
    if (t < 1) return [-9+53*t, 65+7*Math.sin(t*3.8)-23.7*t*t];
    if (t < 1.8) return [44+43*(t-1), 16+131.25*(t-1.4)**2];
    const u = t-1.8;
    return [78.4+39*u, 37+73*u-52*u*u];
  }
  const [x,y] = position(seconds);
  const [nextX,nextY] = position(seconds+.02);
  const angle = Math.atan2(nextY-y,nextX-x);
  const tail = Math.round(Math.sin(seconds*21)*1.5);
  const sprite = [
    '         rr       ',
    'rr      rrrooooo  ',
    ' or   rrrrrroobw  ',
    ' rroorrrrooooobbo ',
    '  roooooooooowwoo ',
    ' orrooooowwwwwww  ',
    ' r  rooowwwwwww   ',
    'r     rowwww      ',
    '       rr         '
  ];
  const palette = {r:'#d43b19',o:'#ff642e',w:'#fffddd',b:'#0a1c50'};
  if (seconds < 1) {
    for (let j=0; j<6; j++) {
      ctx.fillStyle = j%2 ? '#6fd5ec' : '#fff';
      ctx.fillRect(Math.round(x-11-j*4),Math.round(y+Math.sin(j*13+seconds*9)*4),1,1);
    }
  } else if (seconds < 1.7) {
    ctx.fillStyle = '#1d64cb';
    for (let j=0; j<5; j++) {
      const t = seconds-1-j*.04;
      if (t>0 && t<.49) ctx.fillRect(Math.round(42+j*2+t*8),Math.round(36-68*t+141*t*t),1,2);
    }
  }
  // 逆向采样到整格可以避免旋转方块之间露缝。
  const cos = Math.cos(angle), sin = Math.sin(angle);
  for (let dy=-10; dy<=10; dy++) {
    for (let dx=-10; dx<=10; dx++) {
      const col = Math.round(8+dx*cos+dy*sin);
      const row = Math.round(4-dx*sin+dy*cos-Math.max(0,1-col/5)*tail);
      const color = palette[sprite[row]?.[col]];
      if (color) {
        ctx.fillStyle = color;
        ctx.fillRect(Math.round(x)+dx, Math.round(y)+dy,1,1);
      }
    }
  }
}
/* @end */

/* @part water-tracker */
function mountWaterTracker(node, {cups = 5, onChange} = {}) {
  if (!Number.isInteger(cups) || cups < 0 || cups > 8) throw new RangeError('cups');
  const canvas = node.querySelector('.pw-tank');
  const tank = mountPixelTank(canvas);
  const fish = node.querySelector('.pw-fish');
  const add = node.querySelector('.pw-add');
  const undo = node.querySelector('.pw-undo');
  const output = node.querySelector('output');
  const caption = node.querySelector('.pw-controls span');
  const events = new AbortController();
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const clamp = u => Math.min(1,Math.max(0,u));
  const actions = [[.43,1],[1.34,1],[4.77,1],[8.21,-1],[8.65,-1],[9.11,-1]];
  let target, displayed, motion, jump, shake, drag, frame, playback, next;
  function listen(el, name, fn) { el.addEventListener(name,fn,{signal:events.signal}); }
  function seconds() { return performance.now() / 1000; }
  function tempo() { return playback != null || node.dataset.tempo === 'show' ? 1 : .52; }

  function announce() {
    const left = 8-target;
    const label = left ? left + (left === 1 ? ' glass' : ' glasses') + ' to go' : 'Goal reached';
    node.dataset.cups = target;
    output.textContent = (target/4).toFixed(2) + ' L · ' + label;
    caption.textContent = label;
    add.setAttribute('aria-disabled',String(target === 8));
    undo.setAttribute('aria-disabled',String(target === 0));
  }
  function release() {
    if (drag) {
      const id = drag.id;
      drag = null;
      if (canvas.hasPointerCapture(id)) canvas.releasePointerCapture(id);
    }
  }
  function stopReplay() {
    playback = null;
    node.removeAttribute('data-playing');
  }
  function settle(value) {
    cancelAnimationFrame(frame);
    frame = motion = shake = jump = null;
    stopReplay();
    release();
    target = displayed = value;
    node.style.removeProperty('transform');
    node.removeAttribute('data-fish');
    tank.draw(value/4);
    drawFishJump(fish,-1);
    announce();
  }

  function advance(now) {
    if (!motion) return;
    const t = (now-motion.start) / motion.speed;
    const ratio = clamp((t-motion.delay)/motion.duration);
    displayed = motion.from + (target-motion.from)*ratio;
    if (ratio >= 1 && target === 8 && motion.sign > 0 && !jump) {
      jump = {start:motion.start + (motion.delay+motion.duration+.18)*motion.speed, speed:motion.speed};
    }
  }
  function change(sign, now, demo) {
    advance(now);
    const value = Math.max(0,Math.min(8,target+sign));
    if (target === value) return;
    const continuing = motion?.sign === sign && displayed !== target;
    target = value;
    jump = null;
    announce();
    const delay = sign > 0 && !continuing ? .36 : 0;
    const duration = Math.abs(target-displayed) * (sign > 0 ? .69 : .48);
    motion = {sign,start:now,from:displayed,delay,duration,speed:tempo()};
    if (reduced.matches) settle(value);
    else schedule();
    if (!demo) onChange?.(value);
  }
  function manual(sign) {
    stopReplay();
    change(sign,seconds(),false);
  }
  function schedule() {
    if (frame == null) frame = requestAnimationFrame(render);
  }
  function render(ms) {
    const now = ms/1000;
    const clock = now - playback;
    if (playback != null) {
      while (next < actions.length && actions[next][0] <= clock) {
        const [when,sign] = actions[next++];
        change(sign,playback+when,true);
      }
      if (clock >= 10.78) { settle(5); return; }
    }
    frame = null;
    advance(now);
    let tilt = 0, offset = 0, pour = 0, impact = 0, drain = 0;
    if (motion) {
      const t = (now-motion.start) / motion.speed;
      const end = motion.delay+motion.duration;
      const strength = 1-clamp((t-end)/.35);
      if (motion.sign > 0) {
        pour = (motion.delay ? clamp(t/motion.delay) : 1) * (1-clamp((t-end)/.18));
        impact = clamp((t-motion.delay+.05)*10)*strength;
        tilt = -3.5*impact;
      } else {
        drain = clamp(t*8)*strength;
        tilt = 6*drain;
      }
      if (t > end) tilt += motion.sign * 3 * Math.sin((t-end)*8) * Math.exp(-(t-end)*2.5);
      if (t >= end+1.55) motion = null;
    }
    if (playback != null && clock>2.4 && clock<5.65) {
      const t = clock-2.4;
      tilt += 8*Math.cos(t*6.6) * Math.min(1,t*4,(3.25-t)*1.4);
      offset = -9*Math.sin((t-.28)*7.1)*clamp((t-.28)*6)*clamp((1.32-t)*3);
    }
    if (drag) {
      offset = drag.offset;
      tilt += drag.offset;
    } else if (shake) {
      const dt = (now-shake.start)/shake.speed;
      if (dt>1.8) shake = null;
      else {
        const drift = shake.offset * Math.exp(-dt*2.4);
        offset = drift*Math.cos(dt*8);
        tilt += drift*(Math.cos(dt*8)+Math.sin(dt*8)*1.3);
      }
    }
    if (offset || node.style.transform) node.style.transform = offset ? 'translateX('+offset+'%)' : '';
    const age = jump ? (now-jump.start)/jump.speed : -1;
    const splash = clamp(1-Math.abs(age-1.85)/.24);
    if (age >= 2.4) jump = null;
    node.toggleAttribute('data-fish',age>=0 && age<2.4);
    tank.draw(displayed / 4, {time:playback == null ? now : clock, tilt, pour, impact, drain, splash});
    drawFishJump(fish,age);
    if (motion || jump || shake || playback != null) schedule();
  }

  listen(add,'click',() => manual(1));
  listen(undo,'click',() => manual(-1));
  listen(node,'keydown',e => {
    if (e.key === 'Escape' && (drag || playback != null)) {
      e.preventDefault();
      settle(target);
    }
    if ((e.key === 'ArrowLeft' || e.key === 'ArrowRight') && !reduced.matches) {
      e.preventDefault();
      stopReplay();
      shake = {start:seconds(),offset:e.key === 'ArrowLeft' ? -8 : 8,speed:tempo()};
      schedule();
    }
  });
  listen(canvas,'pointerdown',e => {
    if (reduced.matches || !e.isPrimary || e.button !== 0 || drag) return;
    stopReplay();
    shake = null;
    drag = {id:e.pointerId, x:e.clientX, width:canvas.clientWidth, offset:0};
    canvas.setPointerCapture(e.pointerId);
    schedule();
  });
  listen(canvas,'pointermove',e => {
    if (drag?.id !== e.pointerId) return;
    drag.offset = Math.max(-9,Math.min(9,(e.clientX-drag.x)*100/drag.width));
    schedule();
  });
  function drop(e) {
    if (drag?.id !== e.pointerId) return;
    shake = {offset:drag.offset, start:seconds(), speed:tempo()};
    release();
    schedule();
  }
  for (const name of ['pointerup','pointercancel','lostpointercapture']) listen(canvas,name,drop);
  listen(reduced,'change',() => settle(target));
  settle(cups);
  return {
    replay() {
      if (onChange) return;
      settle(5);
      if (reduced.matches) return;
      node.setAttribute('data-playing','');
      playback = seconds();
      next = 0;
      schedule();
    },
    destroy() {
      events.abort();
      cancelAnimationFrame(frame);
      release();
      stopReplay();
      node.style.removeProperty('transform');
      tank.destroy();
    }
  };
}
/* @end */

function mountDemo(root, params) {
  const tools = root.querySelector('.pw-tools');
  const speed = tools.querySelector('[data-speed]');
  const play = tools.querySelector('[data-replay]');
  tools.hidden = params.has('embed');
  const node = root.querySelector('.pw-card');
  const demo = mountWaterTracker(node);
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
  html: "<main class=\"pw-demo\">\n    <!-- @part water-tracker -->\n    <section class=\"pw-card\" lang=\"en\" aria-label=\"Water tracker\">\n      <!-- @part pixel-tank -->\n      <canvas class=\"pw-tank\" aria-hidden=\"true\"></canvas>\n      <!-- @end -->\n      <div class=\"pw-controls\">\n        <div><strong>Today</strong><span>3 glasses to go</span></div>\n        <button class=\"pw-undo\" type=\"button\" aria-label=\"Undo 250 ml\">\n          <svg viewBox=\"0 0 24 24\" aria-hidden=\"true\">\n            <path d=\"m9 4-5 5 5 5M5 9h9a5.5 5.5 0 0 1 0 11H9\"/>\n          </svg>\n        </button>\n        <button class=\"pw-add\" type=\"button\" aria-label=\"Add 250 ml\">\n          <svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M12 3v18M3 12h18\"/></svg>\n          250 ml\n        </button>\n      </div>\n      <output aria-live=\"polite\"></output>\n      <!-- @part fish-jump -->\n      <canvas class=\"pw-fish\" width=\"90\" height=\"100\" aria-hidden=\"true\"></canvas>\n      <!-- @end -->\n    </section>\n    <!-- @end -->\n  </main>\n  <footer class=\"pw-tools\">\n    <button type=\"button\" data-speed>实用节奏</button>\n    <button type=\"button\" data-replay>原片回放</button>\n  </footer>",
  css: "/* @part pixel-tank */\n.pw-tank { display: block; width: 100%; aspect-ratio: 9/10 }\n/* @end */\n/* @part fish-jump */\n.pw-fish { display: block; width: 100%; aspect-ratio: 9/10; pointer-events: none; image-rendering: pixelated }\n/* @end */\n/* @part water-tracker */\n.pw-card {\n  position: relative;\n  isolation: isolate;\n  container-type: inline-size;\n  width: var(--pw-width, min(100%,480px));\n  border-radius: 10% / 9%;\n  overflow: hidden;\n  background: #f4d640;\n  color: #0a1c50;\n  font-family: \"Segoe UI\",system-ui,sans-serif;\n  box-shadow: 0 1px 3px #452a0520, 0 14px 18px -13px #472d0b56, 0 32px 46px -25px #482f0454;\n  user-select: none;\n  -webkit-tap-highlight-color: transparent;\n}\n.pw-card::after { content: \"\"; position: absolute; inset: 0; border-radius: inherit; box-shadow: inset 0 1px #fff8; pointer-events: none }\n.pw-card .pw-fish { position: absolute; inset: 0 }\n.pw-card .pw-tank { touch-action: pan-y; cursor: grab }\n.pw-card .pw-tank:active { cursor: grabbing }\n.pw-card output { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%) }\n.pw-controls {\n  display: flex;\n  align-items: center;\n  position: absolute;\n  top: 7.1%;\n  left: 7%;\n  right: 6.2%;\n  gap: 2.4cqw;\n  letter-spacing: -.026em;\n}\n.pw-controls strong { display: block; font-size: 6.18cqw; font-weight: 900; letter-spacing: -.052em; line-height: 1.12 }\n.pw-controls div { margin-right: auto }\n.pw-controls span { display: block; color: #504327; margin-top: 1.3cqw; font: 700 3.82cqw/1.2 \"Segoe UI\",system-ui,sans-serif }\n.pw-controls button {\n  display: flex;\n  align-items: center;\n  justify-content: center;\n  gap: 2.1cqw;\n  padding: 0;\n  height: 13.4cqw;\n  width: 37.9cqw;\n  cursor: pointer;\n  color: white;\n  background: #0a1c50;\n  border-radius: 99px;\n  border: 0;\n  font: 850 5.1cqw/1 \"Segoe UI\",system-ui,sans-serif;\n  box-shadow: 0 1.6cqw 2.6cqw -1.1cqw #10194077;\n  touch-action: manipulation;\n  transition: transform .15s ease-out;\n}\n.pw-controls .pw-undo { color: inherit; width: 13.4cqw; background: #e5bf1c; box-shadow: none }\n.pw-controls svg { width: 4.7cqw; fill: none; stroke: currentColor; stroke-width: 3; stroke-linecap: round; stroke-linejoin: round }\n.pw-controls button[aria-disabled=true] { cursor: default }\n.pw-controls button:focus-visible { outline: 2px solid #152051; outline-offset: 3px }\n.pw-controls button:active:not([aria-disabled=true]) { transform: scale(.94) }\n@media (prefers-reduced-motion: reduce) {\n  .pw-controls button { transition: none }\n  .pw-controls button:active:not([aria-disabled=true]) { transform: none }\n  .pw-card .pw-tank { cursor: auto }\n}\n/* @end */\n\nbody { margin: 0; background: #f0ecda }\n.pw-demo { min-height: 100cqh; display: grid; place-items: center; overflow: hidden; background: #f0ecda }\n.pw-demo:has(+ .pw-tools:not([hidden])) { min-height: calc(100cqh - 56px) }\n.pw-tools:not([hidden]) { display: flex; height: 56px; gap: 10px; justify-content: center; align-items: start; background: #f0ecda }\n.pw-tools button {\n  padding: 9px 16px; border: 1px solid #0002; border-radius: 24px; font: 14px/1.25 system-ui,sans-serif;\n  background: #fff9; color: #191919; cursor: pointer;\n}\n.pw-tools button:is(:hover,[aria-pressed=true]) { background: #15203b; color: white }\n.pw-demo { grid-template-columns: 100%; --pw-width: min(80.4cqh,80.4cqw,650px) }\n.pw-demo:has(+ .pw-tools:not([hidden])) { --pw-width: min(88cqw, calc(81cqh - 52px), 560px) }\n@container (width < 500px) {\n  .pw-demo { --pw-width: min(90cqw,83cqh) }\n}\n@container (width < 310px) {\n  .pw-controls { left: 5.8%; right: 5%; gap: 2cqw }\n  .pw-controls button { height: 16cqw }\n  .pw-controls .pw-undo { width: 16cqw }\n  .pw-controls span { font-size: 4.25cqw }\n}\n"
};
})();
