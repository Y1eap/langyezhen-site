/* Twelve motion studies for Langyezhen. All textures, shots and type come from this site. */
(()=>{
'use strict';
const studies=[
 ['01','成片为印','Frame by frame',2940,.545,'作品从不同景深飞入，合成标题中央的 ×，带出平台和实战课。','20 Years of Kategora','website-intro-20-years-of-kategora'],
 ['02','星环点亮','Orbital light',2530,.514,'光沿银紫球的切面跑过，刻度和星尘依次亮起，最后接到可拖动的球体。','Anime.js','header-animation-anime-js'],
 ['03','像素扩散','Pixel field',2380,.472,'三个关键帧点亮球形标志，排成起伏的方阵，逐格透出首页。','Lama Lama','intro-animation-from-our-icon-logo-lama-lama-1'],
 ['04','水下倒影','Still water',2920,.562,'一束光掠过深蓝水面，涟漪打散倒影，朗夜帧从地平线上浮现。','Cosmic Enterprises','interactive-lake-cosmic-enterprises'],
 ['05','黑白片头','Negative space',2210,.442,'明暗交替的光栅扫过片名。最后几根细线消失，画面从中间打开。','Siena Film Foundation','brand-intro-animation-siena-film-foundation'],
 ['06','光影长廊','After dark',3000,.603,'镜头穿过红蓝灯带，水面映出片名。视线转正，穿出长廊进入首页。','Active Theory v4','active-theory-interactive-intro-page'],
 ['07','剪辑蓝图','Blueprint',2810,.487,'先画出播放器与时间线，再沿播放头把线稿变成你实际使用的剪辑台。','Heron AI','preloader-heron-ai'],
 ['08','旋转影展','Film carousel',2830,.555,'第一帧从侧面转向镜头，整排成片在身后展开，镜头推入中央的作品。','A24','preloader-hero-a24'],
 ['09','星尘引力','Gravity',3050,.565,'「朗夜帧」从星光中浮现，笔画散成细小的星尘，沿轨道聚成一颗球，落在首页的银紫色标志上。','Star Atlas','star-atlas-immersive-digital-experience'],
 ['10','粒子片名','Frame signature',2440,.495,'星尘从一条时间线升起，在空中写出「朗夜帧」，随后随播放头散开。','Humanise Digital','loader-into-a-particle-burst-humanise-digital'],
 ['11','液态金属','Mercury',2720,.367,'银色液滴相互吸引，收成一颗带着紫色切线的金属球，落在首页标志上。','digital of things','liquid-drops-intro-digital-of-things-2'],
 ['12','水膜显影','Liquid frame',2860,.59,'水膜包住真实成片。小水滴相继融入边缘，折射的画面铺满视野。','KATE.FM','words-into-water-kate-fm']
];
const choices=studies.map(([id,title,en,ms,cover,desc,name,slug])=>({
  id,title,en,ms,cover,desc,study:true,refs:[['Awwwards · '+name,'https://www.awwwards.com/inspiration/'+slug]]
}));
const movies={
 '04':['media/cut-04.mp4','media/cut-04-p.mp4'],
 '06':['media/cut-06.mp4','media/cut-06-p.mp4'],
 '11':['media/cut-11.mp4','media/cut-11-p.mp4'],
 '12':['media/cut-12.mp4','media/cut-12-p.mp4']
};
const posters={
 '04':['assets/cut-04.webp','assets/cut-04-p.webp'],
 '06':['assets/cut-06.webp','assets/cut-06-p.webp'],
 '11':['assets/cut-11.webp','assets/cut-11-p.webp'],
 '12':['assets/cut-12.webp','assets/cut-12-p.webp']
};
const {PI,abs,cos,sin,sqrt,exp,min,max,pow,round,floor,hypot}=Math, TAU=2*PI;
const sat=v=>max(0,min(v,1)),mix=(a,b,t)=>a+(b-a)*t;
const ease=(a,b,v)=>{const p=sat((v-a)/(b-a));return p*p*(3-2*p)};
const smooth=(a,b,v)=>{const p=sat((v-a)/(b-a));return p*p*p*(p*(p*6-15)+10)};
const out=(a,b,v)=>1-(1-sat((v-a)/(b-a)))**3;
const chinese='"PingFang SC","Microsoft YaHei","Noto Sans SC",sans-serif';
const cardImages=['assets/release/m02.webp','media/compact/identity-grid.webp','assets/release/m21.webp','media/compact/resonance-grid.webp','assets/release/m01.webp','assets/release/m12.webp','assets/release/m22.webp','media/compact/beat-grid.webp'];
function anchors(host,box){
  const phone=box.width/box.height<.78;
  function coords(selector,fallback){
    const node=host.closest('#shutter')&&document.querySelector(selector);
    const r=node&&node.getBoundingClientRect();
    return r?.width>1?[(r.left-box.left+r.width*.5)/box.width,(r.top-box.top+r.height*.5)/box.height,r.width/box.width]:fallback;
  }
  return {phone,orb:coords('#touch-core',phone?[.5,.717,.543]:[.715,.483,.304]),cross:coords('#main-title i',phone?[.5,.243]:[.278,.379])};
}

// The physical cameras are rendered offline. Let native media time drive seeking and scrubbing.
function cinematic(host,choice){
  const plate=document.createElement('span'),id=choice.id,landing=!!host.closest('#shutter');
  const video=landing&&window.lyShot?window.lyShot:document.createElement('video');
  if(landing)delete window.lyShot;
  plate.className='cut-plate';video.className='ly-ident';
  plate.setAttribute('aria-hidden','true');
  video.preload='auto';video.muted=video.defaultMuted=video.playsInline=true;
  video.disablePictureInPicture=true;video.tabIndex=-1;
  video.setAttribute('playsinline','');
  const vertical=host.clientWidth/Math.max(1,host.clientHeight)<.78;
  const src=movies[id][vertical?1:0];
  if(video.getAttribute('src')!==src){
    video.poster=posters[id][vertical?1:0];
    video.src=src;
  }
  plate.append(video);host.replaceChildren(plate);
  let geo,w,h,diameter,duration=choice.ms/1000,t=0,disposed=false,serial=0,failed=false,waiting=0;
  const ready=new Promise(resolve=>{
    if(video.readyState>=2||video.error)return resolve();
    for(const name of ['loadeddata','abort','error'])video.addEventListener(name,resolve,{once:true});
  });
  function resize(){
    const box=host.getBoundingClientRect();
    w=max(1,box.width);h=max(1,box.height);geo=anchors(host,box);
    const ratio=vertical?9/16:16/9;
    const visibleH=max(h,w/ratio);
    diameter=visibleH*(vertical?.228:.442);
    video.width=round(w);video.height=round(h);paint(t);
  }
  function paint(value){
    t=sat(value);
    const e=smooth(.715,.986,t),at=(a,b)=>ease(a,b,t);
    let x=0,y=0,scale=1;
    let mask='none',alpha=1-at(.803,.984);
    if(id==='11'){
      const move=smooth(.544,.858,t);
      x=(geo.orb[0]-.5)*w*move;y=(geo.orb[1]-.5)*h*move;
      scale=mix(1,w*geo.orb[2]/diameter,move);
      alpha=1-at(.697,.933);
      if(t>.634&&t<.932){
        const r=mix(max(w,h)*1.2,0,at(.637,.936));
        mask='radial-gradient(circle at '+(x+w/2)+'px '+(y+h/2)+'px,black '+r*.78+'px,transparent '+r+'px)';
      }
    }else if(id==='04'){
      if(t>.693){
        const r=at(.692,.989)*hypot(w,h)*.74;
        mask='radial-gradient(circle at 50% 58%,transparent '+r*.74+'px,#000 '+r+'px)';
      }
      scale=1+.135*e;
    }else if(id==='06'){
      scale=1+e*.82;
      const r=e*152;
      if(e>0)mask='radial-gradient(ellipse at 50% 46%,transparent '+r*.54+'%,#000 '+r+'%)';
    }else{
      scale=1+e*.26;
      if(t>.723){
        const sweep=at(.723,.991)*150;
        mask='linear-gradient(111deg,transparent '+(sweep-47)+'%,black '+sweep+'%)';
      }
    }
    plate.style.maskImage=mask;
    plate.style.opacity=alpha;
    video.style.transform='translate3d('+x+'px,'+y+'px,0) scale('+scale+')';
  }
  function seek(value){
    const dest=sat(value)*duration;
    if(!video.error&&abs(video.currentTime-dest)>.002)video.currentTime=dest;
    paint(value);
  }
  function pause(){serial++;video.pause()}
  function play(speed=1){
    const attempt=++serial;failed=false;waiting=performance.now();
    if(video.ended||t>=1)seek(0);
    video.playbackRate=speed;video.muted=true;
    video.play().catch(()=>{if(!disposed&&attempt===serial)failed=true});
  }
  function progress(){
    if(video.error||failed||video.ended)return 1;
    if(!landing&&!video.currentTime&&performance.now()-waiting>7500)return 1;
    return sat(video.currentTime/duration);
  }
  function destroy(){disposed=true;pause();video.removeAttribute('src');video.load();plate.remove()}
  resize();
  return {choice,canvas:video,ready,resize,seek,paint,play,progress,pause,destroy};
}
function create(host,choice){
  if(movies[choice.id])return cinematic(host,choice);
  const canvas=document.createElement('canvas');
  canvas.className='ly-ident';canvas.setAttribute('aria-hidden','true');
  host.replaceChildren(canvas);
  const c=canvas.getContext('2d',{alpha:true});
  const textures={'01':cardImages,'02':['assets/orbit.webp'],'07':['assets/release/desks/timeline.jpg'],'08':cardImages};
  const images=(textures[choice.id]||[]).map(src=>{const img=new Image();img.decoding='async';img.src=src;return img});
  const ready=Promise.all(images.map(img=>img.decode().catch(()=>{})));
  const usable=img=>img?.complete&&img.naturalWidth>1;
  let W,H,S,R,phone,bead,join,dead=false,T=0,seed=1782;
  const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const items=(length,fn)=>Array.from({length},(_,i)=>fn(i));
  const fill=(color,x=-W/2,y=-H/2,w=W,h=H)=>{c.fillStyle=color;c.fillRect(x,y,w,h)};
  function grad(g,...stops){for(const [a,color] of stops)g.addColorStop(a,color);return g}
  function line(x,y,X,Y,color,weight=1){
    c.strokeStyle=color;c.lineWidth=weight;c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke();
  }
  function glow(x,y,w,h,color,a=1,angle=0){
    if(a<.001||min(w,h)<.01)return;
    c.save();c.globalAlpha*=sat(a);c.translate(x,y);c.rotate(angle);c.scale(w,h);
    const g=grad(c.createRadialGradient(0,0,0,0,0,1),[0,color],[.33,color+'8c'],[.62,color+'30'],[1,color+'00']);
    fill(g,-1,-1,2,2);c.restore();
  }
  function spark(x,y,k,a=1,color='#9782ff'){
    c.save();c.globalCompositeOperation='lighter';
    glow(x,y,147*k,4*k,color,a*.77);glow(x,y,62*k,49*k,color,a*.62);
    glow(x,y,24*k,22*k,'#f0dcff',a*.72);glow(x,y,7*k,7*k,'#fffdff',a);
    c.restore();
  }
  function text(word,x,y,sz,spacing,color,weight=600,family=chinese){
    c.font=weight+' '+sz+'px '+family;c.textAlign='center';c.textBaseline='middle';
    c.fillStyle=color;
    if('letterSpacing' in c){
      c.letterSpacing=spacing+'px';c.fillText(word,x+spacing/2,y);c.letterSpacing='0px';
    }else{
      const glyphs=Array.from(word),bounds=glyphs.map(l=>c.measureText(l).width);
      let pos=x-(bounds.reduce((x,y)=>x+y,0)+(glyphs.length-1)*spacing)*.5;
      glyphs.forEach((l,i)=>{c.fillText(l,pos+bounds[i]*.5,y);pos+=bounds[i]+spacing});
    }
  }
  function pill(x,y,w,h,r=0){
    c.beginPath();
    if(r>0&&c.roundRect)c.roundRect(x,y,w,h,r);else c.rect(x,y,w,h);
  }
  function fit(img,x,y,w,h){
    if(!usable(img))return fill('#25213b',x,y,w,h);
    const a=img.naturalWidth,b=img.naturalHeight;
    const k=min(a/w,b/h),u=w*k,v=h*k;
    c.drawImage(img,(a-u)/2,(b-v)/2,u,v,x,y,w,h);
  }
  function fade(amount){
    if(amount<=0)return;
    c.save();c.globalCompositeOperation='destination-out';c.globalAlpha=sat(amount);
    fill('#000');c.restore();
  }
  function hole(x,y,r,stretch=1){
    if(r<.02)return;
    c.save();c.translate(x,y);c.scale(1,stretch);c.globalCompositeOperation='destination-out';
    const g=grad(c.createRadialGradient(0,0,0,0,0,r),[0,'#000'],[.86,'#000'],[1,'#0000']);
    fill(g,-r,-r,r*2,r*2);c.restore();
  }
  let store;

  // 01. The focal plane moves through an ordered stack, finishing at the title separator.
  function mosaic(t){
    const fadeIn=out(0,.24,t),hold=ease(.39,.64,t),exit=smooth(.621,.947,t);
    const scale=phone?.83:1;
    fill('#efede7');
    glow(-W*.09,-H*.15,W*.68,H*.72,'#fffefa',.92);
    if(!store)store=items(120,i=>{
      const arm=i%4,j=floor(i/4),u=(j+1)/30;
      const a=(arm*2+1)*PI*.25;
      const w=42+rand()*22,r=-5+u*297,k=(rand()-.5)*34;
      return {x:cos(a)*r-sin(a)*k,y:sin(a)*r+cos(a)*k,w,
        tx:(rand()-.5)*1500,ty:(rand()-.5)*940,z:rand(),a:(rand()-.5)*1.63,
        tilt:rand()*.24-.12,rz:rand()*2.8+.6,delay:.127*rand()+u*.071,
        img:images[(i*5+floor(rand()*3))%images.length]};
    }).sort((a,b)=>a.z-b.z);
    c.save();c.globalAlpha=ease(.15,.413,t)*(1-ease(.58,.725,t));
    if(!phone){
      text('AI 一体化剪辑平台',-W*.295,0,26,.65,'#17151c',620);
      text('AI 实战课',W*.299,0,28,1,'#17151c',620);
    }else{
      text('AI 一体化剪辑平台',0,-256,34,1,'#17151c');
      text('AI 实战课',0,253,37,1,'#17151c');
    }
    text('LANGYEZHEN',0,phone?-H*.374:-286,13,5.2,'#595866',600,'Arial,sans-serif');
    c.restore();
    c.save();
    c.translate(join.x*exit,join.y*exit);
    const zoom=scale*(1-.948*exit);
    c.scale(zoom,zoom);
    c.rotate((1-hold)*.098+(1-fadeIn)*.11);
    for(const p of store){
      const settle=smooth(p.delay-.055,.404+p.delay,t),q=1-settle;
      const depth=1/(1-q*(.46+.443*p.z));
      const x=mix(p.tx,p.x,settle)*depth,y=mix(p.ty,p.y,settle)*depth;
      const w=p.w*depth*(.98+1.51*q),h=w*.595;
      if(abs(x)*zoom>W*.55+w||abs(y)*zoom>H*.55+w)continue;
      c.save();
      c.translate(x,y);c.rotate(p.a*q+p.tilt);
      c.scale(max(.048,abs(cos(q*p.rz))),1);
      c.globalAlpha=min(1,.65+fadeIn*.35)*(1-ease(.806,.92,t));
      fill('#24212c14',-w*.49,-h*.47+3,w,h);
      fill('#fcfaf4',-w*.514,-h*.523,w*1.028,h*1.046);
      fit(p.img,-w/2,-h/2,w,h);
      if(q>.04)fill('rgba(255,252,250,'+(q*.31)+')',-w/2,-h/2,w,h);
      c.restore();
    }
    c.restore();
    fade(ease(.73,.927,t));
    if(t>.71&&t<.99){
      c.save();c.globalAlpha=ease(.71,.86,t)*(1-ease(.926,.993,t));
      c.translate(join.x*exit,join.y*exit);c.rotate(PI*.25);
      const r=(1-exit)*59+13;
      fill('#c3afff',-r,-1.5,2*r,3);fill('#c3afff',-1.5,-r,3,2*r);c.restore();
    }
  }
  // 02. A point on each orbit passes behind the mark for half of its path.
  function orbital(t){
    const charge=out(.024,.4,t),travel=smooth(.418,.763,t),collapse=ease(.57,.902,t);
    const intro=ease(.024,.312,t),rise=1-out(.02,.6,t);
    const x=bead.x*travel,y=bead.y*travel;
    const r=mix((phone?173:186)*(1.17-.17*charge),bead.d/2,travel);
    const face=images[0];
    if(!store)store=items(896,()=>[rand()*TAU,rand(),rand(),rand()]);
    fill('#04040a');
    glow(x,y,r*3.9,r*2.4,'#29165b',.32);
    c.save();c.translate(x,y);
    const light=(t*1.27-.62)*TAU;
    const point=(a,k=1,ax=.285)=>[cos(a)*r*k,sin(a)*r*k*ax];
    function rings(front){
      c.save();
      c.rotate(-.354-.16*rise+.044*sin(t*5));
      const enter=out(.0,.357,t);
      for(let layer=0;layer<6;layer++){
        const f=layer/5;
        const k=mix(1.81+f*.41,1.53,collapse)+rise*.63;
        const tilt=.219+.133*f+.087*rise;
        const start=front?0:-PI;
        const end=start+PI;
        const draw=ease(.003+f*.049,.43+f*.119,t);
        c.strokeStyle=['#b8dfff','#9786f7','#efe6ff','#9269fa','#6be0f8','#f4f5ff'][layer];
        c.globalAlpha=(layer===2?.75:.29)*draw;
        c.lineWidth=layer===2?1.55:.7;
        c.beginPath();c.ellipse(0,0,r*k,r*k*tilt,0,start,end);c.stroke();
        for(let i=0;i<122;i++){
          const a=start+i/122*PI;
          const dist=1-cos(a-light-f*.42);
          if(dist>.67)continue;
          c.beginPath();c.ellipse(0,0,r*k,r*k*tilt,0,a,a+PI/121);
          c.globalAlpha=exp(-dist*6.5)*enter;
          c.lineWidth=layer===2?3:1.1;c.stroke();
        }
      }
      c.globalCompositeOperation='lighter';
      c.fillStyle='#afa2ff';
      for(const [a,z,b,h] of store){
        const phi=a+t*(1.18+z*.53);
        if((sin(phi)>0)!==front)continue;
        const l=(z-.5)*(.65+rise);
        const [px,py]=point(phi,2.023-.46*collapse+l,.271+(h-.5)*.17);
        const rad=.54+b*b*1.79;
        c.globalAlpha=enter*(.1+.62*h)*(.6+.36*sin(a*6.+t*14.));
        c.fillRect(px,py+(z-.5)*14,rad,rad);
      }
      for(let f=0;f<3;f++){
        const phase=light+f*2.09;
        if((sin(phase)>0)!==front)continue;
        const [px,py]=point(phase,2.012-.456*collapse,.27);
        c.globalAlpha=.98;spark(px,py,.79-f*.14,enter,['#9070ff','#4ebfff','#edacff'][f]);
      }
      c.restore();
    }
    rings(false);
    c.save();
    const [u,v]=[r/.269,r/.269/1.5];
    c.globalAlpha=intro;
    c.beginPath();c.arc(0,0,r*1.012,0,TAU);c.clip();
    if(usable(face)){
      c.rotate(-rise*.39);
      c.drawImage(face,-u*.5,-v*.432,u,v);
    }else{
      const disk=grad(c.createRadialGradient(r*.51,-r*.6,0,0,0,1.25*r),[0,'#eeeaff'],[.44,'#544c89'],[.8,'#120924'],[1,'#523e93']);
      fill(disk,-r,-r,2*r,2*r);
    }
    c.globalCompositeOperation='source-atop';
    const shine=(smooth(.18,.672,t)-.5)*r*3;
    c.rotate(.32);c.globalCompositeOperation='screen';
    glow(shine,0,r*.32,r*1.94,'#c6c1ff',.65*(1-travel));c.restore();
    rings(true);
    c.save();c.globalAlpha=charge*(1-ease(.437,.696,t));
    const rad=(phone?252:280);
    for(let k=0;k<180;k++){
      if(k>charge*180)continue;
      const a=TAU*k/180+light*.06,sz=k%15===0?9:k%5===0?5:2.5;
      line(cos(a)*(rad-sz),sin(a)*(rad-sz),cos(a)*rad,sin(a)*rad,k%15===0?'#ddd2ffbc':'#aaa0f44d',.98);
    }
    c.restore();c.restore();
    fade(ease(.694,.936,t));
  }
  // 03. A registered pixel mask becomes a travelling relief, then opens from the centre.
  function matrix(t){
    const open=out(.06,.421,t),pulse=smooth(.32,.684,t),exit=smooth(.626,.937,t);
    const pitch=mix(28.5,10.5,pulse),cols=Math.ceil(W/pitch/2),rows=Math.ceil(H/pitch/2);
    fill('#08090c');
    glow(0,0,447,368,'#1f2845',pulse*.42);
    const shades=['#6b5cf6','#987aef','#b8a0ff','#d8cbff','#dddffc','#e8f5ff','#fff'];
    const hs=pitch*.48;
    for(let j=-rows;j<=rows;j++){
      for(let i=-cols;i<=cols;i++){
        const x=i*pitch,y=j*pitch;
        const dx=x*.9397-y*.342,dy=x*.342+y*.9397;
        const r=hypot(dx,dy),icon=r<153&&abs(abs(dy)-42)>10;
        const cut=abs(dy)<33;
        const wave=sin(dx*.018+cos(dy*.021+4*t)*1.12-t*11)+cos(dy*.019+sin(x*.016-t*6)-r*.017+9*t);
        const amt=sat(.5+wave*.245);
        const light=exp(-abs(r-pulse*R*.977)*.022);
        const grow=ease(.04,.31,open*1.3-r*.00237+(i+j)*.009);
        const shade=icon?mix(cut?.38:.98,.59+.41*amt,pulse):(.22+.78*amt)*pulse;
        let k=(icon?(.6+.3*amt)*grow:0)+(!icon?pulse*amt**2*.56:0)+.11*light;
        if(t<.139&&j===0&&abs(i)<=1)k=max(k,ease(0,.06,t));
        const b=hs*k;
        if(b<.24)continue;
        c.fillStyle=shades[min(6,floor(6*shade+.86*light))];
        c.globalAlpha=icon?.96:.33+.53*light;
        c.fillRect(x-b,y-b,b*2,b*2);
      }
    }
    c.globalAlpha=1;
    if(exit>0){
      c.save();c.globalCompositeOperation='destination-out';
      for(let i=-cols;i<=cols;i++){
        const x=i*pitch;
        const h=round(ease(0,.72,exit-abs(x)/W*.26+.035*cos(i*.57))*H*.55/pitch)*pitch;
        fill('#000',x-pitch*.55,-h,pitch*1.12,h*2);
      }c.restore();
    }
    fade(ease(.738,.977,t));
  }
  // 05. Invert the wordmark in place with the film gate, keeping the letter edges razor sharp.
  function negative(t){
    const exit=smooth(.666,.966,t),open=out(0,.309,t);
    const unit=phone?27:36;
    const size=phone?131:179;
    const ink='#101010',paper='#faf7f0';
    fill(paper);
    c.save();c.globalAlpha=open;
    c.scale(1.21-.21*open,1.21-.21*open);
    text('朗夜帧',0,-10,size,5+34*(1-open),ink,850);
    text('LANGYEZHEN',0,size*.683,phone?14:17,11,ink,650,'Arial,sans-serif');
    c.restore();
    c.save();c.beginPath();
    for(let i=-Math.ceil(.5*W/unit);i<=Math.ceil(.5*W/unit);i++){
      const x=unit*i;
      const n=ease(.078,.585,t-.174*x/W-.043*sin(i*.29));
      c.rect(x-unit*n*.5,-H*.5,unit*1.05*n,H);
    }
    c.clip();
    fill(ink);
    text('朗夜帧',0,-10,size,5+34*(1-open),paper,850);
    text('LANGYEZHEN',0,size*.683,phone?14:17,11,paper,650,'Arial,sans-serif');
    c.restore();
    if(exit>0){
      c.save();c.globalCompositeOperation='destination-out';
      const distance=(W+H*.22)*.5*exit;
      c.rotate(-.105);fill('#000',-distance,-R*.7,2*distance,R*1.4);c.restore();
    }
    fade(ease(.82,.979,t));
  }

  // 07. A single scanned drawing, aligned to the panels of the production editor.
  function blueprint(t){
    const lineIn=out(.015,.469,t),scan=smooth(.328,.72,t),exit=smooth(.694,.98,t);
    const turn=1-smooth(.007,.51,t);
    const w=phone?560:834,h=w*.6;
    const lift=mix(1+turn*.51,.803,scan);
    const ink='#293753';
    fill('#ebeff3');
    c.save();
    c.translate(turn*104,turn*32);
    c.rotate(-.19*turn+.035*exit);
    const k=lift+exit*(phone?4.7:2.96);
    c.scale(k,k);
    const pitch=w/40;
    c.globalAlpha=(1-ease(.47,.741,t))*.55;
    for(let i=-61;i<=61;i++){
      const p=i*pitch;
      line(-R*2,p,R*2,p,i%5?'#cbd3da':'#a2afbe',.59);
      line(p,-R*2,p,R*2,i%5?'#cbd3da':'#a2afbe',.59);
    }
    c.translate(-w*.5,-h*.5);
    c.globalAlpha=1;
    function trace(x,y,a,b,r,shift,color=ink,weight=1){
      const per=2*(a*w+b*h);
      const p=out(shift,shift+.32,t);
      if(p<.001)return;
      pill(x*w,y*h,a*w,b*h,r);
      c.lineWidth=weight;c.strokeStyle=color;c.setLineDash([per*p,per*2]);c.stroke();c.setLineDash([]);
    }
    function hair(x,y,u,v,off=0){
      const k=out(off,off+.36,t);line(w*x,h*y,w*mix(x,u,k),h*mix(y,v,k),ink,.79);
    }
    c.save();c.globalAlpha=1-ease(.446,.7,t);
    for(const x of [0,.132,.59,.808,1])hair(x,-.96,x,1.92,.06*abs(x-.5));
    for(const y of [0,.051,.662,1])hair(-1,y,2,y,.1*y);
    for(const x of [0,1])for(const y of [0,1]){
      const l=lineIn*7;
      line(x*w-l,y*h,x*w+l,y*h,'#2961fd',1.6);line(x*w,y*h-l,x*w,y*h+l,'#2961fd',1.6);
    }
    text('LANGYEZHEN    /    STUDIO',w*.5,-36,13,3,'#223450',550,'Arial,sans-serif');
    text('1920  ×  1080',w*.5,h+31,12,1.4,ink,550,'Consolas,monospace');
    c.restore();
    trace(0,0,1,1,10,.005,ink,1.56);
    trace(.009,.066,.121,.581,8,.101);trace(.142,.066,.441,.581,8,.082);
    trace(.593,.066,.202,.581,8,.143);trace(.807,.066,.184,.918,9,.15);
    trace(.009,.662,.786,.322,8,.116);
    trace(.155,.158,.417,.384,1,.108);
    hair(.155,.158,.572,.542,.113);hair(.155,.542,.572,.158,.118);
    for(let i=0;i<6;i++){
      const x=.022+i%2*.055,y=.166+floor(i/2)*.135;
      trace(x,y,.045,.103,3,.101+i*.012);
    }
    for(let i=0;i<9;i++){
      trace(.608,.144+.05*i,.171,.028,3,.171+.011*i,'#607b9a',.91);
      hair(.822,.219+.047*i,.968-.019*(i%3),.219+.047*i,.132+i*.013);
    }
    for(let y=0;y<5;y++){
      const a=.758+y*.04;
      hair(.021,a,.779,a,.077*y);
      for(let x=0;x<7;x++){
        const b=.102+x*.096;
        trace(b,a-.026,.06+.032*abs(sin(x*8+y)),.025,2,.07+.011*x+.017*y,'#355da5',.84);
      }
    }
    const head=scan*(w+40)-20;
    if(scan>0){
      c.save();c.beginPath();c.rect(-2,-2,head+2,h+4);c.clip();
      pill(0,0,w,h,9);c.clip();fit(images[0],0,0,w,h);
      c.restore();
      if(head<w){
        glow(head,h*.5,38,h*.77,'#3d85ff',.32);
        line(head,-24,head,h+24,'#1d63ff',1.6);
        fill('#1d63ff',head-4,-24,8,9);
      }
    }
    c.restore();
    fade(ease(.754,.941,t));
  }
  // 08. Project the two edges of each card in camera space, including its thickness.
  function carousel(t){
    const ink='#08080a',open=smooth(.0,.393,t),fan=smooth(.19,.612,t),zoom=smooth(.619,.944,t);
    fill(ink);
    glow(0,-32,W*.66,H*.775,'#242234',.76);
    const width=phone?398:527,h=width*.5625,dist=1102;
    c.save();c.translate(0,mix(-10,14,fan));c.rotate(-.102*(1-fan));
    for(let i of [-4,4,-3,3,-2,2,-1,1,0]){
      const side=Math.sign(i),n=abs(i),reveal=i?ease(.19+n*.023,.49+n*.025,t):1;
      if(reveal<.001)continue;
      const theta=i?side*(.102+(1-fan)*1.4+fan*.83+zoom*.62):1.534*(1-open)-.141*sin(t*PI)*(1-zoom);
      const z=dist+fan*n*163+74*n+zoom*(i?240:-834);
      const x=(i?.965*width*side+(n-1)*width*.358*side:0)*fan+(i?side*zoom*width*.99:0);
      const y=(n*4+sin(i*1.9)*9)*fan;
      const wd=width*(1+.11*(1-fan));
      const edge=u=>{
        const d=z+wd*u*sin(theta),k=dist/d;
        return {x:(x+u*cos(theta)*wd)*k,top:(y-h*.5)*k,bottom:(y+h*.5)*k,k};
      };
      const l=edge(-.5),r=edge(.5);
      if(r.x<-W*.54||l.x>W*.54)continue;
      c.save();c.globalAlpha=reveal;
      const img=images[(i+8)%8];
      const sideSize=abs(sin(theta))*12*max(l.k,r.k);
      const a=theta>0?l:r;
      fill('#39394a',a.x-(theta>0?sideSize:0),a.top,sideSize+1,a.bottom-a.top);
      line(a.x,a.top,a.x,a.bottom,'#ddd9fb',1.17);
      c.beginPath();c.moveTo(l.x,l.top);c.lineTo(r.x,r.top);c.lineTo(r.x,r.bottom);c.lineTo(l.x,l.bottom);c.closePath();
      c.save();c.clip();
      if(usable(img)){
        const slices=abs(theta)<.033?1:32;
        for(let k=0;k<slices;k++){
          const f=k/slices,from=edge(f-.5),to=edge((k+1)/slices-.5);
          c.drawImage(img,f*img.naturalWidth,0,img.naturalWidth/slices,img.naturalHeight,from.x,from.top,max(.3,to.x-from.x+.73),from.bottom-from.top);
        }
      }
      if(i)fill('rgba(8,7,18,'+min(.72,.16+n*.094)+')');
      const xx=mix(l.x-156,r.x+156,ease(.064,.518,t));
      const shine=grad(c.createLinearGradient(xx-120,0,xx+120,42),[0,'#ffffff00'],[.5,'#efeaff48'],[1,'#ffffff00']);
      fill(shine);
      c.restore();c.strokeStyle='#eeeff863';c.lineWidth=.9;c.stroke();
      c.restore();
    }
    c.restore();
    c.save();c.globalAlpha=ease(.21,.421,t)*(1-ease(.599,.745,t));
    text('LANGYEZHEN',0,-h*.5-62,15,6,'#c4bfdb',550,'Arial,sans-serif');
    text('朗夜帧',0,h*.5+83,34,6,'#ecebf7',640);
    c.restore();
    fade(ease(.772,.977,t));
  }
  // Sample the actual wordmark once. The very same points leave the strokes,
  // wrap around the sphere, and arrive on the live homepage emblem.
  function wordDust(){
    const mask=document.createElement('canvas');mask.width=444;mask.height=170;
    const pen=mask.getContext('2d',{willReadFrequently:true});
    pen.fillStyle='#fff';pen.font='700 116px '+chinese;
    pen.textAlign='center';pen.textBaseline='middle';
    for(let i=0;i<3;i++)pen.fillText('朗夜帧'[i],222+132*(i-1),85);
    const pixels=pen.getImageData(0,0,444,170).data;
    const dots=[];
    for(let y=0;y<170;y++)for(let x=0;x<444;x++){
      if(pixels[(y*444+x)*4+3]>115)dots.push([x-222,y-85]);
    }
    const count=phone?4400:6670;
    return items(count,i=>{
      const y=(i+.5)*2/count-1,angle=2.39996323*i,r=sqrt(1-y*y);
      const p=dots[floor(rand()*dots.length)]||[0,0];
      const phase=rand()*TAU;
      return [r*cos(angle),y,r*sin(angle),rand(),rand(),cos(phase),sin(phase),p[0],p[1]];
    });
  }
  const landing09=choice.id==='09'&&!!host.closest('#shutter');
  const root=document.documentElement;
  function sphere(t){
    store??=wordDust();
    const expansion=out(.225,.55,t),land=smooth(.52,.819,t);
    const rad=phone?222:237,markScale=(phone?.905:1)*(1+.048*ease(0,.32,t));
    const daylight=smooth(.288,.491,t)*(1-smooth(.641,.864,t));
    const wash=ease(.225,.445,t),ink=ease(.646,.845,t);
    const a=1.39*(1-expansion)+.87*t+.27;
    const ca=cos(a),sa=sin(a),tilt=-.349,ct=cos(tilt),st=sin(tilt);
    const x=mix(0,bead.x,land),y=mix(0,bead.y,land);
    const radius=mix(rad*(.51+.49*expansion),bead.d*.51,land);
    fill('#070610');
    c.globalAlpha=daylight;fill('#f3f0ea');
    // Pass through indigo, keeping the orbit bright as the light field recedes.
    const dusk=daylight*(1-daylight)*4;
    c.globalAlpha=.91*dusk;fill('#302651');c.globalAlpha=1;
    glow(x,y,rad*1.93,rad*1.66,'#8d76fd',.27*dusk,tilt);
    const light=1-daylight-ink,flare=sin(PI*wash);
    glow(0,0,620,345,'#493490',(.42+.41*flare)*max(0,light),tilt);
    glow(0,0,492,164,'#6b68ca',.28*(1-wash),tilt);
    glow(0,0,724,492,'#d3ceff',.76*flare);
    glow(0,0,424,355,'#fff2e7',.84*flare);
    glow(x,y,rad*1.7,rad*.8,'#8061ed',ink*.15,tilt);
    const color=(a,b)=>'rgb('+a.map((v,i)=>round(mix(v,b[i],daylight**2))).join(',')+')';
    const ramps=[
      color([171,169,242],[66,57,103]),color([209,182,255],[103,58,208]),
      color([250,222,249],[216,82,56]),color([167,119,252],[47,25,123]),
      color([232,235,255],[25,18,61]),color([193,201,255],[80,73,147])
    ];
    const alpha=1-ease(.821,.959,t),writing=ease(.147,.226,t);
    const move=sin(t*1.72),roll=cos(t*1.72);
    for(let i=0;i<store.length;i++){
      const [ix,iy,iz,depth,sp,ux,uy,dx,dy]=store[i];
      const sky=i%4===0,delay=.047*(dx/380+.5)+.045*sp;
      if(!sky&&!writing)continue;
      const path=sky?smooth(.109+.145*depth,.52+.052*depth,t):smooth(.191+delay,.48+delay,t);
      const band=abs(iy),cut=abs(band-.277)<.051&&sp>.03;
      if(cut&&path>=1)continue;
      const tx=ix*ca-iz*sa,z=iz*ca+ix*sa;
      const D=radius*(1+.026*(sp-.5)+.036*cos(iy*18+t*8)*(.96-depth))/(1-.135*z);
      let px=x+(tx*ct-iy*st)*D,py=y+(tx*st+iy*ct)*D;
      if(path<1){
        if(sky){
          const k=rad*(1.08+sp*2.34);
          const bx=k*(ux*roll-uy*move),by=k*(uy*roll+ux*move)*(.47+.47*depth);
          px=mix(bx*ct-by*st,px,path);py=mix(bx*st+by*ct,py,path);
        }else{
          const spread=4*path*(1-path)*rad*(.29+1.08*depth);
          px=mix(dx*markScale,px,path)+(ux-.29*uy)*spread;
          py=mix(dy*markScale,py,path)+uy*spread*.75;
        }
      }
      if(abs(px)>W*.5||abs(py)>H*.5)continue;
      const bright=.5+.5*z;
      const size=mix(sky?.64+sp*sp*1.53:1.83,1.05+1.94*sp*sp+.89*bright,path)*(phone?1.16:1);
      c.fillStyle=ramps[depth>.94?2:band<.246?(sp>.5?1:3):z>.2?(depth>.65?5:4):0];
      const power=sat((.27+.78*bright)*(.65+.56*depth)+.18);
      c.globalAlpha=alpha*(cut?1-path:1)*mix(sky?.28+.2*sin(sp*141+t*13):writing,power,path);
      c.fillRect(px-size*.5,py-size*.5,size,size);
    }
    c.globalAlpha=1;
    const word=1-ease(.185,.268,t);
    if(word>0){
      c.save();c.scale(markScale,markScale);c.globalAlpha=word;
      const pearl=grad(c.createLinearGradient(-181,-57,164,73),[0,'#e6e1ff'],[.37,'#fff'],[.75,'#e4deff'],[1,'#bbb0fd']);
      for(let i=0;i<3;i++)text('朗夜帧'[i],(i-1)*132,0,116,0,pearl,700);
      c.restore();
    }
    const orbit=ease(.39,.52,t)*(1-ease(.767,.908,t));
    if(orbit>0){
      c.save();c.translate(x,y);c.rotate(tilt);
      for(let i=0;i<4;i++){
        c.globalAlpha=orbit*(i===1?.6:.27);
        c.strokeStyle=i===1?ramps[1]:ramps[5];c.lineWidth=i===1?1.2:.6;
        c.beginPath();c.ellipse(0,0,radius*(1.51+.065*i),radius*(.32+.025*i),0,0,TAU);c.stroke();
      }
      const a=TAU*t*1.72;
      c.globalAlpha=orbit;c.beginPath();c.arc(radius*1.57*cos(a),radius*.34*sin(a),5.6,0,TAU);c.fillStyle=ramps[1];c.fill();
      c.restore();
    }
    if(landing09&&t>.715){
      root.style.setProperty('--arrival',ease(.74,.918,t));
      root.style.setProperty('--byline',ease(.782,.944,t));
      root.style.setProperty('--controls',ease(.813,.985,t));
    }
    fade(smooth(.742,.974,t));
  }
  function points(t){
    if(!store){
      const mask=document.createElement('canvas');mask.width=960;mask.height=312;
      const pen=mask.getContext('2d',{willReadFrequently:true});
      pen.font='800 225px '+chinese;pen.textAlign='center';pen.textBaseline='middle';pen.fillStyle='white';
      for(let i=0;i<3;i++)pen.fillText('朗夜帧'[i],480+(i-1)*253,145);
      const pixels=pen.getImageData(0,0,960,312).data;
      store=[];
      for(let y=0;y<312;y+=3)for(let x=0;x<960;x+=3){
        if(pixels[(y*960+x)*4+3]<105)continue;
        const a=rand()*TAU,z=rand();
        store.push([x-480+rand()-.5,y-156+rand()-.5,cos(a),sin(a),z,rand(),rand()]);
      }
    }
    const away=smooth(.6,.909,t),k=phone?.655:.937;
    fill('#05050a');
    glow(0,0,530,263,'#1b1841',.53);
    const shift=mix(-437,437,ease(.035,.816,t));
    c.save();c.scale(k,k);
    const dots=['#d6dbff','#baa2ff','#8e9aff','#ebecff','#f7eaff','#cc98f8'];
    c.globalCompositeOperation='lighter';
    for(const [x,y,u,v,z,m,g] of store){
      const delay=.112*(x/393+1)*.46+.1*m;
      const settle=smooth(delay,.294+delay,t);
      const split=smooth(.514+delay,.779+delay,t);
      const energy=(1-settle)+split;
      const ring=sin(settle*PI)*(71+z*254);
      const X=x+u*ring+(1-settle)*u*96+(1.35*z-.38)*split*267;
      const Y=y*settle*(1-split)+v*ring+(g-.5)*14*energy+v*sin(split*PI)*114;
      const a=.44+.5*g;
      const s=(2+1.34*m)*(1+energy*z);
      c.globalAlpha=sat(a*(1-.46*energy));
      c.fillStyle=dots[floor(z*6)];
      c.fillRect(X,Y,s,s);
    }
    c.globalAlpha=1;
    c.restore();
    c.save();c.scale(k,k);
    const light=1-ease(.17,.418,t)+away;
    line(-460,0,460,0,'rgba(168,147,251,'+(.73*light)+')',.9);
    spark(shift,0,1.18,.93*(1-ease(.805,.94,t)));
    c.globalAlpha=ease(.282,.468,t)*(1-ease(.535,.711,t));
    text('LANGYEZHEN',0,161,16,9,'#c5bded',600,'Arial,sans-serif');
    c.restore();
    if(away>.07)hole(0,0,R*away*1.84,.24+.62*away);
    fade(ease(.761,.929,t));
  }
  const render=({'01':mosaic,'02':orbital,'03':matrix,'05':negative,'07':blueprint,'08':carousel,'09':sphere,'10':points})[choice.id];
  function seek(t){
    if(dead)return;
    T=sat(t);c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,canvas.width,canvas.height);
    if(T>=1)return;
    c.setTransform(S,0,0,S,canvas.width*.5,canvas.height*.5);c.save();render(T);c.restore();
  }
  function resize(){
    const rect=host.getBoundingClientRect(),w=max(1,rect.width),h=max(1,rect.height);
    const dpr=min(2,window.devicePixelRatio||1,1800/max(w,h),sqrt(1780000/(w*h)));
    const geo=anchors(host,rect);phone=geo.phone;
    canvas.width=max(1,round(w*dpr));canvas.height=max(1,round(h*dpr));
    S=min(canvas.height/720,canvas.width/(phone?610:1120));W=canvas.width/S;H=canvas.height/S;R=hypot(W,H)*.57;
    bead={x:(geo.orb[0]-.5)*W,y:(geo.orb[1]-.5)*H,d:geo.orb[2]*W};
    join={x:(geo.cross[0]-.5)*W,y:(geo.cross[1]-.5)*H};
    seek(T);
  }
  resize();if(images.length)ready.then(()=>{if(!dead)seek(T)});
  return {choice,canvas,seek,resize,ready,needsImages:images.length>0,destroy(){dead=true;store=null;canvas.remove();
    if(landing09)for(const name of ['--arrival','--byline','--controls'])root.style.removeProperty(name)}};
}
// The review controls are opt-in. Public visitors with no review parameter see the normal home page.
const storageKey='lyz.selected-openings.v1';
function loadSaved(){
  try{
    const values=JSON.parse(localStorage.getItem(storageKey)||'[]');
    return Array.isArray(values)?values.filter(id=>typeof id==='string'):[];
  }catch{return []}
}
let selected=new Set(loadSaved());
function isSaved(id){return selected.has(id)}
function toggleSaved(id){
  if(selected.has(id))selected.delete(id);else selected.add(id);
  try{localStorage.setItem(storageKey,JSON.stringify([...selected]))}catch{}
  window.dispatchEvent(new Event('pickchange'));
}
addEventListener('storage',e=>{
  if(e.key===storageKey){selected=new Set(loadSaved());window.dispatchEvent(new Event('pickchange'))}
});
function review(options,show){
  const params=new URLSearchParams(location.search);
  if(params.get('review')!=='1'||!document.body.classList.contains('academy'))return;
  const first=options.find(x=>x.id===params.get('intro'))||options[0];
  const slice=(params.get('list')||'').split(',');
  const filtered=options.filter(x=>slice.includes(x.id));
  const picks=filtered.includes(first)?filtered:options.filter(x=>!!x.study===!!first.study);
  let at=picks.indexOf(first);
  const bar=document.createElement('div');
  bar.className='take-review';
  bar.setAttribute('role','group');bar.setAttribute('aria-label','首页开场试看');
  bar.innerHTML='<a class="back" href="openings.html">选片</a><button class="prev" aria-label="上一版"><svg viewBox="0 0 24 24"><path d="m15 5-7 7 7 7"/></svg></button><button class="repeat" aria-label="重播当前开场"><span></span><svg viewBox="0 0 24 24"><path d="M3 4v6h6M4 10a8 8 0 1 1 1 7"/></svg></button><button class="next" aria-label="下一版"><svg viewBox="0 0 24 24"><path d="m9 5 7 7-7 7"/></svg></button><button class="mark" aria-label="收藏当前开场"><svg viewBox="0 0 24 24"><path d="M6 3h12a1 1 0 0 1 1 1v17l-7-5-7 5V4a1 1 0 0 1 1-1Z"/></svg></button><button class="dismiss" aria-label="结束试看"><svg viewBox="0 0 24 24"><path d="m6 6 12 12m0-12L6 18"/></svg></button>';
  const get=sel=>bar.querySelector(sel),events=new AbortController(),signal=events.signal;
  const reduced=matchMedia('(prefers-reduced-motion:reduce)');
  function update(){
    const item=picks[at];
    get('.repeat span').textContent=item.id.toUpperCase()+' '+item.title;
    get('.mark').setAttribute('aria-pressed',String(isSaved(item.id)));
    get('.back').href='openings.html?intro='+item.id+(filtered.includes(first)?'&list='+picks.map(x=>x.id).join(','):'');
    for(const k of ['.prev','.next'])get(k).disabled=picks.length<2;
  }
  function switchTo(step){
    at=(at+step+picks.length)%picks.length;
    const id=picks[at].id;
    update();
    if(location.protocol!=='file:'){
      const href=new URL(location.href);href.searchParams.set('intro',id);
      history.replaceState(null,'',href);
    }
    if(!reduced.matches)show(id);
    else get('.repeat span').textContent='已减少动态效果';
  }
  function visibility(){bar.hidden=scrollY>innerHeight*.31}
  get('.mark').onclick=()=>toggleSaved(picks[at].id);
  get('.repeat').onclick=()=>switchTo(0);
  get('.prev').onclick=()=>switchTo(-1);get('.next').onclick=()=>switchTo(1);
  get('.dismiss').onclick=()=>{
    bar.remove();events.abort();
    if(location.protocol!=='file:'){
      const url=new URL(location.href);
      for(const param of ['review','list','intro'])url.searchParams.delete(param);
      history.replaceState(null,'',url);
    }
  };
  addEventListener('pickchange',update,{signal});
  addEventListener('scroll',visibility,{signal,passive:true});
  addEventListener('keydown',e=>{
    if(bar.hidden||e.altKey||e.ctrlKey||e.metaKey||document.querySelector('dialog[open]')||e.target.closest('input,textarea,#touch-core'))return;
    if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
      e.preventDefault();switchTo(e.key==='ArrowLeft'?-1:1);
    }
  },{signal});
  document.body.append(bar);update();visibility();
}
window.LYReel={choices,create,isSaved,toggleSaved,review};
})();
