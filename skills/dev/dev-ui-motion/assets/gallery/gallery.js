const by = selector => document.querySelector(selector);
const list = by('#list'), search = by('input'), filter = by('select'), dialog = by('dialog');
let group = '', selected, show = false;
const previews = new Map(), scripts = new Map(), mounted = new WeakMap();
const folder = e => 'assets/components/'+e.category+'/'+e.id+'/';
const source = e => '../components/'+e.category+'/'+e.id+'/index.html';
function searchWords() {
  return search.value.trim().toLowerCase()
    .replace(/第\s*(\d+)\s*格/g,(_,n)=>'第 '+n.padStart(2,'0')+' 格').split(/\s+/);
}
function preferredPart(entry) {
  if (filter.value) return filter.value;
  const words = searchWords();
  if (!words[0]) return '';
  return entry.parts.find(p=>words.every(w=>(p.id+' '+p.label+' '+p.usage).toLowerCase().includes(w)))?.id || '';
}
const element = (tag,text) => {
  const node = document.createElement(tag);
  node.textContent = text;
  return node;
};
// 经典脚本支持直接打开本地文件。卡片与放大视图共享源码，分别持有交互实例。
function loadPreview(id) {
  if (!scripts.has(id)) {
    scripts.set(id,new Promise((resolve,reject) => {
      const script = document.createElement('script');
      script.src = 'preview-'+id+'.js';
      script.onload = () => script.preview ? resolve(script.preview) : reject(Error('缺少预览入口'));
      script.onerror = reject;
      document.head.append(script);
    }));
  }
  return scripts.get(id);
}
function dispose(box) {
  mounted.get(box)?.destroy();
  mounted.delete(box);
  box.replaceChildren();
}
async function preview(box, entry, replay = false, slow = false) {
  const active = mounted.get(box);
  if (active) {
    active.setTempo(slow);
    if (replay) active.replay();
    return;
  }
  const host = element('div','');
  host.className = 'stage';
  const link = element('a','独立打开 ↗');
  link.href = source(entry);
  link.target = '_blank';
  link.rel = 'noopener';
  const status = element('span','正在加载预览…');
  host.append(status,link);
  box.replaceChildren(host);
  try {
    const {html,css,mountDemo} = await loadPreview(entry.id);
    if (!host.isConnected) return;
    host.replaceChildren();
    const root = host.attachShadow({mode:'open'});
    const sheet = new CSSStyleSheet();
    sheet.replaceSync(css);
    root.adoptedStyleSheets = [sheet];
    root.innerHTML = html;
    const params = new URLSearchParams('embed');
    const part = preferredPart(entry);
    if (part) params.set('part',part);
    if (slow) params.set('show','');
    if (replay) params.set('replay','');
    mounted.set(box,mountDemo(root,params));
  } catch {
    if (!host.isConnected) return;
    scripts.delete(entry.id);
    status.textContent = '预览加载失败';
    host.replaceWith(status,link);
  }
}

// 按本页视口主动加载首屏及相邻卡片，不依赖外层预览器的可见性通知。
function updateVisible() {
  const changes = [];
  for (const [box,entry] of previews) {
    const {top,bottom} = box.getBoundingClientRect();
    const near = top < innerHeight+320 && bottom > -320;
    if (near !== box.hasChildNodes()) changes.push([box,near ? entry : null]);
  }
  for (const [box,entry] of changes) entry ? preview(box,entry) : dispose(box);
}
let scheduled;
function scheduleUpdate() {
  if (scheduled) return;
  scheduled = requestAnimationFrame(() => { scheduled = null; updateVisible(); });
}
addEventListener('scroll',scheduleUpdate,{passive:true});
addEventListener('resize',scheduleUpdate);
function openDetail(entry) {
  selected = entry;
  show = false;
  by('#name').textContent = entry.title;
  by('#about').textContent = entry.summary;
  by('#adapt').textContent = entry.adapt;
  by('#folder').textContent = folder(entry);
  const part = preferredPart(entry);
  by('.tools a').href = source(entry)+(part?'?part='+encodeURIComponent(part):'');
  const parts = [...entry.parts].sort((a,b)=>Number(b.id===part)-Number(a.id===part));
  by('#parts').replaceChildren(...parts.map(p => {
    const item = document.createElement('details');
    item.append(element('summary',p.label),element('p',p.usage));
    if (p.needs.length) item.append(element('p','包含依赖 · '+p.needs.join('、')));
    item.append(element('code','node scripts/motion.mjs extract '+entry.id+' '+p.id));
    item.open = p.id === part;
    return item;
  }));
  by('dialog .preview').style.aspectRatio = entry.ratio;
  dialog.showModal();
  updateTempo();
  dialog.scrollTop = by('aside').scrollTop = 0;
}
function updateTempo() {
  by('.tempo').textContent = show ? '演示节奏' : '实用节奏';
  by('.tempo').setAttribute('aria-pressed',String(show));
  preview(by('dialog .preview'), selected, false,show);
}
by('.tempo').onclick = () => { show = !show; updateTempo(); };
by('dialog .replay').onclick = () => preview(by('dialog .preview'),selected,true,show);
by('.close').onclick = () => dialog.close();
dialog.onclose = () => dispose(by('dialog .preview'));

for (const name of new Set(['',...motionCatalog.map(e => e.group)])) {
  const button = element('button',name || '全部');
  button.dataset.group = name;
  button.onclick = () => { group = name; render(); };
  by('nav').append(button);
}
const effects = new Map();
for (const entry of motionCatalog) for (const p of entry.parts) effects.set(p.id,p.label.split(' ')[0]);
for (const [id,label] of effects) filter.add(new Option(label,id));
function render() {
  for (const box of previews.keys()) dispose(box);
  previews.clear();
  list.replaceChildren();
  for (const button of by('nav').children) button.setAttribute('aria-pressed',String(button.dataset.group===group));
  const words = searchWords();
  for (const entry of motionCatalog) {
    if (group && group !== entry.group) continue;
    if (filter.value && !entry.parts.some(p=>p.id===filter.value)) continue;
    const text = JSON.stringify(entry).toLowerCase();
    if (!words.every(word=>text.includes(word))) continue;
    const card = by('#card').content.firstElementChild.cloneNode(true);
    const view = card.querySelector('.preview');
    card.querySelector('small').textContent = entry.group;
    card.querySelector('h2').textContent = entry.title;
    card.querySelector('.replay').onclick = () => preview(view,entry,true);
    card.querySelector('.open').onclick = () => openDetail(entry);
    const tags = entry.parts.filter(p=>p.id!=='shell');
    const match = preferredPart(entry);
    tags.sort((a,b)=>Number(b.id===match)-Number(a.id===match));
    for (const part of tags.slice(0,8)) {
      const tag = element('button',effects.get(part.id));
      tag.setAttribute('aria-label','筛选'+effects.get(part.id));
      tag.onclick = () => { filter.value = part.id; render(); };
      card.querySelector('.tags').append(tag);
    }
    if (tags.length > 8) {
      const more = element('button','全部 '+tags.length+' 个片段 ↗');
      more.onclick = () => openDetail(entry);
      card.querySelector('.tags').append(more);
    }
    list.append(card);
    previews.set(view,entry);
  }
  by('output').textContent = list.children.length + ' 个组件';
  by('#empty').hidden = !!list.children.length;
  updateVisible();
}
by('#empty button').onclick = () => { search.value = filter.value = group = ''; render(); search.focus(); };
search.oninput = filter.onchange = render;
render();
