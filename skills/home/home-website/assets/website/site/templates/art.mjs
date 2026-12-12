// Every gradient is local to an illustration. No network requests, font or canvas are needed.
const palettes = [
  ['#6b57f6','#3d29c8','#a4a3ff','#edeaff'],
  ['#10aaa0','#016774','#66e9cb','#dcfaf1'],
  ['#ff7955','#cb3c51','#ffba70','#ffece0'],
  ['#3773ef','#1c42b8','#81c9ff','#e4f2ff'],
  ['#b953d8','#7f208e','#ea9df9','#fae8ff'],
  ['#459646','#156057','#b7e880','#eaf8d9'],
];

function tile(x,y,size,depth,top,left,right) {
  return `<g transform="translate(${x} ${y}) scale(${size/100})">
    <path d="M-100 0V${depth}L0 ${54+depth}V54Z" fill="${left}"/>
    <path d="M100 0V${depth}L0 ${54+depth}V54Z" fill="${right}"/>
    <path d="M0 -54L100 0 0 54 -100 0Z" fill="${top}" stroke="#fff" stroke-opacity=".52" stroke-width=".8"/>
    </g>`;
}

function defs(key, [main,deep,light,paper]) {
  const gradient = (id,a,b,angle='1') => `<linearGradient id="${key}-${id}" x2="1" y2="${angle}">
    <stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
  return `<defs>${gradient('face',light,main)}${gradient('edge',main,deep,'0')}${gradient('lit','#fff',paper)}
    ${gradient('mist',paper,light)}${gradient('glow','#fff',light)}${gradient('bg',paper,light,'0.45')}
    <radialGradient id="${key}-shade"><stop stop-color="${deep}" stop-opacity=".42"/><stop offset="1" stop-color="${deep}" stop-opacity="0"/></radialGradient>
    <pattern id="${key}-grid" width="56" height="30" patternUnits="userSpaceOnUse"><path d="M0 0L56 30M0 30L56 0" fill="none" stroke="${main}" stroke-opacity=".16" stroke-width=".8"/></pattern>
    <radialGradient id="${key}-fade"><stop offset=".52" stop-color="white"/><stop offset="1" stop-color="white" stop-opacity="0"/></radialGradient>
    <mask id="${key}-mask"><rect width="100%" height="100%" fill="url(#${key}-fade)"/></mask>
  </defs>`;
}

export function heroArt() {
  const [main,deep,light] = palettes[0];
  const layer = (x,y,s) => tile(x,y,s,74,'url(#hero-face)','url(#hero-edge)',deep);
  const line = 'stroke="#7e7af8" stroke-width="1.6" fill="none" stroke-linejoin="round"';
  return `<svg class="hero-art" viewBox="0 0 610 304" aria-hidden="true">
    ${defs('hero',palettes[0])}
    <g mask="url(#hero-mask)"><rect width="610" height="304" fill="url(#hero-grid)"/>
      <ellipse cx="312" cy="153" rx="267" ry="132" ${line} stroke-dasharray="2 7" opacity=".42"/></g>
    <path d="M95 165L176 121 269 171M445 59L364 105M360 190L481 125 535 154M127 209L239 147 162 106" ${line} stroke-dasharray="4 5"/>
    <path d="M324 209L423 261 540 197M280 81L198 37 132 73" ${line} opacity=".48"/>
    <ellipse cx="312" cy="239" rx="186" ry="49" fill="url(#hero-shade)"/>
    ${tile(309,199,125,17,'url(#hero-face)','url(#hero-edge)',deep)}
    ${tile(309,172,125,12,'url(#hero-lit)','url(#hero-mist)',light)}
    ${tile(309,138,125,14,'url(#hero-face)','url(#hero-edge)',deep)}
    ${tile(309,99,125,13,'url(#hero-lit)','url(#hero-mist)',light)}
    <path d="M309 41L415 99 309 156 203 99Z" ${line} opacity=".33"/>
    <g transform="matrix(1 .54 -1 .54 309 98)" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-width="8" stroke="${main}">
      <path d="M-18 -14L-32 0 -18 14M18 -14L32 0 18 14M6 -23L-6 23"/></g>
    <g fill="white">${[0,1,2].map(n=>`<circle cx="${209+n*9}" cy="${197+n*4.86}" r="2.2"/>`).join('')}</g>
    ${layer(127,117,26)}${layer(439,47,18)}
    ${tile(480,188,34,84,'#a0f3df','#57d6c5','#20ada8')}
    ${tile(178,221,17,88,'#baf4ef','#74e1cf','#22aea8')}
    ${tile(517,94,10,85,'#e9e6ff','#bfbcff','#8984ea')}
    ${[ [95,165],[540,197],[423,261],[198,37],[535,154],[132,73] ].map(([x,y])=>
      `<circle cx="${x}" cy="${y}" r="4" fill="white" stroke="${main}" stroke-width="2"/>`).join('')}
  </svg>`;
}

function motif(i, key, [main,deep,light]) {
  const fill = name => `url(#${key}-${name})`;
  const shadow = `<ellipse cx="240" cy="212" rx="126" ry="29" fill="${fill('shade')}"/>`;
  const node = (x,y,s=26) => tile(x,y,s,86,fill('face'),main,deep);
  switch (i) {
    case 0: return shadow + [0,1,2].map(j=>tile(240,164-j*34,98,14,j===1?fill('lit'):fill('face'),
      j===1?fill('glow'):main,j===1?light:deep)).join('')+
      `<path d="M240 68L292 96 240 124 188 96Z" fill="white" opacity=".95"/><path d="M240 83L264 96 240 109 216 96Z" fill="${main}"/>`;
    case 1: return shadow + `<g transform="translate(240 130) rotate(-30)">
      ${Array.from({length:9},(_,n)=>`<ellipse cx="${n*11-44}" cy="0" rx="${32+Math.sin(n*Math.PI/8)*12}" ry="${54+Math.sin(n*Math.PI/8)*24}" fill="none" stroke="${n===8?fill('glow'):fill('edge')}" stroke-width="8"/>`).join('')}
      <ellipse cx="44" cy="0" rx="32" ry="54" fill="none" stroke="white" stroke-opacity=".8" stroke-width="1.5"/></g>`;
    case 2: return shadow + `<g transform="translate(0 -4)"><path d="M132 121L349 54 262 213 214 155Z" fill="${fill('face')}"/>
      <path d="M132 121L349 54 204 141Z" fill="${fill('lit')}"/><path d="M204 141L349 54 229 164 208 199Z" fill="${deep}"/>
      <path d="M208 199L251 182 229 164Z" fill="${main}"/><path d="M349 54L229 164 267 214Z" fill="${fill('face')}" stroke="white" stroke-opacity=".8"/></g>`;
    case 3: return shadow + `<path d="M158 124L240 80 322 124 240 168Z" stroke="${main}" stroke-width="4" fill="none" stroke-dasharray="6 5"/>`+
      node(240,60)+node(158,109)+node(322,109)+node(240,154,37)+tile(240,111,19,78,fill('lit'),light,main);
    case 4: return shadow + [0,1,2].map(n=>`<g transform="translate(${166+n*31} ${51+n*18}) skewY(-13)">
      <rect width="112" height="116" rx="12" fill="${n===2?fill('lit'):fill('face')}" stroke="white" stroke-opacity=".8"/>
      <path d="M22 30H65M22 50H90M22 66H74M22 82H52" stroke="${main}" stroke-linecap="round" stroke-width="6"/></g>`).join('');
    default: return shadow + [0,1,2,3].map(n=>tile(170+n*46,144-n*25,40,40+n*55,
      n%2?fill('face'):fill('lit'),n%2?main:light,n%2?deep:main)).join('');
  }
}

export function coverArt(project) {
  const key = 'art-'+project.id;
  const i = Math.max(0,['layers','signal','code','folio','route','book'].indexOf(project.mark));
  const colors = [...palettes[i]];
  if (project.accent) colors[0] = project.accent;
  return `<svg class="cover-art" viewBox="0 0 480 270" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    ${defs(key,colors)}
    <rect width="480" height="270" fill="${colors[3]}"/>
    <rect width="480" height="270" fill="url(#${key}-bg)" opacity=".38"/>
    <rect width="480" height="270" fill="url(#${key}-grid)" opacity=".58"/>
    <g stroke="${colors[0]}" fill="none" opacity=".45" stroke-width="1.5">
      <path d="M56 63h12m-6-6v12M399 201h12m-6-6v12M369 47h10m-5-5v10M94 193h10m-5-5v10"/>
      <circle cx="105" cy="85" r="3"/><circle cx="393" cy="132" r="4"/></g>
    ${motif(i,key,colors)}
  </svg>`;
}
