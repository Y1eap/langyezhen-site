/* The entrance and the comparison player use this same time-sampled renderer.
   No remote textures, videos, fonts or third-party runtime are required. */
(()=>{
'use strict';
const choices=[
  {id:'o',title:'合帧',en:'Assembly',ms:2800,cover:.475,desc:'光掠过银色外壳上的刻字，镜头拉远，三层切面合成朗夜帧标志。最后一帧落在首页可拖动的球体上。',refs:[['Awwwards · Opal Tadpole','https://www.awwwards.com/inspiration/show-don-t-tell-opal-tadpole'],['Awwwards · Oryzo AI','https://www.awwwards.com/inspiration/intro-transition-oryzo-ai-1']]},
  {id:'a',title:'水银涟漪',en:'Liquid silver',ms:2260,cover:.49,desc:'一滴银光落下，水面绕着字标起伏。最后一圈涟漪展开，露出整页。',refs:[['React Bits · Liquid Chrome','https://www.reactbits.dev/backgrounds/liquid-chrome'],['Awwwards · Amaterasu','https://www.awwwards.com/inspiration/mask-reveal-page-transition-amaterasu']]},
  {id:'b',title:'星尘聚字',en:'Particle type',ms:2470,cover:.435,desc:'光点从纵深汇成「朗夜帧」，再沿斜向轨迹散开，落到首页的粒子球上。',refs:[['React Bits · Particle Rays','https://www.reactbits.dev/backgrounds/particle-rays'],['MotionSites · Motion','https://motionsites.org/motion']]},
  {id:'c',title:'光幕开启',en:'Stage light',ms:2050,cover:.51,desc:'一道冷白色光线从中间点亮，照出品牌字标。上下光幕拉开，首页入场。',refs:[['Aceternity UI · Lamp','https://ui.aceternity.com/components/lamp-effect'],['Aceternity UI · SVG Mask','https://ui.aceternity.com/components/svg-mask-effect']]},
  {id:'d',title:'首帧时间码',en:'First frame',ms:2140,cover:.445,desc:'剪辑标尺从白底上滑过，播放头停在第一秒。时间码定格，直接切到作品。',refs:[['Awwwards · Grace AI Studio','https://www.awwwards.com/inspiration/preloader-grace-ai-studio'],['MotionSites · Motion','https://motionsites.org/motion']]},
  {id:'e',title:'日蚀',en:'Eclipse',ms:2360,cover:.55,desc:'一束光沿暗面掠过，在边缘形成光晕。镜头后退，光环与首页球体对齐。',refs:[['Uiverse · Halo','https://uiverse.io/uiverse-astronaut/curly-bear-53'],['Awwwards · Focus Industries','https://www.awwwards.com/inspiration/intro-animation-focus-industries']]},
  {id:'f',title:'流光折射',en:'Spectral silk',ms:2110,cover:.43,desc:'细密的光丝像丝绸一样穿过画面，色散折射出字标，再顺着光带划开首页。',refs:[['Aceternity UI · Raindrop Shader','https://ui.aceternity.com/components/raindrop-shader'],['MotionSites · Motion','https://motionsites.org/motion']]},
  {id:'g',title:'棱光透镜',en:'Glass lens',ms:2320,cover:.447,desc:'透明镜片掠过银白字标，边缘折射出细微的彩光。镜片放大，透出整张首页。',refs:[['React Bits · Fluid Glass','https://reactbits.dev/components/fluid-glass'],['MotionSites · Design World','https://motionsites.org/prompts/design-world']]},
  {id:'h',title:'光圈入镜',en:'Camera iris',ms:2180,cover:.51,desc:'金属叶片旋转合拢，留下一束光照亮字标。光圈再次打开，视线进入首页。',refs:[['Awwwards · Preymaker','https://www.awwwards.com/inspiration/preloader-preymaker'],['Adobe · Iris Transition','https://helpx.adobe.com/ph_fil/after-effects/how-to/iris-transition.html']]},
  {id:'i',title:'环幕影廊',en:'Curved gallery',ms:2520,cover:.526,desc:'把朗夜帧的作品排在一条弧形银幕上。镜头从成片之间滑过，停在品牌标志前。',refs:[['React Bits · Circular Gallery','https://reactbits.dev/components/circular-gallery'],['MotionSites · Orrin','https://motionsites.org/prompts/orrin-kinetic-video-wall-gallery-hero']]},
  {id:'j',title:'字标对焦',en:'Focus pull',ms:2210,cover:.307,desc:'取景框扫过「朗」「夜」「帧」，每经过一个字就重新对焦。三个字清晰时，画面转入首页。',refs:[['React Bits · True Focus','https://reactbits.dev/text-animations/true-focus'],['Awwwards · Concrete','https://www.awwwards.com/inspiration/intro-animation-concrete-3']]},
  {id:'k',title:'穿越星轨',en:'Light speed',ms:2360,cover:.50,desc:'镜头沿着弯曲的光轨加速，穿过字标和远处的光点，从右侧的粒子球前停下。',refs:[['React Bits · Hyperspeed','https://reactbits.dev/backgrounds/hyperspeed'],['Awwwards · ORBYT','https://www.awwwards.com/inspiration/intro-orbyt']]},
  {id:'l',title:'时间线入场',en:'On the timeline',ms:2570,cover:.485,desc:'先看播放头划过多轨时间线，再拉远镜头，看到朗夜帧的实际剪辑界面和工作区。',refs:[['Aceternity UI · Container Scroll','https://ui.aceternity.com/components/container-scroll-animation'],['Awwwards · Autopilot','https://www.awwwards.com/inspiration/preloader-autopilot']]},
  {id:'m',title:'鎏金声纹',en:'Voiceprint',ms:2310,cover:.47,desc:'一条金色细线起伏成层叠的声纹。光标扫过波峰，声纹收拢，接回首页。',refs:[['Uiverse · Wave Menu','https://uiverse.io/JkHuger/sweet-starfish-100'],['Aceternity UI · Gemini','https://ui.aceternity.com/components/google-gemini-effect']]},
  {id:'n',title:'字幕切换',en:'Type in motion',ms:2230,cover:.495,desc:'巨幅英文字幕反向滑行，中央的中文品牌名由轮廓变成实心。字幕沿切线移出画面。',refs:[['React Bits · Scroll Velocity','https://reactbits.dev/text-animations/scroll-velocity'],['Aceternity UI · Text Hover','https://ui.aceternity.com/components/text-hover-effect']]}
];
if(window.LYReel)choices.push(...window.LYReel.choices);
const {PI,sin,cos,abs,hypot,pow,sqrt,min,max,round,exp}=Math, tau=PI*2;
const cap=n=>min(1,max(0,n));
const mix=(a,b,t)=>a+(b-a)*t;
const smooth=t=>t*t*(3-2*t);
const sm=(a,b,x)=>smooth(cap((x-a)/(b-a)));
const out=(a,b,x)=>1-pow(1-cap((x-a)/(b-a)),3);
const font='"PingFang SC","Microsoft YaHei","Noto Sans SC","Heiti SC",Arial,sans-serif';
// The precision-machined mark is rendered offline. Native video decoding keeps
// the heavy shader out of mobile browsers. The last camera move targets the live logo.
function alloyShot(host,choice){
  const layer=document.createElement('div');
  layer.className='alloy-plate';
  layer.setAttribute('aria-hidden','true');
  const landing=!!host.closest('#shutter');
  const bead=landing?document.getElementById('touch-core'):null;
  const portrait=landing?innerWidth/innerHeight<.78:host.clientWidth/Math.max(1,host.clientHeight)<.78;
  const movie=landing && window.lyShot ? window.lyShot : document.createElement('video');
  if(landing)delete window.lyShot;
  const ratio=portrait?9/16:16/9;
  const heightFraction=portrait?.370:.681;
  movie.className='ly-ident';
  movie.muted=true;movie.defaultMuted=true;movie.playsInline=true;
  movie.preload='auto';movie.disablePictureInPicture=true;
  movie.setAttribute('playsinline','');
  movie.setAttribute('tabindex','-1');
  if(!movie.getAttribute('src')){
    movie.poster=portrait?'assets/alloy-portrait.webp':'assets/alloy-wide.webp';
    movie.src=portrait?'media/alloy-portrait.mp4':'media/alloy-wide.mp4';
  }
  layer.append(movie);host.replaceChildren(layer);
  const wipe=window.CSS?.supports('mask-image','linear-gradient(110deg, transparent, black)') && (!landing || bead);
  const polish=document.createElement('div');
  polish.className='metal-reflection';
  if(wipe)layer.append(polish);
  const duration=choice.ms/1000;
  const html=document.documentElement;
  let width,height,x,y,initial,mid,final,T=0,disposed=false,version=0,waiting=0,failed=false;
  const ready=new Promise(resolve=>{
    if(movie.readyState>=2||movie.error)return resolve();
    movie.addEventListener('loadeddata',resolve,{once:true});
    movie.addEventListener('error',resolve,{once:true});
    movie.addEventListener('abort',resolve,{once:true});
  });
  function resize(){
    const box=host.getBoundingClientRect();
    width=max(1,box.width);height=max(1,box.height);
    initial=max(height,width/ratio);
    mid=min(height,width/(heightFraction*1.24));
    // In the picker, the underlying 16:9 still is the real 1280 x 720 home page.
    if(bead){
      const target=bead.getBoundingClientRect();
      x=target.left-box.left+target.width*.5;
      y=target.top-box.top+target.height*.5;
      final=target.width*.982/heightFraction;
    }else if(landing){
      x=width/2;y=height/2;final=mid*.8;
    }else{
      x=width*(portrait?.5:.715);y=height*(portrait?.717:.483);final=portrait?width*.543/heightFraction:height*.795;
    }
    const diameter=final*heightFraction;
    polish.style.width=polish.style.height=diameter+'px';
    polish.style.left=x-diameter*.5+'px';
    polish.style.top=y-diameter*.5+'px';
    movie.width=round(height*ratio);movie.height=round(height);
    movie.style.width=height*ratio+'px';movie.style.height=height+'px';
    paint(T);
  }
  function paint(p){
    T=cap(p);
    const move=sm(.565,.791,T);
    const h=mix(mix(initial,mid,sm(.24,.47,T)),final,move);
    const tx=mix(width*.5,x,move)-height*ratio*.5,ty=mix(height*.5,y,move)-height*.5;
    movie.style.transform='translate3d('+tx+'px,'+ty+'px,0) scale('+(h/height)+')';
    if(wipe){
      // Replace one material at a time beneath a narrow travelling softbox.
      // The advancing plane meets the globe only after it reaches its target.
      const size=heightFraction*final;
      const anchor=.93969*x+.34202*y,full=.93969*width+.34202*height;
      const front=anchor-.57*size,back=anchor+.57*size;
      const advance=cap((T-.788)/.149);
      const distance=T<.788?mix(-.11*size,front,sm(.695,.788,T)):
        T<.937?mix(front,back,advance):mix(back,full+.11*size,sm(.937,.985,T));
      layer.style.opacity=T<.985?'1':'0';
      if(T>.695 && T<.985){
        const feather=size*.054;
        layer.style.maskImage='linear-gradient(110deg,transparent '+(distance-feather)+'px,#000 '+(distance+feather)+'px)';
        polish.style.setProperty('--line',(distance-anchor+size*.64086)+'px');
        polish.style.opacity=sm(.785,.813,T)*(1-sm(.91,.938,T));
      }else{
        layer.style.maskImage='none';
        polish.style.opacity=0;
      }
    }else layer.style.opacity=1-sm(.806,.933,T);
    if(landing){
      // The typography follows the last turn of the mark, without moving the scroll position.
      html.style.setProperty('--arrival',sm(.713,.901,T));
      html.style.setProperty('--byline',sm(.757,.936,T));
      html.style.setProperty('--controls',sm(.8,.982,T));
    }
  }
  function seek(p){
    const time=cap(p)*duration;
    if(!movie.error&&abs(movie.currentTime-time)>.002)movie.currentTime=time;
    paint(p);
  }
  function pause(){++version;movie.pause()}
  function play(speed=1){
    const v=++version;failed=false;waiting=performance.now();
    movie.playbackRate=speed;
    if(movie.ended||T===1)seek(0);
    movie.play().catch(()=>{if(!disposed && version===v)failed=true});
  }
  function progress(){
    if(failed||movie.error)return 1;
    if(movie.ended)return 1;
    if(!landing && movie.currentTime===0 && performance.now()-waiting>6000)return 1;
    return cap(movie.currentTime/duration);
  }
  function destroy(){
    disposed=true;pause();
    movie.removeAttribute('src');movie.load();layer.remove();
    if(landing)for(const name of ['--arrival','--byline','--controls'])html.style.removeProperty(name);
  }
  resize();
  return {choice,canvas:movie,ready,seek,play,pause,progress,paint,resize,destroy};
}

function create(host,id){
  const choice=choices.find(v=>v.id===id)||choices[0];
  if(choice.study)return window.LYReel.create(host,choice);
  if(choice.id==='o')return alloyShot(host,choice);
  const canvas=document.createElement('canvas');
  canvas.className='ly-ident';
  canvas.setAttribute('aria-hidden','true');
  host.replaceChildren(canvas);
  const c=canvas.getContext('2d',{alpha:true});
  let W=0,H=0,S=0,R=0,portrait=false,T=0,seed=37,particles;
  const rand=()=>((seed=(1664525*seed+1013904223)>>>0)/4294967296);
  const stars=Array.from({length:370},()=>[rand()-.5,rand()-.5,rand(),rand()]);
  const grad=(g,...stops)=>{
    stops.forEach(([i,col])=>g.addColorStop(i,col));return g;
  };
  function rect(color,x,y,w,h){c.fillStyle=color;c.fillRect(x,y,w,h)}
  const fill=color=>rect(color,-W/2,-H/2,W,H);
  function soft(x,y,w,h,color,a=1,rotate=0){
    if(w<=0||h<=0||a<.002)return;
    c.save();c.translate(x,y);c.rotate(rotate);c.scale(w,h);
    c.globalAlpha*=cap(a);
    const g=c.createRadialGradient(0,0,0,0,0,1);
    g.addColorStop(0,color);g.addColorStop(.36,color+'8a');g.addColorStop(1,color+'00');
    rect(g,-1,-1,2,2);
    c.restore();
  }
  function spark(x,y,k,a=1){
    c.save();c.globalCompositeOperation='lighter';c.globalAlpha*=cap(a);
    soft(x,y,155*k,7*k,'#7965ed',.74);
    soft(x,y,90*k,35*k,'#755af6',.78);
    soft(x,y,40*k,15*k,'#e6deff');
    soft(x,y,9*k,8*k,'#fffaff');
    c.restore();
  }
  function sky(time,opacity=1){
    c.save();
    for(const [x,y,n,d] of stars){
      const size=.5+d*d*1.7;
      c.globalAlpha=cap((.08+.45*n*n)*(.77+.23*sin(time*15+d*58))*opacity);
      rect('#e1d6ff',x*W+10*cos(time*3+d*147),y*H+sin(time*5+n)*5,size,size);
    }
    c.restore();
  }
  function letters(word,x,y,size,space,weight,color,style=font){
    c.font=weight+' '+size+'px '+style;
    c.textBaseline='middle';c.textAlign='center';c.fillStyle=color;
    if('letterSpacing' in c){
      c.letterSpacing=space+'px';c.fillText(word,x+space*.5,y);c.letterSpacing='0px';
    }else{
      let spans=[...word].map(l=>c.measureText(l).width+space);
      let pen=x-(spans.reduce((s,k)=>s+k,0)-space)/2;
      [...word].forEach((l,i)=>{c.fillText(l,pen+(spans[i]-space)/2,y);pen+=spans[i]});
    }
  }
  function brand(a,size,space,x=0,y=0,sub=false){
    if(a<.001)return;
    c.save();c.translate(x,y);c.globalAlpha*=cap(a);
    const steel=grad(c.createLinearGradient(0,-size*.55,0,size*.66),[0,'#ecebff'],[.35,'#ffffff'],[.67,'#ebe8fa'],[1,'#b3a2e1']);
    letters('朗夜帧',0,sub?-size*.14:0,size,space,650,steel);
    if(sub)letters('LANGYEZHEN',0,size*.70,size*.147,size*.083,540,'#dfdaf8','Arial,sans-serif');
    c.restore();
  }
  function aperture(t,aspect=1,angle=0){
    if(t<=0)return;
    const r=R*t/aspect;
    c.save();c.rotate(angle);c.scale(1,aspect);c.globalCompositeOperation='destination-out';
    const g=grad(c.createRadialGradient(0,0,0,0,0,max(1,r)),[0,'#000'],[.91,'#000'],[1,'#0000']);
    rect(g,-r,-r,r*2,r*2);
    c.restore();
  }
  function fade(t){
    if(t<=0)return;
    c.save();c.globalCompositeOperation='destination-out';c.globalAlpha=cap(t);fill('#000');c.restore();
  }
  // A continuously deforming annulus. The specular, violet and graphite bands
  // have separate angular reflections, all attached to one travelling wave.
  function mercury(t){
    const start=out(.015,.395,t),exit=sm(.632,.982,t),k=.012+.99*start+.128*t+exit*2.8;
    fill('#030307');
    soft(0,0,690,525,'#1e173c',.57*start,-.21);
    const axis=portrait?.93:.678;
    const radius=(portrait?278:367)*k;
    const n=224;
    c.save();
    c.rotate(-.205+.077*sin(t*4.5));c.scale(1,axis);
    if(start>.01){
      const radiusX=[],radiusY=[],wax=[],wane=[];
      const real=t*5.5;
      for(let j=0;j<=n;j++){
        let a=j*tau/n;
        radiusX[j]=cos(a);radiusY[j]=sin(a);
        wax[j]=.064*sin(3*a+real)+.038*sin(5*a-real*.8)+.016*sin(9*a+real*1.3)+.008*sin(12*a-real);
        wane[j]=.083*cos(a*2-real)+.037*sin(a*3+real*1.4)+.015*cos(a*7-real);
      }
      function path(r,p,rough=1){
        c.beginPath();
        for(let j=0;j<=n;j++){
          const value=r*(1+rough*(wax[j]*cos(p)+wane[j]*sin(p)));
          c.lineTo(value*radiusX[j],value*radiusY[j]);
        }
        c.closePath();
      }
      function metal(shift,mode){
        const angle=shift-t*1.3;
        if(!c.createConicGradient)return '#d1c6ff';
        const g=c.createConicGradient(angle,0,0);
        const colors=mode?['#1b0b3f','#5739bc','#f5ecff','#8253ff','#321772','#140a25']:['#050509','#232038','#8e8da9','#f9f8ff','#c6c9e3','#55556f'];
        for(const [x,j] of [[0,1],[.035,2],[.075,3],[.097,4],[.126,5],[.19,0],[.255,1],[.306,4],[.32,3],[.355,2],[.4,0],[.47,1],[.51,2],[.57,3],[.606,4],[.64,1],[.718,0],[.76,1],[.8,5],[.827,3],[.84,4],[.88,1],[.93,0],[1,1]])g.addColorStop(x,colors[j]);
        return g;
      }
      const chrome=metal(-.45,0),violet=metal(.1,1),under=metal(1.12,0);
      function stroke(r,p,thick,color,alpha,rough=1){
        path(r,p,rough);
        c.globalAlpha=cap(alpha);
        c.lineWidth=max(.4,thick);
        c.strokeStyle=color;c.stroke();
      }
      // Detached ripples advance with a different phase from the main crest.
      for(let j=0;j<4;j++){
        const f=(t*1.04+j*.25)%1;
        const d=radius*(1.01+f*.94);
        const a=.41*(1-f)**2;
        stroke(d,1.9+f,24*k,violet,a*.18,.86);
        stroke(d,1.9+f,2*k,chrome,a*.85,.86);
        stroke(d+5*k,1.9+f,1*k,under,a*.6,.86);
      }
      c.globalAlpha=1;
      // Draw from the outer surface in; reflected bands narrow toward each edge.
      for(let i=88;i>=0;i--){
        const f=i/88,u=1.166-.49*(1-f);
        const a=.09+.84*exp(-((f-.74)**2)*152)+.72*exp(-((f-.27)**2)*180)+.7*exp(-((f-.53)**2)*800);
        const mode=f<.4?violet:f<.56?under:chrome;
        stroke(radius*u,f*2.52+real*.17,3.16*k,mode,a,.88);
      }
      for(const [f,size,alpha,color] of [[.88,1.5,.52,under],[.80,2,.86,chrome],[.731,1.6,1,'#eeebff'],[.72,6,.25,'#ffffff'],[.62,.9,.42,under],[.48,2.6,.75,violet],[.28,1.7,.63,'#e5d9ff'],[.24,4,.9,violet],[.06,1.4,.46,chrome]]){
        stroke(radius*(.676+f*.49),f*2.52+real*.17,size*k,color,alpha,.88);
      }
      const inner=grad(c.createRadialGradient(0,0,0,0,0,radius*.87),[0,'#030309'],[.68,'#05050d'],[.93,'#08061177'],[1,'#08051200']);
      c.globalAlpha=1;rect(inner,-radius,-radius,2*radius,2*radius);
    }
    c.restore();
    const strike=1-sm(.065,.215,t);
    soft(0,-270*(1-out(0,.075,t)),8,10,'#f3edff',strike);
    spark(0,0,.85,sm(0,.07,t)*strike);
    const reveal=sm(.17,.385,t)*(1-sm(.56,.678,t));
    brand(reveal,81+7*start+exit*66,10+(1-start)*34,0,8*(1-reveal),true);
    aperture(sm(.666,1,t),axis,-.2);
    fade(sm(.812,.99,t));
  }
  function points(){
    const mask=document.createElement('canvas');
    mask.width=620;mask.height=184;
    const m=mask.getContext('2d',{willReadFrequently:true});
    m.font='760 155px '+font;m.fillStyle='white';m.textAlign='center';m.textBaseline='middle';
    ['朗','夜','帧'].forEach((l,i)=>m.fillText(l,310+(i-1)*179,95));
    const pixels=m.getImageData(0,0,620,184).data,arr=[];
    for(let y=1;y<183;y+=2)for(let x=1;x<619;x+=2){
      if(pixels[(y*620+x)*4+3]<125||rand()<.12)continue;
      arr.push([x-310+rand(),y-92+rand(),rand(),rand(),rand(),rand()]);
    }
    return arr;
  }
  function particle(t){
    if(!particles)particles=points();
    const build=sm(0,.36,t),depart=sm(.58,.97,t);
    const X=portrait?0:W*.21,Y=portrait?H*.19:-H*.034;
    const settle=1-sm(.57,.92,t);
    const size=portrait?.87:1.12;
    fill('#04040a');
    sky(t,.9);
    soft(-20,0,690,223,'#302360',build*settle,-.16);
    soft(-130,10,520,120,'#241464',.63*build*settle);
    c.save();c.globalCompositeOperation='lighter';
    const palette=['#fdfaff','#eee9ff','#c1afff','#7c5beb','#a5a3ff','#ffffff'];
    for(const [x,y,s,q,d,z] of particles){
      const p=1-out(.01+.16*d,.28+.245*q,t);
      const e=sm(.553+.14*(x/600+.5)+.035*z, .843+.15*z,t);
      const blur=p+e*.6;
      const a=q*tau+2.1*p-e*1.42+t*1.2;
      const r=(145+R*d*1.26)*p;
      const rn=(140+90*d)*e;
      const u=x*size*(.94+t*.12)*(1-e)+cos(a)*r+e*X+cos(a+z*.44)*rn;
      const v=y*size*(.94+t*.12)*(1-e)+sin(a)*r*.61-r*cos(a)*.215+e*Y+(sin(a+z*.44)*.84-.27*cos(a))*rn;
      const wobble=.54*(1+sin(11*t+d*58));
      const h=(.77+s*1.28+z*.32)*(1+(d*d*1.8-.7)*blur);
      c.globalAlpha=cap((.46+.4*wobble+.2*s)*(1-.66*p)*(1-sm(.824,1,t)));
      rect(palette[round(s*5)],u,v,h,h);
      if(z>.985){
        c.globalAlpha*=.25;
        rect('#b48aff',u-h*1.7,v-.45*h,h*4.4,h*1.96);
      }
    }
    c.restore();
    const line=sm(.315,.44,t)*(1-sm(.54,.67,t));
    if(line>0){
      c.save();c.globalAlpha=line;
      letters('L A N G Y E Z H E N',0,122,14,3,550,'#e2dcff','Arial,sans-serif');
      c.restore();
    }
    spark(mix(-286,294,sm(.28,.665,t)),4,1,.72*line);
    fade(sm(.7,1,t));
  }
  function lamp(t){
    fill('#030409');
    const ramp=out(.044,.397,t);
    const gap=sm(.625,.97,t);
    const beam=sm(.02,.238,t)*(1-gap);
    const x=(portrait?253:448)*ramp+gap*W;
    const y=-118*sm(.072,.42,t)-gap*H*.45;
    soft(0,y+22,610,450,'#2e235f',beam);
    c.save();
    c.beginPath();c.moveTo(-x,y);c.lineTo(x,y);c.lineTo(x*1.68,y+513);c.lineTo(-x*1.68,y+513);c.closePath();c.clip();
    const light=grad(c.createLinearGradient(0,y,0,y+530),[0,'#e2dfff'],[.028,'#ad99fc'],[.156,'#624bc0'],[.53,'#26154d7d'],[1,'#150c2300']);
    c.globalAlpha=beam*.85;rect(light,-W,y,W*2,560);
    soft(0,y+20,x*1.06,224,'#9986ff',.66);
    for(let i=0;i<50;i++){
      const ph=sin(i*9.18+t*2);
      soft(x*ph,y+50,12+19*abs(ph),380,'#d0caff',.022,-ph*.31);
    }
    c.restore();
    // Hairline with an optically soft edge and two bright end stops.
    function lightBar(at){
      const g=grad(c.createLinearGradient(-x,0,x,0),[0,'#a898ff00'],[.07,'#b4a2ff'],[.28,'#fff'],[.72,'#fff'],[.93,'#b4a2ff'],[1,'#a898ff00']);
      soft(0,at,x*1.21,38,'#ad91ff',.82);
      soft(0,at,x*1.11,8,'#eae2ff',.88);
      rect(g,-x,at-1.35,x*2,2.7);
      spark(-x*.93,at,.45,.73);spark(x*.93,at,.45,.73);
    }
    if(x>0)lightBar(y);
    const opacity=sm(.142,.37,t)*(1-sm(.562,.658,t));
    c.save();c.beginPath();c.rect(-W/2,y+3,W,H);c.clip();
    const yb=15+(1-out(.12,.46,t))*-104;
    brand(opacity,portrait?107:124,13,0,yb);
    c.restore();
    soft(0,147,437,20,'#684fd8',opacity*.33);
    soft(0,145,188,3,'#b2a1ff',opacity*.55);
    if(gap){
      const a=gap*(H*.5+100);
      c.save();c.globalCompositeOperation='destination-out';rect('#000',-W/2,-a,W,a*2);c.restore();
      lightBar(a);lightBar(-a);
    }
    fade(sm(.85,.98,t));
  }
  function timecode(t){
    const open=out(.015,.32,t),exit=sm(.645,.965,t);
    const content=sm(.015,.155,t)*(1-sm(.628,.715,t));
    const span=portrait?590:1060;
    const card=portrait?.62:1;
    fill('#eeedf1');
    soft(W*.31,-H*.29,W*.48,H*.67,'#cec6f8',.6);
    soft(-W*.28,H*.25,W*.45,H*.82,'#ffffff',.99);
    c.save();c.scale(card,card);c.globalAlpha=content;
    const progress=sm(.005,.555,t);
    const frame=Math.floor(progress*30);
    const f=String(frame%30).padStart(2,'0');
    const stamp='00:00:0'+(frame===30?'1':'0')+':'+f;
    const kx=span/(2*card);
    rect('#41404b',-kx,-172,kx*2,1);
    letters('朗夜帧',-kx+46,-210,27,3,675,'#18181c');
    letters('30 FPS',kx-46,-210,19,2,600,'#414047','Arial,sans-serif');
    c.save();c.beginPath();c.rect(-kx,-161,kx*2,188);c.clip();
    let x=-420;
    for(let i=0;i<stamp.length;i++){
      const sep=stamp[i]===':';
      const shift=(1-out(.015+i*.014,.28+i*.012,t))*157;
      const width=sep?51:86;
      letters(stamp[i],x+width/2,-61+shift,153,0,580,i>7?'#6244ea':'#13131a','Arial,sans-serif');
      x+=width;
    }
    c.restore();
    rect('#8c8b95',-W/card,77,W*2/card,1.35);
    const d=1.05-progress*.05;
    for(let i=-70;i<80;i++){
      const x=(i-30*progress)*21*d;
      const strong=i%10===0,l=strong?51:i%5===0?30:15;
      rect(strong?'#181821':'#777681',x,77,strong?2:1,l);
      if(strong)letters(String((i+90)%30).padStart(2,'0'),x,154,17,.5,500,'#393841','Arial,sans-serif');
    }
    const ph=35*(1-open);
    c.fillStyle='#5c42ea';c.beginPath();
    c.moveTo(-10,56-ph);c.lineTo(10,56-ph);c.lineTo(10,72-ph);c.lineTo(0,82-ph);c.lineTo(-10,72-ph);c.closePath();c.fill();
    rect('#5c42ea',-1.65,70-ph,3.3,133*open);
    c.restore();
    if(exit>0){
      const edge=-W/2-30+(W+65)*exit;
      c.save();c.globalCompositeOperation='destination-out';rect('#000',-W/2,-H/2,edge+W/2,H);c.restore();
      rect('#6649f4',edge,-H/2,5,H);
    }
    fade(sm(.88,.996,t));
  }
  function eclipse(t){
    fill('#030307');
    const fadeIn=sm(.008,.274,t),q=sm(.598,.947,t);
    const radius=portrait?W*.346:min(W*.168,196);
    const r=mix((portrait?265:270)+290*(1-out(.0,.49,t)),radius,q);
    const x=mix(-W*.06,portrait?0:W*.21,q);
    const y=mix(116*(1-sm(0,.53,t))+15,portrait?H*.184:-H*.018,q);
    const a=-3.33+sm(.01,.762,t)*3.8;
    sky(t,.86);
    c.save();c.translate(x,y);
    const ax=cos(a)*r,ay=sin(a)*r;
    soft(ax,ay,444,360,'#7267cd',fadeIn*.86);
    soft(ax*-1,ay*-1,382,303,'#6022a6',fadeIn*.48);
    const g=grad(c.createRadialGradient(0,0,r*.98,0,0,r*1.63),[0,'#ececff'],[.026,'#a286ff'],[.057,'#7054e0a6'],[.25,'#57319748'],[1,'#1b112a00']);
    c.globalAlpha=fadeIn*.84;rect(g,-r*1.65,-r*1.65,r*3.3,r*3.3);
    const sphere=grad(c.createRadialGradient(ax*.96,ay*.96,0,0,0,r*1.99),[0,'#6b6b96'],[.06,'#28273c'],[.18,'#0c0c16'],[.49,'#020307'],[.87,'#08060e'],[1,'#201033']);
    c.globalAlpha=1;c.fillStyle='#030306';c.beginPath();c.arc(0,0,r,0,tau);c.fill();
    c.globalAlpha=fadeIn;c.fillStyle=sphere;c.fill();
    function arc(angle,length,width,color,alpha){
      c.beginPath();c.arc(0,0,r,angle-length,angle+length);
      c.strokeStyle=color;c.globalAlpha=cap(alpha*fadeIn);c.lineWidth=width;c.stroke();
    }
    for(let j=18;j>0;j--){
      arc(a,j*.092,1+j*1.32,'#d8dfff',.16*(1-j/20));
      arc(a+PI,j*.055,1+j*.7,'#c69cff',.084*(1-j/19));
    }
    arc(a,PI,1.9,'#b7a5ff',.86);arc(a,1.25,2.02,'#f4fbff',.99);
    c.globalAlpha=1;
    spark(ax,ay,1.05,fadeIn);
    soft(ax,ay,68,86,'#f2edff',fadeIn*.93,a);
    soft(ax,ay,164,28,'#bcbaff',fadeIn*.65);
    soft(ax,ay,28,33,'#ffffff',fadeIn);
    c.restore();
    const opacity=sm(.185,.4,t)*(1-sm(.59,.813,t));
    brand(opacity,79,11,x,y+5,true);
    fade(sm(.716,1,t));
  }
  function ribbon(t){
    fill('#050509');
    const rise=sm(.004,.29,t),leave=sm(.595,.94,t);
    const wave=sin(t*3.75);
    soft(-W*.19,21,510,315,'#40349d',rise*.42,.28);
    soft(W*.28,47,540,300,'#542b82',rise*.58,-.5);
    c.save();
    c.globalCompositeOperation='lighter';c.rotate(-.15);
    const span=R*1.17;
    const colors=['#5b49dd','#6854ff','#9d75ff','#e7d9ff','#fff8fc','#bfadff','#646bd4','#79bcfa'];
    for(let side=0;side<2;side++){
      const sign=side?1:-1;
      for(let i=0;i<102;i++){
        const f=i/101;
        const env=pow(sin(PI*f),.62);
        const height=(155+191*f)*rise*(.93+.07*wave)+leave*H;
        const phase=f*1.21+t*4.6+side*.9;
        const offset=336*(1-rise)*sign;
        const color=colors[min(7,Math.floor(8*f))];
        c.globalAlpha=cap((.195+.46*env)*(.38+.62*cos(PI*5*f)**2)*rise);
        c.lineWidth=(i%11===0?1.45:.64)+.33*env;
        c.strokeStyle=color;
        c.beginPath();
        c.moveTo(-span+offset,sign*(height+139*sin(phase)));
        c.bezierCurveTo(-span*.66,sign*(-230+99*cos(phase+1)+leave*H),-span*.39,sign*(height+101*sin(phase)),0,sign*height);
        c.bezierCurveTo(.32*span,sign*(height-101*sin(phase)),.47*span,sign*(-60+148*sin(phase-2)+leave*H),span+offset,sign*(height*.67+150*cos(phase)));
        c.stroke();
      }
    }
    c.restore();
    const light=out(.08,.62,t);
    const alpha=sm(.1,.25,t)*(1-sm(.568,.674,t));
    const width=portrait?488:740;
    c.save();
    c.beginPath();c.rect(-width*.5,-136,width*light,270);c.clip();
    const pt=portrait?116:161;
    const ink=grad(c.createLinearGradient(-width/2,0,width/2,51),[0,'#8584f5'],[.2,'#e6e8ff'],[.51,'#ffffff'],[.82,'#ddd1ff'],[1,'#8e6cde']);
    c.globalAlpha=alpha;
    letters('朗夜帧',0,-7,pt,15+30*(1-light),730,ink);
    c.restore();
    const peak=sm(.1,.24,t)*(1-sm(.38,.593,t));
    c.save();c.translate((light-.5)*width,0);c.rotate(-.12);soft(0,0,5,189,'#efdcff',peak);soft(0,0,92,219,'#9871ff',peak*.6);c.restore();
    if(leave>0){
      const height=leave*R*1.15;
      c.save();c.rotate(-.15);c.globalCompositeOperation='destination-out';
      c.beginPath();c.moveTo(-R,-height);c.bezierCurveTo(-.45*R,-height*.42,.15*R,-height*1.52,R,-height);
      c.lineTo(R,height);c.bezierCurveTo(.15*R,height*.42,-.45*R,height*1.52,-R,height);c.closePath();c.fill();c.restore();
    }
    fade(sm(.79,.987,t));
  }
  const frames={
    i:['assets/release/m02.webp','assets/release/m12.webp','assets/emblem.webp','assets/release/m21.webp','media/compact/resonance-grid.webp'],
    l:['assets/release/desks/timeline.jpg']
  };
  const images=(frames[choice.id]||[]).map(path=>{
    const img=new Image();img.decoding='async';img.src=path;return img;
  });
  const ready=Promise.all(images.map(image=>image.decode().catch(()=>{})));
  const loaded=image=>image&&image.complete&&image.naturalWidth>0;
  function circle(x,y,r){c.beginPath();c.arc(x,y,max(.01,r),0,tau)}
  function pill(x,y,w,h,r){
    c.beginPath();
    if(c.roundRect)c.roundRect(x,y,w,h,r);
    else c.rect(x,y,w,h);
  }
  function rule(x,y,X,Y,width,color){
    c.strokeStyle=color;c.lineWidth=width;c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke();
  }
  function chroma(a,stops){
    const ramp=c.createConicGradient?c.createConicGradient(a,0,0):c.createLinearGradient(-230,0,230,0);
    return grad(ramp,...stops);
  }
  // Render a luminous glass element over the same type layer. The nested UV
  // scales increase magnification in the middle and compress near the rim.
  let lensLayer;
  function glass(t){
    const end=sm(.607,.978,t),intro=out(.02,.33,t);
    const ratio=portrait?.67:1;
    const u=t*4,px=mix(-W*.72,W*.026,out(.006,.64,t))-end*W*.026;
    const py=57*sin(t*6.6-3.17)*(1-end);
    const r=ratio*(214+42*sin(PI*t))*mix(.71,1,intro)+end*R*1.18;
    const ty=6+16*(1-intro);
    fill('#070910');
    soft(-W*.28,-H*.3,W*.62,H*.78,'#1e3456',.67*intro);
    soft(W*.32,H*.34,W*.55,H*.65,'#302052',.76*intro);
    if(!lensLayer||lensLayer.width!==canvas.width||lensLayer.height!==canvas.height){
      lensLayer=document.createElement('canvas');
      lensLayer.width=canvas.width;lensLayer.height=canvas.height;
      const m=lensLayer.getContext('2d');
      m.setTransform(S,0,0,S,canvas.width*.5,canvas.height*.5);
      m.font='780 '+(205*ratio)+'px '+font;m.textBaseline='middle';m.textAlign='center';
      const f=grad(m.createLinearGradient(-400,-66,406,95),[0,'#94aac8'],[.3,'#fbfcff'],[.6,'#ededff'],[.97,'#aa9ede']);
      m.fillStyle=f;
      for(let j=0;j<3;j++)m.fillText('朗夜帧'[j],(j-1)*249*ratio,0);
    }
    c.save();c.globalAlpha=sm(.018,.24,t)*(1-sm(.585,.686,t));
    c.drawImage(lensLayer,-W/2,ty-H/2,W,H);
    c.restore();
    if(t>.04){
      c.save();c.translate(px,py);
      soft(0,0,r*1.36,r*1.35,'#7189d9',.23*intro);
      c.save();circle(0,0,r);c.clip();
      const table=grad(c.createLinearGradient(-r,-r,r,r),[0,'#93eafa'],[.13,'#194574'],[.37,'#07111d'],[.64,'#100e1e'],[.87,'#3d377d'],[1,'#e2cbfe']);
      rect(table,-r,-r,2*r,2*r);
      const ink=sm(.15,.32,t)*(1-sm(.603,.691,t));
      if(ink>0){
        // Displace the letterforms optically, without sampling any external media.
        for(let j=0;j<14;j++){
          const a=j/14;
          const scale=.73+.57*(1-exp(-a*5.5));
          const radius=r*(1-a*a*.74);
          c.save();circle(0,0,radius);c.clip();
          if(j){
            c.fillStyle=table;c.fillRect(-r,-r,2*r,2*r);
          }
          c.globalAlpha=ink;
          c.drawImage(lensLayer,(-px-W/2)*scale,(ty-py-H/2)*scale,W*scale,H*scale);
          c.restore();
        }
      }
      const rim=grad(c.createRadialGradient(0,0,.27*r,0,0,r),[0,'#728adc00'],[.67,'#8c93ff08'],[.82,'#cab9ff30'],[.89,'#7f8dfa5c'],[.939,'#110d2960'],[.958,'#121327c9'],[1,'#e0ecff9c']);
      rect(rim,-r,-r,2*r,2*r);
      c.save();c.rotate(-.42+.23*cos(u));c.globalCompositeOperation='screen';
      soft(-r*.28,-r*.8,r*.76,r*.22,'#bdd9ff',.63,-.16);
      soft(r*.18,r*.904,r*.74,r*.096,'#d6a4ff',.98,-.07);
      soft(r*.65,-r*.46,r*.103,r*.49,'#eef4ff',.69,-.88);
      soft(-r*.883,.03*r,r*.035,r*.5,'#69fff5',.58,.07);
      c.restore();c.restore();
      const spectrum=chroma(-.39+u*.51,[[0,'#606cba'],[.052,'#d8eaff'],[.11,'#da86ff'],[.21,'#242856'],[.325,'#f6feff'],[.352,'#6ce4ff'],[.39,'#4e66b6'],[.52,'#ced9ff'],[.58,'#ffffff'],[.62,'#70ccf0'],[.78,'#3d3b52'],[.87,'#ad8cdd'],[.904,'#fff1ff'],[1,'#606cba']]);
      for(const [f,w,alpha] of [[1,2.35,1],[.991,3,.54],[.978,1,.9],[.913,2.8,.47],[.90,.9,.45]]){
        c.globalAlpha=alpha;c.lineWidth=w;c.strokeStyle=spectrum;circle(0,0,r*f);c.stroke();
      }
      c.restore();
    }
    c.save();c.globalAlpha=sm(.1,.33,t)*(1-sm(.58,.73,t));
    letters('LANGYEZHEN',0,portrait?242:306,14,8,530,'#bac7ec','Arial,sans-serif');
    c.restore();
    aperture(sm(.679,1,t));
    fade(sm(.81,.986,t));
  }
  function iris(t){
    const wind=out(.005,.42,t),open=sm(.595,.978,t);
    const sz=portrait?.842:1;
    const r=(384*(1-wind)+162+22*sin(t*6))*sz+open*R*1.07;
    const step=tau/13;
    const bladeR=R+r+92;
    fill('#030307');
    soft(0,0,r*1.25,r*1.23,'#232137',.68);
    c.save();c.rotate(-.58+.76*wind-.98*open);
    function bladeMap(a,rad){return [rad*cos(a),rad*sin(a)]}
    for(let i=0;i<13;i++){
      const a=i*step,fl=.5+.5*sin(a*2+1.34-t*5);
      c.save();c.rotate(a);
      const p=bladeMap(0,r),q=bladeMap(step,r);
      const bend=.225+.135*wind;
      const cp=bladeMap(.96,r*1.56),cq=bladeMap(.96+step,r*1.56);
      const A=bladeMap(1.02+bend,bladeR),B=bladeMap(1.02+bend+step,bladeR);
      c.beginPath();c.moveTo(...p);c.quadraticCurveTo(...cp,...A);
      c.lineTo(...B);c.quadraticCurveTo(...cq,...q);c.arc(0,0,r,step,0,true);c.closePath();
      const metal=grad(c.createLinearGradient(r*.78,r*.22,r*1.29,r*.33),[0,'#07080d'],[.28,'#12131b'],[.73,fl>.62?'#393945':'#242632'],[.961,fl>.7?'#646477':'#30303d'],[1,'#101019']);
      c.fillStyle=metal;c.fill();
      c.save();c.clip();
      soft(.985*r,93,r*.42,299,'#bbbacc',.23*fl,-.15);
      c.globalAlpha=.055;
      for(let j=-4;j<36;j++)rule(.82*r+j*2,-12,1.05*r+j*6,550,.6,'#c1bddb');
      c.restore();
      c.beginPath();c.moveTo(...p);c.quadraticCurveTo(...cp,...A);c.strokeStyle='#06070c';c.lineWidth=3;c.stroke();
      c.lineWidth=.8;c.translate(-1.7,0);c.strokeStyle=fl>.68?'#ccc8dd99':'#555669';c.stroke();
      c.restore();
    }
    c.restore();
    circle(0,0,r);
    c.lineWidth=3;c.strokeStyle=chroma(t*6,[[0,'#333040'],[.23,'#edecff'],[.33,'#8072ff'],[.58,'#25222a'],[.88,'#dcdffe'],[1,'#333040']]);c.stroke();
    const ring=(portrait?302:327)+120*(1-wind)+320*open;
    const edge=grad(c.createRadialGradient(0,0,ring*.92,0,0,ring*1.64),[0,'#02020800'],[.13,'#00010a88'],[.25,'#050507'],[.87,'#09080e'],[1,'#050506']);
    fill(edge);
    c.save();c.globalAlpha=sm(.02,.3,t)*(1-open);c.rotate(.64*(1-wind)-open*.78);
    for(let i=0;i<168;i++){
      const a=i*tau/168;
      const length=i%14===0?16:i%7===0?10:5;
      const color=i%14===0?'#dddce9':'#77768b';
      rule(...bladeMap(a,ring-length),...bladeMap(a,ring),i%14===0?2.4:.8,color);
    }
    c.restore();
    c.save();c.globalAlpha=sm(.04,.31,t)*(1-sm(.591,.724,t));
    for(const [y,tx] of [[-1,'F  /  1.8'],[1,'LYZ     35 MM']]){
      const r0=ring-50;
      letters(tx,0,y*r0,12.4,3.5,520,'#e4e1ea','Arial,sans-serif');
    }
    c.restore();
    brand(sm(.13,.32,t)*(1-sm(.53,.683,t)),61*sz,7*sz,0,2,true);
    if(t<.71)spark(cos(-2.8+5*t)*r,sin(-2.8+5*t)*r,.6,sm(.1,.28,t)*(1-sm(.56,.69,t)));
    aperture(sm(.61,.995,t));fade(sm(.77,.984,t));
  }
  let plates;
  function filmPlates(){
    return images.map((im,i)=>{
      const plate=document.createElement('canvas');plate.width=720;plate.height=448;
      const m=plate.getContext('2d');
      const gradient=grad(m.createLinearGradient(0,0,720,448),[0,'#18162d'],[.66,'#11111b'],[1,'#302342']);
      m.fillStyle=gradient;m.fillRect(0,0,720,448);
      if(loaded(im)){
        if(i===2){
          const g=grad(m.createRadialGradient(360,215,2,360,215,300),[0,'#4f32aa'],[.55,'#211652'],[1,'#090811']);
          m.fillStyle=g;m.fillRect(0,0,720,448);
          m.drawImage(im,222,75,276,276);
        }else{
          const factor=max(720/im.naturalWidth,448/im.naturalHeight);
          m.drawImage(im,360-im.naturalWidth*factor/2,224-im.naturalHeight*factor/2,im.naturalWidth*factor,im.naturalHeight*factor);
        }
      }
      m.fillStyle=grad(m.createLinearGradient(0,253,0,448),[0,'#0b0a1400'],[1,'#03030b99']);
      m.fillRect(0,253,720,195);
      m.fillStyle='#f6f3ff';m.font='600 19px Arial';m.textAlign='center';
      if('letterSpacing' in m)m.letterSpacing='5px';
      m.fillText(['COAST','HIGHLIGHTS','LANGYEZHEN','REFLECTION','RESONANCE'][i],360,404);
      return plate;
    });
  }
  function gallery(t){
    const travel=out(.012,.579,t),push=sm(.612,.975,t),reveal=sm(0,.18,t);
    fill('#07070c');
    soft(0,-8,801,417,'#261c45',.66);
    const step=.576;
    const k=(portrait?.736:1)*(1+push*2.91);
    if(!plates)plates=filmPlates();
    c.save();
    c.translate((portrait?0:W*.21)*sm(.612,.841,t),(1-reveal)*105+(portrait?H*.19:-H*.019)*sm(.612,.841,t));c.scale(k,k);
    const offset=mix(-2.43,.025,travel)+.022*sin(t*7.4);
    const cards=[];
    for(let i=-6;i<=5;i++){
      let angle=(i+offset)*step;
      if(abs(angle)>1.59)continue;
      cards.push([angle,plates[(i+7)%5]]);
    }
    cards.sort(([a],[b])=>abs(b)-abs(a));
    c.globalAlpha=reveal;
    for(const [angle,img] of cards){
      const uv=n=>angle+(n-.5)*step*.957;
      const project=a=>{
        const z=1/(1+.26*(1-cos(a)));
        return [sin(a)*796*z,56*(1-cos(a)),-.14+.149*cos(a),z];
      };
      const point=(u,v)=>{
        const [x,y,tilt,z]=project(uv(u));
        return [x,y+v*(281*z+tilt*50)];
      };
      c.save();
      c.beginPath();
      for(let j=0;j<=32;j++)c.lineTo(...point(j/32,-.5));
      for(let j=32;j>=0;j--)c.lineTo(...point(j/32,.5));
      c.closePath();c.clip();
      for(let j=0;j<58;j++){
        const u=j/58;
        const [x,y]=point(u,-.5),[next]=point((j+1)/58,-.5),bottom=point(u,.5)[1];
        if(next<=x)continue;
        c.drawImage(img,u*720,0,720/58,448,x,y,next-x+.77,bottom-y+.6);
      }
      c.globalAlpha=cap(.14+.62*abs(sin(angle)))*reveal;
      rect('#04040b',-980,-270,1960,540);
      c.globalAlpha=.77*reveal;c.strokeStyle='#e6e0ff6e';c.lineWidth=2;c.stroke();
      c.restore();
    }
    soft(0,164,390,30,'#5946c1',.22);
    c.restore();
    c.save();c.globalAlpha=reveal*(1-sm(.55,.68,t));
    letters('朗夜帧',0,-239,61,10,620,'#f5f4ff');
    letters('S H O W R E E L',0,239,15,3,520,'#d3cbe9','Arial,sans-serif');
    c.restore();
    fade(sm(.684,.968,t));
  }
  let focused;
  function pullFocus(t){
    const intro=sm(.018,.18,t),scale=portrait?.69:1;
    const x=sm(.119,.255,t)+sm(.362,.488,t)-1;
    const wide=sm(.515,.604,t),leave=sm(.734,.994,t);
    fill('#f2f1ec');
    soft(W*.29,-H*.4,760,680,'#dad9ee',.82);
    soft(-W*.21,H*.18,460,480,'#fffef9',.88);
    if(!focused){
      focused=['朗','夜','帧'].map(letter=>{
        const atlas=document.createElement('canvas');atlas.width=440;atlas.height=440;
        const f=atlas.getContext('2d');f.font='720 288px '+font;f.textAlign='center';f.textBaseline='middle';
        f.fillStyle='#111017';f.fillText(letter,220,228);
        const blur=document.createElement('canvas');blur.width=440;blur.height=440;
        const b=blur.getContext('2d');b.filter='blur(18px)';b.drawImage(atlas,0,0);
        return {atlas,blur};
      });
    }
    c.save();c.scale(scale,scale);c.translate(0,25*(1-intro));c.globalAlpha=intro*(1-sm(.72,.839,t));
    const size=330;
    for(let k=-1;k<=1;k++){
      const focus=wide+(1-wide)*sm(1,.08,abs(k-x));
      const cx=k*284;
      c.save();c.globalAlpha*=1-focus;c.drawImage(focused[k+1].blur,cx-size/2,-size/2,size,size);c.restore();
      c.save();c.globalAlpha*=focus;c.drawImage(focused[k+1].atlas,cx-size/2,-size/2,size,size);c.restore();
    }
    c.save();c.translate(x*284*(1-wide),0);
    const w=143+wide*316,h=141,wings=37;
    c.lineWidth=4;c.strokeStyle='#6848f1';
    for(const a of [1,-1])for(const b of [1,-1]){
      c.beginPath();c.moveTo(a*w,b*(h-wings));c.lineTo(a*w,b*h);c.lineTo(a*(w-wings),b*h);c.stroke();
    }
    c.restore();
    letters('LANGYEZHEN',0,-232,19,8,560,'#28252e','Arial,sans-serif');
    for(let j=-24;j<=24;j++)rule(j*14,213,j*14,213+(j%6?9:19),j%6?1.2:2,'#777582');
    const at=x*252;
    rect('#6747f2',at-3,198,6,39);
    c.restore();
    if(leave>0){
      const y=H*.5-H*leave;
      c.save();c.globalCompositeOperation='destination-out';rect('#000',-W/2,y,W,H);c.restore();
      rect('#7354db',-W/2,y-2,W,2);
    }
    fade(sm(.91,1,t));
  }
  function tunnel(t){
    const t0=out(0,.368,t),rush=sm(.526,.856,t);
    const cx=mix(139*(1-t0)-45,portrait?0:W*.21,rush);
    const cy=mix(54-41*t0,portrait?H*.17:-H*.037,rush);
    fill('#030409');
    soft(cx,cy,650,359,'#142245',.9,.34);
    soft(cx,cy,378,295,'#4620a1',.69,-.4);
    const colors=['#5064ff','#83d6ff','#5c4fc6','#e2eaff','#ab81ff','#a569fc','#fff2fa'];
    c.save();c.translate(cx,cy);c.globalCompositeOperation='lighter';
    for(let i=0;i<stars.length;i++){
      const [p,q,d,z]=stars[i];
      const a=p*tau+(.14+.46*d)*t+.16;
      const ph=(z+.48*t+1.42*t*t+.24*rush)%1;
      const dist=86+ph*ph*(R*1.16);
      const len=dist*(.035+.64*(.32+d)*(.72+1.27*rush));
      const pos=s=>{
        const k=s/R;
        const angle=a+k*(.78+.09*sin(q*3))+.32*rush;
        return [sin(angle)*s+74*k*k,cos(angle)*s*.77+55*k*k];
      };
      const [ax,ay]=pos(dist);
      const [bx,by]=pos(dist+len);
      const [mx,my]=pos(dist+len*.5);
      const color=colors[i%colors.length];
      const gradient=grad(c.createLinearGradient(ax,ay,bx,by),[0,color+'00'],[.67,color+'da'],[1,color]);
      c.lineWidth=.78+pow(d,4)*(5.6+rush*4.8);
      c.globalAlpha=(.26+.74*ph)*(.26+t0*.74);
      c.strokeStyle=gradient;c.beginPath();c.moveTo(ax,ay);
      c.quadraticCurveTo(2*mx-(ax+bx)/2,2*my-(ay+by)/2,bx,by);c.stroke();
      if(i%8===0)soft(bx,by,27,19,color,.68);
    }
    c.restore();
    soft(cx,cy,279,129,'#02040c',.97);
    spark(cx,cy,1.65,sm(.565,.78,t));
    const scale=.34+.74*t0+2*sm(.56,.793,t);
    brand(sm(.055,.305,t)*(1-sm(.542,.719,t)),scale*(portrait?84:104),scale*13,cx,cy);
    fade(sm(.684,.997,t));
  }
  function timeline(t){
    const intro=out(.004,.53,t),end=sm(.655,.97,t),settled=sm(.09,.48,t);
    const w=(portrait?611:834)*(2.26-1.26*intro)*(1-.37*end);
    const h=w*.6;
    const y=67-(1-intro)*h*.344-(1-settled)*63;
    fill('#090910');
    soft(0,69,680,410,'#362771',.75);
    soft(0,-201,512,314,'#222637',.66);
    const alpha=1-sm(.636,.873,t);
    fade(sm(.65,.907,t));
    c.save();c.globalAlpha=sm(.299,.457,t)*alpha;
    letters('朗夜帧',0,y-h*.5-96,64,9,660,'#fcfbff');
    letters('E D I T I N G    S T U D I O',0,y-h*.5-34,13,2,500,'#c9c2f8','Arial,sans-serif');
    c.restore();
    c.save();c.translate(0,y+end*(H*.74+120));
    c.rotate(-.086*(1-settled));
    c.scale(1,.908+.092*settled);
    c.save();c.shadowColor='#0a0517';c.shadowBlur=50;
    pill(-w/2-5,-h/2-5,w+10,h+10,15);c.fillStyle='#282738';c.fill();
    c.restore();
    c.strokeStyle='#c4b8e880';c.lineWidth=1.4;c.stroke();
    c.save();pill(-w/2,-h/2,w,h,10);c.clip();
    if(loaded(images[0]))c.drawImage(images[0],-w/2,-h/2,w,h);
    else brand(.9,65,8);
    const span=sm(.055,.675,t),x=w*(-.37+.57*span);
    const pos=h*.232;
    for(let j=0;j<3;j++){
      const left=(1-sm(.021+.055*j,.302+.074*j,t))*(j%2?1:-1);
      if(!left||!loaded(images[0]))continue;
      const sy=.79+.054*j;
      const rowH=.054;
      const screenY=(sy-.5)*h;
      rect('#16161f',-w*.38,screenY,w*.64,h*rowH+1);
      const img=images[0];
      c.drawImage(img,img.naturalWidth*.12,img.naturalHeight*sy,img.naturalWidth*.64,img.naturalHeight*rowH,
        w*(-.38+left*.27),screenY,w*.64,h*rowH);
    }
    const m=1-sm(.63,.8,t);
    c.globalAlpha=m;
    rect('#eceafd',x-1.25,pos,2.5,h*.258);
    rect('#c0a6ff',x-8,pos-5,16,7);
    soft(x,h*.367,20,h*.18,'#b3a1ff',.56);
    c.restore();
    c.restore();
    fade(sm(.755,.982,t));
  }
  function waveform(t){
    const enter=out(.018,.345,t),resolve=sm(.543,.84,t);
    const energy=enter*(1-resolve);
    const span=R*1.1;
    fill('#090706');
    soft(-142,86,656,359,'#563222',.38*energy,-.08);
    soft(170,98,428,275,'#462423',.37*energy,.17);
    c.save();c.globalCompositeOperation='lighter';
    const mm=portrait?.67:1;
    c.scale(mm,mm);c.translate(0,76*(1-resolve));
    const width=span/mm;
    for(let i=0;i<610;i++){
      const x=(i/609-.5)*2*width;
      const f=.6+.4*cos(x/145-5.8*t);
      const amp=25+135*exp(-((x+185)**2)/13700)+112*exp(-((x-217)**2)/18800)+75*exp(-((x-59)**2)/2520);
      const noise=abs(sin(i*3.783)*sin(i*1.056+t*11))*.45+.32+.23*sin(x*.28+t*9);
      const h=amp*noise*f*energy;
      c.globalAlpha=.542*energy;
      rect('#daa980',x,-h*.97,.87,2*h);
    }
    const wire=grad(c.createLinearGradient(-width,0,width,0),[0,'#6d333b'],[.18,'#c07554'],[.425,'#f0bb83'],[.546,'#fff0b7'],[.742,'#bf7d61'],[1,'#654848']);
    for(let j=0;j<59;j++){
      const line=j/58;
      const phase=t*7.6+line*2.63;
      c.strokeStyle=wire;c.globalAlpha=(.12+.42*line*line)*(.48+energy*.52)*(1-sm(.756,.94,t));
      c.lineWidth=j%9===0?1.2:.55;
      c.beginPath();
      for(let n=0;n<=192;n++){
        const x=width*(n/96-1);
        const z=x*.0077;
        const envelope=(22+114*exp(-((x+168)**2)/47600)+108*exp(-((x-220)**2)/39800))*(.64+.36*sin(line*PI));
        const y=envelope*energy*(sin(z+phase)+.29*cos(2*z-line*3+4*t))*.866;
        if(n===0)c.moveTo(x,y);
        else c.lineTo(x,y);
      }
      c.stroke();
    }
    c.restore();
    const a=sm(.092,.279,t)*(1-sm(.587,.718,t));
    c.save();c.globalAlpha=a;
    letters('朗夜帧',0,portrait?-170:-162,94,19,620,'#fff2db');
    letters('V O I C E P R I N T',0,portrait?-84:-79,14,2.9,540,'#efc798','Arial,sans-serif');
    c.restore();
    const x=mix(-W*.51,W*.51,sm(.071,.816,t));
    const y=76*(1-resolve);
    soft(x,y,136,19,'#ffcf8c',.94*energy);
    soft(x,y,29,13,'#fffec9',energy);
    if(t>.704){
      const h=sm(.704,.97,t)*H*.51;
      c.save();c.globalCompositeOperation='destination-out';rect('#000',-W/2,-h,W,h*2);c.restore();
    }
    fade(sm(.808,.992,t));
  }
  function kinetic(t){
    const shift=out(.003,.514,t),exit=sm(.598,.953,t);
    const scale=portrait?.74:1;
    fill('#181548');
    const bg=grad(c.createLinearGradient(-W*.5,-H*.48,W*.4,H*.52),[0,'#a798ff'],[.31,'#bfb3fd'],[.65,'#9b95ef'],[1,'#7879de']);
    fill(bg);
    c.save();
    c.translate(0,-4);c.scale(scale,scale);
    const unit=214;
    c.textAlign='center';c.textBaseline='middle';c.font='900 206px Arial,sans-serif';
    c.letterSpacing='-13px';
    const word='LANGYEZHEN';
    const span=c.measureText(word).width+59;
    c.globalAlpha=.87;
    for(let j=-5;j<=5;j++){
      if(!j)continue;
      const dir=j%2===0?-1:1;
      const x=(1-shift)*815*dir+dir*204*t+(j>0?-1:1)*130+dir*1356*exit;
      const y=j*(unit+exit*172);
      for(let i=-2;i<=2;i++){
        const px=x+i*span;
        if(abs(px)>W*.5/scale+span)continue;
        c.lineWidth=2.4;c.strokeStyle='#37306e';
        c.strokeText(word,px,y);
      }
    }
    c.restore();
    const x=-(1-shift)*W*.65+exit*W*.91;
    c.save();c.translate(x,0);c.scale(scale,scale);
    c.font='840 191px '+font;c.textBaseline='middle';c.textAlign='center';
    const split=mix(-439,433,sm(.126,.456,t));
    for(let j=0;j<3;j++){
      c.strokeStyle='#120f2a';c.lineWidth=1.8;
      c.strokeText('朗夜帧'[j],(j-1)*232,0);
    }
    c.save();c.beginPath();c.rect(-500,-121,500+split,242);c.clip();
    for(let j=0;j<3;j++){
      c.fillStyle='#100e22';c.fillText('朗夜帧'[j],(j-1)*232,0);
    }
    c.restore();c.restore();
    if(exit>0){
      const d=H/2+W*.2-exit*(H+.4*W);
      c.save();c.globalCompositeOperation='destination-out';
      c.rotate(-.19);rect('#000',-R,d,R*2,R*2);c.restore();
    }
    fade(sm(.735,.987,t));
  }
  const scenes={a:mercury,b:particle,c:lamp,d:timecode,e:eclipse,f:ribbon,
    g:glass,h:iris,i:gallery,j:pullFocus,k:tunnel,l:timeline,m:waveform,n:kinetic};
  function resize(){
    const area=host.getBoundingClientRect();
    const w=max(1,area.width),h=max(1,area.height);
    const pixel=min(2,window.devicePixelRatio||1,1760/max(w,h),sqrt(1860000/(w*h)));
    canvas.width=round(w*pixel);canvas.height=round(h*pixel);
    S=min(canvas.height/720,canvas.width/(w/h<.95?690:1130));
    W=canvas.width/S;H=canvas.height/S;R=hypot(W,H)*.55;
    portrait=w/h<.95;
    seek(T);
  }
  function seek(t){
    T=cap(t);
    c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,canvas.width,canvas.height);
    if(T>=1)return;
    c.setTransform(S,0,0,S,canvas.width*.5,canvas.height*.5);
    c.save();scenes[choice.id](T);c.restore();
  }
  resize();
  let disposed=false;
  if(images.length)ready.then(()=>{if(!disposed){plates=null;seek(T)}});
  return {choice,canvas,seek,resize,ready,destroy(){disposed=true;canvas.remove();particles=focused=lensLayer=plates=null}};
}
window.LYIntro={choices,create};
const firstStage=document.getElementById('shutter');
if(!firstStage)return;
const html=document.documentElement;
let stop=null;
function mountOpening(stage){
let player,raf,timer,done=false;
stop=finish;
const events=new AbortController();
function finish(){
  if(done)return;
  done=true;stop=null;
  cancelAnimationFrame(raf);clearTimeout(timer);events.abort();
  if(window.lyShot){window.lyShot.removeAttribute('src');window.lyShot.load();delete window.lyShot}
  player?.destroy();stage.remove();html.removeAttribute('data-opening');
  dispatchEvent(new Event('openingend'));
}
if(!html.hasAttribute('data-opening')||scrollY>12||document.hidden){finish();return}
try{
  const signal=events.signal;
  player=create(stage.querySelector('.intro-stage'),html.dataset.opening);
  stage.classList.add('playing');
  // Explicit screenings may wait for the first frame. A default visit always keeps its short deadline.
  const requested=!!reusable||!!(player.choice.study&&player.play);
  const loadBudget=requested?4100:660;
  const deadline=requested?player.choice.ms+loadBudget+140:3560;
  if(requested)stage.style.animationDuration=(deadline+850)+'ms';
  let start;
  function tick(now){
    if(done)return;
    start??=now;
    const p=player.progress?player.progress():cap((now-start)/player.choice.ms);
    // A throttled connection must not hold the navigation behind a stalled clip.
    if(player.progress && now-start>p*player.choice.ms+loadBudget)return finish();
    if(p>=1)return finish();
    if(p>(player.progress ? .937 : .72))stage.classList.add('out');
    if(player.paint)player.paint(p);else player.seek(p);
    raf=requestAnimationFrame(tick);
  }
  for(const name of ['click','touchstart'])stage.addEventListener(name,finish,{passive:true,signal});
  for(const name of ['wheel','scroll','pagehide','hashchange'])addEventListener(name,finish,{passive:true,signal});
  addEventListener('keydown',e=>{if(['Escape','Enter',' ','Tab','PageDown','ArrowDown'].includes(e.key)){if([' ','Enter'].includes(e.key))e.preventDefault();finish()}},{signal});
  addEventListener('resize',()=>player.resize(),{signal});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)finish()},{signal});
  timer=setTimeout(finish,deadline);
  if(player.play){
    player.play();
    document.fonts?.ready.then(()=>{if(!done)player.resize()});
  }
  if(player.needsImages||['i','l'].includes(player.choice.id)){
    let wait;
    const begin=()=>{clearTimeout(wait);if(!done&&!raf)raf=requestAnimationFrame(tick)};
    wait=setTimeout(begin,requested?1050:380);
    player.ready.then(begin);
  }else raf=requestAnimationFrame(tick);
}catch{finish()}
}
const reusable=location.search.includes('review=1')?firstStage.cloneNode(true):null;
mountOpening(firstStage);
if(reusable)window.LYReel?.review(choices,id=>{
  stop?.();
  const next=reusable.cloneNode(true);
  html.setAttribute('data-opening',id);
  document.body.prepend(next);
  mountOpening(next);
});
})();
