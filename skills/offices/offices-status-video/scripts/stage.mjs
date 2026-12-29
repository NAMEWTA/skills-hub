import fs from 'node:fs';
import path from 'node:path';
import {createRequire} from 'node:module';
import {tick} from './story.mjs';

const stage = fs.readFileSync(new URL('../assets/stage.html',import.meta.url),'utf8');

function chromium() {
  const local = createRequire(path.resolve('video-runner.cjs'));
  for (const name of ['playwright','playwright-core']) {
    try { return local(name).chromium; } catch (e) { if (e.code !== 'MODULE_NOT_FOUND') throw e; }
  }
  throw Error('在当前工具目录准备 playwright 或 playwright-core，并通过 CHROME_PATH 指向本地浏览器。');
}

// 构图只接受文本或本地图片。动画逐帧定位，与录屏速度无关。
async function compose({scene,mode,title,index,total,caption,image}) {
  const get = selector => document.querySelector(selector);
  document.body.dataset.mode = mode;
  get('header strong').textContent = mode;
  get('header span').textContent = scene.章节 || title;
  get('header small').textContent = String(index+1).padStart(2,'0') + ' / ' + String(total).padStart(2,'0');
  get('h1').textContent = scene.title;
  get('p').textContent = scene.要点;
  get('footer span').textContent = caption;
  get('footer').style.setProperty('--progress', (index+1)*100/total + '%');
  const figure = get('figure');
  figure.replaceChildren();
  const append = (parent,tag,text,group) => {
    const el = document.createElement(tag);
    el.textContent = text;
    el.className = group;
    parent.append(el);
    return el;
  };
  if (image) {
    const img = new Image();
    img.src = image;
    await img.decode();
    figure.append(img);
    if (scene.pin) {
      await document.fonts.ready;
      const scale = Math.min(figure.clientWidth/img.naturalWidth,figure.clientHeight/img.naturalHeight);
      const ring = append(figure,'span','','ring');
      ring.style.left = 50+(scene.pin[0]-50)*scale*img.naturalWidth/figure.clientWidth+'%';
      ring.style.top = 50+(scene.pin[1]-50)*scale*img.naturalHeight/figure.clientHeight+'%';
    }
  } else if (scene.代码) {
    const pre = append(figure,'pre','','');
    scene.代码.split('\n').forEach((line,i)=>append(pre,'div',line || ' ',i+1===scene.focus?'active':''));
  } else {
    scene.nodes.forEach((text,i)=>{
      if (i) append(figure,'span','→','arrow');
      append(figure,'div',text,i+1===scene.focus?'node active':'node');
    });
  }
  await document.fonts.ready;
  // 有些系统把缺字方框归到普通字体，平台字体名本身不足以检出。
  const ctx = document.createElement('canvas').getContext('2d');
  ctx.canvas.width = ctx.canvas.height = 64;
  const seen = new Map();
  function glyph(text) {
    ctx.clearRect(0,0,64,64);
    ctx.fillText(text,2,48);
    return ctx.canvas.toDataURL();
  }
  const units = new Intl.Segmenter('zh',{granularity:'grapheme'});
  for (const el of document.querySelectorAll('h1, p, header, footer span, .node, pre div')) {
    const style = getComputedStyle(el);
    ctx.font = style.fontWeight+' 40px '+style.fontFamily;
    if (!seen.has(ctx.font)) seen.set(ctx.font,{missing:new Set([glyph('\u0378'),glyph('\u{10ffff}')]),ok:new Set()});
    const {missing,ok} = seen.get(ctx.font);
    for (const {segment} of units.segment(el.textContent)) {
      if (ok.has(segment) || /^[\x00-\x7f\s]+$/.test(segment)) continue;
      if (/[\p{Cn}\p{Cs}\uFFFD]/u.test(segment) || missing.has(glyph(segment)))
        throw Error('第 '+(index+1)+' 幕字体缺字 U+'+segment.codePointAt(0).toString(16).toUpperCase());
      ok.add(segment);
    }
  }
  for (const sel of ['article','header','figure','.ring','footer','h1','p','pre','.node','footer span']) {
    for (const el of document.querySelectorAll(sel)) {
      const r = el.getBoundingClientRect();
      const a = el.parentElement.getBoundingClientRect();
      if (el.scrollWidth > el.clientWidth+1 || el.scrollHeight > el.clientHeight+1 ||
          r.left < a.left-1 || r.right > a.right+1 || r.top < a.top-1 || r.bottom > a.bottom+1 ||
          (sel==='figure' && r.height < 180) || (sel==='footer span' && r.height > 145))
        throw Error('第 '+(index+1)+' 幕内容越界或过密，请拆幕或重排 '+sel+' '+[el.scrollWidth,el.clientWidth,el.scrollHeight,el.clientHeight,r.x,r.y,r.right,r.bottom].join(','));
    }
  }
}

export async function withStage(story,run) {
  const driver = chromium();
  const options = process.env.CHROME_PATH ? {executablePath:process.env.CHROME_PATH} :
    fs.existsSync(driver.executablePath()) ? {} : {channel:'chrome'};
  const browser = await driver.launch({...options,headless:true});
  try {
    const page = await browser.newPage({viewport:{width:story.width,height:story.height},offline:true});
    await page.setContent(stage);
    const cdp = await page.context().newCDPSession(page);
    await cdp.send('DOM.enable');
    await cdp.send('CSS.enable');
    const {root} = await cdp.send('DOM.getDocument');
    const capture = () => page.screenshot({type:'jpeg',quality:96});
    for (const [index,scene] of story.scenes.entries()) {
      let image;
      if (scene.image) {
        const type = path.extname(scene.image).slice(1).toLowerCase().replace(/^jpg$/,'jpeg').replace(/^svg$/,'svg+xml');
        image = 'data:image/'+type+';base64,' + fs.readFileSync(scene.image).toString('base64');
      }
      for (const cue of scene.cues) {
        await page.evaluate(compose,{scene,mode:story.用途,title:story.title,index,
          total:story.scenes.length,caption:cue.text,image});
        const {nodeIds} = await cdp.send('DOM.querySelectorAll',{nodeId:root.nodeId,
          selector:'h1, p, header span, footer span, .node, pre div'});
        for (const nodeId of nodeIds) {
          const {fonts} = await cdp.send('CSS.getPlatformFontsForNode',{nodeId});
          if (fonts.some(f=>/LastResort|Tofu|NotDef/i.test(f.familyName)))
            throw Error('第 '+(index+1)+' 幕字体缺字，请更换本地字体或文字。');
        }
        const transition = cue.offset ? 0 : scene.transition;
        async function* intro() {
          for (let t=0;t<transition;t+=tick) {
            await page.evaluate(progress=>{
              const el = document.querySelector('main');
              el.style.opacity = String(progress);
              el.querySelector('figure').style.transform = 'translateY('+(1-progress)**2*56+'px)';
            },t/transition);
            yield await capture();
          }
          await page.evaluate(()=>{
            document.querySelector('main').style.opacity = '1';
            document.querySelector('figure').style.transform = '';
          });
        }
        await run({index,scene,cue,transition,intro,capture});
      }
    }
  } finally {
    await browser.close();
  }
}
