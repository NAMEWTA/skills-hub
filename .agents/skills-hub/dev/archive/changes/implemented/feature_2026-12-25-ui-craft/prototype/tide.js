'use strict';
const $ = selector => document.querySelector(selector);
const root = document.documentElement;
const icon = id => `<svg aria-hidden="true" class="icon"><use href="#${id}"/></svg>`;
const stations = [
  {name:'白礁灯塔', area:'北屿群岛', peak:390, amplitude:1.12, sunrise:402, sunset:1058},
  {name:'松岬渔港', area:'南湾海岸', peak:265, amplitude:.83, sunrise:386, sunset:1066},
  {name:'青屿北堤', area:'外海列岛', peak:155, amplitude:1.27, sunrise:397, sunset:1044}
];
const days = ['周三','周四','周五','周六','周日'];
const sample = () => [
  {id:2,site:0,day:2,time:410,memo:'第一班渡船经过白礁，塔下的礁石只露出一小截。'},
  {id:1,site:1,day:1,time:985,memo:'西侧防波堤有一群白鹭。等风停了再拍一张。'}
];
let site=0, day=2, minute=1000, notes=sample(), serial=2, descending=true;
let editing=null, pending=0, removed=null, renderFrame=0, prevTime=-1;
$('#log').insertBefore($('#notice'),$('.labels'));
const two = n => String(n).padStart(2,'0');
const fmt = min => two(Math.floor(min/60))+':'+two(min%60);
const date = d => '12月'+(23+d)+'日';
const peak = (s,d) => (stations[s].peak+(d-2)*45+720)%720;
function height(s,d,t) {
  const phase = (t-peak(s,d))*Math.PI/360;
  return 1.5 + (stations[s].amplitude + (d-2)*.025)*Math.cos(phase);
}
const here = t => height(site,day,t);
const rising = t => here(t+1)>here(t);
const theme = themeButton($('#theme'));

function motionPreference() {
  root.toggleAttribute('data-quiet', $('#quiet').checked);
  if (!isQuiet()) return;
  theme.finish();
  document.getAnimations().forEach(anim => anim.cancel());
  rollDigits($('#clock'),fmt(minute),0);
}
$('#quiet').onchange = motionPreference;
preference.addEventListener('change',motionPreference);

function renderSky() {
  cancelAnimationFrame(renderFrame);
  renderFrame = requestAnimationFrame(() => {
    if (!$('#sea').hidden) {
      Coast.paint($('#view'),minute,site,here(minute));
      $('.panorama').toggleAttribute('data-night', minute<371 || minute>=1100);
      $('.panorama').toggleAttribute('data-dim',(minute>=375 && minute<400) || (minute>=1070 && minute<1100));
    }
    if ($('#lightbox').open) {
      Coast.paint($('#noon'),720,site,here(720));
      Coast.paint($('#night'),1320,site,here(1320));
    }
  });
}
function drawGraph() {
  let path = '';
  for (let i=0; i<=1440; i+=5)
    path += (i?'L':'M')+i+' '+(160*(1-here(i)/3)).toFixed(2);
  $('#wave').setAttribute('d', path);
  $('#area').setAttribute('d', path+'V160H0Z');
  $('#grid').innerHTML = [3,2,1,0].map(n=>`<div class="rule" style="top:${100*(3-n)/3}%"><span>${n}.0 m</span></div>`).join('');
  $('#ticks').innerHTML = Array.from({length:9},(_,i)=>`<span class="tick" style="left:${i*12.5}%">${two(i*3)}:00</span>`).join('');
  const first = peak(site,day)%360;
  const extrema = Array.from({length:4},(_,i)=>first+i*360);
  $('#marks').innerHTML=extrema.map(t=>`<i class="dot" style="left:${100*t/1440}%;top:${100*(1-here(t)/3)}%"></i>`).join('');
  $('#turns').innerHTML=extrema.map(t=>{
    const high=here(t)>1.5;
    return `<button class="turn" data-time="${t}"><span>${icon(high?'rise':'fall')}${high?'满潮':'低潮'}</span><b>${fmt(t)}</b><span>${here(t).toFixed(2)} m</span></button>`;
  }).join('');
}

