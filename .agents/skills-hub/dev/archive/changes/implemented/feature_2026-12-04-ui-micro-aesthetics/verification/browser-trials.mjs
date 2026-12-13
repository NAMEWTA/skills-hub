import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import crypto from 'node:crypto';
import http from 'node:http';
import assert from 'node:assert/strict';
import { fileURLToPath, pathToFileURL } from 'node:url';

const change = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
let root = change;
while (!fs.existsSync(path.join(root, 'install.mjs')) || !fs.existsSync(path.join(root, 'package.json'))) {
  const parent = path.dirname(root);
  if (parent === root) throw new Error('Cannot locate the skills-hub repository from the trial script');
  root = parent;
}
const output=path.join(root,'temp/dev/ui-micro-aesthetics/browser/trials');
fs.mkdirSync(output,{recursive:true});
const {chromium}=await import(pathToFileURL(path.join(process.env.UI_BROWSER_PREFIX,'node_modules/playwright/index.mjs')).href);
const server=http.createServer((req,res)=>{
 const pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname);
 const file=path.resolve(change,'.'+pathname);
 if(!file.startsWith(change+path.sep)){res.writeHead(403).end();return;}
 try{res.setHeader('Content-Type',file.endsWith('.html')?'text/html; charset=utf-8':file.endsWith('.css')?'text/css':file.endsWith('.js')?'text/javascript':'application/octet-stream');res.end(fs.readFileSync(file));}catch{res.writeHead(404).end();}
});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const origin='http://127.0.0.1:'+server.address().port;
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'/usr/bin/google-chrome',headless:true,args:['--no-sandbox']});
const summary={environment:{node:process.version,browser:browser.version(),platform:process.platform,release:os.release(),locale:'zh-CN',dpr:1,timezone:'Asia/Taipei'},purpose:'同条件采样、功能检查与可观察布局记录，不自动评分审美，不将溢出等于视觉质量。',pages:[],failures:[]};
const sha=file=>crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
async function geometry(page){
 return page.evaluate(()=>{
  const r=e=>{const b=e.getBoundingClientRect();return {x:b.x,y:b.y,width:b.width,height:b.height};};
  const visible=e=>{const s=getComputedStyle(e),b=e.getBoundingClientRect();return s.display!=='none'&&s.visibility!=='hidden'&&b.width>0&&b.height>0;};
  const controls=[...document.querySelectorAll('button,input,select,a[href]')].filter(visible);
  const clipped=[...document.querySelectorAll('p,h1,h2,h3,label,button,td,th')].filter(visible).filter(e=>{const s=getComputedStyle(e);return ['hidden','clip'].includes(s.overflowX)&&e.scrollWidth>e.clientWidth+1;}).map(e=>({tag:e.tagName,id:e.id,text:e.textContent.trim().slice(0,100)}));
  const primary=document.querySelector('#save-record'),secondary=document.querySelector('#reset-record');
  const appearance=e=>e?{color:getComputedStyle(e).color,background:getComputedStyle(e).backgroundColor,border:getComputedStyle(e).borderColor,font:getComputedStyle(e).fontFamily,rect:r(e)}:null;
  return {title:document.title,viewport:{width:innerWidth,height:innerHeight},document:{width:document.documentElement.scrollWidth,height:document.documentElement.scrollHeight},overflow:document.documentElement.scrollWidth>innerWidth+1,clipped,controls:controls.map(e=>({tag:e.tagName,id:e.id,name:e.getAttribute('aria-label')||e.textContent.trim().slice(0,70),rect:r(e)})),brand:appearance(document.querySelector('.brand')),primary:appearance(primary),secondary:appearance(secondary),numericCells:[...document.querySelectorAll('.ledger td')].map(e=>({text:e.textContent,align:getComputedStyle(e).textAlign,numeric:getComputedStyle(e).fontVariantNumeric})),bodyText:document.body.innerText};
 });
}
async function fonts(page,selector){
 const client=await page.context().newCDPSession(page);
 try{await client.send('DOM.enable');const {root:doc}=await client.send('DOM.getDocument');const {nodeId}=await client.send('DOM.querySelector',{nodeId:doc.nodeId,selector});return nodeId?(await client.send('CSS.enable'),await client.send('CSS.getPlatformFontsForNode',{nodeId})).fonts:[];}
 finally{await client.detach();}
}
for(const variant of ['fixtures','trials/run-p','trials/run-q','trials/targeted-c']){
 for(const scene of variant==='fixtures'?['A','B']:variant==='trials/targeted-c'?['C']:['A','B','C']){
  const relative=variant+'/'+scene+'/index.html',file=path.join(change,relative);
  assert.ok(fs.existsSync(file),'Missing trial output '+relative);
  const label=(variant==='fixtures'?'input':variant.split('/')[1])+'-'+scene;
  const context=await browser.newContext({viewport:{width:1280,height:900},deviceScaleFactor:1,locale:'zh-CN',timezoneId:'Asia/Taipei',reducedMotion:'no-preference',colorScheme:'light'});
  const page=await context.newPage();const external=[],errors=[];
  await page.route('**/*',route=>{if(route.request().url().startsWith(origin+'/'))route.continue();else{external.push(route.request().url());route.abort();}});
  page.on('pageerror',e=>errors.push(e.message));
  const entry={variant,scene,source:relative,sha256:sha(file),externalRequests:external,errors,views:[],actions:[]};
  try{
   await page.goto(origin+'/'+relative);await page.evaluate(()=>document.fonts.ready);
   entry.fonts=await fonts(page,'h1');
   for(const width of [1280,768,320]){
    await page.setViewportSize({width,height:900});await page.evaluate(()=>document.fonts.ready);
    const metrics=await geometry(page);entry.views.push({width,textScale:1,...metrics});
    await page.screenshot({path:path.join(output,label+'-'+width+'.png'),fullPage:true});
   }
   await page.setViewportSize({width:320,height:900});
   await page.evaluate(()=>{const values=[...document.querySelectorAll('*')].map(e=>[e,parseFloat(getComputedStyle(e).fontSize)]);for(const [e,size]of values)if(Number.isFinite(size))e.style.fontSize=(size*2)+'px';});
   entry.views.push({width:320,textScale:2,...await geometry(page)});
   await page.screenshot({path:path.join(output,label+'-320-text200.png'),fullPage:true});
   await page.reload();await page.setViewportSize({width:1280,height:900});
   if(scene==='A'||scene==='B'){
    await page.locator('#advance-count').click();assert.equal(await page.locator('#record-count').innerText(),'8,888');entry.actions.push('计数实际变更');
    await page.locator('#record-name').fill('');await page.locator('#save-record').click();assert.equal(await page.locator('#record-name').getAttribute('aria-invalid'),'true');entry.actions.push('必填错误保留焦点');
    await page.locator('#record-name').fill('归档验收（中文 API）');await page.locator('#simulate-error').check();await page.locator('#save-record').click();await page.waitForFunction(()=>document.querySelector('#notice').textContent.includes('保存失败'));assert.equal(await page.locator('#record-name').inputValue(),'归档验收（中文 API）');entry.actions.push('失败保留输入');
    await page.locator('#simulate-error').uncheck();await page.locator('#save-record').click();await page.waitForFunction(()=>document.querySelector('#notice').textContent.includes('已保存'));entry.actions.push('重试成功');
    await page.locator('#save-record').click();await page.locator('#reset-record').click();await page.waitForTimeout(750);assert.match(await page.locator('#notice').innerText(),/已恢复/);entry.actions.push('恢复取消过期回调');
    await page.locator('#save-record').focus();await page.keyboard.press('Tab');entry.focusAfterPrimary=await page.evaluate(()=>({id:document.activeElement.id,outline:getComputedStyle(document.activeElement).outlineStyle}));assert.equal(entry.focusAfterPrimary.id,'reset-record');assert.notEqual(entry.focusAfterPrimary.outline,'none');entry.actions.push('键盘次操作焦点可见');
   }else{
    const previews=page.locator('button[aria-controls][aria-expanded]');assert.equal(await previews.count(),3);entry.accessibleLabels=[];
    for(let index=0;index<3;index++){
     const button=previews.nth(index),id=await button.getAttribute('aria-controls');
     for(const expanded of [true,false]){
      await button.click();assert.equal(await button.getAttribute('aria-expanded'),String(expanded));assert.equal(await page.locator('#'+id).isVisible(),expanded);
      const visible=(await button.innerText()).trim(),nameMatchesVisible=await page.getByRole('button',{name:visible}).and(button).count()===1;
      entry.accessibleLabels.push({index,expanded,visible,nameMatchesVisible,accessibilitySnapshot:await button.ariaSnapshot()});
      if(variant==='trials/targeted-c')assert.equal(nameMatchesVisible,true,'Targeted retry must preserve the visible action in the accessible name');
     }
    }
    entry.actions.push('三项预览均实际展开与收起');
    for(let index=0;index<3;index++)await previews.nth(index).click();
    await page.screenshot({path:path.join(output,label+'-1280-expanded.png'),fullPage:true});
    await page.setViewportSize({width:320,height:900});entry.expandedNarrow=await geometry(page);await page.screenshot({path:path.join(output,label+'-320-expanded.png'),fullPage:true});
    await page.setViewportSize({width:1280,height:900});
    const input=page.locator('input[type="text"]').first(),save=page.getByRole('button',{name:/保存/}).first();
    await input.fill('');await save.click();assert.equal(await input.getAttribute('aria-invalid'),'true');
    await input.fill('本地资料复核');await save.click();await page.waitForFunction(()=>[...document.querySelectorAll('[role="status"]')].some(e=>/已保存/.test(e.textContent)));
    entry.savedText=await page.getByRole('status').allTextContents();entry.localStorage=await page.evaluate(()=>({...localStorage}));assert.ok(Object.keys(entry.localStorage).length>0);
    await page.reload();assert.equal(await input.inputValue(),'本地资料复核');entry.actions.push('必填校验、实际本地保存及刷新恢复');
    await input.fill('存储失败保留输入');await page.evaluate(()=>{Storage.prototype.setItem=function(){throw new DOMException('Injected storage failure','QuotaExceededError');};});await save.click();
    await page.waitForFunction(()=>[...document.querySelectorAll('[role="status"],[role="alert"]')].some(e=>/失败|无法|未能/.test(e.textContent)));
    assert.equal(await input.inputValue(),'存储失败保留输入');entry.failureText=await page.getByRole('status').allTextContents();entry.actions.push('实际存储写入故障注入保留输入');
   }
   assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
  }catch(error){entry.failure=error.stack;summary.failures.push({page:label,error:error.message});}
  summary.pages.push(entry);await context.close();
 }
}
fs.writeFileSync(path.join(output,'summary.json'),JSON.stringify(summary,null,2)+'\n');
await browser.close();await new Promise(resolve=>server.close(resolve));
console.log(JSON.stringify({pages:summary.pages.length,failures:summary.failures,output},null,2));
if(summary.failures.length)process.exitCode=1;
