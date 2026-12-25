// 汐序的虚构海岸。按可用宽高重排景深和构图，不缩放灯塔的长宽比。
const Coast = (() => {
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(x, b));
  const mix = (a, b, v) => a.map((x, i) => Math.round(x + (b[i] - x) * v));
  const rgb = s => s.match(/../g).map(x => parseInt(x, 16));
  const css = a => 'rgb(' + a.join(',') + ')';

  // 正午、金色时段、夜晚分别给天空、岩壁、松林和海面着色。
  const swatches = [
    '83c8db f2c29b 172540', 'fff1c8 ffe09e 627599', 'fffdf0 fff4c6 a6b2cc',
    'f1e4cb ffc18b 62719a', 'cadad8 e09077 4f547b', 'a6cacc df9b81 444d71',
    '75aaa9 9c7e78 333b5e', '407b85 53677a 233451', '6ba8a6 f5a073 68789f',
    '388797 607f89 344e70', '1d6679 235469 152942', 'fffdee fff6af fbf2cd',
    '165462 163e4c 0f1f36', '103c47 142b3b 0c1628', '426162 46404a 21263d',
    '73816f 87594b 373552', 'c6b083 e89356 534961', '60936d 87813e 2c3b4a',
    'b8bd5a e6ab47 535558', 'f7ca63 ffcc69 a38661', 'f9f3d7 fff2bc 96a1af',
    'abbcb5 c29681 454f65', 'd85833 de4929 86424b', '913230 8b3232 4e2c41',
    'c8efdb f4ce96 819abc', '28726a 42523e 203040', '4c9394 809699 516786'
  ].map(s => s.split(' ').map(rgb));
  function paint(canvas, minute, site = 0, level = 1.4) {
    const ctx = canvas.getContext('2d');
    const H = 168, W = Math.max(140, Math.round(H * canvas.clientWidth / (canvas.clientHeight || 1)));
    const mobile = W < 310;
    const hour = minute / 60;
    const light = clamp(Math.min(hour - 5.5, 19 - hour) / 1.5);
    const gold = clamp((Math.abs(hour - 12.2) - 2.45) / 1.85);
    const key = [W, Math.round(light*24), Math.round(gold*24), Math.round(minute/6),site,Math.round(level*5)].join();
    if (key === canvas.dataset.frame) return;
    canvas.dataset.frame = key;
    if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H; }
    let seed = 2451 + site * 7927;
    const random = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
    const pick = items => items[Math.floor(random()*items.length)];
    const palette = swatches.map(([noon, amber, night]) => mix(night, mix(noon, amber, gold), light));
    const c = palette.map(css);
    const tone = (a,b,t) => css(mix(palette[a],palette[b],clamp(t)));
    const box = (x,y,w,h,color) => {
      ctx.fillStyle = typeof color === 'number' ? c[color] : color;
      ctx.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h));
    };
    function disk(x, y, r, color) {
      for(let j=-r; j<=r; j++) {
        const dx = Math.round(Math.sqrt(r*r - j*j));
        box(x-dx,y+j,2*dx+1,1,color);
      }
    }
    function line(x,y,u,v,color) {
      const steps = Math.max(1, Math.abs(u-x), Math.abs(v-y));
      for(let i=0;i<=steps;i++) box(x+(u-x)*i/steps,y+(v-y)*i/steps,1,1,color);
    }
    const horizon = 108 - Math.round(level*1.8);
    const tower = Math.round(W * (mobile ? .784 : .773));
    const sunX = Math.round(W * ((mobile ? .5 : .47) + (mobile ? .058 : .094)*clamp((hour-6)/12)));
    const sunY = Math.round(93 - 59*clamp(Math.sin((hour - 6.4)*Math.PI/11.4)) - (1-light)*41);
    // 大色块之间以 4×4 有序抖色收边。文字始终由 DOM 排版。
    const bayer = [0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
    for (let y=0; y<=horizon; y++) {
      const u = y/horizon*15, base = Math.floor(u);
      const a = tone(0,1,base/15), b = tone(0,1,(base+1)/15);
      box(0,y,W,1,a);
      for(let i=0; i<4; i++) if (bayer[(y%4)*4+i]+.5 < (u-base)*16)
        for(let x=i; x<W; x+=4) box(x,y,1,1,b);
    }
    const skySeed = seed;
    if (light < .85) {
      ctx.globalAlpha = (.85-light)*.9;
      for(let i=0;i<W*.26;i++){
        let x=random()*W, y=random()*84;
        box(x,y,1,1,pick([11,2,4]));
        if(i%19===0){box(x-1,y,3,1,2);box(x,y-1,1,3,2);}
      }
      ctx.globalAlpha=1;
    }
    seed = skySeed;
    const radius = mobile ? 10 : 15;
    for(let i=4; i>=1; i--) {
      ctx.globalAlpha=.08;
      disk(sunX,sunY,radius+i*6,11);
    }
    ctx.globalAlpha=1;
    disk(sunX,sunY,radius,light<.3?'#ffedd0':'#fffbd1');
    if(light<.3) disk(sunX+4,sunY-3,radius-2, tone(0,1,.42));

    function cloud(cx,y,r) {
      const lobes = Array.from({length:17},()=>[random()*1.9-1,random()*.32+.07]);
      const row = [];
      for(let dx=-r;dx<=r;dx++) {
        let t=dx/r, v=0;
        for(const [pos,size] of lobes) v=Math.max(v,Math.sqrt(Math.max(0,size**2-(t-pos)**2)));
        const ht=Math.round((v+.04)*r*(1-t*t)*.7);
        if(ht<1) continue;
        row.push([Math.round(cx+dx),ht]);
        box(cx+dx,y-ht,1,ht,2);
      }
      for (const [x,h] of row) {
        const depth=Math.max(1,Math.round(h*.48+1.1*Math.sin(x*.23)+Math.sin(x*.6)));
        box(x,y-Math.min(h,depth),1,Math.min(h,depth),3);
        if(h>2 && Math.sin(x*.19)>.05) box(x,y-1,1,1,4);
      }
      for(let i=0;i<r/3;i++) box(cx-r+random()*r*1.8,y+random()*6-1,2+random()*r*.4,1,pick([2,3,3]));
    }
    cloud(W*.92,47,Math.min(94,Math.round(W*.28)));
    cloud(W*.39, mobile ? 86 : 50, mobile?15:Math.min(44,Math.round(W*.058)));
    cloud(W*.665,72,mobile?18:50);
    cloud(W*.1,98,mobile?28:47);
    cloud(W*.92,84,mobile?34:67);
    for(let i=0;i<32;i++) box(random()*W,78+random()*18,random()*22+2,1,pick([2,3]));
    // 远处几层岬角。
    for(let j=0;j<3;j++) {
      let rough=0;
      for(let x=0;x<W;x++) {
        rough=rough*.89+(random()-.5)*1.7;
        const t=x/W;
        const shape = Math.max(0, 1-Math.abs(t-.085-j*.044)*4, 1-Math.abs(t-.863+j*.046)*3.8);
        const h = Math.round(shape*((t<.4?14:18)-j*3+5*Math.sin(x*.075+j*2)+3*Math.sin(x*.17+j))+rough-j*2+site*1.6);
        if(h>0) box(x,horizon-h,1,h,5+j);
      }
    }
    for(let y=horizon; y<H; y++) {
      const t=(y-horizon)/(H-horizon);
      box(0,y,W,1,t<.12?tone(8,9,t/.12):tone(9,10,(t-.12)*1.5));
      for(let i=0;i<W/11;i++) {
        const x=random()*W, width=1+random()*(5+t*15);
        ctx.globalAlpha=.15+random()*.55;
        box(x,y,width,1,pick([7,9,24,26,10,24]));
      }
      ctx.globalAlpha=1;
      for(let i=0;i<12;i++){
        const dx=(random()-.5)*(radius*1.5+44*t);
        const width = 1+random()*(radius*.85);
        if(random()>t*.68) box(sunX+dx-width*.5,y,width,1,pick([11,11,24,24,8]));
      }
    }
    seed = 982 * (1+site);
    function sail(x,y,k) {
      box(x,y-k,1,k,13);
      for(let i=1;i<k-1;i++) {
        const w=Math.round(i*.59);
        box(x-w,y-k+i,w,1,20);
        box(x+1,y-k+i,Math.round(i*.32),1,3);
      }
      box(x-k*.65,y,k*1.24,1,13);box(x-k*.46,y+1,k*.86,1,12);
      box(x-k*.6,y+3,k*.84,1,24);
    }
    sail(W*.29, horizon+12, mobile?8:13);
    if(!mobile) sail(W*.38,horizon+5,6);
    for(const [dx,dy,size] of [[-.05,32,4],[.01,25,3],[.052,35,2],[.08,28,2],[-.088,40,2]]){
      const x=W*(mobile ? .556 : .454)+dx*W,y=dy+(mobile?7:0);
      line(x-size,y,x,y+Math.ceil(size*.64),13);line(x,y+Math.ceil(size*.64),x+size,y-1,13);
      box(x-1,y+1,2,1,13);
    }
    function pine(x,y,h) {
      box(x-1,y-h,2,h,13);
      for(let i=0;i<h*.92;i++) {
        let w=Math.floor(i*.21*(.9+.26*Math.sin(i*1.4)+random()*.33));
        box(x-w,y-h+i,w*2+1,1,13);
        box(x-w,y-h+i,w+1,1,pick([12,12,25]));
      }
    }
    function cliff(x0,w,base,far) {
      let rough=0;
      const top=[];
      for(let i=0; i<w;i++){
        const x=x0+i, f=i/w;
        rough=rough*.85+random()*2.7-1.35;
        const y = Math.round(base+Math.max(0,.54-f)*88 - Math.max(0,f-.82)*64 +Math.sin(i*.15)*2+rough);
        top.push(y);
        box(x,y,1,H-y,13);
        const depth=4+Math.round(4*Math.sin(i*.12));
        box(x,y,1,depth,17);
        box(x,y,1,2,18);
      }
      for(let i=0;i<w*1.35;i++) {
        const a=Math.floor(random()*w), x=x0+a, y=Math.round(top[a]+random()*65)+4;
        if(y>H) continue;
        const size=Math.round(2+random()*10), col=pick([12,13,13,14,14,15]);
        for(let j=0;j<size;j++) {
          const dx=Math.floor(j*.43), bw=Math.floor(size*(1-j/size*.53));
          box(x-dx, y+j,bw,1,col);
          if(j<2)box(x-dx,y+j,bw,1,pick([16,15,14]));
        }
      }
      for(let i=0;i<w*1.9;i++){
        const a=Math.floor(random()*w);
        const x=x0+a,y=top[a]-random()*3;
        box(x,y,random()*4+1,1+random()*2,pick([25,17,17,18,19]));
        if(!far && random()<.15) box(x,y-1,1,1,22);
      }
    }
    const base=99;
    for(let i=0; i<26; i++) pine(tower+24+random()*102,104-random()*7,12+random()*39);
    cliff(tower-69,147,99,true);
    function cottage(x,y,w) {
      box(x,y-10,w,12,21);box(x,y-10,8,12,20);
      for(let i=0;i<7;i++){
        box(x+5-i,y-16+i,w-6+i*2,1,23);
        box(x+5-i,y-16+i,i*2,1,22);
        if(i>1)box(x+6-i,y-15+i,i*2-2,1,20);
      }
      box(x+2,y-5,3,7,12);
      for(let i=10;i<w-1;i+=5)box(x+i,y-6,2,4,light<.55?11:13);
      box(x+w-6,y-19,3,5,14);
    }
    cottage(tower+12,base+1,24);
    if(site===1) cottage(tower-30,base+7,17);
    function lighthouse(x,y) {
      const h=site===2?47:60;
      for(let i=0;i<h;i++){
        const w=Math.round(6+4*i/h), stripe=(i>13 && i<26)||(site===1&&i>36&&i<48);
        box(x-w,y-h+i,2*w+1,1,stripe?23:21);
        box(x-w,y-h+i,Math.floor(w*1.17),1,stripe?22:20);
        box(x+w-1,y-h+i,2,1,stripe?14:15);
      }
      for(let i=7;i<h-8;i+=14)box(x-1,y-h+i,2,4,13);
      box(x-3,y-9,5,9,13);box(x-12,y,24,2,14);
      const t=y-h;
      box(x-10,t-2,21,3,13);box(x-7,t+1,15,2,14);
      box(x-6,t-14,13,12,13);
      box(x-5,t-12,11,9,light<.8?11:8);
      if(light<.8){
        for(let i=0;i<60;i++){
          ctx.globalAlpha=(1-i/60)*.23;
          box(x-6-i,t-9-i*.14,1,3+i*.27,11);
        }
        ctx.globalAlpha=1;
      }
      for(let i=-6;i<=6;i+=4)box(x+i,t-13,1,11,13);
      for(let i=-10;i<=10;i+=4)box(x+i,t-6,1,4,13);
      box(x-10,t-7,21,1,13);box(x-8,t-15,17,2,13);
      for(let i=0;i<6;i++){
        box(x-1-i,t-21+i,i*2+3,1,23);
        box(x-1-i,t-21+i,i+2,1,22);
      }
      box(x,t-27,1,6,13);box(x-1,t-26,3,2,13);
    }
    lighthouse(tower,base);
    for(let i=0;i<6;i++) {
      let x=tower-10-i*5,y=base+3+i*2;
      box(x,y-5,1,6,13);line(x,y-4,x+5,y-6,13);
    }
    for(let i=0;i<15;i++)pine(tower+48+random()*90,115,18+random()*54);
    cliff(tower-42, Math.max(110,W-tower+42),117,false);
    cliff(-72,Math.max(93,W*.27),144,false);
    // 近景草丛、花、海岸礁石。每帧使用相同种子，拖动时没有随机闪点。
    for(let i=0;i<W*.68;i++) {
      const dx=random()**1.4, side=i%2===0, x=side?W-dx*W*.25:dx*W*.145;
      const y=Math.round((side?133:152)+dx*26+random()*24);
      const h=Math.round(2+random()*8);
      line(x,y,x-3,y-h,pick([13,17,18,25]));
      if (i%3===0) box(x-3,y-h,2,2,pick([22,19,20]));
    }
  }
  return {paint};
})();
