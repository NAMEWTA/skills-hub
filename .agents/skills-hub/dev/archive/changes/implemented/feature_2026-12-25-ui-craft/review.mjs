// 从 Change 目录运行。只读浏览现有组件，只访问 file: 页面。
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const { chromium } = createRequire(import.meta.url)('playwright');
const browser = await chromium.launch({headless:true, executablePath:process.env.CHROME_PATH || undefined,
  args:['--disable-background-networking','--no-first-run']});
const p = await browser.newPage({viewport:{width:1366,height:850}, hasTouch:true, locale:'zh-CN'});
const problems=[];
p.on('pageerror',err=>problems.push(err.message));
await p.route(/^https?:/, route=>{problems.push(route.request().url());return route.abort();});
p.setDefaultTimeout(4000);
const jump = path=>p.goto(new URL(path,import.meta.url).href);
const click = s=>p.locator(s).click();
const key = k=>p.keyboard.press(k);
const value = s=>p.inputValue(s);
const text = s=>p.textContent(s);
const focus = s=>p.locator(s).evaluate(n=>n===document.activeElement);
const size = (width,height=800)=>p.setViewportSize({width,height});
const sleep = n=>p.waitForTimeout(n);
const noOverflow = async name=>{
  const gap = await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
  assert.ok(gap<=1,name+' 溢出 '+gap);
};
try {
  console.log('Chrome',browser.version());
  await jump('prototype/index.html');
  assert.equal(await text('#clock'),'16:40');
  assert.equal(await text('#metres'),'2.14');
  await click('#location');
  await key('Escape');
  assert(await focus('#location'));
  await click('#location');
  await click('#options button:nth-child(2)');
  assert.equal(await text('#station'),'松岬渔港');
  await click('#prev');await click('#prev');
  assert(await p.isDisabled('#prev'));
  await click('#day');await click('#options button:nth-child(3)');
  await click('#location');await click('#options button:first-child');
  await p.focus('#time');
  for (const [k,t] of [['Home',0],['PageUp',60],['ArrowLeft',55],['End',1435]]) {
    await key(k);assert.equal(await value('#time'),String(t));
  }
  const rect=await p.locator('#time').boundingBox();
  const at = ratio=>[rect.x+rect.width*ratio,rect.y+rect.height*.5];
  await p.mouse.move(...at(.25));await p.mouse.down();await p.mouse.move(...at(.8));
  await key('Escape');await p.mouse.up();
  assert.equal(await value('#time'),'1435');
  await p.mouse.move(...at(.25));await p.mouse.down();await p.mouse.move(...at(.5));await p.mouse.up();
  assert.equal(await value('#time'),'720');
  await p.touchscreen.tap(...at(.75));assert.equal(await value('#time'),'1080');
  const cdp=await p.context().newCDPSession(p);
  const [x,y]=at(.25);
  await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});
  await cdp.send('Input.dispatchTouchEvent',{type:'touchCancel',touchPoints:[]});
  assert.equal(await value('#time'),'1080');
  await click('.turn:nth-child(2)');
  assert.equal(await text('#clock'),'06:30');
  await click('#theme');await click('#theme');await click('#theme');
  await p.emulateMedia({reducedMotion:'reduce'});
  await sleep(180);
  assert.equal(await p.getAttribute('#theme','aria-checked'),'true');
  assert.equal(await p.evaluate(()=>document.getAnimations().length),0);
  await click('#inspect');
  const snapshot = ()=>p.evaluate(()=>['#station','#clock','#metres','#day'].map(s=>document.querySelector(s).textContent));
  const before=await snapshot();
  const measure = async () => {
    await sleep(200);
    return p.evaluate(()=>['.panorama','.daylight','#clock','.plot','#add'].map(s=>{
      const {x,y,width,height}=document.querySelector(s).getBoundingClientRect();
      return [x,y,width,height].map(Math.round);
    }));
  };
  console.log('推荐',JSON.stringify(await measure()));
  await click('[value=boxes]');assert.deepEqual(await snapshot(),before);
  console.log('分块',JSON.stringify(await measure()));
  await click('#compare');await key('ArrowRight');
  assert.equal(await value('.split input'),'51');await key('Escape');assert(await focus('#compare'));
  await click('[value=scene]');await click('#axes');await click('#axes');
  await click('#fail');await click('#inspect');
  await p.emulateMedia({reducedMotion:'no-preference'});
  await click('#add');
  assert(await focus('#memo'));
  await click('#save');assert(await focus('#memo'));
  const note='白鹭从浅滩起飞。'+ 'LongObservation'.repeat(11);
  await p.fill('#memo',note);
  const anchor=()=>p.locator('#save').boundingBox();
  const idle=await anchor();
  await p.locator('#save').dblclick({delay:30});
  assert.deepEqual(await anchor(),idle);
  await p.waitForFunction(()=>document.querySelector('#save span').textContent==='重试');
  assert.deepEqual(await anchor(),idle);
  assert.equal(await value('#memo'),note);
  assert.equal(await text('#count'),'2');
  await click('#save');
  await p.waitForURL(/#log$/);
  await p.locator('.row-edit[data-id="3"]').waitFor();
  assert.equal(await text('#count'),'3');
  assert((await text('#notes')).includes(note));
  await click('[data-id="3"]');await p.fill('#memo','雨停了');await click('#save');await key('Escape');
  await sleep(750);assert((await text('#notes')).includes(note));
  await click('[data-id="3"]');await p.fill('#memo','雨停了');await click('#save');
  await p.locator('#editor').waitFor({state:'hidden'});
  assert((await text('#notes')).includes('雨停了'));
  await click('[data-id="3"]');await click('#remove');assert.equal(await text('#count'),'2');
  await click('#undo');assert.equal(await text('#count'),'3');
  assert(await focus('[data-id="3"]'));
  await p.fill('#query','找不到');assert(await p.isVisible('#empty'));
  await click('#clear');await p.selectOption('#stationFilter','1');assert.equal(await p.locator('.rows button.row-edit').count(),1);
  await p.selectOption('#stationFilter','');await click('#sort');
  await click('li:first-child .row-open');await p.waitForURL(/#sea$/);
  await p.waitForFunction(()=>document.querySelector('#station').textContent==='松岬渔港');
  await click('#inspect');await click('#reset');await p.waitForLoadState('load');
  await p.waitForFunction(()=>document.querySelector('#count').textContent==='2');
  console.log('时间、触控、取消、键盘、重试、编辑、撤销、回看、重置通过，保存按钮',idle);
  for (const width of [320,375,390,430,720,820,1024,1366,1920]) {
    await size(width);await sleep(55);
    await noOverflow('观潮台 '+width);
    await click('#inspect');
    await click('[value=boxes]');await noOverflow('等权分块 '+width);
    await click('[value=scene]');await click('#inspect');
    await click('#nav a:last-of-type');await p.waitForSelector('#log');await noOverflow('观测簿 '+width);
    await click('#nav a:first-child');await p.waitForSelector('#sea');
  }
  await size(320);
  await p.evaluate(()=>document.documentElement.style.fontSize='200%');
  await noOverflow('放大根字号');
  await click('#add');await noOverflow('记笔记');await key('Escape');
  await p.evaluate(()=>document.documentElement.style.removeProperty('font-size'));
  await p.emulateMedia({forcedColors:'active'});
  await p.focus('#time');await key('End');assert.equal(await value('#time'),'1435');
  await p.emulateMedia({forcedColors:'none'});
  console.log('双版式、两页宽度检查、根字号与强制颜色冒烟通过');
  for (const dpr of [1,1.25,2]) {
    const second = await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:dpr});
    try {
      await second.goto(new URL('prototype/index.html',import.meta.url).href);
      await second.locator('#time').press('Home');
      await second.waitForTimeout(200);
      assert.equal(await second.textContent('#clock'),'00:00');
      assert(await second.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth));
      await second.evaluate(()=>setTime(595,false));
      await second.locator('#time').press('ArrowRight');
      assert.equal(await second.textContent('#clock'),'10:00');
      const marker=await second.evaluate(()=>{
        const control=document.querySelector('#time');
        const {left,width}=control.getBoundingClientRect();
        const dot=document.querySelector('#needle i').getBoundingClientRect();
        const x=dot.left+dot.width/2,y=dot.top+dot.height/2;
        const ring=getComputedStyle(control.closest('.plot')).outlineWidth;
        return {offset:x-(left+width*600/1440),hit:document.elementFromPoint(x,y)===control,ring};
      });
      console.log('指针',dpr,marker);
      assert(marker.hit && Math.abs(marker.offset)<=1 && parseFloat(marker.ring)>0);
      console.log('DPR',dpr,'字形与场景位图宽',await second.evaluate(()=>[...document.querySelectorAll('#view,#theme canvas')].map(c=>c.width)));
    }finally{await second.close();}
  }
  for (const reducedMotion of ['no-preference','reduce']) {
    await size(1366);
    await p.emulateMedia({reducedMotion});
    await jump('prototype/index.html');
    await click('#inspect');await click('#fail');await click('#inspect');
    await p.locator('#time').press('ArrowLeft');
    const selected=await value('#time');
    await click('#add');await p.fill('#memo','礁石后有六只鹭鸶');
    await click('#save');
    await p.waitForFunction(()=>document.querySelector('#save span').textContent==='重试');
    assert.equal(await value('#memo'),'礁石后有六只鹭鸶');
    await click('#save');await p.waitForURL(/#log$/);
    assert.equal(await text('#count'),'3');
    assert.equal(await value('#time'),selected);
    console.log(reducedMotion,'重试后选择和条数',selected,await text('#count'));
  }
  // 在合成背景取样。暂时隐藏文字，保留原占位与遮罩，仅作本例的对比观察。
  await jump('prototype/index.html');
  await p.evaluate(()=>{document.querySelector('.identity').style.visibility='hidden';});
  for (const width of [320,390,720,820,1366,1920]){
    await size(width);await sleep(75);
    let lowest=Infinity, sample;
    for(const time of [0,350,370,375,400,720,1000,1095,1100,1160]) {
      await p.evaluate(t=>setTime(t,false),time);
      await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
      const bb=await p.locator('.panorama').boundingBox();
      const buf=await p.screenshot({clip:{x:0,y:Math.ceil(bb.y),width:Math.ceil(bb.width*.54),height:Math.round(bb.height*.55)}});
      const values=await p.evaluate(async bytes=>{
        const img=new Image();
        img.src='data:image/png;base64,'+bytes;
        await img.decode();
        const canvas=document.createElement('canvas');
        canvas.width=img.width;canvas.height=img.height;
        const ctx=canvas.getContext('2d');
        ctx.drawImage(img,0,0);
        const rgb=ctx.getImageData(0,0,canvas.width,canvas.height).data;
        const top=document.querySelector('.panorama').getBoundingClientRect().top;
        function lum(input){
          const [r,g,b]=Array.from(input).map(v=>+v/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4);
          return .2126*r+.7152*g+.0722*b+.05;
        }
        return [...document.querySelectorAll('#region,#station,.daylight span')].map(el=>{
          const {x,y,width,height}=el.getBoundingClientRect(),fg=lum(getComputedStyle(el).color.match(/\d+/g));
          if(x+width>canvas.width || y-top+height>canvas.height)throw new Error('采样范围不足');
          let min=Infinity;
          for(let i=Math.floor(x);i<x+width;i+=2)for(let j=Math.floor(y-top);j<y+height-top;j+=2){
            const off=(j*canvas.width+i)*4,v=lum(rgb.slice(off,off+3));
            min=Math.min(min,Math.max(fg/v,v/fg));
          }
          return min;
        });
      },buf.toString('base64'));
      if (Math.min(...values)<lowest) {
        lowest=Math.min(...values);
        sample=[time,['#region','#station','.daylight span'][values.indexOf(lowest)]];
      }
    }
    console.log(width,'文字背景抽样最低对比',lowest.toFixed(2),sample);
    assert(lowest>=4.5);
  }
  await jump('lab/index.html');
  await noOverflow('选型页 320');
  await size(1240);
  for(const [query,part] of [['保存 重试','submit-ring'],['第11格 点赞',null],['第03格 点赞','like-burst'],['减少动效',null],['拖动 时间','arc-slider']]){
    await p.fill('#q',query);
    if (part) assert.equal(await value('select'),part);
    else assert(await p.isHidden('article'));
  }
  await click('#all');
  const ids=await p.locator('#list button').evaluateAll(nodes=>nodes.map(n=>n.dataset.id));
  assert(ids.length>0);
  for(const id of ids){
    await click('#list [data-id="'+id+'"]');
    const frame = p.frameLocator('iframe');
    await p.waitForFunction(id=>document.querySelector('iframe').src.includes('/'+id+'/'),id);
    const until=Date.now()+3000;
    while(!p.frames().some(f=>f.url().includes('/'+id+'/')) && Date.now()<until)await sleep(45);
    assert(p.frames().some(f=>f.url().includes('/'+id+'/')),id);
    await frame.locator('body').waitFor({state:'attached'});
    assert(await frame.locator('body').evaluate(body=>[body,...body.children].some(n=>n.offsetHeight>1&&n.offsetWidth>1)),id);
  }
  assert.deepEqual(problems,[]);
  console.log(ids.length,'个预览已加载，无未捕获脚本异常或 HTTP 请求');
}finally{ await browser.close(); }