function setTime(t,animate=true) {
  minute=t;
  const amount=here(t).toFixed(2), high=t===peak(site,day)||t===peak(site,day)+720;
  const turning = (t-peak(site,day))%360===0;
  const label=turning ? (high?'满潮':'低潮') : rising(t)?'涨潮':'落潮';
  rollDigits($('#clock'),fmt(t), animate ? t-prevTime : 0,132);
  prevTime=t;
  $('#metres').textContent=amount;
  $('#phase').innerHTML=icon((turning?high:rising(t))?'rise':'fall')+label;
  $('#time').value=t;
  $('#time').setAttribute('aria-valuetext',fmt(t)+'，'+amount+' 米，'+label);
  $('#needle').style.setProperty('--x',t*100/1440+'%');
  $('#needle').style.setProperty('--y',(1-here(t)/3)*100+'%');
  for (const button of $('#turns').children) button.setAttribute('aria-pressed',String(+button.dataset.time===t));
  renderSky();
}
function almanac() {
  const st=stations[site];
  $('#station').textContent=st.name;
  $('#location').setAttribute('aria-label',st.name+'，切换观测站');
  $('#region').textContent=st.area;
  $('#dawn').textContent=fmt(st.sunrise+day-2);
  $('#dusk').textContent=fmt(st.sunset+day-2);
  $('#day').innerHTML=date(day)+'<span>'+days[day]+'</span>';
  $('#day').setAttribute('aria-label',date(day)+days[day]+'，选择日期');
  $('#prev').disabled=day===0;
  $('#nextDay').disabled=day===4;
  document.title=st.name+' · 汐序';
  drawGraph();
  setTime(minute,false);
}
const cancelDrag=mountRuler($('#time'),setTime,()=>minute);
$('#turns').onclick=e=>{
  const choice=e.target.closest('button');
  if (choice) setTime(+choice.dataset.time);
};
function changeDay(value) {
  day=value;
  almanac();
  if (day===0 || day===4) $('#day').focus({preventScroll:true});
}
$('#prev').onclick=()=>changeDay(day-1);
$('#nextDay').onclick=()=>changeDay(day+1);

function modal(panel,focus) {
  root.toggleAttribute('data-gutter', innerWidth>root.clientWidth);
  panel.showModal();
  if(focus)focus.focus({preventScroll:true});
  if(!isQuiet())panel.animate([{opacity:.4,transform:'translateY(6px) scale(.99)'},{opacity:1,transform:'none'}],{duration:165,easing:'cubic-bezier(.17,.72,.33,1)'});
}
for (const btn of document.querySelectorAll('.close')) btn.onclick=()=>btn.closest('dialog').close();
function choose(place) {
  $('#pickTitle').textContent=place?'选择观测站':'选择日期';
  const items=place?stations.map(st=>[st.name,st.area]):days.map((d,i)=>[date(i),d]);
  $('#options').replaceChildren(...items.map(([title,detail],i)=>{
    const btn=document.createElement('button');
    btn.setAttribute('aria-pressed',String((place?site:day)===i));
    btn.innerHTML=`<span>${title}</span><small>${detail}</small>`;
    btn.onclick=()=>{
      $('#picker').close();
      if (place) {site=i;almanac();}
      else changeDay(i);
    };
    return btn;
  }));
  modal($('#picker'),$('#options [aria-pressed=true]'));
}
$('#location').onclick=()=>choose(true);
$('#day').onclick=()=>choose(false);

