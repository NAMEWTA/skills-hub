// 只读实验。原目录缺失时，保留独立原型的入口。
if (typeof motionCatalog !== 'undefined') {
  const $ = selector => document.querySelector(selector);
  const text = (selector, value) => { $(selector).textContent=value; };
  const source = '../../../../../../../../skills/dev/dev-ui-motion/assets/components/';
  const aliases = new Map([
    ['submit-ring','保存 重试'], ['particle-glyph','像素 日月'],
    ['arc-slider','拖动 时间 拖动时间 潮位'], ['rolling-digits','读数 时刻'],
    ['image-comparison','昼夜对照 前后对照'], ['dialog','编辑笔记']
  ]);
  const notes = {
    'sunrise-time-picker':'观潮台保留指针取消、键盘与读数。时间不沿太阳弧移动，指针跟随潮位线。',
    'pixel-particle-switch':'右上角外观开关使用粒子字形。界面深浅独立于观测时刻。',
    'dither-weather':'画面与读数共用时间。海面用固定种子的抖色，星点不循环播放。',
    'everyday-actions':'保存时保留原按钮面积。让等待环解释处理过程，是否写入由本次操作决定。',
    'image-comparison':'设计对照中的昼夜分界使用原生滑杆，键盘也能操作。',
    'animated-background':'主导航跟随当前页面。只有选中项移动标记，鼠标经过时保持原位。',
    'dialog':'记录观测需要填写文字，采用原生对话框。只枚举按钮的焦点处理不够。',
    'magnetic':'保存旁边有取消和删除。这里保留固定命中区，省去磁吸。',
    'infinite-slider':'观测信息需要停下来核对。保留静止的列表。',
    'droplet-ripple-dock':'主导航只有两页，站点插画已承担辨识度。此处只用选中底线。'
  };
  const all = motionCatalog;
  $('#missing').hidden=true;
  $('main').hidden=false;
  let active;
  function showPart() {
    const part=active.parts.find(p=>p.id===$('select').value);
    const base=source+active.category+'/'+active.id+'/';
    const preview=base+'index.html?embed&part='+encodeURIComponent(part.id);
    if ($('iframe').getAttribute('src')!==preview) $('iframe').src=preview;
    $('#open').href=base+'index.html?part='+encodeURIComponent(part.id);
    $('#guide').href=base+'guide.md';
    text('#where',part.usage+' '+(notes[active.id]||active.adapt));
    text('code','node skills/dev/dev-ui-motion/scripts/motion.mjs extract '+active.id+' '+part.id);
  }
  function choose(hit) {
    active=hit.entry;
    for (const button of $('#list').children) button.setAttribute('aria-pressed',String(button.dataset.id===active.id));
    $('article').hidden=false;
    text('h2',active.title);
    text('#desc',active.summary);
    $('select').replaceChildren(...active.parts.map(p=>new Option(p.label,p.id)));
    $('select').value=hit.part?.id||active.parts[0].id;
    showPart();
  }
  function filter() {
    const cells=[];
    const q=$('#q').value.trim().toLowerCase().replace(/第\s*(\d+)\s*格/g,(_,s)=>{
      cells.push('第 '+s.padStart(2,'0')+' 格');
      return ' ';
    });
    const words=q.split(/\s+/).filter(Boolean);
    const matches=s=>words.every(k=>s.toLowerCase().includes(k));
    const hits=[];
    for(const entry of all) {
      const part=entry.parts.find(p=>cells.every(c=>p.usage.startsWith(c)) &&
        matches([p.id,p.label,p.usage,aliases.get(p.id)||''].join(' ')));
      // 整件只检索自身说明，不能拼出跨片段的匹配。
      if(part || (!cells.length && matches([entry.title,entry.category,entry.group,entry.id,entry.summary,entry.tags].join(' '))))
        hits.push({entry,part});
    }
    const hint=hits.length?hits.length+' 件可试玩，片段命中时已选中对应说明。':
      cells.includes('第 11 格') && words.includes('点赞')?'格号和动作没有同时命中。第 11 格是提交，点赞请查第 03 格。':
      cells.length?'没有这一组合。请分别核对格号和动作。':
      q.includes('减少动效')?'减少动效是运行条件。请先搜控件，再切换系统偏好复验。':'没有匹配的操作。可以先搜“像素”或“弹窗”。';
    text('#match',hint);
    $('#list').replaceChildren(...hits.map((hit,i)=>{
      const button=document.createElement('button');
      const label=document.createElement('span');
      label.textContent=String(i+1).padStart(2,'0');
      button.append(label,hit.entry.title);
      button.dataset.id=hit.entry.id;
      button.onclick=()=>choose(hit);
      return button;
    }));
    $('#list').scrollTop=0;
    if(hits.length) {
      const empty=!cells.length&&!words.length;
      const first=hits.find(h=>h.entry.id===(empty?'sunrise-time-picker':active?.id) && (empty || h.part));
      choose(first||hits.find(h=>h.part)||hits[0]);
      if(first && empty) $('#list').scrollTop=0;
    } else {
      active=null;
      $('article').hidden=true;
      $('iframe').src='about:blank';
    }
  }
  $('#q').addEventListener('input',filter);
  $('.examples').onclick=e=>{
    if(e.target.tagName!=='BUTTON')return;
    $('#q').value=e.target.id==='all'?'':e.target.textContent;
    filter();
  };
  $('select').onchange=showPart;
  $('#play').onclick=()=>$('iframe').contentWindow.postMessage({motion:'replay'},'*');
  filter();
}