// 导航共享滑块只指示已打开的页面。悬停不替换真实选择。
function underline() {
  const link=$('#nav [aria-current]');
  const line=$('#nav i');
  line.style.width=link.offsetWidth+'px';
  line.style.transform='translateX('+link.offsetLeft+'px)';
}
function navigate() {
  cancelDrag();
  const log=location.hash==='#log';
  for(const d of document.querySelectorAll('dialog[open]'))d.close();
  $('#sea').hidden=log;
  $('#log').hidden=!log;
  for(const a of document.querySelectorAll('#nav a')) {
    if (a.hash===(log?'#log':'#sea')) a.setAttribute('aria-current','page');
    else a.removeAttribute('aria-current');
  }
  $('#modes').disabled=log;
  $('#axes').disabled=log;
  $('#axisOverlay').hidden=log||!$('#axes').checked;
  hideNotice();
  if (log) {document.title='观测簿 · 汐序'; renderList();}
  else almanac();
  underline();
  window.scrollTo(0,0);
}
window.addEventListener('hashchange',navigate);
$('#toSea').onclick=()=>{location.hash='sea';};
for (const node of [$('#nav'),...document.querySelectorAll('#nav a')]) new ResizeObserver(underline).observe(node);
for (const canvas of [$('#view'),$('#noon')]) new ResizeObserver(renderSky).observe(canvas);
window.addEventListener('resize',renderSky);

const matches = n=> {
  const s=$('#stationFilter').value;
  const q=$('#query').value.trim().toLocaleLowerCase();
  return (s==='' || +s===n.site) && (stations[n.site].name+' '+n.memo).toLocaleLowerCase().includes(q);
};
function filtersOff(){
  $('#query').value='';
  $('#stationFilter').value='';
}
function renderList(){
  $('#count').textContent=notes.length;
  const list=notes.filter(matches).sort((a,b)=>((a.day-b.day)*1440+a.time-b.time || a.id-b.id)*(descending?-1:1));
  $('#notes').replaceChildren(...list.map(n=>{
    const row=document.createElement('li');
    row.className='rows';
    const stamp=date(n.day)+' '+fmt(n.time);
    row.innerHTML=`<button class="row-open" aria-label="${stamp}，回看${stations[n.site].name}">${stamp}</button>
      <span>${stations[n.site].name}</span><span>${height(n.site,n.day,n.time).toFixed(2)} m</span><span></span>
      <button class="row-edit" data-id="${n.id}" aria-haspopup="dialog" aria-label="编辑${stamp}的观测">编辑</button>`;
    row.children[3].textContent=n.memo;
    row.firstElementChild.onclick=()=>{
      site=n.site;day=n.day;minute=n.time;
      location.hash='sea';
    };
    row.lastElementChild.onclick=()=>edit(n);
    return row;
  }));
  $('#empty').hidden=list.length>0;
  $('#empty p').textContent=notes.length?'没有匹配的观测。':'还没有记录，去观潮台记一笔。';
  $('#clear').hidden=!notes.length;
  $('#total').textContent='显示 '+list.length+' 条，共 '+notes.length+' 条';
  $('#sort').textContent=descending?'时间从晚到早':'时间从早到晚';
}
stations.forEach((st,i)=>$('#stationFilter').add(new Option(st.name,i)));
$('#stationFilter').onchange=renderList;
$('#query').oninput=renderList;
$('#clear').onclick=()=>{filtersOff();renderList();$('#query').focus();};
$('#sort').onclick=()=>{descending=!descending;renderList();};
function hideNotice(){
  $('#notice').hidden=true;
  removed=null;
}
function notice(text,deleted=null){
  removed=deleted;
  $('#undo').hidden=!deleted;
  $('#notice').hidden=false;
  $('#notice span').textContent=text;
}
$('#hideNotice').onclick=()=>{hideNotice();$('#logHeading').focus();};
$('#undo').onclick=()=>{
  if (!removed)return;
  const n=removed;
  notes.push(n);
  hideNotice();
  renderList();
  $('.row-edit[data-id="'+n.id+'"]')?.focus();
};
function length(){
  $('#length').textContent=$('#memo').value.length+' / 180';
}
function error(message){
  $('#problem').textContent=message;
}
function busy(flag){
  $('#save').setAttribute('aria-busy',String(flag));
  $('#save').setAttribute('aria-disabled',String(flag));
  $('#save span').textContent=flag?'保存中':'保存';
  $('#memo').readOnly=flag;
  $('#remove').disabled=flag;
  $('#simulate').disabled=flag;
}
function edit(note){
  hideNotice();
  editing={...note};
  $('#noteHeading').textContent=note.id?'编辑观测':'记录观测';
  $('#remove').hidden=!note.id;
  $('#summary').textContent=[stations[note.site].name,date(note.day),fmt(note.time),height(note.site,note.day,note.time).toFixed(2)+' m'].join('　');
  $('#memo').value=note.memo;
  $('#memo').removeAttribute('aria-invalid');
  $('#simulate').checked=$('#fail').checked;
  error('');
  length();
  busy(false);
  modal($('#editor'),$('#memo'));
}
$('#add').onclick=()=>edit({site,day,time:minute,memo:''});
$('#memo').oninput=()=>{length();$('#memo').removeAttribute('aria-invalid');error('');};
$('#memo').setAttribute('aria-describedby','length problem');
$('#editor').addEventListener('close',()=>{
  window.clearTimeout(pending);
  pending=0;
  busy(false);
});
$('#entry').onsubmit=e=>{
  e.preventDefault();
  if(pending)return;
  const value=$('#memo').value.trim();
  if(!value){
    $('#memo').setAttribute('aria-invalid','true');
    error('请先写下观测内容。');
    $('#memo').focus();
    return;
  }
  const fail=$('#simulate').checked;
  error('');
  busy(true);
  pending=window.setTimeout(()=>{
    pending=0;
    if(!$('#editor').open)return;
    busy(false);
    if(fail){
      $('#simulate').checked=$('#fail').checked=false;
      error('这次模拟保存失败，笔记已保留。请重试。');
      $('#save span').textContent='重试';
      return;
    }
    const record={...editing,memo:value};
    if (record.id) notes=notes.map(n=>n.id===record.id?record:n);
    else {record.id=++serial;notes.push(record);}
    $('#editor').close();
    if(!matches(record))filtersOff();
    renderList();
    const finish=()=>{
      const editButton=$('.row-edit[data-id="'+record.id+'"]');
      notice('已保存 '+fmt(record.time)+' 的观测');
      editButton?.focus();
    };
    if(location.hash==='#log') finish();
    else {
      window.addEventListener('hashchange',finish,{once:true});
      location.hash='log';
    }
  },650);
};
$('#remove').onclick=()=>{
  if (pending)return;
  const entry=editing;
  notes=notes.filter(n=>n.id!==entry.id);
  $('#editor').close();
  renderList();
  notice('已删除 '+fmt(entry.time)+' 的观测',entry);
  $('#undo').focus();
};

$('#inspect').onclick=()=>{
  $('#bench').hidden=!$('#bench').hidden;
  $('#inspect').setAttribute('aria-expanded',String(!$('#bench').hidden));
};
$('#modes').onchange=e=>root.toggleAttribute('data-boxes',e.target.value==='boxes');
$('#axes').onchange=()=>{$('#axisOverlay').hidden=!$('#axes').checked;};
$('#fail').onchange=()=>{$('#simulate').checked=$('#fail').checked;};
$('#simulate').onchange=()=>{$('#fail').checked=$('#simulate').checked;};
function split(e){
  const node=e.target;
  $('.split').style.setProperty('--split',node.value+'%');
  node.setAttribute('aria-valuetext',node.value+'% 白昼，'+(100-node.value)+'% 夜晚');
}
$('.split input').oninput=split;
$('#compare').onclick=()=>{
  const node=$('.split input');
  node.value=50;
  split({target:node});
  modal($('#lightbox'),node);
  renderSky();
};
$('#reset').onclick=()=>{
  cancelDrag();
  history.replaceState(null,'','#sea');
  location.reload();
};
renderList();
navigate();
